/**
 * Load a subset of Noto Serif SC (Bold) for Satori OG image rendering.
 *
 * Strategy:
 * 1. Try to load from local file (Node.js runtime only)
 * 2. Fall back to Google Fonts subset API
 *
 * Edge-safe: dynamically imports 'fs' and 'path' only when needed,
 * so Edge runtimes that import this module won't crash at module level.
 *
 * The local font TTF must be at public/fonts/og-noto-serif-sc-bold.ttf.
 * Generate via: curl -sO <google-fonts-ttf-url>
 */

const LOCAL_FONT_RELATIVE = 'public/fonts/og-noto-serif-sc-bold.ttf';

async function tryLoadLocal(): Promise<ArrayBuffer | null> {
  try {
    const fs = await import('fs');
    const path = await import('path');
    const cwd = process.cwd();
    const fontPath = path.default.join(cwd, LOCAL_FONT_RELATIVE);
    if (fs.default.existsSync(fontPath)) {
      const buf = fs.default.readFileSync(fontPath);
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
    }
  } catch {
    // Edge runtime — fs/path not available, fall through
  }
  return null;
}

export async function loadNotoSerifSC(
  text: string
): Promise<ArrayBuffer | null> {
  // 1. Try local first (Node.js runtime only)
  const local = await tryLoadLocal();
  if (local) return local;

  // 2. Fallback: remote download via Google Fonts subset API
  console.warn('[og-font] Local font not found, downloading from Google Fonts...');
  try {
    const encoded = encodeURIComponent(text);
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@700&text=${encoded}&display=swap`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        'User-Agent': 'Java/1.8',
      },
    });
    if (!cssRes.ok) return null;

    const css = await cssRes.text();
    // Match TTF URL from CSS response
    const match = css.match(/url\(([^)]+)\)/);
    if (!match) return null;

    const fontRes = await fetch(match[1]);
    if (!fontRes.ok) return null;

    console.warn('[og-font] Downloaded from remote — local font not available');
    return fontRes.arrayBuffer();
  } catch {
    return null;
  }
}
