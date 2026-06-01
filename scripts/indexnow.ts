/**
 * 51yijing.cn IndexNow API submission script
 *
 * Generates/loads IndexNow key, writes key verification file, submits URLs.
 *
 * Usage:
 *   npx tsx scripts/indexnow.ts          # auto-generate key, push all URLs from sitemap
 *   INDEXNOW_KEY=your_key npx tsx scripts/indexnow.ts   # use existing key
 *   npx tsx scripts/indexnow.ts --dry-run               # print what would be pushed
 *
 * Environment:
 *   INDEXNOW_KEY    — Your IndexNow API key (32-char hex). Auto-generated if not set.
 */

import * as crypto from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

const INDEXNOW_API = 'https://api.indexnow.org/indexnow';
const DEFAULT_SITE = '51yijing.cn';
const BATCH_SIZE = 10000;

function generateKey(): string {
  // Generate a UUID v4 and extract the hex (32 chars, no dashes)
  return crypto.randomUUID().replace(/-/g, '');
}

async function getSitemapUrls(): Promise<string[]> {
  const sitemapUrl = `https://${DEFAULT_SITE}/sitemap_cn.xml`;
  console.log(`📡 Fetching sitemap: ${sitemapUrl}`);

  const res = await fetch(sitemapUrl);
  if (!res.ok) {
    console.error(`❌ Failed to fetch sitemap: ${res.status} ${res.statusText}`);
    return [];
  }

  const xmlText = await res.text();
  const urlRegex = /<loc>([^<]+)<\/loc>/g;
  const urls: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(xmlText)) !== null) {
    urls.push(match[1]);
  }

  return urls;
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');

  // Get or generate key
  let key = process.env.INDEXNOW_KEY || '';
  if (!key) {
    key = generateKey();
    console.log(`🔑 Auto-generated IndexNow key: ${key}`);
  } else {
    console.log(`🔑 Using existing IndexNow key: ${key}`);
  }

  // Write key verification file to public/
  const publicDir = path.resolve(process.cwd(), 'public');
  const keyFilePath = path.join(publicDir, `${key}.txt`);

  if (!isDryRun) {
    await fs.writeFile(keyFilePath, key, 'utf-8');
    console.log(`📝 Wrote key file: ${keyFilePath}`);
  } else {
    console.log(`📝 [DRY RUN] Would write key file: ${keyFilePath}`);
  }

  // Get URLs from sitemap
  const allUrls = await getSitemapUrls();
  if (allUrls.length === 0) {
    console.log('⚠️  No URLs found. Nothing to push.');
    return;
  }

  console.log(`📄 Loaded ${allUrls.length} URLs`);

  // Build keyLocation
  const keyLocation = `https://${DEFAULT_SITE}/${key}.txt`;

  // Submit to IndexNow (batched if needed — IndexNow accepts up to 10k per request)
  const batches: string[][] = [];
  for (let i = 0; i < allUrls.length; i += BATCH_SIZE) {
    batches.push(allUrls.slice(i, i + BATCH_SIZE));
  }

  console.log(`📦 ${batches.length} batch(es) to submit`);

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const payload = {
      host: DEFAULT_SITE,
      key,
      keyLocation,
      urlList: batch,
    };

    if (isDryRun) {
      console.log(`\n📍 [DRY RUN] Batch ${i + 1}/${batches.length} (${batch.length} URLs)`);
      console.log(`   Payload: ${JSON.stringify(payload, null, 2).slice(0, 500)}...`);
      continue;
    }

    console.log(`\n▶️  Submitting batch ${i + 1}/${batches.length} (${batch.length} URLs)`);
    try {
      const response = await fetch(INDEXNOW_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });

      if (response.ok || response.status === 202) {
        console.log(`✅ Batch ${i + 1} submitted successfully (${response.status})`);
      } else {
        const text = await response.text();
        console.error(`❌ Batch ${i + 1} failed: HTTP ${response.status}`, text);
      }
    } catch (err) {
      console.error(`❌ Batch ${i + 1} error:`, err);
    }
  }

  if (!isDryRun) {
    console.log(`\n✅ IndexNow submission complete! Key file at: public/${key}.txt`);
    console.log(`   Add this key to .env: INDEXNOW_KEY=${key}`);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
