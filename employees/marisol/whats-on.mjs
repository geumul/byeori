// node whats-on.mjs <checkout> <port>: the done line of #72. A web page of our own, outside sallimmang, that shows what's on from
// today, soonest first, five at a time with a link to later ones, out of 2,000 events that are mostly over. Prints what it asked for.
import http from 'node:http'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2); const m = (f) => import(resolve(co, 'src', f));
const { openStore } = await m('store.ts'); const { createType } = await m('types.ts'); const { issueToken } = await m('tokens.ts');
const file = join(mkdtempSync(join(process.env.TMPDIR, 'wo-')), 'a.db'); const st = openStore(file);
createType(st, { label: 'Event', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Day', kind: 'date', required: false }] });
const today = new Date().toISOString().slice(0, 10); const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
for (let i = 0; i < 2000; i++) { const n = ((i * 7919) % 2000) - 1988; st.createEntry('event', { name: `Event ${n < 0 ? 'over' : 'in ' + n + ' days'}`, day: day(n) }); }
st.createEntry('event', { name: 'No day yet' }); const token = issueToken(st, { name: 'site', access: 'read', types: 'every' }).secret; st.close();
const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const api = `http://127.0.0.1:${port}/api/types/event/entries`; for (let i = 0; i < 50; i++) { try { await fetch(api); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
let got = 0;
const site = http.createServer(async (q, r) => {
  const later = new URL(q.url, 'http://x').searchParams.get('later');
  const ask = new URLSearchParams({ 'data.day.from': today, sort: 'data.day', limit: '5', ...(later ? { cursor: later } : {}) });
  const { entries, next, error } = await (await fetch(`${api}?${ask}`, { headers: { authorization: `Bearer ${token}` } })).json(); if (error) throw new Error(error.message); got += entries.length;
  r.setHeader('content-type', 'text/html; charset=utf-8');
  r.end(`<h1>What's on</h1><ul>${entries.map((e) => `<li>${e.data.day}: ${e.data.name}</li>`).join('')}</ul>${next ? `<a href="/?later=${next}">Later</a>` : ''}`);
}).listen(Number(port) + 1);
let path = '/'; while (path) { const h = await (await fetch(`http://127.0.0.1:${Number(port) + 1}${path}`)).text(); console.log(path, '\n  ' + [...h.matchAll(/<li>(.*?)<\/li>/g)].map((x) => x[1]).join('\n  ')); path = h.match(/href="([^"]+)"/)?.[1]; }
console.log(`asked for ${got} of 2001 entries`); site.close(); c.kill('SIGINT'); process.exit();
