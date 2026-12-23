// bench-words-gone.mjs <copy of a planted file, written to> <checkout>: does a deleted word leave the file, and what does a save cost, with 'delete' and the old text instead of contentless_delete (#236)
import { DatabaseSync } from 'node:sqlite'; import { readFileSync, statSync } from 'node:fs';
const [file, co] = process.argv.slice(2); const { wordsOfRich } = await import(co + '/src/rich-text.ts');
const db = new DatabaseSync(file); db.exec('PRAGMA secure_delete=ON; PRAGMA journal_mode=DELETE');
db.exec(`DROP TABLE IF EXISTS words; CREATE VIRTUAL TABLE words USING fts5(name, rest, content='', detail=column, tokenize='unicode61 remove_diacritics 0'); INSERT INTO words(words, rank) VALUES('secure-delete', 1)`);
const put = db.prepare('INSERT INTO words(rowid,name,rest) VALUES(?,?,?)'); const drop = db.prepare("INSERT INTO words(words,rowid,name,rest) VALUES('delete',?,?,?)");
const odd = (n) => 'xz' + (n * 2654435761 % 4294967296).toString(36);
const textOf = (r) => { const d = JSON.parse(r.data), s = r.created_seq; return [d.headline ?? d.name, `${d.slug}\n${wordsOfRich(d.body ?? '')}\n${d.published}\n${odd(s)} ${odd(s + 1e6)} ${odd(s + 2e6)}`]; };
const some = db.prepare('SELECT created_seq,data FROM entry WHERE created_seq > ? ORDER BY created_seq LIMIT 50'); let before = 0; const t0 = performance.now();
for (;;) { const rows = some.all(before); if (!rows.length) break; db.exec('BEGIN'); for (const r of rows) put.run(r.created_seq, ...textOf(r)); db.exec('COMMIT'); before = rows.at(-1).created_seq; }
console.log('made in', ((performance.now() - t0) / 1000).toFixed(0), 's', (statSync(file).size / 1e6).toFixed(0), 'MB');
const rows = db.prepare("SELECT created_seq,data FROM entry WHERE type='article' ORDER BY id LIMIT 700").all();
const time = (label, list, f) => { const each = list.map((r, i) => { const t = performance.now(); db.exec('BEGIN'); f(r, i); db.exec('COMMIT'); return performance.now() - t; }).sort((a, b) => a - b); console.log(label.padEnd(30), 'median', each[each.length >> 1].toFixed(1), '99%', each[Math.floor(each.length * .99)].toFixed(1), 'longest', each.at(-1).toFixed(1)); };
const holds = (w) => { const b = readFileSync(file); let n = 0; for (let i = b.indexOf(w); i >= 0; i = b.indexOf(w, i + 1)) n++; return n; };
// 200 words, all different from the second letter on, so none is cut short by the one before it
const secret = (i) => String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + (i * 7) % 26) + 'secretqq' + i;
const said = (r, i) => { const [a, b] = textOf(r); return [a, `${b} ${secret(i)}`]; };
time('a save that adds a word', rows.slice(0, 200), (r, i) => { drop.run(r.created_seq, ...textOf(r)); put.run(r.created_seq, ...said(r, i)); });
console.log('in the file:', holds('secretqq'));
time('a save that takes it out', rows.slice(0, 100), (r, i) => { drop.run(r.created_seq, ...said(r, i)); put.run(r.created_seq, ...textOf(r)); });
time('a delete', rows.slice(100, 200), (r, i) => { drop.run(r.created_seq, ...said(r, i + 100)); });
console.log('in the file after both:', holds('secretqq'));
time('saves of entries, no change', rows.slice(200), (r) => { drop.run(r.created_seq, ...textOf(r)); put.run(r.created_seq, ...textOf(r)); });
console.log('checks out:', (() => { try { db.exec("INSERT INTO words(words) VALUES('integrity-check')"); return 'yes'; } catch (e) { return e.message; } })(), (statSync(file).size / 1e6).toFixed(0), 'MB');
db.close();
