// node probe-wide.mjs <checkout> <port>: names without a space, 90 letters, as type, field label, choice, token and entry. Which admin
// page is wider than 375 in Chrome. Copy into $TMPDIR/pw (playwright-core).
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2); const d = mkdtempSync(join(process.env.TMPDIR, 'wd-')); const L = (c) => c.repeat(90);
const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more }); const file = join(d, 't.json');
writeFileSync(file, JSON.stringify({ sallimmang: 5, types: [{ key: 'a', label: L('T'), fields: [F('title', L('F'), 'text', { required: true }), F('c', L('G'), 'choice', { choices: [{ key: 'x', label: L('C') }] }), F('r', L('R'), 'reference', { target: 'b' })] }, { key: 'b', label: L('B'), fields: [F('n', 'Name', 'text')] }] }));
const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: join(d, 'a.db'), SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const S = `http://127.0.0.1:${port}`; for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 700 } })).newPage(); p.setDefaultTimeout(5000);
const look = async (n) => console.log(n, await p.evaluate(() => document.documentElement.scrollWidth)); const press = (n) => p.getByRole('button', { name: n }).first().click();
try {
  await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button');
  await p.getByRole('link', { name: 'Load types from a file' }).click(); await p.setInputFiles('input[type=file]', file); await press('See what it changes'); await look('preview'); await press('Load'); await look('types');
  await p.goto(S + '/admin/types/b/entries/new'); await look('add b'); await p.locator('main input[type=text]').first().fill(L('N')); await press('Add entry'); await look('added b');
  await p.goto(S + '/admin/types/a/entries/new'); await look('add a'); await press('Add entry'); await look('refused'); await p.locator('main input[type=text]').first().fill(L('M')); const v = await p.locator('main select').last().locator('option').nth(1).getAttribute('value'); await p.locator('main select').last().selectOption(v); await press('Add entry'); await look('added a');
  await p.goto(S + '/admin/types/a'); await look('type a'); await p.goto(S + '/admin/types/a/entries'); await look('list a');
  await p.goto(S + '/admin/types/b/entries'); await p.locator('main li a').first().click(); await look('entry b'); await p.locator('main a, main button').filter({ hasText: /Delete/ }).first().click(); await look('delete b'); await press('Delete entry'); await look('delete refused');
  await p.goto(S + '/admin/tokens'); await p.fill('input[name=name]', L('K')); await press('Make token'); await look('token made');
} catch (e) { console.log('STOPPED', e.message.slice(0, 400), p.url()); }
await b.close(); s.kill('SIGINT');
