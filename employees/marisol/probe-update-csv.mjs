// <checkout with node_modules> <dir>: <dir>/sallimmang is an installed old release with a file in it (password pw), <dir>/new.tar.gz the new one, <dir>/copies empty. CSV before and after, picture logged out, paste. Port 3055.
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import { readFileSync, readdirSync, copyFileSync } from 'node:fs';
const [co, w] = process.argv.slice(2); const { chromium } = createRequire(co + '/x.js')('playwright-core'); const b = 'http://127.0.0.1:3055'; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const boot = async (extra = {}) => { const s = spawn('node', ['src/main.ts'], { cwd: w + '/sallimmang', env: { ...process.env, PORT: '3055', SALLIMMANG_PASSWORD: 'pw', ...extra } }); let o = ''; s.stdout.on('data', (d) => (o += d)); s.stderr.on('data', (d) => (o += d)); for (let i = 0; i < 60 && !o.includes('Server listening'); i++) await wait(100); console.log(o.split('\n').filter((l) => !l.startsWith('{')).join(' | ')); return s; };
const stop = (s) => new Promise((r) => { s.once('exit', r); s.kill('SIGINT'); });
const c = await chromium.launch({ channel: 'chrome' }); const text = async (p) => (await p.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 700);
const csv = async (label) => { const x = await c.newContext({ acceptDownloads: true }); const p = await x.newPage(); await p.goto(b + '/admin'); await p.fill('#password', 'pw'); await p.click('button'); await p.goto(b + '/admin/types/recipe/entries'); const [d] = await Promise.all([p.waitForEvent('download'), p.getByText('Download all as CSV').click()]); const t = readFileSync(await d.path(), 'utf8'); console.log(label, d.suggestedFilename(), '\n' + t); return { p, t }; };
try {
  let s = await boot(); await csv('0.2.0'); await stop(s);
  copyFileSync(w + '/new.tar.gz', w + '/sallimmang.tar.gz'); execSync('tar -xf sallimmang.tar.gz && cd sallimmang && npm install', { cwd: w });
  s = await boot({ SALLIMMANG_COPY_TO: w + '/copies' }); const { p, t } = await csv('0.2.1');
  const url = t.match(/http[^\s,"]+\/pictures\/[^\s,"]+/)?.[0]; const out = await (await c.newContext()).newPage(); const r = await out.goto(url); console.log('logged out:', url, r.status(), r.headers()['content-type'], await out.evaluate(() => document.images[0]?.naturalWidth));
  // Through a real parser this would be tabs, here just the two columns.
  for (const cell of [url, '']) { await p.goto(b + '/admin/types/recipe/entries'); await p.getByText('Paste from a spreadsheet').click(); await p.locator('main textarea').first().fill(`title\tphoto\nPasted ${cell ? 'with' : 'empty'}\t${cell}`); await p.locator('main form button').first().click(); await p.waitForLoadState(); console.log('PASTE', cell ? 'address' : 'empty', '->', await text(p)); }
  await wait(1500); console.log('copies', readdirSync(w + '/copies')); await stop(s);
} finally { await c.close(); }
