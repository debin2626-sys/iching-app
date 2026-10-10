import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { SITE_URL as COM_SITE_ORIGIN } from './lib/seo';

const intlMiddleware = createMiddleware(routing);

const securityHeaders: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.deepseek.com https://api.openai.com https://www.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.analytics.google.com https://cloudflareinsights.com https://challenges.cloudflare.com https://www.google.com; frame-src 'self' https://challenges.cloudflare.com; worker-src blob:;",
};

function applySecurityHeaders(response: NextResponse): void {
  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }
}

export default function middleware(request: NextRequest) {
  const host = request.headers.get('host')?.toLowerCase() ?? '';
  const isCn =
    host === '51yijing.cn' ||
    host === 'www.51yijing.cn';

  // ── .cn site: host-based routing ──────────────────────────────
  if (isCn) {
    const pathname = request.nextUrl.pathname;

    // 1a) /result 入口 → 临时 307 跳转到 .com 结果页
    //     路径边界匹配：/result、/result/xxx、/zh/result、/zh-TW/result、/en/result
    //     不匹配 /resultxxx、/result-abc
    //     必须放在第 3 步（locale 强制 301）之前，否则 /zh-TW、/en 会先被塌成 /result
    //     保持原语言，不一律改成 zh
    const resultMatch = pathname.match(/^\/(?:(zh-TW|en|zh)\/)?result(?:\/|$)/);
    if (resultMatch) {
      const localePrefix = resultMatch[1] ? `/${resultMatch[1]}` : '/zh';
      const rest = pathname.replace(/^\/(zh-TW|en|zh)(?=\/)/, '');
      const target = new URL(`${localePrefix}${rest}${request.nextUrl.search}`, COM_SITE_ORIGIN);
      const response = NextResponse.redirect(target, 307);
      response.headers.set('Cache-Control', 'no-store');
      return response;
    }

    // 1b) 其余功能路由 → 404（本次不扩大范围）
    const blockedPaths = ['/divine', '/auth', '/account', '/pricing'];
    if (blockedPaths.some((p) => pathname.startsWith(p))) {
      return new NextResponse(
        '<!doctype html><meta charset="utf-8"><title>404</title>',
        {
          status: 404,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // 2) Skip API and non-locale static routes
    if (
      pathname.startsWith('/api/') ||
      pathname === '/sitemap_cn.xml' ||
      pathname === '/robots.txt' ||
      pathname.match(/^\/([a-f0-9]{32}|BingSiteAuth\.xml)\.txt$/) ||
      pathname.match(/^\/[a-f0-9]{32}\.txt$/)
    ) {
      // Allow these through without locale prefix
      const response = NextResponse.next();
      response.headers.set('x-render-mode', 'study');
      response.headers.set('x-site-host', 'cn');
      applySecurityHeaders(response);
      return response;
    }

    // 3) Force locale=zh — redirect /zh-TW and /en to /
    if (
      pathname.startsWith('/zh-TW') ||
      pathname.startsWith('/en')
    ) {
      // Redirect to the same path under / (default zh locale)
      const relativePath = pathname.replace(/^\/(zh-TW|en)/, '') || '/';
      return NextResponse.redirect(new URL(relativePath, request.url), 301);
    }

    // 4) Rewrite paths under /zh locale prefix for proper routing
    // Paths already starting with /zh pass through; all others get /zh prefix via rewrite
    if (pathname.startsWith('/zh')) {
      // Already has locale prefix — pass through with headers
      const response = NextResponse.next();
      response.headers.set('x-render-mode', 'study');
      response.headers.set('x-site-host', 'cn');
      applySecurityHeaders(response);
      return response;
    }
    // Rewrite bare paths (like /, /hexagrams) to /zh variant
    const rewrittenPath = pathname === '/' ? '/zh' : `/zh${pathname}`;
    const rewriteUrl = new URL(rewrittenPath + request.nextUrl.search, request.url);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-site-host', 'cn');
    const rewritten = NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } });
    rewritten.headers.set('x-render-mode', 'study');
    rewritten.headers.set('x-site-host', 'cn');
    applySecurityHeaders(rewritten);
    return rewritten;
  }

  // ── .com site ─────────────────────────────────────────────────
  const pathname = request.nextUrl.pathname;
  if (
    pathname.startsWith('/api/') ||
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt'
  ) {
    const response = NextResponse.next();
    applySecurityHeaders(response);
    return response;
  }

  // ── Migrated: zh hexagrams → 51yijing.cn ─────────────────────
  // Match /zh/hexagrams, /zh/hexagrams/1, /zh/hexagrams/qian, etc.
  const zhHexagramsMatch = pathname.match(/^\/zh\/hexagrams(\/.*)?$/);
  if (zhHexagramsMatch) {
    const rest = zhHexagramsMatch[1] || '';
    const qs = request.nextUrl.search;
    const target = new URL(`https://51yijing.cn/hexagrams${rest}${qs}`);
    const response = NextResponse.redirect(target, 301);
    // Copy security headers to redirect too
    applySecurityHeaders(response);
    return response;
  }

  const response = intlMiddleware(request);

  // next-intl uses 307 for locale redirects, but Google needs 308 (permanent) for indexing
  const location = response.headers.get('location');
  if (response.status === 307 && location) {
    const permanentRedirect = NextResponse.redirect(location, 308);
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'location') {
        permanentRedirect.headers.set(key, value);
      }
    });
    applySecurityHeaders(permanentRedirect);
    return permanentRedirect;
  }

  applySecurityHeaders(response);
  return response;
}

export const config = {
  matcher:
    '/((?!_next/static|_next/image|fonts/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
};
