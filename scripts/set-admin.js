const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync } = require('crypto');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@brain.lms';
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.error('ERROR: ADMIN_PASSWORD env var is not set. Aborting to avoid storing plaintext in files.');
    process.exit(1);
  }

  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      nama: 'Administrator',
      role: 'ADMIN',
      passwordHash: hash,
      salt,
    },
    create: {
      externalId: `admin_${Date.now()}`,
      role: 'ADMIN',
      nama: 'Administrator',
      email,
      passwordHash: hash,
      salt,
      createdAt: new Date(),
    },
  });

  console.log('Upserted admin user:', user.email, 'id:', user.id);
}

main()
  .catch((e) => {
    console.error('Error upserting admin user', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
