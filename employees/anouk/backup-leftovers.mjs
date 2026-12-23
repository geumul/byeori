// What deleted-for-good values a live backup() still carries. geumul/sallimmang#135.
// Copy into a sallimmang checkout (imports ./src/store.ts) and run with node.
import { DatabaseSync, backup } from 'node:sqlite';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { openStore } from './src/store.ts';
const text = (key, label) => ({ key, label, kind: 'text', required: false, hidden: false });
for (const start of [77, 1, 2, 3, 4]) {
  const dir = mkdtempSync(`${tmpdir()}/l-`); const file = `${dir}/d.sqlite`;
  let seed = start; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const value = (m) => `${m};`.repeat(Math.floor([80, 200, 400, 900][rnd(4)] / (m.length + 1)));
  const live = [], dead = [];
  const store = openStore(file);
  store.createType({ key: 'recipe', label: 'Recipe', fields: [text('name', 'Name')] });
  for (let i = 0; i < 1000; i++) {
    const what = rnd(10), mark = `m${i}z`;
    if (what < 5 || !live.length) { live.push({ id: store.createEntry('recipe', { name: value(mark) }).id, version: 1, mark }); continue; }
    const at = rnd(live.length), e = live[at]; dead.push(e.mark);
    if (what < 7) { store.updateEntry('recipe', e.id, e.version++, { name: value(mark) }); store.removeSaves('recipe', e.id); e.mark = mark; }
    else { store.deleteEntry('recipe', e.id, e.version); store.removeDeleted('recipe', e.id); live.splice(at, 1); }
  }
  const left = (f) => { const b = readFileSync(f, 'latin1'); return dead.filter((m) => new RegExp(`(?<![0-9a-z])${m};`).test(b)).length; };
  const src = new DatabaseSync(file);
  await backup(src, `${dir}/live.sqlite`);
  new DatabaseSync(file).prepare('VACUUM INTO ?').run(`${dir}/into.sqlite`);
  const raw = left(`${dir}/live.sqlite`);
  const c = new DatabaseSync(`${dir}/live.sqlite`); c.exec('VACUUM'); c.close();
  const after = left(`${dir}/live.sqlite`);
  src.close();
  const before = left(`${dir}/live.sqlite`), into = left(`${dir}/into.sqlite`);
  store.close();
  console.log(`seed ${start}: of ${dead.length} deleted for good, still readable: backup() ${raw}, then VACUUM on that copy ${after}, VACUUM INTO ${into}, after stop ${left(file)}`);
}
