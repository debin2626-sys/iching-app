"use client";

import { useState, useEffect, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { useNavItems } from "@/hooks/useNavItems";
import { Link } from "@/i18n/navigation";
import { Sparkles } from "lucide-react";
import { PageLayout, Breadcrumb } from "@/components/ui";
import RelatedHexagrams from "@/components/hexagrams/RelatedHexagrams";
import {
  getMutualHexagram,
  getReversedHexagram,
  getComplementaryHexagram,
  getHexagramData,
} from "@/lib/iching/relations";
import { SCENARIO_IDS, SCENARIO_HEXAGRAMS, SCENARIO_META, type ScenarioId } from "@/data/scenarios";
import { pickField, pickLineField, pickHexagramName, parseHexagramLocale, type HexagramLocale } from "@/lib/locale-field";

interface HexagramLine {
  position: number;
  textZh: string;
  textEn: string;
  interpretationZh: string;
  interpretationEn: string;
  detailZh?: string;
  detailEn?: string;
  textZhTW?: string;
  interpretationZhTW?: string;
  detailZhTW?: string;
  [key: string]: unknown;
}

interface HexagramData {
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
  nameZhTW?: string;
  judgmentZhTW?: string;
  imageZhTW?: string;
  interpretationZhTW?: string;
  overviewZhTW?: string;
  judgmentDetailZhTW?: string;
  imageDetailZhTW?: string;
  modernApplicationZhTW?: string;
  historicalStoryZhTW?: string;
  [key: string]: unknown;
}

interface ModernAppCard {
  icon: string;
  title: string;
  content: string;
}

function parseModernApplication(text: string, isEnglish = false): ModernAppCard[] {
  if (isEnglish) {
    const enSections: { pattern: RegExp; icon: string; title: string }[] = [
      { pattern: /\b(?:In (?:one's )?career|Career-wise|Professionally)[,:]?\s*/i, icon: "💼", title: "Career" },
      { pattern: /\b(?:In (?:(?:one's )?)?relationships?|In love|Romantically|Emotionally)[,:]?\s*/i, icon: "❤️", title: "Relationships" },
      { pattern: /\b(?:In finances?|Financially|In (?:terms of )?money|(?:For|Regarding) (?:money|wealth|finances?))[,:]?\s*/i, icon: "💰", title: "Finances" },
      { pattern: /\b(?:In health|Health-wise|For (?:one's )?health|Regarding health)[,:]?\s*/i, icon: "🏥", title: "Health" },
    ];

    const cards: ModernAppCard[] = [];
    const positions: { idx: number; icon: string; title: string; matchEnd: number }[] = [];
    for (const sec of enSections) {
      const match = sec.pattern.exec(text);
      if (match) {
        positions.push({ idx: match.index, icon: sec.icon, title: sec.title, matchEnd: match.index + match[0].length });
      }
    }
    positions.sort((a, b) => a.idx - b.idx);

    for (let i = 0; i < positions.length; i++) {
      const start = positions[i].matchEnd;
      const end = i + 1 < positions.length ? positions[i + 1].idx : text.length;
      const content = text.slice(start, end).trim().replace(/[.;]\s*$/, '');
      if (content) {
        cards.push({ icon: positions[i].icon, title: positions[i].title, content });
      }
    }
    return cards;
  }

  const iconMap: Record<string, string> = {
    "事业": "💼",
    "感情": "❤️",
    "财运": "💰",
    "健康": "🏥",
  };
  const parts = (typeof text === 'string' ? text : '')
    .split(/【(事业|感情|财运|健康)】/)
    .filter(Boolean);
  const cards: ModernAppCard[] = [];
  for (let i = 0; i < parts.length - 1; i += 2) {
    const title = parts[i];
    const content = parts[i + 1]?.trim();
    if (title && content && iconMap[title]) {
      cards.push({ icon: iconMap[title], title, content });
    }
  }
  return cards;
}

const TRIGRAM_MAP: Record<string, string> = {
  "111": "☰", "110": "☱", "101": "☲", "100": "☳",
  "011": "☴", "010": "☵", "001": "☶", "000": "☷",
};

function HexagramLines({ symbol, nameZh, nameEn, number }: { symbol: string; nameZh?: string; nameEn?: string; number?: number }) {
  const altZh = nameZh && number ? `${nameZh}卦卦象 - 第${number}卦` : "卦象";
  const altEn = nameEn && number ? `Hexagram ${number} ${nameEn} - I Ching symbol` : "Hexagram symbol";
  const safeSymbol = typeof symbol === 'string' && symbol.length === 6 ? symbol : '111111';
  return (
    <div
      className="flex flex-col gap-[5px] items-center my-3"
      role="img"
      aria-label={`${altZh} / ${altEn}`}
    >
      {safeSymbol.split("").reverse().map((b, i) => (
        <div key={i} className="flex gap-[4px] justify-center w-16">
          {b === "1" ? (
            <div className="h-[6px] w-16 bg-[var(--color-gold)] rounded-sm" />
          ) : (
            <>
              <div className="h-[6px] w-[28px] bg-[var(--color-gold)] rounded-sm" />
              <div className="h-[6px] w-[28px] bg-[var(--color-gold)] rounded-sm" />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/** Locale-aware reference name mapping */
function getLocalizedReferences(refs: string[], isEn: boolean, isZhTW: boolean): string[] {
  if (!isEn && !isZhTW) return refs;

  const nameMap: Record<string, string> = isEn
    ? {
        "《周易》": "I Ching (Zhōu Yì)",
        "《易经》": "I Ching (Yì Jīng)",
        "《易传》": "The Ten Wings (Yì Zhuàn)",
        "《易传·文言传》": "Ten Wings: Commentary on the Words (Wén Yán Zhuàn)",
        "《易传·彖传》": "Ten Wings: Commentary on the Judgment (Tuàn Zhuàn)",
        "《易传·象传》": "Ten Wings: Commentary on the Images (Xiàng Zhuàn)",
        "《易传·系辞传》": "Ten Wings: Great Commentary (Xì Cí Zhuàn)",
        "《易传·说卦传》": "Ten Wings: Discussion of the Trigrams (Shuō Guà Zhuàn)",
        "《易传·序卦传》": "Ten Wings: Sequence of Hexagrams (Xù Guà Zhuàn)",
        "《易传·杂卦传》": "Ten Wings: Miscellaneous Hexagrams (Zá Guà Zhuàn)",
        "《易传·大象传》": "Ten Wings: Great Image Commentary (Dà Xiàng Zhuàn)",
        "《易传·小象传》": "Ten Wings: Small Image Commentary (Xiǎo Xiàng Zhuàn)",
        "《周易正义》": "The Correct Meaning of the Zhou Yi (Zhōu Yì Zhèng Yì)",
        "《史记》": "Records of the Grand Historian (Shǐ Jì)",
        "《史记·孔子世家》": "Records of the Grand Historian: Hereditary House of Confucius",
        "《史记·周本纪》": "Records of the Grand Historian: Annals of Zhou",
        "《史记·高祖本纪》": "Records of the Grand Historian: Annals of Gaozu",
        "《史记·齐太公世家》": "Records of the Grand Historian: Hereditary House of Tai Gong",
        "《史记·孙子吴起列传》": "Records of the Grand Historian: Biographies of Sunzi and Wu Qi",
        "《史记·管晏列传》": "Records of the Grand Historian: Biographies of Guan Zhong and Yan Ying",
        "《史记·项羽本纪》": "Records of the Grand Historian: Annals of Xiang Yu",
        "《三国志》": "Records of the Three Kingdoms (Sān Guó Zhì)",
        "《三国志·诸葛亮传》": "Records of the Three Kingdoms: Biography of Zhuge Liang",
        "《三国志·先主传》": "Records of the Three Kingdoms: Biography of the Former Lord",
        "《论语》": "The Analects (Lún Yǔ)",
        "《论语·述而》": "The Analects: Shu Er",
        "《道德经》": "Tao Te Ching (Dào Dé Jīng)",
        "《庄子》": "Zhuangzi",
        "《孟子》": "Mencius (Mèngzǐ)",
        "《列女传》": "Biographies of Exemplary Women (Liè Nǚ Zhuàn)",
        "《列女传·邹孟轲母》": "Biographies of Exemplary Women: Mother of Mencius",
        "《桐城县志》": "Gazetteer of Tongcheng County",
        "《淮南子》": "The Huainanzi",
        "《周易参同契》": "The Kinship of the Three (Zhōu Yì Cān Tóng Qì)",
        "《皇极经世》": "Book of Supreme World Order (Huáng Jí Jīng Shì)",
      }
    : {
        "《周易》": "《周易》",
        "《易经》": "《易經》",
        "《易传》": "《易傳》",
        "《易传·文言传》": "《易傳·文言傳》",
        "《易传·彖传》": "《易傳·彖傳》",
        "《易传·象传》": "《易傳·象傳》",
        "《易传·系辞传》": "《易傳·繫辭傳》",
        "《易传·说卦传》": "《易傳·說卦傳》",
        "《易传·序卦传》": "《易傳·序卦傳》",
        "《易传·杂卦传》": "《易傳·雜卦傳》",
        "《易传·大象传》": "《易傳·大象傳》",
        "《易传·小象传》": "《易傳·小象傳》",
        "《周易正义》": "《周易正義》",
        "《史记》": "《史記》",
        "《史记·孔子世家》": "《史記·孔子世家》",
        "《史记·周本纪》": "《史記·周本紀》",
        "《史记·高祖本纪》": "《史記·高祖本紀》",
        "《史记·齐太公世家》": "《史記·齊太公世家》",
        "《史记·孙子吴起列传》": "《史記·孫子吳起列傳》",
        "《史记·管晏列传》": "《史記·管晏列傳》",
        "《史记·项羽本纪》": "《史記·項羽本紀》",
        "《三国志》": "《三國志》",
        "《三国志·诸葛亮传》": "《三國志·諸葛亮傳》",
        "《三国志·先主传》": "《三國志·先主傳》",
        "《论语》": "《論語》",
        "《论语·述而》": "《論語·述而》",
        "《道德经》": "《道德經》",
        "《庄子》": "《莊子》",
        "《孟子》": "《孟子》",
        "《列女传》": "《列女傳》",
        "《列女传·邹孟轲母》": "《列女傳·鄒孟軻母》",
        "《桐城县志》": "《桐城縣志》",
        "《淮南子》": "《淮南子》",
        "《周易参同契》": "《周易參同契》",
        "《皇极经世》": "《皇極經世》",
      };

  return refs.map((r) => {
    if (nameMap[r]) return nameMap[r];
    for (const [key, val] of Object.entries(nameMap)) {
      if (r.startsWith(key)) {
        return val + r.slice(key.length);
      }
    }
    return r;
  });
}

/** Locale-aware Related Trigrams paragraph */
function RelatedTrigramsContent({ hexagramNumber, symbol, isZhUI, isZhTW }: { hexagramNumber: number; symbol: string; isZhUI: boolean; isZhTW: boolean }) {
  const mutualNum = getMutualHexagram(symbol);
  const reversedNum = getReversedHexagram(symbol);
  const complementaryNum = getComplementaryHexagram(symbol);

  const getHexName = (num: number): string => {
    const hex = getHexagramData(num);
    if (!hex) return `#${num}`;
    if (isZhUI) return isZhTW ? (hex.nameZhTW || hex.nameZh) : hex.nameZh;
    return hex.nameEn;
  };

  const parts: string[] = [];

  if (complementaryNum && complementaryNum !== hexagramNumber) {
    const name = getHexName(complementaryNum);
    if (isZhUI) {
      parts.push(`错卦（阴阳全变）为「${name}」（第${complementaryNum}卦）`);
    } else {
      parts.push(`The complement (opposite) is ${name} (Hexagram ${complementaryNum}), with all yin/yang lines inverted`);
    }
  }

  if (reversedNum && reversedNum !== hexagramNumber) {
    const name = getHexName(reversedNum);
    if (isZhUI) {
      parts.push(`综卦（上下颠倒）为「${name}」（第${reversedNum}卦）`);
    } else {
      parts.push(`The inverse (reversed upside-down) is ${name} (Hexagram ${reversedNum})`);
    }
  } else if (reversedNum === hexagramNumber) {
    if (isZhUI) {
      parts.push(`综卦为自身（上下颠倒不变）`);
    } else {
      parts.push(`The inverse is itself — the symbol is symmetrical when flipped`);
    }
  }

  if (mutualNum && mutualNum !== hexagramNumber) {
    const name = getHexName(mutualNum);
    if (isZhUI) {
      parts.push(`互卦（由二至五爻组成）为「${name}」（第${mutualNum}卦）`);
    } else {
      parts.push(`The nuclear hexagram (lines 2-5) is ${name} (Hexagram ${mutualNum})`);
    }
  } else if (mutualNum === hexagramNumber) {
    if (isZhUI) {
      parts.push(`互卦为自身（二至五爻与全卦一致）`);
    } else {
      parts.push(`The nuclear hexagram is itself (lines 2-5 form the same hexagram)`);
    }
  }

  const text = parts.join(isZhUI ? "；" : "; ") + (isZhUI ? "。" : ".");

  return <p className="text-[var(--theme-text-primary)] leading-relaxed">{text}</p>;
}

export default function HexagramDetailContent({ hexagramNumber, initialData, heroContent }: { hexagramNumber: number; initialData?: HexagramData | null; heroContent?: ReactNode }) {
  const locale = useLocale();
  const hexLocale: HexagramLocale = parseHexagramLocale(locale, "zh");
  const isZhUI = locale === "zh" || locale === "zh-TW";
  const isEn = locale === "en";
  const [data, setData] = useState<HexagramData | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    if (initialData) return;
    fetch(`/api/hexagram/${hexagramNumber}?locale=${locale}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [hexagramNumber, initialData, locale]);

  const navItems = useNavItems();

  if (loading) {
    return (
      <PageLayout navItems={navItems} maxWidth="max-w-6xl">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-pulse text-[var(--color-gold)]/60 text-lg">
            {isZhUI ? "加载中..." : "Loading..."}
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!data) {
    return (
      <PageLayout navItems={navItems} maxWidth="max-w-6xl">
        <div className="text-center text-[var(--theme-text-muted)] mt-20">
          {isZhUI ? "卦象未找到" : "Hexagram not found"}
        </div>
      </PageLayout>
    );
  }

  const upper = TRIGRAM_MAP[data.symbol.slice(3, 6)] || "?";
  const lower = TRIGRAM_MAP[data.symbol.slice(0, 3)] || "?";

  // Find primary scenario for this hexagram (for CTA)
  const primaryScene = SCENARIO_IDS.find((s) =>
    SCENARIO_HEXAGRAMS[s].includes(hexagramNumber)
  );
  const sceneMeta = primaryScene ? SCENARIO_META[primaryScene] : null;

  // Locale-aware field helpers
  const f = <T = string>(base: Parameters<typeof pickField>[1]): T | undefined =>
    pickField<T>(data, base, hexLocale);
  const lf = <T = string>(line: Record<string, unknown>, base: Parameters<typeof pickLineField>[1]): T | undefined =>
    pickLineField<T>(line, base, hexLocale);
  const name = pickHexagramName(data, hexLocale);

  // Labels
  const labelHexagrams = isZhUI ? "六十四卦" : "Hexagrams";
  const labelOverview = isZhUI ? "卦象概述" : "Overview";
  const labelJudgment = isZhUI ? "卦辞" : "Judgment";
  const labelJudgmentDetail = isZhUI ? "卦辞详解" : "Judgment Commentary";
  const labelImage = isZhUI ? "象辞" : "Image";
  const labelImageDetail = isZhUI ? "象辞详解" : "Image Commentary";
  const labelInterpretation = isZhUI ? "解读" : "Interpretation";
  const labelLines = isZhUI ? "爻辞" : "Line Texts";
  const labelModernApp = isZhUI ? "现代应用" : "Modern Application";
  const labelHistory = isZhUI ? "历史典故" : "Historical Story";
  const labelRelated = isZhUI ? "互卦·综卦·错卦" : "Related Trigrams";
  const labelRefs = isZhUI ? "引用来源" : "References";
  const labelFAQ = isZhUI ? "常见问题" : "People Also Ask";

  return (
    <PageLayout navItems={navItems} maxWidth="max-w-6xl">
      <div>
        {/* Hero section — server-rendered when heroContent is provided */}
        {heroContent ?? (
          <>
            <Breadcrumb
              className="mb-6"
              items={[
                { label: labelHexagrams, href: "/hexagrams" },
                { label: isZhUI ? `第${data.number}卦 ${name}` : `#${data.number} ${data.nameEn}` },
              ]}
            />
            <div className="text-center mb-10">
              <span className="text-sm text-[var(--theme-text-secondary)]">
                #{data.number}
              </span>
              <div className="flex items-center justify-center gap-2 text-[var(--color-gold)]/60 text-xl mt-2">
                <span>{upper}</span>
                <span>{lower}</span>
              </div>
              <HexagramLines symbol={data.symbol} nameZh={data.nameZh} nameEn={data.nameEn} number={data.number} />
              <h1 className="text-4xl font-bold text-[var(--color-gold)] mt-3">
                {name}
              </h1>
              <p className="text-lg text-[var(--theme-text-muted)] mt-1">
                {isEn ? data.nameZh : data.nameEn}
              </p>
              <p className="text-sm text-[var(--theme-text-secondary)] mt-2">
                {isZhUI
                  ? `上卦：${data.upperTrigram} ｜ 下卦：${data.lowerTrigram}`
                  : `Upper: ${data.upperTrigram} | Lower: ${data.lowerTrigram}`}
              </p>
            </div>
          </>
        )}

        {/* Overview */}
        {(f("overview")) && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelOverview}</h2>
            <p className="text-[var(--theme-text-primary)] leading-relaxed">{f("overview")}</p>
          </section>
        )}

        {/* Judgment */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelJudgment}</h2>
          <p className="text-[var(--theme-text-primary)] leading-relaxed text-lg">{f("judgment")}</p>
        </section>

        {/* Contextual CTA — after judgment, high visibility */}
        <section className="mb-8 rounded-xl border border-[var(--color-gold)]/30 bg-gradient-to-r from-[var(--theme-bg-card)] to-[var(--color-gold)]/5 p-5">
          <p className="text-[var(--theme-text-primary)] text-sm leading-relaxed mb-3">
            {isZhUI
              ? sceneMeta
                ? `想知道${name}卦对你的${sceneMeta.nameZh.replace(/运势|投资|考试|养生|姻缘/, "")}有什么具体指引？AI 结合你的问题深度解读。`
                : `想知道${name}卦对你意味着什么？AI 结合你的问题深度解读。`
              : `Curious what ${data.nameEn} means for you personally? Get an AI-powered reading tailored to your question.`}
          </p>
          <Link
            href="/divine"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {isZhUI
              ? `AI 解读${name}卦`
              : `Get ${data.nameEn} Reading`}
          </Link>
        </section>

        {/* Judgment Detail */}
        {(f("judgmentDetail")) && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelJudgmentDetail}</h2>
            <p className="text-[var(--theme-text-primary)] leading-relaxed">{f("judgmentDetail")}</p>
          </section>
        )}

        {/* Image */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelImage}</h2>
          <p className="text-[var(--theme-text-primary)] leading-relaxed text-lg">{f("image")}</p>
        </section>

        {/* Image Detail */}
        {(f("imageDetail")) && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelImageDetail}</h2>
            <p className="text-[var(--theme-text-primary)] leading-relaxed">{f("imageDetail")}</p>
          </section>
        )}

        {/* Interpretation */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelInterpretation}</h2>
          <p className="text-[var(--theme-text-primary)] leading-relaxed">{f("interpretation")}</p>
        </section>

        {/* Lines */}
        {data.lines && data.lines.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-4 border-b border-[var(--color-gold)]/20 pb-2">{labelLines}</h2>
            <div className="space-y-4">
              {data.lines.map((line) => {
                const detail = lf(line, "detail");
                return (
                  <div
                    key={line.position}
                    className="bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-xl p-4"
                  >
                    <p className="text-[var(--theme-text-primary)] font-medium">
                      {lf(line, "text")}
                    </p>
                    <p className="text-[var(--theme-text-muted)] text-sm mt-2">
                      {lf(line, "interpretation")}
                    </p>
                    {detail && (
                      <div className="mt-3 pt-3 border-t border-[var(--theme-border)]">
                        <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">{detail}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Modern Application */}
        {(f("modernApplication")) && (() => {
          const raw = f("modernApplication"); const text = typeof raw === "string" ? raw : (raw && typeof raw === "object") ? Object.entries(raw as Record<string, string>).map(([k, v]) => `【${k}】${v}`).join("") : String(raw ?? "");
          const cards = parseModernApplication(text, isEn);
          return (
            <section className="mb-8">
              <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelModernApp}</h2>
              {cards.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {cards.map((card) => (
                    <div
                      key={card.title}
                      className="bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-xl p-4"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{card.icon}</span>
                        <span className="text-[var(--color-gold)]/80 font-medium">{card.title}</span>
                      </div>
                      <p className="text-[var(--theme-text-primary)] leading-relaxed text-sm">{card.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[var(--theme-text-primary)] leading-relaxed">{text}</p>
              )}
            </section>
          );
        })()}

        {/* Related Questions — "People also ask" style for SEO + engagement */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelFAQ}</h2>
          <div className="space-y-2">
            {(isZhUI
              ? [
                  { q: `${name}卦是什么意思？`, a: f<string>("judgment") },
                  ...(sceneMeta
                    ? [{ q: `${name}卦对${sceneMeta.nameZh.replace(/运势|投资|考试|养生|姻缘/, "")}的启示是什么？`, a: f<string>("interpretation") }]
                    : []),
                  { q: `${name}卦的变爻怎么看？`, link: true },
                  { q: `抽到${name}卦该怎么办？`, link: true },
                ]
              : [
                  { q: `What does ${data.nameEn} hexagram mean?`, a: data.judgmentEn },
                  { q: `How to interpret ${data.nameEn} in a reading?`, link: true },
                  { q: `What is the advice of ${data.nameEn}?`, a: data.interpretationEn },
                ]
            ).map((item, i) => (
              <details
                key={i}
                className="group bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-lg"
              >
                <summary className="flex items-center justify-between px-4 py-3 cursor-pointer text-[var(--theme-text-primary)] text-sm font-medium hover:text-[var(--color-gold)] transition-colors">
                  {item.q}
                  <span className="text-[var(--theme-text-muted)] group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <div className="px-4 pb-3 text-sm text-[var(--theme-text-muted)] leading-relaxed">
                  {"a" in item && item.a ? (
                    <p className="line-clamp-3">{item.a}</p>
                  ) : (
                    <p>
                      {isZhUI
                        ? "每个人的情况不同，建议结合自身问题进行占卜解读。"
                        : "Every situation is unique — try a personalized reading for specific guidance."}
                    </p>
                  )}
                  <Link
                    href="/divine"
                    className="inline-flex items-center gap-1 text-amber-500 hover:text-amber-400 mt-2 text-xs font-medium"
                  >
                    <Sparkles className="w-3 h-3" />
                    {isZhUI ? "AI 深度解读 →" : "Get AI Reading →"}
                  </Link>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Historical Story */}
        {(f("historicalStory")) && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelHistory}</h2>
            <p className="text-[var(--theme-text-primary)] leading-relaxed">{f("historicalStory")}</p>
          </section>
        )}

        {/* Related Trigrams — dynamically generated from hexagram relationships */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelRelated}</h2>
          <RelatedTrigramsContent hexagramNumber={hexagramNumber} symbol={data.symbol} isZhUI={isZhUI} isZhTW={locale === 'zh-TW'} />
        </section>

        {/* References — locale-aware */}
        {data.references && data.references.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-3 border-b border-[var(--color-gold)]/20 pb-2">{labelRefs}</h2>
            <div className="flex flex-wrap gap-2">
              {getLocalizedReferences(data.references, isEn, locale === 'zh-TW').map((ref, i) => (
                <span
                  key={i}
                  className="text-sm text-[var(--theme-text-muted)] bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-lg px-3 py-1"
                >
                  {ref}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Related hexagrams + Prev/Next navigation */}
        <RelatedHexagrams hexagramNumber={hexagramNumber} symbol={data.symbol} />
      </div>
    </PageLayout>
  );
}
