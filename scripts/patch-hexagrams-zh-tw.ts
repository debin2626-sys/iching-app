/**
 * scripts/patch-hexagrams-zh-tw.ts
 * 
 * Stage 2b: Patch src/data/hexagrams.ts to fill in missing zh-TW fields
 * (nameZhTW, traditionalNameTW, judgmentZhTW, imageZhTW).
 * 
 * Uses the same override tables and s2tw as generate-hexagrams-zh-TW.ts.
 */
import * as fs from 'fs';
import * as path from 'path';
import * as OpenCC from 'opencc-js';

let _s2tw: ((text: string) => string) | null = null;
function s2tw(text: string): string {
  if (!_s2tw) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    _s2tw = OpenCC.ConverterFactory(OpenCC.Locale.from.cn, (OpenCC.Locale.to as any).twp);
  }
  return _s2tw(text);
}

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

function main() {
  const filePath = path.join(process.cwd(), 'src/data/hexagrams.ts');
  const content = fs.readFileSync(filePath, 'utf-8');

  // Parse all hexagram blocks to identify which ones need patching
  // We'll work on the raw text: find each hexagram object block,
  // check if nameZhTW exists, and if not, insert it after nameEn or traditionalName.
  
  const lines = content.split('\n');
  const output: string[] = [];
  
  let currentNum = 0;
  let hasNameTW = false;
  let hasTradTW = false;
  let hasJudgmentTW = false;
  let hasImageTW = false;
  let hasInterpretationTW = false;
  let inHexagramObject = false;
  const lineContent = '';
  const braceDepth = 0;
  
  // Parse and patch line by line
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    
    // Detect hexagram object start
    if (line.trim() === '{') {
      // Check if this is a hexagram object by looking ahead
      const nextFewLines = lines.slice(i, i + 5).join('\n');
      const numMatch = nextFewLines.match(/number:\s*(\d+)/);
      if (numMatch) {
        currentNum = parseInt(numMatch[1], 10);
        inHexagramObject = true;
        hasNameTW = false;
        hasTradTW = false;
        hasJudgmentTW = false;
        hasImageTW = false;
        hasInterpretationTW = false;
      }
    }
    
    // Track field presence within this hexagram
    if (inHexagramObject) {
      if (line.includes('nameZhTW:')) hasNameTW = true;
      if (line.includes('traditionalNameTW:')) hasTradTW = true;
      if (line.includes('judgmentZhTW:')) hasJudgmentTW = true;
      if (line.includes('imageZhTW:')) hasImageTW = true;
      if (line.includes('interpretationZhTW:')) hasInterpretationTW = true;
    }
    
    // Detect end of hexagram object (closing with number key: "  },")
    if (inHexagramObject && line.trim() === '},') {
      // Insert missing zh-TW fields before the closing
      if (!hasNameTW) {
        // Insert nameZhTW after nameEn line
        // Find the nameEn line and insert after it
        // Actually we already passed it. Let's insert right before closing.
        output.push(`  nameZhTW: "${HEXAGRAM_NAMES_TW[currentNum]}",`);
      }
      if (!hasTradTW) {
        // Insert traditionalNameTW after traditionalName line  
        // We'll insert after the nameZhTW we just added, but need ordering right
        // Actually: insert before closing brace
        output.push(`  traditionalNameTW: "${TRADITIONAL_NAMES_TW[currentNum]}",`);
      }
      if (!hasJudgmentTW) {
        // Find judgmentZh and insert TW variant after it
        // We need to find the judgmentZh value
        // Since we've passed it already, compute from the override:
        const judgmentZhLine = output.findLast(l => l.trim().startsWith('judgmentZh:'));
        if (judgmentZhLine) {
          const match = judgmentZhLine.match(/judgmentZh:\s*"([^"]+)"/);
          if (match) {
            const tw = s2tw(match[1]).replace(/咸/g, '咸'); // ensure 咸 stays
            output.push(`  judgmentZhTW: "${tw}",`);
          }
        }
      }
      if (!hasImageTW) {
        const imageZhLine = output.findLast(l => l.trim().startsWith('imageZh:'));
        if (imageZhLine) {
          const match = imageZhLine.match(/imageZh:\s*"([^"]+)"/);
          if (match) {
            const tw = s2tw(match[1]).replace(/咸/g, '咸');
            output.push(`  imageZhTW: "${tw}",`);
          }
        }
      }
      
      inHexagramObject = false;
      output.push(line);
      i++;
      continue;
    }
    
    // If we're in a hexagram and see a line with a field that needs a TW variant,
    // we could insert right after it — but the above approach is simpler.
    
    output.push(line);
    i++;
  }

  fs.writeFileSync(filePath, output.join('\n'), 'utf-8');
  console.log('✅ Patched src/data/hexagrams.ts');
  
  // Verify
  const verifyContent = fs.readFileSync(filePath, 'utf-8');
  const nameCount = (verifyContent.match(/nameZhTW:/g) || []).length - 1; // -1 for interface definition
  const tradCount = (verifyContent.match(/traditionalNameTW:/g) || []).length - 1;
  const judgmentCount = (verifyContent.match(/judgmentZhTW:/g) || []).length - 1;
  const imageCount = (verifyContent.match(/imageZhTW:/g) || []).length - 1;
  const interpCount = (verifyContent.match(/interpretationZhTW:/g) || []).length - 1;
  
  console.log(`  nameZhTW: ${nameCount}/64`);
  console.log(`  traditionalNameTW: ${tradCount}/64`);
  console.log(`  judgmentZhTW: ${judgmentCount}/64`);
  console.log(`  imageZhTW: ${imageCount}/64`);
  console.log(`  interpretationZhTW: ${interpCount}/64`);
}

main();
