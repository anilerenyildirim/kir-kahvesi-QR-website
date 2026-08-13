/* ============================================================
   İŞLETME YAPILANDIRMASI — TEK KAYNAK
   ------------------------------------------------------------
   Panel bu dosyaya DOKUNMAZ. Panel yalnız `src/data/menu.json`
   dosyasını overwrite eder.

   KURAL: `null` = teyit bekliyor.
   null alan JSON-LD'den TAMAMEN çıkarılır ve UI'da blok basılmaz.
   Asla uydurulmaz, asla placeholder yazılmaz.
   ============================================================ */

export const site = {
  name: 'Kır Kahvesi Cafe & Restaurant',
  shortName: 'Kır Kahvesi',
  url: 'https://kirkahvesi.onlinemenu-qr.com',
  locale: 'tr-TR',

  /** Doğrulanmış adres — Google kaydından. */
  address: {
    street: 'Mimaroba Mah. Beylikova Sk. 3/E, Büyük Atatürk Parkı',
    district: 'Büyükçekmece',
    city: 'İstanbul',
    postalCode: '34535',
    country: 'TR',
    /** Tek satır gösterim. */
    full: 'Mimaroba Mah. Beylikova Sk. 3/E, Büyük Atatürk Parkı, 34535 Büyükçekmece / İstanbul',
  },

  /** Doğrulanmış telefonlar. */
  phone: {
    main: '0212 864 26 66',
    mainE164: '+902128642666',
    /** Rezervasyon: 0533 740 63 78 / 0212 864 26 66 */
    reservation: '0533 740 63 78',
    reservationE164: '+905337406378',
  },

  // TEYİT: E-posta adresi YOK. İşletmeden alınana kadar boş kalacak, uydurulmayacak.
  email: null,

  // TEYİT: Kullanıcı adı "kirkahvesimimaroba" biliniyor, profil URL'leri
  // tıklanarak doğrulanmadı. Yayına çıkmadan önce üçü de açılıp kontrol edilecek.
  social: {
    instagram: 'https://instagram.com/kirkahvesimimaroba',
    facebook: 'https://facebook.com/kirkahvesimimaroba',
    x: 'https://x.com/kirkahvesimimaroba',
  },

  // TEYİT: Çalışma saatleri. Google'da yalnız "kapanış 02:00" görünüyor,
  // AÇILIŞ saati bilinmiyor. null kaldığı sürece:
  //   · JSON-LD'ye `openingHours` EKLENMEZ
  //   · sitede saat bloğu render EDİLMEZ
  // Placeholder yazılmayacak.
  hours: null,

  /** Google işletme kaydı. */
  google: {
    // TEYİT: Puan ve yorum sayısı zamanla değişir; statik HTML'de bayatlar.
    // Onaylanan karar: tam haliyle gösterilecek. Güncellemek için tek yer burası.
    // Gösterimi kapatmak için: showRating = false
    rating: 4.0,
    reviewCount: 485,
    showRating: true,
    priceRange: '₺₺', // Google: ₺200–600
  },

  /** SEO metinleri. */
  seo: {
    siteTitle: 'Kır Kahvesi Cafe & Restaurant | Mimaroba Atatürk Parkı',
    siteDescription:
      'Büyük Atatürk Parkı içinde, ahşap terasta serpme kahvaltı, ızgara ve taze kahve. Mimaroba, Büyükçekmece.',
    menuTitle: 'Menü | Kır Kahvesi',
    menuDescription:
      'Kır Kahvesi Cafe & Restaurant menüsü — kahvaltı, ızgara, pizza, makarna, tatlı ve içecekler.',
    /** Google Maps: place ID uydurulmadı, adres metninden arama URL'i kuruldu. */
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(
        'Kır Kahvesi Cafe & Restaurant, Mimaroba Mah. Beylikova Sk. 3/E, Büyükçekmece, İstanbul',
      ),
  },

  /** Site yüzeyi içerikleri (menü yüzeyi bunları kullanmaz). */
  hero: {
    eyebrow: 'Büyük Atatürk Parkı · Mimaroba',
    title: 'Parkın içinde, ahşap terasta',
    subtitle: 'Serpme kahvaltıdan gün batımına; ızgara, tatlı ve taze kahve.',
    primaryCta: { label: 'Menüyü Aç', href: '/menu' },
    secondaryCta: { label: 'Rezervasyon', href: 'tel:+905337406378' },
  },

  /** Basılı menüdeki mesaj — birebir. */
  groups: {
    title: 'Grup Toplantıları',
    message: 'Kahvaltılı ve Yemekli Grup Toplantılarınızda Hizmetinizdeyiz',
  },

  /** Lansmana kadar arama motorlarına kapalı. */
  // KALDIRILACAK: Fiyatlar teyit edilip yayına çıkınca `noindex` false yapılacak
  // ve public/robots.txt içindeki `Disallow: /` satırı silinecek. İkisi birlikte.
  noindex: true,
} as const;

export type Site = typeof site;
