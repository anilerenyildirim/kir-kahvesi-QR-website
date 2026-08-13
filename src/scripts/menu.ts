/* ============================================================
   /menu ETKİLEŞİMİ — vanilla TS, harici framework yok
   ------------------------------------------------------------
   · yapışkan çubuk yüksekliğinin ölçümü
   · gruplar üzerinde scroll-spy
   · diacritic-insensitive Türkçe arama
   ============================================================ */

import { normalizeTr } from '../lib/tr';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const bar = document.querySelector<HTMLElement>('[data-menu-bar]');
const rail = document.querySelector<HTMLElement>('[data-rail]');
const railWrap = document.querySelector<HTMLElement>('[data-rail-wrap]');
const railPrev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
const railNext = document.querySelector<HTMLButtonElement>('[data-rail-next]');
const input = document.querySelector<HTMLInputElement>('[data-search-input]');
const clearBtn = document.querySelector<HTMLButtonElement>('[data-search-clear]');
const index = document.querySelector<HTMLElement>('[data-index]');
const status = document.querySelector<HTMLElement>('[data-search-status]');
const empty = document.querySelector<HTMLElement>('[data-empty]');

const groups = [...document.querySelectorAll<HTMLElement>('[data-group]')];
const categories = [...document.querySelectorAll<HTMLElement>('[data-category]')];
const items = [...document.querySelectorAll<HTMLElement>('[data-item]')];
const chips = new Map<string, HTMLAnchorElement>();
for (const chip of document.querySelectorAll<HTMLAnchorElement>('[data-chip]')) {
  chips.set(chip.dataset.chip ?? '', chip);
}

/* ------------------------------------------------------------
   1) Çubuk yüksekliği — ÇALIŞMA ANINDA ölçülür
   scroll-margin-top bundan türüyor (menu.css). Font yüklenince
   yükseklik değişebildiği için fonts.ready ve resize'da tekrar.
   ------------------------------------------------------------ */
function measureBar(): void {
  if (!bar) return;
  const h = Math.round(bar.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--menu-bar-h', `${h}px`);
}

measureBar();
addEventListener('resize', measureBar, { passive: true });
document.fonts?.ready.then(measureBar);

/* ------------------------------------------------------------
   2) Ray okları
   Yalnız ray GERÇEKTEN taştığında ve o yönde kaydırılacak yer
   kaldığında görünürler. Taşma yoksa hiç çıkmazlar.
   ------------------------------------------------------------ */
function updateArrows(): void {
  if (!rail || !railPrev || !railNext) return;

  const max = rail.scrollWidth - rail.clientWidth;
  const overflows = max > 4;
  const x = rail.scrollLeft;

  railPrev.hidden = !overflows || x <= 2;
  railNext.hidden = !overflows || x >= max - 2;
}

function nudgeRail(direction: -1 | 1): void {
  if (!rail) return;
  rail.scrollBy({
    left: direction * rail.clientWidth * 0.7,
    behavior: reduceMotion.matches ? 'auto' : 'smooth',
  });
}

railPrev?.addEventListener('click', () => nudgeRail(-1));
railNext?.addEventListener('click', () => nudgeRail(1));
rail?.addEventListener('scroll', updateArrows, { passive: true });
addEventListener('resize', updateArrows, { passive: true });
document.fonts?.ready.then(updateArrows);
updateArrows();

/* ------------------------------------------------------------
   3) Scroll-spy — gruplar üzerinde
   ------------------------------------------------------------ */
let activeId = '';
/** Chip'e tıklandıktan sonra spy kısa süre bastırılır; aradaki
    gruplardan geçerken bar titremesin. */
let suppressUntil = 0;

function setActive(id: string): void {
  if (!id || id === activeId) return;
  activeId = id;

  for (const [chipId, chip] of chips) {
    chip.setAttribute('aria-current', chipId === id ? 'true' : 'false');
  }

  const chip = chips.get(id);
  if (!chip || !rail) return;

  // ⚠ scrollIntoView() KULLANILMIYOR: tüm kaydırılabilir ataları
  // hedeflediği için devam eden dikey smooth scroll'u iptal ediyor.
  // Bunun yerine yalnız rayın kendi scrollLeft'i sürülüyor.
  const target = chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2;
  const next = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, target));

  // 2px ölü bölge — her kareye bir scroll isteği göndermemek için.
  if (Math.abs(rail.scrollLeft - next) > 2) {
    rail.scrollTo({ left: next, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }
}

const visibleGroups = new Set<HTMLElement>();

const spy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      if (entry.isIntersecting) visibleGroups.add(el);
      else visibleGroups.delete(el);
    }

    if (performance.now() < suppressUntil) return;

    // En üstteki kesişen grup aktif olur.
    let top: HTMLElement | null = null;
    for (const el of visibleGroups) {
      if (!top || el.offsetTop < top.offsetTop) top = el;
    }
    if (top?.dataset.group) setActive(top.dataset.group);
  },
  { rootMargin: '-140px 0px -60% 0px', threshold: 0 },
);

for (const group of groups) spy.observe(group);

for (const chip of chips.values()) {
  chip.addEventListener('click', () => {
    suppressUntil = performance.now() + 600;
    setActive(chip.dataset.chip ?? '');
  });
}

/* ------------------------------------------------------------
   4) Arama — saf DOM filtreleme, re-render yok
   Ürünlerin arama metni build zamanında normalize edildi
   (data-search); burada yalnız sorgu normalize ediliyor.
   ------------------------------------------------------------ */
function applyFilter(raw: string): void {
  const query = normalizeTr(raw.trim());
  const searching = query.length > 0;
  let hits = 0;

  for (const item of items) {
    const match = !searching || (item.dataset.search ?? '').includes(query);
    item.hidden = !match;
    if (match && searching) hits += 1;
  }

  // Ürünü kalmayan kategori, kategorisi kalmayan grup gizlenir.
  for (const category of categories) {
    const has = category.querySelector('[data-item]:not([hidden])') !== null;
    category.hidden = !has;
  }
  for (const group of groups) {
    const has = group.querySelector('[data-category]:not([hidden])') !== null;
    group.hidden = !has;
  }

  if (index) index.hidden = searching;
  // Rayın TAMAMI (oklar dahil) gizlenir — yoksa oklar boşlukta kalırdı.
  if (railWrap) railWrap.hidden = searching;
  if (clearBtn) clearBtn.hidden = !searching;
  if (empty) empty.hidden = !(searching && hits === 0);

  // Ray yeniden görünür olunca genişlikler değişmiş olabilir.
  if (!searching) updateArrows();

  if (status) {
    status.textContent = searching ? (hits === 0 ? 'Sonuç yok' : `${hits} sonuç`) : '';
  }

  // Arama açılıp kapanınca çubuk yüksekliği değişir (ray gizleniyor).
  measureBar();
}

let debounce = 0;
input?.addEventListener('input', () => {
  clearTimeout(debounce);
  debounce = window.setTimeout(() => applyFilter(input.value), 120);
});

clearBtn?.addEventListener('click', () => {
  if (!input) return;
  input.value = '';
  applyFilter('');
  input.focus();
});
