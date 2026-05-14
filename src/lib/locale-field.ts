/**
 * src/lib/locale-field.ts
 *
 * Helper for locale-aware field selection on hexagram data.
 * Encapsulates the *Zh / *En / *ZhTW field naming convention.
 * Do NOT use inline ternary expressions for locale field selection —
 * use this helper consistently everywhere.
 */

/** Supported locales for hexagram data */
export type HexagramLocale = 'zh' | 'zh-TW' | 'en';

/** All possible base field names that have locale variants */
export type HexagramFieldName =
  | 'name'
  | 'traditionalName'
  | 'judgment'
  | 'image'
  | 'interpretation'
  | 'overview'
  | 'judgmentDetail'
  | 'imageDetail'
  | 'modernApplication'
  | 'historicalStory'
  | 'text'
  | 'detail';

/** Assert that a given locale is valid */
export function parseHexagramLocale(raw: string, fallback: HexagramLocale = 'zh'): HexagramLocale {
  if (raw === 'zh-TW') return 'zh-TW';
  if (raw === 'en') return 'en';
  if (raw === 'zh') return 'zh';
  return fallback;
}

/**
 * Select a locale-specific field from a data object.
 *
 * @param data   The data object (e.g. a hexagram record)
 * @param base   The base field name without locale suffix (e.g. 'judgment')
 * @param locale Target locale
 * @returns      The field value, with fallback chain for zh-TW only
 *
 * Convention:
 *   - zh:     data.judgmentZh
 *   - en:     data.judgmentEn
 *   - zh-TW:  data.judgmentZhTW ?? data.judgmentZh (fallback for safety)
 */
export function pickField<T = string>(
  data: Record<string, unknown> | { [key: string]: unknown },
  base: HexagramFieldName,
  locale: HexagramLocale,
): T | undefined {
  if (locale === 'zh-TW') {
    const twKey = `${base}ZhTW` as string;
    const zhKey = `${base}Zh` as string;
    return (data[twKey] ?? data[zhKey]) as T | undefined;
  }
  if (locale === 'en') {
    const enKey = `${base}En` as string;
    return data[enKey] as T | undefined;
  }
  // zh
  const zhKey = `${base}Zh` as string;
  return data[zhKey] as T | undefined;
}

/**
 * Select the locale-appropriate text for a line object.
 * Lines use the same *Zh / *En / *ZhTW convention as top-level fields.
 */
export function pickLineField<T = string>(
  line: Record<string, unknown>,
  base: HexagramFieldName,
  locale: HexagramLocale,
): T | undefined {
  return pickField(line, base, locale);
}

/**
 * Get the hexagram name for the given locale.
 * Convenience wrapper for nameZh/nameEn/nameZhTW with traditionalName fallback.
 */
export function pickHexagramName(
  data: Record<string, unknown>,
  locale: HexagramLocale,
): string {
  const name = pickField<string>(data, 'name', locale);
  if (name) return name;
  // Ultimate fallback: traditionalName / nameZh
  const trad = data['traditionalName'] as string | undefined;
  const nameZh = data['nameZh'] as string | undefined;
  return trad || nameZh || 'Unknown';
}
