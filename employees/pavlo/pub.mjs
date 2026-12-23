// The newsroom turns on saving without publishing, on their 60,000 articles, and works with it.
//   node pub.mjs     sallimmang on BASE with Harbour Press after upgrade.mjs (editors "Editor N" / "correct horse N-1")
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const open = async () => { const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.setDefaultTimeout(60000); return p; };
const text = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
const login = async (name, password) => { const p = await open(); await p.goto(`${BASE}/admin/login`); if (name) await p.fill('[name=name]', name); await p.fill('[name=password]', password); await p.press('[name=password]', 'Enter'); await p.waitForURL(/\/admin(\/.*)?$/); return p; };
const timed = async (label, f) => { const s = Date.now(); await f(); console.log(`-- ${label}: ${Date.now() - s} ms`); };

const owner = await login('', 'harbour-admin-pw');
await owner.goto(`${BASE}/admin/types/article`);
const box = owner.getByLabel('Let people save without publishing');
if (!(await box.isChecked())) {
  await box.check();
  await timed('tick publishing on Article', () => Promise.all([owner.waitForNavigation(), owner.locator('form[action="/admin/types/article"] button.main').click()]));
  console.log((await text(owner)).slice(0, 200));
}

const token = await (async () => {
  await owner.goto(`${BASE}/admin/tokens`);
  await owner.locator('[name=name]').fill(`wire ${Date.now()}`);
  await owner.locator('[name=access]').first().evaluate((e) => { if (e.tagName === 'SELECT') e.value = 'read+write'; });
  const rw = owner.locator('input[name=access][value="read+write"]'); if (await rw.count()) await rw.check();
  await owner.locator('input[name=types][value=article]').check();
  await Promise.all([owner.waitForNavigation(), owner.locator('form[action="/admin/tokens"] button').last().click()]);
  return /[A-Za-z0-9_-]{40,}/.exec(await owner.locator('main').innerHTML())[0];
})();
const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = async (path, init) => (await fetch(`${BASE}/api/types/article/entries${path}`, { ...init, headers: auth })).json();
const list = (await api('?limit=10')).entries;
const [one, two] = [list[6], list[7]];

const ana = await login('Editor 1', 'correct horse 0');
const bo = await login('Editor 3', 'correct horse 2');
const at = (e) => `${BASE}/admin/types/article/entries/${e.id}`;

// Ana works on a live story and keeps it back.
await timed('open an article', () => ana.goto(at(one)));
console.log('buttons:', (await ana.locator('main button').allInnerTexts()).join(' / '));
await ana.getByLabel('Title', { exact: false }).first().fill('Ferry timetable: DRAFT rewrite');
await timed("save, don't publish", () => Promise.all([ana.waitForNavigation(), ana.getByRole('button', { name: 'Save, don’t publish' }).or(ana.getByRole('button', { name: "Save, don't publish" })).click()]));
console.log((await text(ana)).slice(0, 250));
console.log('the website still has:', (await api(`/${one.id}`)).data.headline);

// Meanwhile a script corrects the standfirst and the headline of the same story, live.
const now = await api(`/${one.id}`);
const patched = await api(`/${one.id}`, { method: 'PATCH', body: JSON.stringify({ version: now.version, data: { standfirst: 'Correction: sailings start Tuesday, not Monday.' } }) });
console.log('script patch:', patched.data?.standfirst ?? patched.error.message);
await ana.reload();
console.log('Ana after the script:', (await text(ana)).slice(0, 700));
await ana.screenshot({ path: 'pub-ana.png', fullPage: false });
await timed('publish', () => Promise.all([ana.waitForNavigation(), ana.getByRole('button', { name: 'Publish', exact: true }).click()]));
console.log((await text(ana)).slice(0, 300));
const out = await api(`/${one.id}`);
console.log('live now:', out.data.headline, '|', out.data.standfirst);

// The chief editor at five o'clock: what is still waiting, and whose?
for (const [i, e] of [...(await api('?limit=60')).entries.slice(10, 40)].entries()) {
  const who = i % 2 ? ana : bo;
  await who.goto(at(e));
  await who.getByLabel('Standfirst').fill(`Held back ${i}`);
  await Promise.all([who.waitForNavigation(), who.getByRole('button', { name: /Save, don.t publish/ }).click()]);
}
await timed('article list with 30 waiting', () => owner.goto(`${BASE}/admin/types/article/entries`));
console.log((await text(owner)).slice(0, 300));
await timed('Show them', () => Promise.all([owner.waitForNavigation(), owner.getByRole('link', { name: 'Show them' }).click()]));
console.log(owner.url().replace(BASE, ''), (await text(owner)).slice(0, 900));
await owner.screenshot({ path: 'pub-waiting.png', fullPage: false });
await owner.goto(`${BASE}/admin`);
console.log('front page of the admin:', (await text(owner)).slice(0, 400));
await browser.close();
