// "A copy of the whole thing for everybody": what it costs to copy, to find what changed, and to put it all in at once.
// node bench-copy.mjs <sallimmang checkout> <empty dir> [entries] [changed in the copy]
// Finding changes: `seq` goes up on every save, so changed = seq above what it was when the copy was made. No extra table.
// Raw SQL for the edits and the putting in, NOT through the validator. Deletes and type changes aren't tried.
import { resolve, join } from 'node:path';
import { statSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const [checkout, dir, n = '100000', m = '5000'] = process.argv.slice(2);
const N = Number(n), M = Number(m);
const src = (f) => import(resolve(checkout, 'src', f));
const { openStore } = await src('store.ts');
const { createType } = await src('types.ts');
const ms = (t) => `${(performance.now() - t).toFixed(1)} ms`;
const file = join(resolve(dir), 'main.sqlite'), copy = join(resolve(dir), 'copy.sqlite');

const store = openStore(file);
if (!createType(store, { label: 'Product', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Price', kind: 'number', required: false }, { label: 'Notes', kind: 'text', required: false }] }).ok) throw new Error('type');
store.close();
const db = new DatabaseSync(file);
db.exec('PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON');
const ins = db.prepare('INSERT INTO entry (id,type,version,seq,created_seq,data,created,updated) VALUES (?,?,1,?,?,?,?,?)');
const now = new Date().toISOString(), pad = 'x'.repeat(950);
db.exec('BEGIN');
for (let i = 1; i <= N; i++) ins.run(`e${i}`, 'product', i, i, JSON.stringify({ name: `P ${i}`, price: i, notes: pad }), now, now);
db.exec('COMMIT');
console.log('main', (statSync(file).size / 1e6).toFixed(0), 'MB,', N, 'entries');

let t = performance.now();
db.exec(`VACUUM INTO '${copy}'`);
console.log('copy made', ms(t));
const base = db.prepare('SELECT max(seq) s FROM entry').get().s;

const c = new DatabaseSync(copy);
function edit(d, ids, price) {
  let s = d.prepare('SELECT max(seq) s FROM entry').get().s;
  const u = d.prepare("UPDATE entry SET data=json_set(data,'$.price',?), version=version+1, seq=? WHERE id=?");
  d.exec('BEGIN'); for (const i of ids) u.run(price, ++s, `e${i}`); d.exec('COMMIT');
}
const range = (from, count) => Array.from({ length: count }, (_, k) => from + k);
edit(c, range(1, M), 111);              // the campaign, in the copy
edit(db, range(M - 19, 300), 222);      // everyday work in main meanwhile, 20 of them the same entries
c.close();

db.exec(`ATTACH '${copy}' AS c`);
t = performance.now();
const changed = db.prepare('SELECT count(*) n FROM c.entry WHERE seq > ?').get(base).n;
const both = db.prepare('SELECT m.id FROM c.entry x JOIN main.entry m ON m.id = x.id WHERE x.seq > ? AND m.seq > ?').all(base, base);
console.log('what changed', ms(t), { changed, both: both.length });

t = performance.now();
let s = db.prepare('SELECT max(seq) s FROM entry').get().s;
const rows = db.prepare('SELECT x.id, x.data FROM c.entry x JOIN main.entry m ON m.id=x.id WHERE x.seq > ? AND m.seq <= ? ORDER BY x.seq').all(base, base);
const old = db.prepare('CREATE TEMP TABLE undo AS SELECT id, data, version FROM main.entry WHERE 0'); old.run();
const keep = db.prepare('INSERT INTO undo SELECT id, data, version FROM main.entry WHERE id=?');
const put = db.prepare('UPDATE main.entry SET data=?, version=version+1, seq=? WHERE id=?');
db.exec('BEGIN IMMEDIATE'); for (const r of rows) { keep.run(r.id); put.run(r.data, ++s, r.id); } db.exec('COMMIT');
console.log('all put in, one go', ms(t), rows.length);
const p = (v) => db.prepare("SELECT count(*) n FROM main.entry WHERE data->>'$.price' = ?").get(v).n;
console.log('campaign prices live', p(111), ', everyday work untouched', p(222));

t = performance.now();
db.exec('BEGIN IMMEDIATE');
for (const r of db.prepare('SELECT id, data FROM undo').all()) put.run(r.data, ++s, r.id);
db.exec('COMMIT');
console.log('all taken back', ms(t), 'campaign prices live', p(111), ', everyday work still there', p(222));
