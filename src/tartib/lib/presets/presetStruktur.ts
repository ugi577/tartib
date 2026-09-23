// Preset Struktur Organisasi (Katalog Template Siap Pakai)
//
// Sesi 22: Tartib adalah aplikasi publik (APK + GitHub Pages).
// Preset struktur menggunakan contoh nama generik ("Ahmad") sebagai contoh
// pengisian PIC, sehingga tidak membawa nama pribadi asli orang tertentu.
// Pengguna dapat mengganti atau mengosongkan nama PIC di halaman Struktur PIC.

export interface ItemStrukturPreset {
  judul: string;
  /** Contoh nama PIC (mis. 'Ahmad') atau kosong. */
  picNama?: string;
  catatan: string;
  rutin: 'Pimpinan' | 'Pengurus Inti' | 'Divisi';
  sub?: { judul: string; picNama?: string; catatan?: string }[];
}

export interface PresetStruktur {
  id: string;
  nama: string;
  kategori: 'struktur';
  deskripsi: string;
  ikon: string;
  items: ItemStrukturPreset[];
}

export const PRESET_PANITIA_PERNIKAHAN: PresetStruktur = {
  id: 'struktur-pernikahan',
  nama: 'Panitia Pernikahan / Walimah',
  kategori: 'struktur',
  deskripsi: 'Susunan kepanitiaan resepsi & akad nikah keluarga, lengkap dengan seksi among tamu & konsumsi.',
  ikon: '💍',
  items: [
    { judul: 'PENASIHAT & SHOHIBUL HAJAT', picNama: 'Ahmad', catatan: '🌟', rutin: 'Pimpinan' },
    { judul: 'KETUA PANITIA', picNama: 'Ahmad', catatan: '👑', rutin: 'Pengurus Inti' },
    { judul: 'SEKRETARIS', picNama: 'Ahmad', catatan: '📋', rutin: 'Pengurus Inti', sub: [
      { judul: 'Buku Tamu & Kotak Amplop', picNama: 'Ahmad' },
      { judul: 'Daftar Souvenir Tamu', picNama: 'Ahmad' },
    ]},
    { judul: 'BENDAHARA', picNama: 'Ahmad', catatan: '💰', rutin: 'Pengurus Inti', sub: [
      { judul: 'Pembayaran Vendor Katering & Dekor', picNama: 'Ahmad' },
      { judul: 'Amplop Petugas KUA & Saksi', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI ACARA & AKAD', picNama: 'Ahmad', catatan: '🕌', rutin: 'Divisi', sub: [
      { judul: 'Kordinasi Penghulu KUA', picNama: 'Ahmad' },
      { judul: 'Qari Pembaca Al-Quran', picNama: 'Ahmad' },
      { judul: 'MC Resepsi & Akad', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI KONSUMSI', picNama: 'Ahmad', catatan: '🍽️', rutin: 'Divisi', sub: [
      { judul: 'Cek Menu VIP Keluarga', picNama: 'Ahmad' },
      { judul: 'Pengecekan Prasmanan Reguler', picNama: 'Ahmad' },
      { judul: 'Air Minum & Es Buah', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI AMONG TAMU', picNama: 'Ahmad', catatan: '🤝', rutin: 'Divisi', sub: [
      { judul: 'Penyambutan Besan & Rombongan', picNama: 'Ahmad' },
      { judul: 'Pemandu Jalur Pengantin', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI PERLENGKAPAN & SOUND', picNama: 'Ahmad', catatan: '📦', rutin: 'Divisi', sub: [
      { judul: 'Genset & Catu Daya', picNama: 'Ahmad' },
      { judul: 'Mic Akad & Sound System', picNama: 'Ahmad' },
      { judul: 'AC Portabel & Kipas Blower', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI DOKUMENTASI', picNama: 'Ahmad', catatan: '📷', rutin: 'Divisi', sub: [
      { judul: 'Foto Akad & Sungkeman', picNama: 'Ahmad' },
      { judul: 'Video Cinematic Resepsi', picNama: 'Ahmad' },
    ]},
  ],
};

export const PRESET_OSIS_SANTRI: PresetStruktur = {
  id: 'struktur-osis',
  nama: 'OSIS / Organisasi Santri Pesantren',
  kategori: 'struktur',
  deskripsi: 'Bagan organisasi kepengurusan santri putra/putri, seksi ibadah, kedisiplinan, bahasa, dan kebersihan.',
  ikon: '🎓',
  items: [
    { judul: 'PEMBINA OSIS / MUSYRIF', picNama: 'Ahmad', catatan: '🕌', rutin: 'Pimpinan' },
    { judul: 'KETUA OSIS', picNama: 'Ahmad', catatan: '👑', rutin: 'Pengurus Inti', sub: [
      { judul: 'Kontrol Harian Disiplin Santri', picNama: 'Ahmad' },
      { judul: 'Laporan Pekanan ke Pengasuh', picNama: 'Ahmad' },
    ]},
    { judul: 'WAKIL KETUA', picNama: 'Ahmad', catatan: '⚡', rutin: 'Pengurus Inti' },
    { judul: 'SEKRETARIS OSIS', picNama: 'Ahmad', catatan: '📋', rutin: 'Pengurus Inti', sub: [
      { judul: 'Absensi Halaqah & Jamaah', picNama: 'Ahmad' },
      { judul: 'Papan Pengumuman Asrama', picNama: 'Ahmad' },
    ]},
    { judul: 'BENDAHARA', picNama: 'Ahmad', catatan: '💰', rutin: 'Pengurus Inti', sub: [
      { judul: 'Uang Kas Kebersihan & Obat', picNama: 'Ahmad' },
      { judul: 'Iuran Kegiatan Santri', picNama: 'Ahmad' },
    ]},
    { judul: 'DIVISI IBADAH & TAHFIDZ', picNama: 'Ahmad', catatan: '📖', rutin: 'Divisi', sub: [
      { judul: 'Jadwal Muadzin 5 Waktu', picNama: 'Ahmad' },
      { judul: 'Imam Cadangan Shalat Rawatib', picNama: 'Ahmad' },
      { judul: 'Penertiban Shaf Masjid', picNama: 'Ahmad' },
    ]},
    { judul: 'DIVISI BAHASA (ARAB & INGGRIS)', picNama: 'Ahmad', catatan: '🗣️', rutin: 'Divisi', sub: [
      { judul: 'Kosakata Harian (Mufrodat)', picNama: 'Ahmad' },
      { judul: 'Penegakan Mahkamah Bahasa', picNama: 'Ahmad' },
    ]},
    { judul: 'DIVISI KEAMANAN & DISIPLIN', picNama: 'Ahmad', catatan: '🔒', rutin: 'Divisi', sub: [
      { judul: 'Ronda Malam & Kunci Gerbang', picNama: 'Ahmad' },
      { judul: 'Membangunkan Shalat Subuh', picNama: 'Ahmad' },
      { judul: 'Penertiban Sandal & Jemuran', picNama: 'Ahmad' },
    ]},
    { judul: 'DIVISI KEBERSIHAN & LINGKUNGAN', picNama: 'Ahmad', catatan: '🧹', rutin: 'Divisi', sub: [
      { judul: 'Piket Kamar Mandi & Aula', picNama: 'Ahmad' },
      { judul: 'Kerja Bakti Ahad Pagi', picNama: 'Ahmad' },
      { judul: 'Pengontrolan Tempat Sampah', picNama: 'Ahmad' },
    ]},
  ],
};

export const PRESET_RT_RW: PresetStruktur = {
  id: 'struktur-rtrw',
  nama: 'Pengurus Rukun Tetangga (RT / RW)',
  kategori: 'struktur',
  deskripsi: 'Struktur pengurus lingkungan warga: Ketua RT, Bendahara Kas, Seksi Ronda/Siskamling, dan Sosial.',
  ikon: '🏘️',
  items: [
    { judul: 'KETUA RT / RW', picNama: 'Ahmad', catatan: '🏛️', rutin: 'Pimpinan' },
    { judul: 'SEKRETARIS RT', picNama: 'Ahmad', catatan: '📋', rutin: 'Pengurus Inti', sub: [
      { judul: 'Surat Pengantar Warga', picNama: 'Ahmad' },
      { judul: 'Pembaruan Data Kependudukan KK', picNama: 'Ahmad' },
    ]},
    { judul: 'BENDAHARA RT', picNama: 'Ahmad', catatan: '💰', rutin: 'Pengurus Inti', sub: [
      { judul: 'Iuran Sampah & Keamanan Bulanan', picNama: 'Ahmad' },
      { judul: 'Laporan Kas Warga Transparan', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI KEAMANAN & SISKAMLING', picNama: 'Ahmad', catatan: '🔒', rutin: 'Divisi', sub: [
      { judul: 'Jadwal Ronda Malam Warga', picNama: 'Ahmad' },
      { judul: 'Kordinasi Satpam Portal Perumahan', picNama: 'Ahmad' },
      { judul: 'Pengecekan CCTV Lingkungan', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI KEBERSIHAN & LINGKUNGAN', picNama: 'Ahmad', catatan: '🌳', rutin: 'Divisi', sub: [
      { judul: 'Jadwal Petugas Gerobak Sampah', picNama: 'Ahmad' },
      { judul: 'Kerja Bakti Selokan Bulanan', picNama: 'Ahmad' },
      { judul: 'Penerangan Jalan Gang', picNama: 'Ahmad' },
    ]},
    { judul: 'SEKSI SOSIAL & KEMATIAN', picNama: 'Ahmad', catatan: '🤝', rutin: 'Divisi', sub: [
      { judul: 'Penyaluran Santunan Rukun Kematian', picNama: 'Ahmad' },
      { judul: 'Bantuan Warga Sakit / Kurang Mampu', picNama: 'Ahmad' },
    ]},
  ],
};

export const PRESET_PENGURUS_DKM: PresetStruktur = {
  id: 'struktur-dkm',
  nama: 'Pengurus DKM (Dewan Kemakmuran Masjid)',
  kategori: 'struktur',
  deskripsi: 'Struktur kepengurusan takmir masjid: Dewan Penasihat, Imam Rawatib, Bidang Idarah, Imarah, dan Riayah.',
  ikon: '🕌',
  items: [
    { judul: 'KETUA DEWAN PENASIHAT', picNama: 'Ahmad', catatan: '🌟', rutin: 'Pimpinan' },
    { judul: 'KETUA DKM MASJID', picNama: 'Ahmad', catatan: '👑', rutin: 'Pengurus Inti' },
    { judul: 'SEKRETARIS DKM', picNama: 'Ahmad', catatan: '📋', rutin: 'Pengurus Inti', sub: [
      { judul: 'Jadwal Penceramah Khutbah Jumat', picNama: 'Ahmad' },
      { judul: 'Notulensi Rapat Syuro Takmir', picNama: 'Ahmad' },
    ]},
    { judul: 'BENDAHARA KAS MASJID', picNama: 'Ahmad', catatan: '💰', rutin: 'Pengurus Inti', sub: [
      { judul: 'Penghitungan Kotak Infaq Jumat', picNama: 'Ahmad' },
      { judul: 'Pengumuman Saldo Kas Masjid di Papan', picNama: 'Ahmad' },
    ]},
    { judul: 'IMAM RAWATIB & MUADZIN', picNama: 'Ahmad', catatan: '📖', rutin: 'Divisi', sub: [
      { judul: 'Imam Shalat Fardhu 5 Waktu', picNama: 'Ahmad' },
      { judul: 'Kumandang Adzan Tepat Waktu', picNama: 'Ahmad' },
    ]},
    { judul: 'BIDANG IMARAH (DAKWAH & KAJIAN)', picNama: 'Ahmad', catatan: '🎙️', rutin: 'Divisi', sub: [
      { judul: 'Kajian Rutin Subuh Ahad', picNama: 'Ahmad' },
      { judul: 'PHBI (Maulid, Isra Miraj, Idul Adha)', picNama: 'Ahmad' },
      { judul: 'Pendidikan TPA / TPQ Anak', picNama: 'Ahmad' },
    ]},
    { judul: 'BIDANG RI’AYAH (PEMELIHARAAN & KEBERSIHAN)', picNama: 'Ahmad', catatan: '🧹', rutin: 'Divisi', sub: [
      { judul: 'Kebersihan Karpet & Tempat Wudhu', picNama: 'Ahmad' },
      { judul: 'Cek AC, Kipas Angin, & Sound Masjid', picNama: 'Ahmad' },
      { judul: 'Kerapihan Sandal & Parkiran', picNama: 'Ahmad' },
    ]},
  ],
};

export const DAFTAR_PRESET_STRUKTUR: PresetStruktur[] = [
  PRESET_PANITIA_PERNIKAHAN,
  PRESET_OSIS_SANTRI,
  PRESET_RT_RW,
  PRESET_PENGURUS_DKM,
];
