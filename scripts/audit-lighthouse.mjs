import lighthouse from 'lighthouse';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const stage = process.argv[2] ?? 'final';
await mkdir('.audit', { recursive:true });
const browser = await chromium.launch({ args:['--remote-debugging-port=9222'] });
const summaries = [];
try {
  for (const route of ['/', '/blog/']) {
    const result = await lighthouse(`http://127.0.0.1:4322${route}`, {
      port:9222, output:'json', logLevel:'error',
      onlyCategories:['performance','accessibility','best-practices','seo'],
    });
    const name = route === '/' ? 'home' : 'blog';
    await writeFile(`.audit/lighthouse-${stage}-${name}.json`, result.report);
    const { audits, categories } = result.lhr;
    summaries.push({ route, scores:Object.fromEntries(Object.entries(categories).map(([key,value]) => [key,Math.round(value.score*100)])),
      lcp:audits['largest-contentful-paint'].numericValue,
      cls:audits['cumulative-layout-shift'].numericValue,
      tbt:audits['total-blocking-time'].numericValue,
      bytes:audits['total-byte-weight'].numericValue,
    });
  }
} finally { await browser.close(); }
await writeFile(`.audit/lighthouse-${stage}.json`, JSON.stringify(summaries,null,2));
console.log(JSON.stringify(summaries,null,2));
