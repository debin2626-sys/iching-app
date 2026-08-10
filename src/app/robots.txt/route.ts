import { NextResponse } from 'next/server';

/**
 * robots.txt — 分域动态生成
 *
 * 必须动态渲染以读到 Host 头：同一份 robots 路由在 .com / .cn 双域上服务，
 * 各自声明自己的 sitemap。
 *
 * .com → https://51yijing.com/sitemap.xml
 * .cn  → https://51yijing.cn/sitemap_cn.xml （并额外屏蔽 .cn 上不存在的功能路径）
 *
 * 注：.cn 上不存在的功能页（占卜/登录/用户中心等）用 robots 屏蔽而非 404，
 * 与 canonical 白名单负侧语义一致。middleware 已放行 robots.txt 不追加 locale 前缀。
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const host = request.headers.get('host')?.toLowerCase() ?? '';
  const isCn = host === '51yijing.cn' || host === 'www.51yijing.cn';

  // 两份既有 robots 的并集
  const comDisallow = ['/api/', '/auth/', '/cdn-cgi/'];

  // 白名单负侧 —— 这些功能页在 .cn 上不存在（middleware 已 404 或本站无此路），
  // robots 额外屏蔽以免 Google 从其它来源收录 .cn 版 404/空页。
  const cnExtraBlocked = [
    '/divine',
    '/divination',
    '/profile',
    '/history',
    '/settings',
    '/report',
    '/scenarios',
    '/features',
    '/account',
    '/pricing',
    '/result',
  ];

  const lines = ['User-agent: *', 'Allow: /'];
  if (isCn) {
    for (const p of comDisallow) lines.push(`Disallow: ${p}`);
    for (const p of cnExtraBlocked) lines.push(`Disallow: ${p}`);
    lines.push('', 'Sitemap: https://51yijing.cn/sitemap_cn.xml');
  } else {
    for (const p of comDisallow) lines.push(`Disallow: ${p}`);
    lines.push('', 'Sitemap: https://51yijing.com/sitemap.xml');
  }

  return new NextResponse(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
