import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { chromium } from 'playwright-core';

mkdirSync('../walk', { recursive: true });
const store = openStore(join(mkdtempSync(join(tmpdir(), 'set-')), 'd.sqlite'));
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
must(createType(store, { label: 'Article', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Web address', kind: 'text', required: false }] }));
for (const [t, a] of [['Council meeting moves', 'council'], ['Council again', 'council'], ['Budget', 'budget '], ['Budget two', 'budget']]) must(createEntry(store, 'article', { title: t, web_address: a }));
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base })).newPage();
let n = 0;
async function look(name: string) {
  n++;
  const w = await page.evaluate('document.documentElement.scrollWidth');
  const f = await page.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.id||a.textContent.slice(0,60))})()`);
  const alert = await page.evaluate(`[...document.querySelectorAll('[role=alert],[role=status]')].map(e=>e.innerText).join(' || ')`);
  console.log(`--- ${n} ${name}  w=${w} focus=${f}\n${alert}`);
  await page.screenshot({ path: `../walk/s${String(n).padStart(2, '0')}.png`, fullPage: true });
}
const press = async (button: string) => {
  const loaded = page.waitForEvent('load');
  await page.getByRole('button', { name: button, exact: true }).first().click();
  await loaded;
  await page.waitForTimeout(500);
};
const open = async (label: string) => page.evaluate((l) => {
  for (const d of document.querySelectorAll('details.field')) if (d.querySelector('summary b')?.textContent === l) (d as HTMLDetailsElement).open = true;
}, label);
const buttons = async () => console.log('buttons', await page.locator('button').allInnerTexts());

await page.goto('/admin/login');
await page.fill('[type=password]', 'pw');
await press('Log in');
await page.goto('/admin/types/article');
await buttons();
await open('Web address');
await look('type form, open');
await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
const unique = page.getByLabel('No two the same: each entry needs its own value here').nth(1);
await unique.check();
await press('Save changes');
await look('tick over doubles');

// Tick on a new field, then change the kind: the box hides.
await page.goto('/admin/new-type');
console.log(await page.evaluate(`[...document.querySelectorAll('input,select')].map(e=>e.name+':'+e.type).join(' ')`));
await buttons();
await page.screenshot({ path: '../walk/s-newtype.png', fullPage: true });
await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
await page.locator('input[name=type_label]').fill('Thing');
await page.locator('input[name=new_label_0]').fill('Code');
await page.locator('input[name*=unique]').first().check();
await page.locator('select.kind').first().selectOption('number');
console.log('unique box visible after Number:', await page.locator('input[name*=unique]').first().isVisible());
await press((await page.locator('main button.main, main button:has-text("Make")').first().innerText()));
await look('new type, unique ticked then Number');
// Notes on every kind, one long with no spaces.
must(createType(store, { label: 'Note test', fields: [
  { label: 'Headline', kind: 'text', required: true, note: 'Say what happened, in under ten words.' },
  { label: 'Source', kind: 'text', required: false, note: 'https://example.org/a-very-long-address-with-no-spaces-at-all-that-somebody-pasted-into-the-note-box-to-point-at-the-style-guide' },
  { label: 'Standfirst', kind: 'long_text', required: false, note: 'One or two sentences that sit under the headline on the site. Write it for someone who will not read further: who, what, where. No quotes, no teasing, and no “find out more”.' },
  { label: 'Body', kind: 'rich_text', required: false, note: 'The story.' },
  { label: 'Run date', kind: 'date', required: false, note: 'The day it goes on the site.' },
  { label: 'At', kind: 'date_time', required: false, note: 'Local time.' },
  { label: 'Lead', kind: 'yes_no', required: false, note: 'Yes puts it at the top.' },
  { label: 'Section', kind: 'choice', required: false, choices: [{ label: 'News' }], note: 'Ask the desk if unsure.' },
  { label: 'Writer', kind: 'reference', target: 'article', required: false, note: 'Who wrote it.' },
  { label: 'Photo', kind: 'picture', required: false, note: 'Landscape works best.' },
  { label: 'Count', kind: 'number', required: false, note: 'Words.' },
] }));
await page.goto('/admin/types/note_test/entries/new');
await look('entry form with notes');
await page.goto('/admin/types/note_test');
await open('Standfirst');
await look('type form with notes');
const note = page.locator('textarea[name*=note]').nth(2);
await note.fill('x '.repeat(160));
await press('Save changes');
await look('note too long');
await browser.close();
await app.close();
