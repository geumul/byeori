// node probe-saves-late-field.mjs <checkout> <port>: a field added after a save, put that save back, is the field still filled? Needs nothing. Then an entry of 900 KB saved 40 times: the entry's page, the list, one save, in ms and memory.
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2); const at = (f) => import(join(resolve(co), 'src', f)); const { openStore } = await at('store.ts'), T = await at('types.ts'), E = await at('entries.ts');
const file = join(mkdtempSync(join(process.env.TMPDIR, 'lf-')), 'a.db'); const st = openStore(file); const must = (r) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
must(T.createType(st, { label: 'Tart', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Note', kind: 'long_text', required: false }] }));
let e = must(E.createEntry(st, 'tart', { name: 'Lemon tart' }, undefined, 'admin')).entry; const save = (d) => (e = must(E.updateEntry(st, 'tart', e.id, e.version, d, 'admin')).entry);
save({ name: 'Lemon tatr' });
const t = st.getType('tart'); must(T.changeType(st, 'tart', { version: t.version, label: t.label, fields: [...t.fields.map((f) => ({ from: f.key, label: f.label, kind: f.kind, required: f.required })), { label: 'Price', kind: 'number', required: false }] }));
save({ price: 12 });
let big = must(E.createEntry(st, 'tart', { name: 'Big', note: 'x' }, undefined, 'admin')).entry; for (let i = 0; i < 40; i++) big = must(E.updateEntry(st, 'tart', big.id, big.version, { note: `${i} ` + 'lorem ipsum '.repeat(75000) }, 'admin')).entry; st.close();
const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] }); const S = `http://127.0.0.1:${port}`;
for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((q) => setTimeout(q, 100)); } }
const post = (u, b, c) => fetch(S + u, { method: 'POST', redirect: 'manual', headers: { origin: S, cookie: c ?? '', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(b) });
const cookie = (await post('/admin/login', { password: 'pw' })).headers.get('set-cookie').split(';')[0]; const get = async (u) => (await fetch(S + u, { headers: { cookie } })).text(); const text = (h) => h.replace(/[\s\S]*<main[^>]*>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const R = `/admin/types/tart/entries/${e.id}`;
for (const v of [1, 2]) console.log(`save ${v}:`, text(await get(`${R}/saves/${v}`)).slice(0, 300));
const r = await post(`${R}/saves/1`, { version: String(e.version) }, cookie); console.log(r.status, r.headers.get('location'));
console.log('list after:', text(await get(`${R}/saves`)).slice(0, 700)); console.log('price box after:', (await get(R)).match(/name="f_price"[^>]*/)?.[0]);
const B = `/admin/types/tart/entries/${big.id}`; const { execSync } = await import('node:child_process');
for (const u of [B, `${B}/saves`, `${B}/saves/${big.version - 1}`]) { const a = performance.now(); const n = (await get(u)).length; console.log(u.replace(big.id, 'big'), (performance.now() - a).toFixed(0), 'ms', (n / 1e6).toFixed(2), 'MB', execSync(`grep VmHWM /proc/${s.pid}/status`).toString().trim()); }
s.kill('SIGINT');
