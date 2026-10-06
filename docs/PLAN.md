# PLAN — Tartib

Cara eksekusi proyek, batch demi batch. Sumber: `docs/BRIEF.md` Bagian 7.

- Tiap batch: **branch sendiri**, commit kecil per sub-langkah.
- Gate ditutup hanya dengan pernyataan eksplisit Ahmed untuk butir verifikasi manual.
- Routing model: Batch A & C (`clo` high), E & G (`clo` high/xhigh) — di situ aturan yang tidak boleh salah. Batch B, D, F boleh `glm`/`cc-deep` effort lo.
- **UI (perbaikan & percantikan tampilan):** **Batch U**, rencana lengkap di `docs/PLAN-UI.md` — memakai Browser pane bawaan agen (`preview_start`/`navigate`/`read_page`/`computer`) + token Tailwind; disetujui & dieksekusi 2026-08-22 (K-16).

---

## Konvensi commit

| Scope | Contoh |
|---|---|
| Dokumen | `docs(prd): ...`, `docs(plan): ...`, `docs(decisions): ...`, `docs(state): ...` |
| Fitur | `feat(tartib): ...` |
| Perbaikan | `fix(tartib): ...` |
| Test | `test(tartib): ...` |
| Fondasi/scaffold | `chore(scaffold): ...` |
| WIP / blocker | `wip(tartib): ...` — wajib disertai catatan di PROJECT-STATE |

Aturan:
- Commit kecil per sub-langkah; jangan mencampur dua batch dalam satu commit.
- Tidak commit perubahan UI sebelum verifikasi perangkat fisik.

## Protokol blocker

- **Error yang sama gagal diperbaiki 2×** → berhenti, lapor Ahmed dengan hipotesis dan yang sudah dicoba.
- Saat berhenti karena limit/blocker: **commit WIP** + tulis blocker di `docs/context/PROJECT-STATE.md` (Batch / Progress / Next step presisi / Files touched) → lalu berhenti.
- Model non-Claude yang menawarkan refactor di luar PLAN → **tolak, arahkan balik ke PLAN**.
- `PROJECT-STATE.md` dibaca **pertama** dan diperbarui **terakhir**, tanpa kecuali.
- Tidak ada dua sesi agent bersamaan pada repo yang sama.

---

## Batch A — Fondasi & skema · `clo` high

Branch: `batch-a-fondasi-skema`

1. `src/tartib/types/index.ts` — seluruh tipe dari PRD 5.1: `JenisAcara`, `Template`, `Fase`, `TemplateItem`, `Divisi`, `Acara`, `AcaraDivisi`, `Tugas`, `KelompokTamu`, `Rsvp`, `Perlengkapan`, `Evaluasi` + union `StatusAcara` / `StatusTugas` / `StatusRsvp` (PRD 5.2)
2. `src/tartib/db/schema.ts` — `class TartibDb extends Dexie` (`tartib-db`), versi 1, tabel `tartib_*` sesuai PRD 5.1
3. `src/tartib/db/seed.ts` — `seedDivisiBaku()` (13 divisi, daftar di BRIEF Bagian 8), `seedJenisAcara()` (8 jenis), `seedTemplateContoh()` (Tasyakuran Khatam, fase H-30…H+1, item dari Buku Panduan SOP Bagian 3 & 4)
4. `src/tartib/host/TartibHost.ts` — interface `TartibHost` (PRD 5.5) + `src/tartib/host/standaloneHost.ts` — `standaloneHost` (Dexie sendiri, `cetak` = `window.print()`)
5. `src/tartib/lib/porsi.ts` — `hitungPorsi()`, `hitungPeralatan()` (PRD 5.4) + `src/tartib/lib/porsi.test.ts` dengan fixture 21 Agustus (240 / 144 / 264)
6. `src/tartib/lib/rumusQty.ts` — `parseRumusQty(ekspresi: string, konteks): number`, parser terbatas (A-04, PRD 5.3) + test termasuk kasus tolak: `eval`, pemanggilan fungsi asing, token tak dikenal

**Gate A**
- [ ] `pnpm tsc --noEmit` bersih, nol `as any`
- [ ] `pnpm vitest run` hijau
- [ ] Seed menghasilkan 13 divisi + template contoh utuh
- [ ] Test porsi lulus dengan fixture 21 Agustus (240 / 144 / 264)
- [ ] Parser rumus menolak input berbahaya — ada test
- [ ] Tidak ada satu pun impor dari luar `src/tartib/` selain React & Dexie

## Batch B — Template CRUD · `glm`/`cc-deep` lo

Branch: `batch-b-template-crud`

1. `src/tartib/services/templateService.ts` — `buatTemplate()`, `duplikatTemplate()`, `versiBaruTemplate()`, `arsipTemplate()`
2. `src/tartib/services/divisiService.ts` — `daftarDivisi()`, `tambahDivisi()`, `ubahDivisi()`
3. Halaman `?view=template` — daftar template + editor fase + editor item (komponen `src/tartib/components/...`, pakai `usePagedList`)
4. `<AppDialog>` untuk semua konfirmasi (tidak ada `window.confirm`)

**Gate B**
- [ ] Template dapat dibuat, diduplikat, dan diversikan
- [ ] Fase dapat ditambah/urut ulang/hapus
- [ ] Item template terikat fase & divisi
- [ ] Versi lama tetap terbaca setelah versi baru dibuat
- [ ] Verifikasi manual Ahmed di perangkat fisik

## Batch C — Acara, tugas & aturan PIC · `clo` high ▲

Branch: `batch-c-acara-pic`

1. `src/tartib/services/acaraService.ts` — `buatDariTemplate()` melakukan **snapshot** (K-03, A-02): seluruh item tersalin ke `tartib_tugas`
2. `src/tartib/services/tugasService.ts` — `ubahStatusTugas()` (BELUM/JALAN/SELESAI/BATAL), `selesaikanPada()` saat SELESAI
3. `src/tartib/services/acaraDivisiService.ts` — `tetapkanPic()`, `daftarAcaraDivisi()`
4. **`acaraService.setStatus()` menegakkan A-01** — melempar `PicBelumLengkapError` bila ada divisi bertugas tanpa PIC; UI hanya menampilkan pesan
5. Halaman `?view=acara` — papan tugas per fase, tanggal nyata = `tanggal - offsetHari`
6. Indikator kesiapan: berapa divisi belum ber-PIC

**Gate C**
- [ ] Acara dibuat dari template → seluruh item tersalin sebagai tugas
- [ ] Mengubah template **tidak** mengubah acara yang sudah dibuat — ada test
- [ ] `setStatus('SIAP')` gagal bila ada divisi bertugas tanpa PIC — ada test
- [ ] Tanggal tiap fase terhitung benar dari tanggal acara
- [ ] Tidak ada jalur kode yang membaca `templateItem` untuk acara berjalan
- [ ] Verifikasi manual Ahmed di perangkat fisik

## Batch D — Tamu, porsi, perlengkapan · `cc-deep` lo

Branch: `batch-d-tamu-porsi`

1. `src/tartib/services/tamuService.ts` — CRUD `KelompokTamu`, `catatRsvp()` dengan **jumlah rombongan**, `rekapKelompok()`
2. Halaman `?view=tamu` — rekap per kelompok: diundang / konfirmasi / total orang
3. `src/tartib/services/perlengkapanService.ts` — `generatePerlengkapan()` dari `rumusQty` template
4. Panel porsi — menampilkan komponen perhitungan (rsvp × buffer + santri + panitia + cadangan), bukan hanya hasil; toggle tim pencuci

**Gate D** — LULUS 2026-08-22 (verifikasi browser in-app oleh agent, atas instruksi Ahmed "verif gate, buka browser di sini")
- [x] RSVP mencatat rombongan; rekap kelompok benar — "Wali Santri: diundang 100 · RSVP 2 · konfirmasi 1 · total orang 80" (rombongan BELUM tidak masuk hitungan hadir)
- [x] Porsi terhitung sesuai fixture 21 Agustus (240) — panel menampilkan komponen: 130×125%=163 + 47 + 20 + 10 = 240
- [x] Peralatan berubah saat opsi tim pencuci ditoggle (144 ↔ 264) — 0,6× ↔ 1,1×
- [x] Qty perlengkapan boleh ditimpa manual (`qtyFinal`=250) dan label "hitung otomatis: 240" (`qtyHitung`) tetap tersimpan

## Batch T — Ikhtisar eksekusi & Tentang (amandemen riset pasar 2026-08-22) · `glm` lo

Branch: `batch-t-ikhtisar-tentang` — ditambahkan dari riset lanskap Ahmed (K-13): celah terbesar
adalah jembatan dokumen SOP ↔ eksekusi real-time untuk acara kecil–menengah. Batch F (cetak
lembar tugas/buku acara) tidak terpengaruh; Batch T fokus lapisan ikhtisar + posisi produk.

1. `src/tartib/lib/ikhtisar.ts` — fungsi murni: `ikhtisarTugas` (persen selesai, BATAL dikecualikan dari penyebut), `ikhtisarPerDivisi`, `statusWaktuFase` (LALU/HARI_INI/MENDATANG), `faseHariIni`, `faseBerikutnya`
2. Papan acara — progres keseluruhan (bar + persen), badge Hari ini/Mendatang per fase, x/y selesai per fase, progres per divisi di baris PIC
3. Cetak Laporan Eksekusi — payload `ikhtisarEksekusi` di `TartibHost.cetak`; kop laporan khusus print; kontrol interaktif `print:hidden`
4. Halaman `?view=tentang` — posisi produk: peta lanskap (pembuat dokumen vs eksekusi acara), celah yang diisi, dan yang disengaja backlog (notifikasi/ERP — K-09)

**Gate T** — LULUS 2026-08-22 (verifikasi browser in-app oleh agent, atas instruksi Ahmed; cetak kertas fisik ditangguhkan — kop & kontrol print terverifikasi di DOM, Ahmed dapat mencetak kapan saja)
- [x] Teknis: tsc bersih, vitest 94/94 (12 file), `pnpm build` statis sukses
- [x] Progres & waktu fase dihitung fungsi murni yang teruji (14 test ikhtisar)
- [x] Verifikasi: papan progres (0→1/33, 0%→3%, per fase 1/8, per divisi 0/3), badge "Hari ini" pada fase H+1 (22 Agustus) + hint fase berikutnya, `selesaiPada` ("selesai 22 Agu, 07.09"), tombol & kop "Laporan Eksekusi" di DOM, halaman Tentang utuh

## Batch E — Evaluasi & umpan balik · `clo` high ▲

Branch: `batch-e-evaluasi`

1. `src/tartib/services/evaluasiService.ts` — `simpanEvaluasi()`, `daftarEvaluasi()`
2. Halaman `?view=evaluasi` — per divisi: berjalan baik / kurang / usulan
3. **`promosikanUsulan(evaluasiId, templateId)`** — membuat versi template baru berisi item tambahan dari usulan (A-03)
4. Penanda `sudahDipromosikan` agar usulan tidak dipromosikan dua kali

**Gate E** — LULUS 2026-08-22 (verifikasi browser in-app oleh agent, instruksi Ahmed; siklus dijalankan nyata di aplikasi)
- [x] Siklus penuh terbukti: acara → evaluasi (Konsumsi: baik/kurang/usulan) → promosi → template v2 → acara baru "Khatam Tasmi Berikutnya" memuat item usulan "Sediakan rak tiris tambahan untuk tim pencuci" (34 tugas = 33 + 1)
- [x] Promosi membuat **versi baru** (v2 aktif), versi lama dinonaktifkan tapi utuh — perilaku `templateVersiBaru` teruji di templateService.test; transaksi promosi atomik (template+fase+item+penanda evaluasi)
- [x] Usulan yang sudah dipromosikan tidak bisa dipromosikan lagi — tombol berganti badge "sudah dipromosikan"; service melempar `EvaluasiError`; usulan yang berubah setelah edit boleh dipromosi ulang
- [x] Verifikasi browser: lembar per divisi tersimpan (badge "tersimpan"), divisi tanpa usulan tidak muncul di daftar promosi

## Batch F — Cetak & ekspor · `glm` lo

Branch: `batch-f-cetak`

1. `src/tartib/lib/cetak/lembarTugas.ts` — **satu halaman per PIC**, berisi hanya tugas divisinya
2. `src/tartib/lib/cetak/bukuAcara.ts` — SOP lengkap satu acara, A4
3. `src/tartib/lib/ekspor/markdown.ts` — ekspor Markdown
4. Tombol cetak lewat `host.cetak()` (standalone: `window.print()`)

**Gate F** — LULUS 2026-08-22
- [x] Lembar tugas per PIC tercetak, satu halaman per orang — `break-before-page` + 6 test `susunLembarTugas`; rantai tombol → `host.cetak()` → dialog cetak terbukti end-to-end
- [x] Buku acara A4 rapi, tidak ada teks menembus batas — `@page A4 14mm` + 7 test `susunBukuAcara`; pemisahan halaman & media print terverifikasi lewat test, bukan emulasi browser
- [x] Ekspor Markdown dapat dibuka ulang — berkas `.md` terunduh nyata ke disk, dibuka ulang & isinya diverifikasi
- [x] **Ahmed mencetak fisik dan menyatakan lulus** — retry cetak setelah driver EPSON terpasang: dialog cetak terbuka dari "Cetak Lembar Tugas (per PIC)" (terverifikasi via CGWindowList, jendela Print Center 900×450), job CUPS `EPSON_L365_Series-1` selesai 2026-08-22 08:10:53 (`lpstat -W completed`), lalu Ahmed menyatakan lanjut

## Batch G — Integrasi v3 · `clo` xhigh ▲

Branch: di **repo v3**, bukan di repo tartib.

> **BATAL — 2026-08-22, keputusan final pisahkan (K-15).** Tartib dan mahadapp dipisahkan; integrasi **tidak dikerjakan** (bukan lagi ditunda). Penggantinya: info/link di mahadapp menunjuk ke aplikasi Tartib — **dikerjakan 2026-08-22**: entri "SOP Acara" di Studio Print (v3 `f88dfe2`, wip) membuka https://ugi577.github.io/tartib/ via `window.open(..., "_blank")` — **menunggu uji manual di device**. Cabang `batch-g-integrasi-v3` (berisi G-1 `ea10ea6` & G-3 `4c204af`) **DIHAPUS** 2026-08-22 atas perintah pemilik — komit bisa dipulihkan via reflog (±90 hari), skema DB v3 tetap v37. G-2, G-4, G-5, dan Gate G **tidak akan dikerjakan**.

1. Salin `src/tartib/` ke v3
2. `mahadHost.ts` — implementasi `TartibHost` terhadap Dexie & tabel v3
3. Naikkan versi skema Dexie v3 + migrasi (hanya **menambah** tabel `tartib_*`)
4. Titik masuk menu, routing `?m=tartib`
5. `cetak` disambungkan ke Studio Print

**Gate G**
- [ ] Modul berjalan di dalam v3
- [ ] **Tidak ada satu pun tabel v3 yang berubah** — diperiksa dengan diff skema
- [ ] Migrasi naik-turun aman; data lama utuh
- [ ] `tsc` + `vitest` v3 hijau
- [ ] Uji APK di perangkat fisik
- [ ] Verifikasi manual Ahmed

---

## Batch U — Perbaikan & percantikan UI · `clo` high

Branch: `batch-u-ui`. Rencana rinci: `docs/PLAN-UI.md`.

> Dua temuan baseline masuk kategori **RUSAK (bug)**, bukan percantikan — dikerjakan lebih dulu:
> **BUG-U1** aplikasi tidak terbaca di perangkat mode gelap (`body` tanpa warna latar & tanpa `color-scheme`, teks `slate-700/800` di atas kanvas hitam bawaan browser);
> **BUG-U2** di lebar ponsel, tab `Evaluasi` & `Tentang` melewati batas kontainer (nav `flex` tanpa wrap/scroll → tautan berakhir di x=545 pada kontainer selebar 359) sehingga dua view praktis tidak terjangkau, dan baris judul view menumpuk tombol aksinya (`justify-between` tanpa `flex-wrap`).

1. **U-1 Bug tampilan dasar** — `globals.css` (latar & warna teks `body`, `color-scheme`, gaya `:focus-visible`) + `page.tsx` (nav bisa wrap/scroll, judul view tidak menumpuk tombol)
2. **U-2 Token desain** — `tailwind.config.ts`: alias semantik (`aksen`, `permukaan`, `garis`), bayangan kartu, radius baku — supaya branding kelak = satu berkas
3. **U-3 Komponen bersama** — `src/tartib/ui/kelas.ts`: satu sumber kelas tombol (utama/sekunder/halus/bahaya/ikon), input, label, kartu, kondisi kosong, badge + satu pola status (`StatusAcara`/`StatusTugas`/`StatusRsvp`)
4. **U-4 Per view** — beranda (pintu masuk lengkap 5 view), acara (hierarki: aksi utama vs cetak/ekspor), template (redam dinding tombol `Hapus`), tamu, evaluasi
5. **U-5 Regresi cetak** — lembar tugas, buku acara, laporan eksekusi tetap utuh (`@page A4 14mm`, `print:block`/`print:hidden`)
6. **U-6 Regresi fungsional** — `tsc` bersih, `vitest` hijau, `pnpm build` statis sukses

**Gate U**
- [x] BUG-U1 hilang: di `prefers-color-scheme: dark` halaman tetap terang & terbaca — `bodyBg` `rgb(248,250,252)`, `colorScheme` `light` (screenshot 375px mode gelap)
- [x] BUG-U2 hilang: pada 375px keenam tab terjangkau (0 tab keluar batas), tidak ada scroll horizontal di keenam view, judul view tidak lagi tertimpa tombol
- [x] Satu pola tombol, badge, kartu, input dipakai di semua view — grep kelas tombol inline: **0** (di luar hamparan gelap dialog `bg-slate-900/50`)
- [x] Status (`BELUM/JALAN/SELESAI/BATAL`, `DRAF/SIAP/BERJALAN/SELESAI/DIEVALUASI`, RSVP) memakai satu helper bersama — `warnaStatus*` lokal tersisa: **0**; dikunci 7 test
- [x] Hasil cetak tidak berubah — penanda cetak identik sebelum/sesudah, `@page{size:A4;margin:14mm}` ada di CSS hasil build, satu-satunya perubahan di blok cetak bernilai warna identik
- [x] Teknis: `tsc` bersih, `vitest` 128/128 (17 berkas), `pnpm build` statis sukses
- [x] **Verifikasi manual Ahmed** — **Gate U DITUTUP 2026-08-22** atas perintah eksplisit Ahmed: *"merge semua ke master"* (sesi 11; lihat changelog v1.15). Audit browser sesi 11 menambah dua perbaikan sebelum merge: `ed64c9c` (dua string literal `${KELAS.kartuIsi}` — kartu di daftar acara Tamu & panel promosi Evaluasi tampil polos) dan `7bd9331` (badge Aktif/Diarsipkan → token KELAS)

---

## Batch V — Impor SOP dari dokumen (.docx) · `clo` high

Branch: `master` (langsung, pasca Gate U). Arahan Ahmed (2026-08-22): *"pada evaluasi, siapkan fungsi import, yg bisa dibaca/duplikasi dan modifikasi. contoh sop acara mahad ini"* — dengan berkas **`SOP ACARA - Mahad Askar Quran.docx`** sebagai contoh nyata. Hasil impor adalah **template biasa** — otomatis bisa dibaca (daftar/editor), diduplikasi (Duplikat), dan dimodifikasi (editor fase/item) seperti template lain.

Kendala teknis: **tanpa library baru** (BRIEF Bagian 4) → ZIP dibaca manual (EOCD + central directory + inflate `deflate-raw` via `DecompressionStream`), XML diparse dengan parser non-validating sendiri, keduanya murni & teruji.

1. **V-1 Parser** — `src/tartib/lib/impor/`: `zip.ts` (`bacaZip`), `xml.ts` (`parseXmlLite`), `dokumenSop.ts` (`dokumenXmlKeSop` + `tebakDivisi` + `offsetDariLabel` + `labelFaseBersih`) — 15 test. Pemetaan berdasarkan struktur nyata dokumen contoh: fase = paragraf tebal berawalan H-offset (H-30…Hari-H…H+1), item = paragraf ☐, `BAGIAN n —` memutus fase aktif (item di luar linimasa — mis. ceklis perlengkapan — diabaikan & dihitung), sub-judul/prosa diabaikan; divisi item = tebakan kata kunci (fallback Ketua Panitia).
2. **V-2 Service** — `templateService.bangunStrukturImpor` (murni, 3 test: urutan/keterhubungan, tolak divisi tak dikenal, tolak judul kosong & rumusQty tak sah) + `imporTemplate` (satu transaksi Dexie: gagal satu item = tidak ada yang tersimpan).
3. **V-3 UI** — panel "Impor SOP dari Dokumen (.docx)" di daftar `?view=evaluasi`: pilih berkas → parse → dialog pratinjau (fase + offset + jumlah item, nama template & jenis acara bisa diubah, catatan item di luar linimasa) → Simpan sebagai Template → pesan ringkas (fase/item, divisi tebakan vs fallback) + arahan buka tab Template.

**Gate V**
- [x] Pipeline terbukti pada **dokumen asli** (`SOP ACARA - Mahad Askar Quran.docx`, verifikasi end-to-end Node): judul `BUKU PANDUAN SOP ACARA`, sub-judul `Ma'had Askar Qur'an`, **9 fase** (H-30, H-21, H-14, H-10, H-7, H-3, H-1, Hari-H, H+1) — **57 item** (43 divisi ditebak, 14 fallback Ketua Panitia), 84 item luar linimasa diabaikan & dilaporkan
- [x] Tanpa library baru — hanya API platform (`DecompressionStream`, `TextDecoder`, `Blob`)
- [x] Simpan atomik — `imporTemplate` satu transaksi; template hasil impor langsung terbaca di tab Template (bisa dibaca/duplikat/modifikasi)
- [x] Teknis: `tsc` bersih, `vitest` 146/146 (20 berkas), `pnpm build` statis sukses, nol overflow di 375px (panel impor)
- [ ] **Verifikasi manual Ahmed** — pilih berkas .docx nyata di browser (upload file tidak bisa diuji lewat browser otomatis), periksa pratinjau & hasil di tab Template

---

## Batch W — Impor SOP pindah ke tab Template + Ekspor Template (.docx lokal & Google Drive) · `clo` high

Branch: `master` (langsung, pasca Batch V). Arahan Ahmed (2026-08-22): *"salah posisi, mestinya fungsi import ini di tab template, berikan juga fungsi export, local dn gdrive"* — K-18 **membatalkan K-17 poin 1**: titik masuk impor SOP dipindah dari tab Evaluasi ke daftar tab Template, dan ditambah fungsi **ekspor** dengan dua target: **lokal** (unduh `.docx`) dan **Google Drive**.

Kendala teknis: tetap **tanpa library baru** (BRIEF Bagian 4) → penulis ZIP manual (local header + central directory + EOCD, deflate via `CompressionStream('deflate-raw')`, CRC32 tabel), penulis DOCX minimal 3-entry (`[Content_Types].xml`, `_rels/.rels`, `word/document.xml`), OAuth 2.0 implicit flow popup + unggah dua langkah ke Drive (`uploadType=media` → PATCH `files/{id}`) — semuanya manual.

1. **W-1 Posisi** — panel impor SOP dipindah ke daftar `?view=template` (state/dialog/`pilihBerkasImpor`/`simpanImpor` di `EvaluasiView` dihapus −194 baris; panel pindah ke `TemplateView`). Pratinjau tetap menawarkan nama template & jenis acara yang bisa diubah sebelum disimpan.
2. **W-2 Ekspor lokal** — `src/tartib/lib/ekspor/tulisDocx.ts`: template → DOCX 3-entry memakai `buatZip` (penulis produksi di `lib/impor/zip.ts`, round-trip terbukti oleh `bacaZip`, 4 test); tombol "Unduh .docx" di editor template (nama berkas `SOP-<nama>.docx`).
3. **W-3 Ekspor Google Drive** — `src/tartib/lib/gdrive.ts` murni & teruji (6 test): OAuth 2.0 implicit flow popup (`response_type=token`, scope `drive.file`, state nonce, `tungguTokenPopup` polling hash), token di `localStorage` ±1 jam tanpa refresh; unggah `uploadType=media` → PATCH `files/{id}` → tautan buka berkas. Client ID diisi sekali di aplikasi (dari Google Cloud Console; origins `http://localhost:3000/` + `https://ugi577.github.io/tartib/`), tersimpan di browser.
4. **W-4 UI ekspor** — panel "Ekspor Template" di editor template: tombol "Unduh .docx" (utama) + "Simpan ke Google Drive" (sekunder, label "Mengunggah…" selama proses); tanpa client ID → form inline; galat memakai dialog/pesan aplikasi (tanpa `alert`).

**Gate W**
- [x] Impor SOP **tampil di daftar `?view=template`** dan **hilang dari tab Evaluasi** (verifikasi browser; `EvaluasiView` bersih −194 baris)
- [x] Ekspor **.docx lokal** — bytes dokumen lulus **pembaca ketat**: `unzip -t` bersih + `textutil` (mesin teks native macOS) membaca isinya (sesi 14, setelah bug cdSize diperbaiki `0d53a04`); invariant EOCD dikunci test regresi. *(Koreksi sesi 14: klaim awal "download event terpicu" ternyata tidak cukup — berkas yang diunduh sebelum `0d53a04` korup 12 byte dan ditolak pembaca ketat.)*
- [x] Pratinjau impor **memperlihatkan daftar item yang dibuang** (dilipat, dikelompokkan per heading BAGIAN) + hitungan tebakan vs fallback **sebelum simpan** (sesi 14, `a7a651f`, tindak lanjut audit Ahmed — K-19)
- [x] Ekspor **Google Drive** — alur token popup, simpan/baca client ID, unggah dua langkah teruji unit (6 test murni); tanpa client ID → form inline + validasi "Client ID tidak boleh kosong" (verifikasi browser)
- [x] Tanpa library baru — penulis ZIP manual + `CompressionStream`, DOCX 3-entry, OAuth/unggah manual
- [x] Teknis: `tsc` bersih, `vitest` 165/165 (22 berkas), `pnpm build` statis sukses
- [ ] **Verifikasi manual Ahmed** — impor .docx asli di tab Template (upload file tidak bisa diuji lewat browser otomatis): periksa daftar item yang dibuang di pratinjau → simpan → buka hasilnya; unduh ulang `.docx` (unduhan lama korup) dan buka di Word; alur Drive end-to-end dengan client ID miliknya

---

## Batch X — SOP berdiri sendiri: papan amanah semi-paten + SOP kustom · langsung di `master`

Arahan Ahmed (2026-08-29): *"tambahkan menu SOP untuk hal bersifat semi paten, misal SOP daftar
tugas/amanah/khidmah santri dan PICnya yg mudah ceklist jg., dan 2. menu SOP customable"*. Keputusan
desain: **K-23**. Tidak menyentuh model acara (Template/Acara/Tugas tetap berbasis fase H-offset);
SOP berdiri sendiri = tabel baru.

1. `types` + `db/schema.ts` **v4** — `Sop` & `SopItem`; tabel `tartib_sop` (`id, urutan, dibuatPada`) & `tartib_sopItem` (`id, sopId, urutan`) + pemetaan field eksplisit (pola K-02). `baku` **tidak diindex** (boolean bukan kunci sah IndexedDB) — pemilahan baku/kustom lewat filter memori.
2. `db/seed.ts` — `SOP_AMANAH_BAKU` (papan "Amanah & Khidmah Santri", 11 amanah inti madrasah, PIC kosong) + `seedSopAmanah()` **idempoten per tanda `baku`** (bukan per judul — pengguna boleh mengganti judul papan tanpa memicu seed duplikat) + test data murni.
3. `services/sopService.ts` + test — fungsi murni teruji (`inputSopSah`, `inputItemSopSah`, `ikhtisarCeklis`, `perubahanCeklis` pola `perubahanStatusTugas`, `salinanSop` — ceklis salinan DIRESET) + CRUD SOP kustom, item (tambah/ubah/hapus/pindah), `tandaiCeklis` satu klik, `resetCeklis` per papan, `hapusSop` **menolak papan baku** (semi-paten), `duplikatSop` transaksi atomik.
4. `services/cadanganService.ts` **v2** — `sop`/`sopItem` masuk `IsiCadangan`/`TABEL_CADANGAN`/ambil/pulihkan/statistik; `bacaCadangan` menerima **cadangan lama v1** (bagian SOP dibaca kosong), menolak selain v1/v2; `versi` sumber dipertahankan saat baca. Label tabel baru di Pengaturan.
5. `components/SopView.tsx` + tab `?view=sop` — dua bagian dalam satu tab (pola sub-nav Pengaturan; jumlah tab utama jadi **tujuh**, nav dibuat selalu wrap — pelajaran BUG-U2): **Amanah & Khidmah** (papan baku, self-heal: tanam sendiri bila belum ada — race seed-vs-load & pasca-pulihkan) dan **SOP Kustom** (daftar kartu + editor). Ceklis satu klik (optimis) + bar progres + Reset Ceklis (KonfirmasiDialog) + Cetak A4 (varian `CetakPayload` `{ jenis: 'papanSop' }`, tabel ☐/tugas/PIC/catatan, blok cetak di luar kartu kaca — jebakan K-22 poin 3).
6. `app/page.tsx` — tab "SOP", kartu pintu masuk beranda.

**Gate X**
- [x] Teknis: `tsc` bersih, lint bersih, `vitest` **229/229** (27 berkas: +3 seed, +13 sopService, +4 cadangan), `pnpm build` statis sukses, gate grep bersih (`window.confirm`/`as any` hanya komentar; `next/*` tidak ada di `src/tartib`)
- [x] Papan baku ter-seed (11 amanah), ceklis satu klik memperbarui progres & waktu selesai, PIC tersimpan — verifikasi browser in-app
- [x] SOP kustom: buat → tambah item → ceklis → reset (dialog) → duplikat (judul "(Salinan)", ceklis kosong) → hapus (dialog) — verifikasi browser in-app
- [x] 375px: 7 tab terlihat semua, nol overflow; badge PIC tidak patah (tombol aksi turun baris) — verifikasi browser + screenshot
- [x] Statistik Pengaturan menampilkan tabel SOP; cadangan v2 menyertakan SOP, berkas v1 tetap terbaca (test)
- [ ] **Verifikasi manual Ahmed** — ceklis di perangkat fisik, isi PIC santri, cetak fisik lembar ceklis A4 (dialog cetak sistem tidak bisa diuji browser otomatis)

---

## Batch Y — tindak lanjut SOP: sub-tugas, rutin, cetak multi-ukuran, ekspor/impor · langsung di `master`

Empat arahan Ahmed (2026-08-29): judul header "Pembuat SOP"; sub-tugas dalam satu ceklis ("mirip
seperti anggota dan tugasnya"); pastikan cetak PDF A4/F4/ukuran lain + export/import; kategori rutin
(harian/mingguan/bulanan/part/insidental). Keputusan: **K-24**.

1. `types` + skema **v5** — `SopItem.rutin?` + `SopSubItem` (tabel `tartib_sopSubItem`: `id, sopId, itemId, urutan`); hapus item & papan mengikat sub; seed amanah membawa rutin.
2. `sopService` — sub CRUD (`tambah/ubah/hapus/pindah/tandaiCeklisSub`), `perubahanCeklis` digeneralisasi, `salinanSop(sumber, items, subItems, urutan)` remap `itemId`, `resetCeklis` mencakup sub, `bangunStrukturImporPapan` murni + `imporSopPapan` atomik (+16 test service/seed baru total).
3. `lib/ekspor/tulisDocxSop` + `lib/impor/dokumenSopPapan` — round-trip `tartib/sop.json` + heuristik ☐/↳/atribut (6 test round-trip).
4. Cadangan **v3** (`BOLEH_HILANG_SEJAK`: v1/v2 kompatibel) + label statistik "Sub-tugas SOP".
5. `SopView` — sub-tugas UI (menjorok, ceklis + PIC sendiri), badge rutin, pilihan kertas A4/F4/Letter/Legal/A5 (localStorage) dengan `@page` dinamis + hint "Save as PDF", "Unduh .docx" per papan, "Impor .docx" + pratinjau, progres menghitung item + sub.
6. `page.tsx`/`layout.tsx` — judul header & metadata "Tartib — Pembuat SOP".

**Gate Y**
- [x] Teknis: `tsc` bersih, lint bersih, `vitest` **245/245** (28 berkas), `pnpm build` statis sukses
- [x] Browser in-app: header baru, sub-tugas tambah/centang/hapus (progres 0/13 → 1/13 → 1/12), badge PIC & rutin, pilihan kertas + opsi F4, unduh .docx terpicu, statistik "Sub-tugas SOP", 375px nol overflow
- [x] Round-trip ekspor→impor papan diuji di Node (jalur JSON penuh + heuristik document.xml)
- [ ] **Verifikasi manual Ahmed** — sub-tugas & rutin di device, cetak fisik F4/A4 + "Save as PDF" (dialog cetak sistem tidak bisa diuji browser otomatis), impor .docx nyata

---

## Batch R — Rilis Gratis · `clo` high · branch `batch-r-rilis-gratis`

Arahan Ahmad (2026-10-06): Tartib dirilis gratis, semua fitur tanpa syarat. Keputusan: **K-29** (audit, mencabut
K-28) dan **K-30** (dukungan, tanda tangan, kunci lama).

1. **R1 Audit** — tabel temuan K-29. ✅
2. **R2 Buka semua** ✅ `2f458ec` — hapus `src/tartib/lib/edisi.ts`, `cekBatasSopUji` (`sopService.ts`), `cekBatasTemplateUji`
   (`templateService.ts`); watermark (`page.tsx`), kaki cetak (`layout.tsx`), Kontak Developer (`TentangView.tsx`)
   tanpa syarat edisi; `edisiUji.test.ts` → `rilisGratis.test.ts` (papan kustom ke-3 & template aktif ke-5 diterima).
3. **R3 Tentang & Dukungan** ✅ `2f458ec` — `src/tartib/lib/tentang.ts` + kartu di `TentangView.tsx`: versi, Laporkan Bug,
   Dukung via WhatsApp, kanal resmi, syarat penggunaan.
4. **R4 Pengamanan rilis** ✅ `2914a73` — secret bersih; release R8 + shrink, tanpa source map, tidak debuggable,
   `webContentsDebuggingEnabled: false`; `MainActivity` peringatan non-fatal; release ditandatangani kunci lama;
   vc 2 / 0.2.0 + `scripts/cek-versi.mjs`; `pnpm apk`.

**Gate R**
- [x] `pnpm tsc` bersih, `pnpm test` lulus (354/354), `pnpm gate` lulus (8/8) — 2026-10-06
- [x] `pnpm apk` → APK release bertanda tangan kunci lama, `versionCode` 2 (`tartib-v0.2.0.apk`)
- [x] SHA-256 APK dicatat di PROJECT-STATE
- [x] **Verifikasi manual Ahmed** — **Gate R DITUTUP 2026-10-07** atas pernyataan Ahmad ("ok kerjakan") sesudah uji adb di HP (APK menimpa, tanpa peringatan, Laporkan Bug & Dukung membuka WA). Butir aslinya: buat SOP kustom ke-3 dan template ke-5 tanpa
      pesan batas; Pengaturan › Tentang: Laporkan Bug & Dukung membuka WhatsApp; APK resmi tanpa peringatan;
      APK menimpa versi uji/penuh lama tanpa copot-pasang, data tetap.

---

## Changelog PLAN

- **2026-10-06 — v1.32** — **Batch R — rilis gratis** ditambahkan (K-29, K-30).

- **2026-09-08 — v1.31** — **Sesi 22 — pembersihan kekacauan untuk rilis publik (K-26)** — arahan Ahmed: *"banyak sekali kekacauan di proyek ini, spt header di beberapa menu terlalu besar, fungsi copi paste dll di struktur organisasi, print privew yg tdk mengikuti ukuran kertas sebenarnya, aplikasi ini jg akan direkomendasikan dr menu studio print di proyek mahad app v3 selain defaultnya berdiri sendiri untuk siapapun yg instal"* + *"ingat sll amankan proses yg brjalan karena bisa berhenti tiba2 krn limit agen"*. **Audit multi-agen** (workflow 6 pencari: header, copy-paste, cetak, umum, browser headless Chrome, mobile) → **99 temuan** terdokumentasi di `docs/context/SESI-22-STATE.md`; verifikasi adversarial terputus limit sesi (temuan mentah diperiksa manual). **Eksekusi paralel 5 agen worktree** (kepemilikan berkas disjoint) + koordinator, merge `--no-ff` per agen dengan gate tsc/lint/vitest. Hasil: (1) **cetak mengikuti kertas** — `lib/cetak/kertas.ts` satu sumber (A4, F4 215×330, Letter, Legal, A5, Thermal 80/58), `@page` bersarang di globals.css (terbukti kosong di CSSOM) dihapus dan diganti suntikan `<style>` oleh `standaloneHost.cetak({jenis:'kanvas'})` + `body.cetak-lembar`, `PrintReadyCanvas` lembar mm tetap + pas-lebar + batas cetak = margin + perkiraan halaman, `CanvasHubView` kop dari Pengaturan & tiket dari data nyata; (2) **header kompak** — `HeaderView`/`SubNav` di semua view, nama menu satu per tujuan, banner beranda ringkas, 10 kartu pintu masuk (Template/Acara/Tamu/Evaluasi/e-Konfirmasi/Jadwal KBM kembali terjangkau), `?dok=` untuk kanvas, ⌘K membuka pencarian; (3) **copy-paste struktur** — klip bertipe reaktif, potong = pindah transaksional (`pindahkanItem/pindahkanSubItem/salinItemKePapan/duplikatItemSop`), builder menu tunggal, tombol ⋯ untuk sentuh, tanpa label shortcut palsu, `SopView` dipecah ke `components/struktur/*`; (4) **kejujuran produk** — hack nama PIC dihapus, seed & preset tanpa nama pribadi, printer hanya dialog sistem (simulasi/BT-USB palsu dihapus), preset SOP membuat Template nyata (`terapkanPresetSop` + 22 test), konfirmasi sebelum menimpa struktur/jadwal, identitas produk satu kalimat; (5) **KBM** — toolbar keluar dari kertas (portal ke `#kanvas-toolbar-slot`), nol alert/confirm, hari kanonik 'Jumat', kop bergaya dokumen; (6) `AppDialog`/`ContextMenu` portal ke body + keyboard, `PemilihIkonManual` tanpa `dark:`; (7) `buatId` fallback non-HTTPS, `NEXT_DIST_DIR` untuk build verifikasi tanpa mematikan dev. **Ukur nyata 375px** (konten pertama dari atas): beranda 383→198, kanvas 435→179, Preset 255→149, Pengaturan 208→131, Acara/Tamu/Evaluasi/e-Konfirmasi →113; nol overflow; CSSOM saat cetak memuat `@page` 210×297 / 297×210 / 80×297. Gate: tsc/lint bersih, vitest (angka final di PROJECT-STATE), build statis sukses. **Tersisa: verifikasi manual Ahmed di device (cetak fisik A4/F4/thermal, sentuh tombol ⋯, APK), sinkron publik.**

- **2026-08-29 — v1.30** — **Sesi 21 — review format HP + APK debug berisi seluruh fitur** (dua arahan Ahmed: *"review lg format hp nya"* lalu *"commit semua dan build apk debug full semua fitur baru"*). Dua bagian: (1) **review format HP** — audit ulang ke-7 view (beranda, template, acara, sop, tamu, evaluasi, pengaturan) di 375px/360px/320px via browser in-app: **nol overflow horizontal** di semua viewport; header 214px @375px; @320px nav membungkus 2 baris (129px) dan tombol aksi kartu SOP turun baris sendiri (pembungkusan responsif disengaja, semua teks utuh); temuan awal header ~6000px ternyata **dev server menyajikan CSS 404** (`/_next/static/css/...` — server lama mati, halaman tanpa styling, SVG jatuh ke ukuran intrinsik 359px, PitaIslami menumpuk ~12 baris) — **bukan bug aplikasi**: dev di-restart → CSS HTTP 200 (39,5 KB) → semua view pulih; (2) **APK debug penuh** — gate: tsc bersih, lint bersih, vitest **245/245** (28 berkas), `pnpm build` statis sukses (5 halaman prerender); `npx cap sync android` — web assets `out/` → `android/app/src/main/assets/public`, 2 plugin: `@capacitor/filesystem@8.1.3`, `@capacitor/share@8.0.1`; `./gradlew assembleDebug` **BUILD SUCCESSFUL** → `android/app/build/outputs/apk/debug/app-debug.apk` **4,8 MB** (5.034.610 byte); isi diverifikasi `unzip -l`: `index.html` + `icon.svg` + `404.html` + 18 berkas `_next/static` dengan build ID `NhYMWysBvIynxVE1HBjBq` — cocok dengan `pnpm build` sesi ini → APK benar-benar berisi fitur sampai sesi 20 (K-25). Working tree bersih di awal sesi (semua sudah ter-commit) → nol perubahan kode; komit sesi ini = dokumen. **Tersisa: verifikasi manual Ahmed — pasang APK di device (seluruh fitur + cadangan/ekspor .docx), cetak fisik (dialog cetak sistem tidak bisa diuji browser otomatis), dan sinkron publik.**
- **2026-08-29 — v1.29** — **Sesi 20 — rupa kaca krem–teal–emas dari referensi UI Ahmed (K-25)** — arahan: *"terapkan ui ini ke proyek, cek dan pahami dl, tetap pertahankan ornamen yg sudah ada, jangan terapkan garis gold yg gelombang dan bintang 4 arah dr file ini"* (berkas `~/Documents/ui tartib.html`). Tema emerald/sky diganti **teal gelap + emas di atas krem**: `tailwind.config.ts` — `aksen` emerald→**teal** (600 `#246b5a`/700 `#1a5a4a`/800 `#144738`), palet **`emas` baru** (500 `#c5a87b`), `permukaan.dasar` **`#f5f5f0`** (krem), `glowAksen` = kilau putih 1px + bayangan teal 50%; `kelas.ts` — kartu/kartuIsi putih translusen + `border-emas-300/60` + blur, `tombolUtama` gradasi `aksen-700→600` + `ring-emas-400/70` + glow, `badgeInfo` emas (`emas-100/70` + teks `emas-700`); `page.tsx` — header gradasi `aksen-800→700→600` + `border-b border-emas-400/40` + judul putih, tab pil aktif = gradasi teal gelap + `ring-emas-400/80` + glow, baris tab kaca gradasi aksen→putih→emas; `globals.css` — body `#f5f5f0` + radial-gradient teal/emas, fokus ring aksen. **Ornamen lama dipertahankan** (BintangDelapan ×3 + LogoTartib + PitaIslami 12 bintang, diwarnai samar emas); **garis gold gelombang & bintang 4 arah dari berkas referensi TIDAK diterapkan** sesuai arahan (tidak pernah masuk kode). `LogoTartib`/`icon.svg` kepala diwarnai teal (`#518e7f→#246b5a`), badge Tamu "SELESAI" → token aksen. Cetak tetap `@page A4 14mm` + `background-image: none` (glow kaca tidak tercetak). tsc & lint bersih, vitest **245/245** (28 berkas), build statis sukses; verifikasi browser 375px + 1280×900 via computed style (body krem `rgb(245,245,240)`, header gradasi teal + border emas, tab aktif `rgb(26,90,74)→rgb(36,107,90)` + ring emas + glow, kartu border emas radius 20px, tombol utama gradasi teal + ring emas, badge info emas, beranda 2 kolom @1280, nol overflow, 16 SVG ornamen utuh) — menunggu kesan visual Ahmed di device.

- **2026-08-29 — v1.28** — **Sesi 19 — Batch Y: sub-tugas + rutin + cetak multi-ukuran + ekspor/impor papan (K-24)** — empat arahan Ahmed: header "Pembuat SOP"; sub-tugas dalam satu ceklis; cetak PDF A4/F4/ukuran lain + export/import; kategori rutin harian/mingguan/bulanan/part/insidental. Skema **v5** (`tartib_sopSubItem`), `SopItem.rutin` bebas teks + datalist, cadangan **v3** (kompatibel v1/v2), `tulisDocxSop`/`dokumenSopPapan` round-trip `tartib/sop.json` (6 test), `SopView`: sub-tugas menjorok berceklis sendiri, pilihan kertas A4/F4/Letter/Legal/A5 dengan `@page` dinamis + hint "Save as PDF", unduh/impor .docx dengan pratinjau. tsc & lint bersih, vitest **245/245** (28 berkas), build statis sukses; verifikasi browser in-app (sub/rutin/kertas/unduh/375px) — cetak fisik & impor file menunggu verifikasi Ahmed.

- **2026-08-29 — v1.27** — **Sesi 18 — Batch X: menu SOP berdiri sendiri (K-23)** — arahan Ahmed *"tambahkan menu SOP untuk hal bersifat semi paten, misal SOP daftar tugas/amanah/khidmah santri dan PICnya yg mudah ceklist jg., dan menu SOP customable"*. Skema Dexie **v4** (`tartib_sop`, `tartib_sopItem`), seed papan "Amanah & Khidmah Santri" (11 amanah, idempoten per tanda baku), `sopService` (+13 test: ceklis satu klik, reset, duplikat reset-ceklis, papan baku tak terhapus), cadangan **v2** (+4 test: tabel SOP ikut, cadangan lama v1 tetap terbaca), `SopView` dua bagian (Amanah & Khidmah semi-paten + SOP Kustom) dengan ceklis optimis, bar progres, Reset Ceklis, Cetak A4 (`papanSop`), tab ke-7 + pintu masuk beranda, nav selalu wrap. tsc & lint bersih, vitest **229/229** (27 berkas), build statis sukses, gate grep bersih; verifikasi browser in-app (ceklis/PIC/kustom/375px) — cetak fisik menunggu verifikasi Ahmed.

- **2026-08-23 — v1.26** — **Sesi 17 — kualitas rekayasa (K-22)** — 4 commit: `e75f7b5` workflow CI (lint+tsc+vitest+build; jalan di push `main`/PR — `.github/` ikut snapshot publik), `23c7637` ESLint `next/core-web-vitals` (2 kutip JSX di-escape, nol pengecualian aturan), `449a910` refactor TemplateView 1416→930 (`components/template/`: PanelImpor, PanelEkspor, bersama; formulir cetak panduan tetap di induk di luar `print:hidden`), `2bfe6ac` pengingat cadangan 14 hari (`lib/cadanganPengingat.ts` + 6 test, localStorage, token semantik `peringatan`). tsc bersih, lint bersih, vitest **209/209** (26 berkas), build statis sukses, gate grep bersih.
- **2026-08-22 — v1.25** — **Sesi 16 — warna dasar header jadi latar baris tab (arahan Ahmed: *"jadikan warna dasar header ke background tab sehingga liquid glass tab lebih keliatan"*)** — `d7bd6e1`: baris tab yang semula `bg-white/75` polos kini memakai **gradasi dasar header** (`from-sky-100/80 via-white/65 to-emerald-100/80` + `backdrop-blur-xl`, `border-t border-white/60`) sehingga **efek kaca pil tab (putih 60% + blur) tampak jelas** di atas latar bertinta; terverifikasi computed style (navBg linear-gradient sky→white→emerald, pillBg rgba(255,255,255,.6), blur 4px) dan 375px nol overflow/tab utuh. tsc bersih, vitest **203/203**.

- **2026-08-22 — v1.24** — **Sesi 16 — unduhan Android PASTI (plugin Filesystem+Share) + ikon launcher baru (arahan Ahmed: *"belum bisa di unduh htmlnya d hp, dan ganti lg icon nya di hp pakai ini"* + gambar)** — `b382951` + `eb4229c`/`b91385b`: (1) **Unduhan native** — Web Share API browser terbukti belum cukup di perangkat; solusi pasti: plugin **`@capacitor/filesystem` + `@capacitor/share`** — `src/app/unduhNative.ts` (di src/app agar Gate A src/tartib tetap bebas impor luar) menulis berkas ke cache aplikasi lalu membuka **lembar berbagi Android via Share+FileProvider**; dipasang di titik masuk `page.tsx` lewat `aturBagikanNative` (setter di `lib/unduh.ts`, tartib tetap murni); `lib/unduh.ts` berlapis: native → Web Share API → anchor. (2) **Ikon launcher HP diganti** dari gambar Ahmed (1024×1024): script PIL — legacy `ic_launcher.png`/`ic_launcher_round.png` 48–192 px per densitas, adaptive foreground 108–432 px (konten ~62% zona aman di kanvas transparan), warna latar adaptive = rata-rata tepi gambar (`#1c6759`). APK debug dibangun ulang: plugin terdaftar di `capacitor.plugins.json` + gradle, ikon 192px terverifikasi di dalam APK, 7,8 MB. tsc bersih, vitest **203/203**. **Uji di HP = verifikasi manual Ahmed** (lembar berbagi muncul; ikon baru di launcher — mungkin perlu uninstall/install ulang agar cache ikon segar).

- **2026-08-22 — v1.23** — **Sesi 16 — unduhan lintas platform (bug Ahmed: *"unduh html gak bisa di android, di browser bisa"*)** — `9dd538a` (5 berkas): penyebab — WebView Android **mengabaikan anchor `download`** (tidak ada pengunduh bawaan), makanya unduhan hanya jalan di browser desktop. Perbaikan — `lib/unduh.ts` (`unduhBerkas(nama, blob)`): coba **Web Share API** dulu (`navigator.canShare({files})` → `navigator.share` membuka lembar berbagi Android: Simpan ke Drive/WhatsApp/dll.; AbortError = batal, share gagal lain → fallback), lalu **fallback anchor** untuk desktop. Dipakai di SEMUA unduhan aplikasi: HTML e-Konfirmasi, .docx template, Markdown buku acara, cadangan .json (pesan sukses disesuaikan "dibagikan"/"diunduh"). Verifikasi browser: unduh HTML & .docx tetap terpicu (fallback), pesan tampil; tsc bersih, vitest **203/203**. **Uji Android = verifikasi manual Ahmed** (lembar berbagi muncul; Web Share butuh konteks aman — origin Capacitor Android `https://localhost` mendukung).

- **2026-08-22 — v1.22** — **Sesi 16 — "Buat e-Konfirmasi Kehadiran" (arahan Ahmed: *"buat menu di beranda 'Buat e-Konfirmasi kehadiran' dan tambahkan ini di file <title>e-Konfirmasi Kehadiran - Ma'had Askar Qur'an</title>, fungsi custom input sesuai kategori acara"* + acuan `Berkenan Konfirmasi Kehadiran.html`)** — `5388278` + **`94acd44`** (generator sepenuhnya manual: dropdown "Pilih acara" dihapus, semua isian kosong & manual, kategori dipilih manual dari `JENIS_ACARA_BAKU`) + **`a3c1c17` arahan lanjut Ahmed (*"…pastikan kop/header ini bisa di ganti juga"* + cuplikan kop)** — **kop/header kini bisa diganti**: `DataKonfirmasi` + `kopArab`/`kopLatin`/`tag` (kosong = bawaan `KOP_ARAB_BAKU` "مَعْهَدُ عَسْكَرِ الْقُرْآنِ", `KOP_LATIN_BAKU` "Mahad Askar Cijulang • Cansebu", `TAG_BAKU` "e-Konfirmasi Kehadiran"), tiga isian baru di kartu "Acara & kop" generator. Isi lain: (1) **Kartu baru di beranda** "Buat e-Konfirmasi Kehadiran" → view `?view=konfirmasi` (tanpa tab nav); (2) **`lib/konfirmasi/eKonfirmasi.ts`** (murni, 8 tes): `susunHtmlKonfirmasi` menyusun SATU berkas HTML mandiri bergaya kartu emas (acuan berkas Ahmed: kertas `#FBF8F1`, emas `#A98436`, kop arab + latin, tag, info acara Hari&Tanggal/Waktu/Tempat/Maps, form dasar nama/domisili/kategori kedatangan/WA/jumlah/catatan + bidang custom, tombol WA menyusun pesan `wa.me` dari SEMUA bidang, validasi wajib nama/kategori/jumlah, umpan "Konfirmasi Terkirim") dengan `<title>e-Konfirmasi Kehadiran - Ma'had Askar Qur'an</title>`; **`PRESET_KATEGORI`** — bidang custom per kategori (Tasyakuran Khatam, Maulid, Haflah, Wisuda, Dauroh, Rapat Wali Santri, PHBI; Custom tanpa preset); (3) **`EKonfirmasiView`**: tombol "Isi sesuai kategori", editor bidang (label/tipe teks-pilihan/opsi koma/hapus/tambah), pratinjau iframe langsung, unduh `e-Konfirmasi-<nama>.html`; keamanan: JSON di `<script>` di-escape `\u003c/\u003e/\u0026` (anti-breakout `</script>`), HTML di-escape. Verifikasi browser dev 3000: field manual kosong, kategori manual → preset 2 bidang, **kop diganti (Arab/Latin/tag baru) terbukti masuk ke srcdoc pratinjau, teks lama hilang** (render & escaping juga diuji 8 tes unit), unduh terpicu; 375px nol overflow. tsc bersih, vitest **203/203** (25 berkas).

- **2026-08-22 — v1.21** — **Sesi 16 — identitas header baru (gradasi + judul + ikon kalender-ceklis) + TAB PENGATURAN baru (Tentang pindah ke dalamnya) + cadangan/pemulihan data .json.** Arahan Ahmed: *(1) "ganti headernya dengan gradasi warna, tulisan, icon seperti ini" + gambar*, *(2) "buat tab baru pengaturan, dan tambahkan seting dari saran terbaik kamu, termasuk juga masukkan tab 'tentang' yg ada ke dalam tab pengaturan ini, dan rapikan kembali isinya sesuai data yang ada"*, *(3) "tulis kembali 'Tartib — Pembuat SOP Acara', dan tag di bawahnya hapus kata tartib"*, *(4) "icon LogoTartib.tsx ini tdk pas yg lebih pas, isyarat acara dan kotak centang cek list"*, *(5) "push semua"*. Keputusan tercatat di **K-21**. Isi: **(a) Header** — gradasi dipertegas `sky-200 → sky-50 → emerald-200`, judul tebal `text-lg`/`sm:text-2xl` (teks tetap "Tartib — Pembuat SOP Acara"; "Tartib —" dibuang dari tagline), ikon di atas cahaya putih; **`LogoTartib` digambar ulang dua kali** — iterasi pertama dokumen+panah-grafik mengikuti gambar referensi, lalu **dibuang atas koreksi Ahmed** dan diganti **kalender bergantung dua dengan tiga baris ceklis (dua tercentang, satu kosong)**; favicon `src/app/icon.svg` disamakan di kedua iterasi. **(b) Tab Pengaturan** (`src/tartib/components/PengaturanView.tsx`, sub-navigasi Umum / Data & Cadangan / Tentang): *Umum* — identitas & kop cetak (nama lembaga + baris alamat, pratinjau) dan nilai baku kalkulator porsi (cadangan, buffer %, tim pencuci) dengan contoh hidup; *Data & Cadangan* — statistik 12 tabel, **unduh cadangan .json + pulihkan dari berkas** (`cadanganService`), muat ulang data contoh (seed), hapus semua data, serta client ID + status sesi Google Drive yang dipindah dari panel ekspor template; *Tentang* — isi tab lama, dirapikan agar cocok dengan fitur yang benar-benar ada (impor .docx, ekspor .docx/Drive, cetak panduan A4, cadangan) dan angka divisi baku dibaca dari `DIVISI_BAKU`. **Tab "Tentang" dihapus dari navigasi utama** (tetap enam tab); `?view=tentang` dipetakan ke Pengaturan bagian Tentang. **(c) Kop cetak** `KopCetak` (`print:block`) disisipkan ke empat blok cetak (buku acara, laporan eksekusi, lembar tugas, panduan template); kosong = tanpa kop seperti sebelumnya. **(d) Nilai baku porsi** kini mengalir ke kalkulator `TamuView` lewat hook `usePengaturan` + event `tartib:pengaturan`. Berkas baru: `lib/pengaturan.ts` (+11 tes), `lib/usePengaturan.ts`, `services/cadanganService.ts` (+10 tes), `components/PengaturanView.tsx`, `components/KopCetak.tsx`. **Verifikasi browser 3000 (dev Ahmed):** simpan pengaturan → localStorage persis seperti diketik; contoh porsi hidup benar (100 hadir @130% + 50 + 20 + cadangan 20 = 220 porsi, peralatan 132); **cadangan diuji sungguhan** — unduh (83 baris), pulihkan berkas 83 baris lewat dialog konfirmasi, berkas asing ditolak ("Berkas ini bukan cadangan Tartib") tanpa menyentuh data; **alur porsi diuji lewat acara uji yang dibuat lalu dihapus kembali** (dipulihkan dari cadangan — DB kembali 83 baris / 0 acara), pengaturan uji dikembalikan ke nilai baku; `?view=tentang` membuka Pengaturan bagian Tentang dengan tab tersorot; **375px nol overflow di ketiga bagian** (sub-navigasi sempat mepet → diganti pil `flex-wrap`); konsol nol error. tsc bersih, vitest **190/190** (24 berkas). **Cetak fisik kop = verifikasi manual Ahmed** (klik Cetak memblokir webview, seperti sesi sebelumnya). **(e) WIP Capacitor Ahmed AKHIRNYA DIKOMIT** atas perintah "push semua" — 53 berkas proyek Android (~780 KB, hasil build dikecualikan `.gitignore` buatan Ahmed) + `capacitor.config.ts` + dependensi `@capacitor/*` di `package.json`/lockfile. **Tambahan sesi 16 (arahan Ahmed: *"tambahkan watermark dev achshoks@askarquran di bawah seluruh halaman yg terbuka dan kontak 085212351117 di tentang kontak dev app ini"*):** (f) **Watermark** — `<footer>` tetap `fixed inset-x-0 bottom-0` bertuliskan `dev achshoks@askarquran` (kecil, tengah, redup), `pointer-events-none` (tak menghalangi sentuhan) + `print:hidden` (tak ikut tercetak), tampil di SEMUA view (diverifikasi beranda & template; posisi bawah di 375px, nol overflow); (g) **Kontak Developer** — kartu baru di bagian Tentang (`TentangView` dalam tab Pengaturan): `achshoks@askarquran` + tel/WhatsApp **085212351117** (tautan `tel:`); (h) **APK debug dibangun** (`android/app/build/outputs/apk/debug/app-debug.apk`, 4,7 MB — `pnpm build` → `cap sync android` → `gradlew assembleDebug`, web assets `out/` tersalin; Java 21 + SDK `~/Library/Android/sdk`); (i) commit penutup: `7fbfe5b` (kode sesi 16 + watermark + kontak — WIP Ahmed di working tree yang ikut diverifikasi tsc/vitest 195/195), `eab1b7f` (android/ + capacitor.config.ts — melengkapi klaim "push semua" yang sebelumnya baru tercatat di dokumen, berkasnya masih untracked).

- **2026-08-22 — v1.20** — **Sesi 15 — header berlogo + template baku "SOP Baku (Panduan Manual)" + Cetak Panduan A4 (dua arahan Ahmed) + header bilah penuh sesuai referensi gambar + perbaikan mobile + ornamen islami & pemisahan header-tab.** Arahan: *(1) "masukkan ini 'Tartib — Pembuat SOP Acara' dalam header masukkan juga iconnya"*, *(2) "pada tab template buat template baku yg kosong atau di isi teks sebagai contoh, bisa didownload/export, dan jg bisa di print manual dan dan jadi akan panduan manual pengisian datanya"*, *(3) "buat header aplikasi sesuai referensi ini" + gambar*, *(4) "tampilan mobilenya malah kacau dan numpuk tabnya, dan bg header nya gak ada"*, *(5) "selalu perhatikan tampilannya untuk mobile, skrg tabnya sebagian tersembunyi"*, *(6) "berikan ornamen islami pada header dan pisahkan tempat header dan tab2 dibawahnya"*. Delapan commit: `ff89db1` logo Tartib (`LogoTartib.tsx` SVG inline squircle candy glass, artwork identik `icon.svg` favicon) + judul berikon + **rupa liquid glass** (WIP Ahmed diverifikasi lalu dikomit; token tetap semantik), `0295761` `hapusTemplate` service (melengkapi tombol Hapus yang tanpa sengaja terbawa `a7a651f` — pelajaran: periksa diff per berkas sebelum `git add`), `8bd32e4` template baku + cetak (seed `TEMPLATE_PANDUAN` idempoten per nama — 6 fase H-30…H+1, 17 item "Contoh:", jenis Custom — + tombol "Cetak Panduan (A4)", `CetakPayload` + varian `panduanTemplate`; formulir kertas kop/identitas/tanggal/PIC; penanda cetak 12/4/3), `01988d4` header bilah penuh sesuai referensi, `0428b17` perbaikan mobile 1 (latar alpha 0.9, tagline < sm), `2abb36b` perbaikan mobile 2 (**nav grid 3×2 — semua tab selalu terlihat; ATURAN TETAP: setiap perubahan UI wajib diverifikasi 375/320px**), `0c5db78` **ornamen islami + pemisahan header** — `src/tartib/components/OrnamenIslami.tsx` (`BintangDelapan` khatam dua persegi 45°, `PitaIslami` deretan bintang): tiga bintang samar di latar area identitas + pita pemisah; **baris tab kini area TERPISAH di bawah header** (latar putih kaca sendiri, `border-t`, tab tengah di desktop, grid 3×2 di ponsel — selisih 35px dari judul, terukur di browser). Verifikasi browser 4173: 375px — 6 tab terlihat, ornamen 15 SVG, nav terpisah di bawah judul, nol overflow; 768px — tab satu baris tengah; template baku muncul, klik Cetak memblokir webview (**cetak fisik = verifikasi manual Ahmed**), Unduh .docx terpicu. **`910cd7b` perbaikan sesi 15 lanjutan** (laporan Ahmed: *"tombol import sop dr dokumen gak keliatan tulisannya, dan kebesaran ph nya"*): tombol "Pilih Berkas .docx" yang semula `::file-selector-button` bawaan browser (teks tak tampil & ukuran membengkak di WebView) diganti **tombol aplikasi** (`KELAS.tombolUtama` + input `sr-only` dipicu label, + reset value agar berkas sama bisa dipilih ulang); sekalian perbaiki overflow 375px pada baris aksi kartu template (5 tombol tanpa wrap → `flex-wrap`; penyebab: tombol Hapus). **`c58b50e` arahan lanjut Ahmed** (*"jangan batasi pada docx sj, tulis 'Import SOP Dokumen' dan 'pilih file' sj"*): judul panel → **"Import SOP Dokumen"**, tombol → **"Pilih File"**, atribut `accept` dihapus (semua jenis berkas bisa dipilih; berkas bukan .docx tetap ditolak parser dengan pesan jelas). **`41f0af4` tindak lanjut laporan Ahmed** (*"kenapa saat import sop acara ini masih ada tanda kuning ini?"* — tanda kuning = emoji ⚠️ yang TERTULIS di heading dokumen sumber, terverifikasi byte-nya di `document.xml`): `buangSimbolPeringatan` di parser — label fase & judul item **otomatis dibuang ⚠/⚠️** saat impor (spasi di sekitarnya dipadatkan); 2 tes ditambah/diubah (label & item beremoji). **`9fee131` uji bolak-balik impor↔ekspor atas arahan Ahmed** (*"uji bolak balik, import exportnya dan pastikan tdk ada bagian yg tidak di export - import"*): temuan — ekspor lama hanya menulis nama/jenis/fase/judul, jadi **divisi, catatan, wajib, rumusQty, urutan, versi HILANG** di round-trip; perbaikan — `tulisDocx` menyisipkan entry **`tartib/template.json`** (data LENGKAP: nama, jenisAcara, catatan, versi, urutan fase, per item divisi/catatan/wajib/rumusQty) di dalam .docx (tetap sah untuk Word — entry tambahan diabaikan), baris item di document.xml ikut memuat catatan & divisi; `sopDariJson` dibaca importer lebih dulu (berkas ekspor Tartib = data penuh; heuristik document.xml hanya untuk berkas biasa); UI: `pilihBerkasImpor` cek JSON + preset jenis acara, `simpanImpor` memetakan catatan/wajib/rumusQty, `dataDocxUntukEkspor` mengirim semua field. **Bukti e2e dokumen asli (test sementara, dihapus): impor 9 fase/57 item → ekspor → impor ulang → SEMUA field cocok, nol item hilang**; tes tetap: 4 entry ZIP + round-trip JSON lossless + 4 tes `sopDariJson`; tsc bersih, vitest **195/195** (bertambah karena tes WIP Ahmed: pengaturan, cadangan — ikut lulus). Verifikasi browser: unduh .docx terpicu. **WIP Capacitor Ahmed TIDAK dikomit — menunggu keputusannya.**

- **2026-08-22 — v1.19** — **Sesi 14 — tindak lanjut audit impor oleh Ahmed: 84 item terbuang teraudit penuh, pratinjau kini memperlihatkan daftarnya, dan BUG PENULIS ZIP ditemukan + diperbaiki.** Ahmed mengaudit pratinjau impor (dokumen asli) dan menyorot tiga hal: (1) klaim "84 item di luar linimasa" tak bisa diverifikasi dari UI — **kelas RUSAK**; (2) ikon ⚠ tanpa keterangan di fase "Kunci pengisi acara"; (3) rasio fallback Ketua Panitia. **Audit walk independen atas dokumen asli:** seluruh 84 item terbuang berasal dari tiga bagian lampiran — BAGIAN 4 Ceklis Perlengkapan **39** + BAGIAN 5 Peminjaman & Pengembalian **33** + BAGIAN 6 Protokol Khusus **12** — nol item linimasa yang hilang; ⚠️ ternyata **isi dokumen** (heading asli: `"H-21 — Kunci pengisi acara ⚠️"`), bukan ikon aplikasi; fallback **14/57 (24,6%)** — di bawah ambang separuh, heuristik dipertahankan (K-19). Dua commit: `a7a651f` — parser mempertahankan teks item terbuang + konteks bagian (`itemLuarLinimasa`), pratinjau menampilkan daftar dilipat per bagian + hitungan "N tertebak, M tanpa kecocokan" sebelum simpan; `0d53a04` — **bug `buatZip`**: field ukuran central directory di EOCD dihitung dari `pos` yang sudah maju 12 byte ke dalam EOCD → cdSize 12 byte terlalu besar → **ekspor .docx ditolak pembaca ketat** (`unzip`: "missing 12 bytes"; `textutil` gagal) meski round-trip `bacaZip` (pembaca sendiri, toleran) lolos. Fix + test invariant `ofset CD + ukuran CD = posisi EOCD`; hasil fix lulus `unzip -t` dan terbaca `textutil`. **Unduhan .docx sebelum `0d53a04` (termasuk `SOP-Tasyakuran-Khatam.docx` milik Ahmed) korup — harus diunduh ulang.** Ekspor statis 4173 dibangun ulang; tsc bersih, vitest 165/165.

- **2026-08-22 — v1.18** — **Batch W — impor SOP pindah ke tab Template + ekspor template (.docx lokal & Google Drive)** (branch `master`, arahan Ahmed: *"salah posisi, mestinya fungsi import ini di tab template, berikan juga fungsi export, local dn gdrive"* — K-18 membatalkan K-17 poin 1). Tiga commit: `60a86cf` penulis ZIP (`crc32` tabel + `buatZip`: local header + central directory + EOCD, deflate `CompressionStream('deflate-raw')`; test ZIP lama kini memakai penulis produksi) + `tulisDocx` (DOCX 3-entry, 4 test round-trip), `5ceb1f4` `gdrive.ts` (OAuth 2.0 implicit flow popup + token localStorage ±1 jam tanpa refresh + unggah dua langkah `uploadType=media` → PATCH, 6 test murni), `3d59197` UI: panel impor pindah ke daftar `?view=template` (EvaluasiView dibersihkan −194 baris) + panel "Ekspor Template" di editor (Unduh .docx / Simpan ke Google Drive, form client ID inline). Tanpa library baru: ZIP, DOCX, OAuth, dan unggah semuanya manual. Verifikasi browser: impor tampil di tab Template, tab Evaluasi bersih, download `.docx` terpicu, form client ID + validasi muncul. Gate W teknis lulus (tsc, vitest 164/164, build statis); **tersisa verifikasi manual Ahmed** (impor .docx asli, buka hasil unduhan di Word, alur Drive end-to-end dengan client ID miliknya).

- **2026-08-22 — v1.17** — **Batch V — Impor SOP dari dokumen .docx selesai diimplementasi** (branch `master`, arahan Ahmed: *"pada evaluasi, siapkan fungsi import, yg bisa dibaca/duplikasi dan modifikasi. contoh sop acara mahad ini"* — K-17). Tiga commit: `a57e33c` parser (ZIP manual + XML lite + pemetaan document.xml → fase/item + tebak divisi, 15 test), `82ecad9` `imporTemplate` atomik + `bangunStrukturImpor` murni (3 test), `9b38bed` panel & dialog pratinjau di `?view=evaluasi`. Tanpa library baru: ZIP lewat EOCD/central directory + `DecompressionStream('deflate-raw')`. Terbukti pada dokumen asli: 9 fase (H-30…H+1), 57 item (43 tebakan divisi, 14 fallback), 84 item luar linimasa dilaporkan. Gate V teknis lulus (tsc, vitest 146/146, build, 375px); **tersisa verifikasi manual Ahmed** (pilih berkas di browser + cek tab Template). *Catatan: titik masuk impor kemudian dipindah ke tab Template oleh Batch W (K-18) — lihat v1.18.*

- **2026-08-22 — v1.16** — **Snapshot publik disinkronkan pertama kali (sesi 11, perintah Ahmed: "push").** (1) **Tab Tentang dibersihkan dari nama merek** (`941e4bd`, arahan Ahmed: *"hilangkan semua merk aplikasi tertentu ganti dgn kata ganti aplikasi sejenis/aplikasi lain"*) — kartu lanskap "AI SOP Genie, SOPmate, Quick SOP" / "Coordon, ORGA" → "Aplikasi sejenis — penyusun dokumen SOP" / "Aplikasi sejenis — pengelola eksekusi acara", "sinkronisasi Slack/WhatsApp" → "sinkronisasi pesan instan", paragraf riset menyebut "(nama produk tidak disebutkan)"; nama asli tetap di DECISIONS K-13 (internal). (2) **`scripts/sync-publik.sh master --push` dijalankan** — snapshot deterministik 61 berkas (59 + `kelas.ts` + `kelas.test.ts`; `docs/`, `.claude/`, `scripts/` dikecualikan), commit `42429f3` fast-forward di atas `origin/main` (tanpa force), workflow "Deploy ke GitHub Pages" sukses (51s), konten baru **terverifikasi live** di https://ugi577.github.io/tartib/ (bundle berisi "…sampai H+1 dan cetak laporannya", "Aplikasi sejenis — penyusun dokumen SOP", "sinkronisasi pesan instan"). Skrip terbukti dipakai; sinkronisasi berikutnya = perintah yang sama.

- **2026-08-22 — v1.15** — **Gate U DITUTUP + Batch U di-merge ke `master` (sesi 11)**. (1) **Tagline dikoreksi**: "…kawal tugas panitia sampai hari-H" → "**sampai H+1**" (header `page.tsx` + halaman Tentang) — papan eksekusi nyatanya mencakup fase Evaluasi H+1 (offset +1 pada template contoh), jadi "sampai hari-H" mengecilkan cakupan (koreksi atas arahan Ahmed: *"…sampai hari-H = sampai h+1"*). (2) **Audit UI kedua** (skill `browser-use:control-browser` — tersedia di sesi ini, K-16 dikoreksi) menemukan & memperbaiki dua sisa masalah sebelum merge: **`ed64c9c`** — `${KELAS.kartuIsi}` tertulis sebagai string literal di `TamuView` (daftar acara) & `EvaluasiView` (panel promosi usulan) sehingga kartu tampil tanpa latar/garis/radius; **`7bd9331`** — badge Aktif/Diarsipkan template memakai kelas inline sendiri (display block, berat 400) → `KELAS.badgeAksen`/`badgeNetral`, kartu kelompok tamu `border-slate-200` → token `border-garis`. Verifikasi penuh: tsc bersih, vitest 128/128, `pnpm build` sukses, penanda cetak utuh (11/3/2/2), nol overflow 375px di keenam view + detail + dialog, `colorScheme light` terjaga. (3) **Gate U ditutup** atas perintah Ahmed *"merge semua ke master"* — **`batch-u-ui` di-merge `--no-ff` ke `master`** (12 commit: 6 Batch U + `8e51183` + `75751ad` + sesi 11 `ed64c9c`/`7bd9331`/`8f03f80` docs + tagline + pass-gate). **Belum dilakukan:** sinkronisasi repo publik `ugi577/tartib` (skrip `sync-publik.sh` siap, dry-run 59 berkas — menunggu keputusan Ahmed).

- **2026-08-22 — v1.14** — **Tindak lanjut audit sesi 10 (sesi 10b)** — saran audit dirapikan: (1) **11 kelas inline bernilai identik diganti token** di enam komponen (`8e51183`, branch `batch-u-ui` — total 8 commit di branch); (2) **Gate U diverifikasi ulang di browser sesi ini** — BUG-U1 terbukti hilang (setelah reload tab: `colorScheme light`, `bodyBg rgb(248,250,252)`, `bodyColor rgb(51,65,85)` — cocok dengan klaim `f8403a0`; dev server ternyata tidak basi, tab browser yang basi); BUG-U2 terbukti hilang (375px: enam link nav lengkap, `scrollWidth == clientWidth` == 375, `flex-wrap: wrap`); smoke klik "→ JALAN" → "0 dari 34 tugas selesai · 1 sedang berjalan" → status dikembalikan ke BELUM (data Ahmed utuh); (3) `pnpm build` sukses — `@page{size:A4;margin:14mm}` dan `color-scheme:light` ada di CSS hasil build, dev server di-restart (HTTP 200); (4) **angka Batch U dikoreksi** — `c510eaa` mengganti **103 baris** kelas inline (bukan 88), `b7f5a9a` menyeragamkan **162 `text-slate-*` → 161 `teks-*`** (bukan 151), Batch U = **6 commit** (bukan 5, +`882302f` docs closeout); (5) **`scripts/sync-publik.sh` dibuat** (`75751ad`) — snapshot publik deterministik dari `git archive`, menolak `docs/`/`.claude/` di pohon final, dry-run default, `--push` = commit-tree di atas tip `origin/main` + push **tanpa force** (fast-forward saja); dry-run teruji: 59 berkas, tidak mengubah apa pun. **Belum dilakukan:** merge `batch-u-ui` → `master`, sinkronisasi repo publik (menunggu Gate U ditutup pernyataan Ahmed), keputusan pemakaian `sync-publik.sh`.

- **2026-08-22 — v1.13** — **Batch U selesai diimplementasi** (branch `batch-u-ui`, 6 commit): `309e12e` docs (K-16), `f8403a0` fix dua bug tampilan, `72fa1be` token desain + `src/tartib/ui/kelas.ts` + 7 test, `c510eaa` **103 baris** kelas inline diganti token di enam komponen, `b7f5a9a` hierarki per view (kosakata teks: **162 `text-slate-*` → 161 `teks-*`**, nilai warna identik), `882302f` docs closeout. Yang berubah bagi pengguna: aplikasi terbaca di perangkat mode gelap; keenam tab terjangkau di ponsel; beranda punya lima pintu masuk (Evaluasi & Tentang sebelumnya hanya lewat tab); satu gaya tombol dengan aksi utama tunggal per kartu; status tugas kini badge seperti status acara; tombol cetak/ekspor dikelompokkan sebagai panel "Cetak & ekspor"; editor template tidak lagi didominasi 33 tombol "Hapus" merah. Gate U teknis **lulus** (tsc bersih, vitest 128/128, build statis, penanda cetak identik). **Tersisa verifikasi manual Ahmed** — Gate U belum ditutup, belum di-merge ke `master`, belum disinkronkan ke repo publik. Catatan operasional: `pnpm build` dan `next dev` berebut direktori `.next` (chunk dev jadi 404) — jalankan build saat dev berhenti, atau restart dev setelah build.

- **2026-08-22 — v1.12** — **Batch U (UI) disetujui & dimulai** (branch `batch-u-ui`). Koreksi rencana sebelum eksekusi (K-16): PLAN-UI v1 menyebut skill MCP `browser-use:control-browser`/`web-gui-tester` yang **tidak tersedia** di sesi agen ini — diganti Browser pane bawaan (`preview_start`, `navigate`, `read_page`, `computer` untuk klik/ketik/screenshot, `resize_window` untuk lebar ponsel & mode gelap, `javascript_tool` untuk membaca computed style). Audit baseline berjalan di `localhost:3000` dengan data nyata (seed template contoh + acara "Khatam Tasmi Angkatan 12", 33 tugas) dan menemukan **dua bug**, bukan sekadar soal rasa: **BUG-U1** aplikasi tidak terbaca di mode gelap, **BUG-U2** dua tab hilang & judul menumpuk tombol di lebar 375px. Keduanya masuk U-1 dan dikerjakan sebelum percantikan. Batch U + Gate U ditambahkan ke PLAN ini.

- **2026-08-22 — v1.11** — **Pelaksanaan K-15 (sesi 9, perintah Ahmed: repo baru, link, bersihkan, rencana UI)**. (1) **Repo publik `ugi577/tartib`** dibuat (publik) + GitHub Pages aktif: https://ugi577.github.io/tartib/ (HTTP 200) — workflow deploy (checkout → pnpm 11 → node 22 → `pnpm install --frozen-lockfile` → `pnpm build` dengan `NEXT_PUBLIC_BASE_PATH=/tartib` → deploy-pages; `fix(ci)` node 22 karena pnpm 11.22 butuh Node ≥ 22.13); konten publik = snapshot bersih 59 file (README, workflow, `src/`, test) **tanpa `docs/` internal**. (2) **Link pengganti integrasi dikerjakan**: entri "SOP Acara" di Studio Print v3 membuka URL publik (`f88dfe2`, wip) — menunggu uji manual device. (3) **Cabang `batch-g-integrasi-v3` DIHAPUS** (G-1/G-3 pulih via reflog ±90 hari). (4) **`docs/PLAN-UI.md` ditulis** — rencana perbaikan/percantikan UI pakai MCP & tool lain (browser-use `control-browser`/`web-gui-tester`, audit per-view, verifikasi bersama Ahmed) — **menunggu persetujuan eksekusi**. Alur sinkron repo publik berikutnya belum diputuskan.

- **2026-08-22 — v1.10** — **Keputusan final: pisahkan (K-15)** — Batch G integrasi v3 **batal** (bukan lagi ditunda). Ahmed: *"sy putuskan pisahkan, cukup nnt ditambahkan di mahadapp info ke app tartib ini, misal dalam studio print sop acara linknya ke app ini"* — latar: kedua aplikasi direncanakan fork dengan nama lain untuk rilis publik. Pengganti integrasi: info/link di mahadapp menunjuk ke Tartib (contoh: Studio Print, entri SOP acara) — belum diimplementasikan, tercatat di backlog PLAN v3; detail (URL publik Tartib, penempatan, waktu) menunggu keputusan. Komit G-1/G-3 tetap inert di cabang `batch-g-integrasi-v3` (tidak di-push; bisa dihapus kapan saja, komit bisa dipulihkan via reflog).

- **2026-08-22 — v1.9** — **Batch G DITUNDA menunggu konfirmasi integrasi (K-14)**: Tartib berdiri sendiri — Ahmed menyatakan *"app ini saya buat berdiri sendiri, opsi integrasi tunggu konfirmasi"* (keputusan 2026-08-22). Di repo v3 (cabang `batch-g-integrasi-v3`, tidak di-push): `ea10ea6` G-1 salin `src/tartib/` dan `4c204af` G-3 skema v38 (hanya menambah tabel `tartib_*`) + backup VERSI 6 tetap **inert** dan dibiarkan apa adanya (pilihan Ahmed dari opsi simpan/revert/revert+hapus). G-2 (`mahadHost.ts`), G-4 (menu/rute `?m=tartib`), G-5 (cetak Studio Print) dan Gate G ditangguhkan sampai konfirmasi eksplisit.

- **2026-08-22 — v1.8** — **Gate F ditutup**: Ahmed mencetak fisik dari dialog cetak aplikasi setelah driver printer EPSON terpasang (job CUPS `EPSON_L365_Series-1` selesai 08:10:53, `lpstat -W completed`) dan menyatakan lanjut. Catatan retry: klik "Cetak Lembar Tugas (per PIC)" → `host.cetak()` → dialog cetak macOS terbuka (terverifikasi via CGWindowList — jendela Print Center 900×450 di layar; kali ini webview tidak terblokir seperti sesi verifikasi sebelumnya). **Batch G (integrasi v3) dimulai** di repo `mahad-askar-app-v3`.

- **2026-08-22 — v1.7** — Batch F selesai (branch `batch-f-cetak`, 4 commit `feat(tartib)`): `lib/cetak/lembarTugas.ts` — satu halaman per PIC (`break-before-page`), berisi hanya tugas divisinya (6 test); `lib/cetak/bukuAcara.ts` — SOP lengkap satu acara untuk A4: kop, fase dengan tanggal nyata, tugas per divisi (7 test); `lib/ekspor/markdown.ts` — buku acara → berkas `.md` yang dapat dibuka ulang (7 test); tombol cetak di `AcaraView` via `host.cetak()` (state `cetakAktif` + `flushSync` sebelum print; payload `lembarTugas`/`bukuAcara`, `picNama` kosong = semua lembar) + `@page { size: A4; margin: 14mm }`. Gate F teknis: tsc bersih, vitest 121/121 (16 file), build statis OK. Verifikasi browser: rantai tombol → cetak → dialog sistem terbukti end-to-end; ekspor Markdown terunduh nyata (`SOP-Khatam-Tasmi-Berikutnya.md`) dan isinya diverifikasi (kop, 4 fase, tugas per divisi, penanda wajib & status). Tersisa **verifikasi fisik Ahmed**: mencetak lembar tugas & buku acara dan menyatakan lulus.

- **2026-08-22 — v1.6** — Batch E selesai (branch `batch-e-evaluasi`, 2 commit `feat(tartib)`): `evaluasiService` (input evaluasi per divisi: berjalan baik / kurang / usulan, `promosikanUsulan` membuat versi template baru berisi item dari usulan dengan transaksi atomik, penanda `sudahDipromosikan`, `EvaluasiError`) + 7 test; halaman `?view=evaluasi` (lembar per divisi, daftar usulan siap promosi, badge "tersimpan"/"sudah dipromosikan"). Gate E **LULUS 2026-08-22** lewat verifikasi browser in-app: siklus penuh acara → evaluasi → promosi → template v2 → acara baru memuat item hasil promosi (34 tugas), usulan terkunci setelah dipromosikan. tsc bersih, vitest 101/101 (13 file), build statis OK.

- **2026-08-22 — v1.5** — Amandemen riset pasar (K-13): Batch T `batch-t-ikhtisar-tentang` ditambahkan & langsung selesai (4 commit `feat(tartib)`): `lib/ikhtisar.ts` murni + 14 test, progres eksekusi di papan acara (persen keseluruhan, fase hari-ini/berikutnya, per fase & per divisi), cetak Laporan Eksekusi (payload `ikhtisarEksekusi`, kop khusus print, kontrol `print:hidden`), halaman `?view=tentang` (posisi produk). PRD diamandemen (§8). Gate T teknis lulus (tsc, 94/94, build statis); tersisa verifikasi manual Ahmed. Batch D juga di-fix saat verifikasi UI (seed di titik masuk, skema v3 + pemetaan tabel, transaksi idempoten).

- **2026-08-22 — v1.4** — Batch D selesai diimplementasi (branch `batch-d-tamu-porsi`, 5 commit `feat(tartib)` + 1 `fix(tartib)`). Yang dibangun: `tamuService` (kelompok tamu CRUD, RSVP dengan jumlah rombongan, `hitungRekapKelompok`/`rekapKelompok`), `perlengkapanService` (`generatePerlengkapan` dari `rumusQty` tugas — bukan templateItem, A-02 tetap terjaga; qtyFinal manual bertahan saat regenerate), halaman `?view=tamu` (kelompok & RSVP, kalkulator porsi dengan komponen perhitungan + toggle tim pencuci, ceklis perlengkapan). Keputusan baru: K-12 (`rumusQty` ikut disnapshot ke tugas). Tiga bug ditemukan & diperbaiki saat verifikasi UI langsung di browser (pra-ada, bukan regresi Batch D): (1) properti tabel Dexie (`tartibDb.divisi` dst.) selalu `undefined` di runtime karena nama field class tidak cocok dengan key `stores()` berprefix `tartib_` — Dexie butuh pemetaan eksplisit `this.divisi = this.table('tartib_divisi')`; (2) `seedTemplateContoh` query `where('nama')` pada `tartib_jenisAcara` tanpa index nama (skema v3 menambahkannya); (3) `jalankanSeed()` tidak pernah dipanggil dari aplikasi (ditambahkan di `page.tsx`, dibungkus transaksi per fungsi agar idempoten walau React StrictMode memanggil efek dua kali). Setelah ketiga fix, seluruh alur emas Batch A–D diverifikasi langsung di browser: buat acara dari template, papan tugas, PIC, RSVP rombongan, porsi persis fixture 240/144/264, toggle tim pencuci, override qty manual bertahan. Gate D teknis: tsc bersih, vitest 80/80 (11 file), build statis sukses, grep bebas `window.confirm`/`as any`/impor `next/*` di `src/tartib`, `templateItem` tetap hanya di schema/seed/templateService. Tersisa verifikasi manual Ahmed di perangkat fisik.
- **2026-08-22 — v1.3** — Batch C selesai diimplementasi (branch `batch-c-acara-pic`, 6 commit `feat(tartib)` + 1 docs). Yang dibangun: `acaraService.buatDariTemplate()` snapshot sekali (K-03/A-02: item → `tartib_tugas`, fase → salinan `tartib_fase` milik acara K-11), `setStatus` menegakkan A-01 (`PicBelumLengkapError`), `tugasService` (status cycling + `selesaiPada`), `acaraDivisiService` (PIC), `lib/tanggal.ts` (geserTanggal/format Indonesia/H-offset, kalender lokal), halaman `?view=acara` penuh (daftar + buat dari template + papan tugas per fase dengan tanggal nyata + PIC + indikator kesiapan). Gate C teknis: tsc bersih, vitest 70/70 (9 file), build statis sukses, audit A-02 (`templateItem` hanya di schema/seed/templateService), bebas `window.confirm`/`as any`/impor `next/*` di `src/tartib`. Tersisa verifikasi manual Ahmed di perangkat fisik.
- **2026-08-22 — v1.2** — Batch B selesai diimplementasi (branch `batch-b-template-crud`, 5 commit `feat(tartib)`). Yang dibangun: `templateService` (buat/duplikat/versiBaru/arsip + editor fase & item), `divisiService`, skema Dexie v2 (index `dibuatPada`), `usePagedList` lokal, `AppDialog`/`FormDialog`/`KonfirmasiDialog` (nol `window.confirm`), halaman `?view=template` + shell routing `?view=` di `src/app`. Keputusan baru: K-11 (fase ikut disnapshot ke acara). Gate B teknis: tsc bersih, vitest 39/39, build statis sukses, audit bebas `window.confirm` & impor `next/*` di `src/tartib`. Tersisa verifikasi manual Ahmed di perangkat fisik.
- **2026-08-22 — v1.1** — Batch A selesai diimplementasi (branch `batch-a-fondasi-skema`, 6 sub-langkah, 7 commit `feat(tartib)`). Gate A: tsc bersih (nol `as any`), vitest 30/30 hijau, seed 13 divisi + 8 jenis + template contoh teruji lewat data murni, fixture porsi 240/144/264 lulus, parser rumus menolak eval/fungsi asing, impor luar `src/tartib/` hanya `dexie` (+ `vitest` di file test). Tersisa verifikasi Ahmed: seed tertulis ke IndexedDB via `pnpm dev` + tutup Gate A.
- **2026-08-22 — v1.0** — disusun dari BRIEF Bagian 7 (Sesi 0). Batch A–G, konvensi commit, protokol blocker.
