// node employees/yusra/seed.mts <db> — a kitchen's worth of data through the real rules
const repo = process.env.REPO ?? '/home/runner/work/byeori/byeori/work/sallimmang';
const { openStore } = await import(`${repo}/src/store.ts`);
const { createType } = await import(`${repo}/src/types.ts`);
const { createEntry } = await import(`${repo}/src/entries.ts`);
const { createToken } = await import(`${repo}/src/tokens.ts`).catch(() => ({ createToken: undefined }));
const store = openStore(process.argv[2]!);
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const f = (label: string, kind: string, required = false, more: object = {}) => ({ label, kind, required, ...more });
must(createType(store, { label: 'Person', fields: [f('Name', 'text', true), f('Phone', 'text'), f('Birthday', 'date')] }));
must(createType(store, { label: 'Recipe', fields: [
  f('Title', 'text', true), f('Cook time', 'number'), f('Method', 'long_text'), f('Vegetarian', 'yes_no'),
  f('Course', 'choice', false, { choices: [{ label: 'Starter' }, { label: 'Main' }, { label: 'Side' }, { label: 'Dessert' }] }),
  f('From', 'reference', false, { target: 'person' }),
] }));
must(createType(store, { label: 'Event', fields: [f('Title', 'text', true), f('Date', 'date', true), f('Place', 'text'), f('About', 'long_text')] }));
const people = ['Ana Ribeiro', 'Min-jun Park', 'Fatima al-Sayed'].map((n) => must(createEntry(store, 'person', { name: n, phone: '010 5550 1234' })).entry.id);
const dishes = ['Kimchi stew', 'Dal with brown butter', 'Lemon tart', 'Cucumber salad', 'Braised short ribs for a very long table of hungry people, the slow way', 'Flatbread', 'Miso aubergine', 'Rice pudding', 'Soup', 'Soup'];
dishes.forEach((t, i) => must(createEntry(store, 'recipe', { title: t, cook_time: 15 + i * 10, method: 'Chop.\nCook.\nEat.', vegetarian: i % 2 === 0, course: ['main', 'main', 'dessert', 'side'][i % 4], from: people[i % 3] })));
store.close();
