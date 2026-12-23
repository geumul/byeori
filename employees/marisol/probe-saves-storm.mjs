// Earlier saves against plain JavaScript, with a clock that jumps: node probe-saves-storm.mjs <checkout> <empty dir> [seeds]. Which versions are kept, by whom, order, orphans, purge, raw file after "delete earlier saves".
import { DatabaseSync } from 'node:sqlite'; import { resolve } from 'node:path'; import { isDeepStrictEqual as eq } from 'node:util'; import { readFileSync } from 'node:fs';
const [checkout, dir, seeds = '20'] = process.argv.slice(2);
const Real = Date; let clock = Real.parse('2026-01-01T00:00:00Z');
globalThis.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(clock); } static now() { return clock; } };
const at = (f) => import(resolve(checkout, 'src', f)); const { openStore } = await at('store.ts'), E = await at('entries.ts'), T = await at('types.ts');
const DAY = 864e5, day = (t) => Math.floor(t / DAY); let wrong = 0; const seen = {}; const hit = (k) => (seen[k] = (seen[k] ?? 0) + 1); const bad = (...a) => { if (wrong++ < 12) console.log('WRONG', ...a); };
const filled = (d) => Object.fromEntries(Object.entries(d).filter(([, v]) => v !== null)); const same = (a, b) => eq(filled(a), filled(b));
for (let s0 = 1; s0 <= +seeds; s0++) {
  let seed = s0 * 7919; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n; const pick = (a) => a[rnd(a.length)];
  const file = `${dir}/ss${s0}.sqlite`; let s = openStore(file); let mark = 0; const gone = new Set();
  T.createType(s, { label: 'R', fields: ['A', 'B', 'C'].map((label) => ({ label, kind: 'text', required: false })) });
  // id -> { e, by, saves: [{version, data, gone, by}] all since the last clear, dead: time | null }
  const m = new Map(); const who = [undefined, 'admin', { token: 'x', made: '2026-01-01T00:00:00.000Z' }];
  const val = () => pick([null, '', `m${s0}-${mark++}-` + 'y'.repeat(pick([0, 40, 3000]))]);
  const vis = () => s.getType('r').fields.filter((f) => !f.hidden); const make = () => Object.fromEntries(vis().filter(() => rnd(2)).map((f) => [f.key, val()]));
  const kept = (x) => { const old = clock - 30 * DAY; const by = [...x.saves].sort((a, b) => b.version - a.version); const first = new Set(); const days = new Set(); for (const v of [...by].reverse()) if (!days.has(day(v.gone))) { days.add(day(v.gone)); first.add(v); } return by.filter((v, i) => i < 20 || (first.has(v) && v.gone >= old)); };
  // What fell off stays off: forget it, but not that its day has had its first.
  for (let i = 0; i < 700; i++) {
    clock += pick([1, 1000, 1000, 36e5, 36e5, 8 * 36e5, DAY, i % 97 === 0 ? 29 * DAY : 5]);
    for (const [id, x] of m) if (x.dead !== null && x.dead < clock - 30 * DAY) { for (const v of [x.e, ...x.saves]) for (const t of Object.values(v.data)) if (t) gone.add(t.match(/^m\d+-\d+-/)[0]); m.delete(id); hit('30 days up'); }
    const L = [...m.values()].filter((x) => x.dead === null), D = [...m.values()].filter((x) => x.dead !== null), r = rnd(100);
    if (L.length < 2 || r < 2) { const x = E.createEntry(s, 'r', make(), undefined, 'admin'); m.set(x.entry.id, { e: x.entry, by: 'admin', saves: [], dead: null }); }
    else if (r < 80) { const x = L[Math.min(rnd(L.length), rnd(L.length))], by = pick(who), before = kept(x); const back = before.length && rnd(4) === 0 ? pick(before) : null; const data = back ? Object.fromEntries(vis().map((f) => [f.key, back.data[f.key] ?? null])) : rnd(5) === 0 ? {} : make();
      const w = E.updateEntry(s, 'r', x.e.id, x.e.version, data, by); if (!w.ok) { bad('save', JSON.stringify(w)); continue; } hit(back ? 'put back' : 'save');
      if (!same(w.entry.data, x.e.data)) x.saves.push({ version: x.e.version, data: x.e.data, gone: clock, at: x.e.updatedAt, by: x.by ?? null }); else hit('nothing changed'); x.e = w.entry; x.by = by; }
    else if (r < 86) { const x = pick(L); if (E.deleteEntry(s, 'r', x.e.id, x.e.version, 'every', 'admin').ok) { x.dead = clock; hit('delete'); } }
    else if (r < 92 && D.length) { const x = pick(D), sent = rnd(2) ? {} : make(), w = E.restoreEntry(s, 'r', x.e.id, x.e.version, sent, 'admin'); if (!w.ok) { bad('restore', JSON.stringify(w)); continue; } const ch = !same(w.entry.data, x.e.data); hit(ch ? 'back, changed' : 'back'); if (ch) x.saves.push({ version: x.e.version, data: x.e.data, gone: x.dead, at: x.e.updatedAt, by: x.by ?? null }); x.e = w.entry; x.by = 'admin'; x.dead = null; }
    else if (r < 94) { const x = pick(L); s.removeSaves('r', x.e.id); for (const v of x.saves) for (const t of Object.values(v.data)) if (t) gone.add(t.match(/^m\d+-\d+-/)[0]); x.saves = []; hit('clear'); }
    else if (r < 97) { const t = s.getType('r'), hid = t.fields.filter((f) => f.hidden && !f.purged); if (hid.length && rnd(2)) { const f = pick(hid), n = s.countValues('r', f.key), want = [...m.values()].filter((x) => [x.e, ...(kept(x))].some((v) => v.data[f.key] != null)).length; if (n !== want) bad('count', f.key, n, want);
        const w = n ? T.purgeField(s, 'r', f.key, t.version) : { ok: false }; if (w.ok) { hit('purge'); for (const x of m.values()) for (const v of [x.e, ...x.saves]) { if (v.data[f.key]) gone.add(v.data[f.key].match(/^m\d+-\d+-/)[0]); v.data = { ...v.data }; delete v.data[f.key]; } } }
      else { const now = vis().map((f) => ({ from: f.key, label: f.label, kind: 'text', required: false })); const fields = now.length > 2 && rnd(2) ? now.slice(1) : [...now, { label: `N${i}`, kind: 'text', required: false }]; hit('type ' + T.changeType(s, 'r', { version: t.version, label: 'R', fields }).ok); } }
    if (rnd(80) === 0) { s.close(); s = openStore(file); }
    for (const x of m.values()) if (x.dead === null) { const got = s.listSaves('r', x.e.id), want = kept(x); if (got.length !== want.length || got.some((g, j) => g.version !== want[j].version || !same(g.data, want[j].data) || g.at !== want[j].at || !eq(g.by, want[j].by))) { bad('list', s0, i, got.map((g) => g.version).join(), '|', want.map((g) => g.version).join()); x.saves = []; s.removeSaves('r', x.e.id); } seen.most = Math.max(seen.most ?? 0, got.length); }
  }
  s.createType({ key: 'z', label: 'Z', fields: [] }); s.createEntry('z', {}); s.close(); const db = new DatabaseSync(file);
  const orphans = db.prepare('SELECT count(*) n FROM past p WHERE NOT EXISTS (SELECT 1 FROM entry WHERE id = p.entry) AND NOT EXISTS (SELECT 1 FROM past d WHERE d.entry = p.entry AND d.deleted = 1)').get().n; if (orphans) bad('orphans', orphans);
  const rows = db.prepare('SELECT count(*) n FROM past').get().n, wantRows = [...m.values()].reduce((n, x) => n + kept(x).length + (x.dead === null ? 0 : 1), 0); if (rows !== wantRows) bad('rows no page shows', rows, wantRows); db.close();
  const raw = readFileSync(file, 'latin1'), still = new Set([...m.values()].flatMap((x) => [x.e, ...x.saves]).flatMap((v) => Object.values(v.data)).filter(Boolean).map((t) => t.match(/^m\d+-\d+-/)[0])); let left = 0; for (const g of gone) if (!still.has(g) && raw.includes(g)) left++; if (left) bad('still in the file', left);
}
console.log({ wrong, seen });
