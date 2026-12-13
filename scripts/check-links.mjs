import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

let pages = 0, links = 0;
async function scan(directory) {
  for(const entry of await readdir(directory,{withFileTypes:true})) {
    const file = join(directory,entry.name);
    if(entry.isDirectory()) { await scan(file); continue; }
    if(!file.endsWith('.html')) continue;
    pages++;
    const html = await readFile(file,'utf8');
    for(const [,value] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]+)"/g)) {
      const url = new URL(value,'https://daovez.dev');
      const path = decodeURIComponent(url.pathname);
      const target = join('dist',path.endsWith('/') ? `${path}index.html` : path);
      await assert.doesNotReject(access(target),`Broken internal resource in ${file}: ${path}`);
      if(url.hash && path === '/') {
        const home = await readFile('dist/index.html','utf8');
        assert.ok(home.includes(`id="${url.hash.slice(1)}"`));
      }
      links++;
    }
  }
}
await scan('dist');
console.log(`Internal link checks passed: ${pages} HTML files, ${links} links and resources.`);
