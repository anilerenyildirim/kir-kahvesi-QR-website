// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cspHeaders from './scripts/csp-headers.mjs';

// Cloudflare Pages hedefi: tamamen statik çıktı, adapter yok.
// Build: `npm run build` → output `dist`.
export default defineConfig({
  output: 'static',
  site: 'https://kirkahvesi.onlinemenu-qr.com',

  // cspHeaders build'in EN SONUNDA çalışmalı — hash'leri üretilmiş HTML'den okur.
  integrations: [sitemap(), cspHeaders()],

  vite: {
    plugins: [tailwindcss()],
  },

  build: {
    // Sayfa başına CSS yalnız ~4.3 KB (gzip) — ayrı istek olarak render'ı
    // bloklamasına değmiyor. Satır içine alınca hem o istek kalkıyor hem de
    // @font-face kuralları ilk baytla birlikte keşfediliyor → font daha erken
    // geliyor, swap kaynaklı düzen kayması azalıyor.
    // Yüzey izolasyonunu bozmaz: her sayfa yalnız kendi bundle'ını gömer.
    inlineStylesheets: 'always',
  },

  image: {
    // astro:assets — <Picture> ile AVIF/WebP srcset üretilir.
    responsiveStyles: true,
  },
});
