// node bench-search-ref.mjs <checkout> [size of the type pointed at]: searching a type whose reference points at a big one (Ines's question on #114). Needs nothing.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const src = resolve(process.argv[2], 'src'), n = Number(process.argv[3] ?? 100000);
const { openStore } = await import(join(src, 'store.ts')); const { searchEntries, wordsOf } = await import(join(src, 'search.ts'));
const f = (key, kind, extra = {}) => ({ key, label: key, kind, required: false, hidden: false, ...extra });
const store = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'sr-')), 'd.sqlite'));
store.createType({ key: 'person', label: 'Person', fields: [f('name', 'text'), f('notes', 'long_text')] });
store.createType({ key: 'booking', label: 'Booking', fields: [f('guest', 'reference', { target: 'person' }), f('nights', 'number')] });
store.transaction(() => {
  const p = Array.from({ length: n }, (_, i) => store.createEntry('person', { name: `Person ${i}`, notes: '물을 붓고 끓인다. '.repeat(40) }).id);
  for (let i = 0; i < n; i++) store.createEntry('booking', { guest: p[(i * 7919) % n], nights: i % 9 });
});
for (const q of ['person', 'person 77', 'nowhere', `${n - 1}`]) for (const again of [1, 2]) {
  const t = performance.now(), page = await searchEntries(store, store.getType('booking'), wordsOf(q), { limit: 20 });
  console.log(`"${q}": ${Math.round(performance.now() - t)} ms, ${page.entries.length} shown, ${Math.round(process.memoryUsage().rss / 1e6)} MB`);
}
