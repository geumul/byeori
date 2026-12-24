// What NVDA says in the box a name is typed in (sallimmang#238, #275). Prints, judges nothing.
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
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 200 : ms));
const src = (file) => import(pathToFileURL(join(process.env.REPO, 'src', file)).href);
const { buildApp } = await src('app.ts');
const { openStore } = await src('store.ts');
const { createType } = await src('types.ts');
const { createEntry } = await src('entries.ts');

const store = openStore(join(process.env.SCRATCH, `nvda-${Date.now()}.sqlite`));
createType(store, { label: 'Writer', fields: [{ label: 'Name', kind: 'text', required: true }] });
createType(store, { label: 'Story', fields: [
  { label: 'Title', kind: 'text', required: true },
  { label: 'Writer', kind: 'reference', target: 'writer', required: false },
  { label: 'Note', kind: 'text', required: false },
] });
for (let i = 0; i < 30; i++) createEntry(store, 'writer', { name: `Stringer ${i + 1}` });
createEntry(store, 'writer', { name: 'Kim Lee' });
const priya = createEntry(store, 'writer', { name: 'Priya Raman' }).entry.id;
const story = createEntry(store, 'story', { title: 'Ferry', writer: priya }).entry;

const app = buildApp({ password: 'pick-one', store });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.id ? '#' + e.id : ''} ${(e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; }).catch(() => '?');
const heard = async (what, act, wait = 2500) => {
  all.length = 0;
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(all)}   [keyboard: ${await where()}]`);
};
const key = (name, wait) => heard(name, () => (fake ? p.keyboard.press(name) : nvda.press(name)), wait);
const type = (words) => heard(`types "${words}"`, () => p.keyboard.type(words, { delay: 250 }), 4000);
const title = (t) => console.log(`\n===== ${t}`);
const fresh = async (path, focus) => {
  await p.goto(base + path);
  await sleep(2500);
  await p.locator(focus).focus();
  await sleep(1500);
};
try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForLoadState();
  await sleep(2000);

  const newPage = '/admin/types/story/entries/new';
  const change = `/admin/types/story/entries/${story.id}`;

  title('NEW: Tab in, type, arrows, pick, Change, Escape');
  await fresh(newPage, 'input[name=f_title]');
  await key('Tab');
  await key('ArrowDown', 3500);
  await key('Escape');
  await type('stri');
  await key('ArrowDown');
  await key('ArrowDown');
  await key('ArrowDown');
  await key('ArrowUp');
  await key('Enter', 3500);
  await key('Enter', 3500);
  await key('Tab');
  await key('Tab');
  await key('Shift+Tab');
  await key('Shift+Tab');
  await key('Escape');

  title('NEW: nothing found, one found, Enter from the box');
  await fresh(newPage, 'input[name=f_title]');
  await key('Tab');
  await type('zz');
  await key('Backspace', 3500);
  await key('Backspace', 3500);
  await type('kim');
  await key('Enter');
  await key('Enter', 3500);

  title('NEW: words, nothing picked, Enter on Save');
  await fresh(newPage, 'input[name=f_title]');
  await key('Tab');
  await type('stri');
  await key('Tab');
  await p.locator('main form button[type=submit], main form button:not([type])').first().focus();
  await sleep(2000);
  await key('Enter', 6000);

  title('CHANGE: Tab onto a picked name');
  await fresh(change, 'input[name=f_title]');
  await key('Tab');
  await key('Enter', 3500);
  await key('Tab');
  await key('Tab');

  title('CHANGE: reading down');
  await p.goto(base + change);
  await sleep(2500);
  if (!fake) await nvda.press('Control+Home');
  await sleep(1000);
  for (let i = 1; i <= 14; i++) await heard(`down ${i}`, () => nvda.next(), 1200);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  await app.close();
}
