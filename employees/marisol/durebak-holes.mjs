// node durebak-holes.mjs <sallimmang checkout> <durebak checkout> <port>: what somebody changing the Tool type in the admin does to durebak,
// what sallimmang answers when a save is stale, and what a page costs with 300 people and 40 tools. No browser.
import { spawn } from 'node:child_process'; import { mkdtempSync, readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [sal, dur, p0] = process.argv.slice(2); const P = Number(p0); const m = (f) => import(resolve(sal, 'src', f)); const file = join(mkdtempSync(join(process.env.TMPDIR, 'dh-')), 'a.db');
const { openStore } = await m('store.ts'), { createType, changeType } = await m('types.ts'), { issueToken } = await m('tokens.ts'), { createEntry } = await m('entries.ts');
const st = openStore(file); for (const t of JSON.parse(readFileSync(resolve(dur, 'types.json'))).types) { const r = createType(st, { key: t.key, label: t.label, fields: t.fields.map(({ removed, ...f }) => f) }); if (!r.ok) throw new Error(r.message); }
const people = Array.from({ length: 300 }, (_, i) => createEntry(st, 'person', { name: `Person ${i}` }).entry.id); const tools = Array.from({ length: 40 }, (_, i) => createEntry(st, 'tool', { name: `Tool ${i}`, ...(i % 4 ? {} : { borrowed_by: people[i], since: '2026-12-01' }) }).entry);
const token = issueToken(st, { name: 'd', access: 'read+write', types: 'every' }).secret; st.close();
const run = (cwd, env) => spawn('node', ['src/main.ts'], { cwd: resolve(cwd), env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] }); const s = run(sal, { PORT: P, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }), c = run(dur, { PORT: P + 1, SALLIMMANG_URL: `http://127.0.0.1:${P}`, SALLIMMANG_TOKEN: token });
const S = `http://127.0.0.1:${P}`, D = `http://127.0.0.1:${P + 1}`; for (const u of [S, D + '/nope']) for (let i = 0; i < 80; i++) { try { await fetch(u); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const me = { cookie: `person=${people[0]}` }; const see = async () => { const t = performance.now(); const h = await (await fetch(D, { headers: me })).text(); return { h, ms: Math.round(performance.now() - t) }; };
const count = (h) => `${h.match(/On the shelf/g)?.length ?? 0} on the shelf, ${h.match(/ ha(s|ve) it/g)?.length ?? 0} out`; const alert = (h) => /role="alert"[^>]*>([^<]*)</.exec(h)?.[1] ?? '(no alert)';
await see(); let r = await see(); console.log(`300 people, 40 tools: ${count(r.h)}, ${r.ms} ms`);
const api = (path, init = {}) => fetch(S + '/api/types/' + path, { ...init, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' } });
const stale = await api(`tool/entries/${tools[1].id}`, { method: 'PATCH', body: JSON.stringify({ version: 9, data: {} }) }); console.log('stale:', stale.status, (await stale.json()).error.message);
const change = async (what, fields) => { const db = openStore(file); const t = db.getType('tool'); const out = changeType(db, 'tool', { version: t.version, label: 'Tool', fields: fields(t.fields) }); db.close(); console.log(`\n${what}:`, out.ok ? 'saved' : out.message); r = await see(); console.log('  shelf:', count(r.h), alert(r.h)); const t1 = await fetch(D + '/take', { method: 'POST', redirect: 'manual', headers: me, body: new URLSearchParams({ tool: tools[1].id, version: String(tools[1].version) }) }); console.log('  take:', t1.status, alert(await t1.text())); };
const as = (t, more = {}) => t.map((f) => ({ from: f.key, key: f.key, label: f.label, kind: f.kind, required: f.required, hidden: f.hidden, ...(f.target ? { target: f.target } : {}), ...(more[f.key] ?? {}) }));
await change('Borrowed by gets another name', (t) => as(t, { borrowed_by: { label: 'Who has it' } }));
await change('Borrowed by is removed', (t) => as(t).filter((f) => f.key !== 'borrowed_by'));
s.kill('SIGINT'); c.kill('SIGINT');
