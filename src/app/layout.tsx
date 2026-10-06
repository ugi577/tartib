import type { Metadata } from 'next';
import './globals.css';

// Kaki cetak di kotak margin @page — mengisi margin kertas saja, jadi ukuran &
// tata letak lembar tidak berubah. Semua build (rilis gratis, K-30).
const KAKI_CETAK =
  '@media print{@page{@bottom-center{content:"Dibuat dengan Syajarah.Tartib (gratis) · 0852-1235-1117";font-size:7pt;color:#888}}}';

// Satu kalimat identitas produk — sama dengan README.md dan TentangView (sesi 22).
export const metadata: Metadata = {
  title: 'Tartib',
  description: 'Struktur organisasi, jadwal KBM, dan SOP acara siap cetak — offline, tanpa akun.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <style>{KAKI_CETAK}</style>
        {children}
      </body>
    </html>
  );
}
