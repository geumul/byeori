// Carries a type from one sallimmang to another as JSON, using only today's rules. Shows what already works and what doesn't.
// node probe-type-file.ts <sallimmang checkout>
const root = process.argv[2];
const { openStore } = await import(root + '/src/store.ts');
const { createType, changeType } = await import(root + '/src/types.ts');
const { createEntry } = await import(root + '/src/entries.ts');
const dir = process.env.TMPDIR!;
let n = 0;
const fresh = () => openStore(`${dir}/tf-${process.pid}-${n++}.sqlite`);
type F = { key: string; label: string; kind: string; required: boolean; hidden: boolean };
const out = (t: any, withRemoved: boolean) => JSON.parse(JSON.stringify({ key: t.key, label: t.label,
  fields: t.fields.filter((f: F) => withRemoved || !f.hidden) }));
function apply(store: any, file: any) {
  const cur = store.getType(file.key);
  const fields = file.fields.filter((f: F) => !f.hidden).map((f: F) => ({
    from: cur?.fields.some((x: F) => x.key === f.key) ? f.key : undefined,
    key: f.key, label: f.label, kind: f.kind, required: f.required }));
  return cur ? changeType(store, file.key, { version: cur.version, label: file.label, fields })
             : createType(store, { key: file.key, label: file.label, fields });
}
const say = (what: string, r: any) => console.log(`- ${what}: ${r.ok ? 'ok  ' + r.type.fields.map((f: F) => f.key + (f.hidden ? '(removed)' : '') + ':' + f.kind).join(' ') : 'REFUSED ' + r.message}`);
const base = [{ label: 'Title', kind: 'text', required: true }, { label: 'Cook time', kind: 'number', required: false }];
const staging = fresh(), prod = fresh();
createType(staging, { label: 'Recipe', fields: base });
say('fresh prod', apply(prod, out(staging.getType('recipe'), false)));
const v = prod.getType('recipe').version;
say('same file again', apply(prod, out(staging.getType('recipe'), false)));
console.log('  version', v, '->', prod.getType('recipe').version);
createEntry(prod, 'recipe', { title: 'Soup', cook_time: 20 });
const change = (s: any, fields: any[]) => { const c = s.getType('recipe'); return changeType(s, 'recipe', { version: c.version, label: c.label, fields }); };
const T = { from: 'title', label: 'Title', kind: 'text', required: true };
say('staging: cook_time removed, optional servings added', change(staging, [T, { label: 'Servings', kind: 'number', required: false }]));
say('to prod, which has an entry', apply(prod, out(staging.getType('recipe'), false)));
console.log('  prod entry still holds', JSON.stringify([...prod.allEntries('recipe')][0].data));
say('staging: servings required', change(staging, [T, { from: 'servings', label: 'Servings', kind: 'number', required: true }]));
say('to prod, entry has none', apply(prod, out(staging.getType('recipe'), false)));
// a removed field the file doesn't mention
const third = fresh();
say('third machine gets visible fields only', apply(third, out(staging.getType('recipe'), false)));
const c = third.getType('recipe');
say('third: new field with staging\'s removed key', changeType(third, 'recipe', { version: c.version, label: c.label, fields: [T, { from: 'servings', label: 'Servings', kind: 'number', required: false }, { label: 'Resting', key: 'cook_time', kind: 'number', required: false }] }));
say('third -> prod', apply(prod, out(third.getType('recipe'), false)));
console.log('  prod: "Resting" on Soup is', [...prod.allEntries('recipe')][0].data.cook_time);
// key fixed on staging before first entry, after prod already has entries
const s2 = fresh(), p2 = fresh();
createType(s2, { label: 'Event', fields: [{ label: 'Tilte', kind: 'text', required: false }] });
apply(p2, out(s2.getType('event'), false));
createEntry(p2, 'event', { tilte: 'Launch' });
const e = s2.getType('event');
changeType(s2, 'event', { version: e.version, label: 'Event', fields: [{ from: 'tilte', key: 'title', label: 'Title', kind: 'text', required: false }] });
say('key fixed on staging, prod has entries', apply(p2, out(s2.getType('event'), false)));
console.log('  prod entry', JSON.stringify([...p2.allEntries('event')][0].data));
