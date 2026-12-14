import type { CapacitorConfig } from '@capacitor/cli';

// Bungkus WebView untuk build Android (debug/release). webDir menunjuk ke
// hasil `next build` dengan output: 'export' (folder out/).
const config: CapacitorConfig = {
  appId: 'com.syajarah.tartib',
  appName: 'Tartib',
  webDir: 'out',
  android: {
    // K-27: WebView tidak bisa dibuka lewat chrome://inspect di build mana pun
    // (MainActivity juga memaksa setWebContentsDebuggingEnabled(false)).
    // Debug UI lewat `pnpm dev` di Chrome desktop.
    webContentsDebuggingEnabled: false,
  },
};

export default config;
