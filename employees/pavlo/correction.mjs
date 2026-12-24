// A correction to a published story while somebody's rewrite of it is waiting (#356, #357).
//   node correction.mjs     sallimmang on an empty file, :3000, password harbour-admin-pw; real.mjs next to it
import { setUp } from './real.mjs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const BASE = 'http://127.0.0.1:3000';
const f = (key, label, kind, more = {}) => ({ key, label, kind, ...more });
const token = await setUp([{ key: 'article', label: 'Article', publishing: true, fields: [f('headline', 'Headline', 'text', { required: true }), f('body', 'Body', 'rich_text')] }]);
const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = `${BASE}/api/types/article/entries`;
const { id } = await (await fetch(api, { method: 'POST', headers: auth, body: JSON.stringify({ data: { headline: 'Ferry fares rise on Monday', body: 'A single crossing will cost £45, up from £4.\n\nThe timetable stays.' } }) })).json();
const entry = `${BASE}/admin/types/article/entries/${id}`;
const browser = await chromium.launch({ channel: 'chrome' });
const press = async (p, name) => { await p.getByRole('button', { name, exact: true }).first().click(); await p.waitForTimeout(900); };
const follow = async (p, name) => { await p.getByRole('link', { name }).first().click(); await p.waitForLoadState('load'); };
const says = async (p, who) => console.log(`--- ${who}\n`, (await p.locator('main').innerText()).replace(/Heading\n[\s\S]*?Quote\n+/, ''));
const site = async (l) => console.log(`[site] ${l}:`, (await (await fetch(`${api}/${id}`, { headers: auth })).json()).data.body.replace(/\n+/g, ' / '));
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
const ana = await editor('Ana'), ben = await editor('Ben');
await ana.goto(entry);
await ana.locator('[contenteditable=true] p').last().click(); await ana.keyboard.press('End'); await ana.keyboard.press('Enter');
await ana.keyboard.type('TK ask the harbour master why.'); await press(ana, "Save, don't publish");
await ben.goto(entry); await says(ben, 'Ben opens it');
await follow(ben, 'Throw away waiting changes'); await press(ben, 'Throw them away');
await ben.locator('[contenteditable=true] p').first().evaluate((el) => { el.textContent = el.textContent.replace('£45', '£4.50'); el.closest('[contenteditable]').dispatchEvent(new InputEvent('input', { bubbles: true })); });
await press(ben, 'Publish'); await site('Ben published');
await ana.goto(entry); await says(ana, 'Ana opens it');
await follow(ana, 'Earlier saves'); await press(ana, 'Bring back'); await says(ana, 'Ana brings it back');
await says(ana, 'and the line after bringing back is above'); await press(ana, 'Publish'); await says(ana, 'Ana publishes'); await site('after Ana');
await browser.close();
