// Throwaway, this branch only (sallimmang#80): does NVDA say the Added line with the count? Never merge.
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
    const row = p.locator('fieldset').first();
    await row.getByLabel('Label').fill('Title');
    await row.getByLabel('Kind').selectOption({ label: 'Text' });
    await row.getByLabel('Required').check();
    await p.getByRole('button', { name: 'Make type' }).click();
    await p.click('text=Entries of this type');
    await p.click('text=Add an entry');
    const add = () => p.getByRole('button', { name: 'Add entry' }).press('Enter');
    let have = 0;
    for (const n of [1, 2, 3, 40]) {
      while (have < n - 1) { // fill the pile without listening
        await p.getByLabel('Title').fill(`Dish ${++have}`);
        await add();
        await p.locator('#added', { hasText: `Added Dish ${have}.` }).waitFor();
      }
      await p.getByLabel('Title').fill('Soup');
      const total = `Recipe has ${n} ${n === 1 ? 'entry' : 'entries'} now`;
      await heard(setting, `entry ${n}: "Added Soup. ${total}. Open it"`, [new RegExp(`added soup[\\s\\S]{0,5}${total}[\\s\\S]{0,20}open it`, 'i')], add, 3 * WAIT);
      have = n;
      console.log(`page says: ${await p.locator('#added').innerText()} | keyboard in: ${await p.evaluate(() => document.activeElement.id)}`);
    }
  } finally {
    await nvda.stop().catch((e) => console.log('stop:', e.message));
    await browser.close();
    server.kill();
  }
}
console.log(`\nsetting | what | heard\n${results.join('\n')}`);
