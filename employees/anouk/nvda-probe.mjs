// Throwaway, this branch only (sallimmang#108): what does NVDA say on the paste pages? Never merge.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const fake = process.env.FAKE_NVDA; // dry run of the clicking, on a box with no NVDA
const { nvda, windowsActivate } = fake
  ? { nvda: { start: async () => {}, stop: async () => {}, capture: async (act) => (await act(), { spokenPhrase: '(fake)' }) }, windowsActivate: async () => {} }
  : await import('@guidepup/guidepup');

const repo = process.env.REPO;
const scratch = process.env.SCRATCH;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WAIT = Number(process.env.WAIT ?? 10_000);
const results = [];

async function heard(setting, what, wanted, act, wait = WAIT) {
  const { spokenPhrase } = await nvda.capture(async () => { await act(); await sleep(wait); }, { capture: true });
  const yes = wanted.every((w) => w.test(spokenPhrase));
  console.log(`\n--- [${setting}] ${what}\n${spokenPhrase || '(nothing)'}\n--- heard: ${yes ? 'YES' : 'NO'}`);
  results.push(`${setting} | ${what} | ${yes ? 'yes' : 'no'}`);
}

for (const sayAll of [true, false]) {
  const setting = `say all on page load ${sayAll ? 'on' : 'off'}`;
  const port = sayAll ? 3101 : 3102;
  const base = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, ['src/main.ts'], {
    cwd: repo,
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port), SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, `${port}.sqlite`) },
  });
  for (let i = 0; i < 60; i++) {
    await sleep(500);
    if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break;
  }
  const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
  try {
    const p = await (await browser.newContext({ viewport: null })).newPage();
    p.setDefaultTimeout(20_000);
    await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: sayAll } } });
    await p.setContent('<title>control</title><h1>Control page</h1><button onclick="setTimeout(() => (out.textContent = \'the kettle is on\'), 1000)">Go</button><div role="status" id="out"></div>');
    await p.bringToFront();
    await windowsActivate('chrome.exe', 'Google Chrome');
    await sleep(3000);

    // If this one says no, nothing below means anything.
    await heard(setting, 'control: a status filled in after the page is up', [/the kettle is on/i], async () => {
      await p.focus('button');
      await p.keyboard.press('Enter');
    });

    await p.goto(`${base}/admin/login`);
    await p.fill('#password', 'pick-one');
    await p.press('#password', 'Enter');
    await p.click('text=Make a type');
    await p.getByLabel('Name').fill('Recipe');
    const rows = p.locator('fieldset');
    for (const [n, label, kind] of [[0, 'Title', 'Text'], [1, 'Price', 'Number']]) {
      await rows.nth(n).getByLabel('Label').fill(label);
      await rows.nth(n).getByLabel('Kind').selectOption({ label: kind });
    }
    await p.getByRole('button', { name: 'Make type' }).click();
    await p.click('text=Entries of this type').catch(() => p.goto(`${base}/admin/types/recipe/entries`));

    await heard(setting, 'paste page: the box', [/cells, edit/i], () =>
      p.click('text=Paste from a spreadsheet'));
    const press = (name) => () => p.getByRole('button', { name }).press('Enter');
    await p.locator('#cells').fill('Title\tPrice\nSoup\ttwo\nBread\t2');
    await heard(setting, 'a refused paste', [/nothing was added/i, /1 thing to put right/i, /row 2/i, /write a number/i], press('Check these rows'));
    await p.locator('#cells').fill('Title\tPrice\nSoup\t1\nBread\t2');
    await heard(setting, 'the preview', [/add 2 entries to recipe/i, /nothing has been added yet/i], press('Check these rows'));
    await heard(setting, 'added', [/added 2 entries/i], press('Add 2 entries'));

    // The button pressed again: the same form is sent once behind the page's back first.
    await p.click('text=Paste from a spreadsheet');
    await p.locator('#cells').fill('Title\nStew');
    await p.getByRole('button', { name: 'Check these rows' }).press('Enter');
    await p.getByRole('button', { name: 'Add 1 entry' }).waitFor();
    // Sent by the runner itself: the page's own policy forbids it to fetch.
    const form = await p.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form[action$="/paste/yes"]'))));
    const first = await p.context().request.post(`${base}/admin/types/recipe/entries/paste/yes`, { form, headers: { origin: base }, maxRedirects: 0 });
    console.log('first press, out of sight:', first.status());
    await heard(setting, 'already added', [/added before/i, /nothing was added now/i, /choose paste from a spreadsheet/i], press('Add 1 entry'));
  } finally {
    await nvda.stop().catch((e) => console.log('stop:', e.message));
    await browser.close();
    server.kill();
  }
}
console.log(`\nsetting | what | heard\n${results.join('\n')}`);
