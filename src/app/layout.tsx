import type { Metadata } from 'next';
import './globals.css';
import { EDISI_UJI } from '../tartib/lib/edisi';

// Edisi uji: kaki cetak di kotak margin @page — mengisi margin kertas saja,
// jadi ukuran & tata letak lembar tidak berubah.
const KAKI_CETAK_UJI =
  '@media print{@page{@bottom-center{content:"Dibuat dengan Syajarah.Tartib (versi gratis) · 0852-1235-1117";font-size:7pt;color:#888}}}';

// Satu kalimat identitas produk — sama dengan README.md dan TentangView (sesi 22).
export const metadata: Metadata = {
  title: 'Tartib',
  description: 'Struktur organisasi, jadwal KBM, dan SOP acara siap cetak — offline, tanpa akun.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {EDISI_UJI && <style>{KAKI_CETAK_UJI}</style>}
        {children}
      </body>
    </html>
  );
}
