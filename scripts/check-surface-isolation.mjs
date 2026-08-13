#!/usr/bin/env node
/* ============================================================
   YÜZEY İZOLASYON KONTROLÜ
   ------------------------------------------------------------
   Brief kuralı: "Sınıf isimlerini iki temada paylaştırma —
   bir yüzeyde yapılan değişiklik diğerini bozmasın."

   İki yüzeyin token isim uzayları ayrık (`menu-*` / `site-*`).
   Bu script, menü dosyalarında `site-*`, site dosyalarında
   `menu-*` kullanımı olup olmadığını arar. Bulursa build durur.

   Ucuz sigorta: sızıntı derleme hatası vermez, sessizce yanlış
   renk basar — o yüzden mekanik kontrol gerekiyor.
   ============================================================ */

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** Hangi yolların hangi yüzeye ait olduğu. */
const SURFACES = [
  {
    name: 'menu',
    forbidden: 'site',
    paths: ['src/components/menu', 'src/pages/menu.astro', 'src/layouts/MenuLayout.astro', 'src/scripts/menu.ts'],
  },
  {
    name: 'site',
    forbidden: 'menu',
    paths: [
      'src/components/site',
      'src/pages/index.astro',
      'src/pages/404.astro',
      'src/layouts/SiteLayout.astro',
      'src/scripts/reveal.ts',
    ],
  },
];

/** Tailwind utility önekleri + ham CSS değişkeni. */
const UTILITY_PREFIXES = [
  'bg', 'text', 'border', 'fill', 'stroke', 'ring', 'outline', 'shadow',
  'rounded', 'font', 'ease', 'divide', 'accent', 'caret', 'placeholder',
  'from', 'via', 'to', 'decoration',
];

function patternFor(surface) {
  return new RegExp(
    String.raw`(?:\b(?:${UTILITY_PREFIXES.join('|')})-${surface}-[a-z0-9-]+)` +
      String.raw`|(?:--(?:color|font|radius|shadow|ease)-${surface}-[a-z0-9-]+)`,
    'g',
  );
}

function walk(target, out = []) {
  if (!existsSync(target)) return out;
  if (statSync(target).isFile()) {
    out.push(target);
    return out;
  }
  for (const entry of readdirSync(target)) {
    walk(join(target, entry), out);
  }
  return out;
}

let violations = 0;

for (const surface of SURFACES) {
  const pattern = patternFor(surface.forbidden);

  for (const relPath of surface.paths) {
    for (const file of walk(join(root, relPath))) {
      if (!/\.(astro|ts|tsx|css|js|mjs)$/.test(file)) continue;

      const lines = readFileSync(file, 'utf8').split(/\r?\n/);

      lines.forEach((line, i) => {
        pattern.lastIndex = 0;
        const found = line.match(pattern);
        if (!found) return;

        violations += 1;
        console.error(
          `\n  ✖ ${relative(root, file)}:${i + 1}\n` +
            `    "${surface.name}" yüzeyinde "${surface.forbidden}" tokenı: ${[...new Set(found)].join(', ')}\n` +
            `    → ${surface.name}-* karşılığını kullanın.`,
        );
      });
    }
  }
}

if (violations > 0) {
  console.error(
    `\n════════════════════════════════════════════════════════\n` +
      ` YÜZEY İZOLASYONU BOZULDU — ${violations} sızıntı\n` +
      `════════════════════════════════════════════════════════\n`,
  );
  process.exit(1);
}

console.log('✓ Yüzey izolasyonu temiz — menu-* ve site-* tokenları karışmamış.');
