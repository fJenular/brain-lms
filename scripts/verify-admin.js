const { PrismaClient } = require('@prisma/client');
const { scryptSync } = require('crypto');
const prisma = new PrismaClient();

async function main() {
  const email = 'admin@brain.lms';
  const password = process.env.PASS;
  if (!password) {
    console.error('Usage: PASS=<password> node scripts/verify-admin.js');
    process.exit(1);
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error('Admin user not found');
    process.exit(1);
  }
  const salt = user.salt;
  const stored = user.passwordHash;
  const derived = scryptSync(password, salt, 64).toString('hex');
  if (derived === stored) console.log('Password verification: OK');
  else console.log('Password verification: FAILED');
  await prisma.$disconnect();
}

main().catch((e)=>{console.error(e); process.exit(1)});