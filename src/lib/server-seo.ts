/**
 * Server-only SEO utilities — uses next/headers for site detection.
 * Split from lib/seo.ts to avoid client bundle import issues.
 */
import { headers } from 'next/headers';
import { CN_SITE_URL, SITE_URL } from './seo';

/**
 * Determine which site we're on based on the x-site-host header
 * injected by middleware.ts — falls back to 'com' for .com and local dev.
 */
export async function getSiteHost(): Promise<'com' | 'cn'> {
  try {
    const headersList = await headers();
    const siteHost = headersList.get('x-site-host');
    return siteHost === 'cn' ? 'cn' : 'com';
  } catch {
    return 'com';
  }
}

/**
 * Get the canonical URL for the current site.
 * - .cn pages canonical → https://51yijing.cn/PATH
 * - .com pages canonical → https://51yijing.com/PATH (unchanged)
 */
export async function getCanonicalUrl(locale: string, path: string = ''): Promise<string> {
  const siteHost = await getSiteHost();
  const baseUrl = siteHost === 'cn' ? CN_SITE_URL : SITE_URL;
  const localePrefix = siteHost === 'cn' ? '' : `/${locale}`;
  return `${baseUrl}${localePrefix}${path}`;
}

/**
 * Generate hreflang alternate URLs (server-only, site-aware).
 * - .cn site: currently does NOT output hreflang (will be added at 6/3 merge)
 * - .com site: returns zh, zh-TW, en alternatives (unchanged)
 */
export async function getAlternateLanguages(path: string = '') {
  const siteHost = await getSiteHost();

  // .cn: no hreflang until 6/3 merge
  if (siteHost === 'cn') {
    return {};
  }

  // .com: existing behavior
  return {
    'zh': `${SITE_URL}/zh${path}`,
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}${path}`,
  };
}
