// node probe-add-twice.mjs <checkout> <port>: Add double-clicked in Chrome through a slow line, JS off, every kind of field; then
// Back and another recipe over it, logged out in between, deleted and Back (#79). Copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import http from 'node:http'; import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2); const { openStore } = await import(resolve(co, 'src/store.ts')); const { createType } = await import(resolve(co, 'src/types.ts'));
const f = join(mkdtempSync(join(process.env.TMPDIR, 'at-')), 'a.db'); const st = openStore(f); const F = (label, kind, more = {}) => ({ label, kind, required: false, ...more });
createType(st, { label: 'Person', fields: [F('Name', 'text')] });
createType(st, { label: 'Recipe', fields: [F('Title', 'text', { required: true }), F('N', 'number'), F('Day', 'date'), F('Yes', 'yes_no'), F('Course', 'choice', { choices: [{ label: 'Soup' }] }), F('Cook', 'reference', { target: 'person' }), F('Body', 'long_text')] });
st.createEntry('person', { name: 'Ana' });
const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, SALLIMMANG_PORT: port, PORT: port, SALLIMMANG_DB: f, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
let posts = 0; const slow = http.createServer((q, r) => { if (q.method === 'POST' && q.url.endsWith('/entries')) posts++; const got = []; q.on('data', (d) => got.push(d)); q.on('end', () => setTimeout(() => { // whole request first, then the wait: the browser hanging up must not take it back
  const o = http.request({ port, host: '127.0.0.1', method: q.method, path: q.url, headers: q.headers }, (a) => { r.writeHead(a.statusCode, a.rawHeaders); a.pipe(r); }); r.on('error', () => {}); o.on('error', () => r.destroy()); o.end(Buffer.concat(got)); }, q.method === 'POST' ? 700 : 0)); }).listen(Number(port) + 1);
const base = `http://127.0.0.1:${Number(port) + 1}`; for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/admin/login')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const x = await b.newContext({ javaScriptEnabled: false }); const p = await x.newPage();
const names = () => [...st.allEntries('recipe')].map((e) => `${e.data.title} v${e.version}`); const add = () => p.getByRole('button', { name: 'Add entry' });
// Through CDP: Playwright's own click waits for the page the first press opens, so the second one lands on the next form.
const cdp = await x.newCDPSession(p);
const twice = async (ms) => { posts = 0; await add().scrollIntoViewIfNeeded(); const o = await add().boundingBox(); const at = { x: o.x + 20, y: o.y + 10, button: 'left', clickCount: 1 };
  for (const n of [1, 2]) { cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at }).catch(() => {}); cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at }).catch(() => {}); await new Promise((r) => setTimeout(r, n === 1 ? ms : 2500)); } };
const say = async (w) => console.log(`${w}: ${posts} sent, there now: ${names().join(', ')} | ${(await p.locator('[role=status],[role=alert]').allInnerTexts()).join(' ').replace(/\n+/g, ' ')}`);
try {
await p.goto(base + '/admin/login'); await p.fill('[type=password]', 'pw'); await p.click('button'); await p.goto(base + '/admin/types/recipe/entries/new');
await p.fill('[name=f_title]', 'Dal'); await p.fill('[name=f_n]', '1.50'); await p.fill('[name=f_day]', '2026-12-24'); await p.selectOption('[name=f_yes]', { index: 2 }); await p.selectOption('[name=f_course]', { index: 1 }); await p.selectOption('[name=f_cook]', { index: 1 }); await p.fill('[name=f_body]', '\n\nSoak  \nboil\n');
await twice(200); await say('two presses');
await p.fill('[name=f_title]', 'Rye'); await twice(100); await say('next one, two presses');
await p.goBack(); posts = 0; console.log('Back shows:', await p.inputValue('[name=f_title]')); await p.fill('[name=f_title]', 'Kimchi'); await add().click(); await say('Back, typed over');
await p.fill('[name=f_title]', 'Ramen'); const ck = await x.cookies(); await x.clearCookies(); await add().click(); await x.addCookies(ck); posts = 0; await p.locator('button:has-text("Send again")').click(); await say('logged out, sent again');
} catch (e) { console.log('STOPPED', p.url(), e.message.split('\n')[0]); } await b.close(); slow.close(); c.kill('SIGINT'); st.close(); process.exit();
