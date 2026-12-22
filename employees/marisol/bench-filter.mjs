// Filter and sort on a field with no index and with one, sallimmang's own table. node bench-filter.mjs <empty dir>
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { statSync } from 'node:fs';
const dir = process.argv[2];
const ms = (f, n = 15) => { const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); f(); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[n >> 1].toFixed(2); };
for (const [count, size] of [[1000, 1000], [10000, 1000], [10000, 5000], [100000, 1000]]) {
  const file = join(dir, `f-${count}-${size}.sqlite`);
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=delete; CREATE TABLE entry (id TEXT PRIMARY KEY, type TEXT NOT NULL, version INTEGER, created TEXT, updated TEXT, seq INTEGER, created_seq INTEGER, data TEXT NOT NULL);
  CREATE INDEX a ON entry (type, seq); CREATE INDEX b ON entry (type, created_seq); BEGIN`);
  const put = db.prepare('INSERT INTO entry VALUES (?,?,1,?,?,?,?,?)');
  for (let i = 0; i < count; i++) put.run(randomUUID(), 'recipe', 'x', 'x', i, i, JSON.stringify({ title: `Dish ${i}`, body: 'lorem ip '.repeat(size / 9), course: ['soup', 'main', 'side'][i % 3], slug: `dish-${i}`, day: new Date(1.6e12 + ((i * 7919) % count) * 36e5).toISOString().slice(0, 10) }));
  db.exec('COMMIT');
  const q = {
    'course=soup, first 50': db.prepare(`SELECT * FROM entry WHERE type='recipe' AND data->>'$."course"' = 'soup' ORDER BY created_seq DESC LIMIT 50`),
    'slug=one, oldest': db.prepare(`SELECT * FROM entry WHERE type='recipe' AND data->>'$."slug"' = 'dish-0' ORDER BY created_seq DESC LIMIT 50`),
    'day from, by day': db.prepare(`SELECT * FROM entry WHERE type='recipe' AND data->>'$."day"' >= '2020-09-20' ORDER BY data->>'$."day"', created_seq LIMIT 50`),
  };
  const before = Object.entries(q).map(([k, s]) => [k, ms(() => s.all())]);
  const size0 = statSync(file).size;
  const t = performance.now();
  for (const f of ['course', 'slug', 'day']) db.exec(`CREATE INDEX i_${f} ON entry (type, data->>'$."${f}"', created_seq)`);
  const made = (performance.now() - t).toFixed(0);
  console.log(`\n${count} x ${size} B; three indexes made in ${made} ms, file ${(size0 / 1e6).toFixed(0)} -> ${(statSync(file).size / 1e6).toFixed(0)} MB`);
  for (const [k, was] of before) console.log(`  ${k}: ${was} ms, indexed ${ms(() => q[k].all())} ms`);
  db.close();
}
