// nvda-four.mjs, but for delete refused because something points at it (#67) and purge refused with its next step (#66).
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

  // Two types that point at each other's entries, loaded from a file, because the form can't make a reference yet.
  const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 5, types: [
    { key: 'person', label: 'Person', fields: [F('name', 'Name', 'text')] },
    { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text'), F('cook', 'Cook', 'reference', { target: 'person' })] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await button('Load');
  await p.waitForSelector('text=Loaded.');
  const add = async (type, values) => {
    await p.goto(`${base}/admin/types/${type}/entries/new`);
    for (const [key, value] of Object.entries(values)) await p.locator(`[name=f_${key}]`).fill(value);
    await button('Add entry');
    await p.waitForSelector('text=Added');
  };
  await add('person', { name: 'Ana' });
  await p.goto(`${base}/admin/types/person/entries`);
  await p.locator('ol a').first().click();
  const ana = p.url();
  await add('recipe', { title: 'Soup', cook: ana.split('/').at(-1) });
  await add('recipe', { title: 'Bread', cook: ana.split('/').at(-1) });
  const tryDelete = async (what, wanted) => {
    for (const n of [1, 2]) {
      await p.goto(`${ana}/delete`);
      await heard(`${what}, ${n}`, wanted, () => button('Delete entry'));
    }
  };
  // Every piece up to the last word, so a line that stops halfway is a NO.
  await tryDelete('delete refused', /not deleted[\s\S]*2 entries point at[\s\S]*Ana[\s\S]*through[\s\S]*Cook[\s\S]*Soup[\s\S]*Bread[\s\S]*change those first, then delete/i);
  await p.goto(`${base}/admin/types/recipe`);
  await p.uncheck('#keep_cook');
  await button('Save changes');
  await p.waitForSelector('text=Saved.');
  await tryDelete('delete refused, removed field', /not deleted[\s\S]*a removed field[\s\S]*Soup[\s\S]*Bread[\s\S]*remove the values of[\s\S]*then delete[\s\S]*can.{0,2}t be undone[\s\S]*remove its values/i);
  for (const n of [1, 2]) {
    await p.goto(`${base}/admin/types/recipe/fields/cook/purge`);
    await p.locator('main input[name=version]').evaluateAll((all) => all.forEach((e) => { e.value = '1'; }));
    await heard(`purge refused, ${n}`, /no values were removed[\s\S]*open the type as it is now[\s\S]*then decide again there/i, () => button('Remove its values'));
  }
} finally {
  console.log(`\nREPO ${process.env.REPO} say all ${sayAll ? 'on' : 'off'}\nwhat | heard | keyboard\n${results.join('\n')}`);
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
