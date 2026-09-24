// Batas edisi uji (keputusan 24 Sep 2026, opsi 1A): papan SOP kustom & template
// aktif dibatasi; papan baku dan versi template yang diarsip tidak dihitung.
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

import { tambahSop, SopError } from './sopService';
import { buatTemplate, TemplateError } from './templateService';

describe('edisi uji (bawaan build)', () => {
  beforeEach(() => {
    papan.length = 0;
    template.length = 0;
  });

  it('papan baku tidak dihitung; papan kustom ketiga ditolak', async () => {
    papan.push({ id: 'b1', baku: true, urutan: 1 });
    await tambahSop({ judul: 'SOP 1' });
    await tambahSop({ judul: 'SOP 2' });
    await expect(tambahSop({ judul: 'SOP 3' })).rejects.toThrow(SopError);
    await expect(tambahSop({ judul: 'SOP 3' })).rejects.toThrow(/Versi uji/);
  });

  it('template aktif kelima ditolak; versi yang diarsip tidak dihitung', async () => {
    template.push({ id: 't0', aktif: false }, ...['t1', 't2', 't3', 't4'].map((id) => ({ id, aktif: true })));
    await expect(buatTemplate({ jenisAcaraId: 'x', nama: 'Baru' })).rejects.toThrow(/Versi uji/);
    template.pop();
    // di bawah batas → lolos cek edisi, lanjut ke validasi biasa
    await expect(buatTemplate({ jenisAcaraId: 'x', nama: 'Baru' })).rejects.toThrow(TemplateError);
    await expect(buatTemplate({ jenisAcaraId: 'x', nama: 'Baru' })).rejects.toThrow(/Jenis acara/);
  });
});
