import { Capacitor, registerPlugin } from '@capacitor/core';
import { tartibDb } from '../db/schema';
import { aturanPage } from '../lib/cetak/kertas';
import type { CetakPayload, TartibHost } from './TartibHost';

// Host mandiri: database tartib-db sendiri. Cabang, jumlah santri, dan
// petugas diisi manual (belum ada formulirnya di Batch A — hasil placeholder
// yang aman); cetak memakai plugin Cetak (PrintManager) di APK Android dan
// window.print() di browser.

interface PluginCetak {
  cetak(opsi: { namaDokumen: string }): Promise<void>;
}

const Cetak = registerPlugin<PluginCetak>('Cetak');

const ID_STYLE_PAGE = 'tartib-page';
const KELAS_BODY = 'cetak-lembar';
const KELAS_JALUR = 'cetak-jalur';

function apakahCetakNativeTersedia(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Cetak');
}

function namaDokumenCetak(payload: CetakPayload): string {
  if (payload.jenis === 'kanvas' && payload.judul.trim()) return payload.judul.trim();
  return (typeof document !== 'undefined' && document.title.trim()) || 'Tartib';
}

function pasangPenandaKanvas(payload: Extract<CetakPayload, { jenis: 'kanvas' }>): () => void {
  const lembar = document.getElementById('print-ready-sheet');
  const style = document.createElement('style');
  style.id = ID_STYLE_PAGE;
  style.textContent = aturanPage(payload.kertas, payload.orientasi);
  document.head.appendChild(style);

  const jalur: HTMLElement[] = [];
  let el = lembar?.parentElement ?? null;
  while (el && el !== document.body) {
    el.classList.add(KELAS_JALUR);
    jalur.push(el);
    el = el.parentElement;
  }
  document.body.classList.add(KELAS_BODY);

  let sudah = false;
  return () => {
    if (sudah) return;
    sudah = true;
    style.remove();
    jalur.forEach((e) => e.classList.remove(KELAS_JALUR));
    document.body.classList.remove(KELAS_BODY);
  };
}

/**
 * Cetak lembar Kanvas (sesi 22). Tiga hal yang dulu tidak pernah berlaku:
 *  1. @page ditulis bersarang di globals.css (tidak valid → dibuang browser),
 *     kini disuntik sebagai <style> tepat sebelum mencetak — satu-satunya
 *     cara membuat ukuran/orientasi kertas dinamis.
 *  2. Kerangka layar (padding main, meja kerja abu, toolbar) ikut tercetak;
 *     kini body diberi kelas `cetak-lembar` dan setiap LELUHUR lembar diberi
 *     `cetak-jalur` sehingga CSS cetak bisa menyembunyikan saudara-saudaranya
 *     dan mereset margin/padding/transform di sepanjang jalur — tanpa
 *     merender ulang dokumen.
 *  3. Semua penanda dicabut pada `afterprint` (browser) atau setelah promise
 *     plugin Cetak selesai (Android WebView tidak memancarkan `afterprint`),
 *     jadi tidak mencemari cetakan lain.
 */
async function cetakLembarKanvas(payload: Extract<CetakPayload, { jenis: 'kanvas' }>): Promise<void> {
  const bersihkan = pasangPenandaKanvas(payload);

  if (apakahCetakNativeTersedia()) {
    try {
      await Cetak.cetak({ namaDokumen: namaDokumenCetak(payload) });
    } finally {
      bersihkan();
    }
    return;
  }

  await new Promise<void>((selesai) => {
    const tutup = () => {
      bersihkan();
      selesai();
    };
    window.addEventListener('afterprint', tutup, { once: true });
    window.print();
    // window.print() memblokir sampai dialog ditutup di browser desktop; di
    // WebView yang tidak membuka dialog, tenggat ini yang memulihkan layar.
    window.setTimeout(tutup, 1500);
  });
}

export const standaloneHost: TartibHost = {
  db: tartibDb,
  getCabangList: async () => [],
  getJumlahSantri: async () => 0,
  cariPetugas: async () => [],
  cetak: async (payload) => {
    if (payload.jenis === 'kanvas') {
      await cetakLembarKanvas(payload);
      return;
    }
    if (apakahCetakNativeTersedia()) {
      await Cetak.cetak({ namaDokumen: namaDokumenCetak(payload) });
      return;
    }
    window.print();
  },
};
