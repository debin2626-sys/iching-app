# Hreflang / Canonical 全站审计报告

> 诊断日期: 2026-05-17 | 纯诊断阶段,不动代码

---

## 一、路由覆盖总表 (28 个 page.tsx)

| # | 路由 | generateMetadata? | Canonical | Hreflang | 状态 |
|---|------|-------------------|-----------|----------|------|
| 1 | / | ✅ | ✅ | ✅ | 正常 |
| 2 | /about | ✅ | ✅ | ✅ | 正常 |
| 3 | /contact | ✅ | ✅ | ✅ | 正常 |
| 4 | /daily | ✅ | ✅ | ✅ | 正常 |
| 5 | /daily/archive | ✅ | ✅ | ✅ | 正常 |
| 6 | /daily/daoist/[slug] | ✅ | ✅ | ✅ | 正常 |
| 7 | /daily/yijing/[slug] | ✅ | ✅ | ✅ | 正常 |
| 8 | /divination | ✅ | ✅ | ✅ | 正常 |
| 9 | /divine | ✅ | ✅ | ✅ | 正常 (手动 zh-Hans/zh-Hant) |
| 10 | /divine/meditation | ✅ | ✅ | ✅ | 正常 |
| 11 | /features | ✅ | ✅ | ✅ | 正常 |
| 12 | /guide | ✅ | ✅ | ✅ | 正常 |
| 13 | /guide/changing-lines | ✅ | ✅ | ✅ | 正常 |
| 14 | /guide/how-to-divine | ✅ | ✅ | ✅ | 正常 |
| 15 | /guide/what-is-iching | ✅ | ✅ | ✅ | 正常 |
| 16 | /hexagrams | ✅ | ✅ | ✅ | 正常 |
| 17 | /hexagrams/[id] | ✅ | ✅ | ✅ | 正常 |
| 18 | /history | ✅ | ✅ | ✅ | 正常 |
| 19 | /privacy | ✅ | ✅ | ✅ | 正常 |
| 20 | /profile | ✅ | ✅ | ✅ | 正常 |
| 21 | /report | ✅ | ✅ | ✅ | 正常 |
| 22 | /result | ✅ | ❌ | ❌ | **有问题 #1** |
| 23 | /scenarios | ✅ | ✅ | ✅ | 正常 |
| 24 | /scenarios/[scene] | ✅ | ✅ | ✅ | 正常 |
| 25 | /settings | ✅ | ✅ | ✅ | 正常 |
| 26 | /terms | ✅ | ✅ | ✅ | 正常 |
| 27 | /auth | ❌ | ❌ | ❌ | **有问题 #2** |
| 28 | /auth/migrate | ❌ | ❌ | ❌ | **有问题 #2** |

### 统计

| 指标 | 数量 |
|------|------|
| 总页面 | 28 |
| 正常 (canonical + hreflang) | 25 |
| 有问题 | 3 |
| 有 generateMetadata | 26 |
| 无 metadata 导出 | 2 |

---

## 二、问题明细

### 问题 #1 — `/result` 页面缺少 canonical + hreflang

**文件:** `src/app/[locale]/result/page.tsx`

`generateMetadata` 有实现，但只返回了 `title` + `description` + `robots: noindex`，**没有 `alternates` 属性**。

```ts
export async function generateMetadata({ params }): Promise<Metadata> {
  return {
    title: ...,
    description: ...,
    robots: { index: false, follow: true },  // ← 故意 noindex 但忘了加 canonical/languages
  };
}
```

**curl 验证:** `/zh/result` — 线上不会渲染（需要占卜后才有内容），但影响 sitemap 中的 URL。

**修复建议:** 在 generateMetadata 中添加 `alternates: { canonical, languages: getAlternateLanguages('/result') }`，引用 `@/lib/seo` 工具函数。

---

### 问题 #2 — `auth` / `auth/migrate` 页面无 metadata 导出

**文件:**
- `src/app/[locale]/auth/page.tsx` — `"use client"` 纯客户端组件，无 `generateMetadata`
- `src/app/[locale]/auth/migrate/page.tsx` — 同样无 metadata

**线上表现 (curl 验证):**
```
<link rel="canonical" href="https://51yijing.com"/>   ← 继承 root layout，错误！
```
- canonical 指向 `https://51yijing.com`（根域名），实际应该是 `https://51yijing.com/zh/auth`
- 完全无 hreflang link

**根因:** 这两个页面没有 `generateMetadata`，继承自 root layout (`src/app/layout.tsx`) 的静态 metadata:
```ts
// root layout
export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,  // = https://51yijing.com
  },
  // 没有 languages 属性
};
```

**修复建议 (二选一):**
1. 添加 `generateMetadata` 导出发 canonical + hreflang（推荐）
2. 或在 root layout 的 metadata 中补上默认 languages

---

## 三、全局 Bug — `zh` hreflang URL 没有 `/zh` 前缀

**问题文件:** `src/lib/seo.ts`

```ts
export function getAlternateLanguages(path: string = '') {
  return {
    'zh': `${SITE_URL}${path}`,           // ← BUG: 应该是 /zh${path}
    'zh-TW': `${SITE_URL}/zh-TW${path}`,
    'en': `${SITE_URL}/en${path}`,
    'x-default': `${SITE_URL}${path}`,     // ← 这个正确
  };
}
```

**线上验证 (已确认):**

| 当前页面 | hreflang zh 指向 | 正确值 |
|----------|-----------------|--------|
| `/zh/hexagrams` | `https://51yijing.com/hexagrams` | `https://51yijing.com/zh/hexagrams` |
| `/zh/guide` | `https://51yijing.com/guide` | `https://51yijing.com/zh/guide` |
| `/zh/about` | `https://51yijing.com/about` | `https://51yijing.com/zh/about` |
| (所有其他页面都是同样问题) | ... | ... |

**影响:** Google 看到 `hreflang="zh"` 的 `href` 指向无 locale 前缀的 URL（如 `/hexagrams`），而该 URL 会 308 redirect 到 `/zh/hexagrams`，这是不规范的——hreflang href 应该是最终 canonical URL 本身，不应通过重定向。

**修复方法:** 将 `getAlternateLanguages` 中 `'zh'` 改为 `${SITE_URL}/zh${path}`。

---

## 四、其他值得注意的不一致

### 4.1 /divine 页面手动使用 zh-Hans/zh-Hant

`/divine` 页面的 hreflang 手动写了 `zh-Hans` / `zh-Hant`（而非通用的 `zh` / `zh-TW`），且 `x-default` 也指向 `/zh/divine`（而非 root）。

这本身没错——`zh-Hans` 和 `zh-Hant` 是更语义化的 locale code。但和其他页面不一致（其他页面用 `zh` / `zh-TW`）。Google 两种都支持，不构成 bug。**不需要修，但 devon 知悉即可。**

### 4.2 root layout canonical = SITE_URL

root layout 的 canonical 设为 `https://51yijing.com`（不带 locale 前缀），这在上面的 auth 问题中有体现。其他有 `generateMetadata` 的页面会覆盖这个值，所以只有 auth 受影响。

### 4.3 /auth 页面 canonical 错误

`/auth` 页面 canonical 为 `https://51yijing.com`（无 locale、无 path 前缀），Google 会把它和首页混淆。**需要修。**

---

## 五、修复优先级

| 优先级 | 问题 | 修复成本 |
|--------|------|---------|
| 🔴 P0 | `getAlternateLanguages` 中 zh 路径缺 `/zh` 前缀 | 改 1 行 |
| 🔴 P0 | `/result` 补 canonical + hreflang | 加 3 行 |
| 🟡 P1 | `/auth` + `/auth/migrate` 补 generateMetadata | 每个文件加 ~15 行 |
| ⚪ P3 | `sitemap.ts` 的 `buildAlternates` 中 x-default 指向 `/zh${path}`（和 seo.ts 不一致） | 确认是否需统一 |
