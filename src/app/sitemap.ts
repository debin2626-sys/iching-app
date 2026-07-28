import type { MetadataRoute } from 'next';
import { HEXAGRAM_DATA } from '@/data/hexagrams';
import { routing } from '@/i18n/routing';
import { getAllDailyLessonSlugs } from '@/lib/daily-lesson-data';

export const revalidate = 3600;

const SITE_URL = 'https://51yijing.com';
const CN_SITE_URL = 'https://51yijing.cn';

/**
 * Build the full 4-entry hreflang cluster for hexagram pages.
 */
function hexagramAlternates(rest: string) {
  return {
    languages: {
      'zh-Hans': `${CN_SITE_URL}/hexagrams${rest}`,
      'zh-TW': `${SITE_URL}/zh-TW/hexagrams${rest}`,
      'en': `${SITE_URL}/en/hexagrams${rest}`,
      'x-default': `${SITE_URL}/en/hexagrams${rest}`,
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = routing.locales;
  const entries: MetadataRoute.Sitemap = [];
  const now = new Date().toISOString().slice(0, 10);

  // Static pages — all routes under src/app/[locale]/
  const staticPages = [
    { path: '', changeFrequency: 'daily' as const, priority: 1.0 },
    { path: '/divine', changeFrequency: 'weekly' as const, priority: 0.9 },
    { path: '/divination', changeFrequency: 'weekly' as const, priority: 0.8 },
    { path: '/scenarios', changeFrequency: 'weekly' as const, priority: 0.8 },
    { path: '/guide', changeFrequency: 'weekly' as const, priority: 0.8 },
    { path: '/guide/what-is-iching', changeFrequency: 'monthly' as const, priority: 0.7 },
    { path: '/guide/how-to-divine', changeFrequency: 'monthly' as const, priority: 0.7 },
    { path: '/guide/changing-lines', changeFrequency: 'monthly' as const, priority: 0.7 },
    { path: '/features', changeFrequency: 'monthly' as const, priority: 0.6 },
    { path: '/daily', changeFrequency: 'daily' as const, priority: 0.8 },
    { path: '/daily/archive', changeFrequency: 'daily' as const, priority: 0.7 },
    { path: '/history', changeFrequency: 'weekly' as const, priority: 0.5 },
    { path: '/about', changeFrequency: 'monthly' as const, priority: 0.4 },
    { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.3 },
    { path: '/privacy', changeFrequency: 'monthly' as const, priority: 0.2 },
    { path: '/terms', changeFrequency: 'monthly' as const, priority: 0.2 },
  ];

  // Helper: build hreflang alternates for a given path
  const buildAlternates = (availableLocales: readonly string[], path: string) => {
    const languages: Record<string, string> = {};
    for (const loc of availableLocales) {
      if (loc === 'zh') continue; // zh 已迁移到 .cn，不在 .com 提供
      languages[loc] = `${SITE_URL}/${loc}${path}`;
    }
    languages['x-default'] = `${SITE_URL}/en${path}`; // .com 默认走 en
    return { languages };
  };

  // Static pages × locales
  for (const page of staticPages) {
    for (const locale of locales) {
      if (locale === 'zh') continue; // 迁移到 .cn
      entries.push({
        url: `${SITE_URL}/${locale}${page.path}`,
        lastModified: now,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: buildAlternates(locales, page.path),
      });
    }
  }

  // Hexagram list pages (en + zh-TW only — zh migrated to .cn)
  // zh-TW
  entries.push({
    url: `${SITE_URL}/zh-TW/hexagrams`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
    ...hexagramAlternates(''),
  });
  // en
  entries.push({
    url: `${SITE_URL}/en/hexagrams`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
    ...hexagramAlternates(''),
  });

  // 64 hexagram detail pages × locales (EXCLUDING zh — migrated to .cn)
  for (const hex of HEXAGRAM_DATA) {
    for (const locale of locales) {
      if (locale === 'zh') continue; // migrated to 51yijing.cn
      entries.push({
        url: `${SITE_URL}/${locale}/hexagrams/${hex.number}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
        ...hexagramAlternates(`/${hex.number}`),
      });
    }
  }

  // DailyLesson detail pages - read from seed JSON, no database dependency
  const DAILY_LASTMOD = '2026-04-24';

  const dailyAlternates = (school: string, slug: string) => ({
    languages: {
      'zh-Hans': `${CN_SITE_URL}/daily/${school}/${slug}`,
      'zh-TW': `${SITE_URL}/zh-TW/daily/${school}/${slug}`,
      'x-default': `${CN_SITE_URL}/daily/${school}/${slug}`,
    },
  });

  for (const school of ['yijing', 'daoist'] as const) {
    const slugs = await getAllDailyLessonSlugs(school);
    for (const slug of slugs) {
      entries.push({
        url: `${SITE_URL}/zh-TW/daily/${school}/${slug}`,
        lastModified: DAILY_LASTMOD,
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: dailyAlternates(school, slug),
      });
    }
  }

  return entries;
}
