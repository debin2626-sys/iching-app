# 51yijing 双站分层架构：.cn 学习站上线记录

| 字段 | 值 |
|------|-----|
| **上线时间** | 2026-05-29 (PR #3)，2026-06-01 (nginx .cn server block + 修复) |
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
- **URL 结构**: `https://51yijing.cn/path` (无 locale 前缀，强制 zh，通过 middleware rewrite)
- **用途**: 国内用户，符合 ICP 合规要求
- **不含**: /divine, /auth, /account, /pricing, /result → 返回 404

## 部署架构（2026-06-01 确认）

```
51yijing.cn → 腾讯云 CDN → Nginx (VM:443) → PM2 (localhost:3000)
```

**关键修正**: 早期文档曾标注 Vercel 部署，实际为**自托管**在同一台 Ubuntu VM。

### Nginx 部署架构
- `/etc/nginx/sites-enabled/iching-app` 包含 5 个 server 块：
  1. HTTP: www.51yijing.com → 301 HTTPS
  2. HTTP: 51yijing.com → 301 HTTPS
  3. HTTP: 51yijing.cn + www.51yijing.cn → 301 HTTPS （2026-06-01 新增）
  4. HTTPS: www.51yijing.com → 301 到 51yijing.com
  5. HTTPS: 51yijing.com — 主站（反代 → localhost:3000）
  6. HTTPS: 51yijing.cn + www.51yijing.cn — 学习站（反代 → localhost:3000，2026-06-01 新增）

### 关键设计
- .cn TLS 由腾讯云 CDN 终结，VM nginx 的 ssl 复用 51yijing.com 证书
- nginx `proxy_set_header Host $host` 透传 CDN 原始 Host，middleware 据此检测 .cn
- .com 和 .cn 共享同一个 Next.js 进程 (PM2端口3000)
- .cn nginx location `/` 不注入 Baidu/Clarity 追踪（与 .com 不同）

### 回滚方案
- 备份文件: `/etc/nginx/sites-available/iching-app.backup.20260601`
- 代码回滚: `git revert HEAD~1` 或 checkout 之前 main 的 commit

## 架构决策

### 1. Host-Based 路由 (middleware.ts)

使用 `request.headers.get('host')` 区分 .cn 和 .com 流量。

**决策依据**: 双站共用一个代码库部署。Host 检测比子路径检测更可靠，且对 .com 用户零影响。

**核心逻辑**:
```typescript
const isCn = host === '51yijing.cn' || host === 'www.51yijing.cn';
if (isCn) {
  // 1) 功能路由 → 404
  // 2) API/SEO 路由 → next() + headers
  // 3) /zh-TW, /en → 301 到 /
  // 4) /zh 开头 → next() + headers
  // 5) 其他 → rewrite 到 /zh (地址栏保持 .cn origin)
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

### 5. 代码修复（2026-06-01 部署中发现并修复）

| 问题 | 修复 |
|------|------|
| `lib/seo.ts` 顶层 `import { headers } from 'next/headers'` 导致 Client Component 构建失败 | 拆分出 `lib/server-seo.ts`，seo.ts 只保留纯数据/常量 |
| middleware 对 .cn 非 `/zh` 路径直接 `NextResponse.next()` 导致 404 | 改为 rewrite 到 `/zh` 前缀 |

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
| `src/lib/server-seo.ts` | Server-only SEO helper（2026-06-01 新增） |

### 修改文件
| 文件 | 改动 |
|------|------|
| `next.config.ts` | 加 allowedDevOrigins + images.domains |
| `src/middleware.ts` | 加 .cn host 检测、路由屏蔽、header 注入、rewrite 到 /zh |
| `src/lib/seo.ts` | 加 CN_SITE_URL; 移除 getSiteHost()/getCanonicalUrl() 到 server-seo.ts |
| `src/components/seo/JsonLd.tsx` | 加 StudySiteJsonLd 导出; 移除 unused getSiteHost import |
| `src/app/[locale]/hexagrams/[id]/page.tsx` | 加 renderMode 检测，study 模式渲染 StudyTemplate |
| `src/app/[locale]/layout.tsx` | 加 BaiduPush 组件 |
| `/etc/nginx/sites-enabled/iching-app` | 新增 .cn server block（80 + 443） |

### 未修改文件（.com 现状完全不变）
- `src/app/sitemap.ts` — .com sitemap 不变
- `src/app/[locale]/divine/` — 无变动
- `src/app/[locale]/auth/`, `/account/`, `/pricing/` — 无变动
- `src/app/[locale]/layout.tsx` — 仅加一行 import + 一个组件

## 环境变量

### 运行时必需（已配置于 `.env.production` 和 `.env`）
- `DATABASE_URL` — Neon PostgreSQL
- `NEXTAUTH_SECRET` / `NEXTAUTH_URL`
- `DEEPSEEK_API_KEY`
- `OPENAI_API_KEY`
- `RESEND_API_KEY`

### 脚本必需（运行时不需要，但在 `.env` 中预留）
- `BAIDU_PUSH_TOKEN` — 百度站长平台主动推送 token（需从百度站长后台获取）
- `INDEXNOW_KEY` — IndexNow API key（运行 `npx tsx scripts/indexnow.ts` 自动生成）

脚本用法：
```bash
# 百度推送
BAIDU_PUSH_TOKEN=your_token npx tsx scripts/baidu-push.ts

# IndexNow
INDEXNOW_KEY=your_key npx tsx scripts/indexnow.ts
```

进程环境由 PM2 从 `process.env` 读取（使用 `.env` / `.env.local` / `.env.production`）。

## 验证清单

### 验收结果（2026-06-01 全部通过）

| 测试 | 预期 | 实际 |
|------|------|------|
| `curl -sI https://51yijing.cn/` | 200 + study mode | ✅ 200, x-render-mode:study, x-middleware-rewrite:/zh/ |
| `curl -sI https://51yijing.cn/hexagrams/1` | 200 + study mode | ✅ 200, x-render-mode:study, title: 乾卦 第1卦 \| 易经学习 51yijing.cn |
| `curl -sI https://51yijing.cn/divine` | 404 | ✅ 404 |
| `curl -sI https://51yijing.cn/account` | 404 | ✅ 404 |
| `curl -sI https://51yijing.cn/sitemap_cn.xml` | 200 + XML | ✅ 200 |
| `curl -sI https://51yijing.com/hexagrams/1` | 308 redirect (as before) | ✅ 308 → /zh/hexagrams/1 |

### SEO 待办
- [ ] sitemap_cn.xml 可访问且内容正确 ✅
- [ ] 百度站长验证文件就位
- [ ] Bing 站长验证文件就位
- [ ] IndexNow key 文件可访问
- [ ] canonical URL 正确（.cn pages → 51yijing.cn）
- [ ] .com 页面 hreflang 不受影响 ✅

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
