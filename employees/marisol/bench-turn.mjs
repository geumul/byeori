// node bench-turn.mjs <checkout> [entries] [share with a mark in it] [saves each]: long text turned into formatted text (#212), 10 KB articles, how long everybody waits, and memory.
import { mkdtempSync, statSync } from 'node:fs'; import { join, resolve } from 'node:path';
const co = resolve(process.argv[2]), n = Number(process.argv[3] ?? 60000), share = Number(process.argv[4] ?? 0.1), saves = Number(process.argv[5] ?? 1);
const { openStore } = await import(`${co}/src/store.ts`), { turnFormatted } = await import(`${co}/src/types.ts`);
const words = 'harbour tide council ferry school market storm lantern’s orchard bridge “said” 서울'.split(' '); let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const para = () => Array.from({ length: 85 }, () => words[Math.floor(rnd() * words.length)]).join(' ') + '.'; const body = () => Array.from({ length: 16 }, (_, i) => (i === 7 && rnd() < share ? '* ' : '') + para()).join('\n\n');
const file = join(mkdtempSync(join(process.env.TMPDIR, 'turn-')), 'd.sqlite'), s = openStore(file); const f = (key, kind) => ({ key, label: key, kind, required: false, hidden: false });
s.createType({ key: 'a', label: 'A', fields: [f('t', 'text'), f('b', 'long_text')] }); const bodies = Array.from({ length: 500 }, body);
for (let i = 0; i < n; i += 1000) s.transaction(() => { for (let k = i; k < i + 1000; k++) { const { id } = s.createEntry('a', { t: `S ${k}`, b: bodies[k % 500] }); for (let v = 1; v <= saves; v++) s.updateEntry('a', id, v, { t: `S ${k}.${v}`, b: bodies[k % 500] }); } });
const mb = Math.round(statSync(file).size / 1e6); let peak = 0; const rss = process.memoryUsage().rss; const t = performance.now(); const r = turnFormatted(s, 'a', 'b', s.getType('a').version); const ms = performance.now() - t;
console.log(`${n} entries, ${saves} earlier saves each, ${mb} MB, ${share * 100}% with a mark: ${Math.round(ms)} ms, ${r.ok}, memory ${Math.round(rss / 1e6)} -> ${Math.round(process.resourceUsage().maxRSS / 1e3)} MB at most`); s.close();
