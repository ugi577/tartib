// Rilis gratis (Batch R, K-29): tidak ada batas jumlah papan SOP kustom maupun
// template aktif — dulu edisi uji menolak papan kustom ke-3 dan template ke-5.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const papan: { id: string; baku: boolean; urutan: number }[] = [];
const template: { id: string; aktif: boolean }[] = [];

vi.mock('../db/schema', () => ({
  buatId: () => Math.random().toString(36).slice(2),
  tartibDb: {
    sop: {
      orderBy: () => ({ toArray: async () => [...papan] }),
      add: async (s: { id: string; baku: boolean; urutan: number }) => void papan.push(s),
    },
    template: {
      filter: (f: (t: { aktif: boolean }) => boolean) => ({ count: async () => template.filter(f).length }),
    },
    jenisAcara: { get: async () => undefined },
  },
}));

import { tambahSop } from './sopService';
import { buatTemplate } from './templateService';
import { SYARAT_PENGGUNAAN, VERSI, tautanDukung, tautanLaporBug } from '../lib/tentang';

describe('rilis gratis — tanpa batas', () => {
  beforeEach(() => {
    papan.length = 0;
    template.length = 0;
  });

  it('papan SOP kustom ke-3 dan seterusnya diterima', async () => {
    papan.push({ id: 'b1', baku: true, urutan: 1 });
    for (let i = 1; i <= 5; i++) await tambahSop({ judul: `SOP ${i}` });
    expect(papan.filter((p) => !p.baku)).toHaveLength(5);
  });

  it('template aktif ke-5 tidak ditolak karena batas — hanya validasi biasa', async () => {
    template.push(...['t1', 't2', 't3', 't4', 't5'].map((id) => ({ id, aktif: true })));
    await expect(buatTemplate({ jenisAcaraId: 'x', nama: 'Baru' })).rejects.toThrow(/Jenis acara/);
  });
});

describe('Tentang & Dukungan', () => {
  it('tautan bug & dukung ke WhatsApp pengembang, bug membawa versi', () => {
    const bug = new URL(tautanLaporBug('9.9.9'));
    expect(bug.origin + bug.pathname).toBe('https://wa.me/6285212351117');
    expect(bug.searchParams.get('text')).toMatch(/Tartib v9\.9\.9/);
    expect(new URL(tautanDukung()).searchParams.get('text')).toMatch(/mendukung pengembangan Tartib/);
  });

  it('syarat: gratis + larangan jual ulang/modifikasi; versi semver', () => {
    expect(SYARAT_PENGGUNAAN.some((s) => /gratis/.test(s))).toBe(true);
    expect(SYARAT_PENGGUNAAN.some((s) => /menjual ulang/.test(s) && /modifikasi/.test(s))).toBe(true);
    expect(VERSI).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
