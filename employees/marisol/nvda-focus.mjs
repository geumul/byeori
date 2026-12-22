// From anouk's nvda-probe.mjs (sallimmang#36). What NVDA says after each full page load, and where the keyboard is.
// env: REPO, SCRATCH, SAYALL=on|off, FAKE_NVDA=1 WAIT=500 for a dry run on Linux.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const fake = process.env.FAKE_NVDA;
const { nvda, windowsActivate } = fake
  ? { nvda: { start: async () => {}, stop: async () => {}, capture: async (act) => (await act(), { spokenPhrase: '(fake)' }) }, windowsActivate: async () => {} }
  : await import('@guidepup/guidepup');
const scratch = process.env.SCRATCH;
const sayAll = process.env.SAYALL !== 'off';
const WAIT = Number(process.env.WAIT ?? 9000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
let p;

async function heard(what, wanted, act) {
  const { spokenPhrase } = await nvda.capture(async () => { await act(); await sleep(WAIT); }, { capture: true });
  const at = await p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.id ? '#' + e.id : ''}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''}`; });
  const yes = wanted.test(spokenPhrase);
  console.log(`\n--- ${what} (keyboard on ${at})\n${spokenPhrase || '(nothing)'}\n--- heard: ${yes ? 'YES' : 'NO'}`);
  results.push(`${what} | ${yes ? 'yes' : 'no'} | ${at}`);
}

const base = 'http://127.0.0.1:3101';
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'inherit',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, 'nvda.sqlite') } });
for (let i = 0; i < 60; i++) { await sleep(500); if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break; }
const browser = await chromium.launch({ channel: 'chrome', headless: !!fake, args: ['--force-renderer-accessibility', '--start-maximized'] });
const button = (name) => p.getByRole('button', { name, exact: true }).press('Enter');
try {
  p = await (await browser.newContext({ viewport: null })).newPage();
  p.setDefaultTimeout(20_000);
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: sayAll } } });
  await p.setContent('<title>control</title><h1>Control page</h1><button onclick="setTimeout(() => (out.textContent = \'the kettle is on\'), 1000)">Go</button><div role="status" id="out"></div>');
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(fake ? 0 : 3000);
  await heard('control', /the kettle is on/i, async () => { await p.focus('button'); await p.keyboard.press('Enter'); });

  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'wrong');
  await heard('login: wrong password', /password isn.{0,2}t right/i, () => p.press('#password', 'Enter'));
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForSelector('text=Make a type');

  const newType = async (name) => {
    await p.goto(`${base}/admin/new-type`);
    await p.getByLabel('Name').fill(name);
    const row = p.locator('fieldset').first();
    await row.getByLabel('Label').fill('Title');
    await row.getByLabel('Required').check();
  };
  await newType('Recipe');
  await heard('type: Saved.', /saved\./i, () => button('Make type'));
  for (const n of [1, 2, 3]) {
    await newType('Recipe');
    await heard(`type: refused, key taken, ${n}`, /already/i, () => button('Make type'));
  }
  await p.goto(`${base}/admin/types/recipe/entries/new`);
  for (const n of [1, 2, 3]) {
    await p.getByLabel('Title').fill(`Soup ${n}`);
    await heard(`entry: Added, ${n}`, new RegExp(`added soup ${n}[\\s\\S]{0,20}open it`, 'i'), () => button('Add entry'));
  }
  await p.getByLabel('Title').fill('');
  await heard('entry: refused, title empty', /title is required/i, () => button('Add entry'));
  // Same refusal on a long form. The type form is long and silent, so is it the length?
  await newType('Long');
  for (let i = 1; i < 5; i++) await p.locator(`#new_label_${i}`).fill(`Field ${i}`);
  await button('Make type');
  for (let round = 0; round < 8; round++) {
    await p.goto(`${base}/admin/types/long`);
    for (const i of [0, 1]) await p.locator(`#new_label_${i}`).fill(`More ${round} ${i}`);
    await button('Save changes');
    await p.waitForSelector('text=Saved.');
  }
  for (const n of [1, 2, 3]) {
    await p.goto(`${base}/admin/types/long/entries/new`);
    await heard(`long entry form: refused, title empty, ${n}`, /title is required/i, () => button('Add entry'));
  }
  await p.goto(`${base}/admin/types/recipe/entries`);
  await p.locator('ol a').first().click();
  for (const n of [1, 2]) await heard(`entry: Saved., ${n}`, /saved\./i, () => button('Save entry'));
  for (const n of [1, 2]) {
    await p.goto(`${base}/admin/types/recipe/entries`);
    await p.locator('ol a').first().click();
    await p.click('text=Delete this entry');
    await heard(`entry: Deleted., ${n}`, /deleted\./i, () => button('Delete entry'));
  }
  await p.goto(`${base}/admin/tokens`);
  for (const n of [1, 2]) {
    await p.locator('main input[type=text], main input:not([type])').first().fill(`website ${n}`);
    await heard(`token made, ${n}`, /is made/i, () => p.locator('main form button').first().press('Enter'));
  }
  writeFileSync(join(scratch, 'bad.json'), 'not a type file');
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('#file', join(scratch, 'bad.json'));
  await heard('load: refused, not a type file', /alert|file/i, () => button('See what it changes'));
  const file = await (await p.request.get(`${base}/admin/type-file`)).text();
  writeFileSync(join(scratch, 'types.json'), file.replace('"Recipe"', '"Dish"'));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('#file', join(scratch, 'types.json'));
  await button('See what it changes');
  await p.waitForSelector('text=Load these types?');
  await heard('load: Loaded.', /loaded\./i, () => button('Load'));
} finally {
  console.log(`\nREPO ${process.env.REPO} say all ${sayAll ? 'on' : 'off'}\nwhat | heard | keyboard\n${results.join('\n')}`);
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
