// Usage: node probe-search.mjs <sallimmang checkout with src/search.ts> [entries]. Random searches against plain JavaScript, then ms and memory. Needs nothing.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const src = resolve(process.argv[2], 'src');
const n = Number(process.argv[3] ?? 100000);
const { openStore } = await import(join(src, 'store.ts'));
const { searchEntries, wordsOf } = await import(join(src, 'search.ts'));
const open = () => openStore(join(mkdtempSync(join(tmpdir(), 'search-')), 'd.sqlite'));
const f = (key, kind, extra = {}) => ({ key, label: key, kind, required: false, hidden: false, ...extra });
const fields = [f('title', 'text'), f('method', 'long_text'), f('price', 'number'), f('cook', 'reference', { target: 'person' })];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
{
  const store = open();
  store.createType({ key: 'person', label: 'Person', fields: [f('name', 'text')] });
  store.createType({ key: 'recipe', label: 'Recipe', fields });
  const parts = ['a', 'B', 'ab', '김', '치', 'é', '1', '%', '_', '"', '\\', "'"];
  const word = () => Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => pick(parts)).join('');
  const people = Array.from({ length: 20 }, () => { const name = word(); return { name, id: store.createEntry('person', { name }).id }; });
  const mine = [];
  let wrong = 0, hits = 0;
  for (let i = 0; i < 400; i++) {
    const cook = Math.random() < 0.5 ? pick(people) : undefined;
    const data = { title: Math.random() < 0.9 ? `${word()} ${word()}` : null, method: `${word()}\n${word()}`, price: Math.floor(Math.random() * 200), cook: cook?.id ?? null };
    const at = Math.random() < 0.3 && mine.length ? mine.splice(Math.floor(Math.random() * mine.length), 1)[0] : undefined;
    const id = at ? (store.updateEntry('recipe', at.id, at.version, data), at.id) : store.createEntry('recipe', data).id;
    mine.unshift({ id, version: (at?.version ?? 0) + 1, all: [data.title, data.method, String(data.price), cook?.name].map((x) => (x ?? '').normalize('NFC').toLowerCase()) });
  }
  for (let i = 0; i < 2000; i++) {
    const words = wordsOf(Array.from({ length: 1 + Math.floor(Math.random() * 2) }, word).join(' '));
    const want = mine.filter((m) => words.every((w) => m.all.some((x) => x.includes(w.toLowerCase())))).map((m) => m.id);
    const got = [];
    for (let before; ;) { const page = await searchEntries(store, store.getType('recipe'), words, { limit: 7, before }); got.push(...page.entries.map((e) => e.id)); if (page.next === null) break; before = page.next; }
    hits += want.length;
    if (JSON.stringify(got) !== JSON.stringify(want)) { wrong++; if (wrong < 4) console.log(words, got.length, want.length); }
  }
  console.log(`2,000 random searches, ${hits} hits, wrong: ${wrong}`);
}
const store = open();
store.createType({ key: 'person', label: 'Person', fields: [f('name', 'text')] });
store.createType({ key: 'recipe', label: 'Recipe', fields });
store.transaction(() => {
  const people = Array.from({ length: 3000 }, (_, i) => store.createEntry('person', { name: `Person ${i}` }).id);
  for (let i = 0; i < n; i++) store.createEntry('recipe', { title: `Dish ${i}`, method: '물을 붓고 끓인다. '.repeat(40), price: i, cook: people[i % 3000] });
});
const type = store.getType('recipe');
for (const q of ['dish', 'nowhere', `dish 0`, 'person 2999', '끓인다 nowhere 물을']) {
  const t = performance.now(), page = await searchEntries(store, type, wordsOf(q), { limit: 20 });
  console.log(`${n} entries, "${q}": ${Math.round(performance.now() - t)} ms, ${page.entries.length} shown, ${Math.round(process.memoryUsage().rss / 1e6)} MB`);
}
