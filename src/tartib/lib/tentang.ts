// Tentang & Dukungan — rilis gratis (Batch R, K-30).
//
// Satu sumber untuk versi, tautan dukungan, dan syarat penggunaan. VERSI wajib
// sama dengan versionName android/app/build.gradle dan "version" package.json —
// scripts/cek-versi.mjs menggagalkan `pnpm apk` bila berbeda. (Jangan import
// package.json di kode klien: isinya ikut terbundel.)

export const VERSI = '0.3.0';
export const NAMA_APP = 'Tartib';
export const PENGEMBANG = 'ahmadbs · kontak@syajarah.com';
export const TELEPON_PENGEMBANG = '085212351117';
export const KONTAK_WA = 'https://wa.me/6285212351117';
export const KANAL_RESMI = 'https://syajarah.com';
/** Belum ada grup penguji untuk Tartib; isi URL bila sudah ada — kosong = tidak tampil. */
export const GRUP_PENGUJI = '';

const waDenganPesan = (pesan: string) => `${KONTAK_WA}?text=${encodeURIComponent(pesan)}`;

export function tautanLaporBug(versi: string = VERSI): string {
  return waDenganPesan(
    `Assalamu'alaikum, saya ingin melaporkan bug ${NAMA_APP} v${versi}.\n\n` +
      'Yang terjadi:\n\nMenu/langkah sebelum bug muncul:\n\nMerek/tipe HP atau peramban:',
  );
}

/** Dukungan langsung lewat WhatsApp (keputusan Ahmad: pengganti Saweria). */
export function tautanDukung(versi: string = VERSI): string {
  return waDenganPesan(`Assalamu'alaikum, saya ingin mendukung pengembangan ${NAMA_APP} (v${versi}).`);
}

export const SYARAT_PENGGUNAAN: readonly string[] = [
  `${NAMA_APP} gratis untuk dipakai siapa saja, tanpa aktivasi, tanpa langganan, dan tanpa batas jumlah SOP atau template.`,
  'Dilarang menjual ulang aplikasi ini, atau menyebarkannya dalam bentuk yang sudah dimodifikasi, tanpa izin tertulis pengembang.',
  'Unduh hanya dari kanal resmi (syajarah.com). Salinan yang diubah orang lain bisa tidak aman dan tidak kami layani.',
  'Dokumen yang Anda buat adalah milik Anda. Semua data tersimpan di perangkat ini saja — buat cadangan secara berkala.',
];
