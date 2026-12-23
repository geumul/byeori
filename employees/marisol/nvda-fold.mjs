// What NVDA says on the type form with folded fields (sallimmang#104): by line, Tab, opening one, one unticked and folded, a refusal and its link.
// Prints, judges nothing. Same yml and env as nvda-focus.mjs.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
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
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'inherit',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, 'nvda.sqlite') } });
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
  const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 5, types: [
    { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text', { required: true }), F('minutes', 'Minutes', 'number'), F('method', 'Method', 'long_text')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await button('Load');
  await p.waitForSelector('text=Loaded.');
  const T = `${base}/admin/types/recipe`;
  const line = (i) => p.locator('details.field > summary').nth(i);
  const unfold = async (i) => { if (await p.locator('details.field').count()) await line(i).click(); }; // nothing to unfold before #104
  const open = async () => { await p.goto(T); await sleep(2500); };
  await p.goto(T); await unfold(2); await p.uncheck('#keep_method'); await button('Save changes'); await p.waitForSelector('main [role=status]');
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: sayAll } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);
  const down = async (n) => { await nvda.press('Control+Home'); for (let i = 1; i <= n; i++) await said(`down ${i}`, () => nvda.next(), 1100); };
  console.log('\n===== AS IT OPENS, by line');
  await open(); await down(18);
  if (await p.locator('details.field').count()) {
    console.log('\n===== ENTER ON TITLE, then on with Tab, then back on the line and Enter again');
    await open(); await p.locator('details.field').first().locator('summary').first().focus(); await sleep(1500);
    await said('Enter', () => nvda.press('Enter'), 1800);
    for (let i = 1; i <= 5; i++) await said(`Tab ${i}`, () => nvda.press('Tab'), 1300);
    for (let i = 1; i <= 5; i++) await said(`Shift+Tab ${i}`, () => nvda.press('Shift+Tab'), 1300);
    await said('Enter', () => nvda.press('Enter'), 1800);
    console.log('\n===== KEEP UNTICKED ON MINUTES, FOLDED, by line');
    await open(); await line(1).click(); await p.uncheck('#keep_minutes'); await line(1).click(); await sleep(800); await down(16);
  }
  console.log('\n===== REFUSED: MINUTES WITHOUT A LABEL');
  await open(); await unfold(1); await p.fill('#label_minutes', ' ');
  await heard('refused page', () => button('Save changes'), 9000);
  await said('Tab to the link', () => nvda.press('Tab'), 1500);
  await said('Enter on it', () => nvda.press('Enter'), 2500);
  console.log('focus on', await p.evaluate(() => document.activeElement.id));
  if (await p.locator('details.field').count()) {
    await line(1).click(); await p.locator('[role=alert] a').first().focus(); await sleep(1500);
    await said('the same link, field folded again', () => nvda.press('Enter'), 2500);
    console.log('open:', await p.locator('details.field').nth(1).evaluate((x) => x.open), 'focus on', await p.evaluate(() => document.activeElement.id));
  }
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
