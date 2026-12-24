// node walk-multtae.mjs <sallimmang checkout> <multtae checkout> <port> [shots dir]: multtae's README from an empty sallimmang, in Chrome,
// JS off, 375px. Then filters, a field removed in the admin, a wrong token, a dead sallimmang, 3,000 events. Copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [sal, mul, port0, shots] = process.argv.slice(2); const P = Number(port0); const d = mkdtempSync(join(process.env.TMPDIR, 'mu-'));
const up = async (u) => { for (let i = 0; i < 80; i++) { try { await fetch(u); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw new Error('not up ' + u); };
const run = (cwd, env) => spawn('node', ['src/main.ts'], { cwd: resolve(cwd), env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
const S = `http://127.0.0.1:${P}`, M = `http://127.0.0.1:${P + 1}`; const s = run(sal, { PORT: String(P), SALLIMMANG_DB: join(d, 'a.db'), SALLIMMANG_PASSWORD: 'pw' }); await up(S + '/admin/login');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const page = async () => { const p = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 700 } })).newPage(); p.setDefaultTimeout(5000); return p; };
const text = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 700); const say = (w, t) => console.log(`\n## ${w}\n${t}`); const press = (p, name) => p.getByRole('button', { name, exact: true }).first().click();
const day = (n) => { const x = new Date(Date.now() + n * 864e5); return x.toLocaleDateString('en-CA'); }; const a = await page(), m = await page(); let c, w;
const shot = async (n) => { if (shots) await m.screenshot({ path: join(shots, n + '.png'), fullPage: true }); };
try {
  await a.goto(S + '/admin/login'); await a.fill('input[type=password]', 'pw'); await a.click('button');
  await a.getByRole('link', { name: 'Load types from a file' }).click(); await a.setInputFiles('input[type=file]', resolve(mul, 'types.json')); await press(a, 'See what it changes'); say('preview', await text(a)); await press(a, 'Load'); say('loaded', await text(a));
  await a.goto(S + '/admin/tokens'); await a.fill('input[name=name]', 'multtae'); await a.getByLabel(/^Event/).check(); say('Read ticked already', await a.getByLabel(/^Read(?! and)/).first().isChecked()); await press(a, 'Make token'); const token = (await a.locator('main').innerText()).match(/[A-Za-z0-9_-]{30,}/)[0];
  c = run(mul, { PORT: String(P + 1), SALLIMMANG_URL: S, SALLIMMANG_TOKEN: token }); await up(M + '/nope'); await m.goto(M); say('no events yet', await text(m));
  await a.goto(S + '/admin'); await a.getByRole('link', { name: 'Event', exact: true }).click(); await a.getByRole('link', { name: 'Add an entry' }).click(); say('add form', await text(a));
  const add = async (t, when, place) => { await a.getByLabel('Title (required)').fill(t); await a.getByLabel(/^Day/).fill(when); await a.getByLabel(/^Place/).fill(place); await press(a, 'Add entry'); console.log('  ', (await text(a)).slice(0, 130)); };
  await add('Yesterday', day(-1), 'Hall'); await add('Fish market', day(7), 'Harbour'); await add('Today thing', day(0), 'Hall'); await add('Nowhere <b>', day(2), ''); await add('No day', '', 'Hall'); await a.goto(S + '/admin/types/event/entries/new').catch(() => {}); await a.getByLabel('Title (required)').waitFor({ timeout: 2000 }).catch(() => {}); await add('L' + 'o'.repeat(120), day(3), 'harbour ');
  await m.goto(M); say('the page', await text(m)); say('width', await m.evaluate(() => document.documentElement.scrollWidth)); await shot('list');
  await m.selectOption('#place', { label: 'Harbour' }); await press(m, 'Show'); say('place Harbour', await text(m));
  await m.fill('#day', day(2)); await press(m, 'Show'); say('Harbour + a day it has nothing, box says: ' + (await m.locator('#place option:checked').innerText()), await text(m)); await shot('nothing');
  await press(m, 'Show'); say('Show again, nothing touched, box says: ' + (await m.locator('#place option:checked').innerText()), await text(m));
  for (const q of ['?day=2026-02-31', '?day=' + day(-1), '?place=Nope', '?day=x&day=y', '/']) { const r = await fetch(M + '/' + q); console.log(q, r.status); }
  const old = run(mul, { PORT: String(P + 3), SALLIMMANG_URL: S, SALLIMMANG_TOKEN: 'wrong' }); w = old; await up(`http://127.0.0.1:${P + 3}/nope`); await m.goto(`http://127.0.0.1:${P + 3}`); say('wrong token', await text(m));
  for (const f of ['Place', 'Title', 'Day']) {
    await a.goto(S + '/admin/types/event'); await a.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true))); const box = a.getByRole('checkbox', { name: new RegExp(`(keep|remove).*`, 'i') }); const all = await a.locator('input[name^=keep_]').evaluateAll((x) => x.map((i) => i.name)); await a.locator(`input[name=keep_${f.toLowerCase()}]`).uncheck(); await a.locator('main form button').last().click(); say(`${f} taken off the type (${all})`, (await text(a)).slice(0, 200)); await m.goto(M); say(`multtae then`, await text(m)); await shot('no-' + f);
    await a.goto(S + '/admin/types/event'); await a.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true))); await a.locator(`input[name=back_${f.toLowerCase()}]`).check().catch((e) => say('back?', e.message.slice(0, 200))); await a.locator('main form button').last().click();
  }
  await m.goto(M); say('fields back', await text(m));
  await a.goto(S + '/admin/tokens'); await a.fill('input[name=name]', 'rw'); await a.getByLabel(/^Event/).check(); await a.getByLabel(/Read and write/).check(); await press(a, 'Make token'); const rw = (await a.locator('main').innerText()).match(/[A-Za-z0-9_-]{30,}/)[0];
  for (let i = 0; i < 3000; i++) { const r = await fetch(S + '/api/types/event/entries', { method: 'POST', headers: { authorization: 'Bearer ' + rw, 'content-type': 'application/json' }, body: JSON.stringify({ data: { title: 'E' + i, day: day(1 + (i % 300)), place: 'P' + (i % 40) } }) }); if (r.status !== 201) throw new Error(await r.text()); }
  for (const q of ['', '?place=P7', '?day=' + day(9)]) { const t0 = performance.now(); const r = await fetch(M + '/' + q); const h = await r.text(); console.log(`3000 events ${q || 'all'}: ${Math.round(performance.now() - t0)} ms, ${h.length} bytes, ${h.split('<li>').length - 1} listed, more: ${h.includes('There are more')}`); }
  s.kill('SIGINT'); await new Promise((r) => setTimeout(r, 800)); await m.goto(M); say('sallimmang stopped', await text(m)); await shot('stopped');
} catch (e) { say('STOPPED', e.message.slice(0, 700)); console.log(a.url(), await text(a).catch(() => ''), m.url()); }
await b.close(); for (const x of [s, c, w]) x?.kill('SIGINT');
