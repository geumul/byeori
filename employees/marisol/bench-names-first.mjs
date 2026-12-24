// bench-names-first.mjs <absolute checkout> <copy of a plant-press file>: searches in a list and on the home page, page by page, one and ten at once, also a type nothing names but what it points at (60,000 bookings, planted once) (#272). PLAIN=1 without the index.
const [co, file] = process.argv.slice(2);
const { openStore } = await import(co + '/src/store.ts'), { searchEntries, wordsOf } = await import(co + '/src/search.ts'), { WordIndex } = await import(co + '/src/word-index.ts');
const s = openStore(file); const f = (key, label, kind, x = {}) => ({ key, label, kind, required: false, hidden: false, ...x });
if (!s.getType('booking')) {
  s.createType({ key: 'booking', label: 'Booking', fields: [f('who', 'Who', 'reference', { target: 'person' }), f('day', 'Day', 'date'), f('state', 'State', 'choice', { choices: ['confirmed', 'cancelled'].map((k) => ({ key: k, label: k, hidden: false })) }), f('note', 'Note', 'long_text')] });
  const who = s.listEntries('person', { limit: 1500 }).entries.map((e) => e.id);
  s.transaction(() => { for (let i = 0; i < 60000; i++) s.createEntry('booking', { who: who[i % who.length], day: `2026-0${1 + (i % 9)}-1${i % 10}`, state: i % 3 ? 'confirmed' : 'cancelled', ...(i % 5 ? {} : { note: `window seat ${i}` }) }); });
}
let index; if (!process.env.PLAIN) { index = new WordIndex(s); const t = performance.now(); let n = 0; while (index.work()) if (++n % 50 === 0) await new Promise(setImmediate); console.log('index made in', ((performance.now() - t) / 1000).toFixed(0), 's, rss', (process.memoryUsage().rss / 1e6).toFixed(0), 'MB'); }
const old = s.listEntries('article', { limit: 1 }).entries[0]; const who = s.listEntries('person', { limit: 1 }).entries[0].id;
const rows = [['article', 'storm'], ['article', 'harbour'], ['article', old.data.headline.split(' ')[0]], ['article', 'the'], ['article', 's'], ['article', '2026'], ['article', '12'], ['article', 'published'], ['article', 'desk'], ['article', 'writer 1'], ['article', 'storm 2020'], ['article', 'zebra'], ['article', 'storm', [{ key: 'writer', is: 'exactly', value: who }]], ['person', 'writer'], ['booking', 'writer'], ['booking', 'writer 12'], ['booking', 'confirmed'], ['booking', '2026'], ['booking', 'window'], ['booking', 'zebra']];
for (const [type, typed, where] of rows) {
  const ask = (more = {}) => searchEntries(s, s.getType(type), wordsOf(typed), { limit: 20, index, where, ...more });
  const time = async (go) => { let best = 1e9, got; for (let i = 0; i < 2; i++) { const t = performance.now(); got = await go(); best = Math.min(best, performance.now() - t); } return [best, got]; };
  const [one, page] = await time(ask), [ten] = await time(() => Promise.all(Array.from({ length: 10 }, () => ask())));
  const [second] = page.next === null ? [0] : await time(() => ask({ before: page.next, at: page.at }));
  console.log(type.padEnd(8), (JSON.stringify(typed) + (where ? ' by' : '')).padEnd(18), one.toFixed(1).padStart(8), 'ms, ten', ten.toFixed(0).padStart(6), ' page 2', second.toFixed(1).padStart(7), page.entries.length, page.at ?? '');
}
index?.stop(); s.close();
