// node bench-long-to-formatted.mjs <checkout> [entries]: a long text field with real-looking text turned into markup in place (#170): read all, write back only what has a letter in it that would be markup. Bare SQLite, one transaction, journal delete, secure_delete on.
import { DatabaseSync } from 'node:sqlite'; import { mkdtempSync, statSync } from 'node:fs'; import { join, resolve } from 'node:path';
const { openStore } = await import(join(resolve(process.argv[2]), 'src/store.ts')); const n = Number(process.argv[3] ?? 60000);
const f = (key, kind) => ({ key, label: key, kind, required: false, hidden: false });
const words = 'harbour tide council ferry school market storm lantern orchard bridge'.split(' '); let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const para = () => Array.from({ length: 70 }, () => words[Math.floor(rnd() * 10)]).join(' ') + '.';
const esc = (t) => t.replace(/[\\*[\]]/g, '\\$&').replace(/^(#|>|-|\d+\.)(?= )/gm, '\\$1');
for (const share of [0.05, 1]) {
  const file = join(mkdtempSync(join(process.env.TMPDIR, 'lf-')), 'd.sqlite'), store = openStore(file);
  store.createType({ key: 'article', label: 'Article', fields: [f('headline', 'text'), f('body', 'long_text')] });
  const ids = []; store.transaction(() => { for (let i = 0; i < n; i++) ids.push(store.createEntry('article', { headline: `Story ${i}`, body: [para(), para(), rnd() < share ? '* ' + para() : para(), para(), para()].join('\n\n') }).id); });
  store.transaction(() => { for (let i = 0; i < n; i++) store.updateEntry('article', ids[i], 1, { headline: `Story ${i}!`, body: JSON.parse(JSON.stringify(store.getEntry('article', ids[i]).data.body)) }); });
  store.close(); const db = new DatabaseSync(file); db.exec('PRAGMA secure_delete=ON');
  for (const [table, id] of [['entry', process.argv[4] ?? 'rowid'], ['past', 'rowid']]) {
    const t = performance.now(); let wrote = 0; db.exec('BEGIN IMMEDIATE');
    const put = db.prepare(`UPDATE ${table} SET data = ? WHERE ${id} = ?`); let last = '';
    const get = db.prepare(`SELECT ${id} AS k, data FROM ${table} WHERE type = 'article' AND ${id} > ? ORDER BY ${id} LIMIT 500`);
    for (;;) { const rows = get.all(last === '' ? (id === 'id' ? '' : 0) : last); if (!rows.length) break; last = rows.at(-1).k;
      for (const { k, data } of rows) { const d = JSON.parse(data), e = esc(d.body); if (e !== d.body) { d.body = e; put.run(JSON.stringify(d), k); wrote++; } } }
    const mid = performance.now(); db.exec('COMMIT'); console.log(`${share * 100}% need it, ${table}: ${wrote} written, ${Math.round(mid - t)} ms + commit ${Math.round(performance.now() - mid)} ms, file ${Math.round(statSync(file).size / 1e6)} MB`);
  } db.close();
}
