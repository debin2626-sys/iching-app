"use client";


import { useState, useCallback, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { m, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { SHI_CHEN_LABELS } from "@/lib/iching/bazi";
import { getChangingLines } from "@/lib/iching/coins";
import type { LineValue } from "@/lib/iching/coins";
import { linesToBinary, getHexagramNumber } from "@/lib/iching/hexagram";
import { PageLayout, Button, TextArea, Select } from "@/components/ui";
import Card from "@/components/ui/Card";
import CoinToss from "@/components/divination/CoinToss";
import CastingProgress from "@/components/divination/CastingProgress";
import HexagramBuilder from "@/components/divination/HexagramBuilder";
import SoundSettings from "@/components/divination/SoundSettings";
import { TaichiWatermark } from "@/components/decorative";
import { useSoundEffect } from "@/hooks/useSoundEffect";
import { trackDivinationStart, trackCoinToss, trackDivinationComplete, trackFunnelCoinToss, trackFunnelHexagramFormed, trackFunnelQuestionSubmit, trackFunnelBirthFill, trackFunnelStartClick } from "@/lib/analytics";

const HEXAGRAM_NAMES: Record<number, { cn: string; en: string }> = {
  1:{cn:"乾",en:"Qian"},2:{cn:"坤",en:"Kun"},3:{cn:"屯",en:"Zhun"},4:{cn:"蒙",en:"Meng"},
  5:{cn:"需",en:"Xu"},6:{cn:"讼",en:"Song"},7:{cn:"师",en:"Shi"},8:{cn:"比",en:"Bi"},
  9:{cn:"小畜",en:"Xiao Xu"},10:{cn:"履",en:"Lü"},11:{cn:"泰",en:"Tai"},12:{cn:"否",en:"Pi"},
  13:{cn:"同人",en:"Tong Ren"},14:{cn:"大有",en:"Da You"},15:{cn:"谦",en:"Qian"},16:{cn:"豫",en:"Yu"},
  17:{cn:"随",en:"Sui"},18:{cn:"蛊",en:"Gu"},19:{cn:"临",en:"Lin"},20:{cn:"观",en:"Guan"},
  21:{cn:"噬嗑",en:"Shi He"},22:{cn:"贲",en:"Bi"},23:{cn:"剥",en:"Bo"},24:{cn:"复",en:"Fu"},
  25:{cn:"无妄",en:"Wu Wang"},26:{cn:"大畜",en:"Da Xu"},27:{cn:"颐",en:"Yi"},28:{cn:"大过",en:"Da Guo"},
  29:{cn:"坎",en:"Kan"},30:{cn:"离",en:"Li"},31:{cn:"咸",en:"Xian"},32:{cn:"恒",en:"Heng"},
  33:{cn:"遁",en:"Dun"},34:{cn:"大壮",en:"Da Zhuang"},35:{cn:"晋",en:"Jin"},36:{cn:"明夷",en:"Ming Yi"},
  37:{cn:"家人",en:"Jia Ren"},38:{cn:"睽",en:"Kui"},39:{cn:"蹇",en:"Jian"},40:{cn:"解",en:"Jie"},
  41:{cn:"损",en:"Sun"},42:{cn:"益",en:"Yi"},43:{cn:"夬",en:"Guai"},44:{cn:"姤",en:"Gou"},
  45:{cn:"萃",en:"Cui"},46:{cn:"升",en:"Sheng"},47:{cn:"困",en:"Kun"},48:{cn:"井",en:"Jing"},
  49:{cn:"革",en:"Ge"},50:{cn:"鼎",en:"Ding"},51:{cn:"震",en:"Zhen"},52:{cn:"艮",en:"Gen"},
  53:{cn:"渐",en:"Jian"},54:{cn:"归妹",en:"Gui Mei"},55:{cn:"丰",en:"Feng"},56:{cn:"旅",en:"Lü"},
  57:{cn:"巽",en:"Xun"},58:{cn:"兑",en:"Dui"},59:{cn:"涣",en:"Huan"},60:{cn:"节",en:"Jie"},
  61:{cn:"中孚",en:"Zhong Fu"},62:{cn:"小过",en:"Xiao Guo"},63:{cn:"既济",en:"Ji Ji"},64:{cn:"未济",en:"Wei Ji"},
};

const YEARS = Array.from({ length: 87 }, (_, i) => 1940 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const YAO_LABELS = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];


/* Inline YaoLine for done phase (non-animated) */
function InlineYaoLine({ value, label, isChanging }: { value: LineValue; label: string; isChanging: boolean }) {
  const isYang = value === 7 || value === 9;
  const color = isChanging ? "var(--color-vermilion)" : "var(--color-gold)";
  return (
    <div className="flex items-center gap-3">
      <span className="text-base w-12 text-right" style={{ color: 'var(--theme-text-muted)' }}>{label}</span>
      <div className="flex items-center gap-1 w-[200px] justify-center">
        {isYang ? (
          <span className="block w-[200px] h-2 rounded-sm" style={{ background: color }} />
        ) : (
          <>
            <span className="block w-[90px] h-2 rounded-sm" style={{ background: color }} />
            <span className="block w-[20px]" />
            <span className="block w-[90px] h-2 rounded-sm" style={{ background: color }} />
          </>
        )}
      </div>
      {isChanging && (
        <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden="true">
          <circle cx={6} cy={6} r={5} fill="none" stroke="var(--color-vermilion)" strokeWidth={1.5} />
        </svg>
      )}
    </div>
  );
}

/* 问题输入表单 */
function QuestionForm({ onSubmit }: { onSubmit: (params: URLSearchParams) => void }) {
  const t = useTranslations("Home");
  const [question, setQuestion] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthHour, setBirthHour] = useState("");
  const [gender, setGender] = useState<"" | "male" | "female">("");
  const [showBirth, setShowBirth] = useState(false);

  const hasBirthInfo = birthYear && birthMonth && birthDay && birthHour;

  const handleSubmit = () => {
    if (!question.trim()) return;
    const params = new URLSearchParams({ question });
    if (hasBirthInfo) {
      params.set("by", birthYear);
      params.set("bm", birthMonth);
      params.set("bd", birthDay);
      params.set("bh", birthHour);
    }
    if (gender) {
      params.set("gender", gender);
    }
    onSubmit(params);
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <m.div
        className="mb-4 text-4xl opacity-30 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
      >
        🔮
      </m.div>

      <h1 className="font-title text-3xl sm:text-4xl text-gold-glow mb-3 text-center">
        {t("title")}
      </h1>
      <p className="text-sm opacity-40 mb-8 tracking-wide text-center">
        {t("subtitle")}
      </p>

      <div className="divider-gold mb-8" />

      {/* 问题输入 */}
      <Card className="mb-4">
        <TextArea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("placeholder")}
          rows={3}
          className="font-title"
        />
      </Card>

      {/* 生辰折叠区 */}
      <Card className="overflow-hidden mb-8" padding="sm">
        <button
          onClick={() => setShowBirth(!showBirth)}
          className="w-full flex items-center justify-between px-2 py-2 hover:bg-[var(--theme-bg-card)] transition rounded-lg"
        >
          <span className="flex items-center gap-2 text-sm text-[var(--color-gold)]/70 font-title">
            🌙 {t("birthLabel")}
            <span className="text-xs text-[var(--theme-text-muted)]">{t("birthHint")}</span>
          </span>
          <span className={`text-[var(--color-gold)]/40 text-xs transition-transform duration-300 ${showBirth ? "rotate-180" : ""}`}>▼</span>
        </button>
        {showBirth && (
          <div className="px-2 pb-3 pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Select
                label={t("year")}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                options={YEARS.map((y) => ({ value: String(y), label: `${y}` }))}
                placeholder={t("yearPlaceholder")}
                size="sm"
              />
              <Select
                label={t("month")}
                value={birthMonth}
                onChange={(e) => setBirthMonth(e.target.value)}
                options={MONTHS.map((m) => ({ value: String(m), label: `${m}` }))}
                placeholder={t("monthPlaceholder")}
                size="sm"
              />
              <Select
                label={t("day")}
                value={birthDay}
                onChange={(e) => setBirthDay(e.target.value)}
                options={DAYS.map((d) => ({ value: String(d), label: `${d}` }))}
                placeholder={t("dayPlaceholder")}
                size="sm"
              />
              <Select
                label={t("hour")}
                value={birthHour}
                onChange={(e) => setBirthHour(e.target.value)}
                options={SHI_CHEN_LABELS.map((label, i) => ({ value: String(i), label }))}
                placeholder={t("hourPlaceholder")}
                size="sm"
              />
            </div>

            {/* 性别选择 */}
            <div className="mt-3">
              <p className="text-xs text-[var(--theme-text-muted)] mb-2">{t("genderLabel")}</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setGender(gender === "male" ? "" : "male")}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-title tracking-wide transition-all duration-300 border ${
                    gender === "male"
                      ? "border-[var(--color-gold)]/60 bg-[var(--color-gold)]/10 text-[var(--color-gold)]"
                      : "border-[var(--theme-border)] bg-transparent text-[var(--theme-text-muted)] hover:border-[var(--theme-border-hover)]"
                  }`}
                >
                  ♂ {t("genderMale")}
                </button>
                <button
                  type="button"
                  onClick={() => setGender(gender === "female" ? "" : "female")}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-title tracking-wide transition-all duration-300 border ${
                    gender === "female"
                      ? "border-[var(--color-gold)]/60 bg-[var(--color-gold)]/10 text-[var(--color-gold)]"
                      : "border-[var(--theme-border)] bg-transparent text-[var(--theme-text-muted)] hover:border-[var(--theme-border-hover)]"
                  }`}
                >
                  ♀ {t("genderFemale")}
                </button>
              </div>
            </div>

            {hasBirthInfo && (
              <p className="text-xs text-[var(--color-gold)]/50 mt-3 tracking-wide">
                {t("birthRecorded")}
              </p>
            )}
          </div>
        )}
      </Card>

      <button
        onClick={handleSubmit}
        disabled={!question.trim()}
        className="w-full font-title tracking-wider h-14 px-12 text-lg rounded-lg bg-transparent border border-gold/50 text-gold transition-all duration-300 hover:border-gold/80 hover:shadow-[0_0_15px_rgba(201,169,110,0.4)] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {t("startButton")}
      </button>
    </m.div>
  );
}

function DivinationInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tNav = useTranslations("Nav");
  const tDiv = useTranslations("Divination");
  const locale = useLocale();
  const isEn = locale === "en";
  const yaoLabels = tDiv("yaoNames").split(",");

  const sound = useSoundEffect();

  const navItems = [
    { label: tNav("home"), href: "/", icon: <span>🏠</span> },
    { label: tNav("divination"), href: "/divine", icon: <span>🔮</span> },
    { label: tNav("hexagrams"), href: "/hexagrams", icon: <span>📖</span> },
  ];

  // 从 URL 读取首页传来的参数
  const questionParam = searchParams.get("question") || "";
  const birthYear = searchParams.get("by") || "";
  const birthMonth = searchParams.get("bm") || "";
  const birthDay = searchParams.get("bd") || "";
  const birthHour = searchParams.get("bh") || "";
  const genderParam = searchParams.get("gender") || "";
  const scenarioParam = searchParams.get("scenario") || "";
  const subParam = searchParams.get("sub") || "";

  // 内部状态：如果 URL 没有 question，显示输入表单
  const [question, setQuestion] = useState(questionParam);
  const [hasStarted, setHasStarted] = useState(!!questionParam.trim());

  // Track divination_start when arriving with a question from home page
  const hasTrackedStart = useRef(false);
  useEffect(() => {
    if (questionParam.trim() && !hasTrackedStart.current) {
      hasTrackedStart.current = true;
      trackDivinationStart();
    }
  }, [questionParam]);

  const handleQuestionSubmit = (params: URLSearchParams) => {
    const q = params.get("question") || "";
    setQuestion(q);
    setHasStarted(true);
    trackDivinationStart();

    // ── funnel_start_click（从占卜页直接提交） ──
    trackFunnelStartClick({
      entry_type: "direct_click",
    });

    // ── funnel_question_submit ──
    const by = params.get("by") || "";
    const bh = params.get("bh") || "";
    const g = params.get("gender") || "";
    trackFunnelQuestionSubmit({
      question_length: q.trim().length,
      has_birth_info: !!(params.get("by") && params.get("bm") && params.get("bd") && params.get("bh")),
      has_gender: !!g,
    });

    // ── funnel_birth_fill（如有；不上报出生年/时辰/性别等 PII） ──
    if (by && bh) {
      trackFunnelBirthFill();
    }

    // ── 保留 UTM：重建 URL 时把当前 URL 上的 UTM 一并保留，避免归因断链 ──
    const updated = new URLSearchParams(params);
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      const v = searchParams.get(key);
      if (v) updated.set(key, v);
    }

    // Update URL without full navigation
    const newUrl = `/divination?${updated.toString()}`;
    window.history.replaceState(null, "", newUrl);
  };

  const [phase, setPhase] = useState<"shaking" | "done">("shaking");
  const [lines, setLines] = useState<LineValue[]>([]);
  const [currentYao, setCurrentYao] = useState(0);
  const [showGoldenBurst, setShowGoldenBurst] = useState(false);
  const tossStartTimeRef = useRef<number>(Date.now());

  // 开始摇卦时播放背景音
  useEffect(() => {
    if (hasStarted && phase === "shaking") {
      sound.playBackground();
      tossStartTimeRef.current = Date.now();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStarted, phase]);

  const handleTossComplete = useCallback((_coins: (2 | 3)[], lineValue: LineValue) => {
    sound.playCoin();
    setLines((prev) => {
      const yaoIndex = prev.length + 1; // 1-based
      trackCoinToss(prev.length, lineValue);
      trackFunnelCoinToss({
        yao_index: yaoIndex,
        line_value: lineValue,
        is_changing: lineValue === 6 || lineValue === 9,
      });
      return [...prev, lineValue];
    });
    setCurrentYao((prev) => prev + 1);
    // 爻显现音效（稍延迟，配合动画）
    setTimeout(() => {
      sound.playYao();
    }, 200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAllTossComplete = useCallback(() => {
    setShowGoldenBurst(true);
    setTimeout(() => {
      setShowGoldenBurst(false);
      setPhase("done");
      sound.stopBackground();
    }, 1200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const binary = lines.length === 6 ? linesToBinary(lines) : "";
  const hexNum = binary ? getHexagramNumber(binary) : undefined;
  const hexInfo = hexNum ? HEXAGRAM_NAMES[hexNum] : null;
  const changingLines = lines.length === 6 ? getChangingLines(lines) : [];

  // Track divination_complete when hexagram is determined
  const hasTrackedComplete = useRef(false);
  useEffect(() => {
    if (hexNum && hexInfo && !hasTrackedComplete.current) {
      hasTrackedComplete.current = true;
      trackDivinationComplete(hexNum, hexInfo.cn);

      // ── funnel_hexagram_formed ──
      const totalTossDuration = tossStartTimeRef.current
        ? Math.round((Date.now() - tossStartTimeRef.current) / 1000)
        : 0;
      trackFunnelHexagramFormed({
        hexagram_number: hexNum,
        hexagram_name: hexInfo.cn,
        changing_lines_count: changingLines.length,
        total_toss_duration_seconds: totalTossDuration,
      });
    }
  }, [hexNum, hexInfo, changingLines.length]);

  const goToResult = () => {
    sound.stopBackground();
    // Increment divination count for skip button logic
    try {
      const key = "iching_divination_count";
      const count = parseInt(localStorage.getItem(key) || "0", 10);
      localStorage.setItem(key, String(count + 1));
    } catch { /* ignore */ }

    const params = new URLSearchParams({
      lines: lines.join(","),
      question,
    });
    if (hexNum) params.set("hexagram", String(hexNum));
    if (birthYear && birthMonth && birthDay && birthHour) {
      params.set("by", birthYear);
      params.set("bm", birthMonth);
      params.set("bd", birthDay);
      params.set("bh", birthHour);
    }
    if (genderParam) {
      params.set("gender", genderParam);
    }
    if (scenarioParam) {
      params.set("scenario", scenarioParam);
    }
    if (subParam) {
      params.set("sub", subParam);
    }

    // .cn 站点的结果页归属 .com（.cn 为备案学习站）。
    // 跨域导航必须用 window.location.assign，router.push 无法跨域。
    // 保留当前语言，不一律改成 zh。
    const CN_HOSTS = ["51yijing.cn", "www.51yijing.cn"];
    if (CN_HOSTS.includes(window.location.hostname)) {
      window.location.assign(`https://51yijing.com/${locale}/result?${params.toString()}`);
      return;
    }

    // .com 站内保持原有导航与语言行为不变
    router.push(`/result?${params.toString()}`);
  };

  const resetAndGoHome = () => {
    sound.stopBackground();
    router.push("/");
  };

  // 没有问题时，显示输入表单而不是错误提示
  if (!hasStarted) {
    return (
      <PageLayout navItems={navItems} maxWidth="max-w-lg">
        <SoundSettings sound={sound} />
        <div className="flex flex-col items-center py-8 sm:py-14">
          <QuestionForm onSubmit={handleQuestionSubmit} />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout navItems={navItems} maxWidth="max-w-lg">
      <SoundSettings sound={sound} />
      <div className="flex flex-col items-center py-8 sm:py-14">
        {/* 顶部装饰 */}
        <m.div
          className="mb-2 text-4xl opacity-30 animate-pulse-glow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
        >
          ☰
        </m.div>

        {/* 问题回显 */}
        <p className="text-sm text-[var(--color-gold)]/40 mb-8 tracking-wide max-w-md text-center truncate">
          「{question}」
        </p>



        <AnimatePresence mode="wait">
          {/* ═══ 摇卦阶段 ═══ */}
          {phase === "shaking" && (
            <m.div
              key="shaking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-[600px] mx-auto text-center relative"
            >
              {/* 太极水印 */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10">
                <TaichiWatermark size={400} opacity={0.07} animate />
              </div>

              {/* 金色光芒庆祝效果 */}
              {showGoldenBurst && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="w-40 h-40 rounded-full bg-gold-bright/20 golden-burst" />
                </div>
              )}

              {/* 进度指示器 */}
              <CastingProgress current={currentYao} total={6} />

              {/* 引导文字 */}
              <p
                className="text-sm font-title tracking-wider mt-4 mb-1"
                style={{ color: "var(--theme-text-muted)" }}
              >
                {currentYao < 6 ? tDiv("castingGuidance") : ""}
              </p>
              {currentYao > 0 && currentYao < 6 && (
                <p className="text-xs opacity-40 mb-2">{tDiv("castingHint")}</p>
              )}

              {/* 铜钱抛掷动画 */}
              <Card variant="elevated" className="mb-6 my-6 overflow-visible">
                <div className="py-8">
                  <CoinToss
                    currentYao={currentYao}
                    onTossComplete={handleTossComplete}
                    onAllComplete={handleAllTossComplete}
                  />
                </div>
              </Card>

              {/* 跳过剩余按钮 */}
              {currentYao > 0 && currentYao < 6 && (
                <button
                  onClick={() => {
                    // Auto-complete remaining tosses with random values
                    const remaining = 6 - currentYao;
                    const newLines = [...lines];
                    for (let i = 0; i < remaining; i++) {
                      const coins = [2, 3].flatMap(v => [v, v]);
                      const sum = (Math.random() < 0.5 ? 2 : 3) + (Math.random() < 0.5 ? 2 : 3) + (Math.random() < 0.5 ? 2 : 3);
                      const lineValue = sum as LineValue;
                      newLines.push(lineValue);
                      trackCoinToss(currentYao + i, lineValue);
                      trackFunnelCoinToss({
                        yao_index: currentYao + i + 1,
                        line_value: lineValue,
                        is_changing: lineValue === 6 || lineValue === 9,
                      });
                    }
                    setLines(newLines);
                    setCurrentYao(6);
                    handleAllTossComplete();
                  }}
                  className="mt-3 text-xs font-title tracking-wider opacity-40 hover:opacity-70 transition-opacity underline underline-offset-4"
                  style={{ color: "var(--theme-text-muted)" }}
                >
                  {tDiv("skipRemaining")}
                </button>
              )}

              {/* 六爻逐步构建显示 */}
              {lines.length > 0 && (
                <Card className="mb-8 mt-6">
                  <HexagramBuilder
                    yaoResults={lines.map((v) => ({ value: v }))}
                    currentToss={currentYao}
                  />
                </Card>
              )}
            </m.div>
          )}

          {/* ═══ 卦象生成 ═══ */}
          {phase === "done" && (
            <m.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="w-full text-center"
            >
              <m.p
                className="text-sm tracking-[0.3em] opacity-30 mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                transition={{ delay: 0.3 }}
              >
                {tDiv("hexagramFormed")}
              </m.p>

              {/* 卦名 */}
              <m.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h1 className="font-title text-6xl sm:text-7xl text-gold-glow mb-3">
                  {isEn ? (hexInfo?.en ?? tDiv("unknown")) : (hexInfo?.cn ?? tDiv("unknown"))}
                </h1>
                <p className="text-base opacity-40 tracking-widest mb-2">
                  {isEn ? `Hexagram ${hexNum}` : `${hexInfo?.en ?? ""} · 第${hexNum}卦`}
                </p>
                {changingLines.length > 0 && (
                  <p style={{ color: 'var(--color-vermilion)' }} className="text-sm mt-2 opacity-80">
                    {tDiv("changingLinesLabel", { lines: changingLines.map((i) => yaoLabels[i]).join(isEn ? ", " : "、") })}
                  </p>
                )}
              </m.div>

              <div className="divider-gold my-8" />

              {/* 六爻图 */}
              <m.div
                className="inline-block mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <Card variant="elevated" className="inline-block">
                  <div className="flex flex-col items-center gap-3">
                    {[...lines].reverse().map((v, ri) => {
                      const i = 5 - ri;
                      const isChanging = v === 6 || v === 9;
                      return (
                        <m.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.7 + ri * 0.1 }}
                        >
                          <InlineYaoLine value={v} label={yaoLabels[i]} isChanging={isChanging} />
                        </m.div>
                      );
                    })}
                  </div>
                </Card>
              </m.div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={goToResult}
                  className="h-12 px-8 text-lg font-title tracking-wider rounded-lg bg-transparent border border-gold/50 text-gold transition-all duration-300 hover:border-gold/80 hover:shadow-[0_0_15px_rgba(201,169,110,0.4)] inline-flex items-center justify-center"
                >
                  {tDiv("viewResult")}
                </button>
                <Button variant="secondary" onClick={resetAndGoHome}>
                  {tDiv("restart")}
                </Button>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </PageLayout>
  );
}

export default function DivinationContent() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-spin">☯</div>
      </div>
    }>
      <DivinationInner />
    </Suspense>
  );
}