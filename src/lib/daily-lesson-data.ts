/**
 * Server-side daily-lesson data loader.
 * Reads from scripts/data/*-lessons.json at build time — no DB dependency.
 *
 * Source of truth: scripts/data/{school}-lessons.json (simplified Chinese).
 *   - zh:     served as-is
 *   - zh-TW:  converted on the fly via opencc (localizeZh)
 *   - en:     no translated corpus yet -> returns null (pages 404)
 *
 * NOTE: this module intentionally does NOT swallow read/parse errors.
 * A missing or corrupt data file must fail the build loudly rather than
 * silently degrading every daily page to runtime SSR.
 */
import fs from 'fs';
import path from 'path';
import type { School } from "@/lib/daily-lesson";
import { localizeZh } from '@/lib/opencc';
import { getHexagramFullData } from '@/lib/hexagram-data';

const TRADITIONAL_TEXT_FIELDS = [
  'title', 'subtitle', 'classicText', 'wisdom', 'action', 'caution', 'meditation'
] as const;

/** Publication date of the seeded lesson corpus (used for JSON-LD datePublished). */
const DATA_CREATED_AT = new Date('2026-04-24T00:00:00Z');

export interface DailyLessonHexagram {
  number: number;
  nameZh: string;
  nature: string | null;
}

export interface DailyLessonRecord {
  school: School;
  dayIndex: number;
  slug: string;
  title: string;
  subtitle: string;
  classicText: string;
  wisdom: string;
  action: string;
  caution: string | null;
  meditation: string | null;
  sourceRef: string | null;
  hexagramId: number | null;
  locale: string;
  createdAt: Date;
  hexagram: DailyLessonHexagram | null;
}

interface RawLesson {
  school?: string;
  dayIndex: number;
  slug: string;
  title: string;
  subtitle?: string;
  classicText: string;
  wisdom: string;
  action: string;
  caution?: string;
  meditation?: string;
  sourceRef?: string;
  hexagramId?: number;
}

/** Per-school cache for the lifetime of the process. */
const _cache: Partial<Record<School, RawLesson[]>> = {};

function getDataDir(): string {
  return path.join(process.cwd(), 'scripts/data');
}

function loadRaw(school: School): RawLesson[] {
  const cached = _cache[school];
  if (cached) return cached;

  const file = path.join(getDataDir(), `${school}-lessons.json`);
  const parsed = JSON.parse(fs.readFileSync(file, 'utf-8')) as RawLesson[];

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error(`[daily-lesson-data] empty or invalid lesson file: ${file}`);
  }

  const sorted = [...parsed].sort((a, b) => a.dayIndex - b.dayIndex);
  _cache[school] = sorted;
  return sorted;
}

/** Only locales that actually have content. 'en' has no corpus yet. */
function isSupportedLocale(locale: string): locale is 'zh' | 'zh-TW' {
  return locale === 'zh' || locale === 'zh-TW';
}

function maybeTraditionalize<T>(lesson: T, needTraditional: boolean): T {
  if (!needTraditional || !lesson || typeof lesson !== 'object') return lesson;
  const result: Record<string, unknown> = { ...(lesson as Record<string, unknown>) };
  for (const field of TRADITIONAL_TEXT_FIELDS) {
    const v = result[field];
    if (typeof v === 'string') {
      result[field] = localizeZh(v, 'zh-TW');
    }
  }
  return result as T;
}

function resolveHexagram(
  hexagramId: number | undefined,
  locale: string,
): DailyLessonHexagram | null {
  if (!hexagramId) return null;

  const hexLocale: 'zh' | 'zh-TW' = locale === 'zh-TW' ? 'zh-TW' : 'zh';
  const h = getHexagramFullData(hexagramId, hexLocale);
  if (!h) return null;

  const nameZhTW = typeof h.nameZhTW === 'string' ? h.nameZhTW : null;
  const nature = typeof h.nature === 'string' ? h.nature : null;

  return {
    number: h.number,
    nameZh: hexLocale === 'zh-TW' ? (nameZhTW ?? h.nameZh) : h.nameZh,
    nature,
  };
}

function toRecord(raw: RawLesson, school: School, locale: string): DailyLessonRecord {
  return {
    school,
    dayIndex: raw.dayIndex,
    slug: raw.slug,
    title: raw.title,
    subtitle: raw.subtitle ?? '',
    classicText: raw.classicText,
    wisdom: raw.wisdom,
    action: raw.action,
    caution: raw.caution ?? null,
    meditation: raw.meditation ?? null,
    sourceRef: raw.sourceRef ?? null,
    hexagramId: raw.hexagramId ?? null,
    locale,
    createdAt: DATA_CREATED_AT,
    hexagram: resolveHexagram(raw.hexagramId, locale),
  };
}

/**
 * 根据 school + slug 获取日课内容 + 前后导航 slug
 */
export async function getDailyLessonBySlug(school: School, slug: string, locale = "zh") {
  if (!isSupportedLocale(locale)) return null;

  const all = loadRaw(school);
  const raw = all.find((l) => l.slug === slug);
  if (!raw) return null;

  const needTraditional = locale === 'zh-TW';
  const prev = all.find((l) => l.dayIndex === raw.dayIndex - 1) ?? null;
  const next = all.find((l) => l.dayIndex === raw.dayIndex + 1) ?? null;

  return {
    lesson: maybeTraditionalize(toRecord(raw, school, locale), needTraditional),
    prevSlug: prev?.slug ?? null,
    nextSlug: next?.slug ?? null,
    totalLessons: all.length,
  };
}

/**
 * 获取所有已发布的 slug（用于 generateStaticParams）
 */
export async function getAllDailyLessonSlugs(school: School) {
  return loadRaw(school).map((l) => l.slug);
}

/**
 * 根据 school + dayIndex 获取日课（用于 /daily 主页当天内容）
 */
export async function getDailyLessonByDayIndex(school: School, dayIndex: number, locale = "zh") {
  if (!isSupportedLocale(locale)) return null;

  const raw = loadRaw(school).find((l) => l.dayIndex === dayIndex);
  if (!raw) return null;

  return maybeTraditionalize(toRecord(raw, school, locale), locale === 'zh-TW');
}

/**
 * 获取归档列表（分页）
 */
export async function getDailyLessonArchive(school: School, locale = 'zh', page = 1, pageSize = 20) {
  if (!isSupportedLocale(locale)) {
    return { lessons: [], total: 0, totalPages: 0 };
  }

  const needTraditional = locale === 'zh-TW';
  const all = [...loadRaw(school)].sort((a, b) => b.dayIndex - a.dayIndex);
  const total = all.length;
  const skip = (page - 1) * pageSize;

  const lessons = all.slice(skip, skip + pageSize).map((l) =>
    maybeTraditionalize(
      {
        slug: l.slug,
        title: l.title,
        subtitle: l.subtitle ?? '',
        dayIndex: l.dayIndex,
      },
      needTraditional,
    ),
  );

  return { lessons, total, totalPages: Math.ceil(total / pageSize) };
}
