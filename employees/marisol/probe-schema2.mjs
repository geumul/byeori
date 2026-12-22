// node probe-schema2.mjs <new checkout> <old checkout> <empty dir>: any migration, the new schema number comes from the checkout. NEW= names what it adds.
import { copyFileSync, existsSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { resolve, join } from 'node:path';
const [neu, old, dir] = process.argv.slice(2);
const N = await import(resolve(neu, 'src/store.ts')), O = await import(resolve(old, 'src/store.ts'));
const V = N.SCHEMA_VERSION, NEW = (process.env.NEW ?? 'token_type').split(',').map((n) => `'${n}'`).join();
const f = (key, kind, target) => ({ key, label: key, kind, required: false, hidden: false, ...(target ? { target } : {}) });
// 1. real old file with 20k entries, incl. deletes
const base = join(dir, 'old.db');
let s = O.openStore(base);
s.createType({ key: 'recipe', label: 'R', fields: [f('title', 'text')] });
s.transaction(() => { for (let i = 0; i < 20000; i++) s.createEntry('recipe', { title: 'x'.repeat(300) + i }); });
for (let i = 0; i < 3; i++) s.createToken({ name: `t${i}`, hash: `h${i}`, access: i ? 'read' : 'read+write', types: 'every' });
s.close();
const q = (p, sql) => { const d = new DatabaseSync(p); try { return d.prepare(sql).all(); } finally { d.close(); } };
const sum = (p) => JSON.stringify(q(p, 'select count(*) n, sum(length(data)) l, sum(version) v, max(seq) m from entry'));
const before = sum(base);
const up = join(dir, 'up.db'); copyFileSync(base, up);
let t = performance.now(); s = N.openStore(up); console.log('migrate ms', (performance.now() - t).toFixed(1)); s.close();
console.log('same rows', sum(up) === before, q(up, 'pragma user_version')[0], q(up, 'pragma integrity_check')[0], 'fk', q(up, 'pragma foreign_key_check').length);
try { O.openStore(up); console.log('OLD OPENED IT'); } catch (e) { console.log('old says:', e.message); }
s = N.openStore(up); console.log('old tokens', JSON.stringify(s.listTokens().map((t) => [t.name, t.access, t.types]))); s.close();
// 2. wal file
const wal = join(dir, 'wal.db'); copyFileSync(base, wal); q(wal, 'pragma journal_mode=wal');
s = N.openStore(wal); s.close(); console.log('wal', q(wal, 'pragma journal_mode')[0], q(wal, 'pragma user_version')[0]);
// 3. kill at random moments around start
let halves = {}, bad = 0;
for (let i = 0; i < 40; i++) {
  const k = join(dir, `k${i}.db`); copyFileSync(base, k);
  const c = spawn('node', ['-e', `import(${JSON.stringify(resolve(neu, 'src/store.ts'))}).then(m=>{process.stdout.write('go');m.openStore(${JSON.stringify(k)})})`], { stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((r) => c.stdout.once('data', r));
  await new Promise((r) => setTimeout(r, i * 0.25)); const gone = c.exitCode !== null || c.signalCode !== null ? null : new Promise((r) => c.once('exit', r)); c.kill('SIGKILL'); await gone;
  const j = existsSync(k + '-journal') && statSync(k + '-journal').size > 0;
  const v = q(k, 'pragma user_version')[0].user_version, has = q(k, `select count(*) n from sqlite_schema where name in (${NEW})`)[0].n;
  halves[`v${v} new${has}${j ? ' journal' : ''}`] = (halves[`v${v} new${has}${j ? ' journal' : ''}`] ?? 0) + 1;
  N.openStore(k).close(); if (sum(k) !== before || q(k, 'pragma user_version')[0].user_version !== V) bad++;
}
console.log('killed', halves, 'bad after restart', bad);
// 4. somebody reading / writing during start
const busy = join(dir, 'busy.db'); copyFileSync(base, busy);
const h = new DatabaseSync(busy); h.exec('begin immediate');
try { N.openStore(busy); } catch (e) { console.log('held:', e.message); } h.exec('rollback'); h.close();
console.log('after held', q(busy, 'pragma user_version')[0]);
// 5. random mix with hiding, bringing back, merged saves, many seeds, reopen in between
let wrong = 0, tot = 0;
for (let seed0 = 1; seed0 <= 30; seed0++) {
  let seed = seed0 * 7919; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const p = join(dir, `m${seed0}.db`); s = N.openStore(p);
  s.createType({ key: 'a', label: 'a', fields: [f('n', 'text'), f('self', 'reference', 'a'), f('to_b', 'reference', 'b')] });
  s.createType({ key: 'b', label: 'b', fields: [f('n', 'text'), f('to_a', 'reference', 'a'), f('constructor', 'reference', 'a')] });
  const tgt = { self: 'a', to_b: 'b', to_a: 'a', constructor: 'a' };
  for (let i = 0; i < 400; i++) {
    const ty = 'ab'[rnd(2)], rec = s.getType(ty), all = [...s.allEntries(ty)], e = all.length ? all[rnd(all.length)] : null, r = rnd(20);
    const data = {}; for (const fd of rec.fields) if (!fd.hidden && fd.kind === 'reference') { const o = [...s.allEntries(tgt[fd.key])]; const w = rnd(4); if (w === 0) data[fd.key] = null; else if (w < 3 && o.length) data[fd.key] = o[rnd(o.length)].id; }
    try {
      if (r < 7 || !e) s.createEntry(ty, data);
      else if (r < 12) { const keep = {}; for (const fd of rec.fields) if (fd.hidden && Object.hasOwn(e.data, fd.key)) keep[fd.key] = e.data[fd.key]; s.updateEntry(ty, e.id, e.version, { ...keep, ...data }); }
      else if (r < 17) s.deleteEntry(ty, e.id, e.version);
      else if (r < 19) { const k = 1 + rnd(2); s.updateType(ty, { label: ty, fields: rec.fields.map((x, j) => j === k ? { ...x, hidden: !x.hidden } : x) }); }
      else { const h = rec.fields.filter((x) => x.hidden); if (h.length) s.removeValues(ty, h[0].key); }
    } catch (x) { if (!/FOREIGN KEY/.test(x.message)) throw x; }
    if (i % 100 === 99) { s.close(); s = N.openStore(p); }
  }
  const want = []; for (const ty of 'ab') for (const e of s.allEntries(ty)) for (const fd of s.getType(ty).fields) if (fd.kind === 'reference' && Object.hasOwn(e.data, fd.key) && e.data[fd.key] !== null) want.push(`${e.id} ${fd.key} ${e.data[fd.key]}`);
  s.close(); const got = q(p, 'select * from ref').map((x) => `${x.source} ${x.field} ${x.target}`);
  tot += want.length; if (JSON.stringify(want.sort()) !== JSON.stringify(got.sort()) || q(p, 'pragma foreign_key_check').length) wrong++;
}
console.log('mix: seeds wrong', wrong, 'of 30, refs', tot);
