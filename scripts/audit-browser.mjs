import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('.audit', {recursive:true});
const stage = process.argv[2] ?? 'final';
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const sizes = [[320,568],[360,800],[375,667],[390,844],[412,915],[430,932],[767,900],[768,1024],[820,1180],[899,900],[900,900],[1024,768],[1280,800],[1440,900],[1920,1080],[2560,1440],[3840,2160],[568,320],[844,390],[1024,1366]];
const failures = [], accessibility = [], errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('404 (Not Found)')) errors.push(message.text());
});
const routes = stage === 'baseline' ? ['/','/blog/'] : ['/','/blog/','/404/'];
try {
  for (const route of routes) {
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      await page.goto(`http://127.0.0.1:4322${route}`);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('main img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
      const state = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector)?.getBoundingClientRect();
        const overlaps = (a,b) => a && b && Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
        const intro = rect('.intro-content'), photo = rect('.home-portrait'), brands = rect('.hero-actions'), projects = rect('.latest-work');
        const heading = document.querySelector('#home-name');
        const textRange = document.createRange();
        if (heading) textRange.selectNodeContents(heading);
        const mobileOrder = !intro || window.innerWidth >= 768 || (intro.bottom <= photo.top && photo.bottom <= brands.top && brands.bottom <= projects.top);
        const photoArea = window.innerWidth < 768 ? rect('.home') : rect('.home-wordmark');
        const photoCentered = !photo || (window.innerWidth < 768
          ? Math.abs((photo.left + photo.right) / 2 - (photoArea.left + photoArea.right) / 2) < 1
          : photo.left > photoArea.left + photoArea.width / 2);
        return {overflow:document.documentElement.scrollWidth>window.innerWidth+1,
          overlaps:overlaps(rect('.hero-social'),intro) || overlaps(intro,projects) || overlaps(rect('#site-navigation'),rect('.site-brand')) || (heading && overlaps(textRange.getBoundingClientRect(),photo)),
          mobileOrder, photoCentered,
          active:document.querySelector('#site-navigation [aria-current="page"]')?.textContent.trim(),
          brokenImages:[...document.images].filter(image=>image.complete&&!image.naturalWidth).map(image=>image.src),
        };
      });
      if(state.overflow||state.overlaps||!state.mobileOrder||!state.photoCentered||state.brokenImages.length) failures.push({route,width,height,...state});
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
    const navigationBefore = await page.locator('#site-navigation').boundingBox();
    await page.getByRole('link',{name:'Blog',exact:true}).click();
    await expect(page.locator('#site-navigation [aria-current="page"]')).toHaveText('Blog');
    const navigationAfter = await page.locator('#site-navigation').boundingBox();
    for (const dimension of ['x','y','width','height']) expect(Math.abs(navigationBefore[dimension]-navigationAfter[dimension])).toBeLessThan(1);
    await page.getByRole('button',{name:'IA',exact:true}).click();
    await expect(page.getByRole('button',{name:'IA',exact:true})).toHaveAttribute('aria-pressed','true');
    await page.getByRole('link',{name:'Inicio',exact:true}).click();
    await page.getByRole('button',{name:'Saber más +'}).click();
    await expect(page.getByRole('button',{name:'Saber menos −'})).toHaveAttribute('aria-expanded','true');
    for (const selector of ['.about-toggle','.projects-toggle','.hero-secondary','.studio-button']) {
      const control = page.locator(selector);
      const before = await control.boundingBox();
      await control.hover();
      await expect.poll(() => control.evaluate(element => window.getComputedStyle(element,'::before').opacity)).toBe('1');
      const after = await control.boundingBox();
      expect(after.width).toBe(before.width);
      expect(after.height).toBe(before.height);
    }
    for (const link of await page.locator('.social a').all()) {
      await link.hover();
      const state = await link.evaluate(element => ({
        background:window.getComputedStyle(element).backgroundColor,
        border:window.getComputedStyle(element,'::before').content,
        fill:window.getComputedStyle(element.querySelector('svg')).fill,
        stroke:window.getComputedStyle(element.querySelector('svg')).stroke,
      }));
      expect(state.background).toBe('rgba(0, 0, 0, 0)');
      expect(state.border).toBe('none');
      expect(`${state.fill} ${state.stroke}`).toContain('social-spectrum-');
    }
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
