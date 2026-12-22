// node shelf.mjs <checkout> <port>: first try at the second thing on top of sallimmang, a tool shelf. Who has the drill, take it, bring it
// back. An app outside sallimmang that WRITES, only through the README's API. Prints what it cost: requests, lines that work around us.
import http from 'node:http'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2); const m = (f) => import(resolve(co, 'src', f));
const { openStore } = await m('store.ts'); const { createType } = await m('types.ts'); const { issueToken } = await m('tokens.ts'); const { createEntry } = await m('entries.ts');
const file = join(mkdtempSync(join(process.env.TMPDIR, 'sh-')), 'a.db'); const st = openStore(file); const f = (label, kind, more = {}) => ({ label, kind, required: false, ...more });
for (const t of [{ label: 'Person', fields: [f('Name', 'text', { required: true }), f('Phone', 'text')] }, { label: 'Tool', fields: [f('Name', 'text', { required: true }), f('Borrowed by', 'reference', { target: 'person' }), f('Since', 'date')] }]) { const r = createType(st, t); if (!r.ok) throw new Error(r.message); }
const people = Array.from({ length: 300 }, (_, i) => createEntry(st, 'person', { name: `Person ${i}`, phone: `010-${i}` }).entry.id);
for (let i = 0; i < 40; i++) createEntry(st, 'tool', { name: `Tool ${i}`, ...(i % 4 ? {} : { borrowed_by: people[i], since: '2026-12-01' }) });
const token = issueToken(st, { name: 'shelf', access: 'read+write' }).secret; st.close();
const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}/api/types`; for (let i = 0; i < 50; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
let asked = 0;
const api = async (path, method = 'GET', body) => { asked++; const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json() }; };
const nameOf = async (id) => (await api(`/person/entries/${id}`)).body.data.name; // one request per borrowed tool
const site = http.createServer(async (q, r) => {
  const url = new URL(q.url, 'http://x'); r.setHeader('content-type', 'text/html; charset=utf-8');
  if (q.method === 'POST') {
    const [, what, id, version] = url.pathname.split('/'); const who = url.searchParams.get('who');
    const saved = await api(`/tool/entries/${id}`, 'PATCH', { version: Number(version), data: what === 'take' ? { borrowed_by: who, since: new Date().toISOString().slice(0, 10) } : { borrowed_by: null, since: null } });
    r.statusCode = saved.status; return r.end(saved.status === 200 ? 'ok' : saved.body.error.message);
  }
  const { entries } = (await api('/tool/entries?limit=200')).body;
  const rows = await Promise.all(entries.map(async (e) => `<li>${e.data.name}: ${e.data.borrowed_by ? `${await nameOf(e.data.borrowed_by)} since ${e.data.since}` : `free <form method=post action="/take/${e.id}/${e.version}">`}</li>`));
  r.end(rows.join('\n'));
}).listen(Number(port) + 1);
const here = `http://127.0.0.1:${Number(port) + 1}`;
const page = async () => { asked = 0; const h = await (await fetch(here)).text(); return h; };
const h = await page(); console.log(h.split('\n').slice(0, 5).join('\n')); console.log(`shelf of 40, 10 lent out: ${asked} requests for one page`);
const take = h.match(/action="(\/take\/[^"]+)"/)[1];
const both = await Promise.all([1, 2].map(async (n) => { const r = await fetch(`${here}${take}?who=${people[n]}`, { method: 'POST' }); return `${r.status} ${await r.text()}`; }));
console.log('two people take the same one at once:\n  ' + both.join('\n  '));
console.log('bad person:', await (await fetch(`${here}${take.replace(/\d+$/, '2')}?who=nobody`, { method: 'POST' })).text());
for (const ask of ['data.borrowed_by=', 'data.borrowed_by=null']) console.log(`only the free ones, ?${ask}:`, (await api(`/tool/entries?${ask}`)).body.error?.message);
const pre = await fetch(`${base}/tool/entries`, { method: 'OPTIONS', headers: { origin: 'https://shelf.example', 'access-control-request-method': 'GET', 'access-control-request-headers': 'authorization' } });
console.log('straight from a page in the browser, preflight:', pre.status, pre.headers.get('access-control-allow-origin'));
site.close(); c.kill('SIGINT'); process.exit();
