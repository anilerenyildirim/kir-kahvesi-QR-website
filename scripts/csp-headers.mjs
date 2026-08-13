/* ============================================================
   CLOUDFLARE PAGES BAŞLIKLARI — build sonunda üretilir
   ------------------------------------------------------------
   `dist/_headers` elle yazılmaz: CSP `script-src` içindeki
   sha256 hash'leri, üretilen HTML'deki satır içi <script>
   bloklarından (JSON-LD) hesaplanır. Böylece şema değişince
   hash'ler otomatik güncellenir, elle senkron tutma derdi yok.
   ============================================================ */

import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';

/** TEYİT: Kategori başlık fotoğrafları R2'den gelecek.
 *  R2 public host'u belli olunca buraya eklenecek, yoksa CSP görselleri bloklar.
 *  Örnek: 'https://cdn.onlinemenu-qr.com' */
const EXTRA_IMG_HOSTS = [];

async function collectHtml(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await collectHtml(full, out);
    else if (extname(entry.name) === '.html') out.push(full);
  }
  return out;
}

function sha256(source) {
  return `'sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}'`;
}

export default function cspHeaders() {
  return {
    name: 'kir-kahvesi:csp-headers',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = dir.pathname.replace(/^\/([A-Za-z]:)/, '$1');
        const files = await collectHtml(root);

        // Satır içi <script> bloklarının hash'leri (JSON-LD dahil).
        const hashes = new Set();
        for (const file of files) {
          const html = await readFile(file, 'utf8');
          for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
            const body = m[1];
            // src="..." olan harici script'lerin gövdesi boştur; onlar 'self' ile karşılanır.
            if (body.trim().length > 0) hashes.add(sha256(body));
          }
        }

        const csp = [
          "default-src 'self'",
          "base-uri 'none'",
          "form-action 'none'",
          "frame-ancestors 'none'",
          "object-src 'none'",
          `img-src 'self' data:${EXTRA_IMG_HOSTS.length ? ' ' + EXTRA_IMG_HOSTS.join(' ') : ''}`,
          "font-src 'self'",
          // style-src: Astro küçük stil sayfalarını satır içi gömüyor ve
          // astro:assets bazı öğelere style="" yazıyor. Hash'lemek yerine
          // 'unsafe-inline' kabul ediliyor — script enjeksiyonuna kıyasla
          // stil enjeksiyonu çok daha düşük riskli, script-src sıkı kalıyor.
          "style-src 'self' 'unsafe-inline'",
          `script-src 'self' ${[...hashes].sort().join(' ')}`.trim(),
          "connect-src 'self'",
          'upgrade-insecure-requests',
        ].join('; ');

        const body = `# OTOMATİK ÜRETİLİR — elle düzenlemeyin.
# Kaynak: scripts/csp-headers.mjs (astro:build:done)
# CSP script-src hash'leri dist HTML'indeki satır içi JSON-LD'den hesaplanır.

/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=(), usb=()
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  Content-Security-Policy: ${csp}

# İçerik bazlı adlandırılmış varlıklar — değişirse dosya adı da değişir.
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/og.jpg
  Cache-Control: public, max-age=31536000, immutable

# HTML her seferinde doğrulansın — panel fiyat güncelleyince anında yansımalı.
/
  Cache-Control: public, max-age=0, must-revalidate

/*.html
  Cache-Control: public, max-age=0, must-revalidate
`;

        await writeFile(join(root, '_headers'), body, 'utf8');
        logger.info(`_headers yazıldı — ${hashes.size} satır içi script hash'lendi`);
      },
    },
  };
}
