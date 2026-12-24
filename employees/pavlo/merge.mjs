// "The same writer is in twice, make them one" (#276, #277, #278). Leaves unpublished work lying about, moves the
// published stories by script, deletes the spare writer, and says whether anything was silently blanked.
//   node merge.mjs      sallimmang on BASE with Harbour Press; run from a folder where ./sallimmang is the release
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext()).newPage();
const press = (name) => Promise.all([page.waitForNavigation(), page.getByRole('button', { name, exact: true }).first().click()]);
const said = async () => (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
await page.goto(`${BASE}/admin/login`);
await page.fill('[name=password]', process.env.PASSWORD ?? 'harbour-admin-pw');
await press('Log in').catch(async () => { await page.press('[name=password]', 'Enter'); await page.waitForURL(/\/admin$/); });
await page.goto(`${BASE}/admin/types/article`);
const box = page.getByLabel('Let people save without publishing');
if (!(await box.isChecked())) { await box.check(); await Promise.all([page.waitForNavigation(), page.locator('form[action="/admin/types/article"] button.main').click()]); }
await page.goto(`${BASE}/admin/tokens`);
await page.locator('[name=name]').fill(`merge ${Date.now()}`);
const rw = page.locator('input[name=access][value="read+write"]'); if (await rw.count()) await rw.check();
for (const t of ['article', 'person']) await page.locator(`input[name=types][value=${t}]`).check();
await Promise.all([page.waitForNavigation(), page.locator('form[action="/admin/tokens"] button').last().click()]);
const token = /[A-Za-z0-9_-]{40,}/.exec(await page.locator('main').innerHTML())[0];
const api = async (path, init) => { const r = await fetch(`${BASE}/api/types/${path}`, { ...init, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' } }); return r.status === 204 ? { status: 204 } : { status: r.status, ...(await r.json()) }; };
const all = async (q) => { const out = []; let next = ''; do { const r = await api(`${q}${q.includes('?') ? '&' : '?'}limit=200${next ? `&cursor=${next}` : ''}`); out.push(...r.entries); next = r.next; } while (next); return out; };

const names = Map.groupBy(await all('person/entries'), (p) => p.data.name);
let dupe, keep, theirs;
for (const [a, b] of [...names.values()].filter((g) => g.length === 2)) {
  const n = await all(`article/entries?data.writer=${b.id}`);
  if (n.length > 5) { [keep, dupe, theirs] = [a, b, n]; break; }
}
console.log('merging', dupe.data.name, theirs.length, 'articles');

// unpublished work: a change that picks the spare writer on somebody else's story, and a reporter's draft
const story = (await api(`article/entries?data.writer=${keep.id}&limit=1`)).entries[0];
const writer = () => page.locator('fieldset', { hasText: 'Writer' }).first();
const pickDupe = async () => { const box = writer(); for (let n = 0; n < 2; n++) { const change = box.getByRole('button', { name: 'Change Writer' }); if (await change.isVisible()) await change.click(); await box.locator('input[aria-label="Writer"]').fill(dupe.data.name); await box.locator('ul li button').nth(n).click(); if ((await box.locator('input[type=hidden][name=f_writer]').inputValue()) === dupe.id) return; } throw new Error('spare writer not offered'); };
await page.goto(`${BASE}/admin/types/article/entries/${story.id}`);
await pickDupe(); await press("Save, don't publish");
await page.goto(`${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`);
await page.locator('[name=f_headline]').fill('Draft: what the harbour budget means for you');
await pickDupe(); await press("Save, don't publish");

let s = Date.now();
for (const e of theirs) await api(`article/entries/${e.id}`, { method: 'PATCH', body: JSON.stringify({ version: e.version, data: { writer: keep.id } }) });
console.log('script moved', theirs.length, 'in', Date.now() - s, 'ms; still sees', (await all(`article/entries?data.writer=${dupe.id}`)).length);
const gone = await api(`person/entries/${dupe.id}?version=${dupe.version}`, { method: 'DELETE' });
console.log('delete the spare writer:', gone.status, gone.error?.message ?? '(went through, #276 is NOT fixed)');
if (gone.status === 204) {
  await page.goto(`${BASE}/admin/types/article/entries/${story.id}`);
  console.log((await said()).match(/(The one you picked|Apps still get)[^|]*/g));
  await press('Publish');
  console.log('live writer after Publish:', (await api(`article/entries/${story.id}`)).data.writer, 'was', keep.id);
}
if (gone.status !== 204) {
  // finish the job by hand: what the writer's page offers
  await page.goto(`${BASE}/admin/types/person/entries/${dupe.id}`);
  console.log('writer page:', (await said()).match(/[^|]*under Writer[^|]*/g));
  await page.getByRole('link', { name: /^Show (it|them)$/ }).click(); await page.waitForLoadState();
  const links = await page.locator('main ul li a[href*="/admin/types/article/entries/"]').evaluateAll((a) => a.map((x) => x.href));
  console.log('to move by hand:', links.length);
  for (const href of links) {
    await page.goto(href);
    await writer().getByRole('button', { name: 'Change Writer' }).click();
    await writer().locator('input[aria-label="Writer"]').fill(keep.data.name);
    await writer().locator('ul li button').filter({ hasText: keep.data.name }).first().click();
    await press("Save, don't publish");
    console.log('  saved:', (await said()).match(/(Not published|Saved|Apps still get|Nothing)[^|]*/g)?.slice(0, 3));
  }
  const g = await api(`person/entries/${dupe.id}?version=${dupe.version}`, { method: 'DELETE' });
  console.log('delete now:', g.status, g.error?.message ?? '');
}
await browser.close();
