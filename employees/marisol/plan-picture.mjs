// node plan-picture.mjs <checkout> <empty dir>: query plans of the picture statements, and ms by how many are held.
import { resolve, join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
const [, , co, dir] = process.argv;
const real = DatabaseSync.prototype.prepare; const seen = new Set();
const { openStore } = await import(resolve(co, 'src/store.ts'));
let show = false;
const plan = (db, sql) => { for (const one of sql.split(';').filter((q) => /picture/.test(q))) { if (seen.has(one)) continue; seen.add(one); console.log('\n' + one.slice(0, 170)); for (const r of real.call(db, 'EXPLAIN QUERY PLAN ' + one).all(...Array((one.match(/\?/g) ?? []).length).fill('x'))) console.log('   ', r.detail); } };
DatabaseSync.prototype.prepare = function (q) { if (show) plan(this, q); return real.call(this, q); };
const ex = DatabaseSync.prototype.exec; DatabaseSync.prototype.exec = function (q) { if (show && /^(UPDATE|DELETE|WITH)/.test(q)) plan(this, q); return ex.call(this, q); };
const s = openStore(join(dir, 'p.sqlite')); const f = (key) => ({ key, label: key, kind: 'text', required: false, hidden: false });
s.createType({ key: 'r', label: 'R', fields: [f('name'), f('photo')] });
const e = s.createEntry('r', { name: 'a' }); show = true; s.updateEntry('r', e.id, 1, { name: 'b' }); s.publicPicture('x'); show = false;
let v = 2, held = 0; const time = (fn) => { const t = performance.now(); fn(); return (performance.now() - t).toFixed(1); };
for (const n of [0, 10, 50, 100, 200, 400]) { let last; while (held < n) { last = time(() => s.holdPicture('r', 'photo', { mime: 'image/jpeg', width: 1, height: 1, bytes: randomBytes(260_000) })); held++; }
  console.log(n, 'held: a hold', last, 'ms, a save', time(() => { if (!s.updateEntry('r', e.id, v++, { name: 'c' + n }).ok) throw 1; }), 'ms, a sweep', time(() => s.sweep()), 'ms'); }
