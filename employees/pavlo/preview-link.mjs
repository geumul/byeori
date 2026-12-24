// #248 piece 2: an editor gets from the story to the preview page by the link.
//   node preview-link.mjs before    (old release, empty file, :3000)     node preview-link.mjs after   (new one, same file)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { setUp } from './real.mjs';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const BASE = 'http://127.0.0.1:3000';
const f = (key, label, kind, more = {}) => ({ key, label, kind, ...more });
if (process.argv[2] === 'before') {
  const token = await setUp([{ key: 'article', label: 'Article', publishing: true, fields: [f('headline', 'Headline', 'text', { required: true }), f('body', 'Body', 'rich_text')] }]);
  const res = await fetch(`${BASE}/api/types/article/entries`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ data: { headline: 'Sea wall to close', body: 'The wall shuts on Monday.' } }) });
  writeFileSync('story', (await res.json()).id);
  process.exit(0);
}
const id = readFileSync('story', 'utf8');
const browser = await chromium.launch({ channel: 'chrome' });
const press = (p, loc) => Promise.all([p.waitForNavigation(), loc.click()]);
const owner = await (await browser.newContext()).newPage();
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await press(owner, owner.getByRole('button', { name: 'Log in' }));
await owner.goto(`${BASE}/admin/tokens`);
await owner.getByLabel('Name').first().fill('preview page'); await owner.getByLabel(/^Preview/).check(); await owner.locator('input[name=types][value=article]').check();
await press(owner, owner.getByRole('button', { name: 'Make token' }));
const token = await owner.evaluate(() => (document.querySelector('main').innerHTML.match(/[A-Za-z0-9_-]{32,}/g) ?? []).find((s) => !s.includes('-') || s.length > 36));
// the README's page, their names
let code = /### A preview page[\s\S]*?```js\n([\s\S]*?)```/.exec(readFileSync('sallimmang/README.md', 'utf8'))[1];
code = code.replace('types/recipe/', 'types/article/').replaceAll('data.title', 'data.headline').replace('html?.method', 'html?.body').replace('data.method', 'data.body');
writeFileSync('preview.mjs', code);
const server = spawn('node', ['preview.mjs'], { env: { ...process.env, PREVIEW_TOKEN: token, PREVIEW_LOGIN: 'editors:a-long-password' }, stdio: 'inherit' });
// an editor, not the owner
await owner.goto(`${BASE}/admin/people`);
await owner.getByLabel('Name').first().fill('Priya'); await press(owner, owner.getByRole('button', { name: /Add|Make/ }).first());
const invite = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
const ctx = await browser.newContext({ viewport: { width: 375, height: 700 }, httpCredentials: { username: 'editors', password: 'a-long-password', origin: 'http://127.0.0.1:4000' } });
const ed = await ctx.newPage();
await ed.goto(BASE + invite);
for (const box of await ed.locator('input[type=password]').all()) await box.fill('correct horse battery');
await press(ed, ed.locator('main button').first());
const link = () => ed.getByRole('link', { name: /Preview what's saved/ });
const follow = async (what) => {
  if (!(await link().count())) return console.log(`${what}: no link`);
  const [tab] = await Promise.all([ctx.waitForEvent('page'), link().click()]);
  await tab.waitForLoadState('load');
  console.log(`${what}:`, JSON.stringify((await tab.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 110)));
  await tab.close();
};
const story = `${BASE}/admin/types/article/entries/${id}`;
await ed.goto(story); console.log('no address set, links:', await link().count());
const set = async (value) => {
  await owner.goto(`${BASE}/admin/types/article`);
  await owner.getByLabel('Preview page address').fill(value);
  await press(owner, owner.getByRole('button', { name: 'Save changes' }));
  const bad = await owner.locator('[role=alert]').first().innerText().catch(() => '');
  console.log('set', value.length > 70 ? `(${value.length} letters)` : JSON.stringify(value), '->', bad ? bad.replace(/\s+/g, ' ').slice(0, 170) : 'saved');
};
for (const v of ['127.0.0.1:4000/preview?id={id}', 'http://127.0.0.1:4000/preview', 'https:/x.example/{id}', `http://x.example/{id}?${'a'.repeat(2100)}`]) await set(v);
await set('  http://127.0.0.1:4000/preview?id={id}  ');
await ed.goto(story); await follow('published, untouched');
await ed.locator('[name=f_headline]').fill('Sea wall to close for TWO months');
await follow('typed, not saved');
console.log('  box still has it:', await ed.locator('[name=f_headline]').inputValue());
await press(ed, ed.getByRole('button', { name: "Save, don't publish", exact: true }));
await follow('saved, not published (on the page after saving)');
await ed.goto(`${BASE}/admin/types/article/entries/new`);
console.log('new, before saving:', (await ed.locator('main').innerText()).split('\n').find((l) => /preview/i.test(l)));
await ed.locator('[name=f_headline]').fill('Ferry back on Friday');
await press(ed, ed.getByRole('button', { name: "Save, don't publish", exact: true }));
await follow('new, saved once');
console.log('sideways scroll at 375:', await ed.evaluate(() => document.documentElement.scrollWidth));
server.kill();
await browser.close();
