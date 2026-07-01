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
const COM_SITE_URL = 'https://51yijing.com';

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/**
 * Generate hreflang xhtml:link elements for a hexagram page.
 */
function hexagramHreflang(rest: string): string {
  return (
    `    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${escapeXml(CN_SITE_URL)}/hexagrams${escapeXml(rest)}"/>` +
    '\n' +
    `    <xhtml:link rel="alternate" hreflang="zh-TW" href="${escapeXml(COM_SITE_URL)}/zh-TW/hexagrams${escapeXml(rest)}"/>` +
    '\n' +
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(COM_SITE_URL)}/en/hexagrams${escapeXml(rest)}"/>` +
    '\n' +
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(COM_SITE_URL)}/en/hexagrams${escapeXml(rest)}"/>`
  );
}

export async function GET() {
  const now = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [];

  // Homepage
  urls.push({ loc: CN_SITE_URL, lastmod: now, changefreq: 'daily', priority: '1.0' });

  // Static learning pages (skip /hexagrams — handled separately below)
  const staticPages = [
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

  // ── 64 hexagram detail pages + list page ─────────────────────
  // Each gets the full hreflang cluster (zh-Hans→.cn, zh-TW→.com/zh-TW, en→.com/en, x-default→.com/en)

  // Hexagram list page
  urls.push({
    loc: `${CN_SITE_URL}/hexagrams`,
    lastmod: now,
    changefreq: 'weekly',
    priority: '0.9',
  });

  // Detail pages by number (also matches slug via .cn server-side)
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

  // Build XML with hreflang for hexagram pages
  const hexagramPaths = new Set<string>();
  hexagramPaths.add('/hexagrams');
  for (const hex of HEXAGRAM_DATA) {
    hexagramPaths.add(`/hexagrams/${hex.number}`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => {
  const path = new URL(u.loc).pathname;
  const hreflang = hexagramPaths.has(path) ? '\n' + hexagramHreflang(path.replace('/hexagrams', '') || '') : '';
  return `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${hreflang}
  </url>`;
}).join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
