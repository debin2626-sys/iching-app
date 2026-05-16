/**
 * Load a subset of Noto Serif SC (Bold) for Satori OG image rendering.
 *
 * Edge-safe: only uses fetch() — no Node.js APIs, no eval, no process.cwd().
 * Callers in Edge Runtime (opengraph-image, api routes) use this version.
 * Callers in Server Components can use loadNotoSerifSCLocal for local-first.
 */

export async function loadNotoSerifSC(
  text: string
): Promise<ArrayBuffer | null> {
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

    return fontRes.arrayBuffer();
  } catch {
    return null;
  }
}
