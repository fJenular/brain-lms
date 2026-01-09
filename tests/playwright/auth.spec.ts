import { test, expect } from '@playwright/test';
import prisma from '../../lib/prisma';

const createdEmails: string[] = [];

test.describe('Auth API', () => {
  const base = process.env.BASE_URL || 'http://localhost:3000';

  test('registers a new user and logs in successfully', async ({ request }) => {
    const email = `testuser_${Date.now()}@example.com`;
    const registerRes = await request.post(`${base}/api/auth/register`, {
      data: {
        nama: 'Test User',
        kelas: 10,
        asal: 'Test School',
        minat: 'Testing',
        email,
        password: 'Str0ngP@ssw0rd',
      },
    });

    // If server returns HTML (error page), include the body in the test error for easier debugging
    const contentType = registerRes.headers()['content-type'] as string | undefined;
    if (!contentType || !contentType.includes('application/json')) {
      const text = await registerRes.text();
      throw new Error(`Register endpoint returned non-JSON (status ${registerRes.status()}): ${text.slice(0,1000)}`);
    }

    expect(registerRes.status()).toBe(201);
    const regBody = await registerRes.json();
    expect(regBody.user).toBeTruthy();
    expect(regBody.user.email).toBe(email);
    createdEmails.push(email);

    // login with correct password
    const loginRes = await request.post(`${base}/api/auth/login`, {
      data: { email, password: 'Str0ngP@ssw0rd' },
    });

    const loginContentType = loginRes.headers()['content-type'] as string | undefined;
    if (!loginContentType || !loginContentType.includes('application/json')) {
      const text = await loginRes.text();
      throw new Error(`Login endpoint returned non-JSON (status ${loginRes.status()}): ${text.slice(0,1000)}`);
    }

    expect(loginRes.status()).toBe(200);
    const loginBody = await loginRes.json();
    expect(loginBody.user).toBeTruthy();
    expect(loginBody.user.email).toBe(email);
    // sensitive fields should not be present
    expect(loginBody.user.passwordHash).toBeUndefined();
    expect(loginBody.user.salt).toBeUndefined();
  });

  test('login fails with invalid password', async ({ request }) => {
    const email = `testuser_${Date.now()}@example.com`;
    // create a user directly via API
    const registerRes = await request.post(`${base}/api/auth/register`, {
      data: {
        nama: 'Fail User',
        kelas: 11,
        asal: 'Test School',
        minat: 'Testing',
        email,
        password: 'CorrectHorseBattery',
      },
    });

    const regCT = registerRes.headers()['content-type'] as string | undefined;
    if (!regCT || !regCT.includes('application/json')) {
      const text = await registerRes.text();
      throw new Error(`Register endpoint returned non-JSON (status ${registerRes.status()}): ${text.slice(0,1000)}`);
    }
    expect(registerRes.status()).toBe(201);
    createdEmails.push(email);

    // attempt login with wrong password
    const badLogin = await request.post(`${base}/api/auth/login`, {
      data: { email, password: 'wrong-password' },
    });
    const badCT = badLogin.headers()['content-type'] as string | undefined;
    if (!badCT || !badCT.includes('application/json')) {
      const text = await badLogin.text();
      throw new Error(`Login endpoint returned non-JSON (status ${badLogin.status()}): ${text.slice(0,1000)}`);
    }
    expect(badLogin.status()).toBe(401);
    const body = await badLogin.json();
    expect(body.error).toBeTruthy();
  });

  test.afterAll(async () => {
    if (createdEmails.length) {
      try {
        await prisma.user.deleteMany({ where: { email: { in: createdEmails } } });
      } catch (err) {
        console.warn('Cleanup failed', err);
      }
    }
    await prisma.$disconnect();
  });
});
