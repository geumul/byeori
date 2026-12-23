// What a pile of deleted entries costs: node bench-deleted.mjs <checkout> <empty dir> [n] [bytes each]. List page, one entry, a save, the file, raw bytes after "for good".
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { statSync, readFileSync, chmodSync } from 'node:fs';
const [checkout, dir, n = '100000', size = '1000'] = process.argv.slice(2);
const { openStore } = await import(resolve(checkout, 'src/store.ts'));
const file = `${dir}/del-${n}-${size}.sqlite`;
const s = openStore(file);
s.createType({ key: 't', label: 'T', fields: [{ key: 'a', label: 'A', kind: 'text', required: false, hidden: false }] });
s.createType({ key: 'u', label: 'U', fields: [] });
const ms = (what, fn) => { const t = performance.now(); const r = fn(); console.log(what.padEnd(34), (performance.now() - t).toFixed(1), 'ms'); return r; };
const es = s.transaction(() => Array.from({ length: +n }, (_, i) => s.createEntry('t', { a: 'x'.repeat(+size) + i })));
console.log('file MB', (statSync(file).size / 1e6).toFixed(0));
ms('delete all, one transaction', () => s.transaction(() => { for (const e of es) s.deleteEntry('t', e.id, 1, 'admin'); }));
console.log('file MB', (statSync(file).size / 1e6).toFixed(0));
for (let i = 0; i < 2; i++) {
  ms('countDeleted', () => s.countDeleted('t'));
  ms('listDeleted first page', () => s.listDeleted('t', { limit: 20 }));
  ms('getDeleted', () => s.getDeleted('t', es[Math.floor(n / 2)].id));
  ms('getDeleted, not there', () => s.getDeleted('t', 'nope'));
  ms('countDeletedValues', () => s.countDeletedValues('t', 'a'));
  ms('a save in another type', () => s.createEntry('u', {}));
}
const db = new DatabaseSync(file, { readOnly: true });
for (const [name, sql] of [
  ['count', 'SELECT count(*) FROM past WHERE type = ? AND deleted = 1 AND gone >= ?'],
  ['one', 'SELECT * FROM past WHERE type = ? AND deleted = 1 AND gone >= ? AND entry = ?'],
  ['had', 'SELECT * FROM past WHERE entry = ? AND deleted = 1'],
  ['sweep', 'DELETE FROM past WHERE deleted = 1 AND gone < ?'],
]) console.log(name, db.prepare('EXPLAIN QUERY PLAN ' + sql).all(...['t', 'x', 'y'].slice(0, sql.split('?').length - 1)).map((r) => r.detail).join(' | '));
db.close();
s.close();
