import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export async function GET() {
  const rows = await prisma.mapel.findMany();
  const items = rows.map((r) => ({ id: String(r.id), name: r.nama, slug: r.slug, icon: r.ilustrasi || null }));
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.name) return NextResponse.json({ error: 'Missing name' }, { status: 400 });
    const slug = body.slug ? String(body.slug) : slugify(body.name);
    const rec = await prisma.mapel.create({ data: { nama: body.name, slug, ilustrasi: body.icon || null } });
    return NextResponse.json({ item: { id: String(rec.id), name: rec.nama, slug: rec.slug, icon: rec.ilustrasi || null } }, { status: 201 });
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
    const exist = await prisma.mapel.findUnique({ where: { id } });
    if (!exist) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const slug = body.slug ? String(body.slug) : slugify(body.name || exist.nama);
    const updated = await prisma.mapel.update({ where: { id }, data: { nama: body.name ?? exist.nama, slug, ilustrasi: body.icon ?? exist.ilustrasi } });
    return NextResponse.json({ item: { id: String(updated.id), name: updated.nama, slug: updated.slug, icon: updated.ilustrasi || null } });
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
    await prisma.mapel.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Bad request' }, { status: 400 });
  }
}
