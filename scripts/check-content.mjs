import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, unlink, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const exec = promisify(execFile);
const cli = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs',import.meta.url));
const output = resolve('.audit/content-site');
const files = [];
let server, browser;
const results = [];
try {
  await mkdir('.audit',{recursive:true});
  for(let index=0; index<34; index++) {
    const file = `src/content/notes/audit-fixture-${index}.md`;
    const source = `---\ntitle: "Artículo temporal ${index}: desarrollo, accesibilidad y automatización"\ndate: 2020-01-${String(index%28+1).padStart(2,'0')}\ndescription: "Publicación temporal para verificar la auditoría sin publicar contenido."\ncategory: "${index%2 ? 'DevOps' : 'IA'}"\ntags: ["Prueba"]\n---\n\n## Introducción\n\nContenido temporal de prueba.\n\n## Código\n\n\`\`\`js\nconst mensaje = 'Hola';\nconsole.log(mensaje);\n\`\`\`\n\n## Datos\n\n| Concepto | Valor |\n|---|---|\n| Prueba | Correcta |\n\n## Conclusión\n\nFin del contenido temporal.\n`;
    await writeFile(file,source,{flag:'wx'});
    files.push(file);
  }
  await exec(process.execPath,[cli,'build','--outDir',output],{maxBuffer:2e6});
  const config = JSON.parse(await readFile('vercel.json','utf8'));
  const headers = Object.fromEntries(config.headers.find(rule=>rule.source==='/(.*)'&&!rule.has).headers.map(header=>[header.key,header.value]));
  const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
  server = createServer(async (request,response) => {
    const path = new URL(request.url,'http://localhost').pathname;
    const file = resolve(output, `.${path.endsWith('/') ? `${path}index.html` : path}`);
    if(relative(output,file).startsWith('..')) {response.writeHead(403); response.end(); return;}
    try {const bytes=await readFile(file);response.writeHead(200,{...headers,'Content-Type':types[extname(file)]??'application/octet-stream'});response.end(bytes);}
    catch {response.writeHead(404,{'Content-Type':'text/html'});response.end(await readFile(resolve(output,'404.html')));}
  });
  await new Promise(resolve=>server.listen(4323,'127.0.0.1',resolve));
  browser=await chromium.launch();
  const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:390,height:600});
  await page.goto('http://127.0.0.1:4323/blog/');
  await expect(page.locator('[data-article]:visible')).toHaveCount(15);
  await page.locator('[data-sentinel]').scrollIntoViewIfNeeded();
  await expect.poll(()=>page.locator('[data-article]:visible').count()).toBeGreaterThan(15);
  await page.getByRole('button',{name:'IA',exact:true}).click();
  await expect(page.locator('[data-article]:visible')).toHaveCount(15);
  await page.getByLabel('Mostrar todo').check();
  await expect(page.locator('[data-article]:visible')).toHaveCount(17);
  const hrefs=await page.locator('[data-article]:visible a').evaluateAll(links=>links.map(link=>link.href));
  expect(new Set(hrefs).size).toBe(17);
  await page.getByRole('button',{name:'Datos',exact:true}).click();
  await expect(page.locator('[data-empty]')).toBeVisible();
  await page.getByRole('button',{name:'Todos',exact:true}).click();
  await expect(page.locator('[data-article]:visible')).toHaveCount(15);
  for(const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    await page.goto('http://127.0.0.1:4323/blog/audit-fixture-0/');
    await expect(page.locator('.article-contents')).toBeVisible();
    await expect(page.locator('.note-content pre button')).toHaveCount(1);
    await page.locator('.note-content pre button').click();
    await expect(page.locator('.note-content pre button')).toHaveText('Copiado');
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain("const mensaje = 'Hola';");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    results.push({width,violations:result.violations});
    expect(result.violations).toEqual([]);
  }
  expect(errors).toEqual([]);
  const offline=await browser.newContext({javaScriptEnabled:false});
  const readable=await offline.newPage();
  await readable.goto('http://127.0.0.1:4323/blog/');
  await expect(readable.locator('[data-article]:visible')).toHaveCount(34);
  console.log('Content browser checks passed: 34 temporary articles, progressive batches, all-category filters, unique links, no-JS archive, article templates, clipboard, CSP and accessibility at four widths.');
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.close(resolve));
  await Promise.all(files.map(file=>unlink(file)));
  await exec(process.execPath,[cli,'sync'],{maxBuffer:2e6});
  await writeFile('.audit/article-accessibility.json',JSON.stringify(results,null,2));
}
