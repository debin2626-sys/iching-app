'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import StartDivinationButton from './StartDivinationButton';
import EmailSubscribeForm from '@/components/daily/EmailSubscribeForm';

/**
 * 纯客户端获取起卦次数——仅负责显示数字，不包含 <h1>。
 */
function DivinationCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/stats/summary')
      .then((r) => r.json())
      .then((d) => setCount(d.total ?? null))
      .catch(() => setCount(null));
  }, []);

  const t = useTranslations('Home');

  if (count === null || count < 1000) {
    return <>{t('trustStatic')}</>;
  }
  return <>{t('trustDynamic', { count: count.toLocaleString() })}</>;
}

/**
 * Hero 区域——所有静态内容同步渲染。
 * 起卦次数由 DivinationCount 客户端组件异步获取，不触发 RSC streaming 边界，
 * 因此 <h1> 在初始 HTML 中仅出现一次。
 */
export function HeroSection() {
  const t = useTranslations('Home');

  return (
    <section
      className="relative flex flex-col items-center text-center pt-8 pb-12"
      aria-labelledby="hero-heading"
    >
      <div className="relative flex flex-col items-center w-full">
        <h1
          id="hero-heading"
          className="hero-fade-up text-3xl md:text-5xl font-bold leading-tight tracking-wide max-w-[36rem] w-full"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--theme-text-primary)', animationDelay: '0ms' }}
        >
          {t('heroHeadline')}
        </h1>

        <p
          className="hero-fade-up relative mt-4 text-base md:text-lg max-w-[28rem]"
          style={{ color: 'var(--theme-text-secondary)', animationDelay: '120ms' }}
        >
          {t('heroSub')}
        </p>

        <div className="hero-fade-up relative mt-6" style={{ animationDelay: '240ms' }}>
          <StartDivinationButton />
        </div>

        {/* Inline email subscribe */}
        <div
          className="hero-fade-up relative mt-6 w-full max-w-[22rem]"
          style={{ animationDelay: '300ms' }}
        >
          <p
            className="text-xs mb-2"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            {t('heroSubscribeHint')}
          </p>
          <EmailSubscribeForm inline school="all" />
        </div>

        <p
          className="hero-fade-up relative mt-4 text-sm"
          style={{ color: 'var(--theme-text-muted)', animationDelay: '360ms' }}
        >
          <DivinationCount />
        </p>
      </div>
    </section>
  );
}
