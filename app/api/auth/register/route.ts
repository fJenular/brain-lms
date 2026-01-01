import { NextResponse } from 'next/server';
import { randomBytes, scryptSync } from 'crypto';
import prisma from '../../../../lib/prisma';

type RegisterBody = {
  nama: string;
  kelas: number | string;
  asal: string;
  minat: string;
  email: string;
  password: string;
};

function hashPassword(password: string, salt?: string) {
  const usedSalt = salt ?? randomBytes(16).toString('hex');
  const derived = scryptSync(password, usedSalt, 64);
  return { hash: derived.toString('hex'), salt: usedSalt };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RegisterBody;
    if (!body.nama || !body.kelas || !body.asal || !body.minat || !body.email || !body.password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const exists = await prisma.user.findUnique({ where: { email: body.email } });
    if (exists) return NextResponse.json({ error: 'Email already registered' }, { status: 409 });

    const { hash, salt } = hashPassword(body.password);
    const created = await prisma.user.create({
      data: {
        externalId: `user_${Date.now()}`,
        role: 'STUDENT',
        nama: body.nama,
        email: body.email,
        passwordHash: hash,
        salt,
        kelas: String(body.kelas),
        asal: body.asal,
        minat: body.minat,
      },
      select: {
        id: true,
        externalId: true,
        role: true,
        nama: true,
        email: true,
        kelas: true,
        asal: true,
        minat: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
// Second, file-based handler removed to avoid duplicate exports and compile errors.
