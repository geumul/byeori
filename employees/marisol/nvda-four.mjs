// nvda-focus.mjs, but for the pages you only get when something's off: purge refused, stale delete, logged out, server error.
// From anouk's nvda-probe.mjs (sallimmang#36). What NVDA says after each full page load, and where the keyboard is.
// env: REPO, SCRATCH, SAYALL=on|off, FAKE_NVDA=1 WAIT=500 for a dry run on Linux.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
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
  await p.locator('#new_label_1').fill('Source');
  await button('Make type');
  await p.waitForSelector('text=Saved.');
  const add = async (n) => {
    await p.goto(`${base}/admin/types/recipe/entries/new`);
    await p.getByLabel('Title').fill(`Soup ${n}`);
    if (await p.getByLabel('Source').count()) await p.getByLabel('Source').fill('Grandma');
  };
  for (const n of [1, 2]) { await add(n); await button('Add entry'); await p.waitForSelector('text=Added'); }
  const oldVersion = (v) => p.locator('main input[name=version]').evaluateAll((all, v) => all.forEach((e) => { e.value = v; }), v);

  // Stale delete: the entry was saved once more, the page still holds version 1.
  await p.goto(`${base}/admin/types/recipe/entries`);
  await p.locator('ol a').first().click();
  await button('Save entry');
  await p.waitForSelector('text=Saved.');
  for (const n of [1, 2]) {
    await p.goto(`${base}/admin/types/recipe/entries`);
    await p.locator('ol a').first().click();
    await p.click('text=Delete this entry');
    await p.waitForSelector('text=Delete this entry?');
    await oldVersion('1');
    await heard(`stale delete, ${n}`, /someone saved this entry after you opened this page, so nothing was deleted/i, () => button('Delete entry'));
  }
  // Purge refused: the type changed since.
  await p.goto(`${base}/admin/types/recipe`);
  await p.uncheck('#keep_source');
  await button('Save changes');
  await p.waitForSelector('text=Saved.');
  for (const n of [1, 2]) {
    await p.goto(`${base}/admin/types/recipe/fields/source/purge`);
    await oldVersion('1');
    await heard(`purge refused, ${n}`, /changed since you opened this page, so no values were removed[\s\S]*decide again there/i, () => button('Remove its values'));
  }
  // Server error: something else holds the file. The page comes after sallimmang's 2 seconds of waiting.
  const hold = async (act) => {
    const db = new DatabaseSync(join(scratch, 'nvda.sqlite'));
    db.exec('BEGIN EXCLUSIVE');
    try { await act(); } finally { db.exec('ROLLBACK'); db.close(); }
  };
  for (const n of [1, 2]) {
    await add(`E${n}`);
    await hold(() => heard(`server error after a save, ${n}`, /something went wrong on the server, so nothing was saved[\s\S]*tell whoever runs sallimmang[\s\S]*fixed it, press send again/i, () => button('Add entry')));
    await p.goto(`${base}/admin/load-types`);
    await hold(() => heard(`server error opening a page, ${n}`, /something went wrong on the server, so this page can.{0,2}t be shown[\s\S]*tell whoever runs sallimmang[\s\S]*fixed it, load this page again/i, () => p.getByRole('link', { name: 'Types', exact: true }).first().press('Enter')));
  }
  // Logged out while the form was open.
  for (const n of [1, 2]) {
    await add(`L${n}`);
    await p.context().clearCookies();
    await heard(`logged out, ${n}`, /you were logged out, so nothing was saved or changed[\s\S]*press send again/i, () => button('Add entry'));
    await p.goto(`${base}/admin/login`);
    await p.fill('#password', 'pick-one');
    await p.press('#password', 'Enter');
    await p.waitForSelector('text=Make a type');
  }
} finally {
  console.log(`\nREPO ${process.env.REPO} say all ${sayAll ? 'on' : 'off'}\nwhat | heard | keyboard\n${results.join('\n')}`);
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
