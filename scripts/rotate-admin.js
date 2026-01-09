const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync } = require('crypto');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

function genPassword() {
  // 16 bytes -> 22 chars base64url which is safe to use
  return randomBytes(16).toString('base64url');
}

async function main() {
  const email = 'admin@brain.lms';
  let password = process.env.ADMIN_PASSWORD;
  const generated = !password;
  if (!password) password = genPassword();

  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');

  // Update or create admin user in DB
  const updated = await prisma.user.upsert({
    where: { email },
    update: { passwordHash: hash, salt },
    create: {
      externalId: `admin_rotated_${Date.now()}`,
      role: 'ADMIN',
      nama: 'Administrator',
      email,
      passwordHash: hash,
      salt,
      createdAt: new Date(),
    },
  });

  // Update data/users.json for parity
  const p = path.join(process.cwd(), 'data', 'users.json');
  if (fs.existsSync(p)) {
    const arr = JSON.parse(fs.readFileSync(p, 'utf-8'));
    const idx = arr.findIndex((u) => u.email === email);
    const entry = {
      id: 'user_admin_manual',
      nama: 'Administrator',
      kelas: 0,
      asal: 'local',
      minat: 'admin',
      email,
      role: 'admin',
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    if (idx !== -1) arr[idx] = { ...arr[idx], ...entry };
    else arr.push(entry);
    fs.writeFileSync(p, JSON.stringify(arr, null, 2), 'utf-8');
    console.log('Updated data/users.json');
  }

  console.log('Admin user upserted (id:', updated.id, ')');
  console.log('\nNEW ADMIN PASSWORD (save this now):');
  console.log(password);
  if (generated) console.log('\nNote: this password was generated for you. It will NOT be stored in the repo.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error('Rotation failed', e);
  process.exit(1);
});
