// What NVDA says on the entry list and the types page (sallimmang#103): the whole page read out, then line by line, list by list and
// with Tab (bookings: two references). "page opens" always comes out empty, spokenPhraseLog misses it. Prints, judges nothing. Same yml as nvda-focus.mjs. env: REPO, SCRATCH, SAYALL=on|off, FAKE_NVDA=1 for a dry run on Linux.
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
const sayAll = process.env.SAYALL !== 'off';
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 5 : ms));
const base = 'http://127.0.0.1:3101';
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'inherit',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, 'nvda.sqlite') } });
for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break; }
const browser = await chromium.launch({ channel: 'chrome', headless: !!fake, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const said = async (what, act, wait) => {
  await nvda.clearSpokenPhraseLog();
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(await nvda.spokenPhraseLog())}`);
};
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
    { key: 'person', label: 'Person', fields: [F('name', 'Name', 'text')] },
    { key: 'tool', label: 'Tool', fields: [F('name', 'Name', 'text'), F('since', 'Since', 'date'), F('place', 'Place', 'text')] },
    { key: 'booking', label: 'Booking', fields: [F('guest', 'Guest', 'reference', { target: 'person' }), F('room', 'Room', 'reference', { target: 'tool' }), F('day', 'Day', 'date'), F('nights', 'Nights', 'number')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await button('Load');
  await p.waitForSelector('text=Loaded.');
  for (const [name, since, place] of [['Saw', '', ''], ['Ladder', '2026-12-02', 'Shed'], ['Drill', '2026-12-01', 'Kitchen']]) {
    await p.goto(`${base}/admin/types/tool/entries/new`);
    for (const [label, value] of [['Name', name], ['Since', since], ['Place', place]]) await p.getByLabel(label).fill(value);
    await button('Add entry');
    await p.waitForSelector('main [role=status]');
  }
  await p.goto(`${base}/admin/types/person/entries/new`);
  await p.getByLabel('Name').fill('Ana');
  await button('Add entry');
  await p.waitForSelector('main [role=status]');
  for (const day of ['2026-12-24', '2027-01-02']) {
    await p.goto(`${base}/admin/types/booking/entries/new`);
    await p.getByLabel('Guest').selectOption({ index: 1 });
    await p.getByLabel('Room').selectOption({ index: 1 });
    await p.getByLabel('Day').fill(day);
    await p.getByLabel('Nights').fill('2');
    await button('Add entry');
    await p.waitForSelector('main [role=status]');
  }
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: sayAll } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);
  for (const [name, url] of [['ENTRIES', '/admin/types/tool/entries'], ['BOOKINGS', '/admin/types/booking/entries'], ['TYPES', '/admin']]) {
    console.log(`\n===== ${name}`);
    await said('page opens', () => p.goto(base + url), 5000);
    await nvda.press('Control+Home');
    for (let i = 1; i <= 26; i++) await said(`down ${i}`, () => nvda.next(), 1200);
    await nvda.press('Control+Home');
    for (let i = 1; i <= 3; i++) await said(`L ${i}`, () => nvda.press('l'), 1500);
    await nvda.press('Control+Home');
    for (let i = 1; i <= 7; i++) await said(`I ${i}`, () => nvda.press('i'), 1500);
    await p.goto(base + url);
    await sleep(3000);
    for (let i = 1; i <= 10; i++) await said(`Tab ${i}`, () => nvda.press('Tab'), 1500);
  }
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
