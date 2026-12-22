// node bench-names.mjs <checkout>: what a booking with a date is called today, and what naming 3,000 of them by two references costs (#89).
import { mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const co = resolve(process.argv[2]);
const { openStore } = await import(join(co, 'src/store.ts'));
const { createType } = await import(join(co, 'src/types.ts'));
const { entryName } = await import(join(co, 'src/entry-name.ts'));
const f = join(mkdtempSync(join(process.env.TMPDIR, 'bn-')), 'a.db'); const st = openStore(f);
const must = (r) => { if (r && r.ok === false) throw new Error(JSON.stringify(r)); return r; };
must(createType(st, { key: 'person', label: 'Person', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Bio', kind: 'long_text', required: false }] }));
must(createType(st, { key: 'room', label: 'Room', fields: [{ label: 'Name', kind: 'text', required: true }] }));
must(createType(st, { key: 'booking', label: 'Booking', fields: [{ label: 'Guest', kind: 'reference', required: true, target: 'person' }, { label: 'Room', kind: 'reference', required: true, target: 'room' }, { label: 'From', kind: 'date', required: false }, { label: 'Nights', kind: 'number', required: false }] }));
const people = [], rooms = [];
st.transaction(() => {
  for (let i = 0; i < 3000; i++) people.push(st.createEntry('person', { name: `Person ${i}`, bio: 'x'.repeat(200) }).id);
  for (let i = 0; i < 40; i++) rooms.push(st.createEntry('room', { name: `Room ${i}` }).id);
  for (let i = 0; i < 3000; i++) st.createEntry('booking', { guest: people[(i * 7919) % 3000], room: rooms[i % 40], from: '2026-12-22', nights: 2 });
});
const type = st.getType('booking'); const all = [...st.allEntries('booking')];
console.log('today:', entryName(type, all[0]), '|', entryName(type, all[1]), '| no date:', entryName(type, { ...all[0], data: { ...all[0].data, from: null } }), '| neither:', entryName(type, { ...all[0], data: { guest: people[0], room: rooms[0] } }));
const pt = st.getType('person'), rt = st.getType('room');
const time = (name, fn) => { const t = []; let r; for (let i = 0; i < 11; i++) { const a = performance.now(); r = fn(); t.push(performance.now() - a); } t.sort((a, b) => a - b); console.log(`${name}: median ${t[5].toFixed(1)} ms, worst ${t[10].toFixed(1)} ms, e.g. ${r[1]}`); };
time('names today', () => all.map((e) => entryName(type, e)));
time('one by one, getEntry', () => all.map((e) => `${entryName(pt, st.getEntry('person', e.data.guest))} – ${entryName(rt, st.getEntry('room', e.data.room))}`));
st.close();
const db = new DatabaseSync(f);
time('all targets at once', () => {
  const names = new Map();
  for (const row of db.prepare("SELECT DISTINCT t.* FROM entry s JOIN ref r ON r.source = s.id JOIN entry t ON t.id = r.target WHERE s.type = ?").iterate('booking')) names.set(row.id, entryName(row.type === 'person' ? pt : rt, { ...row, data: JSON.parse(row.data) }));
  return all.map((e) => `${names.get(e.data.guest)} – ${names.get(e.data.room)}`);
});
time('20 on a list, one by one', () => all.slice(0, 20).map((e) => `${entryName(pt, st2(e.data.guest))} – ${entryName(rt, st2(e.data.room))}`));
function st2(id) { const row = db.prepare('SELECT * FROM entry WHERE id = ?').get(id); return { ...row, data: JSON.parse(row.data) }; }
