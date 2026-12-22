// node probe-choice-storm.mjs <checkout> <empty dir> [entries]: random entries, random choices taken off (field kept, brought back, newly required)
// against plain JavaScript: refused or not, counts, links, entries (#52, #87). Then the time at [entries].
import { resolve, join } from 'node:path';
const [co, dir, big = '100000'] = process.argv.slice(2);
const { openStore } = await import(resolve(co, 'src/store.ts')); const { createType, changeType } = await import(resolve(co, 'src/types.ts')); const { createEntry } = await import(resolve(co, 'src/entries.ts'));
const store = openStore(join(dir, 'storm.db')); const R = (n) => Math.floor(Math.random() * n); const names = ['Soup', 'Bread', 'Rice', 'Constructor', 'Tea'];
const plain = (t, f, over = {}) => ({ from: f.key, label: f.label, kind: f.kind, required: f.required, ...(f.kind === 'choice' && !over.hide ? { choices: f.choices.filter((c) => !c.hidden).map((c) => ({ from: c.key, label: c.label })) } : {}), ...over });
let bad = 0, refused = 0, saved = 0;
const fail = (...a) => { if (bad++ < 5) console.log('BAD', ...a); };
for (let run = 0; run < 400; run++) {
  const mk = (label) => ({ label, kind: 'choice', required: false, choices: names.map((n) => ({ label: n })) });
  const made = createType(store, { label: `T${run}`, fields: [mk('Course'), mk('Constructor'), { label: 'Title', kind: 'text', required: false }] }); if (!made.ok) throw new Error(made.message);
  const key = made.type.key, rows = [];
  for (let i = R(6); i > 0; i--) { const d = {}; for (const f of ['course', 'constructor']) if (R(3)) d[f] = names[R(5)].toLowerCase(); const e = createEntry(store, key, d); if (!e.ok) throw new Error(JSON.stringify(e)); rows.push({ id: e.entry.id, d }); }
  if (R(3) === 0) { const t = store.getType(key); const r = changeType(store, key, { version: t.version, label: t.label, fields: t.fields.filter((f) => f.key !== 'course').map((f) => plain(t, f)) }); if (!r.ok) throw new Error(r.message); }
  const t = store.getType(key); const off = {}; const req = {};
  const fields = t.fields.map((f) => { const c = plain(t, f); if (f.kind !== 'choice') return c; off[f.key] = []; c.choices = c.choices.filter((x) => { if (R(3) === 0) { off[f.key].push(x.from); return false; } return true; }); if (!c.choices.length) c.choices = [{ from: off[f.key].pop(), label: 'X' }]; if (R(5) === 0) { c.required = true; req[f.key] = true; } return c; });
  const r = changeType(store, key, { version: t.version, label: t.label, fields });
  const want = []; const ids = new Set();
  for (const f of Object.keys(off)) { for (const k of off[f]) { const h = rows.filter((e) => Object.hasOwn(e.d, f) && e.d[f] === k); if (h.length) { want.push({ f, k, n: h.length }); h.forEach((e) => ids.add(e.id)); } } }
  let missing = 0; for (const f of Object.keys(req)) { const h = rows.filter((e) => !Object.hasOwn(e.d, f)); if (h.length) { missing++; h.forEach((e) => ids.add(e.id)); } }
  const no = want.length + missing > 0; no ? refused++ : saved++;
  if (r.ok === no) { fail('ok', r.ok, want, missing, r.message); continue; } if (r.ok) continue;
  const links = r.pointers.filter((p) => p.choiceKey).map((p) => fields[p.change].from + '.' + p.choiceKey).sort().join();
  if (links !== want.map((w) => w.f + '.' + w.k).sort().join()) fail('links', links, want);
  for (const w of want) { const name = names.find((n) => n.toLowerCase() === w.k); if (!r.message.includes(`"${name}" can't be removed yet: ${w.n === 1 ? '1 entry has it' : w.n + ' entries have it'}.`)) fail('words', w, r.message); }
  if (/new rule/.test(r.message)) fail('old words', r.message);
  if ([...r.entries].map((e) => e.id ?? e).sort().join() !== [...ids].sort().join()) fail('entries', r.entries, [...ids]);
}
console.log({ refused, saved, bad });
const f = createType(store, { label: 'Big', fields: [{ label: 'Course', kind: 'choice', required: false, choices: names.map((n) => ({ label: n })) }] });
store.transaction(() => { for (let i = 0; i < Number(big); i++) store.createEntry('big', { course: names[i % 4].toLowerCase() }); });
for (const [what, out] of [['Soup off, a quarter have it', 'soup'], ['Tea off, nobody', 'tea']]) { const t = store.getType('big'); const s = performance.now(); const r = changeType(store, 'big', { version: t.version, label: 'Big', fields: [{ ...plain(t, t.fields[0]), choices: plain(t, t.fields[0]).choices.filter((c) => c.from !== out) }] }); console.log(what, r.ok ? 'saved' : r.message.slice(0, 70), Math.round(performance.now() - s) + ' ms'); }
store.close();
