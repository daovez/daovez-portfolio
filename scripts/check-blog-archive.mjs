import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { runInNewContext } from 'node:vm';
import { resolveCategory, selectArchiveItems } from '../src/lib/blog-archive.ts';

const articles = Array.from({ length: 67 }, (_, index) => ({
  id: index,
  category: index % 2 === 0 ? 'IA' : 'DevOps',
}));
const first = selectArchiveItems(articles, '*', 15);
const second = selectArchiveItems(articles, '*', 30);
assert.equal(first.visible.length, 15);
assert.deepEqual(second.visible.slice(0, 15), first.visible);
assert.equal(new Set(second.visible.map(article => article.id)).size, 30);
assert.equal(second.hasMore, true);
const filtered = selectArchiveItems(articles, 'DevOps', 15);
assert.equal(filtered.matching.length, 33);
assert.equal(filtered.visible.length, 15);
assert.ok(filtered.visible.every(article => article.category === 'DevOps'));
assert.ok(filtered.visible.some(article => article.id > 15));
const complete = selectArchiveItems(articles, 'IA', Infinity);
assert.equal(complete.visible.length, 34);
assert.equal(complete.hasMore, false);
const empty = selectArchiveItems(articles, 'Datos', 15);
assert.equal(empty.visible.length, 0);
assert.equal(empty.hasMore, false);
assert.equal(resolveCategory('Inteligencia artificial').label, 'IA');
assert.equal(resolveCategory('Desarrollo Web').label, 'Desarrollo web');
assert.equal(resolveCategory('Automatizacion').label, 'Automatización');
console.log('Blog archive checks passed: batches, complete-category filters, stable ordering, no duplicates, full archive and empty states.');

// Exercise the actual page script, including repeated Astro navigation.
function element(dataset = {}) {
  return { dataset, hidden:false, checked:false, events:{}, attributes:{},
    addEventListener(name, callback) { this.events[name] = callback; },
    setAttribute(name, value) { this.attributes[name] = value; },
    getBoundingClientRect() { return {top:82}; },
    scrollIntoView() { this.scrolled = true; },
  };
}
const rows = articles.map(article => element({articleCategory:article.category}));
const buttons = ['*', 'IA', 'DevOps', 'Datos'].map(category => element({category}));
const selectors = Object.fromEntries(['.article-list','#archive-status','[data-empty]','[data-sentinel]','[data-show-all]','[data-complete-control]','.archive-filters'].map(selector => [selector, element()]));
const lifecycle = {};
const frames = new Map();
let nextFrame = 0;
let intersection;
const document = {
  querySelector: selector => selectors[selector],
  querySelectorAll: selector => selector === '[data-category]' ? buttons : rows,
  addEventListener: (name, callback) => { lifecycle[name] = callback; },
};
const script = readFileSync(new URL('../src/pages/blog.astro', import.meta.url), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\s*import .*?;/, '');
runInNewContext(ts.transpileModule(script, { compilerOptions:{ target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.ESNext } }).outputText, {
  document, window:{IntersectionObserver:true}, selectArchiveItems,
  IntersectionObserver:class { constructor(callback) { intersection = callback; } observe() {} disconnect() {} },
  requestAnimationFrame(callback) { frames.set(++nextFrame, callback); return nextFrame; },
  cancelAnimationFrame(id) { frames.delete(id); },
});
const visibleRows = () => rows.filter(row => !row.hidden);
lifecycle['astro:page-load']();
assert.equal(visibleRows().length, 15);
intersection([{isIntersecting:true}]);
for (const [id, callback] of frames) { frames.delete(id); callback(); }
assert.equal(visibleRows().length, 30);
selectors['[data-show-all]'].checked = true;
selectors['[data-show-all]'].events.change();
assert.equal(visibleRows().length, 67);
buttons[2].events.click();
assert.equal(visibleRows().length, 15);
assert.ok(visibleRows().every(row => row.dataset.articleCategory === 'DevOps'));
assert.equal(selectors['[data-show-all]'].checked, false);
assert.equal(selectors['.archive-filters'].scrolled, true);
buttons[3].events.click();
assert.equal(visibleRows().length, 0);
assert.equal(selectors['[data-empty]'].hidden, false);
assert.equal(selectors['[data-complete-control]'].hidden, true);
lifecycle['astro:before-swap']();
lifecycle['astro:page-load']();
assert.equal(visibleRows().length, 15);
console.log('Page interactions passed: observer loading, full archive, category reset, empty state and return navigation.');
