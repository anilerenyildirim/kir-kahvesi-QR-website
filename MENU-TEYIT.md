# MENÜ TEYİT LİSTESİ

Teslimden önce işletmeye sorulacaklar. Kaynak: basılı el yazısı menü fotoğrafları
(`menu (1..3).jpeg`). Hiçbir fiyat veya içerik **uydurulmadı** — okunamayan her şey
`null` bırakıldı.

Durum: **7 ana başlık · 30 kategori · 187 ürün** — 92 ürünün fiyatı girildi, **95 ürün fiyat bekliyor**.

---

## 1. ✅ ÇÖZÜLDÜ — işletme teyidi alındı

| Konu | Sonuç |
|---|---|
| Tavuk / Et / Combo Fajita | **640 / 880 / 880** — girildi |
| Kıymalı-Kaşarlı Gözleme | **360** (340 değil) — düzeltildi |
| Paçanga Böreği 360 · Sosis Sepeti 360 · Dana Sucuk Izgara 480 | Fotoğraf doğru, değişmedi |
| Çıtır Tavuk | **8 Parça, 180 gr** — doğrulandı |
| Kahvaltı açıklamasındaki 3. peynir | **"topi peyniri"** — düzeltildi |
| Aynı fiyatlı kategorilerde tekrar eden satırlar | Sorun değil — 9 bitki çayı ayrı satır olarak duruyor |

> Fiyatların tamamı demoda birlikte tekrar gözden geçirilecek.

---

## 4. Fiyatı HİÇ yazılmamış kategoriler — işletmeden fiyat alınacak

Basılı menünün 1. sayfasında bu kategorilerin fiyat kutuları **boş bırakılmış**.
Tümü `price: null` girildi → menüde fiyat satırı hiç render edilmiyor.

| # | Kategori | Ürün |
|---|---|---|
| 1 | Salatalar | 5 |
| 2 | Wraplar | 5 |
| 3 | Tatlılar-Pastalar | 12 |
| 4 | Çaylar | 3 |
| 5 | Aktardan Bitki Çayları | 9 |
| 6 | Kahveler | 19 |
| 7 | Soğuk Kahveler | 6 |
| 8 | Meşrubatlar | 10 |
| 9 | Smoothie | 3 |
| 10 | Meyve Suları | 8 |
| 11 | Frozen | 4 |
| 12 | Kokteyl | 2 |
| 13 | Milkshake | 5 |
| 14 | Frappe | 4 |
| | **Toplam** | **95 ürün** |

### Bu kategorilerle ilgili yapısal sorular

- **Aktardan Bitki Çayları:** 9 çeşit ayrı satır olarak duruyor (işletme onayı: aynı fiyatlı
  kategorilerde satır tekrarı sorun değil). Fiyat gelince 9'una da aynı değer yazılabilir.
- **Ice Tea** (şeftali / mango / limon) ve **Meyveli Soda** (limon / vişne-elma / çilek-karpuz / nar):
  şu an **tek ürün + açıklamada çeşitler** olarak girildi. Aromalar **ayrı fiyatlıysa** her biri
  ayrı ürün olmalı — söyleyin, bölerim.
- **Çay:** "Demleme Bardak Çay" ve "Demleme Fincan Çay" ayrı fiyat mı?

---

## 5. Açıklama metinleri okunamadı

Basılı menüde **Salatalar** ve **Wraplar** ürünlerinin altında içerik açıklamaları var,
ancak fotoğraf çözünürlüğü yetmediği için güvenilir şekilde okunamadı → `description: null`.

- Salatalar: Akdeniz, Sezar, Hellim Peynirli, Ton Balıklı, Çoban
- Wraplar: Tavuk, Köfte, Et, Combo, Çıtır Dürüm

> Bu 10 açıklama için ya **yakın çekim bir fotoğraf** ya da metinlerin kendisi gerekiyor.
> Menü bunlarsız da sorunsuz çalışıyor; açıklama satırı hiç basılmıyor.

---

## 5b. Yapısal değişiklik notu (şema v2)

Menü 7 ana başlık altında gruplandı. Bu sırada **iki kategori id'si değişti**:

| Eski | Yeni | Sebep |
|---|---|---|
| `kahvalti` | `kahvalti-tabaklari` | Aynı adlı grup id'siyle çakışıyordu |
| `sicak-icecekler` | `caylar` | Aynı adlı grup id'siyle çakışıyordu |

> id'ler normalde **asla değişmez** (panel bunlarla eşleştirir). Panel henüz kurulmadığı ve
> site yayında olmadığı için değiştirmenin tek doğru anı buydu. Bundan sonra sabit.

---

## 6. İşletme bilgisi teyitleri

| Konu | Durum |
|---|---|
| **Çalışma saatleri (açılış)** | Google'da yalnız "kapanış 02:00" görünüyor. `site.ts` → `hours: null`. JSON-LD'ye `openingHours` **eklenmedi**, sitede saat bloğu basılmıyor. |
| **Sosyal medya profil URL'leri** | Kullanıcı adı `kirkahvesimimaroba` basılı menüde doğrulandı (Facebook, Instagram, X ikonları). Profil linkleri kuruldu ama **tıklanarak doğrulanmadı**. |
| **Şeffaf zeminli logo** | Eldeki logo beyaz zeminli. Koyu menü yüzeyinde kullanılamıyor → şimdilik metin wordmark. İşletmeden **SVG/PNG (şeffaf)** istenecek. |
| **E-posta** | Yok. Uydurulmadı, `site.ts` → `email: null`. |
| **Google puanı** | "4.0 ★ · 485 yorum" sitede gösteriliyor. Zamanla değişir — `site.ts` → `google.showRating: false` ile tek satırda kapatılabilir. |

---

## 7. Basılı menüden doğrulananlar ✓

Bunlar fotoğraftan **net okundu**, teyit gerekmiyor:

- Kahvaltı 400 / 500 · Omletler · Menemenler · Sahanda Yumurtalar (tümü brief ile uyumlu)
- Kahvaltı Şarküteri 12 kalem — **Mıhlama 350 doğrulandı** *(brief'te şüpheliydi)*
- Tost 260/260/280/320/320 · Gözlemeler · Burgerler 520/560/560
- Pizzalar · Makarnalar · Izgaralar 480/420/420/620/820 · Tava Yemekleri
- Dondurmalar 280 · Çerez-Meyve 280/200/280/280/400
- Kategori notları (dondurma külahta servis yok, serpme min. 2 kişi, tost tabağı garnitürü,
  burger eti kendi imalatı, etler yerli besi süt danası) — hepsi basılı menüden birebir

---

## Yayına çıkmadan önce

- [x] Fajita fiyatları alındı (640 / 880 / 880)
- [x] Çelişkili fiyatlar teyit edildi
- [ ] Bölüm 4'teki 95 ürünün fiyatları girildi
- [ ] Kategori başlık fotoğrafları geldi → R2'ye yüklendi, `category.image` dolduruldu
- [ ] R2 host'u `scripts/csp-headers.mjs` → `EXTRA_IMG_HOSTS` içine eklendi
- [ ] `public/robots.txt` → `Disallow: /` silindi **ve** `site.ts` → `noindex: false`
