import { describe, it, expect } from 'vitest';
import {
  DAFTAR_PRESET_STRUKTUR,
  PRESET_OSIS_SANTRI,
  PRESET_PANITIA_PERNIKAHAN,
  PRESET_RT_RW,
  PRESET_PENGURUS_DKM,
} from './presetStruktur';
import { SOP_AMANAH_BAKU } from '../../db/seed';

describe('Preset Struktur Organisasi & Contoh Nama', () => {
  it('semua preset struktur membawa contoh nama Ahmad dan tidak memuat nama orang asli', () => {
    for (const p of DAFTAR_PRESET_STRUKTUR) {
      expect(p.items.length).toBeGreaterThan(0);
      for (const item of p.items) {
        expect(item.picNama).toBe('Ahmad');
        if (item.sub) {
          for (const s of item.sub) {
            expect(s.picNama).toBe('Ahmad');
          }
        }
      }
    }
  });

  it('PRESET_OSIS_SANTRI memiliki PEMBINA OSIS / MUSYRIF dengan contoh nama Ahmad', () => {
    const pembina = PRESET_OSIS_SANTRI.items.find((i) => i.judul === 'PEMBINA OSIS / MUSYRIF');
    expect(pembina).toBeDefined();
    expect(pembina?.picNama).toBe('Ahmad');

    const ketua = PRESET_OSIS_SANTRI.items.find((i) => i.judul === 'KETUA OSIS');
    expect(ketua).toBeDefined();
    expect(ketua?.picNama).toBe('Ahmad');
  });

  it('SOP_AMANAH_BAKU di seed membawa contoh nama Ahmad pada seluruh jabatan dan tugas', () => {
    for (const item of SOP_AMANAH_BAKU.items) {
      expect(item.picNama).toBe('Ahmad');
      if (item.sub) {
        for (const s of item.sub) {
          expect(s.picNama).toBe('Ahmad');
        }
      }
    }
  });
});
