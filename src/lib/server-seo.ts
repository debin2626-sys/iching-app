/**
 * Server-only SEO helpers — depend on next/headers.
 * Separated from seo.ts to avoid client-bundle import of next/headers.
 *
 * .com (海外): 完整功能站
 * .cn  (国内): 简中学习站, 不含付费/登录/占卜功能
 */

import { headers } from 'next/headers';
import { SITE_URL, CN_SITE_URL, isMigratedPath } from './seo';

/**
 * Determine which site we're on based on the x-site-host header
 * injected by middleware.ts — falls back to 'com' for .com and local dev.
 */
export function getSiteHost(): 'com' | 'cn' {
  try {
    const headersList = headers();
    const siteHost = headersList.get('x-site-host');
    return siteHost === 'cn' ? 'cn' : 'com';
  } catch {
    return 'com';
  }
}

/**
 * Get the canonical URL for the current site.
 */
export function getCanonicalUrl(locale: string, path: string = ''): string {
  const siteHost = getSiteHost();
  const baseUrl = siteHost === 'cn' ? CN_SITE_URL : SITE_URL;
  const localePrefix = siteHost === 'cn' ? '' : `/${locale}`;
  return `${baseUrl}${localePrefix}${path}`;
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
