import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { chromium } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'new-')), 'd.sqlite'));
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
must(createType(store, { label: 'Writer', publishing: true, fields: [{ label: 'Name', kind: 'text', required: true }] }));
must(createType(store, { label: 'Story', publishing: true, fields: [
  { label: 'Title', kind: 'text', required: true }, { label: 'By', kind: 'reference', required: false, target: 'writer' },
  { label: 'Body', kind: 'long_text', required: true },
] }));
must(createEntry(store, 'story', { title: 'Old one', body: 'x' }));
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base });
const page = await ctx.newPage();
let n = 0;
async function look(name: string, p = page) {
  n++;
  const w = await p.evaluate('document.documentElement.scrollWidth');
  const f = await p.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.id||a.textContent.slice(0,60))})()`);
  const main = (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
  console.log(`--- ${n} ${name}  w=${w} focus=${f}\n${main.slice(0, 900)}`);
  await p.screenshot({ path: `../walk/n${String(n).padStart(2, '0')}.png`, fullPage: true });
}
const settle = async (p = page) => { await p.waitForLoadState(); await p.waitForTimeout(400); };
const press = async (name: string, p = page) => { const l = p.waitForEvent('load'); await p.getByRole('button', { name, exact: true }).click(); await l; await p.waitForTimeout(400); };
const follow = async (name: string | RegExp, p = page) => { await p.getByRole('link', { name }).first().click(); await settle(p); };
const go = async (u: string, p = page) => { await p.goto(u); await settle(p); };
await go('/admin/login'); await page.fill('[type=password]', 'pw'); await press('Log in');
await go('/admin/types/writer/entries/new'); await look('new writer');
await press('Publish'); await look('publish empty');
await press("Save, don't publish"); await look('save empty');
await page.getByLabel('Name').fill('Dal'); await page.keyboard.press('Enter'); await settle(); await look('Enter saves');
await follow('Open it'); await look('the new writer');
await go('/admin/types/story/entries/new'); await look('new story, dropdown');
await page.getByLabel('Title').fill('Harbour closes'); await page.selectOption('select', { label: 'Dal (not published)' }); await page.getByLabel('Body').fill('words');
await press('Publish'); await look('publish pointing at new');
await press("Save, don't publish"); await look('saved');
await go('/admin/types/story/entries'); await look('list');
await follow('Harbour closes'); await look('open new story');
const storyUrl = page.url().split('?')[0]!;
await press('Publish'); await look('publish existing new, wrong order');
await go('/admin/types/story/entries?waiting=1'); await look('waiting list');
await go('/admin/types/story'); await look('type form');
await page.uncheck('#publishing').catch(async () => { await page.getByLabel('Let people save without publishing').uncheck(); }); await press('Save changes'); await look('turn publishing off');
await go(storyUrl); await follow('Delete this entry'); await look('delete page');
await press('Delete entry'); await look('after delete');
await follow(/Deleted entries/).catch(() => {}); await look('deleted list');
await follow('Harbour closes').catch(() => {}); await look('deleted one');
await go('/admin/types/story'); await page.getByLabel('Let people save without publishing').uncheck(); await press('Save changes'); await look('turn publishing off with a deleted never-published');
await go('/admin/types/story/entries'); await follow(/Deleted entries/); await follow('Harbour closes'); await look('deleted one, publishing off');
await go('/admin/types/story/entries/paste'); await look('paste');
await go('/admin/types/writer/entries/paste'); await page.fill('textarea', 'Name\nAda'); await press('Check these rows'); await look('paste preview publishing');
await browser.close(); await app.close();
