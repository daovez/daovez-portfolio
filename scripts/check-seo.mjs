import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = new URL('../dist/', import.meta.url);
const htmlFiles = [];
function collect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) collect(path);
    else if (entry.name === 'index.html') htmlFiles.push(path);
  }
}
collect(fileURLToPath(root));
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
  for (const tag of head.match(/<meta\b[^>]*>/g) ?? []) {
    const key = attribute(tag, 'name') ?? attribute(tag, 'property');
    if (!key) continue;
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
  assert.equal(meta.get('robots')?.includes('noindex'), process.env.VERCEL_ENV === 'preview', `Unexpected indexability in ${path}`);
  const canonicals = (head.match(/<link\b[^>]*>/g) ?? []).filter(tag => attribute(tag, 'rel') === 'canonical');
  assert.equal(canonicals.length, 1);
  const canonical = attribute(canonicals[0], 'href');
  assert.ok(canonical.startsWith('https://daovez.dev/') && canonical.endsWith('/'));
  assert.ok(!canonical.includes('?') && !canonicalUrls.has(canonical));
  canonicalUrls.add(canonical);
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
    'https://github.com/daovez', 'https://www.linkedin.com/in/daovez/', 'https://www.youtube.com/@daovez',
  ]);
  assert.ok(nodes.some(node => node['@type'] === 'WebSite' && node.name === 'DAOVEZ'));
  if (canonical.endsWith('/about/')) assert.ok(nodes.some(node => node['@type'] === 'ProfilePage' && node.mainEntity['@id'] === person['@id']));
  if (canonical.includes('/blog/') && !canonical.endsWith('/blog/')) {
    const article = nodes.find(node => node['@type'] === 'BlogPosting');
    assert.ok(article && Number.isFinite(Date.parse(article.datePublished)));
    assert.equal(article.author['@id'], person['@id']);
    assert.equal(meta.get('og:type'), 'article');
  }
  for (const node of nodes.filter(node => node['@type'] === 'BreadcrumbList')) {
    assert.ok(node.itemListElement.length >= 2);
    node.itemListElement.forEach((item, index) => assert.equal(item.position, index + 1));
    assert.equal(node.itemListElement.at(-1).item, canonical);
  }
  for (const tag of html.match(/<img\b[^>]*>/g) ?? []) assert.ok(attribute(tag, 'alt'), `Image alt missing in ${path}`);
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
assert.match(readFileSync(new URL('robots.txt', root), 'utf8'), /Sitemap: https:\/\/daovez.dev\/sitemap.xml/);
for (const icon of ['favicon.svg', 'favicon.ico', 'favicon-32.png', 'favicon-192.png', 'apple-touch-icon.png']) assert.ok(existsSync(new URL(icon, root)));
const fontSources = JSON.parse(readFileSync(new URL('../src/assets/fonts/SOURCES.json', import.meta.url), 'utf8'));
for (const font of fontSources.files) {
  const bytes = readFileSync(new URL(`../src/assets/fonts/${font.filename}`, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), font.sha256);
}
console.log(`SEO checks passed: ${htmlFiles.length} pages, unique metadata, identity graph, breadcrumbs, sitemap, icons, social assets and original font hashes.`);
