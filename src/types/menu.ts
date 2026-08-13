/* ============================================================
   MENÜ VERİ SÖZLEŞMESİ
   ------------------------------------------------------------
   `src/data/menu.json`, panel.onlinemenu-qr.com tarafından
   GitHub API ile KOMPLE OVERWRITE edilir. Bu dosya o sözleşmenin
   tek doğrulayıcısıdır.

   Şema bozuksa `getMenu()` fırlatır → build FAIL eder.
   Panel hatalı JSON push ederse sessizce yayına çıkmaz.
   ============================================================ */

import { z } from 'zod';
import raw from '../data/menu.json';

/** Slug kuralı: ASCII küçük harf + rakam + tire. Fragment, scroll-spy
 *  anahtarı ve panel eşleştirme anahtarı olarak aynı anda kullanılır. */
const Slug = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug yalnız a-z, 0-9 ve tire içerebilir');

export const TagSchema = z.enum(['vejeteryan', 'acili', 'yeni', 'populer']);
export type Tag = z.infer<typeof TagSchema>;

export const VariantSchema = z.strictObject({
  name: z.string().min(1),
  /** TL tamsayı — kuruş DEĞİL. */
  price: z.number().int().nonnegative(),
});

export const ItemSchema = z.strictObject({
  /** Asla değişmez. Panel bununla eşleştirir. */
  id: Slug,
  name: z.string().min(1),
  description: z.string().min(1).nullable(),
  /** TL tamsayı, kuruş DEĞİL. null → UI'da fiyat satırı HİÇ render edilmez. */
  price: z.number().int().nonnegative().nullable(),
  isActive: z.boolean(),
  /** 10'ar artar — araya ekleme için boşluk. */
  order: z.number().int(),
  tags: z.array(TagSchema),
  /** R2 URL veya null. */
  image: z.url().nullable(),
  variants: z.array(VariantSchema),
});

/** Ana başlık — basılı menüdeki büyük turuncu bant (APERATİFLER, ANA YEMEKLER…). */
export const GroupSchema = z.strictObject({
  id: Slug,
  name: z.string().min(1),
  order: z.number().int(),
});

export const CategorySchema = z.strictObject({
  id: Slug,
  /** Ait olduğu ana başlık. `groups` içinde bulunmak ZORUNDA. */
  groupId: Slug,
  name: z.string().min(1),
  order: z.number().int(),
  isActive: z.boolean(),
  /** Kategori altı uyarı metni (ör. "minimum 2 kişilik hazırlanır"). */
  note: z.string().min(1).nullable(),
  image: z.url().nullable(),
  items: z.array(ItemSchema).min(1),
});

export const MenuSchema = z
  .strictObject({
    /** v2: `groups` katmanı eklendi, kategoriler `groupId` taşıyor. */
    version: z.literal(2),
    updatedAt: z.iso.datetime(),
    currency: z.literal('TRY'),
    groups: z.array(GroupSchema).min(1),
    categories: z.array(CategorySchema).min(1),
  })
  .superRefine((menu, ctx) => {
    // ---- grup id'leri benzersiz olmalı ----
    const groupIds = new Set<string>();
    menu.groups.forEach((group, gi) => {
      if (groupIds.has(group.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['groups', gi, 'id'],
          message: `Grup id'si tekrar ediyor: "${group.id}"`,
        });
      }
      groupIds.add(group.id);
    });

    // ---- id'ler GLOBAL benzersiz olmalı ----
    // Ürün adları kategoriler arası tekrar ediyor (Sucuklu → Omlet /
    // Menemen / Sahanda). Bu yüzden ürün id'leri `{kategori}-{slug}`
    // biçiminde. Çakışma panelin yanlış ürünü güncellemesine yol açar.
    const seenCategory = new Set<string>();
    const seenItem = new Set<string>();

    menu.categories.forEach((category, ci) => {
      if (seenCategory.has(category.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['categories', ci, 'id'],
          message: `Kategori id'si tekrar ediyor: "${category.id}"`,
        });
      }
      seenCategory.add(category.id);

      // Yetim kategori: hiçbir ana başlığa bağlı değil → menüde hiç
      // görünmezdi. Sessizce kaybolmasın, build kesilsin.
      if (!groupIds.has(category.groupId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['categories', ci, 'groupId'],
          message: `"${category.id}" bilinmeyen bir gruba bağlı: "${category.groupId}"`,
        });
      }

      category.items.forEach((item, ii) => {
        if (seenItem.has(item.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['categories', ci, 'items', ii, 'id'],
            message: `Ürün id'si tekrar ediyor: "${item.id}" — id'ler menü genelinde benzersiz olmalı`,
          });
        }
        seenItem.add(item.id);

        // Varyantlı üründe taban fiyat da varsa hangisinin geçerli
        // olduğu belirsiz kalır; UI iki farklı fiyat gösterir.
        if (item.variants.length > 0 && item.price !== null) {
          ctx.addIssue({
            code: 'custom',
            path: ['categories', ci, 'items', ii],
            message: `"${item.id}": ya \`price\` ya \`variants\` — ikisi birden olamaz`,
          });
        }
      });
    });
  });

export type Menu = z.infer<typeof MenuSchema>;
export type MenuGroup = z.infer<typeof GroupSchema>;
export type MenuCategory = z.infer<typeof CategorySchema>;
export type MenuItem = z.infer<typeof ItemSchema>;
export type MenuVariant = z.infer<typeof VariantSchema>;

/** Ekrana basılacak yapı: ana başlık + altındaki kategoriler. */
export interface VisibleGroup {
  group: MenuGroup;
  categories: MenuCategory[];
}

/* ------------------------------------------------------------
   Build zamanı doğrulama
   ------------------------------------------------------------ */

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `  • ${issue.path.join('.') || '(kök)'} — ${issue.message}`)
    .join('\n');
}

const parsed = MenuSchema.safeParse(raw);

if (!parsed.success) {
  throw new Error(
    '\n\n' +
      '════════════════════════════════════════════════════════\n' +
      ' src/data/menu.json ŞEMAYA UYMUYOR — BUILD DURDURULDU\n' +
      '════════════════════════════════════════════════════════\n' +
      formatIssues(parsed.error) +
      '\n\nPanel hatalı JSON push etmiş olabilir. Düzeltilmeden yayına çıkmaz.\n',
  );
}

const menu: Menu = parsed.data;

/** Doğrulanmış ham menü — JSON-LD üretimi için (pasif ürünler dahil değil). */
export function getMenu(): Menu {
  return menu;
}

/**
 * Ekrana basılacak menü: pasif kategoriler/ürünler elenir, `order` alanına
 * göre sıralanır, ana başlıklar altında gruplanır.
 * Ürünü kalmayan kategori ve kategorisi kalmayan grup hiç basılmaz.
 */
export function getVisibleMenu(): VisibleGroup[] {
  const categories = menu.categories
    .filter((category) => category.isActive)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => item.isActive).sort((a, b) => a.order - b.order),
    }))
    .filter((category) => category.items.length > 0)
    .sort((a, b) => a.order - b.order);

  return menu.groups
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((group) => ({
      group,
      categories: categories.filter((category) => category.groupId === group.id),
    }))
    .filter((entry) => entry.categories.length > 0);
}

/** Arama kutusunun toplam ürün sayacı için. */
export function countVisibleItems(groups: VisibleGroup[]): number {
  return groups.reduce(
    (total, entry) => total + entry.categories.reduce((n, category) => n + category.items.length, 0),
    0,
  );
}

/** `400` → `"400 ₺"`. `null` çağrılmaz — fiyat satırı hiç render edilmez. */
export function formatPrice(price: number): string {
  return `${price.toLocaleString('tr-TR')} ₺`;
}

export const tagLabels: Record<Tag, string> = {
  vejeteryan: 'Vejetaryen',
  acili: 'Acılı',
  yeni: 'Yeni',
  populer: 'Popüler',
};
