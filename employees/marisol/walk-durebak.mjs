// node walk-durebak.mjs <sallimmang checkout> <durebak checkout> <port> [shots dir]: durebak's README from an empty sallimmang, in Chrome,
// JS off, 375px. Then two people at once, an old page, a delete, a dead sallimmang. Counts requests through a proxy. Copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import http from 'node:http';
const [sal, dur, port0, shots] = process.argv.slice(2); const P = Number(port0); const d = mkdtempSync(join(process.env.TMPDIR, 'du-'));
const up = async (u) => { for (let i = 0; i < 80; i++) { try { await fetch(u); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } throw new Error('not up ' + u); };
const run = (cwd, env) => spawn('node', ['src/main.ts'], { cwd: resolve(cwd), env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
const s = run(sal, { PORT: String(P), SALLIMMANG_DB: join(d, 'a.db'), SALLIMMANG_PASSWORD: 'pw' }); const S = `http://127.0.0.1:${P}`, D = `http://127.0.0.1:${P + 1}`; await up(S + '/admin/login');
let asked = 0, bytes = 0; const proxy = http.createServer((q, r) => { asked++; const u = http.request(S + q.url, { method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode, a.headers); a.on('data', (c) => (bytes += c.length)); a.pipe(r); }); u.on('error', () => r.destroy()); q.pipe(u); }).listen(P + 2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const page = async () => { const p = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 700 } })).newPage(); p.setDefaultTimeout(5000); return p; };
const text = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 330); const say = (w, t) => console.log(`\n## ${w}\n${t}`); const press = (p, name) => p.getByRole('button', { name, exact: true }).first().click();
let c; const a = await page();
try {
  await a.goto(S + '/admin/login'); await a.fill('input[type=password]', 'pw'); await a.click('button');
  await a.getByRole('link', { name: 'Load types from a file' }).click(); await a.setInputFiles('input[type=file]', resolve(dur, 'types.json')); await a.click('main button'); say('preview', await text(a)); await press(a, 'Load'); say('loaded', await text(a));
  const add = async (type, names) => { await a.goto(S + '/admin'); await a.getByRole('link', { name: type, exact: true }).click(); await a.getByRole('link', { name: 'Add an entry' }).click(); for (const n of names) { await a.getByLabel('Name (required)').fill(n); await press(a, 'Add entry'); } say('added ' + type, await text(a)); };
  await add('Person', ['Ana', 'Ben']); await add('Tool', ['Drill', 'Saw', 'Ladder 10', 'Ladder 2', 'x'.repeat(90)]);
  await a.goto(S + '/admin/tokens'); await a.fill('input[name=name]', 'durebak'); await a.getByLabel(/^Person/).check(); await a.getByLabel(/^Tool/).check(); await a.getByLabel(/Read and write/).check(); await press(a, 'Make token'); const token = (await a.locator('main').innerText()).match(/[A-Za-z0-9_-]{30,}/)[0];
  c = run(dur, { PORT: String(P + 1), SALLIMMANG_URL: `http://127.0.0.1:${P + 2}`, SALLIMMANG_TOKEN: token }); await up(D + '/nope');
  const iam = async (n) => { const p = await page(); await p.goto(D); await p.getByRole('link', { name: 'Say who you are' }).click(); await p.selectOption('#person', { label: n }); await press(p, "That's me"); return p; };
  const n = await page(); await n.goto(D); say('shelf, nobody yet', await text(n));
  const ana = await iam('Ana'), ben = await iam('Ben'); say('Ana', await text(ana)); if (shots) await ana.screenshot({ path: join(shots, 'shelf.png'), fullPage: true });
  await press(ana, 'Take Drill'); say('Ana takes Drill', await text(ana)); say('width', await ana.evaluate(() => document.documentElement.scrollWidth)); say('focus on', await ana.evaluate(() => document.activeElement.getAttribute('role')));
  await press(ben, 'Take Drill'); say('Ben, old page, takes Drill', await text(ben)); if (shots) await ben.screenshot({ path: join(shots, 'refused.png'), fullPage: true });
  await ana.goto(D); await ben.goto(D); await Promise.all([press(ana, 'Take Saw'), press(ben, 'Take Saw')]); say('both take Saw at once', 'Ana: ' + (await text(ana)).slice(0, 110) + '\nBen: ' + (await text(ben)).slice(0, 110));
  await ben.goto(D); await press(ben, 'Bring back Drill'); say('Ben brings Drill back for Ana', await text(ben)); await ana.goBack().catch(() => {}); await ana.goto(D); 
  await a.goto(S + '/admin'); await a.getByRole('link', { name: 'Person', exact: true }).click(); for (const w of ['Ana', 'Ben']) { await a.goto(S + '/admin/types/person/entries'); await a.locator(`main a:has-text("${w}")`).first().click(); await a.getByRole('link', { name: /Delete/ }).or(a.getByRole('button', { name: /Delete/ })).first().click(); await a.click('main button'); say('delete ' + w, await text(a)); }
  await ana.goto(D); say('Ana after that', (await text(ana)).slice(0, 160)); await ben.goto(D); say('Ben after that', (await text(ben)).slice(0, 160));
  asked = 0; bytes = 0; await n.goto(D); say('one page costs', `${asked} requests, ${bytes} bytes`);
  const live = (await n.locator('main').innerText()).includes('Saw'); s.kill('SIGINT'); await new Promise((r) => setTimeout(r, 800)); await ana.reload(); say('sallimmang stopped' + live, await text(ana));
} catch (e) { say('STOPPED', e.message.slice(0, 700)); for (const x of b.contexts()) for (const q of x.pages()) console.log(q.url(), await text(q).catch(() => '')); }
await b.close(); proxy.close(); proxy.closeAllConnections(); s.kill('SIGINT'); c?.kill('SIGINT');
