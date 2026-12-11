package id.tartib.app;

import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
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
 *    dibandingkan dengan daftar sidik jari resmi (SIDIK_JARI_DITERIMA). APK yang
 *    dibongkar lalu ditandatangani ulang dengan kunci lain (fork / repack)
 *    menampilkan peringatan "bukan versi resmi" — aplikasi TIDAK ditutup dan data
 *    tidak disentuh (rilis gratis, K-30). Sepenuhnya offline.
 *
 * Kunci rilis Play = kunci unggah terpadu syajarah-release; sidik jari lama
 * (debug keystore MacBook) tetap dipertahankan di daftar terima.
 *
 * Batasan (jujur): ini hanya mempersulit, bukan mencegah mutlak — siapa pun
 * yang bisa mengubah bytecode Java juga bisa mencabut pemeriksaan ini.
 */
public class MainActivity extends BridgeActivity {

  /** SHA-256 sertifikat kunci unggah terpadu syajarah-release, heks huruf kecil. */
  private static final String SIDIK_JARI_RESMI =
    "f1843c5e33ba752d8049fb7cfa7e47441eb6532003bef1113e50ef890be608b4";

  /** SHA-256 sertifikat lama (debug keystore MacBook) yang sudah beredar. */
  private static final String SIDIK_JARI_LAMA =
    "a234e709feb5813f912412c08673df0afd43ceee4070048815c3ff0450a659e6";

  // TODO: tambahkan SHA-256 kunci Play App Signing setelah unggahan pertama ke Play Console.
  private static final String[] SIDIK_JARI_DITERIMA = {
    SIDIK_JARI_RESMI,
    SIDIK_JARI_LAMA,
  };

  /**
   * Google Play (Play App Signing) menandatangani ulang AAB dengan kunci
   * penandatangan aplikasi milik Google, yang sidik jarinya belum diketahui
   * sebelum AAB pertama diunggah. Supaya salinan resmi dari Play Store tidak
   * ikut tertolak, aplikasi yang dipasang oleh Play Store dilewatkan sampai
   * sidik jari Play App Signing ditambahkan ke SIDIK_JARI_DITERIMA.
   */
  private static final String PEMASANG_PLAY_STORE = "com.android.vending";

  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(CetakPlugin.class);
    super.onCreate(savedInstanceState);
    // Setelah super.onCreate: menimpa pengaturan Bridge Capacitor apa pun.
    WebView.setWebContentsDebuggingEnabled(false);
    if (!tandaTanganResmi() && !dipasangDariPlayStore()) {
      peringatkanBukanRilisResmi();
    }
  }

  private static final String KANAL_RESMI = "https://syajarah.com";

  /** Peringatan saja: aplikasi tetap berjalan, data tidak diubah. */
  private void peringatkanBukanRilisResmi() {
    new AlertDialog.Builder(this)
      .setTitle("Bukan versi resmi")
      .setMessage(
        "Ini bukan versi resmi Tartib. Unduh dari syajarah.com agar aman " +
        "dan mendapat pembaruan. Data Anda tidak diubah."
      )
      .setPositiveButton("Buka syajarah.com", (d, w) -> {
        try {
          startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(KANAL_RESMI)));
        } catch (Exception e) {
          // Tidak ada peramban — biarkan aplikasi tetap berjalan.
        }
      })
      .setNegativeButton("Lanjutkan", null)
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
        String heksSertifikat = heks(md.digest(s.toByteArray()));
        for (String diterima : SIDIK_JARI_DITERIMA) {
          if (diterima.equals(heksSertifikat)) return true;
        }
      }
      return false;
    } catch (Exception e) {
      // Tidak bisa membaca tanda tangan sendiri = anggap tidak resmi.
      return false;
    }
  }

  private boolean dipasangDariPlayStore() {
    try {
      String pemasang;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        pemasang = getPackageManager()
          .getInstallSourceInfo(getPackageName())
          .getInstallingPackageName();
      } else {
        @SuppressWarnings("deprecation")
        String lama = getPackageManager().getInstallerPackageName(getPackageName());
        pemasang = lama;
      }
      return PEMASANG_PLAY_STORE.equals(pemasang);
    } catch (Exception e) {
      return false;
    }
  }

  private static String heks(byte[] b) {
    StringBuilder sb = new StringBuilder(b.length * 2);
    for (byte x : b) sb.append(String.format("%02x", x));
    return sb.toString();
  }
}
