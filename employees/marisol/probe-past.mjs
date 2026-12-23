// node probe-past.mjs <checkout>: what sallimmang does today that a history (sallimmang#113) runs into: version starting over under an old id, token ids
// given out twice, a removed reference whose target is gone. Then the cost of keeping old versions, straight on SQLite. Needs nothing.
import { mkdtempSync, statSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { DatabaseSync } from 'node:sqlite'; import { randomUUID } from 'node:crypto';
const co = resolve(process.argv[2]); const dir = mkdtempSync(join(process.env.TMPDIR, 'past-'));
const { openStore } = await import(join(co, 'src/store.ts')); const E = await import(join(co, 'src/entries.ts'));
const st = openStore(join(dir, 'a.db')); const F = (key, kind, more = {}) => ({ key, label: key, kind, required: false, hidden: false, ...more });
st.createType({ key: 'person', label: 'Person', fields: [F('name', 'text')] });
st.createType({ key: 'recipe', label: 'Recipe', fields: [F('title', 'text'), F('cook', 'reference', { target: 'person' })] });
const id = randomUUID(); let v = E.createEntry(st, 'recipe', { title: 'one' }, id).entry;
for (const t of ['two', 'three']) v = E.updateEntry(st, 'recipe', id, v.version, { title: t }).entry;
console.log('old page holds version', v.version); E.deleteEntry(st, 'recipe', id, v.version, 'every');
let n = E.createEntry(st, 'recipe', { title: 'back' }, id).entry; console.log('same id again starts at version', n.version);
for (const t of ['new two', 'new three']) n = E.updateEntry(st, 'recipe', id, n.version, { title: t }).entry;
const late = E.updateEntry(st, 'recipe', id, v.version, { title: 'from the old page' }); console.log('the old page saves over it:', late.ok, late.entry?.data.title);
const tok = (name) => st.createToken({ name, hash: randomUUID(), access: 'read+write', types: [] }); const a = tok('website'); st.deleteToken(a.id); console.log('token ids:', a.id, 'deleted, next one gets', tok('script').id);
const ana = E.createEntry(st, 'person', { name: 'Ana' }).entry; const soup = E.createEntry(st, 'recipe', { title: 'Soup', cook: ana.id }).entry;
E.deleteEntry(st, 'recipe', soup.id, 1, 'every'); E.deleteEntry(st, 'person', ana.id, 1, 'every');
const r = st.getType('recipe'); st.updateType('recipe', { label: r.label, fields: r.fields.map((f) => (f.key === 'cook' ? { ...f, hidden: true } : f)) });
try { st.createEntry('recipe', soup.data, soup.id); console.log('removed reference to somebody gone: went in'); } catch (e) { console.log('removed reference to somebody gone, put back as it was:', e.message); }
st.close();
// Cost. 20,000 entries of 1 KB, 100 KB of random-ish text so nothing's too tidy.
const N = 20000; const text = (i, k) => JSON.stringify({ title: `Dish ${i} ${k}`, method: Array.from({ length: 30 }, () => randomUUID()).join('').slice(0, 950) });
for (const keep of [false, true]) {
  const file = join(dir, `b${keep}.db`); const db = new DatabaseSync(file); db.exec('PRAGMA journal_mode = delete; PRAGMA secure_delete = ON; PRAGMA foreign_keys = ON');
  db.exec('CREATE TABLE entry (id TEXT PRIMARY KEY, type TEXT, version INTEGER, seq INTEGER UNIQUE, data TEXT, updated TEXT); CREATE INDEX e1 ON entry (type, seq);' +
    'CREATE TABLE past (entry TEXT, version INTEGER, type TEXT, data TEXT, gone TEXT, by TEXT, deleted INTEGER, PRIMARY KEY (entry, version)); CREATE INDEX p1 ON past (gone); CREATE INDEX p2 ON past (type, deleted, gone);');
  const ids = Array.from({ length: N }, () => randomUUID()); let seq = 0; db.exec('BEGIN'); const ins = db.prepare("INSERT INTO entry VALUES (?, 'recipe', 1, ?, ?, ?)"); ids.forEach((x, i) => ins.run(x, ++seq, text(i, 0), new Date().toISOString())); db.exec('COMMIT');
  const up = db.prepare('UPDATE entry SET version = version + 1, seq = ?, data = ?, updated = ? WHERE id = ?');
  const cp = db.prepare("INSERT INTO past SELECT id, version, type, data, ?, 'script', 0 FROM entry WHERE id = ?"); const old = db.prepare('DELETE FROM past WHERE gone < ?');
  // Kept: the newest 20, and the first one replaced on each day.
  const thin = db.prepare(`DELETE FROM past WHERE entry = ? AND version NOT IN (SELECT version FROM past WHERE entry = ? ORDER BY version DESC LIMIT 20)
    AND EXISTS (SELECT 1 FROM past q WHERE q.entry = past.entry AND q.version < past.version AND substr(q.gone, 1, 10) = substr(past.gone, 1, 10))`);
  const save = (x, i, k, at = new Date()) => { if (keep) { cp.run(at.toISOString(), x); thin.run(x, x); old.run(new Date(at - 30 * 864e5).toISOString()); } up.run(++seq, text(i, k), at.toISOString(), x); };
  let t = performance.now(); for (let i = 0; i < 500; i++) { db.exec('BEGIN IMMEDIATE'); save(ids[(i * 37) % N], i, 1); db.exec('COMMIT'); } const one = (performance.now() - t) / 500;
  t = performance.now(); db.exec('BEGIN IMMEDIATE'); ids.forEach((x, i) => save(x, i, 2)); db.exec('COMMIT'); const all = performance.now() - t;
  let extra = '';
  if (keep) {
    // One entry: untouched for a year, then a script saves it 1,000 times. Is what was there before still there?
    const x = ids[5]; db.prepare('DELETE FROM past WHERE entry = ?').run(x); const before = db.prepare('SELECT data FROM entry WHERE id = ?').get(x).data; t = performance.now();
    db.exec('BEGIN'); for (let k = 0; k < 1000; k++) save(x, 5, k + 3); db.exec('COMMIT'); const kept = db.prepare('SELECT data FROM past WHERE entry = ? ORDER BY version').all(x);
    extra = ` | 1,000 saves of one entry: ${kept.length} kept, what was there before ${kept[0].data === before ? 'kept' : 'LOST'}, ${(performance.now() - t).toFixed(0)} ms`;
    const now = Date.now(); db.exec('BEGIN'); for (let d = 1; d <= 40; d++) for (let k = 0; k < 30; k++) save(x, 5, k, new Date(now + d * 864e5)); db.exec('COMMIT'); extra += ` | 30 a day for 40 days: ${db.prepare('SELECT count(*) n FROM past WHERE entry = ?').get(x).n} kept`;
  }
  const mb = statSync(file).size / 1e6; t = performance.now(); db.exec('VACUUM'); const vac = performance.now() - t; db.close();
  console.log(`keep ${keep}: one save ${one.toFixed(2)} ms, all ${N} in one go ${all.toFixed(0)} ms, file ${mb.toFixed(0)} MB, vacuum at stop ${vac.toFixed(0)} ms${extra}`);
}
