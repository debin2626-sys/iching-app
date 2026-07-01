/**
 * SEO constants and helpers — dual-site (.com / .cn)
 *
 * .com (海外): 完整功能站
 * .cn  (国内): 简中学习站, 不含付费/登录/占卜功能
 */

import { headers } from 'next/headers';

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
 * Determine which site we're on based on the x-site-host header
 * injected by middleware.ts — falls back to 'com' for .com and local dev.
 */
export function getSiteHost(): 'com' | 'cn' {
  // Next.js headers() is async — but this runs at build time for SSG too.
  // At build time or when headers() isn't available, default to 'com'.
  try {
    const headersList = headers();
    // headers() returns a ReadonlyHeaders — we can get the value synchronously
    const siteHost = headersList.get('x-site-host');
    return siteHost === 'cn' ? 'cn' : 'com';
  } catch {
    // Fallback: build time or server component without request context
    return 'com';
  }
}

/**
 * Get the canonical URL for the current site.
 * - .cn pages canonical → https://51yijing.cn/PATH
 * - .com pages canonical → https://51yijing.com/PATH (unchanged)
 */
export function getCanonicalUrl(locale: string, path: string = ''): string {
  const siteHost = getSiteHost();
  const baseUrl = siteHost === 'cn' ? CN_SITE_URL : SITE_URL;
  const localePrefix = siteHost === 'cn' ? '' : `/${locale}`;
  return `${baseUrl}${localePrefix}${path}`;
}

/**
 * Generate base URL for a given locale (for .com backward compat).
 */
export function getBaseUrl(locale: string): string {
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
 * Generate hreflang alternate URLs.
 *
 * For migrated paths (hexagrams), returns the full 4-entry cluster:
 *   zh-Hans → .cn, zh-TW → .com/zh-TW, en → .com/en, x-default → .com/en
 *
 * For non-migrated paths on .com, returns the standard 4-entry cluster:
 *   zh → .com/zh, zh-TW → .com/zh-TW, en → .com/en, x-default → .com
 *
 * For non-migrated paths on .cn, returns empty (no hreflang until 6/3 merge).
 */
export function getAlternateLanguages(path: string = '') {
  const siteHost = getSiteHost();

  // ── Migrated subtree (hexagrams): full 4-entry cluster ──────
  if (isMigratedPath(path)) {
    return {
      'zh-Hans': `${CN_SITE_URL}${path}`,
      'zh-TW': `${SITE_URL}/zh-TW${path}`,
      'en': `${SITE_URL}/en${path}`,
      'x-default': `${SITE_URL}/en${path}`,
    };
  }

  // ── Non-migrated paths on .cn: no hreflang until 6/3 merge ──
  if (siteHost === 'cn') {
    return {};
  }

  // ── .com: existing behavior for non-migrated paths ───────────
  return {
    'zh': `${SITE_URL}/zh${path}`,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}${path}`,
  };
}

/**
 * Localized text helper.
 */
export function getLocalizedText(locale: string, zh: string, en: string, zhTW?: string): string {
  if (locale === 'zh-TW') return zhTW || zh;
  if (locale === 'en') return en;
  return zh;
}
