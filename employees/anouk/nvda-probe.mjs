// Throwaway, this branch only (sallimmang#36): what does NVDA say after a full page load? Never merge.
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

    // Does the runner read a whole page, or give up partway whatever is on it?
    const long = '<!doctype html><title>long</title><h1>Long page</h1>' +
      Array.from({ length: 15 }, (_, i) => `<p>Sentence ${i + 1}. <a href="#">Link ${i + 1}</a></p>`).join('');
    await heard(setting, 'control: 15 plain lines, each with a link', [/link 15/i], () => p.goto(`data:text/html,${encodeURIComponent(long)}`), 3 * WAIT);

    await heard(setting, 'login page opens', [/log ?in|password/i], () => p.goto(`${base}/admin/login`));
    for (const n of [1, 2, 3]) {
      await p.fill('#password', 'wrong');
      await heard(setting, `wrong password, try ${n}: "That password isn't right"`, [/password isn.{0,2}t right/i], () => p.press('#password', 'Enter'));
    }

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
    for (const n of [1, 2, 3]) {
      await p.getByLabel('Title').fill('Soup');
      await heard(setting, `add entry, try ${n}: "Added Soup. Open it"`, [/added soup[\s\S]{0,20}open it/i], () =>
        p.getByRole('button', { name: 'Add entry' }).press('Enter'), 3 * WAIT);
    }
    // The alert on the other two forms #36 names. Neither has autofocus, the login page does.
    await p.getByLabel('Title').fill('');
    await heard(setting, 'entry form refusal: required title left empty', [/alert,/i], () =>
      p.getByRole('button', { name: 'Add entry' }).press('Enter'));
    for (const n of [1, 2, 3]) {
      await p.goto(`${base}/admin/new-type`);
      await p.getByLabel('Name').fill('Recipe');
      await p.locator('fieldset').first().getByLabel('Label').fill('Title');
      await heard(setting, `type form refusal, try ${n}: a name already taken`, [/alert,/i], () =>
        p.getByRole('button', { name: 'Make type' }).press('Enter'));
      console.log(await p.locator('[role=alert]').evaluateAll((els) => els.map((e) => e.outerHTML).join('\n')));
    }
  } finally {
    await nvda.stop().catch((e) => console.log('stop:', e.message));
    await browser.close();
    server.kill();
  }
}
console.log(`\nsetting | what | heard\n${results.join('\n')}`);
