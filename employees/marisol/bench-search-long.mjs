// #210: search over real-length articles. node bench-search-long.mjs <absolute checkout> <db, made if missing> [entries] [people]
import { existsSync } from 'node:fs';
const [root, file, n = '60000', people = '10'] = process.argv.slice(2);
const { openStore } = await import(root + '/src/store.ts'); const { searchEntries } = await import(root + '/src/search.ts');
const fresh = !existsSync(file); const store = openStore(file);
if (fresh) {
  let s = 7; const rnd = (k) => (s = (s * 1103515245 + 12345) & 0x7fffffff) % k;
  const syl = 'ba ro ti men la sho ne ver pa cil do ran the and ing ur est co ly ment tra pre sen for is'.split(' ');
  const words = Array.from({ length: 20000 }, () => Array.from({ length: 1 + rnd(4) }, () => syl[rnd(syl.length)]).join(''));
  const ko = '바다 그물 벼리 항구 살림 어부 아침 시장 파도 등대'.split(' ');
  const body = (i) => { const out = []; let len = 0; while (len < 10000) { let w = i % 10 === 0 && rnd(3) === 0 ? ko[rnd(10)] : words[Math.min(rnd(20000), rnd(20000))]; if (rnd(12) === 0) w = w[0].toUpperCase() + w.slice(1) + '’s'; if (rnd(90) === 0) w += '.\n\n'; out.push(w); len += w.length + 1; } return out.join(' '); };
  store.createType({ key: 'plain', label: 'Plain', fields: [{ key: 'headline', label: 'Headline', kind: 'text', required: true, hidden: false }, { key: 'body', label: 'Body', kind: 'long_text', required: false, hidden: false }] });
  const t = Date.now(); for (let i = 0; i < +n; ) store.transaction(() => { for (let k = 0; k < 500 && i < +n; k++, i++) store.createEntry('plain', { headline: 'Story ' + i, body: body(i) }); });
  console.log('filled', (Date.now() - t) / 1000, 's');
}
const type = store.getType('plain');
const time = async (label, f) => { let best = 1e9, r; for (let i = 0; i < 3; i++) { const t = performance.now(); r = await f(); best = Math.min(best, performance.now() - t); } console.log(label.padEnd(34), Math.round(best), 'ms', r); };
const one = async (q) => (await searchEntries(store, type, [q], { limit: 50 })).entries.length;
await time('nowhere, one', () => one('zzqxv'));
await time('nowhere, ' + people + ' the same', async () => (await Promise.all(Array.from({ length: +people }, () => one('zzqxv')))).length);
await time('nowhere, ' + people + ' different', async () => (await Promise.all(Array.from({ length: +people }, (_, i) => one('zzqx' + i)))).length);
await time('Story 59 (rare)', () => one('story')); await time('그물', () => one('그물'));
let worst = 0, done = false; const by = (async () => { while (!done) { const t = performance.now(); await new Promise((r) => setTimeout(r, 5)); worst = Math.max(worst, performance.now() - t - 5); } })();
await Promise.all(Array.from({ length: +people }, (_, i) => one('zzqx' + i))); done = true; await by; console.log('others wait at worst', Math.round(worst), 'ms');
store.close();
