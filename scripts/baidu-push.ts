/**
 * 51yijing.cn Baidu push script
 *
 * Reads sitemap_cn.xml from production site and submits URLs to Baidu.
 *
 * Usage:
 *   BAIDU_PUSH_TOKEN=your_token npx tsx scripts/baidu-push.ts
 *
 * Environment:
 *   BAIDU_PUSH_TOKEN  — Baidu站长平台主动推送 token (required)
 *   CN_SITE           — CN site domain (default: https://51yijing.cn)
 */

const BAIDU_API = 'http://data.zz.baidu.com/urls';
const DEFAULT_SITE = 'https://51yijing.cn';
const BATCH_SIZE = 2000;

async function main() {
  const token = process.env.BAIDU_PUSH_TOKEN;
  if (!token) {
    console.error('❌ BAIDU_PUSH_TOKEN environment variable is required');
    console.error('   Usage: BAIDU_PUSH_TOKEN=your_token npx tsx scripts/baidu-push.ts');
    process.exit(1);
  }

  const siteUrl = process.env.CN_SITE || DEFAULT_SITE;
  const sitemapUrl = `${siteUrl}/sitemap_cn.xml`;

  console.log(`📡 Fetching sitemap: ${sitemapUrl}`);
  const sitemapRes = await fetch(sitemapUrl);
  if (!sitemapRes.ok) {
    console.error(`❌ Failed to fetch sitemap: ${sitemapRes.status} ${sitemapRes.statusText}`);
    process.exit(1);
  }

  const xmlText = await sitemapRes.text();

  // Parse all <loc> URLs from the sitemap XML
  const urlRegex = /<loc>([^<]+)<\/loc>/g;
  const allUrls: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(xmlText)) !== null) {
    allUrls.push(match[1]);
  }

  console.log(`📄 Found ${allUrls.length} URLs in sitemap`);

  if (allUrls.length === 0) {
    console.log('⚠️  No URLs found. Nothing to push.');
    return;
  }

  // Batch into groups of 2000
  const batches: string[][] = [];
  for (let i = 0; i < allUrls.length; i += BATCH_SIZE) {
    batches.push(allUrls.slice(i, i + BATCH_SIZE));
  }

  console.log(`📦 Split into ${batches.length} batch(es)`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const pushUrl = `${BAIDU_API}?site=${encodeURIComponent(siteUrl)}&token=${encodeURIComponent(token)}`;

    console.log(`▶️  Pushing batch ${i + 1}/${batches.length} (${batch.length} URLs)...`);

    try {
      const response = await fetch(pushUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: batch.join('\n'),
      });

      const result = await response.json();
      console.log(`   Response:`, JSON.stringify(result, null, 2));

      if (result.success) {
        successCount += result.success;
      }
      if (result.error) {
        failCount += result.error;
      }
    } catch (err) {
      console.error(`❌ Batch ${i + 1} failed:`, err);
      failCount += batch.length;
    }
  }

  console.log(`\n✅ Done! Success: ${successCount}, Failed: ${failCount}`);
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
