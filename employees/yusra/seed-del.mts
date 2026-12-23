const repo = process.env.REPO!;
const { openStore } = await import(`${repo}/src/store.ts`);
const { createType, changeType } = await import(`${repo}/src/types.ts`);
const { createEntry, deleteEntry } = await import(`${repo}/src/entries.ts`);
const store = openStore(process.argv[2]!);
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const f = (label: string, kind: string, required = false, more: object = {}) => ({ label, kind, required, ...more });
must(createType(store, { label: 'Person', fields: [f('Name', 'text', true), f('Phone', 'text')] }));
must(createType(store, { label: 'Recipe', fields: [
  f('Title', 'text', true), f('Cook time', 'number'), f('Method', 'long_text'),
  f('Course', 'choice', false, { choices: [{ label: 'Main' }, { label: 'Dessert' }] }),
  f('Cook', 'reference', false, { target: 'person' }),
] }));
must(createType(store, { label: 'Event', fields: [f('Title', 'text', true), f('Place', 'text')] }));
const add = (t: string, d: object) => must(createEntry(store, t, d)).entry;
const del = (e: any, by: any = 'admin') => must(deleteEntry(store, e.type, e.id, e.version, 'every', by));
const ana = add('person', { name: 'Ana Ribeiro', phone: '010 5550 1234' });
const min = add('person', { name: 'Min-jun Park' });
add('recipe', { title: 'Kimchi stew', cook_time: 40, cook: ana.id });
const tart = add('recipe', { title: 'Lemon tart', cook_time: 55, course: 'dessert', method: 'Zest.\nBake.' });
const dal = add('recipe', { title: 'Dal', cook: min.id });
const long = add('recipe', { title: 'Averyveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryverylongwordrecipe', method: 'x'.repeat(200) });
const soup = add('recipe', { title: 'Soup "of" the day', cook_time: 5, cook: ana.id });
const supper = add('event', { title: 'Winter supper' });
del(long, { token: 'website-nightly-import-job-with-a-very-long-name-indeed', made: '2026-12-01T00:00:00.000Z' });
del(dal); del(min); del(tart, { token: 'website', made: '2026-12-01T00:00:00.000Z' }); del(soup); del(supper);
const r = store.getType('recipe')!;
must(changeType(store, 'recipe', { label: r.label, version: r.version, fields: r.fields.map((x: any) => ({ from: x.key, label: x.label, kind: x.kind, required: x.required, target: x.target,
  choices: x.choices?.filter((c: any) => c.key !== 'dessert').map((c: any) => ({ from: c.key, label: c.label })) })), removed: undefined } as any));
const e = store.getType('event')!;
must(changeType(store, 'event', { label: e.label, version: e.version, fields: e.fields.map((x: any) => ({ from: x.key, label: x.label, kind: x.kind, required: true })) } as any));
for (let i = 1; i <= 22; i++) del(add('person', { name: `Script person ${i}` }), { token: 'website', made: '2026-12-01T00:00:00.000Z' });
console.log(JSON.stringify(store.getType('recipe')!.fields.find((x: any) => x.key === 'course')));
store.close();
