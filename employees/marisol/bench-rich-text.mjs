// node bench-rich-text.mjs <absolute checkout>: how long rich-text.ts takes for one article (#170). Read 36 µs, words 3 µs.
const { readRich, writeRich, richHtml, wordsOfRich, plainAsRich } = await import(process.argv[2] + '/src/rich-text.ts');
const w = 'harbour tide council ferry school market storm lantern orchard bridge'.split(' '); let s = 7; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const para = () => Array.from({ length: 70 }, () => w[Math.floor(r() * 10)]).join(' ') + '.';
const one = () => `## ${para().slice(0, 40).trim()}\n\n${para()} **${w[1]}**${w[2]} [the pier](https://a.example/b)\n\n${para()}\n\n- ${w[3]}\n- ${w[4]}\n\n${para()} *${w[5]}*.\n\n> ${para()}`;
const all = Array.from({ length: 20000 }, one); const time = (n, f) => { const t = performance.now(); for (const x of all) f(x); console.log(n, ((performance.now() - t) / all.length * 1000).toFixed(1), 'µs each'); };
console.log(all[0].length, 'letters'); time('read', readRich); time('read+write', (x) => writeRich(readRich(x).blocks)); time('read+html', (x) => richHtml(readRich(x).blocks).value); time('words', wordsOfRich); time('plain in', plainAsRich);
