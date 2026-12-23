// node bench-rich-kind.mjs <checkout> <port> <rich_text|long_text> [n] [letters]: articles with a formatted (or long) body on the real server.
// A page of the API, a search that finds nothing, a find by name, alone and ten at once, and what the types page waits meanwhile.
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, kind, n = 60000, letters = 2500] = process.argv.slice(2); const m = (f) => import(resolve(co, 'src', f));
const { openStore } = await m('store.ts'); const { createType } = await m('types.ts'); const { issueToken } = await m('tokens.ts');
const file = join(mkdtempSync(join(process.env.TMPDIR, 'rk-')), 'a.db'); const st = openStore(file);
const r = createType(st, { label: 'Article', fields: [{ label: 'Title', kind: 'text', required: false }, { label: 'Body', kind, required: false }] }); if (!r.ok) throw new Error(r.message);
createType(st, { label: 'Note', fields: [{ label: 'About', kind: 'reference', target: 'article', required: false }] });
const para = 'The council voted on **Tuesday** to build the [new pier](https://example.com/pier), and *nobody* was surprised by that. It will cost more than the old one did.\n\n- one\n- two **three**\n\n> said so\n\n';
const body = para.repeat(Math.ceil(letters / para.length)).trim();
st.transaction(() => { for (let i = 0; i < +n; i++) st.createEntry('article', { title: `Article ${i}`, body: `Number ${i}.\n\n${body}` }); });
const note = st.createEntry('note', { about: null }); const token = issueToken(st, { name: 's', access: 'read', types: 'every' }).secret; st.close();
const srv = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`; for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const l = await fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=pw' }); const cookie = l.headers.get('set-cookie').split(';')[0];
const get = (p) => fetch(base + p, { headers: { cookie, authorization: `Bearer ${token}` } }).then(async (r) => ({ s: r.status, t: await r.text() }));
const find = () => fetch(`${base}/admin/types/note/entries/${note.id}`, { method: 'POST', headers: { cookie, origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: 'version=1&f_about=&q_about=Article+59&find=about' }).then(async (r) => ({ s: r.status, t: await r.text() }));
for (const [name, go] of Object.entries({ 'API page of 200': () => get('/api/types/article/entries?limit=200'), 'list page': () => get('/admin/types/article/entries'), 'search, nowhere': () => get('/admin/types/article/entries?q=zzzz'), 'find by name': find })) for (const at of [1, 10]) {
  let r = await go(); const best = []; let worst = 0, on = true;
  const ping = (async () => { while (on) { const t = performance.now(); await get('/admin'); worst = Math.max(worst, performance.now() - t); await new Promise((r) => setTimeout(r, 5)); } })();
  for (let i = 0; i < 3; i++) { const t = performance.now(); const all = await Promise.all(Array.from({ length: at }, go)); r = all[0]; best.push(performance.now() - t); } on = false; await ping;
  console.log(`${name} x${at}: ${Math.min(...best).toFixed(0)} ms (${r.s}, ${(r.t.length / 1000).toFixed(0)} KB), others wait ${worst.toFixed(0)} ms`); }
srv.kill('SIGINT'); await new Promise((r) => srv.on('exit', r)); console.log(file); process.exit();
