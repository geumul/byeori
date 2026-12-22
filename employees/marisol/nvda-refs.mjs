// nvda-four.mjs, but for references: Update the lists and a pick that's gone (#73), delete refused with 2 and with 60 in the
// way, live and removed field (#77).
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
  for (const name of ['Ana', 'Ben', 'Cal']) await add('person', { name });
  const idOf = async (name) => {
    await p.goto(`${base}/admin/types/person/entries`);
    return (await p.locator('ol a', { hasText: name }).first().getAttribute('href')).split('/').at(-1);
  };
  const post = async (path, form) => {
    const res = await p.request.post(`${base}/admin/types/${path}`, { form, headers: { origin: base }, maxRedirects: 0 });
    if (res.status() !== 303) throw new Error(`${path}: ${res.status()}`);
  };
  for (const n of [1, 2]) {
    await p.goto(`${base}/admin/types/recipe/entries/new`);
    await p.fill('[name=f_title]', 'Dal');
    await heard(`lists updated, ${n}`, /lists updated[\s\S]*nothing is saved yet/i, () => button('Update the lists'));
  }
  for (const name of ['Ben', 'Cal']) {
    const id = await idOf(name);
    await p.goto(`${base}/admin/types/recipe/entries/new`);
    await p.selectOption('[name=f_cook]', { label: name });
    await post(`person/entries/${id}/delete`, { version: '1' });
    await heard(`pick is gone, ${name}`, /the one you picked for[\s\S]*Cook[\s\S]*isn.{0,2}t in[\s\S]*Person[\s\S]*any more[\s\S]*pick another/i, () => button('Update the lists'));
  }
  const ana = await idOf('Ana');
  const tryDelete = async (what, wanted) => {
    for (const n of [1, 2]) {
      await p.goto(`${base}/admin/types/person/entries/${ana}/delete`);
      await heard(`${what}, ${n}`, wanted, () => button('Delete entry'));
    }
  };
  // Up to the first name. What to do has to come before "They are", or it's a NO.
  const live = (n) => new RegExp(`not deleted[\\s\\S]*${n} entries point at[\\s\\S]*Ana[\\s\\S]*through[\\s\\S]*Cook[\\s\\S]*change them first, then delete[\\s\\S]*they are[\\s\\S]*Dish 1`, 'i');
  const gone = (n) => new RegExp(`not deleted[\\s\\S]*${n} entries point at[\\s\\S]*a removed field[\\s\\S]*remove the values of[\\s\\S]*then delete[\\s\\S]*can.{0,2}t be undone[\\s\\S]*remove its values[\\s\\S]*they are[\\s\\S]*Dish 1`, 'i');
  const keepCook = async (on) => {
    await p.goto(`${base}/admin/types/recipe`);
    await p.locator(on ? 'input[name=back_cook]' : '#keep_cook').setChecked(on);
    await button('Save changes');
    await p.waitForSelector('text=Saved.');
  };
  for (const count of [2, 60]) {
    for (let i = count === 2 ? 1 : 3; i <= count; i++) await post('recipe/entries', { f_title: `Dish ${i}`, f_cook: ana });
    await tryDelete(`delete refused, ${count}`, live(count));
    await keepCook(false);
    await tryDelete(`delete refused, removed field, ${count}`, gone(count));
    await keepCook(true);
  }
} finally {
  console.log(`\nREPO ${process.env.REPO} say all ${sayAll ? 'on' : 'off'}\nwhat | heard | keyboard\n${results.join('\n')}`);
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
