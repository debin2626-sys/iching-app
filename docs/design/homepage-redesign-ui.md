# 首页改版 UI Spec

> 对应 PRD: [docs/prd/homepage-redesign.md](../prd/homepage-redesign.md)

## 设计原则

- 延续现有视觉语言：米色底 + 金棕强调 + 中式文化感
- 首屏信息密度降低，留白增加，三入口平等曝光
- 移动优先，桌面端自然扩展

## 设计令牌（沿用现有）

| 令牌 | 值 | 用途 |
|------|-----|------|
| `--theme-bg` | `#f7f3eb` (light) / `#1a1208` (dark) | 页面背景 |
| `--theme-card-bg` | 半透明卡片底色 | 卡片背景 |
| `--theme-text-primary` | `#1a1208` / `#f5f0e8` | 主文字 |
| `--theme-text-secondary` | 中灰 | 副文字 |
| `--theme-text-muted` | 浅灰 | 辅助文字 |
| `--color-gold` | `#c9a96e` | 强调色、标题、图标 |
| `--theme-border` | 边框色 | 卡片/分割线 |
| `--font-display` | 楷体系 | 标题/中式元素 |
| 圆角 | `rounded-xl` (12px) / `rounded-2xl` (16px) | 卡片 |

---

## 页面区块详细设计

### 区块 1: 导航栏（不变）

沿用 `HomeNavBar`，不做改动。

---

### 区块 2: Hero + 三入口卡片

#### 2a. Hero 区

- 保留现有 `HeroSection` 的主标题 + 副标题
- 移除单独的「开始摇卦」CTA 按钮（功能下移到三入口卡片）
- 移除 `trustLine`（占卜人数统计移到占卜卡片内）

布局：
```
┌─────────────────────────────────────┐
│          [品牌主标题 h1]             │
│     心中有惑？让三千年智慧为你指引方向  │
│                                     │
│       [副标题 - 一句话价值主张]       │
│  卦象解析 · AI个性化建议 · 多维洞察   │
└─────────────────────────────────────┘
```

样式：
- `pt-8 pb-8`（比现在的 `pb-12` 更紧凑，给三卡片留空间）
- 标题: `text-3xl md:text-5xl font-bold`，`--font-display`，`--theme-text-primary`
- 副标题: `text-base md:text-lg`，`--theme-text-secondary`
- 保留 `hero-fade-up` 动画

#### 2b. 三入口卡片

紧接 Hero 下方，三张等高卡片。

桌面端布局（md+）：
```
┌──────────┐  ┌──────────┐  ┌──────────┐
│   ☰☰     │  │    ☯     │  │   ☷☷     │
│   占卜    │  │   日课    │  │   卦典    │
│ 心中有惑  │  │ 每日一则  │  │ 六十四卦  │
│ 摇卦问道  │  │ 古典智慧  │  │ 完整图鉴  │
│           │  │           │  │           │
│ [开始摇卦] │  │ [今日智慧] │  │ [浏览卦典] │
└──────────┘  └──────────┘  └──────────┘
```

移动端布局（< md）：
```
┌────────────────────────────┐
│  ☰☰  占卜                  │
│  心中有惑？摇卦问道         │
│              [开始摇卦 →]   │
├────────────────────────────┤
│  ☯   日课                  │
│  每日一则古典智慧           │
│              [今日智慧 →]   │
├────────────────────────────┤
│  ☷☷  卦典                  │
│  六十四卦完整图鉴           │
│              [浏览卦典 →]   │
└────────────────────────────┘
```

卡片样式：
- 容器: `grid grid-cols-1 md:grid-cols-3 gap-4 mt-8`
- 卡片: `rounded-2xl border p-6 text-center md:text-center transition-all hover:border-[var(--color-gold)] hover:shadow-lg`
- 背景: `var(--theme-card-bg)`
- 边框: `var(--theme-border)`
- 图标: `text-3xl mb-3`，`--color-gold`
- 标题: `text-lg font-bold`，`--font-display`，`--theme-text-primary`
- 描述: `text-sm mt-2`，`--theme-text-secondary`
- CTA 按钮: `mt-4 inline-block px-6 py-2.5 rounded-lg text-sm font-semibold`
  - 占卜卡片: `bg-gradient-to-br from-gold to-gold-dim text-bg`（主 CTA，渐变金色）
  - 日课/卦典: `border border-[var(--color-gold)] text-[var(--color-gold)]`（次 CTA，描边）
- 移动端卡片改为横向布局: `flex items-center gap-4 text-left`，图标左侧，文字右侧，CTA 右对齐

三张卡片数据：

| 卡片 | 图标 | 标题 | 描述 | CTA | 链接 |
|------|------|------|------|-----|------|
| 占卜 | ☰☰ | 占卜问道 | 心中有惑？让卦象为你指引 | 开始摇卦 | /divine |
| 日课 | ☯ | 每日智慧 | 每天一则古典智慧，静心养性 | 今日智慧 | /daily |
| 卦典 | ☷☷ | 六十四卦 | 完整图鉴，系统了解易经 | 浏览卦典 | /hexagrams |

埋点：
- 每张卡片点击: `trackHomeEntryClick({ entry: 'divine' | 'daily' | 'hexagrams' })`

---

### 区块 3: 解读示例（占卜价值展示）

沿用现有 `SampleReadingClient` + `SampleReadingContent`，不做改动。

- 位置: 三入口卡片下方
- `mt-24` 保持

---

### 区块 4: 每日智慧预览（日课价值展示）

替代现有 `DailyLessonEntrySection`，展示当天日课内容摘要。

布局：
```
┌─────────────────────────────────────┐
│           ～～～～～～～～            │  ← BrushDivider
│                                     │
│              ☯                      │
│         每日古典智慧                 │
│                                     │
│  ┌─────────────────────────────┐    │
│  │  道德经 · 第一章              │    │
│  │  名与无名之间                 │    │
│  │                              │    │
│  │  「道可道，非常道；名可名，    │    │
│  │   非常名……」                  │    │
│  │                              │    │
│  │  一个刚入职的工程师，拿到需求  │    │
│  │  文档后往往急于动手写代码……    │    │
│  │                              │    │
│  │       [阅读今日智慧 →]        │    │
│  └─────────────────────────────┘    │
│                                     │
│  ┌────────────┐ ┌────────────┐      │
│  │ ☰ 易经卦序  │ │ ☯ 道家清静  │      │
│  │ 384天周期   │ │ 120天引导   │      │
│  └────────────┘ └────────────┘      │
└─────────────────────────────────────┘
```

组件结构：
- 保留 `BrushDivider` + 标题 + 两个流派卡片
- 新增: 当日内容预览卡片（在标题和流派卡片之间）

预览卡片样式：
- 容器: `rounded-2xl border p-6 mt-6`，`--theme-card-bg`，`--theme-border`
- 标题: `text-base font-bold`，`--font-display`，`--theme-text-primary`
- 副标题: `text-sm mt-1`，`--theme-text-secondary`
- 经典原文: `text-sm mt-4 italic`，`--theme-text-muted`，最多显示 50 字 + `…`
- 智慧解读: `text-sm mt-3 leading-relaxed`，`--theme-text-secondary`，最多显示 100 字 + `…`
- CTA: `mt-4 text-sm font-semibold`，`--color-gold`，`阅读今日智慧 →`

数据源：
- 服务端从 `daily-lesson-data.ts` 获取当天日课
- 传入 `title`, `subtitle`, `classicText`, `wisdom` 字段
- 截断逻辑在组件内处理

---

### 区块 5: 热门卦象（卦典价值展示）

沿用现有 `PopularHexagramsSection`，不做改动。

- `mt-16` 保持
- 2×3 网格布局保持

---

### 区块 6: 信任区（精简版）

合并现有 `TrustSection` + `UserReviews` 为一个精简区块。

改动：
- 保留三个信任项（三千年传承 / 忠实还原古法 / AI深度解读）
- 移除底部 4 步流程（已在占卜页内引导）
- 移除 `UserReviews` 组件（用户评价区）

布局：
```
┌─────────────────────────────────────┐
│      为什么可以信任易经指引？          │
│                                     │
│  ┌──────┐  ┌──────┐  ┌──────┐      │
│  │ 🕐   │  │ 🛡️   │  │ ✨   │      │
│  │三千年 │  │忠实   │  │ AI   │      │
│  │传承   │  │还原   │  │深度   │      │
│  └──────┘  └──────┘  └──────┘      │
└─────────────────────────────────────┘
```

- 保留 `framer-motion` 入场动画
- `mt-20` 保持

---

### 区块 7: 入门指南（P1，下移）

沿用现有 `GuideLinksSection`，位置从区块 5 → 区块 7（FAQ 之前）。

- `mt-16` 保持

---

### 区块 8: FAQ + 底部 CTA

沿用现有 `FaqCtaSection`，不做改动。

- `mt-20` 保持

---

### 区块 9: 页脚

沿用现有 Footer Quote + Disclaimer + 页脚。

- 移除 SEO 长文区（`seoSection1*` / `seoSection2*`）
- SEO 内容迁移到 `/about` 页面（P1，后续单独做）

---

### StickyCtaBar（移动端底部固定栏）

P0 阶段保持现有行为不变（固定「开始占卜」CTA）。

P1 阶段升级为智能切换（见 PRD）。

---

## 页面状态清单

| 状态 | 描述 | 处理方式 |
|------|------|----------|
| 正常加载 | 所有数据就绪 | 正常渲染 |
| 日课数据缺失 | 当天无日课内容 | 预览卡片不显示，保留流派卡片和 CTA |
| 占卜计数加载中 | Suspense fallback | HeroSection 不显示计数 |
| 网络慢 | 首屏静态内容优先 | 日课预览用 Suspense 包裹 |

## 响应式断点

| 断点 | 宽度 | 三入口卡片 | 热门卦象 | 信任区 |
|------|------|-----------|---------|--------|
| 移动端 | < 768px | 单列堆叠，横向布局 | 2 列 | 单列 |
| 桌面端 | ≥ 768px | 三列等宽 | 3 列 | 三列 |

## 无障碍

- 所有区块使用 `aria-labelledby` 关联标题
- 三入口卡片使用语义化 `<a>` 标签（Link 组件）
- FAQ 折叠使用 `aria-expanded`
- 图标使用 `aria-hidden="true"`
- 颜色对比度: 金色文字在米色背景上 ≥ 4.5:1

## 组件变更清单

| 组件 | 操作 | 说明 |
|------|------|------|
| `HeroSection.tsx` | 修改 | 移除 CTA 按钮和 trustLine |
| `HomeEntryCards.tsx` | 新建 | 三入口卡片组件 |
| `DailyLessonPreview.tsx` | 新建 | 日课预览卡片（服务端组件） |
| `DailyLessonEntrySection.tsx` | 修改 | 集成日课预览卡片 |
| `TrustSection.tsx` | 修改 | 移除底部 4 步流程 |
| `page.tsx` | 修改 | 区块重排，移除 ScenarioSection/HowItWorksSection/UserReviews/SEO长文 |
| `ScenarioSection.tsx` | 不删除 | 保留文件，仅从首页移除引用 |
| `HowItWorksSection.tsx` | 不删除 | 保留文件，仅从首页移除引用 |
| `UserReviews.tsx` | 不删除 | 保留文件，仅从首页移除引用 |
| `StartDivinationButton.tsx` | 不变 | 可能被三入口卡片复用 |

## i18n 新增文案

需要在 `messages/zh.json`、`messages/en.json`、`messages/zh-TW.json` 的 `Home` 命名空间新增：

```json
{
  "entryDivineTitle": "占卜问道",
  "entryDivineDesc": "心中有惑？让卦象为你指引",
  "entryDivineCta": "开始摇卦",
  "entryDailyTitle": "每日智慧",
  "entryDailyDesc": "每天一则古典智慧，静心养性",
  "entryDailyCta": "今日智慧",
  "entryHexagramsTitle": "六十四卦",
  "entryHexagramsDesc": "完整图鉴，系统了解易经",
  "entryHexagramsCta": "浏览卦典",
  "dailyPreviewCta": "阅读今日智慧 →"
}
```
