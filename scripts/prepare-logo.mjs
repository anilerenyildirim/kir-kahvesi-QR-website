#!/usr/bin/env node
/* ============================================================
   LOGO HAZIRLAMA — tek seferlik ön işlem
   ------------------------------------------------------------
   Kaynak: src/assets/logo-original.webp (447×447)
     · Ortada beyaz bant içinde el-çizimi wordmark
     · Alt ve üstte düz SİYAH letterbox barlar
     · Efektif wordmark çözünürlüğü ~430×150 → küçük boyutta
       (≤200px) kullanılabilir, BÜYÜTÜLEMEZ.

   Yaptığı: yalnız uniform siyah barları kırpar (sharp .trim()).
   Beyaz zemin KORUNUR — arka plan silme DENENMEZ.

   Kullanım:
     · Site yüzeyi (krem zemin): mix-blend-mode: multiply ile
       beyaz kaybolur, kahverengi mürekkep kalır. Saf CSS, yıkıcı değil.
     · Menü yüzeyi (koyu zemin): multiply çalışmaz →
       // TEYİT: Şeffaf zeminli logo (SVG/PNG) işletmeden istenecek.
       O gelene kadar metin wordmark kullanılıyor.

   Orijinal dosyaya DOKUNULMAZ.
   ============================================================ */

import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SRC = `${root}src/assets/logo-original.webp`;
const OUT = `${root}src/assets/logo-wordmark.webp`;

const before = await sharp(SRC).metadata();

const info = await sharp(SRC)
  // Sol-üst köşe rengini (siyah) referans alır, o renkteki kenarları kırpar.
  .trim({ background: '#000000', threshold: 12 })
  .webp({ quality: 92, effort: 6 })
  .toFile(OUT);

console.log(`  kaynak : ${before.width}×${before.height}`);
console.log(`  çıktı  : ${info.width}×${info.height}  (${info.size} B)  → src/assets/logo-wordmark.webp`);

if (info.height >= before.height) {
  console.warn('  ⚠ Kırpma beklenen etkiyi yapmadı — threshold değerini kontrol edin.');
}
