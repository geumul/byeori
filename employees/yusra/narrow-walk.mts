import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { chromium } from 'playwright-core';

mkdirSync('../walk', { recursive: true });
const store = openStore(join(mkdtempSync(join(tmpdir(), 'nw-')), 'd.sqlite'));
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const f = (label: string, kind: string, more: object = {}) => ({ label, kind, required: label === 'Title' || label === 'Name', ...more });
must(createType(store, { label: 'Writer', fields: [f('Name', 'text'), f('Born', 'date')] }));
must(createType(store, { label: 'Article', publishing: true, fields: [f('Title', 'text'), f('Body', 'long_text'),
  f('Writer', 'reference', { target: 'writer' }), f('Section', 'choice', { choices: [{ label: 'News' }, { label: 'Sport' }, { label: 'Weather and the sea' }] }), f('Date', 'date')] }));
must(createType(store, { label: 'Event', fields: [f('Title', 'text'), f('Starts', 'date_time'), f('Tickets from', 'date'), f('Host', 'reference', { target: 'writer' }), f('Place', 'text')] }));
must(createType(store, { label: 'Place note', fields: [f('Title', 'text')] }));
const add = (type: string, data: object) => must(createEntry(store, type, data)).entry.id as string;
const priya = add('writer', { name: 'Priya Raman' });
const kim = add('writer', { name: 'Kim Lee' });
const long = add('writer', { name: 'Bartholomew-Maximilian-Fitzgerald-Worthington-Smythe-Junior-Anyone' });
add('writer', { name: 'Storm Jameson' });
const titles = ['Storm warning for the east coast', 'Ferry times', 'After the storm', 'Lifeboat crew of the year', 'Harbour wall repairs', 'Storms ahead'];
const ids: string[] = [];
for (let i = 0; i < 30; i++) ids.push(add('article', { title: `${titles[i % 6]} ${i + 1}`, body: i % 5 === 0 ? 'A storm came in overnight.' : 'Quiet.', writer: [priya, kim, long][i % 3], section: ['news', 'sport', 'weather_and_the_sea'][i % 3], ...(i % 7 === 3 ? {} : { date: `2026-12-${String((i % 28) + 1).padStart(2, '0')}` }) }));
add('event', { title: 'Storm talk at the library', starts: '2026-12-29T18:30', tickets_from: '2026-12-01', host: priya, place: 'Library' });
add('event', { title: 'Carols', starts: '2026-12-24T17:00', host: kim, place: 'Quay' });

const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base });
const page = await ctx.newPage();
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
let n = 0;
async function look(name: string, p = page) {
  n++;
  await p.waitForTimeout(500);
  const w = await p.evaluate('document.documentElement.scrollWidth');
  const at = await p.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.id||a.textContent.slice(0,60))})()`);
  const main = (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
  console.log(`--- ${n} ${name}  w=${w} focus=${at}\n  url=${decodeURIComponent(p.url().replace(base, ''))}\n  title=${await p.title()}\n${main.slice(0, 1100)}`);
  await p.screenshot({ path: `../walk/${String(n).padStart(2, '0')}.png`, fullPage: true });
}
const go = async (fn: () => Promise<unknown>, p = page) => { const l = p.waitForEvent('load'); await fn(); await l; };
const link = (name: string | RegExp, p = page) => go(() => p.getByRole('link', { name }).first().click(), p);
const button = (name: string, p = page) => go(() => p.getByRole('button', { name, exact: true }).last().click(), p);
const fold = () => page.locator('.narrow summary').click();
const LIST = '/admin/types/article/entries';

await page.goto('/admin/login');
await page.fill('[type=password]', 'pw');
await button('Log in');

// waiting: a Kim story that's becoming Priya's, with a new title
await page.goto(`${LIST}/${ids[1]}`);
await page.selectOption('[name=f_writer], [name=writer], select >> nth=0', priya).catch((e) => console.log('select', e.message.split('\n')[0]));
await page.fill('input[type=text] >> nth=0', 'Gale warning, rewritten');
await button("Save, don't publish");

await page.goto('/admin'); await look('home');
await page.fill('#q', 'storm'); await go(() => page.keyboard.press('Enter')); await look('everything: storm');
console.log('tab after line:'); for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); console.log('  ', await page.evaluate(`document.activeElement.textContent.slice(0,80)`)); }
await link(/All Article entries/); await look('articles with storm');
await link('Look in every type'); await look('back to every type');
await page.goto('/admin/search?q=zebra+crossing'); await look('nothing');
await page.goto('/admin/search?q=carols'); await look('one type only');
await page.goto('/admin/search?q=+++'); await look('blank');
await page.goto('/admin/search?q=a+very+long+word+Bartholomew-Maximilian-Fitzgerald-Worthington-Smythe-Junior-Anyone'); await look('long words');

await page.goto(LIST); await look('list, plain');
await fold(); await look('fold open');
await page.selectOption('#by-writer', priya); await button('Find'); await look('by Priya');
await link(/Gale|Ferry/); await look('the waiting one, opened');
await go(() => page.goBack()); await look('back from entry');
await fold(); await page.selectOption('#by-section', 'sport'); await button('Find'); await look('Priya + sport: nothing?');
await page.goto(`${LIST}?data.writer=${kim}`); await look('Kim list');
await page.goto(`${LIST}?data.writer=${long}&data.section=weather_and_the_sea&data.date.from=2026-12-01&data.date.to=2026-12-31&q=storm`); await look('everything on, long name');
await link(/Stop narrowing by Writer/); await look('writer taken off');
await page.goto(LIST); await fold(); await page.fill('#from', '24/12/2026'); await button('Find'); await look('not a day');
await page.fill('#from', '2026-12-20'); await page.fill('#to', '2026-12-01'); await button('Find'); await look('backwards');
await page.goto(`${LIST}?data.date.from=2026-12-01`); await look('from only');
await page.goto(`${LIST}?data.date.from=2027-01-01`); await look('future: none');
await page.goto(`${LIST}?data.writer=nope&data.gone=x`); await look('gone things');
await page.goto(`${LIST}?q=gale`); await look('words that only wait');
// writer page lines
await page.goto(`/admin/types/writer/entries/${priya}`); await look('Priya page');
await link('Show them'); await look('Priya show them');
await page.goto(`/admin/types/writer/entries/${long}`); await look('long writer page');
await page.goto('/admin/types/event/entries'); await look('event list: two entries');
await page.goto(`/admin/types/event/entries?data.host=${priya}`); await look('event list narrowed on a short list');
await fold(); await look('event fold');

// more than a dropdown holds
for (let i = 0; i < 205; i++) add('writer', { name: `Stringer ${i + 1}` });
await page.goto(LIST); await fold(); await look('name box');
await page.fill('#by-writer', 'priya'); await go(() => page.locator('#by-writer').press('Enter')); await look('Enter in name box');
await page.fill('#by-writer', 'priya'); await button('Find Writer'); await look('Find Writer');
await page.fill('#by-writer', 'zed'); await button('Find Writer'); await look('no such name');
await page.fill('#by-writer', 'stringer'); await button('Find Writer'); await look('many names');
await page.fill('#by-writer', 'kim'); await go(() => page.keyboard.press('Enter')); await look('kim then Enter on new words');

// keyboard through the fold
await page.goto(LIST); await page.focus('#q');
const order: string[] = [];
for (let i = 0; i < 9; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(`(()=>{const a=document.activeElement; return a.tagName+':'+(a.id||a.textContent.slice(0,30))})()`) as string); }
console.log('tab order closed', order.join(' > '));
await browser.close(); await app.close(); store.close();
