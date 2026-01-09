import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export async function GET() {
  const users = await prisma.user.findMany({ where: { role: 'TEACHER' }, include: { teacherOf: { include: { mapel: true } } } });
  const items = users.map((u) => ({ id: String(u.id), nama: u.nama, bio: u.bio || null, mapel: (u.teacherOf || []).map((t) => t.mapel.nama).join(', ') || null }));
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.nama) return NextResponse.json({ error: 'Missing nama' }, { status: 400 });
    const user = await prisma.user.create({ data: { nama: body.nama, bio: body.bio || null, role: 'TEACHER' } });
    if (body.mapel) {
      const slug = slugify(body.mapel);
      const m = await prisma.mapel.upsert({ where: { slug }, update: { nama: body.mapel }, create: { nama: body.mapel, slug } });
      await prisma.mapelTeacher.create({ data: { mapelId: m.id, teacherId: user.id } });
    }
    const item = { id: String(user.id), nama: user.nama, bio: user.bio || null, mapel: body.mapel || null };
    return NextResponse.json({ item }, { status: 201 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body?.id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    const id = Number(body.id);
    const exist = await prisma.user.findUnique({ where: { id } });
    if (!exist) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    await prisma.user.update({ where: { id }, data: { nama: body.nama || exist.nama, bio: body.bio ?? exist.bio } });

    if (body.mapel !== undefined) {
      // remove existing mapel links
      await prisma.mapelTeacher.deleteMany({ where: { teacherId: id } });
      if (body.mapel) {
        const slug = slugify(body.mapel);
        const m = await prisma.mapel.upsert({ where: { slug }, update: { nama: body.mapel }, create: { nama: body.mapel, slug } });
        await prisma.mapelTeacher.create({ data: { mapelId: m.id, teacherId: id } });
      }
    }

    const u = await prisma.user.findUnique({ where: { id }, include: { teacherOf: { include: { mapel: true } } } });
    const item = { id: String(u!.id), nama: u!.nama, bio: u!.bio || null, mapel: (u!.teacherOf || []).map((t) => t.mapel.nama).join(', ') || null };
    return NextResponse.json({ item });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const idStr = body?.id as string | undefined;
    if (!idStr) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    const id = Number(idStr);
    await prisma.mapelTeacher.deleteMany({ where: { teacherId: id } });
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Bad request' }, { status: 400 });
  }
}
