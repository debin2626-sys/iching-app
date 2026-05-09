import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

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

export default function middleware(request: NextRequest) {
  // Skip i18n redirect for API routes and SEO files — they don't need locale prefixes
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith('/api/') || pathname === '/sitemap.xml' || pathname === '/robots.txt') {
    const response = NextResponse.next();
    for (const [key, value] of Object.entries(securityHeaders)) {
      response.headers.set(key, value);
    }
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
    for (const [key, value] of Object.entries(securityHeaders)) {
      permanentRedirect.headers.set(key, value);
    }
    return permanentRedirect;
  }

  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }

  return response;
}

export const config = {
  matcher: '/((?!_next/static|_next/image|fonts/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
};
