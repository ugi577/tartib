// Edisi build (keputusan Syajarah 24 Sep 2026, opsi 1A): satu basis kode, dua APK.
//  - 'uji'   → APK/web gratis: semua modul & katalog preset terbuka, pembuatan
//              dibatasi ringan (BATAS_UJI), watermark & kontak pengembang tampil,
//              hasil cetak memuat kaki "versi gratis". Cadangan TIDAK pernah dikunci.
//  - 'penuh' → APK untuk pembeli: tanpa batas, tanpa watermark & kontak.
// Bawaan = 'uji' (fail-safe): lupa flag tidak pernah menghasilkan build penuh.

export const EDISI: 'uji' | 'penuh' = process.env.NEXT_PUBLIC_EDISI === 'penuh' ? 'penuh' : 'uji';
export const EDISI_UJI = EDISI === 'uji';

export const BATAS_UJI = {
  sopKustom: 2, // papan SOP buatan sendiri (papan baku tidak dihitung)
  templateAktif: 4, // 2 template bawaan (contoh + panduan) + 2 buatan sendiri
} as const;

export const PESAN_BATAS_UJI =
  'Versi uji dibatasi. Versi lengkap tanpa batas: WhatsApp 0852-1235-1117 atau syajarah.com/store.';
