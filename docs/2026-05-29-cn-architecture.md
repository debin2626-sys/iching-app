# 51yijing 双站分层架构：.cn 学习站上线记录

| 字段 | 值 |
|------|-----|
| **上线时间** | 2026-05-29 |
| **ICP 备案号** | 吉ICP备2026003885号-1 (通过日期: 2026-04-29) |
| **域名** | https://51yijing.cn |
| **站长** | 郭郭 / Devon |

## 架构定位

### .com (海外, 现状)
- **完整功能站**: 占卜、解读、账户、定价
- **URL 结构**: `https://51yijing.com/{locale}/path` (locale: zh, zh-TW, en)
- **用途**: 全球用户，全功能访问

### .cn (国内, 本次启动)
- **简中学习站**: 仅学习内容（卦辞、白话翻译、心理学映射）
- **URL 结构**: `https://51yijing.cn/path` (无 locale 前缀，强制 zh)
- **用途**: 国内用户，符合 ICP 合规要求
- **不含**: /divine, /auth, /account, /pricing, /result → 返回 404

## 架构决策

### 1. Host-Based 路由 (middleware.ts)

使用 `request.headers.get('host')` 区分 .cn 和 .com 流量。

**决策依据**: 双站共用一个代码库部署。Host 检测比子路径检测更可靠，且对 .com 用户零影响。

**核心逻辑**:
```typescript
const isCn = host === '51yijing.cn' || host === 'www.51yijing.cn';
if (isCn) {
  // 1) 功能路由 → 404
  // 2) 非 zh locale → 301 到 /
  // 3) 注入 x-render-mode: study, x-site-host: cn headers
}
```

### 2. x-render-mode Header

middleware 注入 `x-render-mode` header，下游组件/页面通过 `headers()` API 读取，决定渲染模式。

- `study` → 渲染 `<StudyTemplate>`（三段式学习模板）
- `full` → 渲染现有完整内容（.com 行为不变）

### 3. StudyTemplate 组件

路径: `src/components/study/StudyTemplate.tsx`

三段式学习布局:
1. **原文（卦辞）** — 古典文言
2. **白话翻译** — 语体文
3. **心理学映射** — 占位（TODO，后续填充）

底部 CTA → 跳转 .com 占卜:
- 文案: "想用这一卦做今日决策？访问 .com 体验完整占卜 →"
- 链接: `https://51yijing.com/zh/divine?utm_source=cn&utm_medium=cta&utm_campaign=study_to_divine`

### 4. 双站 SEO

- **Canonical**: .cn 页面 self-canonical → `https://51yijing.cn/path`
- **Hreflang**: .cn 阶段 1 **不输出** hreflang（等 6/3 合并后双向互链）
- **SameAs**: JSON-LD 中 .cn ↔ .com 互引用
- **Sitemap**: 新增 `sitemap_cn.xml` 独立生成器，不含功能路由
- **百度推送**: 客户端 `BaiduPush.tsx` 组件 + 服务端 `scripts/baidu-push.ts`
- **IndexNow**: `scripts/indexnow.ts` 自动提交

## 文件清单

### 新增文件
| 文件 | 用途 |
|------|------|
| `src/components/study/StudyTemplate.tsx` | .cn 学习模板组件（含内联 CTA） |
| `src/components/seo/BaiduPush.tsx` | 百度自动推送客户端组件 |
| `src/app/sitemap_cn.xml/route.ts` | .cn 独立 sitemap 生成器 |
| `scripts/baidu-push.ts` | 百度主动推送脚本 |
| `scripts/indexnow.ts` | IndexNow 推送脚本 |
| `public/bing-site-auth.xml` | Bing 站长验证（占位，待 Devon 填充） |
| `public/baidu-verify-placeholder.txt` | 百度站长验证（占位，待 Devon 填充） |
| `docs/2026-05-29-cn-architecture.md` | 本文档 |

### 修改文件
| 文件 | 改动 |
|------|------|
| `next.config.ts` | 加 allowedDevOrigins + images.domains |
| `src/middleware.ts` | 加 .cn host 检测、路由屏蔽、header 注入 |
| `src/lib/seo.ts` | 加 getSiteHost(), CN_SITE_URL, 双站 canonical |
| `src/components/seo/JsonLd.tsx` | 加 StudySiteJsonLd 导出 |
| `src/app/[locale]/hexagrams/[id]/page.tsx` | 加 renderMode 检测，study 模式渲染 StudyTemplate |
| `src/app/[locale]/layout.tsx` | 加 BaiduPush 组件 |
| `.env.example` | 加 BAIDU_PUSH_TOKEN, INDEXNOW_KEY |

### 未修改文件（.com 现状完全不变）
- `src/app/sitemap.ts` — .com sitemap 不变
- `src/app/[locale]/divine/` — 无变动
- `src/app/[locale]/auth/`, `/account/`, `/pricing/` — 无变动
- `src/app/[locale]/layout.tsx` — 仅加一行 import + 一个组件

## 验证清单

### 部署后立即验证
1. `curl -I https://51yijing.cn/` → 200, x-render-mode: study, x-site-host: cn
2. `curl -I https://51yijing.cn/hexagrams/1` → 200, study mode
3. `curl -I https://51yijing.cn/divine` → 404
4. `curl -I https://51yijing.com/zh/divine` → 200 (echo)
5. `curl -I https://51yijing.com/en` → 200 (echo)

### SEO 验证
- [ ] sitemap_cn.xml 可访问且内容正确
- [ ] 百度站长验证文件就位
- [ ] Bing 站长验证文件就位
- [ ] IndexNow key 文件可访问
- [ ] canonical URL 正确
- [ ] .com 页面 hreflang 不受影响

## 后续计划

### 2026-06-03: 301 重定向
将 .com 学习路径逐步 301 到 .cn:
- `/zh/hexagrams/*` → `https://51yijing.cn/hexagrams/*`
- `/zh/yijing/*` → `https://51yijing.cn/yijing/*`
- `/zh/daoist/*` → `https://51yijing.cn/daoist/*`
- `/zh/daily/*` → `https://51yijing.cn/daily/*`

同时开启 .cn ↔ .com 双向 hreflang 互链。

### 待填充内容（Devon / 郭郭提供）
1. 百度站长验证 token（从百度站长后台 → .cn 站点 → 主动推送 → token）
2. 百度站长 HTML 验证文件名和内容
3. Bing 站长 BingSiteAuth.xml 实际内容

### 关联文档
- [Ahrefs P0 诊断](./2026-05-26-ahrefs-p0-diagnosis.md) — 前序 SEO 审计
- [合规铁律](./2026-04-21-compliance.md) — 主站零价格政策
