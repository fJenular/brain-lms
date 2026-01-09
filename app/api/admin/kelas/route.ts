import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';

export async function GET() {
  const rows = await prisma.kelas.findMany();
  const items = rows.map((r) => ({ id: String(r.id), name: r.nama, grade: r.grade || '' }));
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.name) return NextResponse.json({ error: 'Missing name' }, { status: 400 });
    const rec = await prisma.kelas.create({ data: { nama: body.name, grade: body.grade || null } });
    return NextResponse.json({ item: { id: String(rec.id), name: rec.nama, grade: rec.grade || '' } }, { status: 201 });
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
    const exist = await prisma.kelas.findUnique({ where: { id } });
    if (!exist) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const updated = await prisma.kelas.update({ where: { id }, data: { nama: body.name ?? exist.nama, grade: body.grade ?? exist.grade } });
    return NextResponse.json({ item: { id: String(updated.id), name: updated.nama, grade: updated.grade || '' } });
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
    await prisma.kelas.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Bad request' }, { status: 400 });
  }
}
