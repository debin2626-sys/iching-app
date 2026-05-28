'use client';

import { useEffect } from 'react';

/**
 * Baidu automatic push component.
 * Injects Baidu push JS snippet only when on 51yijing.cn.
 * Renders nothing on 51yijing.com or local development.
 */
export default function BaiduPush() {
  useEffect(() => {
    // Only inject on 51yijing.cn
    const hostname = window.location.hostname.toLowerCase();
    if (!hostname.includes('51yijing.cn')) {
      return;
    }

    // Standard Baidu auto-push snippet
    const bp = document.createElement('script');
    const curProtocol = window.location.protocol.split(':')[0];
    bp.src =
      curProtocol === 'https'
        ? 'https://zz.bdstatic.com/linksubmit/push.js'
        : 'http://push.zhanzhang.baidu.com/push.js';
    bp.async = true;
    const s = document.getElementsByTagName('script')[0];
    s?.parentNode?.insertBefore(bp, s);
  }, []);

  return null;
}
