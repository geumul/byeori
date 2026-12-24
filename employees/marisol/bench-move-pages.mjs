import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { labelsOf, movePickPage, moveLookPage, movedLine } from './src/admin-move.ts';
import { usersOf } from './src/move.ts';
import { rmSync } from 'node:fs';
const f = process.env.TMPDIR + '/mp.sqlite';
for (const [people, uses] of [[1500, 5000], [60000, 100], [1500, 20000]]) {
  rmSync(f, { force: true });
  const s = openStore(f);
  createType(s, { label: 'Person', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Bio', kind: 'long_text', required: false }] });
  createType(s, { label: 'Story', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Body', kind: 'long_text', required: false }, { label: 'Writer', kind: 'reference', required: false, target: 'person' }] });
  let ids = [];
  s.transaction(() => { for (let i = 0; i < people; i++) ids.push(s.createEntry('person', { name: `Writer ${i}`, bio: 'word '.repeat(60) }).id); });
  s.transaction(() => { for (let i = 0; i < uses; i++) s.createEntry('story', { title: `Story ${i}`, body: 'word '.repeat(2000), writer: ids[0] }); });
  const type = s.getType('person'), a = s.getEntry('person', ids[0]), b = s.getEntry('person', ids[1]);
  const time = async (n, go) => { let best = 1e9, r; for (let i = 0; i < 3; i++) { const t = performance.now(); r = await go(); best = Math.min(best, performance.now() - t); } console.log(`  ${n}`.padEnd(14), best.toFixed(0), 'ms', typeof r === 'number' ? r : (String(r?.value ?? r?.toString?.() ?? r).length / 1000).toFixed(0) + ' KB'); };
  console.log(people, 'people,', uses, 'uses');
  await time('pick', () => movePickPage(s, type, a, {}));
  const users = usersOf(s, a.id, b.id);
  await time('usersOf', () => usersOf(s, a.id, b.id).length);
  await time('look', () => moveLookPage(s, type, a, b, users));
  await time('after', () => movedLine(s, type, a, b, 5));
  s.close();
}
