// What NVDA says about a picture's card in formatted text (sallimmang#342): the caption, the picture, a picked card. Prints.
// env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const all = [];
if (!fake) {
  const { NVDAClient } = createRequire(import.meta.url)('./node_modules/@guidepup/guidepup/lib/windows/NVDA/NVDAClient.js');
  const emit = NVDAClient.prototype.emit;
  NVDAClient.prototype.emit = function (event, ...rest) {
    if (event === 'speak') all.push(rest[0]);
    return emit.call(this, event, ...rest);
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 300 : ms));
const src = (file) => import(pathToFileURL(join(process.env.REPO, 'src', file)).href);
const { buildApp } = await src('app.ts');
const { openStore } = await src('store.ts');
const { createType } = await src('types.ts');
const { createEntry } = await src('entries.ts');
const { addPerson, makeLink, setPassword } = await src('people.ts');

const { shrink } = await src('shrink.ts');
const { readFileSync } = await import('node:fs');

const store = openStore(join(process.env.SCRATCH, `nvda-${Date.now()}.sqlite`));
createType(store, { label: 'Story', fields: [
  { label: 'Title', kind: 'text', required: true },
  { label: 'Body', kind: 'rich_text', required: false },
  { label: 'Byline', kind: 'text', required: false },
] });
const shot = await shrink(readFileSync(join(process.env.REPO, 'demo/boat.jpg')));
const hold = () => store.holdPicture('story', 'body', shot);
const made = () => createEntry(store, 'story', { title: 'Ferry', body: `Before the boats.\n\n![a fishing boat](picture:${hold()}) The harbour in 1968.\n\n![](picture:${hold()})\n\nAfter them.` }).entry.id;

const app = buildApp({ password: 'pick-one', store });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; const s = getSelection(); const picked = document.querySelectorAll('.box figure.picked').length; return `${e.tagName} ${(e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 30)} | at ${s.anchorNode?.nodeName} ${JSON.stringify((s.anchorNode?.textContent || '').slice(0, 14))} | cards ${document.querySelectorAll('.box figure').length} picked ${picked}`; }).catch(() => '?');
const heard = async (what, act, wait = 2500) => {
  all.length = 0;
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(all)}   [${await where()}]`);
};
const key = (name, wait) => heard(name, () => (fake ? p.keyboard.press(name) : nvda.press(name)), wait);
const title = (t) => console.log(`\n===== ${t}`);
const open = async () => { await p.goto(`${base}/admin/types/story/entries/${made()}`); await p.waitForSelector('.box figure'); await p.bringToFront(); await sleep(2500); };
const variant = (name) => (name === 'textbox' ? p.evaluate(() => document.querySelectorAll('.box figcaption').forEach((c) => { c.setAttribute('role', 'textbox'); c.setAttribute('aria-multiline', 'true'); })) : null);

try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await p.fill('[type=password]', 'pick-one');
  await p.press('[type=password]', 'Enter');
  await p.waitForLoadState();
  await sleep(2000);
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  for (const how of ['as built', 'textbox']) {
    title(`${how}: TAB from Title, through the box`);
    await open(); await variant(how);
    await p.getByLabel('Title').focus(); await sleep(1500);
    for (let i = 0; i < 17; i++) { await key('Tab'); if (await p.evaluate(() => document.activeElement.name === 'f_byline')) break; }
  }
  title('arrows down the box, from the first paragraph');
  await open();
  await p.locator('.box > p').first().click(); await sleep(2000);
  await key('Home');
  for (let i = 0; i < 6; i++) await key('ArrowDown');
  title('Delete at the end of the line above, twice, Ctrl+Z');
  await open();
  await p.locator('.box > p').first().click(); await sleep(2000);
  await key('End');
  await key('Delete', 3500);
  await key('Delete', 3500);
  await key('Control+z', 3500);
  title('click the photo, then arrow off');
  await open();
  await p.locator('.box > p').last().click(); await sleep(2000);
  await heard('click photo', () => p.locator('.box figure img').first().click(), 3500);
  await key('ArrowRight', 3000);
  title('Backspace at the start of the line under');
  await open();
  await p.locator('.box > p').last().click(); await sleep(2000);
  await key('Home');
  await key('Backspace', 3500);
  await key('Backspace', 3500);
  title('Remove picture by keyboard');
  await open();
  await p.locator('.box [data-remove]').first().focus(); await sleep(3000);
  await key('Enter', 4000);
  title('browse mode through the box');
  await open();
  await p.getByLabel('Title').focus(); await sleep(1500);
  await key('Escape');
  for (let i = 1; i <= 22; i++) await heard(`down ${i}`, () => (fake ? none() : nvda.next()), 1200);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  await app.close();
}
