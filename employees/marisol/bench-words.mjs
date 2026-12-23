// bench-words.mjs <checkout> <file from plant-articles, a copy: it's written to> <full|column|none> : a word index next to entry (#236)
import { DatabaseSync } from 'node:sqlite'; import { statSync } from 'node:fs';
const [co, file, detail] = process.argv.slice(2);
const { wordsOfRich } = await import(co + '/src/rich-text.ts');
const db = new DatabaseSync(file);
db.exec('PRAGMA secure_delete=ON; PRAGMA journal_mode=DELETE; PRAGMA foreign_keys=ON');
const size = () => statSync(file).size / 1e6;
const ms = (label, f) => { const t = performance.now(); const r = f(); console.log(label.padEnd(58), (performance.now() - t).toFixed(1).padStart(9), 'ms ', r ?? ''); return r; };
const was = size();
db.exec(`CREATE VIRTUAL TABLE words USING fts5(name, rest, content='', contentless_delete=1, detail=${detail}, tokenize='unicode61 remove_diacritics 0')`);
db.exec(`INSERT INTO words(words, rank) VALUES('secure-delete', 1)`);
const put = db.prepare('INSERT INTO words(rowid,name,rest) VALUES(?,?,?)');
// Every entry gets three names nobody else has, or 894 real posts repeated have far too few different words.
const odd = (n) => 'xz' + (n * 2654435761 % 4294967296).toString(36);
const textOf = (row) => { const d = JSON.parse(row.data); const s = row.created_seq;
  return row.type === 'section' ? [d.name, ''] : [d.headline, `${d.slug}\n${wordsOfRich(d.body ?? '')}\n${d.published}\n${odd(s)} ${odd(s + 1e6)} ${odd(s + 2e6)}`]; };
let longest = 0, before = 0; const start = performance.now(); let n = 0;
const some = db.prepare('SELECT type,created_seq,data FROM entry WHERE created_seq > ? ORDER BY created_seq LIMIT 50');
for (;;) { const t = performance.now(); const rows = some.all(before); if (!rows.length) break; db.exec('BEGIN'); for (const r of rows) put.run(r.created_seq, ...textOf(r)); db.exec('COMMIT'); before = rows.at(-1).created_seq; n += rows.length; longest = Math.max(longest, performance.now() - t); }
console.log(`${detail}: ${n} in ${((performance.now() - start) / 1000).toFixed(0)} s, 50 at a time, the longest ${longest.toFixed(0)} ms; file ${was.toFixed(0)} -> ${size().toFixed(0)} MB`);
db.exec(`CREATE VIRTUAL TABLE temp.vocab USING fts5vocab('main','words','row')`);
let all; ms('read every word there is, at a start', () => { all = '\n' + db.prepare('SELECT term FROM vocab').all().map((r) => r.term).join('\n') + '\n'; return `${all.split('\n').length} words, ${(all.length / 1e6).toFixed(1)} MB`; });
const having = (part) => { const out = []; for (let i = all.indexOf(part); i >= 0; ) { const a = all.lastIndexOf('\n', i) + 1, b = all.indexOf('\n', i + 1); out.push(all.slice(a, b)); i = all.indexOf(part, b); } return out; };
const oneOf = (w) => { if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y'; if (/s$/.test(w) && !/(ss|us|is)$/.test(w) && w.length > 3) return w.slice(0, -1); return w; };
const expand = (w) => { const s = oneOf(w); return [...new Set([...having(w), ...(s === w ? [] : having('\n' + s).filter((x) => oneOf(x) === s)), ...(s.endsWith('y') ? having('\n' + s.slice(0, -1) + 'ies\n') : [])])]; };
const q = (terms) => terms.map((t) => `"${t}"`).join(' OR ') || '"nothingatall"';
const newest = db.prepare('SELECT e.id FROM words w JOIN entry e ON e.created_seq = w.rowid WHERE words MATCH ? ORDER BY e.seq DESC LIMIT 20');
const best = db.prepare('SELECT rowid FROM words WHERE words MATCH ? ORDER BY bm25(words, 10, 1) LIMIT 20');
const count = db.prepare('SELECT count(*) n FROM words WHERE words MATCH ?');
const ids = db.prepare('SELECT rowid FROM words WHERE words MATCH ?').setReturnArrays?.(true);
for (const words of [['storms'], ['stories'], ['zzqxv'], ['government'], ['ment'], ['the'], ['government', 'storms'], ['urricane'], [odd(3000)]]) {
  let t; ms(`${words.join(' ')}: words to look for`, () => { t = words.map(expand); return t.map((x) => x.length + (x.length < 6 ? ' ' + x : '')).join(' and '); });
  const m = t.map((x) => `(${q(x)})`).join(' AND ');
  if (m.length > 5e6) continue;
  ms('   newest 20', () => { newest.all(m); }); ms('   best 20', () => { best.all(m); }); ms('   how many', () => count.get(m).n); if (ids) ms('   all rowids', () => ids.all(m).length);
}
const up = db.prepare('INSERT OR REPLACE INTO words(rowid,name,rest) VALUES(?,?,?)');
const rows = db.prepare("SELECT type,created_seq,data FROM entry WHERE type='article' ORDER BY id LIMIT 300").all(); const each = [];
for (const r of rows) { const t = performance.now(); db.exec('BEGIN'); up.run(r.created_seq, ...textOf(r)); db.exec('COMMIT'); each.push(performance.now() - t); }
each.sort((a, b) => a - b); console.log('a save of one, on top: median', each[150].toFixed(1), 'ms, 99%', each[296].toFixed(1), 'longest', each[299].toFixed(1));
// What's gone has to be gone from the file too.
const secret = 'qqsecretword'; const holds = async () => { const { readFileSync } = await import('node:fs'); return readFileSync(file).includes(secret.slice(2)); };
const r0 = rows[7]; for (const how of ['save', 'delete']) { const [a, b] = textOf(r0); up.run(r0.created_seq, a, b + ' ' + secret); const had = await holds(); if (how === 'save') up.run(r0.created_seq, a, b); else db.prepare('DELETE FROM words WHERE rowid=?').run(r0.created_seq); console.log(`after a ${how} without it, the word was in the file ${had}, is ${await holds()}`); }
const del = []; for (const r of rows.slice(100)) { const t = performance.now(); db.prepare('DELETE FROM words WHERE rowid=?').run(r.created_seq); del.push(performance.now() - t); } del.sort((a, b) => a - b); console.log('a delete: median', del[100].toFixed(1), 'longest', del.at(-1).toFixed(1));
db.close();
