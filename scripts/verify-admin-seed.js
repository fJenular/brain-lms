const { PrismaClient } = require('@prisma/client');
const { scryptSync } = require('crypto');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@brain.lms';
  const password = process.env.ADMIN_PASSWORD || 'admin@brain.lms';

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`ADMIN NOT FOUND: No user found with email ${email}`);
    process.exitCode = 2;
    return;
  }

  const salt = typeof user.salt === 'string' ? user.salt : null;
  const storedHash = typeof user.passwordHash === 'string' ? user.passwordHash : null;

  if (!salt || !storedHash) {
    console.error('INVALID USER: admin user is missing salt or passwordHash in the database.');
    console.error(JSON.stringify(user, null, 2));
    process.exitCode = 3;
    return;
  }

  const derived = scryptSync(password, salt, 64).toString('hex');

  if (derived === storedHash) {
    console.log(`OK: admin credentials match for ${email}`);
    process.exitCode = 0;
  } else {
    console.error('MISMATCH: provided ADMIN_PASSWORD does not match stored password hash.');
    console.error(`DB hash : ${storedHash}`);
    console.error(`derived  : ${derived}`);
    console.error(`To fix: run \`ADMIN_PASSWORD='yourpassword' node scripts/set-admin.js\``);
    process.exitCode = 4;
  }
}

main()
  .catch((e) => {
    console.error('ERROR', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
