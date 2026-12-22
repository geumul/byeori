// A new kind through the admin: stale save, field removed while the form's open, type file edited by hand, old file on it.
// node probe-kind.mjs <checkout> <port> <kind> <value a> <value b>   (values as the form sends them)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const [checkout, port, kind, a, b] = process.argv.slice(2);
const { openStore } = await import(resolve(checkout, 'src/store.ts'));
const { createType, changeType } = await import(resolve(checkout, 'src/types.ts'));
const file = join(mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'kind-')), 'k.sqlite');
const with_ = (fn) => { const s = openStore(file); const r = fn(s); s.close(); return r; };
const F = [{ label: 'Title', kind: 'text', required: true }, { label: 'Thing', kind, required: false }];
with_((s) => createType(s, { label: 'Recipe', fields: F }));
const child = spawn('node', ['src/main.ts'], { cwd: checkout, env: { ...process.env, PORT: port, SALLIMMANG_PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: 'pipe' });
child.stderr.on('data', (d) => process.stderr.write(d));
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
let cookie = '';
const send = async (path, form) => {
  const res = await fetch(base + path, { method: form ? 'POST' : 'GET', headers: { origin: base, cookie }, body: form && new URLSearchParams(form), redirect: 'manual' });
  const c = res.headers.getSetCookie()[0]; if (c) cookie = c.split(';')[0];
  return { status: res.status, html: await res.text() };
};
const alert = (h) => (h.match(/<div role="alert">[\s\S]*?<\/div>/)?.[0] ?? '(no alert)').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
console.log('login', (await send('/admin/login', { password: 'pw' })).status);
const E = '/admin/types/recipe/entries';
console.log('add', (await send(E, { f_title: 'Soup', f_thing: a })).status);
const id = (await send(E)).html.match(/entries\/([0-9a-f-]{36})/)[1];
console.log('change', (await send(`${E}/${id}`, { version: '1', f_title: 'Soup', f_thing: b })).status);
let r = await send(`${E}/${id}`, { version: '1', f_title: 'Soup', f_thing: a });
console.log('stale', r.status, alert(r.html));
console.log('clear', (await send(`${E}/${id}`, { version: '2', f_title: 'Soup', f_thing: '' })).status);
console.log('remove field while a form is open:', with_((s) => changeType(s, 'recipe', { version: 1, label: 'Recipe', fields: [{ from: 'title', label: 'Title', kind: 'text', required: true }] }).ok));
r = await send(`${E}/${id}`, { version: '3', f_title: 'Soup', f_thing: a });
console.log('lost', r.status, alert(r.html));
child.kill('SIGINT');
