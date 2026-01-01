import { test, expect } from '@playwright/test';

test.describe('Signup form', () => {
  test('renders and validates basic fields', async ({ page }) => {
    const base = process.env.BASE_URL || 'http://localhost:3000';
    await page.goto(`${base}/signup`);

    // Check form fields
    await expect(page.getByLabel('Nama Lengkap')).toBeVisible();
    await expect(page.getByLabel('Pilih Kelas')).toBeVisible();
    await expect(page.getByLabel('Asal Sekolah')).toBeVisible();
    await expect(page.getByLabel('Minat / Interest')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Konfirmasi Password', { exact: true })).toBeVisible();

    // Try submitting empty form and expect an error message
    await page.getByRole('button', { name: /Daftar Sekarang/i }).click();
    // The page has multiple elements with role="alert" (including route announcer), target the form error
    await expect(page.locator('#form-error')).toBeVisible();
  });
});
