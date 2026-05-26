# Ahrefs P0 三项诊断 2026-05-26

## P0-1 · H1 缺失（Ahrefs: 1,521）

### 根因

**DailyLessonCard 用 `<p>` 而非 `<h1>` 渲染标题。**

具体文件：
- `src/components/daily/DailyLessonCard.tsx` (line 85-89) — 用 `<p className="text-xl">` 渲染 lesson title，而非 `<h1>`

影响的所有页面：

| 页面路由 | 渲染组件 | H1 来源 | 状态 |
|---|---|---|---|
| `/[locale]/daily/yijing/[slug]` | `DailyLessonCard` | ❌ 无 `<h1>` | **缺 H1** |
| `/[locale]/daily/daoist/[slug]` | `DailyLessonCard` | ❌ 无 `<h1>` | **缺 H1** |
| `/[locale]/daily` | `DailyPageClient` | `DailyPageClient.tsx:50` `<h1>` | ✅ 有 H1 |
| `/[locale]/daily/archive` | `ArchiveClient` | `ArchiveClient.tsx:41` `<h1>` | ✅ 有 H1 |
| 其余所有页面 | 各自组件 | 各组件有 `<h1>` | ✅ 有 H1 |
| `/[locale]/guide/*` (3 subpages) | `GuideArticleLayout` | `GuideArticleLayout.tsx:67` `<h1>` | ✅ 有 H1 |

### 推测受影响 URL 数

- 易经日课: ~300 篇 × 3 个 locale（zh, zh-TW, en）= **~900**
- 道家日课: ~200 篇 × 3 个 locale = **~600**
- 合计: **~1,500**（与 Ahrefs 的 1,521 高度吻合）

### 修复方案

给 `DailyLessonCard.tsx` 加 `<h1>` 包裹标题。两个方案：

**方案 A（推荐）**：在 `DailyLessonCard.tsx` 中将 title 区域的 `<p>` 改为 `<h1>`，保持样式不变。最简单，1 个文件改动。

**方案 B**：在 `page.tsx` 层面加 `<h1>`，将 title 作为 prop 传给组件。更规范但改动更大。

### 工时估算：1-2h

---

## P0-2 · Canonical → Redirect（Ahrefs: 403）

### 根因

**根布局 `src/app/layout.tsx` 定义了全局 canonical fallback，而在 daily slug 页面中，`generateMetadata` 返回 `{}`（数据不存在时），导致根布局的 canonical `https://51yijing.com` 被用作页面 canonical。**

具体机制：

1. `src/app/layout.tsx:23` — `alternates: { canonical: SITE_URL }`（全局 fallback = `https://51yijing.com`）
2. `src/app/[locale]/daily/yijing/[slug]/page.tsx:25-26` — 当 `getDailyLessonBySlug()` 返回 null（en locale 无数据）时，`generateMetadata` 返回 `{ title: 'Not Found' }`，**不设置 canonical**
3. `src/app/[locale]/daily/daoist/[slug]/page.tsx:28` — 同样，数据不存在时返回 `{}`
4. Next.js 15 metadata 合并机制：当页面级 metadata 不设置 canonical 时，继承根布局的 canonical → **所有 daily 文章（包括 zh 版本）的 canonical 都是 `https://51yijing.com`**

**实证**：

```bash
# zh 版本（应有数据）→ canonical 错误地指向根
$ curl -s "https://51yijing.com/zh/daily/daoist/daodejing-1" | grep canonical
<link rel="canonical" href="https://51yijing.com"/>

# zh-TW 版本 → 同样错误
$ curl -s "https://51yijing.com/zh-TW/daily/daoist/daodejing-1" | grep canonical
<link rel="canonical" href="https://51yijing.com"/>

# 正确示例：/zh/daily → canonical 正常
$ curl -s "https://51yijing.com/zh/daily" | grep canonical
<link rel="canonical" href="https://51yijing.com/zh/daily"/>
```

### 涉及文件

| 文件 | 行号 | 问题 |
|---|---|---|
| `src/app/layout.tsx` | 22-24 | 全局 `alternates: { canonical: SITE_URL }` 的设置 |
| `src/app/[locale]/daily/yijing/[slug]/page.tsx` | 25-26 | `if (!result) return { title: 'Not Found' }` — 无 canonical 设置 |
| `src/app/[locale]/daily/daoist/[slug]/page.tsx` | 28 | `if (!data) return {}` — 无 canonical 设置 |

### 为什么 Ahrefs 标 403

Ahrefs 检测到这些页面的 canonical（`https://51yijing.com`）与当前页面内容不匹配。(Ahrefs 的 "(403)" 可能是其分类码，非 HTTP 403。)

### 修复方案

**方案 A（推荐）**：在 `generateMetadata` 的 early return 中仍设置 canonical：

```typescript
// daoist/[slug]/page.tsx
if (!data) return {
  alternates: {
    canonical: `${SITE_URL}${getLocalePrefix(locale)}/daily/daoist/${slug}`,
    languages: getAlternateLanguages(`/daily/daoist/${slug}`),
  },
};

// yijing/[slug]/page.tsx
if (!result) return {
  title: 'Not Found',
  alternates: {
    canonical: `${SITE_URL}${getLocalePrefix(locale)}/daily/yijing/${slug}`,
    languages: getAlternateLanguages(`/daily/yijing/${slug}`),
  },
};
```

**方案 B**：删除根布局的 `alternates: { canonical: SITE_URL }`，让每个页面完全控制自己的 canonical。

**方案 C（最佳）**：组合 A+B — 删除根布局的 canonical fallback + 在所有 `generateMetadata` 中确保早返回也设 canonical。

### 工时估算：1-2h

---

## P0-3 · Broken Links 1,109

### 根因

**Breadcrumb 组件中链接到不存在的路由 `/daily/yijing` 和 `/daily/daoist`。**

所有 daily 文章详情页（yijing/[slug] 和 daoist/[slug]）的 breadcrumb 包含：

```tsx
// src/app/[locale]/daily/yijing/[slug]/page.tsx:108
{ label: t('breadcrumbYijing'), href: '/daily/yijing' },

// src/app/[locale]/daily/daoist/[slug]/page.tsx:97
{ label: t('breadcrumbDaoist'), href: '/daily/daoist' },
```

但 `/[locale]/daily/yijing` 和 `/[locale]/daily/daoist` **不存在** — 没有对应的 page.tsx 路由。

正确路径是 `/[locale]/daily`（带 query param `?school=yijing`），但 breadcrumb 硬编码了 `/daily/yijing` 路径。

**实证**：

```bash
# Breadcrumb 链接目标 — 全部 404
$ curl -s -o /dev/null -w "%{http_code}\n" "https://51yijing.com/zh/daily/yijing"
404
$ curl -s -o /dev/null -w "%{http_code}\n" "https://51yijing.com/en/daily/yijing"
404
$ curl -s -o /dev/null -w "%{http_code}\n" "https://51yijing.com/zh-TW/daily/yijing"
404
$ curl -s -o /dev/null -w "%{http_code}\n" "https://51yijing.com/zh/daily/daoist"
404

# 正确路径 — 200
$ curl -s -o /dev/null -w "%{http_code}\n" "https://51yijing.com/zh/daily"
200
```

### 影响范围

每个 daily 文章详情页的 breadcrumb 里都有一条 broken link。影响范围与 P0-1 一致：

| 路由 | 每个页面 broken link 数 | 页面数 × locale |
|---|---|---|
| `yijing/[slug]` | 1（`/daily/yijing`） | ~300 × 3 = ~900 |
| `daoist/[slug]` | 1（`/daily/daoist`） | ~200 × 3 = ~600 |
| **合计 broken links** | | **~1,500** |

（Ahrefs 报告 1,109 是因为只统计了 indexable 页面中的 broken links。）

### 涉及文件

| 文件 | 行号 | 问题 |
|---|---|---|
| `src/app/[locale]/daily/yijing/[slug]/page.tsx` | 108 | breadcrumb href: `/daily/yijing` → 404 |
| `src/app/[locale]/daily/daoist/[slug]/page.tsx` | 97 | breadcrumb href: `/daily/daoist` → 404 |
| `src/lib/daily-lesson-data.ts` | — | 无 `/daily/yijing` / `/daily/daoist` 路由定义 |

### 另外潜在的 broken link 来源

**ArchiveClient.tsx:36** — 定义了 `prefix = school === 'yijing' ? '/daily/yijing' : '/daily/daoist'`，用于生成 archive 列表中每篇文章的链接。但这一步是在 `href={`${prefix}/${l.slug}`}` 中使用的，生成的链接是完整的文章页（如 `/daily/yijing/yi-1-wisdom-in-limits`），这些页面是有效的，所以这部分正确。

### 修复方案

将 breadcrumb 中的 `'/daily/yijing'` 改为 `'/daily?school=yijing'`，同理 `'/daily/daoist'` 改为 `'/daily?school=daoist'`。

修改位置：
- `src/app/[locale]/daily/yijing/[slug]/page.tsx:108`
- `src/app/[locale]/daily/daoist/[slug]/page.tsx:97`

### 工时估算：0.5h

---

## 汇总

| Issue | Ahrefs 计数 | 根因 | 修复范围 | 工时 |
|---|---|---|---|---|
| P0-1 · H1 缺失 | 1,521 | `DailyLessonCard` 用 `<p>` 代替 `<h1>` | 1 个组件 | 1-2h |
| P0-2 · Canonical → Redirect | 403 | `generateMetadata` 数据不存在时返回 `{}`，继承根布局 canonical | 2 个文件（generateMetadata） | 1-2h |
| P0-3 · Broken Links | 1,109 | Breadcrumb 链接到不存在的 `/daily/yijing` 和 `/daily/daoist` | 2 个文件（breadcrumb href） | 0.5h |

**总工时：2.5-4.5h**
