// node probe-filter.mjs <checkout> [entries]: the API's ?data.x= against the same thing done in JavaScript, random entries,
// random filters, from/to and sorts, paged to the end over a real socket. Then the time with the worst one, nothing found (#72).
import { mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [co, many = '10000'] = process.argv.slice(2);
const m = (f) => import(resolve(co, 'src', f));
const { openStore } = await m('store.ts'); const { createType } = await m('types.ts'); const { createEntry } = await m('entries.ts'); const { issueToken } = await m('tokens.ts'); const { buildApp } = await m('app.ts');
const st = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'fl-')), 'a.db'));
const any = (a) => a[Math.floor(Math.random() * a.length)];
const f = (label, kind, more = {}) => ({ label, kind, required: false, ...more });
createType(st, { label: 'Person', fields: [f('Name', 'text')] });
createType(st, { label: 'Recipe', fields: [f('Title', 'text'), f('N', 'number'), f('Day', 'date'), f('At', 'date_time'), f('Yes', 'yes_no'), f('Course', 'choice', { choices: [{ label: 'Soup' }, { label: 'Bread' }] }), f('Cook', 'reference', { target: 'person' }), f('Body', 'long_text')] });
const people = [1, 2, 3].map((n) => createEntry(st, 'person', { name: `P${n}` }).entry.id);
const V = { title: ['a', 'A', '밥', 'a b', 'a+b', '%41', 'é', 'é', '"', '\\', '\n', 'a\nb', "'", '1', '1.0', '&x=1', '\0a', '😀'], n: [0, 1, -1, 0.1, 1e21 / 1e6, 2.5, 1e-7, 123456.789], day: ['2026-12-24', '0001-01-01'], at: ['2026-12-24T19:00', '0001-01-01T00:00', '9999-12-31T23:59'], yes: [true, false], course: ['soup', 'bread'], cook: people };
const tricky = () => Number((Math.random() * 10 ** (Math.floor(Math.random() * 30) - 15)).toString()) * (Math.random() < 0.5 ? -1 : 1);
for (let i = 0; i < 200; i++) { let t = tricky(); if (Number.isInteger(t) && !Number.isSafeInteger(t)) t = 5e-324; V.n.push(t); V.day.push(new Date(Math.random() * 4e12).toISOString().slice(0, 10)); V.at.push(new Date(Math.random() * 4e12).toISOString().slice(0, 16)); }
const entries = [];
for (let i = 0; i < 1500; i++) { const d = {}; for (const k in V) if (Math.random() < 0.7) d[k] = any(V[k]); const r = createEntry(st, 'recipe', d); if (!r.ok) throw new Error(r.message + JSON.stringify(r.fields)); entries.unshift(r.entry); }
const app = buildApp({ store: st, password: 'pw' }); const base = await app.listen({ port: 0, host: '127.0.0.1' });
const headers = { authorization: 'Bearer ' + issueToken(st, { name: 'x', access: 'read', types: 'every' }).secret };
const get = async (q) => { const r = await fetch(`${base}/api/types/recipe/entries?${q}`, { headers }); return { s: r.status, b: await r.json() }; };
let runs = 0, wrong = 0, found = 0, blank = 0;
for (let i = 0; i < 600; i++) {
  const want = {}; for (const k in V) if (Math.random() < 0.35) want[k] = any(V[k]); if (Object.keys(want).length === 0) continue;
  const range = {}; for (const k of ['n', 'day', 'at']) for (const end of ['from', 'to']) if (Math.random() < 0.3) range[`${k}.${end}`] = any(V[k]);
  const by = Math.random() < 0.6 ? any(['n', 'day', 'at']) : undefined, down = Math.random() < 0.5;
  if (by && Math.random() < 0.7) for (const k in want) delete want[k];
  const q = new URLSearchParams(Object.entries({ ...want, ...range }).map(([k, v]) => ['data.' + k, String(v)])); q.set('limit', any(['1', '7', '200'])); if (by) q.set('sort', (down ? '-' : '') + 'data.' + by);
  const ids = []; let r = await get(q); if (r.s !== 200) { if (want.title === '\n') { blank++; continue; } console.log(r.s, r.b.error.message, want); wrong++; continue; }
  for (;;) { ids.push(...r.b.entries.map((e) => e.id)); if (r.b.next === null) break; q.set('cursor', r.b.next); r = await get(q); }
  const fits = (e) => Object.entries(want).every(([k, v]) => e.data[k] === v) && Object.entries(range).every(([k, v]) => { const [f, end] = k.split('.'); const x = e.data[f] ?? null; return x !== null && (end === 'from' ? x >= v : x <= v); });
  const list = entries.filter(fits); // newest first already, and sort() keeps that for ties
  if (by) list.sort((a, b) => { const x = a.data[by] ?? null, y = b.data[by] ?? null; if (x === null || y === null) return (x === null) - (y === null); return (x < y ? -1 : x > y ? 1 : 0) * (down ? -1 : 1); });
  const right = list.map((e) => e.id);
  runs++; found += right.length; if (JSON.stringify(ids) !== JSON.stringify(right)) { wrong++; console.log('WRONG', want, range, by, down, ids.length, right.length); }
}
console.log({ runs, wrong, found, blank });
for (let i = 0; i < Number(many); i++) st.createEntry('recipe', { title: `Dish ${i}`, body: 'lorem ip '.repeat(110), course: 'bread', n: (i * 7919) % 10007, day: new Date(1.6e12 + ((i * 7919) % 10007) * 36e6).toISOString().slice(0, 10) });
for (const q of ['limit=50', 'data.course=soup', 'data.title=nobody', 'data.title=nobody&data.course=bread&data.n=1', 'data.day.from=2026-12-22&sort=data.day', 'sort=-data.n']) { const t = []; for (let i = 0; i < 15; i++) { const a = performance.now(); await get(q); t.push(performance.now() - a); } console.log(`${many} more, ${q}: ${t.sort((a, b) => a - b)[7].toFixed(1)} ms`); }
await app.close(); st.close();
