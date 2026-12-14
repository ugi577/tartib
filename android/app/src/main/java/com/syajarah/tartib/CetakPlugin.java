package com.syajarah.tartib;

import android.content.Context;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintJob;
import android.print.PrintManager;
import android.webkit.WebView;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Jembatan cetak ke PrintManager Android untuk WebView Capacitor.
 * window.print() tidak berfungsi di Android System WebView, sehingga
 * Web memanggil plugin ini agar dialog cetak sistem (NokoPrint, Mopria,
 * Simpan sebagai PDF, dll.) terbuka dengan @page yang sudah disuntik.
 */
@CapacitorPlugin(name = "Cetak")
public class CetakPlugin extends Plugin {

  @PluginMethod
  public void cetak(PluginCall call) {
    if (getBridge() == null || getActivity() == null) {
      call.reject("Bridge atau Activity tidak tersedia");
      return;
    }

    String rawNama = call.getString("namaDokumen");
    String nama = (rawNama != null && !rawNama.trim().isEmpty()) ? rawNama.trim() : "Tartib";

    getActivity().runOnUiThread(() -> {
      WebView webView = getBridge().getWebView();
      if (webView == null) {
        call.reject("WebView tidak tersedia");
        return;
      }

      PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
      if (pm == null) {
        call.reject("Layanan cetak Android tidak tersedia");
        return;
      }

      AtomicBoolean selesai = new AtomicBoolean(false);
      try {
        PrintDocumentAdapter asli = webView.createPrintDocumentAdapter(nama);
        // Selesaikan promise di onFinish() agar @page dan kelas cetak-lembar
        // tetap terpasang selama PrintManager merender pratinjau/PDF, lalu
        // dibersihkan tepat setelah dialog cetak ditutup.
        PrintDocumentAdapter delegasi = new PrintDocumentAdapter() {
          @Override
          public void onStart() {
            asli.onStart();
          }

          @Override
          public void onLayout(
            PrintAttributes oldAttributes,
            PrintAttributes newAttributes,
            CancellationSignal cancellationSignal,
            LayoutResultCallback callback,
            Bundle extras
          ) {
            asli.onLayout(oldAttributes, newAttributes, cancellationSignal, callback, extras);
          }

          @Override
          public void onWrite(
            PageRange[] pages,
            ParcelFileDescriptor destination,
            CancellationSignal cancellationSignal,
            WriteResultCallback callback
          ) {
            asli.onWrite(pages, destination, cancellationSignal, callback);
          }

          @Override
          public void onFinish() {
            try {
              asli.onFinish();
            } finally {
              if (selesai.compareAndSet(false, true)) {
                call.resolve();
              }
            }
          }
        };

        PrintJob job = pm.print(nama, delegasi, new PrintAttributes.Builder().build());
        if (job == null && selesai.compareAndSet(false, true)) {
          call.reject("Gagal memulai layanan cetak Android");
        }
      } catch (Exception e) {
        if (selesai.compareAndSet(false, true)) {
          call.reject("Gagal membuka dialog cetak: " + e.getMessage());
        }
      }
    });
  }
}
