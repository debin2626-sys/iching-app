import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const SCHOOL_LABELS: Record<string, string> = {
  yijing: '易经',
  daoist: '道家',
  all: '精选',
}

function renderPage(opts: {
  status: number
  icon: string
  title: string
  body: string
  ctaText?: string
  ctaHref?: string
  /** 仅对"首次验证成功"页面触发 email_verified 事件；不复用(already verified)不计 */
  trackVerified?: boolean
}): NextResponse {
  const { status, icon, title, body, ctaText, ctaHref, trackVerified } = opts
  const cta =
    ctaText && ctaHref
      ? `<a href="${ctaHref}" class="btn">${ctaText}</a>`
      : ''
  // 仅状态 200 且首次验证成功页面注入 GA（email_verified）。其余页面(400/404/500/重复验证)不上报。
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  const analyticsSnippet =
    status === 200 && trackVerified && gaId
      ? `<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}', { send_page_view: false });
gtag('event', 'email_verified', { source: 'daily_email' });
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`
      : ''
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} - 51yijing.com</title>
<style>
* { box-sizing: border-box; }
body {
font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
background: linear-gradient(135deg, #f7f3e9 0%, #ede4d0 100%);
color: #3a2e1a;
margin: 0;
padding: 16px;
min-height: 100vh;
display: flex;
align-items: center;
justify-content: center;
}
.card {
max-width: 480px;
width: 100%;
padding: 48px 32px;
background: #ffffff;
border-radius: 16px;
box-shadow: 0 8px 32px rgba(139, 105, 20, 0.12);
text-align: center;
}
.icon { font-size: 64px; line-height: 1; margin-bottom: 20px; }
h1 { font-size: 24px; font-weight: 600; margin: 0 0 16px; color: #8b6914; }
p { font-size: 15px; line-height: 1.7; color: #555; margin: 0 0 8px; }
.btn {
display: inline-block;
margin-top: 28px;
padding: 12px 28px;
background: #8b6914;
color: #ffffff;
text-decoration: none;
border-radius: 8px;
font-size: 15px;
font-weight: 500;
transition: background 0.2s;
}
.btn:hover { background: #6f5210; }
.footer { margin-top: 32px; font-size: 12px; color: #999; }
</style>
</head>
<body>
<div class="card">
<div class="icon">${icon}</div>
<h1>${title}</h1>
<p>${body}</p>
${cta}
<div class="footer">51yijing.com · 古典智慧每日推送</div>
</div>
${analyticsSnippet}
</body>
</html>`
  return new NextResponse(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

/**
 * GET /api/daily/verify?token=xxx
 * 验证邮箱订阅 — 返回 HTML 成功页
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')

  if (!token) {
    return renderPage({
      status: 400,
      icon: '⚠️',
      title: '链接无效',
      body: '验证链接缺少必要参数,请通过订阅邮件中的链接打开。',
      ctaText: '返回订阅',
      ctaHref: '/zh/daily',
    })
  }

  try {
    const subscription = await prisma.emailSubscription.findFirst({
      where: { verifyToken: token },
    })

    if (!subscription) {
      return renderPage({
        status: 404,
        icon: '⚠️',
        title: '链接无效或已过期',
        body: '验证链接可能已被使用,或已失效。如需重新订阅,请返回订阅页重新提交。',
        ctaText: '重新订阅',
        ctaHref: '/zh/daily',
      })
    }

    if (subscription.verified) {
      const schoolLabel = SCHOOL_LABELS[subscription.school] || '精选'
      return renderPage({
        status: 200,
        icon: '✓',
        title: '邮箱已验证',
        body: `您已订阅「每日古典智慧 · ${schoolLabel}」,无需重复操作。每天早上 8:00(北京时间)我们将为您送上一则来自千年典籍的古典智慧。`,
        ctaText: '立即查看今日古典智慧 →',
        ctaHref: '/zh/daily',
      })
    }

    await prisma.emailSubscription.update({
      where: { id: subscription.id },
      data: { verified: true, verifyToken: null },
    })

    const schoolLabel = SCHOOL_LABELS[subscription.school] || '精选'
    return renderPage({
      status: 200,
      icon: '🎉',
      title: '订阅成功',
      body: `感谢您订阅「每日古典智慧 · ${schoolLabel}」。我们将于每天早上 8:00(北京时间)为您送上一则来自千年典籍的古典智慧。`,
      ctaText: '立即查看今日古典智慧 →',
      ctaHref: '/zh/daily',
      trackVerified: true,
    })
  } catch (error) {
    console.error('[verify] Error:', error)
    return renderPage({
      status: 500,
      icon: '⚠️',
      title: '系统错误',
      body: '服务器内部错误,请稍后重试。如问题持续,请联系网站管理员。',
      ctaText: '返回首页',
      ctaHref: '/zh',
    })
  }
}
