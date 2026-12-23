// Deleted entries against plain JavaScript: random adds, saves, deletes, bring back, for good, type changes, Back + Add. node probe-deleted-storm.mjs <checkout> <empty dir> [seeds]
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { isDeepStrictEqual as eq } from 'node:util';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
const [checkout, dir, seeds = '40'] = process.argv.slice(2);
const at = (f) => import(resolve(checkout, 'src', f));
const { openStore } = await at('store.ts'), E = await at('entries.ts'), T = await at('types.ts'), V = await at('validate.ts');
let wrong = 0; const seen = {}; const hit = (k) => (seen[k] = (seen[k] ?? 0) + 1);
const bad = (...a) => { if (wrong++ < 15) console.log('WRONG', ...a); };
for (let s0 = 1; s0 <= +seeds; s0++) {
  let seed = s0 * 7919; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n; const pick = (a) => a[rnd(a.length)];
  const file = `${dir}/st${s0}.sqlite`; let s = openStore(file);
  T.createType(s, { label: 'P', fields: [{ label: 'Name', kind: 'text', required: true }] });
  T.createType(s, { label: 'R', fields: [{ label: 'Title', kind: 'text', required: false }, { label: 'Note', kind: 'text', required: false }, { label: 'Cook', kind: 'reference', required: false, target: 'p' }, { label: 'Self', kind: 'reference', required: false, target: 'r' }, { label: 'Course', kind: 'choice', required: false, choices: [{ label: 'Soup' }, { label: 'Side' }] }] });
  const live = new Map(), dead = new Map(), gone = []; const top = new Map(); let mark = 0;
  const keep = (e) => { live.set(e.id, e); if ((top.get(e.id) ?? 0) >= e.version) bad('version went back', e.id, e.version); top.set(e.id, e.version); };
  const make = (ty) => { const f = s.getType(ty).fields.filter((x) => !x.hidden), d = {}; for (const x of f) { if (!x.required && rnd(3) === 0) continue; d[x.key] = x.kind === 'text' ? `m${s0}-${mark++}-` + 'x'.repeat(pick([0, 5, 300, 5000])) : x.kind === 'choice' ? pick(x.choices.filter((c) => !c.hidden).map((c) => c.key).concat(null)) : (pick([...live.values()].filter((e) => e.type === x.target))?.id ?? null); } return d; };
  for (let i = 0; i < 300; i++) {
    const ty = pick(['p', 'r', 'r']), L = [...live.values()].filter((e) => e.type === ty), D = [...dead.values()].filter((e) => e.type === ty), r = rnd(100);
    if (r < 30 || !L.length) { const x = E.createEntry(s, ty, make(ty), randomUUID(), 'admin'); if (x.ok) keep(x.entry); else hit('add ' + x.reason); }
    else if (r < 42) { const e = pick(L), x = E.updateEntry(s, ty, e.id, e.version, make(ty), 'admin'); if (x.ok) keep(x.entry); else hit('save ' + x.reason); }
    else if (r < 65) { const e = pick(L), x = E.deleteEntry(s, ty, e.id, e.version, 'every', 'admin'); hit('delete ' + (x.ok || x.reason)); if (x.ok) { live.delete(e.id); dead.set(e.id, e); } }
    else if (r < 80 && D.length) {
      const e = pick(D), type = s.getType(ty), x = E.restoreEntry(s, ty, e.id, e.version, {}, 'admin'); hit('back ' + (x.ok || x.reason));
      if (x.ok) { dead.delete(e.id); keep(x.entry);
        for (const f of type.fields) { const a = e.data[f.key] ?? null, b = x.entry.data[f.key] ?? null; if (!eq(a, b) && !(f.hidden && f.kind === 'reference' && !live.has(a))) bad('came back other', f.key, a, b); }
        if (x.entry.createdAt !== e.createdAt) bad('created'); }
      else { const why = x.fields.every((f) => { const d = type.fields.find((y) => y.key === f.key); const v = e.data[f.key]; return v == null ? d.required : d.kind === 'reference' ? !live.has(v) : d.kind === 'choice' ? d.choices.find((c) => c.key === v).hidden : false; }); if (!why) bad('refused for nothing', JSON.stringify(x.fields)); }
    }
    else if (r < 86 && D.length) { const e = pick(D); s.removeDeleted(ty, e.id); dead.delete(e.id); gone.push(e); }
    else if (r < 92 && D.length) { const e = pick(D), same = rnd(2) === 0, vis = Object.fromEntries(s.getType(ty).fields.filter((f) => !f.hidden && e.data[f.key] != null).map((f) => [f.key, e.data[f.key]])); const x = E.createEntry(s, ty, same ? vis : make(ty), e.id, 'admin');
      if (x.ok) { hit(x.entry.id === e.id ? 'add again: same id' : 'add again: new id'); if (x.entry.id === e.id) { dead.delete(e.id); if (!eq(x.entry.data, e.data)) bad('lost on add again'); } keep(x.entry); } else hit('add again ' + x.reason); }
    else if (r >= 92) { const type = s.getType('r'), hid = type.fields.filter((f) => f.hidden && !f.purged);
      if (hid.length && rnd(2)) { const f = pick(hid), n = s.countValues('r', f.key), want = [...live.values(), ...dead.values()].filter((e) => e.type === 'r' && e.data[f.key] != null).length; if (n !== want) bad('count', f.key, n, want);
        if (n) { const x = T.purgeField(s, 'r', f.key, type.version); hit('purge ' + (x.ok || x.reason)); if (x.ok) for (const m of [live, dead]) for (const [id, e] of m) if (e.type === 'r') { if (typeof e.data[f.key] === 'string' && f.kind === 'text') gone.push({ data: { [f.key]: e.data[f.key] } }); const d = { ...e.data }; delete d[f.key]; m.set(id, { ...e, data: d }); } } }
      else { const now = type.fields.filter((f) => !f.hidden).map((f) => ({ from: f.key, label: f.label, kind: f.kind, required: f.required, ...(f.target ? { target: f.target } : {}), ...(f.choices ? { choices: f.choices.filter((c) => !c.hidden).map((c) => ({ from: c.key, label: c.label })) } : {}) }));
        const w = rnd(4); let fs = now; if (w === 0 && now.length > 2) fs = now.filter((_, k) => k !== rnd(now.length)); else if (w === 1) { const k = rnd(now.length); fs = now.map((f, j) => (j === k ? { ...f, required: !f.required } : f)); } else if (w === 2) fs = now.map((f) => (f.choices?.length > 1 ? { ...f, choices: f.choices.slice(1) } : f)); else fs = [...now, { label: `N${i}`, kind: 'text', required: false }];
        const x = T.changeType(s, 'r', { version: type.version, label: type.label, fields: fs }); hit('type ' + (x.ok || x.reason)); } }
    if (rnd(60) === 0) { s.close(); s = openStore(file); }
  }
  for (const ty of ['p', 'r']) {
    const has = new Map([...s.allEntries(ty)].map((e) => [e.id, e])), want = [...live.values()].filter((e) => e.type === ty);
    if (has.size !== want.length || want.some((e) => !eq(has.get(e.id)?.data, e.data))) bad('live differs', s0, ty);
    const got = []; for (let b; ;) { const p = s.listDeleted(ty, { limit: 7, before: b }); got.push(...p.deleted); if (p.next === null) break; b = p.next; }
    const wd = [...dead.values()].filter((e) => e.type === ty); if (got.length !== wd.length || s.countDeleted(ty) !== wd.length || got.some((g) => !eq(g.entry.data, dead.get(g.entry.id)?.data))) bad('deleted differs', s0, ty, got.length, wd.length);
    const type = s.getType(ty); for (const e of has.values()) { const c = V.validateEntry(type.fields, {}, e.data, E.lookupIn(s)); if (!c.ok) bad('invalid stored', JSON.stringify(c)); }
  }
  s.close();
  const db = new DatabaseSync(file); const refs = db.prepare('SELECT source, field, target FROM ref').all().map((r) => [r.source, r.field, r.target].join()).sort();
  const wantRefs = [...live.values()].flatMap((e) => ['cook', 'self'].filter((k) => e.type === 'r' && e.data[k]).map((k) => [e.id, k, e.data[k]].join())).sort(); if (!eq(refs, wantRefs)) bad('refs', s0, refs.length, wantRefs.length);
  if (db.prepare('SELECT count(*) n FROM past').get().n !== dead.size) bad('past holds something no page shows', s0); db.close();
  const raw = readFileSync(file, 'latin1'); for (const e of gone) for (const v of Object.values(e.data)) if (typeof v === 'string' && /^m\d+-\d+-/.test(v)) { const m = v.match(/^m\d+-\d+-/)[0]; if (raw.includes(m) && ![...live.values(), ...dead.values()].some((o) => Object.values(o.data).some((z) => typeof z === 'string' && z.startsWith(m)))) bad('still in the file', m); }
}
console.log({ wrong, seen });
