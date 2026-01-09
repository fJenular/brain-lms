import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';
import { randomBytes, scryptSync } from 'crypto';

export async function GET() {
  const users = await prisma.user.findMany({ where: { role: 'STUDENT' } });
  const items = users.map((u) => ({ id: String(u.id), nama: u.nama, kelas: u.kelas || null, asal: u.asal || null }));
  return NextResponse.json({ items });
}

function hashPassword(pw: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(pw, salt, 64).toString('hex');
  return { salt, hash };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.nama) return NextResponse.json({ error: 'Missing nama' }, { status: 400 });
    let data: any = { role: 'STUDENT', nama: body.nama, kelas: body.kelas || null, asal: body.asal || null, minat: body.minat || null };
    if (body.password) {
      const { salt, hash } = hashPassword(body.password);
      data.passwordHash = hash;
      data.salt = salt;
    }
    const rec = await prisma.user.create({ data });
    return NextResponse.json({ item: { id: String(rec.id), nama: rec.nama, kelas: rec.kelas || null, asal: rec.asal || null } }, { status: 201 });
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
    let data: any = { nama: body.nama ?? exist.nama, kelas: body.kelas ?? exist.kelas, asal: body.asal ?? exist.asal, minat: body.minat ?? exist.minat };
    if (body.password) {
      const { salt, hash } = hashPassword(body.password);
      data.passwordHash = hash;
      data.salt = salt;
    }
    const updated = await prisma.user.update({ where: { id }, data });
    return NextResponse.json({ item: { id: String(updated.id), nama: updated.nama, kelas: updated.kelas || null, asal: updated.asal || null } });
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
    // remove associated progresses and other relations first if necessary
    await prisma.progress.deleteMany({ where: { userId: id } });
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Bad request' }, { status: 400 });
  }
}
