// node fuzz-tick.mjs <checkout> [rounds]: ticking "No two the same" over odd values, against what a loop over the entries says. After a yes: no doubles, every entry can still be saved, put back or not without a crash. Look for BAD.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; const co = resolve(process.argv[2]), N = +(process.argv[3] ?? 400), m = (f) => import(`${co}/src/${f}`);
const { openStore } = await m('store.ts'), { createType, changeType } = await m('types.ts'), { createEntry, updateEntry, deleteEntry, restoreEntry } = await m('entries.ts');
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const odd = ['a', 'a ', ' a', 'a\u0000b', 'a\u0000c', ' ', ' ', '\t', '', '�', '� ', '\ud800', 'x\ud800', 'x\udc00', '💩', 'b'.repeat(200), 'b'.repeat(200) + '  ', ' ' + 'b'.repeat(201), '💩'.repeat(200), '💩'.repeat(201), '"', '\\', '\\"', "'", '007', '7', 'null', 'é', 'é', '﻿a', 'A'];
let yes = 0, no = 0, bad = 0; const BAD = (why, x) => { bad++; if (bad < 12) console.log('BAD', why, JSON.stringify(x).slice(0, 300)); };
for (let r = 0; r < N; r++) {
  const s = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'tk-')), 'a.db')); const label = pick(['Slug', 'Constructor', 'To string']);
  const t = createType(s, { label: 'Art', fields: [{ label: 'Title', kind: 'text', required: true }, { label, kind: 'text', required: false }] }); if (!t.ok) throw new Error(t.message); const key = s.getType('art').fields[1].key; const ids = [];
  for (let i = 0, n = 1 + Math.floor(Math.random() * 6); i < n; i++) { const v = Math.random() < 0.3 ? `n${i} ` : pick(odd); const e = createEntry(s, 'art', { title: `T${i}`, [key]: v }); if (e.ok) ids.push(e.entry.id); }
  if (ids.length && Math.random() < 0.4) { const e = s.getEntry('art', pick(ids)); updateEntry(s, 'art', e.id, e.version, { [key]: pick(odd) }); }
  const gone = ids.length > 1 && Math.random() < 0.3 ? pick(ids) : undefined; if (gone) deleteEntry(s, 'art', gone, s.getEntry('art', gone).version, 'every');
  const here = ids.filter((i) => i !== gone), before = here.map((i) => s.getEntry('art', i)), vals = before.map((e) => e.data[key]).filter((v) => v != null), trimmed = vals.map((v) => v.trim()).filter((v) => v !== '');
  const should = trimmed.every((v) => v.isWellFormed() && [...v].length <= 200) && new Set(trimmed).size === trimmed.length;
  const ty = s.getType('art'); let res; try { res = changeType(s, 'art', { version: ty.version, label: 'Art', fields: ty.fields.map((f, i) => ({ from: f.key, label: f.label, kind: f.kind, required: f.required, ...(i === 1 ? { unique: true } : {}) })) }); } catch (e) { BAD('threw ' + e.message, vals); s.close(); continue; }
  if (res.ok !== should) BAD(`said ${res.ok}, should ${should}: ${res.message ?? ''}`, vals);
  if (!res.ok) { no++; for (const e of before) if (JSON.stringify(s.getEntry('art', e.id)) !== JSON.stringify(e)) BAD('a no changed an entry', e.data); s.close(); continue; }
  yes++; const after = here.map((i) => s.getEntry('art', i).data[key]).filter((v) => v != null); if (new Set(after).size !== after.length) BAD('doubles after a yes', after);
  for (const i of here) { const e = s.getEntry('art', i); const u = updateEntry(s, 'art', i, e.version, { ...e.data, title: 'New ' + i }); if (!u.ok) BAD('cannot be saved any more: ' + JSON.stringify(u.fields ?? u.message), e.data); }
  if (gone) { const g = s.getDeleted('art', gone); try { restoreEntry(s, 'art', gone, g.entry.version, {}); const all = s.listEntries('art', { limit: 200 }).entries.map((e) => e.data[key]).filter((v) => v != null); if (new Set(all).size !== all.length) BAD('doubles after bringing back', all); } catch (e) { BAD('restore threw ' + e.message, g.entry.data); } }
  s.close();
}
console.log(`${N} rounds, ${yes} yes, ${no} no, ${bad} bad`);
