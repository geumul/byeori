// What NVDA says on the calendar under a date box (sallimmang#258). Prints, judges nothing.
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
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.name ? ' ' + e.name : ''} ${(e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; });
const button = (name) => p.getByRole('button', { name, exact: true }).press('Enter');
// Everything spoken after a key, live regions too.
const key = async (name, wait = 2500) => {
  all.length = 0;
  await (fake ? p.keyboard.press(name) : nvda.press(name));
  await sleep(wait);
  console.log(`${name}: ${JSON.stringify(all)}   [keyboard: ${await where()}]`);
};
const read = async (n) => {
  for (let i = 1; i <= n; i++) {
    all.length = 0;
    await nvda.next();
    await sleep(1200);
    console.log(`down ${i}: ${JSON.stringify(all)}`);
  }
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
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 8, types: [
    { key: 'event', label: 'Event', fields: [F('name', 'Name', 'text', { required: true }), F('day', 'Day', 'date'), F('doors', 'Doors open', 'date_time')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await p.getByRole('button', { name: 'Load', exact: true }).press('Enter');
  await p.waitForSelector('text=Loaded.');
  await p.goto(`${base}/admin/types/event/entries/new`);
  await p.getByLabel('Name').fill('Solstice');
  await p.locator('input[name=f_day]').fill('2026-12-24');
  await p.getByRole('button', { name: 'Add entry', exact: true }).press('Enter');
  await p.waitForSelector('main [role=status]');
  await p.goto(`${base}/admin/types/event/entries`);
  const change = base + await p.getByRole('link', { name: /Solstice/ }).first().getAttribute('href');

  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);
  const fresh = async () => {
    await p.goto(change);
    await sleep(2500);
    await p.getByLabel('Name').focus();
    await sleep(2000);
  };

  console.log('\n===== Tab to the date box and its button, open it');
  await fresh();
  await key('Tab');
  await key('Tab');
  await key('Enter', 4000);
  console.log('\n===== arrows in the grid');
  for (const k of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'Home', 'End', 'PageDown', 'PageUp']) await key(k, 3000);
  console.log('\n===== pick with Enter');
  await key('ArrowRight');
  await key('Enter', 5000);
  console.log('\n===== open again, Tab about, month buttons, Escape');
  await key('Enter', 4000);
  await key('Shift+Tab');
  await key('Enter', 3000);
  await key('Shift+Tab');
  await key('Tab');
  await key('Tab');
  await key('Escape', 3000);
  await key('Escape', 3000);
  console.log('\n===== date and time with no time');
  await p.locator('input[name=f_doors]').focus();
  await sleep(2000);
  await key('Tab');
  await key('Enter', 4000);
  await key('Enter', 6000);
  console.log('\n===== reading down the page with it open');
  await fresh();
  await p.getByRole('button', { name: 'Pick a day for Day', exact: true }).click();
  await sleep(2000);
  await key('Escape', 2000);
  console.log('open:', await p.locator('.calendar:visible').count(), await where());
  await p.getByRole('button', { name: 'Pick a day for Day', exact: true }).click();
  await sleep(2000);
  await p.getByLabel('Name').focus();
  await sleep(1500);
  await key('Escape', 2000);
  await key('Control+Home', 2000);
  await read(34);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
