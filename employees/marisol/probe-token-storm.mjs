// node probe-token-storm.mjs <checkout> <empty dir> [rounds] [seed]: random types pointing at each other, random removed fields, random tokens. Every value
// says which type it's from, so anything of a type the token can't open shows in the answer. Counts in refused deletes are checked too.
import { join, resolve } from 'node:path'; const [co, dir, rounds = 40, from = 1] = process.argv.slice(2);
const at = (f) => import(resolve(co, 'src', f)); const { openStore } = await at('store.ts'); const { createType, changeType } = await at('types.ts'); const { createEntry } = await at('entries.ts'); const { issueToken } = await at('tokens.ts'); const { buildApp } = await at('app.ts');
let leaks = 0, wrong = 0, refused = 0, mixed = 0, calls = 0, deleted = 0;
for (let r = 0; r < +rounds; r++) {
  let seed = (+from + r) * 7919; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n; const T = ['aaa', 'bbb', 'ccc', 'ddd'];
  const st = openStore(join(dir, `s${from}-${r}.db`)); const app = buildApp({ store: st, password: 'pw' }); const must = (x) => { if (!x.ok) throw new Error(JSON.stringify(x)); return x; };
  const F = {}; for (const t of T) { F[t] = [{ label: `Name ${t}`, kind: 'text' }, { label: `Day ${t}`, kind: 'date' }, { label: `Pick ${t}`, kind: 'choice', choices: [{ label: `CHOICE${t}`, key: 'k' }] }]; must(createType(st, { label: `Type ${t}`, fields: F[t].map((f) => ({ ...f, required: false })) })); }
  const keyOf = {}; for (const t of T) { const ty = st.getType(`type_${t}`) ?? st.listTypes().find((x) => x.label === `Type ${t}`); keyOf[t] = ty.key; }
  for (const t of T) { const ty = st.getType(keyOf[t]); const n = 1 + rnd(3); const refs = Array.from({ length: n }, (_, i) => ({ label: `Ref${i} ${t}`, kind: 'reference', required: false, target: keyOf[T[rnd(4)]] }));
    must(changeType(st, ty.key, { version: ty.version, label: ty.label, fields: [...ty.fields.map(({ key, label, kind, choices }) => ({ from: key, label, kind, required: false, ...(kind === 'choice' ? { choices: choices.map((c) => ({ from: c.key, label: c.label, key: c.key })) } : {}) })), ...refs] })); }
  const ids = Object.fromEntries(T.map((t) => [t, []])); const tOf = Object.fromEntries(T.map((t) => [keyOf[t], t]));
  for (let i = 0; i < 40; i++) { const t = T[rnd(4)], ty = st.getType(keyOf[t]), d = {}; for (const f of ty.fields) { if (f.kind === 'text' && rnd(3)) d[f.key] = `VALUE${t}${rnd(3)}`; if (f.kind === 'date' && rnd(2)) d[f.key] = `20${T.indexOf(t)}0-01-0${1 + rnd(5)}`; if (f.kind === 'choice' && rnd(2)) d[f.key] = 'k'; if (f.kind === 'reference') { const o = ids[tOf[f.target]]; if (o.length && rnd(5)) d[f.key] = o[rnd(o.length)]; } } ids[t].push(must(createEntry(st, ty.key, d)).entry.id); }
  for (const t of T) if (rnd(2)) { const ty = st.getType(keyOf[t]); const refs = ty.fields.filter((f) => f.kind === 'reference'); const out = refs[rnd(refs.length)].key; const c = changeType(st, ty.key, { version: ty.version, label: ty.label, fields: ty.fields.filter((f) => f.key !== out).map(({ key, label, kind, target, choices }) => ({ from: key, label, kind, required: false, ...(target ? { target } : {}), ...(choices ? { choices: choices.map((c) => ({ from: c.key, label: c.label, key: c.key })) } : {}) })) }); must(c); }
  const mine = T.filter(() => rnd(2)); const { secret } = issueToken(st, { name: 'x', access: 'read+write', types: mine.map((t) => keyOf[t]) }); const not = T.filter((t) => !mine.includes(t));
  const send = async (method, url, payload) => { calls++; return app.inject({ method, url, payload, headers: { authorization: `Bearer ${secret}` } }); };
  const look = (a, what, allowed = []) => { for (const t of not) { const day = `20${T.indexOf(t)}0-01-0`; const hit = [`VALUE${t}`, `CHOICE${t}`, day, `Name ${t}`, `Ref0 ${t}`, `Ref1 ${t}`, `Ref2 ${t}`].find((m) => a.body.includes(m)) ?? ids[t].find((id) => a.body.includes(id) && !allowed.includes(id)); if (hit) { leaks++; console.log('LEAK', r, what, hit, a.body.slice(0, 300)); } } };
  look(await send('GET', '/api/types'), 'types');
  for (const t of T) for (const id of [...ids[t]]) {
    const entry = st.getEntry(keyOf[t], id); const url = `/api/types/${keyOf[t]}/entries/${id}`; const held = Object.values(entry.data).filter((v) => typeof v === 'string');
    look(await send('GET', url), 'get', mine.includes(t) ? held : []); look(await send('PATCH', url, { version: entry.version, data: {} }), 'patch', mine.includes(t) ? held : []);
    for (const o of mine) if (o !== t) { const a = await send('GET', `/api/types/${keyOf[o]}/entries/${id}`); if (a.statusCode !== 404) { wrong++; console.log('via another type', a.statusCode); } }
    const now = st.getEntry(keyOf[t], id); const refs = [...st.referrers(id)]; const unseen = new Set(refs.filter((x) => not.includes(tOf[x.type])).map((x) => x.id)).size; const seen = refs.some((x) => mine.includes(tOf[x.type]));
    const a = await send('DELETE', `${url}?version=${now.version}`); look(a, 'delete');
    if (!mine.includes(t)) { if (a.statusCode !== 403) { wrong++; console.log('not 403', a.statusCode); } continue; }
    if (refs.length === 0) { if (a.statusCode !== 204) { wrong++; console.log('not deleted', a.body); } else { deleted++; ids[t].splice(ids[t].indexOf(id), 1); } continue; }
    refused++; if (seen && unseen) mixed++; const said = +(/(\d+) entr(?:y|ies) this token can't see/.exec(a.json().error.message)?.[1] ?? 0); if (a.statusCode !== 409 || said !== unseen || !st.getEntry(keyOf[t], id)) { wrong++; console.log('count', said, unseen, a.body); }
  }
  await app.close(); st.close();
}
console.log({ rounds: +rounds, calls, refused, mixed, deleted, leaks, wrong });
