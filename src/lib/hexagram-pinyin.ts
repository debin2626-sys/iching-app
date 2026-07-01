export const HEXAGRAM_PINYIN: Record<number, string> = {
  1: 'qian', 2: 'kun', 3: 'zhun', 4: 'meng', 5: 'xu', 6: 'song',
  7: 'shi', 8: 'bi', 9: 'xiaoxu', 10: 'lv', 11: 'tai', 12: 'pi',
  13: 'tongren', 14: 'dayou', 15: 'qian2', 16: 'yu', 17: 'sui', 18: 'gu',
  19: 'lin', 20: 'guan', 21: 'shihe', 22: 'bi2', 23: 'bo', 24: 'fu',
  25: 'wuwang', 26: 'daxu', 27: 'yi', 28: 'daguo', 29: 'kan', 30: 'li',
  31: 'xian', 32: 'heng', 33: 'dun', 34: 'dazhuang', 35: 'jin', 36: 'mingyi',
  37: 'jiaren', 38: 'kui', 39: 'jian', 40: 'jie', 41: 'sun', 42: 'yi2',
  43: 'guai', 44: 'gou', 45: 'cui', 46: 'sheng', 47: 'kun2', 48: 'jing',
  49: 'ge', 50: 'ding', 51: 'zhen', 52: 'gen', 53: 'jianjin', 54: 'guimei',
  55: 'feng', 56: 'lv2', 57: 'xun', 58: 'dui', 59: 'huan', 60: 'jie2',
  61: 'zhongfu', 62: 'xiaoguo', 63: 'jiji', 64: 'weiji',
};

/** Reverse map: pinyin slug → hexagram number */
export const PINYIN_TO_NUMBER: Record<string, number> = {};
for (const [num, pinyin] of Object.entries(HEXAGRAM_PINYIN)) {
  PINYIN_TO_NUMBER[pinyin] = Number(num);
}
