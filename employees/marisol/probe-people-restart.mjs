// node probe-people-restart.mjs <checkout> <port>: add somebody, make a new link, restart, send both forms again. The links that
// were sent have to go on working. Also through a proxy's https Origin and Referer. Needs nothing.
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { tmpdir } from 'node:os';
const [co, port] = process.argv.slice(2); const base = `http://127.0.0.1:${port}`; const db = join(mkdtempSync(join(tmpdir(), 'ppl-')), 'd.sqlite');
let proc; const up = async () => { proc = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, SALLIMMANG_DB: db, SALLIMMANG_PASSWORD: 'pw', PORT: port }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { await fetch(base); return; } catch { await new Promise((r) => setTimeout(r, 50)); } } throw new Error('not up'); };
const down = () => new Promise((r) => { proc.once('exit', r); proc.kill('SIGTERM'); });
const go = (path, cookie, form, more = {}) => fetch(base + path, { redirect: 'manual', method: form ? 'POST' : 'GET', headers: { cookie, ...(form && { origin: base, 'content-type': 'application/x-www-form-urlencoded' }), ...more }, body: form && new URLSearchParams(form).toString() });
const logIn = async () => (await go('/admin/login', '', { password: 'pw' })).headers.get('set-cookie').split(';')[0];
const box = (html, name) => new RegExp(`name="${name}" value="([^"]*)"`).exec(html)[1]; const linkOf = (html) => /id="link"[^>]* value="([^"]*)"/.exec(html)?.[1];
const alert = (html) => /<p id="refusal">([^<]*)/.exec(html)?.[1];
await up(); let me = await logIn();
const add = { form: box(await (await go('/admin/people', me)).text(), 'form'), name: 'Bo', kind: 'editor' };
const https = { origin: 'https://r.example.com', referer: 'https://r.example.com/admin/people', 'sec-fetch-site': 'same-origin' };
const one = linkOf(await (await go('/admin/people', me, add, https)).text()); console.log('behind https:', one.slice(0, 40));
await down(); await up(); me = await logIn();
let res = await go('/admin/people', me, add); console.log('add again after a restart:', res.status, alert(await res.text()));
console.log('the link that was sent:', (await go(new URL(one).pathname, '')).status);
const page = await (await go('/admin/people/1', me)).text(); const again = { form: box(page, 'form'), seen: box(page, 'seen') };
const two = linkOf(await (await go('/admin/people/1', me, again)).text());
await down(); await up(); me = await logIn();
res = await go('/admin/people/1', me, again); console.log('new link again after a restart:', res.status, alert(await res.text()));
console.log('the new link:', (await go(new URL(two).pathname, '')).status, 'the old one:', (await go(new URL(one).pathname, '')).status);
await down();
