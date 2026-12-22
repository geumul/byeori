// Is something deleted or purged still readable in the database file? Uses the real store.
// node probe-deleted-bytes.mjs <checkout> <empty dir>
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
const [checkout, dir] = process.argv.slice(2);
const { openStore } = await import(resolve(checkout, 'src/store.ts'));
const count = (f, w) => readFileSync(f).toString('latin1').split(w).length - 1;
for (const [n, size] of [[1, 20], [20, 200], [2000, 900], [20, 20000]]) {
  const file = `${dir}/d-${n}-${size}.sqlite`;
  const s = openStore(file);
  s.createType({ key: 't', label: 'T', fields: [] });
  const es = Array.from({ length: n }, (_, i) => s.createEntry('t', { title: 'KEEPME' + i, body: 'x'.repeat(size), secret: 'SECRETVALUE' + i }));
  const before = count(file, 'SECRETVALUE');
  for (const e of es.slice(0, n / 2 || 1)) s.deleteEntry('t', e.id, 1);
  const deleted = count(file, 'SECRETVALUE');
  s.close();
  const db = new DatabaseSync(file);
  db.exec("UPDATE entry SET data=json_remove(data,'$.secret')");
  const purged = count(file, 'SECRETVALUE');
  db.exec('PRAGMA secure_delete=ON'); db.exec('VACUUM');
  console.log({ n, size, before, afterDeletingHalf: deleted, afterPurgingRest: purged, vacuumed: count(file, 'SECRETVALUE') });
  db.close();
  // the same with secure_delete on from the start
  const f2 = file + '.sec'; const d2 = new DatabaseSync(f2);
  d2.exec('PRAGMA secure_delete=ON; CREATE TABLE e(id INTEGER PRIMARY KEY, data TEXT); BEGIN');
  const ins = d2.prepare('INSERT INTO e(data) VALUES (?)');
  for (let i = 0; i < n; i++) ins.run(JSON.stringify({ body: 'x'.repeat(size), secret: 'SECRETVALUE' + i }));
  d2.exec('COMMIT'); const t = performance.now();
  d2.exec(`DELETE FROM e WHERE id <= ${n / 2 || 1}`); const a = count(f2, 'SECRETVALUE');
  d2.exec("UPDATE e SET data=json_remove(data,'$.secret')");
  console.log('   secure_delete on: after delete', a, 'after purge', count(f2, 'SECRETVALUE'), (performance.now() - t).toFixed(1) + 'ms');
  d2.close();
}
