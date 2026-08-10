/**
 * SEO constants and helpers — dual-site (.com / .cn)
 *
 * .com (海外): 完整功能站
 * .cn  (国内): 简中学习站, 不含付费/登录/占卜功能
 *
 * ── Canonical 核心规则 ─────────────────────────────────────────────
 * canonical 含义是「某内容的唯一规范地址」。
 * 同一个内容，不管从 .com 还是 .cn 访问，必须输出【同一个字符串】。
 * 判定只依赖两个输入：locale + 路径是否在 .cn 白名单内。
 * 不读 Host，不看渲染模式，不受访问域名影响。
 *
 * 规则表：
 *   路径在 .cn 白名单 + locale=zh → https://51yijing.cn{path}  (无 /zh 前缀)
 *   路径不在白名单   + locale=zh → https://51yijing.com/zh{path}
 *   locale=zh-TW（全部路径）      → https://51yijing.com/zh-TW{path}
 *   locale=en（全部路径）         → https://51yijing.com/en{path}
 *
 * 前缀由【域名】决定，不由 locale 决定：
 *   .cn 上简体在根路径，无 /zh
 *   .com 上简体带 /zh 前缀
 * ──────────────────────────────────────────────────────────────────
 */

export const SITE_NAME = '51yijing.com';
export const SITE_URL = 'https://51yijing.com';
export const CN_SITE_URL = 'https://51yijing.cn';
export const SITE_TITLE_ZH = '易经在线占卜 | AI智能解读';
export const SITE_TITLE_EN = 'Free I Ching Online Divination — AI-Powered Readings';
export const SITE_TITLE_ZH_TW = '易經線上占卜 | AI智慧解讀';
export const SITE_DESC_ZH = '在线免费易经占卜 — AI智能解读，传统三枚铜钱起卦，每日经典智慧。开启你的古老智慧之旅。';
export const SITE_DESC_EN = 'Free I Ching divination online — AI-powered readings, traditional three-coin method, and daily classical wisdom. Start your journey today.';
export const SITE_DESC_ZH_TW = '線上免費易經占卜 — AI智慧解讀，傳統三枚銅錢起卦，每日經典智慧。開啟你的古老智慧之旅。';

/** .cn learning site title/description */
export const CN_SITE_TITLE_ZH = '易经学习 | 六十四卦详解 — 51yijing.cn';
export const CN_SITE_DESC_ZH = '易经六十四卦在线学习平台。卦辞、爻辞、白话翻译、心理学映射，系统学习易经智慧。';

/**
 * 简中规范域为 .cn 的路径前缀白名单。
 * 以 sitemap_cn.xml 实际输出的路径为唯一依据 —— 仅这些路径在 .cn 上真实存在。
 * 注意：/yijing、/daoist 在 .cn 上并不存在（页面未建），故不在此列。
 */
const CN_WHITELIST_PREFIXES = [
  '/hexagrams',
  '/daily',
  '/guide',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
];

/**
 * 判定某路径的简体规范域是否为 .cn。
 * 语义：该内容在简体中文下是否以 51yijing.cn 为规范地址。
 * 白名单正侧 → .cn；白名单负侧（.com 专有功能页）→ .com/zh。
 * path 为不带 locale 前缀的路径（如 /guide、/daily/yijing/xx）。
 * 空串或 / 视为首页（正侧）。
 */
export function isCanonicalOnCn(path: string): boolean {
  if (!path || path === '/') return true; // 首页在 .cn 存在
  const p = path.startsWith('/') ? path : `/${path}`;
  return CN_WHITELIST_PREFIXES.some((prefix) => p === prefix || p.startsWith(`${prefix}/`));
}

/**
 * Generate the full canonical URL for a given locale + path.
 * 依据【核心规则】：canonical 只由 locale + 是否在 .cn 白名单 决定。
 *
 * 返回【完整 URL】，调用方不再拼接 path。path 必填 —— 缺省漏传会静默退回
 * .com，正是历史 bug 的形态，故强制必填。首页传 '/' 或 ''。
 */
export function getBaseUrl(locale: string, path: string): string {
  const p = !path || path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  if (locale === 'zh' && isCanonicalOnCn(p || '/')) {
    return `${CN_SITE_URL}${p}`; // .cn 简体在根路径，无 /zh
  }
  return `${SITE_URL}/${locale}${p}`;
}

/**
 * Generate locale prefix string.
 */
export function getLocalePrefix(locale: string): string {
  return `/${locale}`;
}

/**
 * @deprecated 语义已被 isCanonicalOnCn() 取代。保留以避免外部误用历史引用，勿再新增调用。
 * 判断路径是否属于已迁移到 .cn 的子树（简体规范域为 .cn）。
 */
export function isMigratedPath(path: string): boolean {
  return isCanonicalOnCn(path);
}

/**
 * Remove common Markdown syntax from text.
 * Strips: * _ ` ~ [] () # > markers, extra whitespace.
 * Preserves the text content between markers.
 */
export function stripMarkdown(text: string): string {
  return text
    // Remove bold/italic markers
    .replace(/[*_~]{1,3}/g, '')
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
 * Simplified Chinese (zh-Hans) 指向所在内容的规范域：
 *   白名单正侧 → 51yijing.cn（该内容简体规范域是 .cn）
 *   白名单负侧 → 51yijing.com/zh（该内容在 .cn 上不存在，规范化到 .com/zh）
 * Traditional Chinese (zh-TW), English (en), and x-default point to 51yijing.com.
 */
export function getAlternateLanguages(
  path: string = '',
  options?: { includeEn?: boolean },
) {
  // Daily-lesson pages have no English corpus, so they opt out of the `en`
  // alternate. Advertising them made Google crawl URLs that return 404.
  const includeEn = options?.includeEn !== false;
  const zhHans = isCanonicalOnCn(path)
    ? `${CN_SITE_URL}${path}`
    : `${SITE_URL}/zh${path}`;
  return {
    'zh-Hans': zhHans,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    ...(includeEn ? { en: `${SITE_URL}/en${path}` } : {}),
    'x-default': includeEn ? `${SITE_URL}/en${path}` : `${CN_SITE_URL}${path}`,
  };
}
