import { test, expect } from '@playwright/test';
import prisma from '../../lib/prisma';

const createdIds: number[] = [];

test.describe('Admin Mapel (API + UI)', () => {
  const base = process.env.BASE_URL || 'http://localhost:3000';

  test('API: create -> update -> delete mapel', async ({ request }) => {
    const name = `E2E Mapel ${Date.now()}`;
    const createRes = await request.post(`${base}/api/admin/mapel`, {
      data: { name, slug: '', icon: '' },
    });
    expect(createRes.status()).toBe(201);
    const body = await createRes.json();
    expect(body.item).toBeTruthy();
    const id = Number(body.item.id);
    createdIds.push(id);

    // update
    const newName = name + ' Edited';
    const putRes = await request.put(`${base}/api/admin/mapel`, { data: { id, name: newName } });
    expect(putRes.status()).toBe(200);
    const putBody = await putRes.json();
    expect(putBody.item.name).toBe(newName);

    // delete
    const delRes = await request.delete(`${base}/api/admin/mapel`, { data: { id } });
    expect(delRes.status()).toBe(200);
  });

  test('UI: add, edit, delete mapel via admin page', async ({ page }) => {
    test.setTimeout(60000);
    const name = `E2E UI Mapel ${Date.now()}`;
    // Ensure a real admin is present and set in localStorage so admin pages are accessible in headless tests
    let adminUser = await prisma.user.findUnique({ where: { email: 'admin@brain.lms' } });
    if (!adminUser) {
      // create a minimal admin record if it doesn't exist
      await prisma.user.create({ data: { externalId: `admin_${Date.now()}`, role: 'ADMIN', nama: 'Administrator', email: 'admin@brain.lms' } });
      adminUser = await prisma.user.findUnique({ where: { email: 'admin@brain.lms' } });
    }
    // Store a JSON string in localStorage (escape via JSON.stringify twice to produce a quoted string)
    await page.addInitScript({ content: `window.localStorage.setItem('blms_admin', ${JSON.stringify(JSON.stringify(adminUser))});` });
    await page.goto(`${base}/admin/mapel`);
    await page.getByRole('button', { name: /Tambah Mapel/i }).click();

    // Wait for modal to appear and fill
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    // debug: list placeholders present on the page (for debugging failures)
    const placeholders = await page.locator('input, textarea').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('placeholder')));
    console.log('PLACEHOLDERS:', placeholders);
    // log dialog innerHTML for debugging
    const dialogHTML = await dialog.innerHTML();
    console.log('DIALOG HTML START', dialogHTML.slice(0, 2000), 'DIALOG HTML END');
    // inputs are rendered in a portal; scope the lookups to the page root
    await page.getByPlaceholder('Nama Mata Pelajaran').fill(name);
    await page.getByPlaceholder('Slug (opsional)').fill('');
    await page.getByPlaceholder('URL Ikon').fill('');
    await page.getByRole('button', { name: /Tambah/i }).click();

    // Wait for toast success
    await expect(page.locator('text=Mapel berhasil ditambahkan')).toBeVisible({ timeout: 3000 });

    // Ensure item appears in list and is visible
    const parent = page.locator('div', { has: page.locator('.font-medium', { hasText: name }) }).first();
    await expect(parent).toBeVisible({ timeout: 5000 });

    // Edit item: click Edit button near the item
    await parent.getByRole('button', { name: /Edit/i }).first().click();
    const editDialog = page.getByRole('dialog');
    await expect(editDialog).toBeVisible({ timeout: 5000 });

    const newName = name + ' Edited';
    // inputs are rendered in a portal; use page-level lookup
    await page.getByPlaceholder('Nama Mata Pelajaran').fill(newName);
    await page.getByRole('button', { name: /Simpan|Tambah/i }).click();
    await expect(page.locator('text=Mapel berhasil diperbarui')).toBeVisible({ timeout: 3000 });

    // Delete
    const editedParent = page.locator('div', { hasText: newName }).first();
    await expect(editedParent).toBeVisible({ timeout: 5000 });
    await editedParent.getByRole('button', { name: /Hapus/i }).first().click();
    // Confirm delete in dialog
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog).toBeVisible({ timeout: 5000 });
    // Delete confirmation buttons are also in a portal; click via page-level lookup
    await page.getByRole('button', { name: /^Hapus$/i }).click();
    await expect(page.locator('text=Mapel dihapus')).toBeVisible({ timeout: 3000 });

    // Ensure it's gone
    await expect(page.locator(`text=${newName}`)).not.toBeVisible();
  });

  test.afterAll(async () => {
    if (createdIds.length) {
      try {
        await prisma.mapel.deleteMany({ where: { id: { in: createdIds } } });
      } catch (err) {
        console.warn('Cleanup failed', err);
      }
    }
    await prisma.$disconnect();
  });
});
