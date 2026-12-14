# Aturan R8/ProGuard Tartib (K-27; standar ADR-033 mahad-askar-app-v3).
#
# Dipakai oleh buildTypes debug DAN release (APK yang dibagikan = assembleDebug).
# Aturan bawaan `proguard-android-optimize.txt` (dari AGP) sudah menjaga metode
# @JavascriptInterface, anotasi, dan komponen yang dirujuk AndroidManifest.
# Capacitor (capacitor-android) membawa consumer rules sendiri: kelas
# @CapacitorPlugin & turunan com.getcapacitor.Plugin dijaga.

# Aktivitas utama dirujuk manifest (sudah dijaga otomatis) — ditegaskan supaya
# pemeriksaan tanda tangan di dalamnya tidak pernah ikut "dioptimalkan" hilang.
-keep class com.syajarah.tartib.MainActivity { *; }

# Plugin resmi @capacitor/filesystem & @capacitor/share (kode sumber terbuka,
# tidak ada yang perlu disembunyikan) dijaga utuh sebagai pengaman tambahan —
# kelas opsi/hasil plugin dipakai lintas jembatan JS<->native.
-keep class com.capacitorjs.plugins.** { *; }

# Nama berkas sumber & nomor baris dibuang dari stack trace: jejak struktur
# kode Java tidak bocor lewat crash log. Untuk menelusuri crash, pakai
# mapping.txt di android/app/build/outputs/mapping/<buildType>/ dari build yang
# sama (jangan di-commit — tercakup .gitignore `build/`).
-renamesourcefileattribute SourceFile

-renamesourcefileattribute SourceFile

# Capacitor membaca plugin, @PluginMethod, dan @Permission lewat refleksi — tanpa
# aturan ini R8 mengacak/membuang anotasinya dan pemanggilan plugin crash
# (terbukti 24 Sep 2026: Geolocation.checkPermissions → NullPointerException, kiblat gagal).
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class io.ionic.libs.** { *; }
-keepclassmembers class * { @com.getcapacitor.PluginMethod public *; @com.getcapacitor.annotation.PermissionCallback *; @com.getcapacitor.annotation.ActivityCallback *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
