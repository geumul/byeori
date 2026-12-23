// node probe-paste-page.mjs <checkout> <port> <shots>: pasting a 40-row sheet in Chrome, JS off: one bad row, fixed from the message, added, searched for; then from the same
// paste page (what Back comes to): the same rows, one cell fixed, other rows. Copy into $TMPDIR/pw (playwright-core).
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, shots] = process.argv.slice(2); const db = join(mkdtempSync(join(process.env.TMPDIR, 'pp-')), 'a.db');
const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: db, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const S = `http://127.0.0.1:${port}`; for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const x = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1100, height: 800 } }); const p = await x.newPage(); p.setDefaultTimeout(8000);
const { openStore } = await import(join(resolve(co), 'src/store.ts')); const st = openStore(db);
const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, hidden: false, ...more });
st.createType({ key: 'person', label: 'Person', fields: [F('name', 'Name', 'text')] });
st.createType({ key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text', { required: true }), F('method', 'Method', 'long_text'), F('price', 'Price', 'number'), F('made', 'Made on', 'date'), F('cook', 'Cook', 'reference', { target: 'person' })] });
for (const name of ['Ana', 'Ben']) st.createEntry('person', { name });
const sheet = (n, day = (i) => '2026-12-24', word = 'Dish') => 'Title\tMethod\tPrice\tMade on\tCook\n' + Array.from({ length: n }, (_, i) => `${word} ${i}\t"Boil.\nServe."\t₩${i},000\t${day(i)}\t${i % 2 ? 'Ana' : 'Ben'}`).join('\n');
const says = async () => (await p.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 330);
const press = async (name) => { await Promise.all([p.waitForNavigation(), p.getByRole('button', { name }).first().press('Enter')]); };
const count = () => st.countEntries('recipe');
const wide = async () => p.locator('html').evaluate((e) => e.scrollWidth - e.clientWidth);
try {
  await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await Promise.all([p.waitForNavigation(), p.keyboard.press('Enter')]);
  await p.goto(`${S}/admin/types/recipe/entries`); await p.getByRole('link', { name: 'Paste from a spreadsheet' }).click(); await p.waitForURL(/id=/); const start = p.url();
  await p.screenshot({ path: join(shots, 'paste-1.png') });
  await p.fill('#cells', sheet(40, (i) => (i === 16 ? '12/24/2026' : '2026-12-24'))); await press(/Check/); console.log('one bad row:', await says()); await p.screenshot({ path: join(shots, 'paste-2.png') });
  await p.fill('#cells', sheet(40)); await press(/Check/); console.log('fixed:', await says()); await p.screenshot({ path: join(shots, 'paste-3.png') });
  await p.setViewportSize({ width: 375, height: 800 }); console.log('too wide at 375:', await wide()); await p.setViewportSize({ width: 1100, height: 800 });
  await press(/^Add 40/); console.log('added:', count(), await says()); await p.screenshot({ path: join(shots, 'paste-4.png') });
  await p.fill('#q', 'dish 17'); await press('Find'); console.log('then searched:', p.url().slice(S.length), await says());
  for (const [what, change] of [['the same rows again', (t) => t], ['one cell fixed', (t) => t.replace('Dish 7\t', 'Dish seven\t')], ['the next batch', (t) => t.replaceAll('Dish', 'Pie')]]) {
    const before = count();
    await p.goto(start); await p.fill('#cells', change(sheet(40))); await press(/Check/); await press(/^Add 40/); // what Back twice comes to: the same address
    console.log(`\nsame paste page, ${what}: ${before} -> ${count()}. ${await says()}`);
  }
} catch (e) { console.log('STOPPED', p.url(), e.stack.slice(0, 600)); }
await b.close(); st.close(); s.kill('SIGINT'); process.exit();
