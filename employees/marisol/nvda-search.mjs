// What NVDA says when you search the entry list (sallimmang#109): the box, a page with one hit, many, older, none.
// Prints, judges nothing. Same yml and env as nvda-focus.mjs.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none, clearSpokenPhraseLog: none, capture: async (act) => { await act(); return { spokenPhrase: '(fake)' }; }, spokenPhraseLog: async () => ['(fake)'] }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const scratch = process.env.SCRATCH;
const sayAll = process.env.SAYALL !== 'off';
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 5 : ms));
const base = 'http://127.0.0.1:3101';
const db = join(scratch, 'nvda.sqlite');
{
  const { openStore } = await import(pathToFileURL(join(process.env.REPO, 'src/store.ts')).href);
  const st = openStore(db); const F = (key, label, kind) => ({ key, label, kind, required: false, hidden: false });
  st.createType({ key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text'), F('method', 'Method', 'long_text')] });
  for (let i = 0; i < 60; i++) st.createEntry('recipe', { title: `Dish ${i}`, method: i === 40 ? 'Finish with parsley.' : 'Boil.' });
  st.close();
}
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'inherit',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: db } });
for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break; }
const browser = await chromium.launch({ channel: 'chrome', headless: !!fake, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
// Keys through NVDA: the log. What Playwright does (a page that opens): capture, the log misses it. Capture around an NVDA key hangs for good.
const within = (what, act) => Promise.race([act(), new Promise((_, no) => setTimeout(() => no(new Error(`${what}: no answer in 25 s`)), 25_000).unref())]);
const said = (what, act, wait) => within(what, async () => {
  await nvda.clearSpokenPhraseLog(); await act(); await sleep(wait);
  console.log(`${what}: ${JSON.stringify(await nvda.spokenPhraseLog())}`);
});
const heard = (what, act, wait) => within(what, async () => {
  const { spokenPhrase } = await nvda.capture(async () => { await act(); await sleep(wait); }, { capture: true });
  console.log(`${what}: ${JSON.stringify(spokenPhrase)}`);
});
const button = (name) => p.getByRole('button', { name, exact: true }).press('Enter');
try {
  p = await (await browser.newContext({ viewport: null })).newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForSelector('text=Make a type');
  const L = `${base}/admin/types/recipe/entries`;
  await p.goto(L);
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: sayAll } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);
  const search = (text) => async () => { await p.fill('#q', text); await Promise.all([p.waitForNavigation(), p.press('#q', 'Enter')]); };
  console.log('\n===== THE LIST, by line');
  await p.goto(L); await sleep(2500); await nvda.press('Control+Home');
  for (let i = 1; i <= 14; i++) await said(`down ${i}`, () => nvda.next(), 1100);
  console.log('\n===== TAB INTO THE BOX');
  await p.getByRole('link', { name: 'Change this type' }).focus(); await sleep(1000);
  for (let i = 1; i <= 2; i++) await said(`Tab ${i}`, () => nvda.press('Tab'), 1300);
  for (const text of ['parsley', 'dish', 'dish stew']) {
    console.log(`\n===== SEARCH: ${text}`);
    await heard('page', search(text), 7000);
    for (let i = 1; i <= 3; i++) await said(`Tab ${i}`, () => nvda.press('Tab'), 1500);
    if (text !== 'dish') continue;
    await heard('older', () => Promise.all([p.waitForNavigation(), p.getByRole('link', { name: 'Older entries' }).press('Enter')]), 7000);
  }
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
