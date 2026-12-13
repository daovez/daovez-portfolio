import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('.audit', {recursive:true});
const stage = process.argv[2] ?? 'final';
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const sizes = [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080],[2560,1440],[3840,2160],[568,320],[844,390],[1024,1366]];
const failures = [], accessibility = [], errors = [];
page.on('pageerror', error => errors.push(error.message));
const routes = stage === 'baseline' ? ['/','/blog/'] : ['/','/blog/','/404/'];
try {
  for (const route of routes) {
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      await page.goto(`http://127.0.0.1:4322${route}`);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.brand-logo img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
      const state = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector)?.getBoundingClientRect();
        const overlaps = (a,b) => a && b && Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
        return {overflow:document.documentElement.scrollWidth>window.innerWidth+1,
          overlaps:overlaps(rect('.hero-social'),rect('.hero-copy')) || overlaps(rect('.hero-copy'),rect('.latest-work')) || overlaps(rect('#site-navigation'),rect('.site-brand')),
          active:document.querySelector('#site-navigation [aria-current="page"]')?.textContent.trim(),
          brokenImages:[...document.images].filter(image=>image.complete&&!image.naturalWidth).map(image=>image.src),
        };
      });
      if(state.overflow||state.overlaps||state.brokenImages.length) failures.push({route,width,height,...state});
      if([390,1440,3840].includes(width)) await page.screenshot({path:`.audit/${stage}-${route.replaceAll('/','')||'home'}-${width}.png`,fullPage:true});
    }
    for(const width of [390,1440]) {
      await page.setViewportSize({width,height:900});
      const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      accessibility.push({route,width,violations:result.violations});
    }
  }
  if(stage !== 'baseline') {
    await page.goto('http://127.0.0.1:4322/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link',{name:'Saltar al contenido'})).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#contenido')).toBeFocused();
    await page.getByRole('button',{name:'Saber más +'}).click();
    await expect(page.getByRole('button',{name:'Saber menos −'})).toHaveAttribute('aria-expanded','true');
    await page.getByRole('button',{name:'Ver más +'}).click();
    await expect(page.locator('#all-projects > li:visible')).toHaveCount(10);
    await page.getByRole('link',{name:'Blog',exact:true}).click();
    await expect(page.locator('#site-navigation [aria-current="page"]')).toHaveText('Blog');
    await page.getByRole('button',{name:'IA',exact:true}).click();
    await expect(page.getByRole('button',{name:'IA',exact:true})).toHaveAttribute('aria-pressed','true');
    await page.getByRole('link',{name:'Inicio',exact:true}).click();
    await page.getByRole('button',{name:'Saber más +'}).click();
    await expect(page.getByRole('button',{name:'Saber menos −'})).toHaveAttribute('aria-expanded','true');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.getByRole('link',{name:'Blog',exact:true}).click();
    await expect(page.locator('h1')).toHaveAccessibleName('blog');
    expect(await page.locator('[data-category]').first().evaluate(element=>window.getComputedStyle(element).transitionDuration)).toBe('0s');
  }
} finally {
  await writeFile(`.audit/browser-${stage}.json`,JSON.stringify({viewports:sizes.length,routes,failures,accessibility,errors},null,2));
  await browser.close();
}
console.log(JSON.stringify({viewports:sizes.length,routes:routes.length,failures,accessibility:accessibility.map(result=>({route:result.route,width:result.width,violations:result.violations.map(v=>v.id)})),errors},null,2));
if(stage !== 'baseline' && (failures.length || errors.length || accessibility.some(result=>result.violations.length))) process.exitCode = 1;
