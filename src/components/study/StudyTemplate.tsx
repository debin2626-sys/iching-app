'use client';

import { useLocale } from 'next-intl';

interface StudyTemplateProps {
  hexagramNumber: number;
  nameZh: string;
  nameEn: string;
  symbol: string;
  upperTrigram: string;
  lowerTrigram: string;
  /** Classical Chinese judgment text (卦辞) */
  judgment: string;
  /** Vernacular translation of the judgment */
  judgmentVernacular?: string;
  /** Psychological / modern mapping */
  psychologyMapping?: string;
  /** Full hexagram data if needed for rendering */
  children?: React.ReactNode;
}

export default function StudyTemplate({
  hexagramNumber,
  nameZh,
  nameEn,
  symbol,
  upperTrigram,
  lowerTrigram,
  judgment,
  judgmentVernacular,
  psychologyMapping,
  children,
}: StudyTemplateProps) {
  const locale = useLocale();
  const isZhUI = locale === 'zh' || locale === 'zh-TW';

  const TRIGRAM_MAP: Record<string, string> = {
    '111': '☰', '110': '☱', '101': '☲', '100': '☳',
    '011': '☴', '010': '☵', '001': '☶', '000': '☷',
  };
  const upper = TRIGRAM_MAP[symbol.slice(3, 6)] || '?';
  const lower = TRIGRAM_MAP[symbol.slice(0, 3)] || '?';

  const safeSymbol = typeof symbol === 'string' && symbol.length === 6 ? symbol : '111111';

  return (
    <article className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <span className="text-sm text-[var(--theme-text-secondary)]">
          #{hexagramNumber}
        </span>
        <div className="flex items-center justify-center gap-2 text-[var(--color-gold)]/60 text-xl mt-2">
          <span>{upper}</span>
          <span>{lower}</span>
        </div>
        <div
          className="flex flex-col gap-[5px] items-center my-3"
          role="img"
          aria-label={`${nameZh}卦卦象 - 第${hexagramNumber}卦`}
        >
          {safeSymbol.split('').reverse().map((b: string, i: number) => (
            <div key={i} className="flex gap-[4px] justify-center w-16">
              {b === '1' ? (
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
        <h1 className="text-4xl font-bold text-[var(--color-gold)] mt-3">
          {nameZh}卦
        </h1>
        <p className="text-lg text-[var(--theme-text-muted)] mt-1">
          {nameEn}
        </p>
        <p className="text-sm text-[var(--theme-text-secondary)] mt-2">
          上卦：{upperTrigram} ｜ 下卦：{lowerTrigram}
        </p>
      </div>

      {/* Section 1: 原文 — Classical Text */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-4 border-b border-[var(--color-gold)]/20 pb-2">
          {isZhUI ? '📜 原文（卦辞）' : '📜 Classical Text'}
        </h2>
        <div className="bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-xl p-5">
          <p className="text-lg text-[var(--theme-text-primary)] leading-relaxed font-serif">
            {judgment}
          </p>
        </div>
      </section>

      {/* Section 2: 白话翻译 — Vernacular Translation */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-4 border-b border-[var(--color-gold)]/20 pb-2">
          {isZhUI ? '💬 白话翻译' : '💬 Vernacular Translation'}
        </h2>
        <div className="bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-xl p-5">
          {judgmentVernacular ? (
            <p className="text-[var(--theme-text-primary)] leading-relaxed">
              {judgmentVernacular}
            </p>
          ) : (
            <p className="text-[var(--theme-text-muted)] italic">
              {isZhUI ? '白话翻译整理中...' : 'Translation coming soon...'}
            </p>
          )}
        </div>
      </section>

      {/* Section 3: 心理学映射 — Psychological Mapping */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-[var(--color-gold)]/90 mb-4 border-b border-[var(--color-gold)]/20 pb-2">
          {isZhUI ? '🧠 心理学映射' : '🧠 Psychological Perspective'}
        </h2>
        <div className="bg-[var(--theme-bg-card)] border border-[var(--theme-border)] rounded-xl p-5">
          {psychologyMapping ? (
            <p className="text-[var(--theme-text-primary)] leading-relaxed">
              {psychologyMapping}
            </p>
          ) : (
            <>
              <p className="text-[var(--theme-text-muted)] italic">
                {isZhUI
                  ? '心理学映射内容正在准备中...'
                  : 'Psychological perspective coming soon...'}
              </p>
              {/* TODO: 后续填充 — placeholder for future psychology content */}
              {/* This section will connect ancient hexagram wisdom with modern
                  psychological frameworks (Jung, cognitive biases, behavioral patterns) */}
              {/* <!-- TODO: 后续填充 --> */}
            </>
          )}
        </div>
      </section>

      {/* Children (reuse existing content as fallback) */}
      {children && <div className="mb-10">{children}</div>}

      {/* Bottom: CTA to .com */}
      <StudyToCom />
    </article>
  );
}

/** CTA component — inline to keep everything in one file for now */
function StudyToCom() {
  const locale = useLocale();
  const isZhUI = locale === 'zh' || locale === 'zh-TW';

  return (
    <div className="rounded-xl border border-[var(--color-gold)]/30 bg-gradient-to-r from-[var(--theme-bg-card)] to-[var(--color-gold)]/5 p-6 mt-10 text-center">
      <p className="text-[var(--theme-text-primary)] text-base leading-relaxed mb-4">
        {isZhUI
          ? '想用这一卦做今日决策？访问 51yijing.com 体验完整占卜 →'
          : 'Use this hexagram for today&apos;s decision? Visit 51yijing.com for a full divination →'}
      </p>
      <a
        href={`https://51yijing.com/zh/divine?utm_source=cn&utm_medium=cta&utm_campaign=study_to_divine`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
      >
        {isZhUI ? '前往 .com 占卜' : 'Go to .com Divination'}
      </a>
    </div>
  );
}
