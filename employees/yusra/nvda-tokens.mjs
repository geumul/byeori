// What NVDA says on the token list (sallimmang#110): one token and two, reading down and Tab. Prints, judges nothing.
// From nvda-entry.mjs; runs on a windows-latest runner (marisol's nvda-focus.yml with code: [main, fix]).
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
const open = async () => {
  await said('page opens', () => p.goto(`${base}/admin/tokens`), 5000);
  await nvda.press('Control+Home');
  await sleep(1000);
};
const down = async (n) => { for (let i = 1; i <= n; i++) await said(`down ${i}`, () => nvda.next(), 1200); };
const tab = async (n) => { for (let i = 1; i <= n; i++) await said(`Tab ${i}`, () => nvda.press('Tab')); };
const make = async (name, types, write) => {
  await p.goto(`${base}/admin/tokens`);
  await p.fill('#token_name', name);
  if (write) await p.check('#access_write');
  for (const t of types) await p.check(`#type_${t}`);
  await p.getByRole('button', { name: 'Make token', exact: true }).press('Enter');
  await p.waitForSelector('main [role=status]');
};
try {
  p = await (await browser.newContext(fake ? {} : { viewport: null })).newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForSelector('text=Make a type');
  const F = (key, label, kind) => ({ key, label, kind, required: false });
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 5, types: [
    { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text')] },
    { key: 'person', label: 'Person', fields: [F('name', 'Name', 'text')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await p.getByRole('button', { name: 'Load', exact: true }).press('Enter');
  await p.waitForSelector('text=Loaded.');
  await make('website', ['recipe'], false);

  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  console.log('\n===== ONE token, reading down');
  await open();
  await down(34);
  console.log('\n===== ONE token, Tab from the top');
  await open();
  await tab(9); // one too many and focus leaves the page, and everything after reads blank

  await make('kitchen tablet', ['recipe', 'person'], true);
  console.log('\n===== TWO tokens, reading down');
  await open();
  await down(40);
  console.log('\n===== TWO tokens, Tab from the top');
  await open();
  await tab(10);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
