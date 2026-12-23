import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry, updateEntry } from './src/entries.ts';
import { chromium } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'box-')), 'd.sqlite'));
const f = (label: string, kind: string, o = {}) => ({ label, kind, ...o }) as any;
const made = createType(store, { label: 'Article', fields: [f('Title', 'text', { required: true }), f('Body', 'rich_text', { required: true }), f('Byline', 'text')] });
if (!made.ok) throw new Error(JSON.stringify(made));
const body = '## Pier\n\nIt is **new** and [open](https://www.a.example/a/very/long/address/indeed/that/goes/on/for/ever/and/ever-without-end).\n\n- one\n- two\n\n> said';
const e = createEntry(store, 'article', { title: 'Pier', body }) as any;
const long = createEntry(store, 'article', { title: 'Long', body: Array.from({ length: 30 }, (_, i) => `Paragraph ${i} of the story, with some words in it.`).join('\n\n') }) as any;

const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 375, height: 667 }, baseURL: base, hasTouch: false });
const page = await context.newPage();
page.on('console', (m) => console.log('CONSOLE', m.text()));
page.on('pageerror', (m) => console.log('PAGEERROR', m.message));
let n = 0;
const shot = async (name: string, full = false, p = page) => { n++; await p.screenshot({ path: `../walk/box-${String(n).padStart(2, '0')}-${name}.png`, fullPage: full }); };
const focus = () => page.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.getAttribute('aria-label')||a.textContent.slice(0,30)||a.id)})()`);
const html = () => page.evaluate(`document.querySelector('.box').innerHTML`);
const area = () => page.evaluate(`document.querySelector('textarea[name=f_body]').value`);
const press = async (name: string) => { const l = page.waitForEvent('load'); await page.getByRole('button', { name, exact: true }).click(); await l; await page.waitForTimeout(300); };

await page.goto('/admin/login');
await page.fill('[type=password]', 'pw');
await press('Log in');


const dir = '/tmp/claude-1001/gdocs-1798054315';
for (const file of readdirSync(dir)) {
  await page.goto('/admin/types/article/entries/new');
  await page.waitForTimeout(300);
  await page.getByRole('textbox', { name: 'Body' }).click();
  await page.evaluate(`{ const data = new DataTransfer(); data.setData('text/html', ${JSON.stringify(readFileSync(join(dir, file), 'utf8'))});
    document.querySelector('.box').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); }`);
  await page.waitForTimeout(500);
  console.log('==', file, JSON.stringify(await area()), '| said:', await page.textContent('.pasted'));
}
// long article: paste in the middle, is the line on screen?
await page.goto(`/admin/types/article/entries/${long.entry.id}`);
await page.waitForTimeout(400);
await page.getByRole('textbox', { name: 'Body' }).locator('p').nth(8).click();
await page.keyboard.press('End');
await page.evaluate(`{ const data = new DataTransfer(); data.setData('text/html', '<p>one <s>two three four</s></p><p><img src=x></p><table><tr><td>a</td></tr></table>');
  document.querySelector('.box').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); }`);
await page.waitForTimeout(500);
console.log('pasted line top', await page.evaluate(`document.querySelector('.pasted').getBoundingClientRect().top`), 'viewport 667');
await shot('long-paste');
await page.keyboard.press('Control+z');
await page.waitForTimeout(400);
console.log('after undo, line:', await page.textContent('.pasted'));
// caret under the bar
for (const pad of [false, true]) {
  await page.goto(`/admin/types/article/entries/${long.entry.id}`);
  await page.waitForTimeout(400);
  await page.setViewportSize({ width: 375, height: 380 });
  if (pad) await page.evaluate(`document.documentElement.style.scrollPaddingTop = '140px'`);
  await page.getByRole('textbox', { name: 'Body' }).locator('p').nth(15).click();
  for (let i = 0; i < 14; i++) await page.keyboard.press('ArrowUp');
  await page.keyboard.type('QQQ');
  await page.waitForTimeout(300);
  console.log('pad', pad, 'caret top', await page.evaluate(`getSelection().getRangeAt(0).startContainer.parentElement.getBoundingClientRect().top`), await page.evaluate(`(()=>{const r=getSelection().getRangeAt(0).getBoundingClientRect(); return [r.top, document.querySelector('.tools').getBoundingClientRect().bottom]})()`));
  await shot('caret-typed-' + pad);
  await page.setViewportSize({ width: 375, height: 667 });
}
// the error's link gets to the box
await page.goto('/admin/types/article/entries/new');
await page.waitForTimeout(300);
await page.fill('#field-0', 'T');
await press('Add entry');
await page.getByRole('link', { name: /Body is required/ }).click();
await page.waitForTimeout(300);
console.log('error link ->', await focus());

// clash
await page.goto(`/admin/types/article/entries/${e.entry.id}`);
await page.waitForTimeout(400);
await page.getByRole('textbox', { name: 'Body' }).locator('p').first().click();
await page.keyboard.press('End');
await page.keyboard.type(' Mine.');
const now = store.getEntry('article', e.entry.id)!;
const up = updateEntry(store, 'article', now.id, now.version, { body: body.replace('It is', 'Theirs: it is') }) as any;
console.log('their save', up.ok);
await press('Save entry');
console.log('clash focus', await focus());
await shot('clash', true);
console.log((await page.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 1200));
console.log('scrollWidth', await page.evaluate('document.documentElement.scrollWidth'), 'toolbars', await page.locator('.tools').count());

// saved page, list, earlier saves, delete
for (const url of [`/admin/types/article/entries`, `/admin/types/article/entries/${e.entry.id}/saves`, `/admin/types/article/entries/${e.entry.id}/saves/1`, `/admin/types/article/entries/${e.entry.id}/delete`]) {
  await page.goto(url);
  console.log(url.slice(-20), (await page.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 500));
}
await browser.close();
await app.close();
