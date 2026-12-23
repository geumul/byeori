// Usage: node probe-paste.mjs <sallimmang checkout with src/paste.ts>. Cells people really paste, and sizes. Needs nothing.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
const src = resolve(process.argv[2], 'src');
const { openStore } = await import(join(src, 'store.ts'));
const { createType, changeType } = await import(join(src, 'types.ts'));
const { createEntry, deleteEntry } = await import(join(src, 'entries.ts'));
const { readPaste, addPaste, cellsOf } = await import(join(src, 'paste.ts'));
const store = openStore(join(mkdtempSync(join(tmpdir(), 'paste-')), 'd.sqlite'));
const f = (label, kind = 'text', extra = {}) => ({ label, kind, required: false, ...extra });
const make = (label, fields) => { const r = createType(store, { label, fields }); if (!r.ok) throw new Error(JSON.stringify(r)); return r.type; };
const person = make('Person', [f('Name', 'text', { required: true })]);
for (const name of ['Ana Kim', 'Bo', 'bo']) createEntry(store, 'person', { name });
let recipe = make('Recipe', [f('Title'), f('Made on', 'date'), f('Price', 'number'), f('Vegan', 'yes_no'),
  f('Size', 'choice', { choices: [{ label: 'M', key: 'medium' }, { label: 'm', key: 'metre' }, { label: 'Extra large' }] }), f('Cook', 'reference', { target: 'person' })]);
const say = (what, text) => {
  let r; try { r = readPaste(store, recipe, text); } catch (e) { r = { THREW: e.message }; }
  console.log(`\n# ${what}\n  ${r.ok ? JSON.stringify(r.rows.map((x) => x.data)) : r.THREW ? 'THREW ' + r.THREW : r.problems.join('\n  ')}`);
};
say('choices that differ by case: M then m', 'Title\tSize\na\tM\nb\tm');
say('header with a line break in it (Excel quotes it)', '"Made\non"\tTitle\n2026-01-02\tSoup');
say('header with a no-break space', 'Made on\tTitle\n2026-01-02\tSoup');
say('reference with two spaces', 'Title\tCook\na\tAna  Kim');
say('reference by other case', 'Title\tCook\na\tBO\nb\tana kim');
say('choice with a no-break space', 'Title\tSize\na\tExtra large');
for (const n of ['-', '₩ -', '(1,000)', '₩-1,000', '-₩1,000', '−5', '1.234', '1.234,50', '1 234', '12,00', '-0', '007', '1e5', '₩12,000원', '0.1234567890123456789', '#REF!', '１２'])
  say(`number ${n}`, `Title\tPrice\na\t${n}`);
for (const d of ['2026-3/7', '2026.3.7', '26-03-07', '2026-03-07 00:00', '2026년 3월 7일 토요일', '2026-03-07(토)', '46380', '0000-01-01']) say(`date ${d}`, `Title\tMade on\na\t${d}`);
for (const y of ['Y', 'O', '예', '1', '☑']) say(`yes ${y}`, `Title\tVegan\na\t${y}`);
say('row with more cells than names', 'Title\na\tstray\n');
say('proto field', '__proto__\nx');
say('null byte and half an emoji', 'Title\na\0b\n\ud83d');

const id = randomUUID();
console.log('\n# add, delete both, same confirm again');
console.log(' ', JSON.stringify(addPaste(store, 'recipe', 'Title\na\nb', id)));
for (const e of [...store.allEntries('recipe')]) deleteEntry(store, 'recipe', e.id, e.version, 'every');
console.log(' ', JSON.stringify(addPaste(store, 'recipe', 'Title\na\nb', id)));
console.log('# shorter paste, then the longer one, same id:', JSON.stringify(addPaste(store, 'recipe', 'Title\na\nb\nc', id)));

console.log('\n# sizes');
const time = (what, fn) => { const t = performance.now(); let out; try { out = fn(); } catch (e) { out = 'THREW ' + e.message; } console.log(`  ${what}: ${Math.round(performance.now() - t)} ms, ${typeof out === 'string' ? out : JSON.stringify(out).slice(0, 160)}`); };
time('3,000 rows', () => addPaste(store, 'recipe', 'Title\tCook\n' + Array.from({ length: 3000 }, (_, i) => `r${i}\tBo`).join('\n'), randomUUID()));
for (const mb of [1, 4, 8, 16]) time(`${mb} MB, unclosed quote`, () => `${cellsOf('"' + 'a\n'.repeat(mb * 5e5)).length} rows`);
for (const mb of [1, 4]) time(`${mb} MB, every cell starts with a quote`, () => `${cellsOf('"a\t'.repeat(mb * 3.3e5)).length} rows`);
for (const mb of [1, 4]) time(`${mb} MB, "" cells`, () => `${cellsOf('""\n'.repeat(mb * 3.3e5)).length} rows`);
for (const mb of [0.1, 0.2, 0.4]) time(`${mb} MB, quoted pair spanning tabs`, () => `${cellsOf(('"' + '""\t'.repeat(1)).repeat(mb * 2.5e5)).length} rows`);
time('200,000 columns', () => readPaste(store, recipe, Array.from({ length: 200000 }, (_, i) => `c${i}`).join('\t') + '\nx'));
time('5,000 columns x 200 rows, none named', () => readPaste(store, recipe, 'Title' + '\t'.repeat(5000) + '\n' + ('a' + '\t'.repeat(4999) + 'x\n').repeat(200)));
for (let i = 0; i < 20000; i++) store.createEntry('person', { name: `p${i}` });
time('reference to 20,000 people, 3,000 rows', () => { const r = readPaste(store, recipe, 'Title\tCook\n' + Array.from({ length: 3000 }, (_, i) => `r${i}\tp${i}`).join('\n')); return `${r.ok} ${r.rows?.length ?? r.problems}`; });
