import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const ignored = new Set(['node_modules','.git','.astro','.audit','dist']);
const patterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/,
];
const findings = [];
let scanned = 0;
async function scan(directory) {
  for(const entry of await readdir(directory,{withFileTypes:true})) {
    if(ignored.has(entry.name)) continue;
    const file = join(directory,entry.name);
    if(entry.isDirectory()) await scan(file);
    else if(/\.(astro|[cm]?js|ts|json|css|md|ya?ml)$/.test(file) && !file.endsWith('package-lock.json') || entry.name.startsWith('.env')) {
      const source = await readFile(file,'utf8');
      scanned++;
      if(patterns.some(pattern=>pattern.test(source))) findings.push(file);
    }
  }
}
await scan('.');
assert.deepEqual(findings,[], 'Potential secret detected; values intentionally omitted.');
const config = JSON.parse(await readFile('vercel.json','utf8'));
const headers = new Map(config.headers.find(rule=>rule.source==='/(.*)'&&!rule.has).headers.map(header=>[header.key,header.value]));
for(const name of ['Content-Security-Policy','X-Content-Type-Options','X-Frame-Options','Referrer-Policy','Permissions-Policy','Strict-Transport-Security']) assert.ok(headers.has(name),`Missing ${name}`);
assert.equal(headers.get('X-Content-Type-Options'),'nosniff');
assert.match(headers.get('Content-Security-Policy'),/object-src 'none'/);
assert.match(headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
assert.ok(!/PUBLIC_.*(?:KEY|TOKEN|SECRET|PASSWORD)\s*=/.test(await readFile('src/layouts/Layout.astro','utf8')));
console.log(`Security checks passed: ${scanned} text files, no matching credential patterns, six deployment security headers.`);
