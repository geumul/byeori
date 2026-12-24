import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module';
const co = resolve(process.argv[2]); const m = (f) => import(`${co}/src/${f}`); const pw = createRequire(`${co}/package.json`)('playwright-core');
const { buildApp } = await m('app.ts'); const { openStore } = await m('store.ts'); const { createEntry } = await m('entries.ts');
const store = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'q-')), 'a.db')); const f = (key, label, kind) => ({ key, label, kind, required: false, hidden: false });
store.createType({ key: 'art', label: 'Article', fields: [f('title', 'Title', 'text'), f('body', 'Body', 'rich_text')], publishing: true });
const app = buildApp({ store, password: 'pw', wrongGuessDelayMs: 0 }); const base = await app.listen({ port: 0, host: '127.0.0.1' });
const b = await pw.chromium.launch({ channel: 'chrome' }); const p = await (await b.newContext({ baseURL: base })).newPage(); p.setDefaultTimeout(5000);
await p.goto('/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button.main, main button'); await p.waitForURL('**/admin');
const body = 'The ferry is £45 each way.\n\nIt runs all year.';
for (const [how, button] of [['Save, then Publish', 'two'], ['Publish straight away', 'one']]) {
  const made = createEntry(store, 'art', { title: 'Ferry', body }); const id = made.entry.id; const at = `/admin/types/art/entries/${id}`;
  const type = async (t) => { await p.click('.box p:last-child'); await p.keyboard.press('End'); await p.keyboard.type(t); await p.waitForTimeout(300); };
  const says = () => p.evaluate(() => document.querySelector('main').innerText.split('\n').filter((l) => /apps|publish|chang/i.test(l)).join(' | '));
  await p.goto(at); await type(' TK rewrite.'); await p.click('button:has-text("Save, don\'t publish")'); await p.waitForLoadState();
  // Ben's correction, the way a script does it today: straight on what's published.
  const now = store.getEntry('art', id); store.updateEntry('art', id, now.version, { ...now.data, body: body.replace('£45', '£4.50') });
  await p.goto(at); console.log(`\n${how}\n  opened after the fix: ${await says()}`);
  await type(' One more word.');
  if (button === 'two') { await p.click('button:has-text("Save, don\'t publish")'); await p.waitForLoadState(); console.log('  saved: ' + (await says())); }
  await p.click('button:text-is("Publish")'); await p.waitForLoadState(); await p.waitForTimeout(300);
  console.log('  after Publish: ' + (await says())); console.log('  apps get: ' + JSON.stringify(store.getEntry('art', id).data.body));
}
await b.close(); await app.close(); process.exit(0);
