// Fields that hold several (sallimmang#168): filter one out of a list, and `ref` made again so a field can point at more
// than one entry. node bench-lists.mjs <empty dir> [entries]
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { statSync } from 'node:fs';
const [dir, n = '100000'] = process.argv.slice(2);
const count = Number(n);
const ms = (f, k = 9) => { const t = []; for (let i = 0; i < k; i++) { const a = performance.now(); f(); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[k >> 1].toFixed(1); };
const file = join(dir, 'lists.sqlite');
const db = new DatabaseSync(file);
db.exec(`PRAGMA journal_mode=delete; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON;
CREATE TABLE entry (id TEXT PRIMARY KEY, type TEXT NOT NULL, created_seq INTEGER NOT NULL UNIQUE, data TEXT NOT NULL);
CREATE INDEX b ON entry (type, created_seq);
CREATE TABLE ref (source TEXT NOT NULL REFERENCES entry(id) ON DELETE CASCADE, field TEXT NOT NULL, target TEXT NOT NULL REFERENCES entry(id) ON DELETE NO ACTION, PRIMARY KEY (source, field)) WITHOUT ROWID;
CREATE INDEX ref_target ON ref (target); BEGIN`);
const put = db.prepare('INSERT INTO entry VALUES (?,?,?,?)');
const point = db.prepare('INSERT INTO ref VALUES (?,?,?)');
const people = Array.from({ length: 300 }, () => randomUUID());
people.forEach((id, i) => put.run(id, 'person', i, JSON.stringify({ name: `P${i}` })));
const any = (list, k) => { const s = new Set(); while (s.size < k) s.add(list[Math.floor(Math.random() * list.length)]); return [...s]; };
const tags = Array.from({ length: 40 }, (_, i) => `tag_${i}`);
const lists = [];
for (let i = 0; i < count; i++) {
  const id = randomUUID();
  const authors = any(people, 1 + (i % 3));
  put.run(id, 'article', 1000 + i, JSON.stringify({ title: `A ${i}`, body: 'lorem ip '.repeat(100), course: tags[i % 40], tags: any(tags, i % 5), authors, rare: i === 0 ? ['one'] : [] }));
  for (const f of ['a', 'b', 'c']) point.run(id, f, authors[0]);
  lists.push([id, authors]);
}
db.exec('COMMIT');
console.log(`${count} entries of 1 KB, ${3 * count} references, ${(statSync(file).size / 1e6).toFixed(0)} MB`);
const page = (where) => db.prepare(`SELECT * FROM entry WHERE type = 'article' AND ${where} ORDER BY created_seq DESC LIMIT 51`);
const has = (key, v) => `EXISTS (SELECT 1 FROM json_each(data, '$."${key}"') WHERE value = '${v}')`;
const show = (label, q) => console.log(`${label}: ${ms(() => q.all())} ms, ${q.all().length} found`);
show('one choice, as now, common', page(`data -> '$."course"' = '"tag_3"'`));
show('one choice, as now, not there', page(`data -> '$."course"' = '"none"'`));
show('in a list, common', page(has('tags', 'tag_3')));
show('in a list, only the oldest has it', page(has('rare', 'one')));
show('in a list, not there', page(has('tags', 'none')));
const again = performance.now();
db.exec(`BEGIN IMMEDIATE;
CREATE TABLE ref2 (source TEXT NOT NULL REFERENCES entry(id) ON DELETE CASCADE, field TEXT NOT NULL, target TEXT NOT NULL REFERENCES entry(id) ON DELETE NO ACTION, PRIMARY KEY (source, field, target)) WITHOUT ROWID;
INSERT INTO ref2 SELECT source, field, target FROM ref; DROP TABLE ref; ALTER TABLE ref2 RENAME TO ref; CREATE INDEX ref_target ON ref (target); COMMIT`);
console.log(`ref made again: ${(performance.now() - again).toFixed(0)} ms`);
db.exec('BEGIN');
const list = db.prepare('INSERT INTO ref VALUES (?,?,?)');
for (const [id, authors] of lists) for (const a of authors) list.run(id, 'authors', a);
db.exec('COMMIT');
const by = page(`id IN (SELECT source FROM ref WHERE target = '${people[7]}' AND field = 'authors')`);
show('by an author, through ref', by);
show('by an author, through the list', page(has('authors', people[7])));
try { db.prepare('DELETE FROM entry WHERE id = ?').run(people[7]); console.log('BAD: deleted'); } catch (e) { console.log('delete an author who is in a list:', e.message); }
