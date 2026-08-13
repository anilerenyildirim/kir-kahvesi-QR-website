/**
 * Türkçe diacritic-insensitive normalize.
 *
 * Sıra KRİTİK:
 *  1. `toLocaleLowerCase('tr')` — I→ı, İ→i. Locale'siz yapılırsa
 *     "İ".toLowerCase() = "i" + birleştirici nokta olur ve sonraki
 *     adımlar bozulur.
 *  2. NFD — ş→s+̧, ğ→g+̆, ü→u+̈, ö→o+̈, ç→c+̧ ayrışır.
 *  3. Birleştirici işaretler atılır.
 *  4. `ı` elle eşlenir — ı'nın NFD ayrışması YOKTUR, adım 2-3 onu atlar.
 *
 * "Çıtır" → "citir" · "Sütlü" → "sutlu" · "Söğüş" → "sogus"
 */
export function normalizeTr(input: string): string {
  return input
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i');
}
