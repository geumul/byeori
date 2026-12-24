// node bench-unpublish.mjs <checkout> [entries]: what a list costs if entries taken off (#295) are marked in a table of their own, against a column behind `data`. Median of 15, warm. Needs nothing.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { DatabaseSync } from 'node:sqlite';
const co = resolve(process.argv[2]), N = Number(process.argv[3] ?? 60000); const m = (f) => import(`${co}/src/${f}`);
const { openStore } = await m('store.ts'), T = await m('types.ts');
const file = join(mkdtempSync(join(process.env.TMPDIR, 'un-')), 'a.db'); const s = openStore(file);
const made = T.createType(s, { label: 'Story', publishing: true, fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Day', kind: 'date', required: false }, { label: 'Body', kind: 'long_text', required: false }] }); if (!made.ok) throw new Error(JSON.stringify(made));
const body = 'word '.repeat(1600); s.transaction(() => { for (let i = 0; i < N; i++) s.createEntry('story', { title: `Story ${i}`, day: `2026-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`, body }); }); s.close();
const db = new DatabaseSync(file); const med = (f) => { const t = []; for (let i = 0; i < 15; i++) { const a = performance.now(); f(); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[7].toFixed(2); };
db.exec('CREATE TABLE unpublished (n INTEGER PRIMARY KEY, entry TEXT NOT NULL UNIQUE REFERENCES entry(id) ON DELETE CASCADE)');
const plain = 'SELECT e.* FROM entry AS e WHERE e.type = ? ORDER BY e.created_seq DESC LIMIT 201', own = plain.replace('ORDER', 'AND NOT EXISTS (SELECT 1 FROM unpublished AS u WHERE u.entry = e.id) ORDER');
const by = (x) => `SELECT e.* FROM field_item AS f JOIN entry AS e ON e.created_seq = f.created_seq WHERE f.type = ? AND f.field = 'day' ${x} ORDER BY f.item DESC, f.created_seq DESC LIMIT 201`;
const not = 'AND NOT EXISTS (SELECT 1 FROM unpublished AS u WHERE u.entry = e.id)';
const all = (q) => { const st = db.prepare(q); return med(() => st.all('story')); };
console.log(`${N} entries of 8 KB. newest 200: ${all(plain)} ms as it is, ${all(own)} with the table, 0 marked; by day: ${all(by(''))} and ${all(by(not))}`);
db.exec("INSERT INTO unpublished (entry) SELECT id FROM entry ORDER BY created_seq DESC LIMIT 1000"); console.log(`the newest 1,000 all marked: newest 200 ${all(own)}, by day ${all(by(not))}`);
console.log(db.prepare('EXPLAIN QUERY PLAN ' + own).all('story').map((r) => r.detail).join(' | '));
db.exec('PRAGMA foreign_keys = ON'); const one = db.prepare('SELECT entry FROM unpublished LIMIT 1').get().entry; db.prepare('DELETE FROM entry WHERE id = ?').run(one); console.log('deleted entry takes its mark along:', !db.prepare('SELECT 1 FROM unpublished WHERE entry = ?').get(one));
