// node probe-token-page.mjs <sallimmang> <durebak> <port> <shots dir>: the Tokens page at 375px with two ticks, a stale tick, and durebak
// on a token that forgot Person. Chrome, JS off, copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [sal, dur, port0, shots] = process.argv.slice(2); const P = Number(port0); const d = mkdtempSync(join(process.env.TMPDIR, 'tp-'));
const S = `http://127.0.0.1:${P}`, D = `http://127.0.0.1:${P + 1}`;
const up = async (u) => { for (let i = 0; i < 80; i++) { try { await fetch(u); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw new Error('not up ' + u); };
const run = (cwd, env) => spawn('node', ['src/main.ts'], { cwd: resolve(cwd), env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
const s = run(sal, { PORT: String(P), SALLIMMANG_DB: join(d, 'a.db'), SALLIMMANG_PASSWORD: 'pw' }); let c, b;
try {
  await up(S + '/admin/login'); b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 700 } }); const a = await ctx.newPage(); a.setDefaultTimeout(5000);
  const text = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 1200); const press = (p, name) => p.getByRole('button', { name, exact: true }).first().click();
  await a.goto(S + '/admin/login'); await a.fill('input[type=password]', 'pw'); await a.click('button');
  await a.goto(S + '/admin/tokens'); console.log('no types:', await text(a), '\n');
  await a.goto(S + '/admin'); await a.getByRole('link', { name: 'Load types from a file' }).click(); await a.setInputFiles('input[type=file]', resolve(dur, 'types.json')); await a.click('main button'); await press(a, 'Load');
  await a.goto(S + '/admin/tokens'); await a.fill('input[name=name]', 'x'); await press(a, 'Make token'); console.log('nothing ticked:', await text(a), '\n'); await a.screenshot({ path: join(shots, 'token-none.png'), fullPage: true });
  await a.getByLabel(/^Person/).check(); await a.getByLabel(/^Tool/).check(); await press(a, 'Make token'); console.log('both ticked:', (await text(a)).replace(/slm_\S+/, 'slm_…'), '\n'); await a.screenshot({ path: join(shots, 'token-both.png'), fullPage: true });
  const make = async (types) => { await a.goto(S + '/admin/tokens'); await a.fill('input[name=name]', 'only ' + types); await a.getByLabel(/Read and write/).check(); for (const t of types) await a.getByLabel(new RegExp('^' + t)).check(); await press(a, 'Make token'); return (await a.locator('main').innerText()).match(/slm_[A-Za-z0-9_-]+/)[0]; };
  await a.goto(S + '/admin/types/tool/entries/new'); await a.goto(S + '/admin'); await a.getByRole('link', { name: 'Tool', exact: true }).click(); await a.getByRole('link', { name: 'Add an entry' }).click(); await a.getByLabel('Name (required)').fill('Drill'); await press(a, 'Add entry');
  c = run(dur, { PORT: String(P + 1), SALLIMMANG_URL: S, SALLIMMANG_TOKEN: await make(['Tool']) }); await up(D + '/nope'); await a.goto(D); console.log('durebak without Person:', await text(a));
} catch (e) { console.log('STOPPED', e.message.slice(0, 500)); }
await b?.close(); s.kill('SIGINT'); c?.kill('SIGINT');
