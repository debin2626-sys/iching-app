# GA4 (not set) 48 诊断报告

> 诊断日期: 2026-05-17 | 纯诊断阶段,不动代码

---

## 一、GA4 SDK 初始化代码分析

### GA 实现文件路径

```
src/components/analytics/GoogleAnalytics.tsx   ← 核心 GA SDK 加载
src/lib/analytics.ts                            ← 自定义事件跟踪
src/app/layout.tsx                              ← GA 组件注入处
```

### 完整代码 (GoogleAnalytics.tsx)

```tsx
"use client";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function RouteChangeTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!GA_ID || typeof window.gtag !== "function") return;
    const url = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");
    window.gtag("config", GA_ID, { page_path: url });
  }, [pathname, searchParams]);

  return null;
}

export default function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production" || !GA_ID) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { page_path: window.location.pathname });
        `}
      </Script>
      <Suspense fallback={null}>
        <RouteChangeTracker />
      </Suspense>
    </>
  );
}
```

### 注入点 (src/app/layout.tsx)

```tsx
export default async function RootLayout({ children }) {
  const locale = await getLocale();
  // ...
  return (
    <html lang={lang}>
      <body>
        <GoogleAnalytics />    ← 正确！在 root layout
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

---

## 二、已有实现评估

| 检查项 | 当前实现 | 结论 |
|--------|---------|------|
| strategy | `afterInteractive` ✅ | 正确 |
| `send_page_view` | 首次加载用 `page_path: window.location.pathname` | "隐式"传了 page_path，等价于 send_page_view |
| SPA 路由变化 | `RouteChangeTracker` 监听 `usePathname + useSearchParams` ✅ | 正确 |
| 在 root layout 还是 [locale] layout? | root layout ✅ | 正确，不受 middleware 308 影响 |
| consent mode v2 | 未实现 ❌ | 虽然不影响 (not set)，但不合规 |
| cookieDomain | 未显式设 `cookie_domain` | 默认 auto，通常没问题 |

---

## 三、Middleware 308 链路检查

```
curl -I https://51yijing.com/hexagrams
→ 308 Permanent Redirect
→ location: /zh/hexagrams
→ set-cookie: NEXT_LOCALE=zh; Path=/; SameSite=lax
→ 无其他 Set-Cookie
```

**结论:** middleware 308 redirect 链路干净，不会吞 GA cookie。

---

## 四、(not set) 48 根因分析

### 🔴 最可能的根因: GA4 SDK 初始化缺少 `send_page_view: true`

仔细看当前的 gtag config:

```js
gtag('config', '${GA_ID}', { page_path: window.location.pathname });
```

**默认行为:** `gtag('config')` 默认发送 `page_view` 事件，但如果你传了 `page_path` 而没有显式设 `send_page_view: true`，GA4 在某些版本中可能不会自动发送 page_view。最佳实践是：

```js
gtag('config', '${GA_ID}', { 
  page_path: window.location.pathname,
  send_page_view: true     // ← 显式确保发送
});
```

但更关键的是——**用户首次访问**的流程：

1. 用户访问 `https://51yijing.com/hexagrams`
2. → Nginx 或 middleware 308 redirect 到 `/zh/hexagrams`
3. → 浏览器加载 `/zh/hexagrams` 页面
4. → GA SDK 初始化，发送第一次 `page_view`
5. → 此时 `document.referrer` 是 `https://51yijing.com/hexagrams`（上一步的 308 redirect 地址而非搜索引擎/社交媒体来源）

这种情况下，(not set) 出现在 `source / medium` 维度的 48 小时回溯中。

### 🟡 第二个可能根因: 缺少 consent mode setup

GDPR/ePrivacy 合规地区用户可能 gtag 在 `denied` 状态下加载，没有正确传递 `ad_storage` / `analytics_storage` 同意状态。

GA4 在 consent denied 模式下不会设置 `_ga` cookie，导致跨页面访问时用户无法被关联回第一次点击的来源。

### 🟡 第三个可能根因: 客户端导航的 page_view 没有含 referrer

`RouteChangeTracker` 在 SPA 导航时调用 `gtag('config', ..., { page_path })` 只传了 `page_path`，没有传 `page_referrer`。GA4 客户端导航默认不会自动获取当前页面 referrer，导致 SPA 导航的 page_view 中 `source / medium = (not set)`。

---

## 五、修复建议 (优先级排序)

| 优先级 | 修复项 | 改动范围 | 预期效果 |
|--------|--------|---------|---------|
| 🔴 P0 | gtag config 加上 `send_page_view: true` + `page_referrer: document.referrer` | `GoogleAnalytics.tsx` 改 1 行 | 解决首次 page_view 可能丢失的问题 |
| 🟡 P1 | SPA 导航 page_view 加上 `page_referrer` | `RouteChangeTracker` 传 `page_referrer: document.referrer` | 减少 SPA 导航的 (not set) 比例 |
| 🟡 P2 | 添加 consent mode v2 基本实现 | 新增 consent banner + `gtag('consent', 'default', {...})` | 确保 consent denied 状态下也能追踪聚合数据 |
| ⚪ P3 | 显式设置 `cookie_domain: '51yijing.com'` | config 中加 `cookie_domain` | 防止跨 www 子域名时 cookie 丢失 |

### 推荐立即修:
```
GoogleAnalytics.tsx line 38-39: 改为
gtag('config', '${GA_ID}', { 
  page_path: window.location.pathname,
  send_page_view: true
});

RouteChangeTracker: 改为
window.gtag('config', GA_ID, { 
  page_path: url,
  page_referrer: document.referrer 
});
```
