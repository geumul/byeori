// bench-names-typed.mjs <absolute checkout> <copy of a plant-press file>: names as somebody types them, on articles, people and sections, one and ten at once, with the index when the checkout's findByName takes one (#238)
const [co, file] = process.argv.slice(2);
const { openStore } = await import(co + '/src/store.ts'), { findByName } = await import(co + '/src/find.ts'), { WordIndex } = await import(co + '/src/word-index.ts');
const s = openStore(file); let index;
if (!process.env.PLAIN) { index = new WordIndex(s); const t = performance.now(); let n = 0; while (index.work()) if (++n % 50 === 0) await new Promise(setImmediate); console.log('index made in', ((performance.now() - t) / 1000).toFixed(0), 's, rss', (process.memoryUsage().rss / 1e6).toFixed(0), 'MB'); }
const some = s.getEntry('article', s.listEntries('article', { limit: 1 }).entries[0].id).data.headline;
for (const [type, typed] of [['article', 's'], ['article', 'st'], ['article', 'sto'], ['article', 'storm'], ['article', 'harbour 77'], ['article', 'zebra'], ['article', 'the'], ['article', some], ['article', '嵐'], ['article', 'entry'], ['person', 'w'], ['person', 'writer 12'], ['person', 'zebra'], ['section', 'desk 3']]) {
  const ask = () => findByName(s, s.getType(type), typed, undefined, true, index); await ask();
  let t = performance.now(); const found = await ask(); const one = performance.now() - t; t = performance.now(); await Promise.all(Array.from({ length: 10 }, ask)); console.log(type.padEnd(8), JSON.stringify(typed).padEnd(28), one.toFixed(1).padStart(8), 'ms, ten', (performance.now() - t).toFixed(0).padStart(6), found.entries.length, found.more);
}
index?.stop(); s.close();
