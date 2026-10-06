#!/usr/bin/env node
// Satu versi di tiga tempat (Batch R, docs/DECISIONS.md 2026-10-06):
// package.json "version" = versionName android/app/build.gradle = VERSI di
// src/tartib/lib/tentang.ts (yang dilihat pengguna di Tentang). Berbeda = build gagal.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const akar = path.resolve(import.meta.dirname, '..');
const baca = f => readFileSync(path.join(akar, f), 'utf8');
const paket = JSON.parse(baca('package.json')).version;
const gradle = baca('android/app/build.gradle').match(/versionName\s+"([^"]+)"/)?.[1];
const kode = baca('android/app/build.gradle').match(/versionCode\s+(\d+)/)?.[1];
const tentang = baca('src/tartib/lib/tentang.ts').match(/export const VERSI = '([^']+)'/)?.[1];

if (!paket || paket !== gradle || paket !== tentang) {
  console.error(`Versi tidak sama: package.json ${paket} · build.gradle ${gradle} · tentang.ts ${tentang}`);
  process.exit(1);
}
console.log(`cek-versi: ${paket} (versionCode ${kode})`);
