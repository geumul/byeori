// What NVDA says on the entry form, a refusal, the delete page (sallimmang#107): reading down and Tab. Prints, judges
// nothing. From nvda-type.mjs; runs on a windows-latest runner (marisol's nvda-focus.yml with code: [main, fix]).
// env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none, clearSpokenPhraseLog: none, spokenPhraseLog: async () => ['(fake)'] }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const scratch = process.env.SCRATCH;
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 50 : ms));
const base = 'http://127.0.0.1:3101';
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'inherit',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, `nvda-${Date.now()}.sqlite`) } });
for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break; }
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.id ? '#' + e.id : ''} ${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; });
const said = async (what, act, wait = 1500) => {
  await nvda.clearSpokenPhraseLog();
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(await nvda.spokenPhraseLog())}   [keyboard: ${await where()}]`);
};
const button = (name) => p.getByRole('button', { name, exact: true }).press('Enter');
const open = async (url) => {
  await said('page opens', () => p.goto(url), 5000);
  await nvda.press('Control+Home');
  await sleep(1000);
};
const down = async (n) => { for (let i = 1; i <= n; i++) await said(`down ${i}`, () => nvda.next(), 1200); };
const tab = async (n) => { for (let i = 1; i <= n; i++) await said(`Tab ${i}`, () => nvda.press('Tab')); };
try {
  p = await (await browser.newContext(fake ? {} : { viewport: null })).newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForSelector('text=Make a type');
  const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 5, types: [
    { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text', { required: true }), F('cooked', 'Cooked on', 'date'), F('minutes', 'Minutes', 'number')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await button('Load');
  await p.waitForSelector('text=Loaded.');
  const add = `${base}/admin/types/recipe/entries/new`;
  await p.goto(add);
  await p.getByLabel('Title').fill('Soup');
  await button('Add entry');
  await p.waitForSelector('main [role=status]');
  await p.goto(`${base}/admin/types/recipe/entries`);
  const change = base + await p.getByRole('link', { name: /Soup/ }).first().getAttribute('href');

  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  console.log('\n===== CHANGE page, reading down');
  await open(change);
  await down(22);
  console.log('\n===== CHANGE page, Tab from the top');
  await open(change);
  await tab(10); // one more and focus leaves the page, and everything after reads blank
  console.log('\n===== ADD page, reading down');
  await open(add);
  await down(16);
  console.log('\n===== REFUSAL: add with no title and a bad date');
  await p.goto(add);
  await p.getByLabel('Cooked on').fill('soon');
  await said('page after Add', () => button('Add entry'), 6000);
  await nvda.press('Control+Home'); await sleep(1500);
  await down(24);
  console.log('\n===== DELETE page, reading down');
  await open(`${change}/delete`);
  await down(16);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
