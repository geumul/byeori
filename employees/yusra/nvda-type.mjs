// What NVDA says on the folded type form (sallimmang#104): reading down, Tab, opening and closing a field, and a
// refusal's link into a box. Prints, judges nothing. From marisol's nvda-rows.mjs; runs on a windows-latest runner
// (marisol's nvda-focus.yml with code: [fix]). env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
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
try {
  p = await (await browser.newContext(fake ? {} : { viewport: null })).newPage();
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
  await p.goto(`${base}/admin/types/recipe/entries/new`);
  await p.getByLabel('Title').fill('Soup');
  await button('Add entry');
  await p.waitForSelector('main [role=status]');

  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);
  const open = async () => {
    await said('page opens', () => p.goto(`${base}/admin/types/recipe`), 5000);
    await nvda.press('Control+Home');
    await sleep(1000);
  };
  console.log('\n===== READING DOWN, all folded');
  await open();
  for (let i = 1; i <= 16; i++) await said(`down ${i}`, () => nvda.next(), 1200);

  console.log('\n===== TAB to the Title field, open it, read it, Tab into it');
  await open();
  for (let i = 1; i <= 14; i++) {
    await said(`Tab ${i}`, () => nvda.press('Tab'));
    if ((await where()).startsWith('SUMMARY Title')) break;
  }
  await said('Enter (opens)', () => nvda.press('Enter'), 2500);
  for (let i = 1; i <= 8; i++) await said(`down inside ${i}`, () => nvda.next(), 1200);
  await open();
  for (let i = 1; i <= 14; i++) {
    await nvda.press('Tab'); await sleep(800);
    if ((await where()).startsWith('SUMMARY Title')) break;
  }
  await nvda.press('Enter'); await sleep(2000);
  for (let i = 1; i <= 5; i++) await said(`Tab inside ${i}`, () => nvda.press('Tab'));
  await said('Shift+Tab to the line', async () => { for (let i = 0; i < 8 && !(await where()).startsWith('SUMMARY Title'); i++) { await nvda.press('Shift+Tab'); await sleep(800); } });
  await said('Enter (closes)', () => nvda.press('Enter'), 2500);

  console.log('\n===== REFUSAL: require Minutes while one entry has none');
  await p.goto(`${base}/admin/types/recipe`);
  await p.locator('details.field > summary', { hasText: 'Minutes' }).click();
  await p.locator('details.field[open]').getByLabel('Required').check();
  await said('page after Save', () => button('Save changes'), 6000);
  console.log('open fields:', await p.locator('details.field[open] > summary').allTextContents());
  console.log('alert:', await p.locator('[role=alert]').innerHTML());
  await nvda.press('Control+Home'); await sleep(1500);
  for (let i = 1; i <= 26; i++) await said(`down ${i}`, () => nvda.next(), 1200);
  await nvda.press('Control+Home'); await sleep(1500);
  for (let i = 1; i <= 8; i++) {
    await said(`K ${i} (next link)`, () => nvda.press('k'));
    if (await p.evaluate(() => document.activeElement.getAttribute('href')?.startsWith('#'))) break;
    const last = (await nvda.spokenPhraseLog()).join(' ');
    if (/go to|minutes/i.test(last) && !/entries of this type/i.test(last)) break;
  }
  await said('Enter on that link', () => nvda.press('Enter'), 3000);
  await said('down after it', () => nvda.next());
  await said('Tab after it', () => nvda.press('Tab'));
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
