const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function readJSON(rel) {
  const p = path.join(__dirname, '..', rel);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function readTasksFromTs() {
  const p = path.join(__dirname, '..', 'data', 'tugas.ts');
  if (!fs.existsSync(p)) return [];
  const content = fs.readFileSync(p, 'utf-8');
  const match = content.match(/export const tasks:[\s\S]*?=\s*(\[[\s\S]*?\]);/m);
  if (!match) return [];
  const arrayCode = match[1];
  // Wrap in module and evaluate safely
  const sandbox = { module: {}, exports: {} };
  const script = new vm.Script('module.exports = ' + arrayCode, { filename: 'tugas.js' });
  const ctx = vm.createContext(sandbox);
  script.runInContext(ctx);
  return sandbox.module.exports || [];
}

async function upsertMapel(mapel) {
  return prisma.mapel.upsert({
    where: { slug: mapel.slug || mapel.name?.toLowerCase().replace(/\s+/g, '-') },
    update: { nama: mapel.name || mapel.nama },
    create: {
      nama: mapel.name || mapel.nama || 'Unnamed',
      slug: mapel.slug || (mapel.name || mapel.nama).toLowerCase().replace(/\s+/g, '-'),
      ilustrasi: mapel.ilustrasi || null,
    },
  });
}

async function main() {
  console.log('Starting seed...');

  const users = readJSON('data/users.json') || [];
  const siswa = readJSON('data/siswa.json') || [];
  const gurus = readJSON('data/guru.json') || [];
  const mapels = readJSON('data/mapel.json') || [];
  const tasks = readTasksFromTs();

  // Seed Mapels
  const mapelMap = {};
  for (const m of mapels) {
    const rec = await upsertMapel(m);
    mapelMap[rec.slug] = rec;
    console.log('Upserted mapel', rec.slug);
  }

  // Seed teachers from guru.json
  const teacherMap = {};
  for (const g of gurus) {
    const externalId = g.id ? String(g.id) : `guru_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
    const nama = g.nama || g.name;
    const email = (g.email && g.email.trim()) || `${nama.toLowerCase().replace(/\s+/g, '')}@example.com`;
    const t = await prisma.user.upsert({
      where: { email },
      update: { nama, bio: g.bio || null },
      create: { externalId, role: 'TEACHER', nama, email, bio: g.bio || null },
    });
    teacherMap[t.nama] = t;
    console.log('Upserted teacher', t.nama);
  }

  // Seed users from users.json
  for (const u of users) {
    const externalId = u.id || `user_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
    const role = (u.role && String(u.role).toUpperCase() === 'ADMIN') ? 'ADMIN' : (u.role && String(u.role).toUpperCase() === 'TEACHER' ? 'TEACHER' : 'STUDENT');
    const email = u.email || null;
    const createData = {
      externalId,
      role,
      nama: u.nama || 'Unknown',
      email,
      passwordHash: u.passwordHash || null,
      salt: u.salt || null,
      kelas: u.kelas ? String(u.kelas) : null,
      asal: u.asal || null,
      minat: u.minat || null,
      createdAt: u.createdAt ? new Date(u.createdAt) : undefined,
    };
    // If email exists, upsert by email; otherwise upsert by externalId if present, else create
    let rec;
    try {
      if (email) {
        rec = await prisma.user.upsert({ where: { email }, update: createData, create: createData });
      } else if (externalId) {
        rec = await prisma.user.upsert({ where: { externalId }, update: createData, create: createData });
      } else {
        rec = await prisma.user.create({ data: createData });
      }
      console.log('Upserted user', rec.nama || rec.id);
    } catch (err) {
      console.warn('Failed to upsert user', u, err.message || err);
    }
  }

  // Seed siswa (additional students)
  for (const s of siswa) {
    const externalId = s.id ? String(s.id) : `siswa_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
    const nama = s.nama || 'Unknown';
    const email = s.email && s.email.trim() ? s.email : null;
    const createData = {
      externalId,
      role: 'STUDENT',
      nama,
      email,
      kelas: s.kelas ? String(s.kelas) : null,
      asal: s.asal || null,
      minat: s.minat || null,
    };
    try {
      if (email) {
        await prisma.user.upsert({ where: { email }, update: createData, create: createData });
      } else if (externalId) {
        await prisma.user.upsert({ where: { externalId }, update: createData, create: createData });
      } else {
        await prisma.user.create({ data: createData });
      }
      console.log('Inserted student', nama);
    } catch (err) {
      console.warn('Failed to insert student', s, err.message || err);
    }
  }

  // Seed tasks as Assignments
  for (const t of tasks) {
    try {
      // subject: find by slug
      const slug = (t.subjectSlug || t.subject || '').toLowerCase();
      let subject = null;
      if (slug && mapelMap[slug]) subject = mapelMap[slug];
      if (!subject && slug) {
        subject = await upsertMapel({ name: t.subject, slug });
        mapelMap[subject.slug] = subject;
      }

      // teacher
      let teacher = null;
      if (t.teacher) teacher = teacherMap[t.teacher];
      if (!teacher && t.teacher) {
        // try to lookup in users
        teacher = await prisma.user.findFirst({ where: { nama: t.teacher } });
        if (!teacher) {
          teacher = await prisma.user.create({ data: { externalId: `guru_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, role: 'TEACHER', nama: t.teacher, email: `${t.teacher.toLowerCase().replace(/\s+/g, '')}@example.com`, bio: null } });
        }
        teacherMap[teacher.nama] = teacher;
      }

      if (!subject) {
        console.warn('Skipping task, no subject found or created for', t.id, t.title);
        continue;
      }

      // create assignment
      const assignment = await prisma.assignment.upsert({
        where: { id: t.id },
        update: {
          title: t.title,
          description: t.description || null,
          status: t.status || 'pending',
          dueDate: t.dueDate ? new Date(t.dueDate) : null,
          submittedDate: t.submittedDate ? new Date(t.submittedDate) : null,
          grade: t.grade || null,
          feedback: t.feedback || null,
          attachments: t.attachments || null,
          subjectId: subject.id,
          teacherId: teacher ? teacher.id : null,
        },
        create: {
          id: t.id,
          title: t.title,
          description: t.description || null,
          status: t.status || 'pending',
          dueDate: t.dueDate ? new Date(t.dueDate) : null,
          submittedDate: t.submittedDate ? new Date(t.submittedDate) : null,
          grade: t.grade || null,
          feedback: t.feedback || null,
          attachments: t.attachments || null,
          subjectId: subject.id,
          teacherId: teacher ? teacher.id : null,
        },
      });

      // ensure MapelTeacher link
      if (teacher) {
        const exists = await prisma.mapelTeacher.findFirst({ where: { mapelId: subject.id, teacherId: teacher.id } });
        if (!exists) {
          await prisma.mapelTeacher.create({ data: { mapelId: subject.id, teacherId: teacher.id } });
        }
      }

      console.log('Upserted assignment', assignment.id);
    } catch (err) {
      console.warn('Failed to upsert task', t.id, err.message || err);
    }
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error('Seed error', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
