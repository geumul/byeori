// node bench-import.mjs <absolute path to sallimmang>: 200 and 3,000 rows through createEntry in one transaction, same confirm twice, one bad row, one edited in between (byeori#11).
import { join } from 'node:path';
const co = process.argv[2]; const im = (f) => import(join(co, 'src', f));
const { openStore } = await im('store.ts'); const { createEntry } = await im('entries.ts'); const { createType } = await im('types.ts'); const { namesOf } = await im('entry-name.ts');
const { createHash, randomUUID } = await import('node:crypto');
const s = openStore(join(process.env.TMPDIR, `sp-${Date.now()}.db`));
console.log(createType(s, { label: 'Person', fields: [{ label: 'Name', kind: 'text', required: true }] }).ok, createType(s, { label: 'Recipe', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Minutes', kind: 'number' }, { label: 'Cook', kind: 'reference', target: 'person' }, { label: 'Method', kind: 'long_text' }] }).ok);
for (let i = 0; i < 3000; i++) createEntry(s, 'person', { name: `김 ${i}` });
const idFor = (batch, row) => { const h = createHash('sha256').update(`${batch} ${row}`).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const run = (batch, rows) => { const t = performance.now(); let bad;
  try { s.transaction(() => { const by = new Map(); const all = [...s.allEntries('person')]; namesOf(s, s.getType('person'), all, 'every').forEach((n, i) => by.set(n[0], all[i].id));
    rows.forEach((r, i) => { const got = createEntry(s, 'recipe', { ...r, cook: by.get(r.cook) ?? 'nope' }, idFor(batch, i)); if (!got.ok) { bad = `row ${i + 2}: ${got.fields.map((f) => f.message)}`; throw new Error('stop'); } }); }); } catch (e) { if (e.message !== 'stop') throw e; }
  console.log(rows.length, 'rows', Math.round(performance.now() - t), 'ms', bad ?? 'fine', '-> recipes now', s.countEntries('recipe')); };
const rows = (n) => Array.from({ length: n }, (_, i) => ({ title: `국 ${i}`, minutes: i, cook: `김 ${i % 3000}`, method: '물을 끓인다. '.repeat(100) }));
const b = randomUUID(); const r = rows(200); run(b, r); run(b, r);
const bad = rows(200); bad[150].cook = '없음'; run(randomUUID(), bad);
const e = s.getEntry('recipe', idFor(b, 7)); s.updateEntry('recipe', e.id, 1, { ...e.data, title: 'changed' }); console.log('one edited, then the same confirm again:'); run(b, r);
run(randomUUID(), rows(3000));
const text = rows(200).map((x) => Object.values(x).join('\t')).join('\n'); console.log('200 rows:', text.length, 'chars,', Buffer.byteLength(text), 'bytes as utf-8,', new URLSearchParams({ t: text }).toString().length, 'url-encoded');
