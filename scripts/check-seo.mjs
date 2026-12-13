import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = new URL('../dist/', import.meta.url);
const aboutRedirectPath = new URL('about/index.html', root);
const htmlFiles = [];
function collect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) collect(path);
    else if (['index.html','404.html'].includes(entry.name) && path !== fileURLToPath(aboutRedirectPath)) htmlFiles.push(path);
  }
}
collect(fileURLToPath(root));
assert.ok(existsSync(aboutRedirectPath), 'Missing the legacy About redirect');
const aboutRedirect = readFileSync(aboutRedirectPath, 'utf8');
assert.match(aboutRedirect, /http-equiv="refresh" content="0;url=\/"/);
assert.match(aboutRedirect, /<link rel="canonical" href="https:\/\/daovez\.dev\/">/);
const vercelConfig = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
assert.ok(vercelConfig.redirects.some(redirect => (
  redirect.source === '/about/:path*' && redirect.destination === '/' && redirect.permanent
)), 'Missing the permanent /about/ redirect');
const titles = new Set();
const descriptions = new Set();
const canonicalUrls = new Set();
const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

for (const path of htmlFiles) {
  const html = readFileSync(path, 'utf8');
  const head = html.split('</head>')[0];
  assert.ok(!head.includes('fonts.googleapis.com'), 'Unexpected external font stylesheet');
  const fontPreloads = (head.match(/<link\b[^>]*>/g) ?? []).filter(tag => attribute(tag, 'as') === 'font');
  assert.ok(fontPreloads.length >= 1, 'Missing critical font preload');
  for (const tag of fontPreloads) {
    assert.ok(tag.includes('crossorigin'));
    assert.ok(existsSync(new URL(`.${attribute(tag, 'href')}`, root)));
  }
  const title = head.match(/<title>(.*?)<\/title>/s)?.[1];
  assert.ok(title && !titles.has(title), `Missing or repeated title in ${path}`);
  titles.add(title);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `H1 count in ${path}`);
  assert.match(html, /<html\b[^>]*lang="es-ES"/);
  const meta = new Map();
  const articleTags = [];
  for (const tag of head.match(/<meta\b[^>]*>/g) ?? []) {
    const key = attribute(tag, 'name') ?? attribute(tag, 'property');
    if (!key) continue;
    if (key === 'article:tag') {
      articleTags.push(attribute(tag, 'content'));
      continue;
    }
    assert.ok(!meta.has(key), `Repeated ${key} in ${path}`);
    meta.set(key, attribute(tag, 'content'));
  }
  const description = meta.get('description');
  assert.ok(description && !descriptions.has(description), `Missing or repeated description in ${path}`);
  descriptions.add(description);
  assert.equal(meta.get('og:title'), title);
  assert.equal(meta.get('twitter:title'), title);
  assert.equal(meta.get('og:description'), description);
  assert.equal(meta.get('twitter:description'), description);
  assert.equal(meta.get('twitter:card'), 'summary_large_image');
  assert.equal(meta.get('robots')?.includes('noindex'), process.env.VERCEL_ENV === 'preview' || path.endsWith('404.html'), `Unexpected indexability in ${path}`);
  const canonicals = (head.match(/<link\b[^>]*>/g) ?? []).filter(tag => attribute(tag, 'rel') === 'canonical');
  assert.equal(canonicals.length, 1);
  const canonical = attribute(canonicals[0], 'href');
  assert.ok(canonical.startsWith('https://daovez.dev/') && canonical.endsWith('/'));
  assert.ok(!canonical.includes('?') && !canonicalUrls.has(canonical));
  if (!path.endsWith('404.html')) canonicalUrls.add(canonical);
  if (canonical === 'https://daovez.dev/') {
    assert.equal((html.match(/<header\b[^>]*id="site-navigation"/g) ?? []).length, 1, 'Home must render one site-navigation header');
    assert.equal((html.match(/<nav\b/g) ?? []).length, 1, 'Home must render one navbar');
  }
  if (canonical === 'https://daovez.dev/blog/') {
    assert.equal((html.match(/<header\b[^>]*id="site-navigation"/g) ?? []).length, 1, 'Blog must render one site-navigation header');
    assert.equal((html.match(/<nav\b/g) ?? []).length, 1, 'Blog must render one navbar');
    assert.match(html, /article-list/);
    assert.match(html, /blog-lettering/);
    assert.match(html, /data-show-all/);
    const archive = html.match(/<ol\b[^>]*class="article-list"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
    assert.notEqual(archive, undefined, 'Missing crawlable article archive');
    assert.ok(!archive.includes('<img'), 'Article archive must not contain cover images');
    if (archive.includes('data-article')) assert.match(archive, /href="\/blog\//);
    assert.match(html, /class="blog-theme"/);
  }
  assert.equal(meta.get('og:url'), canonical);
  const scripts = [...head.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  assert.equal(scripts.length, 1);
  const graph = JSON.parse(scripts[0][1]);
  assert.equal(graph['@context'], 'https://schema.org');
  const nodes = graph['@graph'];
  const ids = nodes.map(node => node['@id']);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate schema entity IDs');
  const person = nodes.find(node => node['@type'] === 'Person');
  assert.equal(person?.name, 'David López Velasco');
  assert.deepEqual(person.sameAs, [
    'https://github.com/daovez', 'https://www.linkedin.com/in/daovez/', 'https://www.instagram.com/daovez/',
  ]);
  assert.ok(nodes.some(node => node['@type'] === 'WebSite' && node.name === 'DAOVEZ'));
  if (canonical === 'https://daovez.dev/') {
    assert.ok(nodes.some(node => node['@type'] === 'ProfilePage' && node.mainEntity['@id'] === person['@id']));
  }
  if (canonical.includes('/blog/') && !canonical.endsWith('/blog/')) {
    const article = nodes.find(node => node['@type'] === 'BlogPosting');
    assert.ok(article && Number.isFinite(Date.parse(article.datePublished)));
    assert.equal(article.author['@id'], person['@id']);
    assert.ok(article.image);
    assert.ok(meta.get('article:section'));
    assert.ok(articleTags.length > 0);
    assert.match(html, /data-reading-progress/);
    assert.match(html, /class="article-contents"/);
    assert.equal(meta.get('og:type'), 'article');
  }
  for (const node of nodes.filter(node => node['@type'] === 'BreadcrumbList')) {
    assert.ok(node.itemListElement.length >= 2);
    node.itemListElement.forEach((item, index) => assert.equal(item.position, index + 1));
    assert.equal(node.itemListElement.at(-1).item, canonical);
  }
  // An empty alt is valid for decorative images, including labelled logo links.
  for (const tag of html.match(/<img\b[^>]*>/g) ?? []) assert.match(tag, /\salt(?:\s|=|>)/, `Image alt missing in ${path}`);
  for (const key of ['og:image', 'twitter:image']) {
    const url = new URL(meta.get(key));
    assert.equal(url.origin, 'https://daovez.dev');
    assert.ok(existsSync(new URL(`.${url.pathname}`, root)));
  }
}

const sitemap = readFileSync(new URL('sitemap.xml', root), 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(locations).size, locations.length);
assert.deepEqual(new Set(locations), canonicalUrls);
assert.ok(!canonicalUrls.has('https://daovez.dev/about/'));
assert.match(readFileSync(new URL('robots.txt', root), 'utf8'), /Sitemap: https:\/\/daovez.dev\/sitemap.xml/);
const rss = readFileSync(new URL('rss.xml', root), 'utf8');
assert.match(rss, /<rss version="2\.0">/);
assert.equal((rss.match(/<item>/g) ?? []).length, canonicalUrls.size - 2, 'RSS entries should match published articles');
for (const url of locations.filter(location => location.includes('/blog/') && !location.endsWith('/blog/'))) {
  assert.ok(rss.includes(`<guid isPermaLink="true">${url}</guid>`), `RSS is missing ${url}`);
}
for (const icon of ['favicon.svg', 'favicon.ico', 'favicon-32.png', 'favicon-192.png', 'apple-touch-icon.png']) assert.ok(existsSync(new URL(icon, root)));
const fontSources = JSON.parse(readFileSync(new URL('../src/assets/fonts/SOURCES.json', import.meta.url), 'utf8'));
for (const font of fontSources.files) {
  const bytes = readFileSync(new URL(`../src/assets/fonts/${font.filename}`, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), font.sha256);
}
console.log(`SEO checks passed: ${htmlFiles.length} pages, /about/ redirect, metadata, blog schema and RSS, sitemap, icons, social assets and original font hashes.`);
