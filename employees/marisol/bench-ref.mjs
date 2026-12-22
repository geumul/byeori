// What the reference table does and costs. node bench-ref.mjs <empty dir>
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
const dir = process.argv[2];
const ms = (label, fn) => { const s = performance.now(); const r = fn(); console.log(label, (performance.now() - s).toFixed(2) + 'ms'); return r; };
const attempt = (label, fn) => { try { fn(); console.log(label, 'ok'); } catch (e) { console.log(label, 'REFUSED', e.message); } };
const base = `CREATE TABLE entry (id TEXT PRIMARY KEY, type TEXT NOT NULL, seq INTEGER NOT NULL UNIQUE, data TEXT NOT NULL); CREATE INDEX entry_type_seq ON entry(type, seq);`;
const ref = (rule) => `CREATE TABLE ref (source TEXT NOT NULL REFERENCES entry(id) ON DELETE CASCADE, field TEXT NOT NULL, target TEXT NOT NULL REFERENCES entry(id) ON DELETE ${rule}, PRIMARY KEY (source, field)) WITHOUT ROWID; CREATE INDEX ref_target ON ref(target);`;

for (const rule of ['RESTRICT', 'NO ACTION']) {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON;' + base + ref(rule));
  const e = db.prepare('INSERT INTO entry VALUES (?,?,?,?)');
  ['a', 'b', 'c'].forEach((id, i) => e.run(id, 't', i, '{}'));
  const r = db.prepare('INSERT INTO ref VALUES (?,?,?)');
  r.run('a', 'f', 'a'); r.run('b', 'f', 'c');
  console.log('--', rule);
  attempt('delete an entry pointing at itself:', () => db.exec("DELETE FROM entry WHERE id='a'"));
  attempt('delete a target:', () => db.exec("DELETE FROM entry WHERE id='c'"));
  attempt('delete the source:', () => db.exec("DELETE FROM entry WHERE id='b'"));
  attempt('then the target:', () => db.exec("DELETE FROM entry WHERE id='c'"));
  attempt('point at nothing:', () => { e.run('d', 't', 9, '{}'); r.run('d', 'f', 'nope'); });
}

console.log('-- 100k entries of 1KB, all pointing at one of 50 targets');
const file = dir + '/ref.sqlite';
let db = new DatabaseSync(file);
db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=delete;' + base);
console.log('secure_delete', Object.values(db.prepare('PRAGMA secure_delete').get())[0]);
const targets = Array.from({ length: 50 }, () => randomUUID());
const ins = db.prepare('INSERT INTO entry VALUES (?,?,?,?)');
db.exec('BEGIN');
targets.forEach((id, i) => ins.run(id, 'person', i, '{"name":"x"}'));
for (let i = 0; i < 100000; i++) ins.run(randomUUID(), 'recipe', 100 + i, JSON.stringify({ title: 'r' + i, n: 1.0, big: 12345678.125, ko: '국 😀', body: 'x'.repeat(900), secret: 'SECRETVALUE' + i, cook: targets[i % 50] }));
db.exec('COMMIT');
ms('migration, new empty table:', () => db.exec('BEGIN IMMEDIATE;' + ref('NO ACTION') + 'PRAGMA user_version=2;COMMIT'));
ms('fill 100k refs:', () => db.exec("INSERT INTO ref SELECT id,'cook',data->>'$.cook' FROM entry WHERE type='recipe'"));
console.log('file MB', (statSync(file).size / 1e6).toFixed(0));
ms('who points here, first 50:', () => db.prepare('SELECT source,field FROM ref WHERE target=? LIMIT 50').all(targets[0]));
console.log(ms('how many point here:', () => db.prepare('SELECT count(*) n FROM ref WHERE target=?').get(targets[0])));
ms('refused delete:', () => { try { db.prepare('DELETE FROM entry WHERE id=?').run(targets[0]); } catch (e) { console.log(e.message); } });
const before = db.prepare("SELECT data FROM entry WHERE type='recipe' LIMIT 1").get().data;
ms('purge refs:', () => db.prepare("DELETE FROM ref WHERE field='cook' AND source IN (SELECT id FROM entry WHERE type='recipe')").run());
ms('purge values:', () => db.exec("UPDATE entry SET data=json_remove(data,'$.secret') WHERE type='recipe' AND data->'$.secret' IS NOT NULL"));
const after = db.prepare("SELECT data FROM entry WHERE type='recipe' LIMIT 1").get().data;
const { secret, ...rest } = JSON.parse(before);
console.log('rest untouched, byte for byte:', JSON.stringify(rest) === after);
const left = () => readFileSync(file).toString('latin1').split('SECRETVALUE').length - 1;
console.log('purged values still readable in the file:', left());
ms('vacuum:', () => db.exec('VACUUM')); console.log('after vacuum:', left());
db.close();
