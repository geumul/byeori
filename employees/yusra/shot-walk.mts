import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { addPublished, addWaiting } from './src/publishing.ts';
import { addPerson, makeLink, setPassword } from './src/people.ts';
import { chromium } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'shot-')), 'd.sqlite'));
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
must(createType(store, { label: 'Writer', fields: [{ label: 'Name', kind: 'text', required: true }] }));
must(createType(store, { label: 'Article', publishing: true, fields: [
  { label: 'Headline', kind: 'text', required: true },
  { label: 'Story', kind: 'rich_text', required: false },
  { label: 'Photo', kind: 'picture', required: false },
  { label: 'Section', kind: 'choice', required: false, choices: [{ label: 'Harbour' }, { label: 'Weather' }, { label: 'Town' }, { label: 'Food' }] },
  { label: 'Writer', kind: 'reference', required: false, target: 'writer' },
] }));
must(createType(store, { label: 'Event', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Starts', kind: 'date_time', required: false }] }));
const person = async (name: string) => { const a = must(addPerson(store, { name, kind: 'editor' })); const id = a.person.id; makeLink(store, id, null, 'secret' + id); must(await setPassword(store, 'secret' + id, 'a long password')); return { person: id, name }; };
const sam = await person('Sam'), jo = await person('Jo');
must(createEntry(store, 'event', { name: 'Lantern walk', starts: '2026-12-27T17:00' }, undefined, jo));
must(createEntry(store, 'event', { name: 'Harbour meeting', starts: '2027-01-05T19:00' }, undefined, jo));
const w = (name: string) => must(createEntry(store, 'writer', { name })).entry.id;
const priya = w('Priya Raman'), tom = w('Tom Okafor'), nell = w('Nell Byrne');
const key = (label: string) => store.getType('article')!.fields.find((f) => f.key === 'section')!.choices!.find((c) => c.label === label)!.key;
const art = (headline: string, section: string, writer: string, by = jo) => must(addPublished(store, 'article', { headline, section: key(section), writer }, undefined, by));
art('The fish market moves indoors for winter', 'Town', tom);
art('A recipe for the ugly end of the catch', 'Food', nell);
art('Lantern walk sets off from the lifeboat station', 'Town', priya);
art('Ferry timetable changes on Monday', 'Harbour', tom, sam);
art('Gale warning for Friday afternoon', 'Weather', priya, sam);
must(addWaiting(store, 'article', { headline: 'What the harbour master keeps in the drawer', section: key('Harbour'), writer: nell }, undefined, sam));
must(addWaiting(store, 'article', { headline: 'Who paints the lifeboat', section: key('Town'), writer: tom }, undefined, jo));
const main = must(addPublished(store, 'article', {
  headline: 'Nets come ashore ahead of Friday\'s storm', section: key('Harbour'), writer: priya,
  story: 'Most of the small boats were tied up by four o\'clock, and the quay spent the evening **stacked with nets**.\n\n## What\'s shut\n\n- The north slipway, until Friday\n- The ferry ticket office, Friday only\n\nThe harbour office says it will look again at [noon on Friday](https://example.com/notice).',
}, undefined, sam));

const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: Number(process.argv[2] ?? 520), height: 900 }, baseURL: base, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const press = async (name: string) => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForLoadState(); await page.waitForTimeout(900); };
await page.goto('/admin/login');
await page.fill('[name=name]', 'Sam');
await page.fill('[type=password]', 'a long password');
await press('Log in');
await page.goto(`/admin/types/article/entries/${main.id}`);
await page.waitForTimeout(500);
await page.locator('input[type=file]').setInputFiles('../shot/1.jpg');
const desc = page.getByLabel(/description|Describe|What.s in/i).first();
await desc.fill('A fishing boat piled with nets in the harbour');
await press('Publish');
console.log((await page.locator('main').innerText()).slice(0, 600));
await page.goto(`/admin/types/article/entries/${main.id}`); await page.waitForTimeout(800);
await page.evaluate('document.activeElement && document.activeElement.blur(); scrollTo(0,0)');
await page.screenshot({ path: '../shot/form.png', fullPage: true });
await page.goto('/admin'); await page.waitForTimeout(800);
await page.evaluate('document.activeElement && document.activeElement.blur(); scrollTo(0,0)');
await page.screenshot({ path: '../shot/list.png', fullPage: true });
await browser.close(); await app.close();
