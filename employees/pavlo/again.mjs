// #367: "Publish it again?" says whose unfinished changes go back with it.
//   sallimmang on an empty file, :3000, password harbour-admin-pw; real.mjs next to it
import { setUp } from './real.mjs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const BASE = 'http://127.0.0.1:3000';
const f = (key, label, kind, more = {}) => ({ key, label, kind, ...more });
const token = await setUp([{ key: 'article', label: 'Article', publishing: true, fields: [f('headline', 'Headline', 'text', { required: true }), f('standfirst', 'Standfirst', 'long_text'), f('body', 'Body', 'long_text')] }], 8);
const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = `${BASE}/api/types/article/entries`;
const browser = await chromium.launch({ channel: 'chrome' });
const press = async (p, name) => { await p.getByRole('button', { name, exact: true }).first().click(); await p.waitForTimeout(900); };
const page = async () => (await browser.newContext()).newPage();
const owner = await page();
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await owner.press('input[type=password]', 'Enter'); await owner.waitForURL(/\/admin$/);
async function editor(name) {
  await owner.goto(`${BASE}/admin/people`);
  await owner.getByLabel('Name', { exact: true }).fill(name);
  await press(owner, await owner.getByRole('button', { name: /Add|Make/ }).first().innerText());
  const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.locator('body').innerHTML())[0];
  const p = await page();
  await p.goto(BASE + link);
  for (const box of await p.locator('input[type=password]').all()) await box.fill(`correct horse ${name}`);
  await p.locator('main button').first().click(); await p.waitForTimeout(900);
  return p;
}
const ana = await editor('Ana'), ben = await editor('Ben'), carys = await editor('Carys');
async function story(label, waiting) {
  const { id } = await (await fetch(api, { method: 'POST', headers: auth, body: JSON.stringify({ data: { headline: `${label}: councillor took ferry money`, standfirst: 'A source says cash changed hands.', body: 'The claim a lawyer wants gone.' } }) })).json();
  const entry = `${BASE}/admin/types/article/entries/${id}`;
  await owner.goto(entry);
  if (await owner.getByRole('button', { name: 'Publish', exact: true }).count()) await press(owner, 'Publish');
  await owner.goto(entry);
  await owner.getByRole('link', { name: 'Unpublish', exact: true }).or(owner.getByRole('button', { name: 'Unpublish', exact: true })).first().click(); await owner.waitForTimeout(900);
  await press(owner, 'Unpublish');
  for (const [who, box, text] of waiting) { await who.goto(entry); await who.fill(`[name=f_${box}]`, text); await press(who, "Save, don't publish"); }
  await ben.goto(entry);
  await ben.fill('[name=f_body]', 'Questions have been asked about the ferry contract.');
  await press(ben, 'Publish');
  console.log(`\n=== ${label}\n`, await ben.locator('main').innerText());
  const tied = await ben.locator('main button').evaluateAll((b) => b.map((x) => `${x.innerText} -> ${x.getAttribute('aria-describedby') ? x.getAttribute('aria-describedby').split(' ').map((i) => document.getElementById(i)?.innerText).join(' | ') : '-'}`));
  console.log('buttons:', tied);
  await ben.screenshot({ path: `${label}.png`, fullPage: true });
  return { id, entry };
}
await story('nothing-waiting', []);
const one = await story('anas-standfirst', [[ana, 'standfirst', 'HALF DONE: second source to confirm']]);
await press(ben, 'Publish');
console.log('after pressing:', (await ben.locator('main').innerText()).slice(0, 300));
console.log('site:', (await (await fetch(`${api}/${one.id}`, { headers: auth })).json()).data);
await story('two-people', [[ana, 'headline', 'HALF DONE headline'], [carys, 'standfirst', 'HALF DONE standfirst']]);
await story('mine', [[ben, 'standfirst', 'my own half line']]);
await story('mine-and-anas', [[ben, 'headline', 'my own headline'], [ana, 'standfirst', 'HALF DONE']]);
// Ana saves after Ben's page was drawn
const late = await story('late', []);
await ana.goto(late.entry); await ana.fill('[name=f_standfirst]', 'HALF DONE, saved after Ben was asked'); await press(ana, "Save, don't publish");
await press(ben, 'Publish');
console.log('Ben presses the old page:', (await ben.locator('main').innerText()).slice(0, 900));
console.log('site:', (await (await fetch(`${api}/${late.id}`, { headers: auth })).json()));
// the plain Publish on an unpublished entry, nothing typed
await ben.goto(one.entry);
await browser.close();
