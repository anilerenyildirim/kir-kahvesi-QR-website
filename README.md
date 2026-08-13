# Kır Kahvesi Cafe & Restaurant

Tek Astro projesi, iki yüzey:

| Yol | Yüzey | His |
|---|---|---|
| `/` | Web sitesi | Ferah, ahşap, park — krem zemin, sıcak serif |
| `/menu` | QR menü | Siyah + turuncu, yüksek kontrast, condensed başlık |

Hedef: `https://kirkahvesi.onlinemenu-qr.com`

---

## Komutlar

```bash
npm run dev            # geliştirme sunucusu
npm run build          # izolasyon kontrolü + astro check + astro build
npm run preview        # dist önizleme
npm run surface:check  # yalnız yüzey izolasyon kontrolü
npm run logo:prepare   # logo siyah barlarını kırp (tek seferlik)
```

## Cloudflare Pages

| Ayar | Değer |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Node sürümü | 22 (`.nvmrc`) |
| Adapter | yok — `output: 'static'` |

> ⛔ **`package-lock.json` asla silinip yeniden üretilmeyecek.**
> Windows'ta yeniden üretilirse Linux opsiyonel binary'leri (`@rollup/rollup-linux-x64-gnu`,
> `@img/sharp-linux-x64`, `@tailwindcss/oxide-linux-x64-gnu`, `lightningcss-linux-x64-gnu`)
> lock'tan düşer ve Cloudflare build'i `Cannot find module` ile patlar.
> Güncelleme **yerinde**: `npx npm@10.9.2 install --package-lock-only`
> Mevcut lock kontrol edildi — altı Linux binary'si de içinde.

---

## Tek kaynaklar

| Dosya | İçerik | Panel dokunur mu? |
|---|---|---|
| `src/data/site.ts` | İşletme bilgisi, iletişim, sosyal, SEO, hero metinleri | **Hayır** |
| `src/data/menu.json` | Menü verisi | **Evet — komple overwrite** |
| `src/types/menu.ts` | Zod şeması + `getMenu()` / `getVisibleMenu()` | Hayır |

### `null` = teyit bekliyor
`site.ts` içinde `null` olan alan **JSON-LD'den tamamen çıkarılır** ve UI'da blok basılmaz.
Placeholder yazılmaz, veri uydurulmaz. Şu an `null`: `email`, `hours`.

### Menü yapısı (şema v2)
7 **ana başlık**, altında 30 **kategori**, toplam **187 ürün**. Basılı menünün kendi yapısı:

`Kahvaltı` · `Aperatifler` · `Ana Yemekler` · `Salata & Wrap` · `Tatlı & Çerez` · `Sıcak İçecekler` · `Soğuk İçecekler`

`categories` **düz dizi kalır**, grup bağı `groupId` işaretçisiyle kurulur — panel dosyayı komple
overwrite ettiği için kategoriyi başka gruba taşımak tek alan değişikliği demek.
Yapışkan çubuk 30 değil 7 chip gösterir; scroll-spy gruplar üzerinde çalışır.

### Kategori başlık fotoğrafları
`category.image` alanına R2 URL'i yazılınca kategori başlığının altında 16:9 bir görsel çıkar.
`null` ise blok **hiç render edilmez**. Sabit en-boy oranı verildiği için yüklenirken sıçrama olmaz.
Ürün bazlı fotoğraf kullanılmıyor (`item.image` şemada duruyor ama UI'da basılmıyor).

> ⚠ R2 host'u belli olunca `scripts/csp-headers.mjs` → `EXTRA_IMG_HOSTS` dizisine eklenmeli,
> yoksa CSP `img-src` görselleri bloklar.

### Menü verisi kuralları
- `price` → **TL tamsayı**, kuruş değil. `null` ise fiyat satırı **hiç render edilmez** ("—" veya "0" yazılmaz).
- `isActive: false` → hem menüde hem sitede gizlenir.
- `order` → 10'ar artar (araya ekleme için boşluk).
- `id` → **asla değişmez**, panel bununla eşleştirir. Ürün id'leri `{kategori}-{slug}` biçiminde,
  çünkü ürün adları kategoriler arası tekrar ediyor (Sucuklu → Omlet / Menemen / Sahanda).
- Bir üründe ya `price` ya `variants` olur, ikisi birden olamaz.

### Build kapısı
`menu.json` şemaya uymazsa **build fail eder** — panel hatalı JSON push ederse sessizce yayına çıkmaz.
Doğrulanan durumlar: tip hataları, bilinmeyen alan (`strictObject`), tekrar eden id, `price`+`variants` çakışması.

---

## İki yüzey, iki isim uzayı

`@theme` içinde token'lar `menu-*` ve `site-*` olarak **ayrık** tanımlı; ortak semantic isim yok.
Bir yüzeydeki değişiklik diğerine matematiksel olarak ulaşamaz.

```
src/styles/
  tokens-menu.css   @theme static — yalnız menu.css import eder
  tokens-site.css   @theme static — yalnız site.css import eder
  base.css          renksiz ortak reset (iki bundle'a da güvenli)
  menu.css          Tailwind kökü, source(none) + @source ile yalnız menü dosyaları
  site.css          Tailwind kökü, source(none) + @source ile yalnız site dosyaları
```

`npm run surface:check` menü dosyalarında `site-*`, site dosyalarında `menu-*` arar; bulursa build durur.

### Payload izolasyonu (doğrulandı)

Font import'ları **layout seviyesinde**, global değil:

| Sayfa | CSS | İçerik |
|---|---|---|
| `/` | `index.*.css` (9.6 KB) + satır içi 2 KB | Fraunces ✓ · Oswald ✗ |
| `/menu` | `menu.*.css` (10.4 KB) + satır içi 2 KB | Oswald ✓ · Fraunces ✗ |

Inter iki yüzeyde de gövde fontu; sayfa başına satır içi gömülür, aile sızıntısı yok.
Türkçe için `latin` **ve** `latin-ext` subset'lerinin ikisi de gerekli
(`İ Ğ ğ Ş ş` yalnız latin-ext'te, `ı ç ö ü` yalnız latin'de). Kiril/Yunan/Vietnamca
`@font-face` satırları CSS'te kalır ama `unicode-range` sayesinde **sıfır font byte'ı** indirilir.

Doğrulama:
```bash
npm run build
grep -oiE 'fraunces|oswald' dist/_astro/menu.*.css   # → yalnız oswald
grep -oiE 'fraunces|oswald' dist/_astro/index.*.css  # → yalnız fraunces
```

---

## Görseller

| Dosya | Çözünürlük | Kullanım |
|---|---|---|
| `src/assets/tatli.webp` | 1440×1800 | **Hero** (en net görsel, upscale yok) |
| `src/assets/kahvalti.webp` | 640×800 | Öne çıkanlar → kahvaltı kartı |
| `src/assets/yemek.webp` | 1023×768 | Öne çıkanlar → ızgara kartı, OG görseli |
| `src/assets/logo-original.webp` | 447×447 | Kaynak logo (siyah barlı, dokunulmaz) |
| `src/assets/logo-wordmark.webp` | 447×166 | `npm run logo:prepare` çıktısı |

- Logo wordmark'ı **≤200px** genişlikte kullanılır; efektif çözünürlüğü düşük, büyütülemez.
- Site yüzeyinde `mix-blend-mode: multiply` ile beyaz zemin krem zeminde kaybolur.
- **TEYİT:** Şeffaf zeminli logo (SVG/PNG) işletmeden istenecek — koyu menü yüzeyinde
  multiply çalışmıyor, o gelene kadar metin wordmark kullanılıyor.
- Basılı menüdeki stok görünümlü yemek fotoğrafları **kullanılmaz**.

---

## Hareketi azalt (`prefers-reduced-motion: reduce`)

Kör bir `animation: none` **kullanılmaz**. Her animasyonlu bileşenin kasıtlı, statik bir hali vardır.
Temel ilke: **CSS varsayılan durumu görünür haldir** — reveal sınıfını script ekler, yalnız hareket izinliyse.
Böylece hem reduced-motion hem JS-kapalı durum tam opak ve doğru hizalı görünür.

| Bileşen | Hareketli | Reduced-motion |
|---|---|---|
| Hero görseli | 18 sn'lik çok yavaş yakınlaşma | `animation: none` — görsel son kadrajında durur |
| Bölüm reveal'ları | IO ile fade-up | Script hiç devreye girmez, elemanlar son hallerinde ve tam opak |
| Öne çıkan kartlar | Hover'da yükselme + görsel zoom | Yükselme ve zoom yok; yalnız kenarlık rengi değişir |
| Butonlar | Renk geçişi 0.2 sn | Geçiş yok, renk anında |
| Menü chip bar | Aktif gruba smooth kayma | Anında kayma — **işlev korunur** |
| Ray okları | `scrollBy` smooth | `scrollBy` auto — **işlev korunur** |
| Chip renk geçişi | 0.18 sn | Geçiş yok |
| Anchor scroll | `scroll-behavior: smooth` | `auto` (anında sıçrama) |
| Grain overlay | Statik (zaten animasyon yok) | Aynı |

Marquee / parallax / auto-scroll **hiç kullanılmıyor** → donmuş şerit, kesik metin, boş alan riski baştan yok.

---

## Yayına çıkmadan önce

- [ ] `MENU-TEYIT.md` içindeki tüm maddeler işletmeden teyit edildi
- [ ] `public/robots.txt` içindeki `Disallow: /` **silindi**
- [ ] `src/data/site.ts` içindeki `noindex: true` → `false`

> Bu ikisi **birlikte** yapılır. `# KALDIRILACAK:` yorumları ikisini de işaretliyor.
