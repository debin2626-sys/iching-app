/**
 * scripts/generate-hexagrams-zh-TW.ts
 *
 * Stage 2.5: Generate Traditional Chinese (zh-TW) hexagram data files.
 * Now with full 3-stage pipeline per field:
 *   1. OpenCC s2twp conversion
 *   2. Hexagram name override (content-level, all fields)
 *   3. ICHING_CLASSICAL_OVERRIDE (古文专有词校正)
 */
import * as fs from 'fs';
import * as path from 'path';
import * as OpenCC from 'opencc-js';

// ── OpenCC converter (lazy) ──────────────────────────────────────────────
let _s2twp: ((text: string) => string) | null = null;
function s2twp(text: string): string {
  if (!_s2twp) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    _s2twp = OpenCC.ConverterFactory(OpenCC.Locale.from.cn, (OpenCC.Locale.to as any).twp);
  }
  return _s2twp(text);
}

// ── Override tables ──────────────────────────────────────────────────────

/** Exact Traditional Chinese hexagram names — used verbatim for nameZhTW and
 *  for content-level post-processing sweep. */
const HEXAGRAM_NAMES_TW: Record<number, string> = {
  1: "乾", 2: "坤", 3: "屯", 4: "蒙", 5: "需", 6: "訟", 7: "師", 8: "比",
  9: "小畜", 10: "履", 11: "泰", 12: "否", 13: "同人", 14: "大有", 15: "謙",
  16: "豫", 17: "隨", 18: "蠱", 19: "臨", 20: "觀", 21: "噬嗑", 22: "賁",
  23: "剝", 24: "復", 25: "無妄", 26: "大畜", 27: "頤", 28: "大過",
  29: "坎", 30: "離", 31: "咸", 32: "恆", 33: "遯", 34: "大壯",
  35: "晉", 36: "明夷", 37: "家人", 38: "睽", 39: "蹇", 40: "解",
  41: "損", 42: "益", 43: "夬", 44: "姤", 45: "萃", 46: "升",
  47: "困", 48: "井", 49: "革", 50: "鼎", 51: "震", 52: "艮",
  53: "漸", 54: "歸妹", 55: "豐", 56: "旅", 57: "巽", 58: "兌",
  59: "渙", 60: "節", 61: "中孚", 62: "小過", 63: "既濟", 64: "未濟",
};

const TRADITIONAL_NAMES_TW: Record<number, string> = {
  1: "乾為天", 2: "坤為地", 3: "水雷屯", 4: "山水蒙", 5: "水天需", 6: "天水訟",
  7: "地水師", 8: "水地比", 9: "風天小畜", 10: "天澤履", 11: "地天泰", 12: "天地否",
  13: "天火同人", 14: "火天大有", 15: "地山謙", 16: "雷地豫", 17: "澤雷隨",
  18: "山風蠱", 19: "地澤臨", 20: "風地觀", 21: "火雷噬嗑", 22: "山火賁",
  23: "山地剝", 24: "地雷復", 25: "天雷無妄", 26: "山天大畜", 27: "山雷頤",
  28: "澤風大過", 29: "坎為水", 30: "離為火", 31: "澤山咸", 32: "雷風恆",
  33: "天山遯", 34: "雷天大壯", 35: "火地晉", 36: "地火明夷", 37: "風火家人",
  38: "火澤睽", 39: "水山蹇", 40: "雷水解", 41: "山澤損", 42: "風雷益",
  43: "澤天夬", 44: "天風姤", 45: "澤地萃", 46: "地風升", 47: "澤水困",
  48: "水風井", 49: "澤火革", 50: "火風鼎", 51: "震為雷", 52: "艮為山",
  53: "風山漸", 54: "雷澤歸妹", 55: "雷火豐", 56: "火山旅", 57: "巽為風",
  58: "兌為澤", 59: "風水渙", 60: "水澤節", 61: "風澤中孚", 62: "雷山小過",
  63: "水火既濟", 64: "火水未濟",
};

/**
 * Per-hexagram override: Simplified name → Traditional name.
 * This is used for content-level sweep — after OpenCC conversion, we apply
 * these replacements across ALL text fields of the CURRENT hexagram.
 * This catches cases where the hexagram name appears embedded in content
 * (e.g. "遁卦" in overview text) and OpenCC didn't convert it correctly.
 */
const HEX_NAME_S2T: Record<string, string> = {
  "遁": "遯",    // #33 — OpenCC produces "遁" in some contexts, must be "遯"
  "讼": "訟",    // #6
  "师": "師",    // #7
  "随": "隨",    // #17
  "蛊": "蠱",    // #18 — safety override
  "临": "臨",    // #19
  "观": "觀",    // #20
  "贲": "賁",    // #22
  "剥": "剝",    // #23
  "复": "復",    // #24
  "无妄": "無妄", // #25
  "颐": "頤",    // #27
  "大过": "大過", // #28
  "离": "離",    // #30
  "谦": "謙",    // #15
  "恒": "恆",    // #32
  "大壮": "大壯", // #34
  "晋": "晉",    // #35
  "损": "損",    // #41
  "渐": "漸",    // #53
  "归妹": "歸妹", // #54
  "丰": "豐",    // #55
  "兑": "兌",    // #58
  "涣": "渙",    // #59
  "节": "節",    // #60
  "小过": "小過", // #62
  "既济": "既濟", // #63
  "未济": "未濟", // #64
};

/**
 * I Ching classical term overrides.
 * Applied THIRD in the pipeline (after OpenCC → hex name sweep).
 * These fix known OpenCC mis-conversions specific to classical Chinese / I Ching context.
 */
const ICHING_CLASSICAL_OVERRIDES: Array<[RegExp, string]> = [
  // ── 1. 征/徵 ──
  // OpenCC s2twp converts 征→徵 in all cases.
  // In I Ching, "征" almost always means "to go on an expedition" (出征).
  // "徵" means "to summon / evidence / levy" — very different meaning.
  // We restore specific patterns:
  [/徵吉/g, '征吉'],
  [/徵兇/g, '征凶'],
  [/徵凶/g, '征凶'],  // safety catch
  [/夫徵/g, '夫征'],
  [/可徵/g, '可征'],
  [/不徵/g, '不征'],
  [/利徵/g, '利征'],
  [/勿用徵/g, '勿用征'],
  [/未徵/g, '未征'],  // 未济: "未济，徵凶" → "未济，征凶"
  [/有攸往，徵/g, '有攸往，征'],  // pattern in various judgments
  [/往吉，徵/g, '往吉，征'],

  // ── 2. 占/佔 ──
  // OpenCC converts 占→佔 in most contexts. In I Ching, 占=divination, should keep 占.
  [/未佔/g, '未占'],
  [/佔卜/g, '占卜'],
  // Keep 佔據, 佔有 (these are correct in modern TW usage)

  // ── 3. 歷/曆 ──
  // In 革卦 image: "治歷明時" — calendar-making, should be 曆 not 歷
  [/治歷明時/g, '治曆明時'],
  // Keep modern uses like 歷史, 經歷

  // ── 4. 干/幹 — 渐卦爻辞特例 ──
  // "鴻漸於幹" → "鴻漸於干" (correct classical form)
  [/鴻漸於幹/g, '鴻漸於干'],

  // ── 5. 後/后 — 泰卦象辞特例 ──
  // "後以財成天地之道" → "后以財成天地之道" (后=王/君, not 後=after)
  [/後以財成天地之道/g, '后以財成天地之道'],

  // ── 6. 云/雲 ──
  // In引述语("《序卦傳》云"), "云" means "says", not "cloud" (雲).
  // OpenCC converts 云→雲 universally, which is wrong for quotations.
  // Note: we match "云：" but not general "云" to avoid over-correction.
  [/云：/g, '云：'],
  [/([」」]?)雲：/g, '$1云：'],

  // ── 7. 系/繫 — 坎卦上六 ──
  // "系用徽纆" → "繫用徽纆" (拘系, to bind)
  [/系用徽纆/g, '繫用徽纆'],

  // ── 8. 執行/運行 ──
  // OpenCC s2twp converts 运行→執行 which is wrong in astronomical context
  [/天道執行/g, '天道運行'],
  [/天體執行/g, '天體運行'],
  [/宇宙執行/g, '宇宙運行'],
  [/天地執行/g, '天地運行'],

  // ── 9. 儲存→保存 (in philosophical context) ──
  // "储存" in I Ching means "to preserve" not "to store data"
  [/儲存誠信/g, '保存誠信'],
  [/儲存信念/g, '保存信念'],

  // ── 10. 斷捨離 ──
  [/斷舍離/g, '斷捨離'],

  // ── 11. 咸/鹹 (final safety catch) ──
  // In I Ching context, "咸" means "mutual influence / all" not the flavor "鹹".
  // OpenCC converts 咸→鹹 everywhere. We must revert this in ALL classical text contexts.
  // This covers: 咸卦, 咸临, 咸其拇, 咸其腓, 咸其股, 咸其脢, 咸其辅颊舌, 品物咸章, etc.
  [/鹹/g, '咸'],

  // ── 12. 渙散→渙 (in 涣卦 context) ──
  // OpenCC converts 涣→渙 correctly, but some patterns slip
  [/风渙/g, '風渙'],
];

// ── Types ────────────────────────────────────────────────────────────────

interface RawSeedLine {
  position: number;
  textZh: string;
  textEn: string;
  interpretationZh: string;
  interpretationEn: string;
  detailZh: string;
  detailEn: string;
  [key: string]: unknown; // needed for dynamic field access
}

interface RawSeedHexagram {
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
  lines: RawSeedLine[];
  [key: string]: unknown; // needed for dynamic field access
}

/** Fields that contain hexagram name references in content */
const CONTENT_FIELDS: string[] = [
  'judgmentZh', 'imageZh', 'interpretationZh',
  'overviewZh', 'judgmentDetailZh', 'imageDetailZh',
  'modernApplicationZh', 'historicalStoryZh',
];

/** Fields that have line-level sub-fields */
const LINE_FIELDS: string[] = [
  'textZh', 'interpretationZh', 'detailZh',
];

// ── Pipeline: 3-stage text processing ────────────────────────────────────

/**
 * Apply per-hexagram name override sweep across content.
 * For this hexagram, find ALL occurrences of other hexagram names
 * in Simplified form and convert to Traditional.
 * Also applies this hexagram's OWN name override.
 *
 * Important: We build a reverse lookup: Simplified → Traditional for ALL
 * hexagram names, then apply them all. This catches cross-references too
 * (e.g. "随卦的综卦是蛊卦" → both need conversion).
 */
function buildAllNameReplacements(): Map<string, string> {
  const map = new Map<string, string>();
  const entries = Object.entries(HEX_NAME_S2T);
  for (let i = 0; i < entries.length; i++) {
    map.set(entries[i][0], entries[i][1]);
  }
  return map;
}

const ALL_NAME_REPLACEMENTS = buildAllNameReplacements();

/**
 * Stage 1: OpenCC s2twp
 */
function stage1(text: string): string {
  return s2twp(text);
}

/**
 * Stage 2: Hexagram name override sweep.
 * For every hexagram name in Simplified form found in the text,
 * replace with the correct Traditional form.
 */
function stage2(text: string, _ownNum: number): string {
  let result = text;
  const nameEntries: [string, string][] = [];
  const mapIter = ALL_NAME_REPLACEMENTS.entries();
  let next = mapIter.next();
  while (!next.done) {
    nameEntries.push(next.value);
    next = mapIter.next();
  }
  for (let ni = 0; ni < nameEntries.length; ni++) {
    const simp = nameEntries[ni][0];
    const trad = nameEntries[ni][1];
    // Replace standalone occurrences (preceded/followed by non-CJK or boundaries)
    // We use a simple approach: replace all occurrences.
    // This is safe because the source text is already zh (Simplified) and
    // we're replacing Simplified → Traditional hexagram names.
    //
    // BUT we must be careful not to replace partial matches:
    // e.g. "大过" shouldn't match inside "大畜" (not needed since 大畜 is not in the map)
    // e.g. "小过" shouldn't match inside "小畜" (not needed since 小畜 is not in the map)
    // Only replace exact matches.
    const escaped = simp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result.replace(new RegExp(escaped, 'g'), trad);
  }
  return result;
}

/**
 * Stage 3: I Ching classical term overrides.
 */
function stage3(text: string): string {
  let result = text;
  for (let oi = 0; oi < ICHING_CLASSICAL_OVERRIDES.length; oi++) {
    const pattern = ICHING_CLASSICAL_OVERRIDES[oi][0];
    const replacement = ICHING_CLASSICAL_OVERRIDES[oi][1];
    result = result.replace(pattern, replacement);
  }
  return result;
}

/**
 * Full pipeline: Stage 1 → Stage 2 → Stage 3
 */
function pipeline(text: string, ownNum: number): string {
  if (!text) return text;
  let result = text;
  result = stage1(result);
  result = stage2(result, ownNum);
  result = stage3(result);
  return result;
}

/** Convert a value that may be string, dict, array, or other — recursively. */
function convertValue(value: unknown, ownNum: number): unknown {
  if (typeof value === 'string') return pipeline(value, ownNum);
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const result: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>);
    for (let ei = 0; ei < entries.length; ei++) {
      result[entries[ei][0]] = convertValue(entries[ei][1], ownNum);
    }
    return result;
  }
  if (Array.isArray(value)) {
    return value.map(v => convertValue(v, ownNum));
  }
  return value;
}

function convertLine(line: RawSeedLine, ownNum: number): Record<string, unknown> {
  const result: Record<string, unknown> = { ...line };
  for (const field of LINE_FIELDS) {
    if (typeof result[field] === 'string') {
      result[field] = pipeline(result[field] as string, ownNum);
    }
    // Also add ZhTW variant
    const twField = field.replace('Zh', 'ZhTW') as string;
    if (typeof line[field] === 'string') {
      result[twField] = pipeline(line[field], ownNum);
    }
  }
  return result;
}

function buildZhTWHexagram(hex: RawSeedHexagram): Record<string, unknown> {
  const num = hex.number;
  const finalResult: Record<string, unknown> = { ...hex };

  // Override nameZh and traditionalName with exact Traditional forms
  finalResult['nameZh'] = HEXAGRAM_NAMES_TW[num];
  finalResult['traditionalName'] = TRADITIONAL_NAMES_TW[num];

  // Also set nameZhTW and traditionalNameTW
  finalResult['nameZhTW'] = HEXAGRAM_NAMES_TW[num];
  finalResult['traditionalNameTW'] = TRADITIONAL_NAMES_TW[num];

  // Content fields: full 3-stage pipeline
  for (const field of CONTENT_FIELDS) {
    const twField = field.replace('Zh', 'ZhTW') as string;
    const rawVal = hex[field];
    if (rawVal !== undefined && rawVal !== null) {
      finalResult[twField] = convertValue(rawVal, num);
    }
  }

  // Lines: 3-stage pipeline
  if (hex.lines && hex.lines.length > 0) {
    finalResult['lines'] = hex.lines.map(line => convertLine(line, num));
  }

  return finalResult;
}

// ── Main ─────────────────────────────────────────────────────────────────

function main() {
  const seedDir = path.join(process.cwd(), 'prisma/seed');
  const files = fs.readdirSync(seedDir)
    .filter(f => f.startsWith('hexagrams-') && f.endsWith('.json') && !f.includes('zh-TW'))
    .sort();

  console.log(`📂 Found ${files.length} seed files`);

  // Delete old zh-TW files first
  const oldTwFiles = fs.readdirSync(seedDir)
    .filter(f => f.startsWith('hexagrams-') && f.endsWith('-zh-TW.json'));
  for (const f of oldTwFiles) {
    fs.unlinkSync(path.join(seedDir, f));
  }
  console.log(`  Removed ${oldTwFiles.length} old zh-TW files`);

  for (const file of files) {
    const filePath = path.join(seedDir, file);
    const hexagrams: RawSeedHexagram[] = JSON.parse(
      fs.readFileSync(filePath, 'utf-8')
    );

    const converted = hexagrams.map(h => buildZhTWHexagram(h));

    const outName = file.replace('.json', '-zh-TW.json');
    const outPath = path.join(seedDir, outName);
    fs.writeFileSync(outPath, JSON.stringify(converted, null, 2), 'utf-8');

    console.log(`  ✅ ${file} → ${outName} (${hexagrams.length} hexagrams)`);
  }

  // ── Verification ───────────────────────────────────────────────────────
  console.log('\n━ Verification ──────────────────────────────────────────────');

  const twFiles = fs.readdirSync(seedDir)
    .filter(f => f.startsWith('hexagrams-') && f.endsWith('-zh-TW.json'))
    .sort();

  let totalHex = 0;
  const errors: string[] = [];

  // 1. All fields present
  for (const file of twFiles) {
    const hexagrams: Record<string, unknown>[] = JSON.parse(
      fs.readFileSync(path.join(seedDir, file), 'utf-8')
    );
    for (const hex of hexagrams) {
      totalHex++;
      const num = hex['number'] as number;

      for (const field of ['nameZhTW', 'traditionalNameTW', 'judgmentZhTW', 'imageZhTW', 'interpretationZhTW', 'overviewZhTW']) {
        if (!hex[field]) errors.push(`#${num}: missing ${field}`);
      }

      for (const field of ['modernApplicationZhTW', 'historicalStoryZhTW', 'judgmentDetailZhTW', 'imageDetailZhTW']) {
        if (hex[field] === undefined || hex[field] === null) {
          errors.push(`#${num}: missing ${field}`);
        }
      }

      const lines = hex['lines'] as Record<string, unknown>[];
      if (lines) {
        for (const line of lines) {
          for (const field of ['textZhTW', 'interpretationZhTW', 'detailZhTW']) {
            if (!line[field]) errors.push(`#${num} line ${line['position']}: missing ${field}`);
          }
        }
      }

      // 2. Check for 鹹 in all text
      const text = JSON.stringify(hex);
      if (text.includes('鹹')) {
        errors.push(`#${num}: contains 鹹!`);
      }
    }
  }

  // 3. Spot-check specific fixes
  // Load 遯卦 (33) — check name is 遯 not 遁
  for (const file of twFiles) {
    const hexagrams: Record<string, unknown>[] = JSON.parse(
      fs.readFileSync(path.join(seedDir, file), 'utf-8')
    );
    for (const hex of hexagrams) {
      const num = hex['number'] as number;
      const text = JSON.stringify(hex);

      if (num === 33) {
        const nameTW = hex['nameZhTW'] as string;
        if (nameTW !== '遯') errors.push(`#33: nameZhTW should be 遯, got ${nameTW}`);
      }
      if (num === 53) {
        // Check 鴻漸於幹 → 鴻漸於干
        if (text.includes('鴻漸於幹')) errors.push(`#53: 鴻漸於幹 not corrected to 鴻漸於干`);
        if (!text.includes('鴻漸於干')) errors.push(`#53: 鴻漸於干 not found`);
      }
      if (num === 11) {
        // Check 後以財成 → 后以財成
        if (text.includes('後以財成')) errors.push(`#11: 後以財成 not corrected to 后以財成`);
        if (!text.includes('后以財成')) errors.push(`#11: 后以財成 not found`);
      }
      if (num === 49) {
        // Check 革卦: 征→征 (NOT 徵)
        const judgmentTW = hex['judgmentZhTW'] as string;
        if (judgmentTW && judgmentTW.includes('徵吉')) errors.push(`#49: 徵吉 should be 征吉`);
        const modernApp = hex['modernApplicationZhTW'] as string;
        if (modernApp && modernApp.includes('止損')) errors.push(`#49: 止損 should be 止損 (this is correct actually)`);
      }
      if (num === 29) {
        // Check 坎卦: 系用→繫用
        const text = JSON.stringify(hex);
        if (text.includes('系用徽纆')) errors.push(`#29: 系用→繫用 not corrected`);
        if (!text.includes('繫用徽纆')) errors.push(`#29: 繫用徽纆 not found`);
      }
      if (num === 64) {
        // Check 未济: 徵→征
        const text = JSON.stringify(hex);
        if (text.includes('徵兇') || text.includes('徵凶')) errors.push(`#64: 徵兇 should be 征凶`);
      }
    }
  }

  // Print results
  console.log(`\n📊 ${totalHex} hexagrams processed`);
  if (errors.length === 0) {
    console.log('  ✅ All checks passed!');
  } else {
    console.log(`  ❌ ${errors.length} issues found:`);
    for (const err of errors) {
      console.log(`     ${err}`);
    }
  }

  // ── Sample output for review ───────────────────────────────────────────
  const reviewNums = [33, 49, 53];
  console.log('\n━ Review samples (遯/革/漸) ─────────────────────────────────');

  for (const file of twFiles) {
    const hexagrams: Record<string, unknown>[] = JSON.parse(
      fs.readFileSync(path.join(seedDir, file), 'utf-8')
    );
    for (const hex of hexagrams) {
      const num = hex['number'] as number;
      if (reviewNums.includes(num)) {
        const lines = hex['lines'] as Record<string, unknown>[];
        const lineTexts = lines?.map(l => `  - ${l['textZhTW'] || l['textZh']}`).join('\n');
        const overview = (hex['overviewZhTW'] || '') as string;

        console.log(`\n═══ 卦 ${num} · ${hex['nameZhTW']} ═══`);
        console.log(`nameZhTW: ${hex['nameZhTW']}`);
        console.log(`traditionalNameTW: ${hex['traditionalNameTW']}`);
        console.log(`judgmentZhTW: ${hex['judgmentZhTW']}`);
        console.log(`imageZhTW: ${hex['imageZhTW']}`);
        console.log(`overviewZhTW(前200): ${overview.substring(0, 200)}`);

        const ma = hex['modernApplicationZhTW'];
        if (typeof ma === 'object' && ma !== null) {
          console.log('modernApplicationZhTW(dict):');
          const maEntries = Object.entries(ma as Record<string, string>);
          for (let mei = 0; mei < maEntries.length; mei++) {
            console.log(`  【${maEntries[mei][0]}】${maEntries[mei][1].substring(0, 100)}...`);
          }
        } else if (typeof ma === 'string') {
          console.log(`modernApplicationZhTW: ${ma.substring(0, 200)}...`);
        } else {
          console.log('modernApplicationZhTW: (none)');
        }

        console.log(`historicalStoryZhTW(first 200): ${(hex['historicalStoryZhTW'] as string || '').substring(0, 200)}`);
        console.log('lines textZhTW:');
        console.log(lineTexts);
      }
    }
  }

  console.log('\n✅ Done.');
}

main();
