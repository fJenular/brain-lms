import { NextResponse } from 'next/server';
import { scryptSync } from 'crypto';
import prisma from '../../../../lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = body.email as string;
    const password = body.password as string;
    if (!email || !password) {
      return NextResponse.json({ error: 'Missing email/password' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const salt = typeof user.salt === 'string' ? user.salt : undefined;
    const storedHash = typeof user.passwordHash === 'string' ? user.passwordHash : undefined;
    if (!salt || !storedHash) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const derived = scryptSync(password, salt, 64).toString('hex');
    if (derived !== storedHash) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    // Remove sensitive fields
    const safeUser = { ...user } as Record<string, unknown>;
    delete safeUser.passwordHash;
    delete safeUser.salt;

    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (err) {
    console.error('Login error', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
