# English SEO Enhancement — Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Fix critical English SEO issues causing 100% bounce rate and 0s dwell time on Google organic traffic to hexagram pages.

**Architecture:** Server-side fixes to HexagramHero (h1 tag), client-side parseModernApplication for English, metadata/structured data improvements, and internal linking enhancements.

**Tech Stack:** Next.js 15, next-intl, React Server Components, JSON-LD structured data

---

## Audit Summary

| Issue | Severity | Impact |
|-------|----------|--------|
| H1 tag always shows Chinese character (贲) even on /en/ pages | 🔴 Critical | Google sees Chinese h1 on English page → relevance mismatch → bounce |
| Modern Application section: English text renders as wall of text (no cards) | 🟡 Medium | parseModernApplication only matches Chinese 【事业】markers, English has no markers → falls through to plain `<p>` |
| Hexagram list page shows Chinese names (乾, 坤) as primary text on /en/ | 🟡 Medium | List page aria-labels mix Chinese/English but visual primary is Chinese |
| No English-specific FAQ structured data (FAQ JsonLd uses generic questions) | 🟡 Medium | Missing rich snippet opportunity for "People Also Ask" |
| meta description capped at 160 chars, some essence descriptions are short/generic | 🟠 Low | Suboptimal SERP snippet CTR |
| Internal linking between related hexagrams could be stronger | 🟠 Low | Weak link equity flow between English pages |

---

## Task 1: Fix H1 Tag — Show English Name on English Pages

**Objective:** The `<h1>` in HexagramHero always renders `data.nameZh` (e.g., "贲"). On English pages, it should show the English name as h1 and Chinese as subtitle.

**Files:**
- Modify: `src/components/hexagrams/HexagramHero.tsx:97-105`

**Step 1: Update the hero header to be locale-aware**

In `HexagramHero.tsx`, find the header section (around line 97):

```tsx
// BEFORE
<h1 className="text-4xl font-bold text-[var(--color-gold)] mt-3">
  {data.nameZh}
</h1>
<p className="text-lg text-[var(--theme-text-muted)] mt-1">
  {data.nameEn}
</p>
```

Replace with:

```tsx
// AFTER
<h1 className="text-4xl font-bold text-[var(--color-gold)] mt-3">
  {isZh ? data.nameZh : data.nameEn}
</h1>
<p className="text-lg text-[var(--theme-text-muted)] mt-1">
  {isZh ? data.nameEn : data.nameZh}
</p>
```

**Step 2: Verify**

Visit `https://51yijing.com/en/hexagrams/1` — h1 should read "The Creative", subtitle should show "乾".
Visit `https://51yijing.com/hexagrams/1` — h1 should still read "乾", subtitle "The Creative".

**Step 3: Commit**

```bash
git add src/components/hexagrams/HexagramHero.tsx
git commit -m "fix(seo): show English name in h1 on English hexagram pages"
```

---

## Task 2: Parse English Modern Application into Cards

**Objective:** English `modernApplicationEn` text uses prose format ("In career, ... In relationships, ... In finances, ...") instead of Chinese 【事业】markers. Add English parsing so cards render properly.

**Files:**
- Modify: `src/components/hexagrams/HexagramDetailContent.tsx:57-73`

**Step 1: Extend parseModernApplication to handle English text**

Find the `parseModernApplication` function (around line 57):

```tsx
// BEFORE
function parseModernApplication(text: string): ModernAppCard[] {
  const iconMap: Record<string, string> = {
    "事业": "💼",
    "感情": "❤️",
    "财运": "💰",
    "健康": "🏥",
  };
  const parts = text.split(/【(事业|感情|财运|健康)】/).filter(Boolean);
  const cards: ModernAppCard[] = [];
  for (let i = 0; i < parts.length - 1; i += 2) {
    const title = parts[i];
    const content = parts[i + 1]?.trim();
    if (title && content && iconMap[title]) {
      cards.push({ icon: iconMap[title], title, content });
    }
  }
  return cards;
}
```

Replace with:

```tsx
// AFTER
function parseModernApplication(text: string, isEnglish = false): ModernAppCard[] {
  if (isEnglish) {
    // English text uses prose: "In career, ... In relationships, ... In finances/financially, ..."
    const enSections: { pattern: RegExp; icon: string; title: string }[] = [
      { pattern: /\b(?:In (?:one's )?career|Career-wise|Professionally)[,:]?\s*/i, icon: "💼", title: "Career" },
      { pattern: /\b(?:In (?:(?:one's )?)?relationships?|In love|Romantically|Emotionally)[,:]?\s*/i, icon: "❤️", title: "Relationships" },
      { pattern: /\b(?:In finances?|Financially|In (?:terms of )?money|(?:For|Regarding) (?:money|wealth|finances?))[,:]?\s*/i, icon: "💰", title: "Finances" },
      { pattern: /\b(?:In health|Health-wise|For (?:one's )?health|Regarding health)[,:]?\s*/i, icon: "🏥", title: "Health" },
    ];

    const cards: ModernAppCard[] = [];
    // Find positions of each section
    const positions: { idx: number; icon: string; title: string; matchEnd: number }[] = [];
    for (const sec of enSections) {
      const match = sec.pattern.exec(text);
      if (match) {
        positions.push({ idx: match.index, icon: sec.icon, title: sec.title, matchEnd: match.index + match[0].length });
      }
    }
    positions.sort((a, b) => a.idx - b.idx);

    for (let i = 0; i < positions.length; i++) {
      const start = positions[i].matchEnd;
      const end = i + 1 < positions.length ? positions[i + 1].idx : text.length;
      const content = text.slice(start, end).trim().replace(/[.;]\s*$/, '');
      if (content) {
        cards.push({ icon: positions[i].icon, title: positions[i].title, content });
      }
    }
    return cards;
  }

  // Chinese parsing (unchanged)
  const iconMap: Record<string, string> = {
    "事业": "💼",
    "感情": "❤️",
    "财运": "💰",
    "健康": "🏥",
  };
  const parts = text.split(/【(事业|感情|财运|健康)】/).filter(Boolean);
  const cards: ModernAppCard[] = [];
  for (let i = 0; i < parts.length - 1; i += 2) {
    const title = parts[i];
    const content = parts[i + 1]?.trim();
    if (title && content && iconMap[title]) {
      cards.push({ icon: iconMap[title], title, content });
    }
  }
  return cards;
}
```

**Step 2: Update the call site**

Find the Modern Application section (around line 320):

```tsx
// BEFORE
const cards = parseModernApplication(text);
```

Replace with:

```tsx
// AFTER
const cards = parseModernApplication(text, !isZh);
```

**Step 3: Verify**

Visit `/en/hexagrams/1` — Modern Application section should show 2-4 cards (Career, Relationships, Finances, Health) instead of a wall of text.

**Step 4: Commit**

```bash
git add src/components/hexagrams/HexagramDetailContent.tsx
git commit -m "fix(seo): parse English modern application text into cards"
```

---

## Task 3: Fix Hexagram List Page — English-First Display

**Objective:** On `/en/hexagrams`, the hexagram cards show Chinese name (乾) as primary and English as secondary. Swap for English locale.

**Files:**
- Modify: `src/app/[locale]/hexagrams/page.tsx`

**Step 1: Identify the card rendering**

Read the hexagram list page and find where each hexagram card renders the name. The card currently shows the Chinese character prominently. Update to show English name first when `locale === 'en'`.

Look for the pattern that renders `hex.nameZh` and `hex.nameEn` in the card link. Swap the visual hierarchy based on locale:

```tsx
// For English locale:
// Primary (large): "The Creative"
// Secondary (small): "乾"

// For Chinese locale (unchanged):
// Primary (large): "乾"
// Secondary (small): "The Creative"
```

**Step 2: Verify**

Visit `/en/hexagrams` — cards should show English names prominently.

**Step 3: Commit**

```bash
git add src/app/[locale]/hexagrams/page.tsx
git commit -m "fix(seo): show English names first on hexagram list for en locale"
```

---

## Task 4: Improve English Meta Descriptions with Search Intent Keywords

**Objective:** Current English meta descriptions from `hex-essence-en.json` are short and generic. Enhance them with search-intent keywords that match what English users actually search for.

**Files:**
- Modify: `src/app/[locale]/hexagrams/[id]/page.tsx:36-40`

**Step 1: Enhance the English description template**

Find the English metadata block (line 36-40):

```tsx
// BEFORE
if (isEn) {
  const essence = hexEssenceEn.find((e: { number: number }) => e.number === num);
  title = `Hexagram ${num}: ${hex.nameEn} (${hex.symbol}) — I Ching | 51yijing.com`;
  description = essence?.description ?? `Hexagram ${num} ${hex.nameEn}: judgment, line readings, and guidance for career, relationships, and money.`;
  keywords = `hexagram ${num},${hex.nameEn},I Ching,Yi Jing,divination,judgment,image`;
}
```

Replace with:

```tsx
// AFTER
if (isEn) {
  const essence = hexEssenceEn.find((e: { number: number }) => e.number === num);
  const essenceText = essence?.description ?? '';
  title = `Hexagram ${num}: ${hex.nameEn} — I Ching Meaning, Interpretation & Reading`;
  description = essenceText
    ? `I Ching Hexagram ${num} ${hex.nameEn}: ${essenceText} Full judgment, line-by-line interpretation, and modern guidance.`
    : `I Ching Hexagram ${num} ${hex.nameEn}: complete meaning, judgment text, all six line readings, and practical guidance for career, love, and finances.`;
  keywords = `hexagram ${num},hexagram ${num} ${hex.nameEn},I Ching hexagram ${num},${hex.nameEn} meaning,${hex.nameEn} I Ching,Yi Jing,I Ching reading,I Ching interpretation`;
}
```

**Step 2: Verify**

Build and check the HTML source of `/en/hexagrams/1` — the `<meta name="description">` should be richer and include "I Ching Hexagram 1 The Creative: ...".

**Step 3: Commit**

```bash
git add src/app/[locale]/hexagrams/[id]/page.tsx
git commit -m "feat(seo): improve English meta descriptions with search-intent keywords"
```

---

## Task 5: Enhance English FAQ Structured Data

**Objective:** The FAQ JsonLd should include more search-relevant questions for English pages to increase chances of appearing in Google's "People Also Ask" rich results.

**Files:**
- Modify: `src/components/seo/JsonLd.tsx` (HexagramFaqJsonLd component)

**Step 1: Read the current HexagramFaqJsonLd implementation**

Check how FAQ questions are currently generated. Enhance the English FAQ to include questions that match real search queries:

- "What does Hexagram N mean in I Ching?"
- "What is the judgment of Hexagram N [Name]?"
- "How to interpret [Name] hexagram in a reading?"
- "What does [Name] mean for love/career/money?"

**Step 2: Update the English FAQ questions**

Ensure the FAQ schema uses the hexagram's actual judgment text and interpretation as answers (not just generic text). The answers should be substantive (40+ words) to qualify for rich results.

**Step 3: Verify**

Use Google's Rich Results Test (https://search.google.com/test/rich-results) on `/en/hexagrams/1` to confirm FAQ schema is valid.

**Step 4: Commit**

```bash
git add src/components/seo/JsonLd.tsx
git commit -m "feat(seo): enhance English FAQ structured data for rich results"
```

---

## Task 6: Add Internal Linking Between English Hexagram Pages

**Objective:** Strengthen internal link equity by adding contextual links between related hexagrams. Currently the "Related Hexagrams" section exists but could be more SEO-effective.

**Files:**
- Modify: `src/components/hexagrams/RelatedHexagrams.tsx`

**Step 1: Read the current RelatedHexagrams component**

Check how related hexagrams are displayed. Ensure:
- Links use descriptive anchor text (not just "Hexagram 2")
- English pages show English names in links
- Each hexagram page links to its inverse/nuclear/mutual hexagrams with context

**Step 2: Add "Explore More" section with keyword-rich anchor text**

For English pages, render links like:
- "Hexagram 2: The Receptive — the complementary hexagram"
- "Hexagram 44: Coming to Meet — the inverse hexagram"

This gives Google clear topical signals about page relationships.

**Step 3: Commit**

```bash
git add src/components/hexagrams/RelatedHexagrams.tsx
git commit -m "feat(seo): improve internal linking with descriptive anchor text"
```

---

## Task 7: Add English Intro Section to Hexagram List Page

**Objective:** The `/en/hexagrams` list page has no introductory text — just "Click a hexagram for details". Add a short SEO-friendly intro paragraph that targets "I Ching 64 hexagrams" search queries.

**Files:**
- Modify: `src/app/[locale]/hexagrams/page.tsx`

**Step 1: Add intro paragraph for English locale**

Below the h1, add a 2-3 sentence intro for English users:

```tsx
{locale === 'en' && (
  <p className="text-[var(--theme-text-secondary)] leading-relaxed mb-6 max-w-2xl">
    The 64 hexagrams of the I Ching (Book of Changes) form a complete system of wisdom
    for understanding life's situations. Each hexagram combines two trigrams and carries
    unique guidance for career, relationships, and personal growth. Select any hexagram
    below for its full meaning, judgment text, and line-by-line interpretation.
  </p>
)}
```

**Step 2: Commit**

```bash
git add src/app/[locale]/hexagrams/page.tsx
git commit -m "feat(seo): add English intro text to hexagram list page"
```

---

## Execution Order

1. **Task 1** (H1 fix) — highest impact, 2 min
2. **Task 2** (Modern Application cards) — high impact on dwell time, 5 min
3. **Task 3** (List page English-first) — medium impact, 3 min
4. **Task 4** (Meta descriptions) — medium impact on CTR, 2 min
5. **Task 5** (FAQ structured data) — medium impact on rich results, 5 min
6. **Task 6** (Internal linking) — low-medium impact, 5 min
7. **Task 7** (List page intro) — low impact, 2 min

Total estimated: ~25 min implementation

## Deployment

After all tasks, deploy via the standard process:
```bash
git push origin main
# GitHub Actions CI/CD handles the rest
# Or manual: sudo -u ubuntu pm2 restart iching-app
```

Verify on live site that all English pages render correctly with the fixes.
