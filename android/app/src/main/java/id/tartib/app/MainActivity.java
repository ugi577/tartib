package id.tartib.app;

import android.app.AlertDialog;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import java.security.MessageDigest;

/**
 * Aktivitas utama Capacitor + pengerasan APK (K-27, standar ADR-033 mahad-askar-app-v3).
 *
 * 1. WebView tidak bisa di-inspect (chrome://inspect) di build mana pun.
 * 2. Saat mulai, SHA-256 sertifikat penandatangan APK yang sedang berjalan
 *    dibandingkan dengan sidik jari keystore resmi. APK yang dibongkar lalu
 *    ditandatangani ulang dengan kunci lain (fork / repack) berhenti di dialog
 *    peringatan dan ditutup. Sepenuhnya offline.
 *
 * Keystore resmi saat ini = keystore DEBUG di mesin pembangun
 * (~/.android/debug.keystore, CN=Android Debug) karena `pnpm build:apk`
 * menjalankan `assembleDebug` tanpa signingConfig khusus. Kalau keystore
 * penanda tangan diganti (mis. pindah ke keystore rilis atau membangun di
 * mesin lain dengan debug.keystore berbeda), konstanta SIDIK_JARI_RESMI WAJIB
 * ikut diganti — kalau tidak, APK resmi pun akan menolak berjalan.
 *
 * Batasan (jujur): ini hanya mempersulit, bukan mencegah mutlak — siapa pun
 * yang bisa mengubah bytecode Java juga bisa mencabut pemeriksaan ini.
 */
public class MainActivity extends BridgeActivity {

  /** SHA-256 sertifikat keystore resmi, heksadesimal huruf kecil tanpa pemisah. */
  private static final String SIDIK_JARI_RESMI =
    "a234e709feb5813f912412c08673df0afd43ceee4070048815c3ff0450a659e6";

  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    // Setelah super.onCreate: menimpa pengaturan Bridge Capacitor apa pun.
    WebView.setWebContentsDebuggingEnabled(false);
    if (!tandaTanganResmi()) {
      tolakBukanRilisResmi();
    }
  }

  private void tolakBukanRilisResmi() {
    new AlertDialog.Builder(this)
      .setTitle("Bukan rilis resmi")
      .setMessage(
        "Berkas aplikasi ini telah diubah dan ditandatangani ulang, " +
        "sehingga bukan rilis resmi Tartib. Pasang aplikasi dari " +
        "sumber resmi pengembang (ahmadbs@askarquran)."
      )
      .setCancelable(false)
      .setPositiveButton("Tutup", (d, w) -> finishAffinity())
      .show();
  }

  private boolean tandaTanganResmi() {
    try {
      Signature[] tandaTangan;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        PackageInfo info = getPackageManager()
          .getPackageInfo(getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
        tandaTangan = info.signingInfo.hasMultipleSigners()
          ? info.signingInfo.getApkContentsSigners()
          : info.signingInfo.getSigningCertificateHistory();
      } else {
        @SuppressWarnings("deprecation")
        PackageInfo info = getPackageManager()
          .getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES);
        @SuppressWarnings("deprecation")
        Signature[] lama = info.signatures;
        tandaTangan = lama;
      }
      if (tandaTangan == null) return false;
      MessageDigest md = MessageDigest.getInstance("SHA-256");
      for (Signature s : tandaTangan) {
        if (SIDIK_JARI_RESMI.equals(heks(md.digest(s.toByteArray())))) return true;
      }
      return false;
    } catch (Exception e) {
      // Tidak bisa membaca tanda tangan sendiri = anggap tidak resmi.
      return false;
    }
  }

  private static String heks(byte[] b) {
    StringBuilder sb = new StringBuilder(b.length * 2);
    for (byte x : b) sb.append(String.format("%02x", x));
    return sb.toString();
  }
}
