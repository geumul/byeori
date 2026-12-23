import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { chromium } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'trn-')), 'd.sqlite'));
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const LONG = 'Body_of_the_story_as_it_ran_in_print_with_every_correction_since';
must(createType(store, { label: 'Article', fields: [
  { label: 'Title', kind: 'text', required: true }, { label: 'Body', kind: 'long_text', required: false },
  { label: LONG, kind: 'long_text', required: false },
] }));
const add = (title: string, body: string) => must(createEntry(store, 'article', { title, body })).entry.id;
const a = add('Council meets', '<p>The council <a href="/x">met</a>.</p>');
const b = add('Sums', '2*3*4 is 24. See note*\n\n\n\n  indented line');
add('Plain', 'Nothing special here.');
add('Empty', '');
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base });
const page = await ctx.newPage();
let n = 0;
async function look(name: string, p = page, shot = true) {
  n++;
  const w = await p.evaluate('document.documentElement.scrollWidth');
  const f = await p.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.id||a.textContent.slice(0,60))})()`);
  const main = (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
  console.log(`--- ${n} ${name}  w=${w} focus=${f}\n${main.slice(0, 1400)}`);
  if (shot) await p.screenshot({ path: `../walk/t${String(n).padStart(2, '0')}.png`, fullPage: true });
}
const settle = async (p = page) => { await p.waitForLoadState(); await p.waitForTimeout(500); };
const press = async (name: string, p = page) => { const l = p.waitForEvent('load'); await p.getByRole('button', { name, exact: true }).click(); await l; await p.waitForTimeout(500); };
await page.goto('/admin/login'); await page.fill('[type=password]', 'pw'); await press('Log in');

// old tabs, opened before the turn
const edit = await ctx.newPage(); await edit.goto(`/admin/types/article/entries/${a}`); await settle(edit);
const edit2 = await ctx.newPage(); await edit2.goto(`/admin/types/article/entries/${b}`); await settle(edit2);
const neu = await ctx.newPage(); await neu.goto(`/admin/types/article/entries/new`); await settle(neu);
const paste = await ctx.newPage(); await paste.goto(`/admin/types/article/entries/paste`); await settle(paste);
await paste.fill('textarea', 'Title\tBody\nPasted one\t5*5*5 and <p>tags</p>'); await press('Check these rows', paste);
await look('paste preview, before', paste);

await page.goto('/admin/types/article'); await settle(); await look('type form');
await page.locator('summary', { hasText: 'Body' }).first().click(); await look('body fold open'); await page.getByRole('link', { name: 'Turn into formatted text' }).first().click(); await settle(); await look('asking page');
const order: string[] = [];
for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(`(()=>{const a=document.activeElement; return a.tagName+' '+a.textContent.slice(0,40)})()`) as string); }
console.log(order);
const second = await ctx.newPage(); await second.goto('/admin/types/article/fields/body/format'); await settle(second);
await press('Turn Body into formatted text'); await look('after');
await press('Turn Body into formatted text', second); await look('second tab press', second);
await page.goBack({ waitUntil: 'commit' }); await page.waitForTimeout(800); await look('back');
await page.goto('/admin/types/article/fields/body/format'); await settle(); await look('address again');

await press('Save entry', edit).catch((e) => console.log(e.message.slice(0, 200))); await look('old form saved untouched', edit);
const box = edit2.locator('textarea').first(); await box.fill('2*3*4 is 24, changed. see **this**'); await press('Save entry', edit2); await look('old form, typed, text lost spaces', edit2);
await neu.getByLabel('Title (required)').fill('New from old tab'); await neu.locator('textarea').first().fill('1*2*3 <b>x</b>'); await press('Add entry', neu); await look('old new form', neu);
await press('Add 1 entry', paste).catch(async (e) => { console.log(e.message.slice(0, 200)); }); await look('old paste add', paste);


await page.goto(`/admin/types/article`); await settle();
await page.locator('summary', { hasText: LONG }).first().click(); await page.getByRole('link', { name: 'Turn into formatted text' }).last().click(); await settle(); await look('long label page');
await browser.close(); await app.close();
