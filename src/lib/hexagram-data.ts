/**
 * Server-side hexagram data loader.
 * Reads from prisma/seed JSON files at build time — no DB dependency.
 * Used by SSG pages (hexagram detail) and sitemap.
 *
 * Locale support:
 *   - zh:     loads hexagrams-*.json, serves *Zh fields
 *   - en:     loads hexagrams-*.json, serves *En fields (same file as zh)
 *   - zh-TW:  loads hexagrams-*-zh-TW.json, serves *ZhTW fields
 *   - default: zh (backward-compatible)
 */
import fs from 'fs';
import path from 'path';

export interface HexagramLine {
  position: number;
  textZh: string;
  textEn: string;
  interpretationZh: string;
  interpretationEn: string;
  detailZh?: string;
  detailEn?: string;
  // zh-TW fields (present only when loaded from zh-TW files)
  textZhTW?: string;
  interpretationZhTW?: string;
  detailZhTW?: string;
  [key: string]: unknown;
}

export interface HexagramFullData {
  number: number;
  nameZh: string;
  nameEn: string;
  symbol: string;
  upperTrigram: string;
  lowerTrigram: string;
  judgmentZh: string;
  judgmentEn: string;
  imageZh: string;
  imageEn: string;
  interpretationZh: string;
  interpretationEn: string;
  lines: HexagramLine[];
  overviewZh?: string;
  overviewEn?: string;
  judgmentDetailZh?: string;
  judgmentDetailEn?: string;
  imageDetailZh?: string;
  imageDetailEn?: string;
  modernApplicationZh?: string;
  modernApplicationEn?: string;
  historicalStoryZh?: string;
  historicalStoryEn?: string;
  relatedHexagramsNote?: string;
  references?: string[];
  // zh-TW fields (present only when loaded from zh-TW files)
  nameZhTW?: string;
  traditionalNameTW?: string;
  judgmentZhTW?: string;
  imageZhTW?: string;
  interpretationZhTW?: string;
  overviewZhTW?: string;
  judgmentDetailZhTW?: string;
  imageDetailZhTW?: string;
  modernApplicationZhTW?: string;
  historicalStoryZhTW?: string;
  // zh-TW line fields are inside lines[] as textZhTW etc.
  [key: string]: unknown;
}

/** Per-locale cache — different locale loads separate JSON files */
type LocaleKey = 'zh' | 'zh-TW' | 'en';
const _cache: Partial<Record<LocaleKey, HexagramFullData[]>> = {};

/**
 * Resolve which seed filename pattern to use for the given locale.
 */
function getSeedFilePattern(locale: LocaleKey): string {
  if (locale === 'zh-TW') return 'hexagrams-*-zh-TW.json';
  // zh and en both come from the original simplified files
  return 'hexagrams-*.json';
}

/**
 * Resolve seed directory path.
 */
function getSeedDir(): string {
  return path.join(process.cwd(), 'prisma/seed');
}

/**
 * Load all 64 hexagrams from seed JSON files for the given locale.
 * Results are cached per-locale for the lifetime of the process.
 */
export function loadAllHexagrams(locale: LocaleKey = 'zh'): HexagramFullData[] {
  if (_cache[locale]) return _cache[locale]!;

  const seedDir = getSeedDir();
  const pattern = getSeedFilePattern(locale);
  const files = fs.readdirSync(seedDir)
    .filter((f) => f.startsWith('hexagrams-') && f.endsWith('.json'))
    .filter((f) => {
      // For zh-TW, only match -zh-TW.json files
      if (locale === 'zh-TW') return f.includes('-zh-TW');
      // For zh/en, exclude -zh-TW files
      return !f.includes('-zh-TW');
    })
    .sort();

  const all: HexagramFullData[] = [];
  for (const file of files) {
    const data: HexagramFullData[] = JSON.parse(
      fs.readFileSync(path.join(seedDir, file), 'utf-8')
    );
    all.push(...data);
  }

  // Sort by number
  all.sort((a, b) => a.number - b.number);
  _cache[locale] = all;
  return all;
}

/**
 * Get a single hexagram by number (1-64) for the given locale.
 * @param num    Hexagram number (1-64)
 * @param locale 'zh' (default), 'zh-TW', or 'en'
 */
export function getHexagramFullData(num: number, locale: LocaleKey = 'zh'): HexagramFullData | undefined {
  return loadAllHexagrams(locale).find((h) => h.number === num);
}
