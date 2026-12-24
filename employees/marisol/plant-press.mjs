// plant-press.mjs <absolute checkout> <new file> [articles]: Harbour Press in 60 s, straight into the store: 30 sections, 1,500 people, 60,000 made-up articles of 10 KB with a writer (one has every sixth), a section, a day and a status. `publishing` is on, 40 have changes that wait. No posts needed.
const [co, file, n = '60000'] = process.argv.slice(2);
const { openStore } = await import(co + '/src/store.ts');
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647); const pick = (l) => l[Math.floor(rnd() * l.length)];
const syl = 'har bour ti de coun cil fer ry school mar ket storm lan tern or chard bridge quay net her ring fes ti val bud get road lib ra ry cli nic'.split(' ');
const vocab = Array.from({ length: 30000 }, () => Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => pick(syl)).join('')); vocab.push('storm', 'storms', 'the', 'and', 'of');
const word = () => vocab[Math.min(vocab.length - 1, Math.floor(vocab.length * rnd() ** 3))];
const paras = Array.from({ length: 3000 }, () => Array.from({ length: 60 }, word).join(' ') + '.');
const s = openStore(file); const f = (key, label, kind, x = {}) => ({ key, label, kind, required: false, hidden: false, ...x });
s.createType({ key: 'section', label: 'Section', fields: [f('name', 'Name', 'text')] });
s.createType({ key: 'person', label: 'Person', fields: [f('name', 'Name', 'text')] });
s.createType({ key: 'article', label: 'Article', publishing: true, fields: [f('headline', 'Headline', 'text'), f('body', 'Body', 'long_text'), f('section', 'Section', 'reference', { target: 'section' }), f('writer', 'Writer', 'reference', { target: 'person' }), f('published', 'First published', 'date'), f('goes', 'Goes out', 'date_time'), f('status', 'Status', 'choice', { choices: ['draft', 'published', 'archived'].map((k) => ({ key: k, label: k, hidden: false })) })] });
const sec = Array.from({ length: 30 }, (_, i) => s.createEntry('section', { name: 'Desk ' + (i + 1) }).id), who = Array.from({ length: 1500 }, (_, i) => s.createEntry('person', { name: `Writer ${i + 1} ${pick(vocab)}` }).id);
const t = Date.now(); const ids = [];
for (let i = 0; i < Number(n); i++) { const d = new Date(Date.UTC(2014, 0, 1) + Math.floor(rnd() * 4700) * 864e5).toISOString().slice(0, 10); ids.push(s.createEntry('article', { headline: `${word()} ${word()} ${i}`, body: Array.from({ length: 22 }, () => pick(paras)).join('\n\n'), section: pick(sec), writer: i % 6 ? pick(who) : who[0], ...(i % 50 ? { published: d } : {}), goes: `${d}T1${i % 10}:00`, status: i % 20 ? 'published' : 'draft' }).id); }
console.log(n, 'articles', (Date.now() - t) / 1000, 's'); s.close();
