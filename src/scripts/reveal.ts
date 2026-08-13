/* ============================================================
   BÖLÜM BELİRMESİ — site yüzeyi
   ------------------------------------------------------------
   TEMEL İLKE: CSS varsayılan durumu GÖRÜNÜR haldir.
   Gizleme sınıfını (`js-reveal`) bu script ekler ve YALNIZCA
   hareket izinliyse. Sonuç:
     · prefers-reduced-motion: reduce → script hiç devreye girmez,
       elemanlar son hallerinde, tam opak
     · JS kapalı / hata → elemanlar yine tam görünür
   Hiçbir durumda "takılı kalmış görünmez içerik" olamaz.
   ============================================================ */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const targets = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];

if (!reduceMotion.matches && targets.length > 0) {
  for (const el of targets) el.classList.add('js-reveal');

  const io = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
  );

  for (const el of targets) io.observe(el);
}
