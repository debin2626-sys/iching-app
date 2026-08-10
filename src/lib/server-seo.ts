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
  } catch (e) {
    // headers() 在非请求上下文调用时会抛错，记录便于排查
    console.warn('[server-seo] headers() 不可用，canonical 回退到 .com:', (e as Error)?.message);
  }
  return `${SITE_URL}${pathname}`;
}
