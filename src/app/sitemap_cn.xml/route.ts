/**
 * Route handler for sitemap_cn.xml
 * Returns XML sitemap for 51yijing.cn (learning site only — no divination/pricing/auth paths)
 * Accessed at: https://51yijing.cn/sitemap_cn.xml
 */

import { NextResponse } from 'next/server';
import { HEXAGRAM_DATA } from '@/data/hexagrams';
import { prisma } from '@/lib/prisma';

export const revalidate = 3600;

const CN_SITE_URL = 'https://51yijing.cn';

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export async function GET() {
  const now = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [];

  // Homepage
  urls.push({ loc: CN_SITE_URL, lastmod: now, changefreq: 'daily', priority: '1.0' });

  // Static learning pages
  const staticPages = [
    { path: '/hexagrams', changefreq: 'weekly', priority: '0.9' },
    { path: '/yijing', changefreq: 'weekly', priority: '0.8' },
    { path: '/daoist', changefreq: 'weekly', priority: '0.8' },
    { path: '/guide', changefreq: 'weekly', priority: '0.8' },
    { path: '/guide/what-is-iching', changefreq: 'monthly', priority: '0.7' },
    { path: '/guide/how-to-divine', changefreq: 'monthly', priority: '0.7' },
    { path: '/guide/changing-lines', changefreq: 'monthly', priority: '0.7' },
    { path: '/about', changefreq: 'monthly', priority: '0.4' },
    { path: '/contact', changefreq: 'monthly', priority: '0.3' },
    { path: '/privacy', changefreq: 'monthly', priority: '0.2' },
    { path: '/terms', changefreq: 'monthly', priority: '0.2' },
  ];

  for (const page of staticPages) {
    urls.push({
      loc: `${CN_SITE_URL}${page.path}`,
      lastmod: now,
      changefreq: page.changefreq,
      priority: page.priority,
    });
  }

  // 64 hexagram detail pages (no locale prefix — .cn is zh-only)
  for (const hex of HEXAGRAM_DATA) {
    urls.push({
      loc: `${CN_SITE_URL}/hexagrams/${hex.number}`,
      lastmod: now,
      changefreq: 'monthly',
      priority: '0.9',
    });
  }

  // DailyLesson detail pages
  try {
    const lessons = await prisma.dailyLesson.findMany({
      select: { school: true, slug: true, updatedAt: true },
      orderBy: [{ school: 'asc' }, { slug: 'asc' }],
    });

    const seenSlugs = new Set<string>();
    for (const l of lessons) {
      const key = `${l.school}/${l.slug}`;
      if (!seenSlugs.has(key)) {
        seenSlugs.add(key);
        urls.push({
          loc: `${CN_SITE_URL}/daily/${key}`,
          lastmod: l.updatedAt.toISOString().slice(0, 10),
          changefreq: 'monthly',
          priority: '0.7',
        });
      }
    }
  } catch {
    console.warn('[sitemap_cn] Database unavailable, skipping dailyLesson entries');
  }

  // Build XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
