/**
 * Server-only SEO helpers — depend on next/headers.
 * Separated from seo.ts to avoid client-bundle import of next/headers.
 *
 * .com (海外): 完整功能站
 * .cn  (国内): 简中学习站, 不含付费/登录/占卜功能
 */

import { headers } from 'next/headers';
import { SITE_URL, CN_SITE_URL } from './seo';


/**
 * Get the canonical URL for the current site.
 */
export async function getCanonicalUrl(pathname: string): Promise<string> {
  try {
    const headersList = await headers();
    const host = headersList.get('host')?.toLowerCase() ?? '';
    const isCn = host === '51yijing.cn' || host === 'www.51yijing.cn';
    if (isCn) {
      // .cn 经内部 /zh rewrite 提供；剥掉 /zh，自指到 .cn
      const cnPath = pathname.replace(/^\/zh(?=\/|$)/, '') || '/';
      return `${CN_SITE_URL}${cnPath === '/' ? '' : cnPath}`;
    }
  } catch {}
  return `${SITE_URL}${pathname}`;
}

/**
 * Generate hreflang alternate URLs — unified for all paths.
 *
 * Simplified Chinese (zh-Hans) always points to 51yijing.cn.
 * Traditional Chinese (zh-TW), English (en), and x-default point to 51yijing.com.
 *
 * On .cn site, no hreflang is emitted (separate sitemap until 6/3 merge).
 */
export function getAlternateLanguages(path: string = '') {

  // ── .com: unified 4-entry cluster ──────────────────────────
  return {
    'zh-Hans': `${CN_SITE_URL}${path}`,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}/en${path}`,
  };
}
