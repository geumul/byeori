// Harbour Press, 16:10: a published story has to be off the site now, be fixed, and go back (#295).
//   node takedown.mjs      sallimmang running on an empty file; real.mjs next to it, BASE as there
import { createRequire } from 'node:module';
import { setUp } from './real.mjs';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const BASE = 'http://127.0.0.1:3000';
const f = (key, label, kind, more = {}) => ({ key, label, kind, ...more });
const token = await setUp([{ key: 'article', label: 'Article', publishing: true, fields: [
  f('headline', 'Headline', 'text', { required: true }), f('body', 'Body', 'rich_text'),
  f('follows', 'Follows', 'reference', { target: 'article' })] }]);
const api = async (path, body) => (await fetch(`${BASE}/api/types/article/entries${path}`, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) })).json();
const bad = await api('', { data: { headline: 'Councillor took ferry money, says source', body: 'The claim a lawyer wants gone.' } });
const next = await api('', { data: { headline: 'Ferry row: council meets tonight', follows: bad.id } });
const site = async (label) => console.log(`[site] ${label}:`, (await api(`/${bad.id}`)).data?.headline ?? 'nothing');

const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext()).newPage();
const go = async (locator) => { await locator.first().click(); await page.waitForLoadState('load'); };
const button = (name) => go(page.getByRole('button', { name, exact: true })); // exact: "Save, don't publish" holds "publish"
const link = (name) => go(page.getByRole('link', { name }));
const said = async (label) => console.log(`${label}:`, (await page.locator('main').innerText()).split('\n').filter((l) => /delet|brought|publish|points/i.test(l)).slice(0, 3).join(' / '));
const list = `${BASE}/admin/types/article/entries`;
await page.goto(`${BASE}/admin/login`);
await page.fill('input[type=password]', 'harbour-admin-pw');
await page.press('input[type=password]', 'Enter');
await page.waitForURL(/\/admin$/);
await site('published');
const remove = async () => { await page.goto(`${list}/${bad.id}`); await link('Delete this entry'); const b = page.getByRole('button', { name: 'Delete entry' }); if (await b.count()) await go(b); };
await remove(); await said('delete'); await site('after first try');
await page.goto(`${list}/${next.id}`); await page.locator('[name=f_follows]').selectOption(''); await button('Publish');
await remove(); await said('delete again'); await site('deleted');
await page.goto(`${list}/deleted`); await link(/ferry money/); await said('the deleted page'); await button('Bring back'); await said('brought back'); await site('brought back');
await page.locator('[name=f_headline]').fill('This story has been taken down');
await page.locator('[contenteditable]').first().fill('We are checking it.');
await button('Publish'); await site('holding note');
await link('Earlier saves'); await link(/^Saved /); await said('earlier save');
await browser.close();
