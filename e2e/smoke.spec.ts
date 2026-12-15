import { expect, test, type Page } from '@playwright/test';

// Smoke test alur utama Tartib di browser sungguhan. Setiap test mendapat
// konteks browser baru → IndexedDB kosong → seed contoh berjalan ulang.

const TAB = ['Beranda', 'Template', 'Acara', 'Tamu & Porsi', 'Evaluasi', 'Tentang'] as const;

function pantauError(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

async function buatAcara(page: Page, nama: string) {
  await page.goto('/?view=acara');
  await page.getByRole('button', { name: 'Buat Acara' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Buat Acara dari Template')).toBeVisible();
  await dialog.getByPlaceholder('mis. Tasyakuran Khatam 2026').fill(nama);
  await dialog.locator('input[type="date"]').fill('2026-12-31');
  await dialog.getByPlaceholder('mis. Aula Utama').fill('Aula Utama');
  await dialog.getByRole('button', { name: 'Buat Acara' }).click();
  await expect(dialog).toBeHidden();
}

test('semua tab terbuka tanpa error dan terjangkau di layar', async ({ page }) => {
  const errors = pantauError(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Tartib');

  for (const label of TAB) {
    const tab = page.getByRole('link', { name: label, exact: true }).first();
    await tab.scrollIntoViewIfNeeded();
    await expect(tab).toBeInViewport();
    await tab.click();
    await expect(page.locator('main, body').first()).toBeVisible();
  }

  // Tidak boleh ada scroll horizontal (regresi BUG-U2 di lebar ponsel).
  const melebar = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(melebar).toBe(false);
  expect(errors).toEqual([]);
});

test('template contoh dari seed tampil', async ({ page }) => {
  await page.goto('/?view=template');
  await expect(page.getByRole('heading', { name: 'Template SOP Acara' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Buka' }).first()).toBeVisible();
});

test('buat acara dari template, isi PIC, dan data bertahan setelah reload', async ({ page }) => {
  const errors = pantauError(page);
  await buatAcara(page, 'Tasyakuran Uji E2E');

  // Setelah dibuat, papan acara langsung terbuka.
  await expect(page.getByRole('heading', { name: 'Tasyakuran Uji E2E', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'PIC Divisi' })).toBeVisible();

  // Isi PIC divisi pertama.
  await page.getByPlaceholder('Nama PIC').first().fill('Ustadz Fulan');
  await page.getByRole('button', { name: 'Simpan', exact: true }).first().click();
  await expect(page.getByText('PIC: Ustadz Fulan')).toBeVisible();

  // Ekspor Markdown menghasilkan unduhan .md.
  const [unduhan] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Ekspor Markdown' }).click(),
  ]);
  expect(unduhan.suggestedFilename()).toMatch(/\.md$/);

  // IndexedDB: data tetap ada setelah reload.
  await page.reload();
  await expect(page.getByText('Tasyakuran Uji E2E', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Buka' }).first().click();
  await expect(page.getByText('PIC: Ustadz Fulan')).toBeVisible();
  expect(errors).toEqual([]);
});

test('tamu: kelompok + RSVP hadir masuk ke kalkulator porsi', async ({ page }) => {
  const errors = pantauError(page);
  await buatAcara(page, 'Walimah Uji E2E');

  await page.goto('/?view=tamu');
  await page.getByRole('button', { name: 'Buka' }).first().click();
  await expect(page.getByRole('heading', { name: 'Walimah Uji E2E', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Tambah Kelompok' }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByPlaceholder('mis. Wali Santri').fill('Wali Santri');
  await dialog.getByRole('button', { name: 'Simpan' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: /Wali Santri/ }).click();
  await page.getByRole('button', { name: '+ Catat RSVP' }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nama tamu').fill('Bapak Ahmad');
  await dialog.getByLabel('Status').selectOption('HADIR');
  await dialog.getByLabel('Jumlah rombongan').fill('4');
  await dialog.getByRole('button', { name: 'Simpan' }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByText('Bapak Ahmad')).toBeVisible();
  await expect(page.getByText(/^RSVP hadir 4 ×/)).toBeVisible();
  expect(errors).toEqual([]);
});
