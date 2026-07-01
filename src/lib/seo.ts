/**
 * SEO constants and helpers — dual-site (.com / .cn)
 *
 * .com (海外): 完整功能站
 * .cn  (国内): 简中学习站, 不含付费/登录/占卜功能
 */

export const SITE_NAME = '51yijing.com';
export const SITE_URL = 'https://51yijing.com';
export const CN_SITE_URL = 'https://51yijing.cn';
export const SITE_TITLE_ZH = '易经在线占卜 | AI智能解读';
export const SITE_TITLE_EN = 'Free I Ching Online Divination — AI-Powered Readings';
export const SITE_TITLE_ZH_TW = '易經線上占卜 | AI智慧解讀';
export const SITE_DESC_ZH = '在线易经占卜，AI智能解读卦象。三币古法摇卦，结合八字命理，给出专业解读建议。';
export const SITE_DESC_EN = 'Online I Ching divination with AI-powered interpretation. Traditional three-coin method combined with BaZi analysis for professional readings.';
export const SITE_DESC_ZH_TW = '線上易經占卜，AI智慧解讀卦象。三幣古法搖卦，結合八字命理，給出專業解讀建議。';

/** .cn learning site title/description */
export const CN_SITE_TITLE_ZH = '易经学习 | 六十四卦详解 — 51yijing.cn';
export const CN_SITE_DESC_ZH = '易经六十四卦在线学习平台。卦辞、爻辞、白话翻译、心理学映射，系统学习易经智慧。';

/**
 * Generate base URL for a given locale (for .com backward compat).
 */
export function getBaseUrl(locale: string): string {
  try {
    const { headers } = require('next/headers');
    const headersList = headers();
    const hostStr = headersList.get('host')?.toLowerCase() ?? '';
    if (hostStr === '51yijing.cn' || hostStr === 'www.51yijing.cn') return CN_SITE_URL;
  } catch {}
  return `${SITE_URL}/${locale}`;
}

/**
 * Generate locale prefix string.
 */
export function getLocalePrefix(locale: string): string {
  return `/${locale}`;
}

/**
 * Check if a path belongs to a migrated subtree (zh-Hans → .cn).
 * Currently only hexagrams paths are migrated.
 */
export function isMigratedPath(path: string): boolean {
  return path.startsWith('/hexagrams');
}

/**
 * Localized text helper.
 */
export function getLocalizedText(locale: string, zh: string, en: string, zhTW?: string): string {
  if (locale === 'zh-TW') return zhTW || zh;
  if (locale === 'en') return en;
  return zh;
}

/**
 * Generate hreflang alternate URLs for migrated paths (hexagrams).
 * This is a pure function — no headers dependency, safe for both Server and Client Components.
 */
export function getHexagramAlternateLanguages(path: string = '') {
  return {
    'zh-Hans': `${CN_SITE_URL}${path}`,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}/en${path}`,
  };
}

/**
 * Generate standard hreflang alternate URLs (non-migrated paths).
 * Pure function — no headers dependency.
 * For .com: zh, zh-TW, en, x-default.
 * For .cn: empty (no hreflang until 6/3 merge).
 */
export function getAlternateLanguages(path: string = '') {
  // Migrated paths use the full cluster
  if (isMigratedPath(path)) {
    return getHexagramAlternateLanguages(path);
  }
  // .com behavior (default — .cn will be handled separately)
  return {
    'zh': `${SITE_URL}/zh${path}`,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}${path}`,
  };
}
