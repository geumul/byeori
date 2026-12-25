// #369: fuzz-taken-off.mjs <absolute checkout> [steps] (SEED=). Random unpublish, publish, save, set times, delete, bring back, publishing on and off, delete for good.
// After each step `taken_off` has to say what a plain list kept next to it says, and be open exactly when apps don't get the entry.
import { mkdtempSync } from 'node:fs'; import { DatabaseSync } from 'node:sqlite'; import { isDeepStrictEqual } from 'node:util';
const [co, steps = '20000'] = process.argv.slice(2), at = (f) => import(`${co}/src/${f}`);
const [{ openStore }, { createType, changeType }, { publish, unpublish }, { setTime, TimedPublishing }, { restoreEntry }] = await Promise.all(['store.ts', 'types.ts', 'publishing.ts', 'timed.ts', 'entries.ts'].map(at));
let s = Number(process.env.SEED ?? 1); const rnd = (k) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * k); };
const path = mkdtempSync(process.env.TMPDIR + '/to-') + '/a.db', store = openStore(path), raw = new DatabaseSync(path, { readOnly: true });
const fields = [{ label: 'Title', kind: 'text', required: true }]; createType(store, { label: 'Story', fields, publishing: true });
const mine = new Map(), did = {}; let bad = 0, clock = Date.parse('2026-10-01T00:00:00Z');
const RealDate = Date; globalThis.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(clock); } static now() { return clock; } };
const timer = new TimedPublishing(store, () => {}); const ids = [];
const seen = (id) => ({ waiting: store.getWaiting('story', id)?.version ?? 0, entry: store.getEntry('story', id)?.version, unpublished: store.getUnpublished(id)?.n, n: store.getTimed(id)?.n });
const lines = (id) => mine.get(id) ?? mine.set(id, []).get(id), open = (id) => lines(id).at(-1)?.back === undefined ? lines(id).at(-1) : undefined;
const iso = () => new Date().toISOString(), put = (id, due) => { const o = open(id); if (o) o.back = due ? { at: iso(), due } : { at: iso() }; };
for (let i = 0; i < Number(steps); i++) {
  clock += 1000 + rnd(3_600_000); if (rnd(400) === 0) clock += 31 * 86_400_000;
  // Whatever was due by now goes at its own moment, or late.
  const dues = store.dueBy(iso()); await timer.look(); for (const { id, due } of dues) if (!store.getTimed(id)?.refused) { put(id, due); did.byTime = (did.byTime ?? 0) + 1; }
  if (ids.length < 6) { const e = store.createEntry('story', { title: 'a' }); ids.push(e.id); }
  const k = rnd(ids.length), id = ids[k], entry = store.getEntry('story', id), gone = store.getDeleted('story', id), pub = store.getType('story').publishing === true, what = rnd(8);
  let done;
  if (what < 2 && entry && pub) { if (unpublish(store, 'story', id).ok) { if (!open(id)) lines(id).push({ at: iso(), deleted: false }); done = 'off'; } }
  else if (what === 2 && entry && pub && store.getUnpublished(id)) { if (publish(store, 'story', id, seen(id)).ok) { put(id); done = 'on'; } }
  else if (what === 3 && entry && pub && store.getUnpublished(id)) { const d = new Date(clock + 7_200_000), t = new RealDate(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); if (setTime(store, 'story', id, t, seen(id), null).ok) done = 'timed'; }
  else if (what === 4 && entry) { if (store.deleteEntry('story', id, entry.version).ok) { if (!open(id)) lines(id).push({ at: iso(), deleted: true, hidden: true }); done = 'deleted'; } }
  else if (what === 5 && gone) { const r = restoreEntry(store, 'story', id, gone.entry.version, { title: rnd(2) ? 'a' : 'b' }); if (r.ok) { const o = open(id); if (!pub) { if (o?.hidden) lines(id).pop(); else put(id); } else if (o) delete o.hidden; done = pub ? 'back' : 'back, no publishing'; } }
  else if (what === 6 && rnd(12) === 0) { const t = store.getType('story'); if (changeType(store, 'story', { version: t.version, label: 'Story', fields: [{ ...fields[0], from: 'title' }], publishing: !pub }).ok) done = 'publishing turned'; }
  else if (what === 7 && gone && rnd(4) === 0) { store.removeDeleted('story', id); mine.delete(id); ids.splice(k, 1); done = 'for good'; }
  if (done) did[done] = (did[done] ?? 0) + 1;
  store.sweep(); for (const one of [...ids]) if (!store.getEntry('story', one) && !store.getDeleted('story', one)) { mine.delete(one); ids.splice(ids.indexOf(one), 1); did.swept = (did.swept ?? 0) + 1; }
  for (const one of ids) {
    const has = store.listTakenOff(one).reverse().map(({ by, back, ...r }) => ({ ...r, ...(back && { back: { at: back.at, ...(back.due && { due: back.due }) } }) })), want = lines(one).filter((l) => !l.hidden);
    const live = store.getEntry('story', one), isOff = store.getUnpublished(one) !== undefined, isOpen = has.at(-1) !== undefined && !has.at(-1).back;
    if (!isDeepStrictEqual(has, want.map((l) => ({ ...l }))) || (live && isOff !== isOpen)) { if (bad++ < 3) console.log('BAD', i, done, JSON.stringify({ has, want, isOff, isOpen }).slice(0, 900)); }
  }
  const { n } = raw.prepare(`SELECT count(*) AS n FROM taken_off WHERE entry NOT IN (${ids.map(() => '?').join()})`).get(...ids); if (n) { if (bad++ < 3) console.log('BAD', i, 'left behind', n); }
}
console.log('bad', bad, JSON.stringify(did)); store.close();
