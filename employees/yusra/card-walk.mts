// #342: the picture's card in the box. Run from the sallimmang clone root.
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { shrink } from './src/shrink.ts';
import { chromium } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'card-')), 'd.sqlite'));
const f = (label: string, kind: string) => ({ label, kind }) as any;
createType(store, { label: 'Article', fields: [f('Title', 'text'), f('Body', 'rich_text'), f('Byline', 'text')] });
const shrunk = await shrink(readFileSync('demo/boat.jpg'));
const hold = () => store.holdPicture('article', 'body', shrunk);
const made = (body: string) => { const r = createEntry(store, 'article', { title: 'Pier', body }) as any; if (!r.ok) throw new Error(JSON.stringify(r)); return r.entry.id; };
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, baseURL: base });
  const page = await context.newPage();
  page.on('pageerror', (m) => console.log('PAGEERROR', m.message));
  await page.goto('/admin/login');
  await page.fill('[type=password]', 'pw');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForTimeout(800);

  const focus = () => page.evaluate(`(()=>{const a=document.activeElement; const s=getSelection(); const n=s.anchorNode; return (a===document.body?'body':a.tagName+' '+(a.getAttribute('aria-label')||a.textContent.slice(0,20)||a.name)) + ' | caret ' + (n? n.nodeName+':'+JSON.stringify((n.textContent||'').slice(0,14))+'@'+s.anchorOffset+(s.isCollapsed?'':' (selection)') : 'none')})()`);
  const saved = () => page.evaluate(`document.querySelector('textarea[name=f_body]').value.replace(/picture:[\\w-]+/g,'P')`);
  const state = async (what: string) => { await page.waitForTimeout(350); console.log(what.padEnd(34), JSON.stringify(await saved()), '| focus', await focus()); };
  const open = async (body: string) => { const id = made(body); await page.goto(`/admin/types/article/entries/${id}`); await page.waitForTimeout(500); };
  const two = () => `Before the boats.\n\n![a boat](picture:${hold()}) The harbour, 1968. Photo: N. Park\n\n![](picture:${hold()})\n\nAfter them.`;

  await open(two());
  await page.screenshot({ path: '../walk/card-375.png', fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: '../walk/card-1280.png', fullPage: true });
  await page.setViewportSize({ width: 375, height: 667 });

  console.log('== Tab from Title');
  await page.locator('input[name=f_title]').focus();
  for (let i = 0; i < 18; i++) { await page.keyboard.press('Tab'); console.log(i + 1, await focus()); if (await page.evaluate(`document.activeElement.name==='f_byline'`)) break; }

  console.log('== arrows');
  await open(two());
  await page.locator('.box p').first().click();
  await page.keyboard.press('End');
  for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowDown'); console.log('down', await focus()); }
  console.log('== right arrow from end of first paragraph');
  await page.locator('.box p').first().click();
  await page.keyboard.press('End');
  for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); console.log('right', await focus()); }

  console.log('== Remove then Ctrl+Z');
  await open(two());
  await state('start');
  await page.getByRole('button', { name: 'Remove picture' }).first().click();
  await state('after Remove');
  await page.keyboard.press('Control+z');
  await state('Ctrl+Z');

  console.log('== Remove by keyboard, then type');
  await open(two());
  await page.getByRole('button', { name: 'Remove picture' }).first().focus();
  await page.keyboard.press('Enter');
  await state('after Enter on Remove');
  await page.keyboard.type('xyz');
  await state('typed xyz');

  console.log('== Backspace at start of paragraph after the cards');
  await open(two());
  await page.locator('.box > p', { hasText: 'After them.' }).click();
  await page.keyboard.press('Home');
  await page.keyboard.press('Backspace');
  await state('Backspace');
  await page.keyboard.press('Backspace');
  await state('Backspace again');
  await page.keyboard.press('Control+z');
  await state('Ctrl+Z');
  await page.keyboard.press('Control+z');
  await state('Ctrl+Z');

  console.log('== Delete at end of paragraph before the cards');
  await open(two());
  await page.locator('.box > p').first().click();
  await page.keyboard.press('End');
  await page.keyboard.press('Delete');
  await state('Delete');
  await page.keyboard.press('Control+z');
  await state('Ctrl+Z');

  console.log('== Select all, type, undo');
  await open(two());
  await page.locator('.box > p').first().click();
  await page.keyboard.press('Control+a');
  await page.keyboard.type('N');
  await state('typed over all');
  await page.keyboard.press('Control+z');
  await state('Ctrl+Z');
  await page.keyboard.press('Control+z');
  await state('Ctrl+Z');

  console.log('== Shift selection over a card, then a letter');
  await open(two());
  await page.locator('.box > p').first().click();
  await page.keyboard.press('End');
  await page.keyboard.press('Shift+ArrowDown');
  console.log(await focus());
  await page.keyboard.type('q');
  await state('typed q');

  console.log('== only a picture: can you write before and after it?');
  await open(`![a boat](picture:${hold()}) Alone.`);
  console.log(await page.evaluate(`document.querySelector('.box').innerHTML.replace(/ (src|data-picture)="[^"]*"/g,'').slice(0,80)`), await page.evaluate(`[...document.querySelector('.box').children].map(e=>e.tagName).join()`));
  await page.locator('.box').click({ position: { x: 20, y: 3 } });
  await page.keyboard.type('top');
  await state('click top edge, type');

  console.log('== two cards: a line between them?');
  await open(two());
  const second = await page.locator('.box figure').nth(1).boundingBox();
  await page.mouse.click(second!.x + 30, second!.y - 4);
  await page.keyboard.type('between');
  await state('click between, type');

  console.log('== undo in a caption');
  await open(two());
  await page.locator('.box figcaption').first().click();
  await page.keyboard.press('End');
  await page.keyboard.type(' xx');
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Control+z'); await state('Ctrl+Z'); }

  console.log('== Ctrl+A in caption, then type');
  await open(two());
  await page.locator('.box figcaption').first().click();
  await page.keyboard.press('Control+a');
  console.log('selected:', JSON.stringify(await page.evaluate(`getSelection().toString().slice(0,80)`)));
  await page.keyboard.type('new');
  await state('typed new');
  console.log('== Backspace emptying a caption');
  await open(two());
  await page.locator('.box figcaption').nth(1).focus();
  await page.keyboard.press('Backspace');
  await state('Backspace in empty caption');
} catch (e) {
  console.log(e);
} finally {
  await browser.close();
  await app.close();
  process.exit(0);
}
