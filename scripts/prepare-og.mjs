#!/usr/bin/env node
/* ============================================================
   OG GÖRSELİ — tek seferlik ön işlem
   ------------------------------------------------------------
   1200×630, kaynak: src/assets/yemek.webp (1023×768, manzara).
   1.17× büyütme — kabul edilebilir; portre görselleri bu orana
   çok daha fazla kırpma/büyütme ile giriyordu.

   Üstüne koyu bir alt gradyan ve wordmark bindirilir.
   Çıktı: public/og.jpg
   ============================================================ */

import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const W = 1200;
const H = 630;

const photo = await sharp(`${root}src/assets/yemek.webp`)
  .resize(W, H, { fit: 'cover', position: 'attention' })
  .toBuffer();

// Alt kısmı karart ki wordmark her zaman okunsun.
const scrim = Buffer.from(
  `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
     <defs>
       <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
         <stop offset="35%" stop-color="#140C08" stop-opacity="0"/>
         <stop offset="100%" stop-color="#140C08" stop-opacity="0.88"/>
       </linearGradient>
     </defs>
     <rect width="${W}" height="${H}" fill="url(#g)"/>
     <text x="60" y="${H - 96}" fill="#F28C1F"
           font-family="Georgia, serif" font-size="26" letter-spacing="6">CAFE &amp; RESTAURANT</text>
     <text x="60" y="${H - 44}" fill="#FFFFFF"
           font-family="Georgia, serif" font-size="62" font-weight="bold">Kır Kahvesi</text>
     <text x="${W - 60}" y="${H - 44}" fill="#FFFFFF" fill-opacity="0.82" text-anchor="end"
           font-family="Georgia, serif" font-size="26">Büyük Atatürk Parkı · Mimaroba</text>
   </svg>`,
);

const info = await sharp(photo)
  .composite([{ input: scrim, top: 0, left: 0 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(`${root}public/og.jpg`);

console.log(`  og.jpg → ${info.width}×${info.height}  (${Math.round(info.size / 1024)} KB)`);
