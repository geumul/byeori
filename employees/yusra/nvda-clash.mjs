// What NVDA says on the clash screen (sallimmang#202) and the entry form's refusal (#205). Prints, judges nothing.
// env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none, clearSpokenPhraseLog: none, spokenPhraseLog: async () => ['(fake)'] }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const scratch = process.env.SCRATCH;
const all = [];
if (!fake) {
  const { NVDAClient } = createRequire(import.meta.url)('./node_modules/@guidepup/guidepup/lib/windows/NVDA/NVDAClient.js');
  const emit = NVDAClient.prototype.emit;
  NVDAClient.prototype.emit = function (event, ...rest) {
    if (event === 'speak') all.push(rest[0]);
    return emit.call(this, event, ...rest);
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 50 : ms));
const base = 'http://127.0.0.1:3101';
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'ignore',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, `nvda-${Date.now()}.sqlite`) } });
for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break; }
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.name ? ' ' + e.name : ''}${e.type === 'radio' ? ':' + e.value : ''} ${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; });
const said = async (what, act, wait = 1500) => {
  await nvda.clearSpokenPhraseLog();
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(await nvda.spokenPhraseLog())}   [keyboard: ${await where()}]`);
};
const button = (name) => p.getByRole('button', { name, exact: true }).press('Enter');
const submit = async (what, name) => {
  await p.getByRole('button', { name, exact: true }).focus();
  await sleep(3000);
  all.length = 0;
  await (fake ? p.keyboard.press('Enter') : nvda.press('Enter'));
  await sleep(10000);
  console.log(`${what}, everything spoken in 10 s: ${JSON.stringify(all)}   [keyboard: ${await where()}]`);
};
const key = (name, wait) => said(name, () => (fake ? p.keyboard.press(name) : nvda.press(name)), wait);
const down = async (n) => {
  await nvda.press('Control+Home');
  await sleep(1000);
  for (let i = 1; i <= n; i++) await said(`down ${i}`, () => nvda.next(), 1200);
};
const tabTo = async (name, value) => {
  for (let i = 0; i < 12; i++) {
    await key('Tab');
    if (await p.evaluate(([n, v]) => document.activeElement.name === n && (!v || document.activeElement.value === v), [name, value])) return;
  }
  console.log('never got to', name);
};
try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForSelector('text=Make a type');
  const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 7, types: [
    { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text', { required: true }), F('steps', 'Steps', 'long_text'), F('minutes', 'Minutes', 'number')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await button('Load');
  await p.waitForSelector('text=Loaded.');
  await p.goto(`${base}/admin/types/recipe/entries/new`);
  await p.getByLabel('Title').fill('Soup');
  await p.getByLabel('Steps').fill('Boil it.');
  await p.getByLabel('Minutes').fill('30');
  await button('Add entry');
  await p.waitForSelector('main [role=status]');
  await p.goto(`${base}/admin/types/recipe/entries`);
  const change = base + await p.getByRole('link', { name: /Soup/ }).first().getAttribute('href');
  await p.goto(change);
  const them = await context.newPage();
  await them.goto(change);
  await them.getByLabel('Title').fill('Leek soup');
  await them.getByLabel('Steps').fill('Boil it slowly, with the lid on, and stir it now and then so that it does not catch at the bottom.');
  await them.getByLabel('Minutes').fill('45');
  await them.getByRole('button', { name: 'Save entry' }).press('Enter');
  await them.waitForSelector('main [role=status]');
  await them.close();
  await p.getByLabel('Title').fill('Lentil soup');
  await p.getByLabel('Steps').fill('Fry it, then boil.');

  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  if (!process.env.ONLY) {
  console.log('\n===== CLASH');
  await submit('after Save', 'Save entry');
  await submit('after Save again', 'Save entry');
  await p.locator('input[name=pick_title][value=yours]').check();
  await p.locator('input[name=pick_steps][value=yours]').check();
  await submit('after picking both', 'Save entry');
  }
  for (const go of [1, 2, 3, 4, 5]) {
    console.log(`\n===== #205 REFUSAL, go ${go}: add with no title`);
    await p.goto(`${base}/admin/types/recipe/entries/new`);
    await p.getByLabel('Minutes').fill('soon');
    await submit('after Add', 'Add entry');
  }
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
