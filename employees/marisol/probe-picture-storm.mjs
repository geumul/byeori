// node probe-picture-storm.mjs <checkout> <empty dir> [seeds]: pictures against plain JavaScript, a jumping clock, raw file.
import { resolve, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const [, , co, dir, seeds = '20'] = process.argv;
const { openStore } = await import(resolve(co, 'src/store.ts'));
const RealDate = Date; let offset = 0;
globalThis.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(RealDate.now() + offset); } static now() { return RealDate.now() + offset; } };
const DAY = 864e5; let bad = 0, steps = 0; const did = {};
for (let seed = 1; seed <= +seeds; seed++) {
  let x = seed * 7919; const rnd = (n) => ((x = (x * 1103515245 + 12345) & 0x7fffffff) >> 8) % n;
  offset = 0;
  const path = join(dir, `s${seed}.sqlite`); let store = openStore(path);
  const f = (key, hidden = false) => ({ key, label: key, kind: 'text', required: false, hidden });
  let hidden = false;
  store.createType({ key: 'r', label: 'R', fields: [f('name'), f('photo'), f('photo_2')] });
  const pics = new Map(); // id -> {field, picked, owner, saved}
  const peek = () => { const db = new DatabaseSync(path); try { return { e: db.prepare('select id,data from entry').all(), p: db.prepare('select entry,data from past').all(), pic: db.prepare('select id,entry from picture').all() }; } finally { db.close(); } };
  const gone = new Set();
  const ids = [];
  const val = (field, id) => { const mine = [...pics].filter(([k, v]) => v.field === field && !gone.has(k) && (v.owner === null || v.owner === id)).map(([k]) => k); return mine.length && rnd(4) ? { id: mine[rnd(mine.length)], description: '' } : null; };
  for (let i = 0; i < 250; i++) {
    steps++; const op = rnd(13); let name = '';
    const id = ids[rnd(ids.length || 1)]; const cur = id && store.getEntry('r', id); const del = id && store.getDeleted('r', id);
    try {
      if (op < 3) { name = 'hold'; const field = rnd(2) ? 'photo' : 'photo_2'; const k = store.holdPicture('r', field, { mime: 'image/jpeg', width: 1, height: 1, bytes: Buffer.from(`<<pic${seed}-${i}>>`.repeat(300)) }); pics.set(k, { field, picked: Date.now(), owner: null, mark: `<<pic${seed}-${i}>>` }); }
      else if (op < 5) { name = 'create'; store.transaction(() => { const e = store.createEntry('r', { name: `${i}`, photo: val('photo', null), photo_2: val('photo_2', null) }); ids.push(e.id); }); }
      else if (op < 8 && cur) { name = 'save'; store.updateEntry('r', id, cur.version, { ...cur.data, name: `${i}`, photo: rnd(2) ? cur.data.photo : val('photo', id) }); }
      else if (op === 8 && cur) { name = 'delete'; store.deleteEntry('r', id, cur.version); }
      else if (op === 9 && del) { name = 'restore'; store.restoreEntry('r', id, del.entry.version, del.entry.data); }
      else if (op === 10 && cur) { const s = store.listSaves('r', id); if (s.length && rnd(3)) { name = 'putback'; store.updateEntry('r', id, cur.version, s[rnd(s.length)].data); } else { name = 'removeSaves'; store.removeSaves('r', id); } }
      else if (op === 11) { name = 'clock'; offset += [3600e3, 0.6 * DAY, 9 * DAY][rnd(3)]; store.sweep(); }
      else if (op === 12) { const r = rnd(5); if (r === 0) { name = 'purge'; store.removeValues('r', 'photo'); } else if (r === 1) { name = 'hide'; hidden = !hidden; store.updateType('r', { label: 'R', fields: [f('name'), f('photo', hidden), f('photo_2')] }); } else if (r === 2) { name = 'restart'; store.close(); store = openStore(path); } else if (r === 3 && del) { name = 'removeDeleted'; store.removeDeleted('r', id); } else { name = 'rollback'; try { store.transaction(() => { if (cur) store.updateEntry('r', id, cur.version, { name: 'x' }); store.createEntry('r', { name: 'gone' }); throw new Error('no'); }); } catch {} } }
    } catch (e) { bad++; console.log('threw', seed, i, name, e.message); }
    did[name] = (did[name] ?? 0) + 1;
    // model: who holds what, from the rows themselves
    const now = peek(); const holds = new Map();
    for (const r of [...now.e.map((r) => ({ entry: r.id, data: r.data })), ...now.p]) { const d = JSON.parse(r.data); for (const k of ['photo', 'photo_2']) if (d[k]) (holds.get(d[k].id) ?? holds.set(d[k].id, new Set()).get(d[k].id)).add(r.entry); }
    const rows = new Map(now.pic.map((r) => [r.id, r.entry]));
    for (const [k, p] of pics) {
      if (gone.has(k)) { if (rows.has(k)) { bad++; console.log('back from the dead', seed, i, name); } continue; }
      if (p.owner === null) { const h = holds.get(k); if (h) p.owner = [...h][0]; }
      const live = p.owner === null ? Date.now() - p.picked < DAY : holds.get(k)?.has(p.owner) === true;
      // a held one goes at the next write, so only complain if a write happened (clock/hold/create/save)
      if (live && !rows.has(k)) { bad++; console.log('LOST', seed, i, name, p); }
      if (!live && rows.has(k) && p.owner !== null) { bad++; console.log('KEPT', seed, i, name, p); }
      if (!rows.has(k)) gone.add(k);
      const cur2 = p.owner && now.e.find((r) => r.id === p.owner); const want = !!cur2 && JSON.parse(cur2.data)[p.field]?.id === k && !(hidden && p.field === 'photo');
      if (!!store.publicPicture(k) !== want) { bad++; console.log('address', seed, i, name, want); }
    }
  }
  store.close(); const raw = readFileSync(path).toString('latin1');
  for (const k of gone) if (raw.includes(pics.get(k).mark)) { bad++; console.log('still in the file', seed); }
}
console.log({ steps, bad, did });
