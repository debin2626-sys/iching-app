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
 * Remove common Markdown syntax from text.
 * Strips: * _ ` ~ [] () # > markers, extra whitespace.
 * Preserves the text content between markers.
 */
export function stripMarkdown(text: string): string {
  return text
    // Remove bold/italic markers
    .replace(/[*_~`]{1,3}/g, '')
    // Remove markdown links: [text](url) → text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Remove heading markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove blockquote markers
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Collapse multiple whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Truncate text to approximately `maxLen` characters, breaking at a word boundary.
 */
export function truncateToWords(text: string, maxLen: number = 155): string {
  if (text.length <= maxLen) return text;
  const truncated = text.slice(0, maxLen);
  // Try to break at last space
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxLen * 0.7) {
    return truncated.slice(0, lastSpace) + '…';
  }
  return truncated + '…';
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
 * Generate hreflang alternate URLs — unified for all paths.
 * Pure function — no headers dependency.
 *
 * Simplified Chinese (zh-Hans) always points to 51yijing.cn.
 * Traditional Chinese (zh-TW), English (en), and x-default point to 51yijing.com.
 */
export function getAlternateLanguages(path: string = '') {
  return {
    'zh-Hans': `${CN_SITE_URL}${path}`,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}/en${path}`,
  };
}
