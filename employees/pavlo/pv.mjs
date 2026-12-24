// The README's preview page, from the download, on Harbour Press's articles. node pv.mjs  (sallimmang on :3000)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
const BASE = 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const md = readFileSync(process.argv[2], 'utf8');
let code = /### A preview page[\s\S]*?```js\n([\s\S]*?)```/.exec(md)[1];
// what Harbour Press has to change: their type and field names
code = code.replace("types/recipe/", "types/article/").replaceAll('data.title', 'data.headline').replace("html?.method", "html?.body").replace('data.method', 'data.body');
writeFileSync('preview.mjs', code);
const sharp = require(new URL('./opt/8/sallimmang/node_modules/sharp', 'file://' + process.cwd() + '/').pathname);
writeFileSync('pic.jpg', await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#357' } }).jpeg().toBuffer());
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
const press = (loc) => Promise.all([p.waitForNavigation(), loc.click()]);
await p.goto(`${BASE}/admin/types/article`);
if (!(await p.getByLabel('Label', { exact: true }).evaluateAll((a) => a.some((x) => x.value === 'Photo')))) {
  await press(p.getByRole('button', { name: /Add (a )?field/ }).first());
  await p.getByLabel('Label', { exact: true }).last().fill('Photo');
  await p.getByLabel('Kind').last().selectOption({ label: 'Picture' });
  await press(p.getByRole('button', { name: 'Save changes' }));
}
await p.goto(`${BASE}/admin/tokens`);
await p.getByLabel('Name').first().fill('preview page'); await p.getByLabel(/^Preview/).check(); await p.locator('input[name=types][value=article]').check();
await press(p.getByRole('button', { name: 'Make token' }));
const token = await p.evaluate(() => (document.querySelector('main').innerHTML.match(/[A-Za-z0-9_-]{32,}/g) ?? []).find((s) => !s.includes('-') || s.length > 36));
// a new story nobody has published, with a picture
await p.goto(`${BASE}/admin/types/article/entries/new`);
await p.fill('[name=f_headline]', 'Sea wall to close for a month');
await p.locator('.box').click(); await p.keyboard.type('The wall shuts on Monday.');
await p.locator('input[type=file]').setInputFiles('pic.jpg');
const t = Date.now();
await press(p.getByRole('button', { name: "Save, don't publish", exact: true }));
console.log('after saving on:', p.url().replace(BASE, ''), await p.locator('[autofocus], [role=status]').first().innerText().catch(() => ''));
await p.goto(`${BASE}/admin/types/article/entries`);
await press(p.getByRole('link', { name: 'Sea wall to close for a month' }).first());
const id = /entries\/([0-9a-f-]{36})/.exec(p.url())[1];
const server = spawn('node', ['preview.mjs'], { env: { ...process.env, PREVIEW_TOKEN: token, PREVIEW_LOGIN: 'editors:a-long-password' }, stdio: 'inherit' });
await new Promise((r) => setTimeout(r, 800));
const out = await (await browser.newContext({ httpCredentials: { username: 'editors', password: 'a-long-password' }, viewport: { width: 375, height: 700 } })).newPage();
const look = async (what, which) => {
  const s = Date.now();
  const res = await out.goto(`http://127.0.0.1:4000/preview?id=${which}`, { waitUntil: 'load' });
  const info = await out.evaluate(() => ({ banner: document.body.innerText.includes('Preview: not published'), h1: document.querySelector('h1')?.innerText, pics: [...document.images].map((i) => i.naturalWidth), wide: document.documentElement.scrollWidth }));
  console.log(what.padEnd(26), res.status(), `${Date.now() - s} ms`, JSON.stringify(info));
};
await look('new, never published', id);
await out.screenshot({ path: 'pv.png' });
const picture = await out.evaluate(() => document.images[0]?.src);
console.log('page without login', (await fetch(`http://127.0.0.1:4000/preview?id=${id}`)).status, '| picture without login', picture && (await fetch(picture)).status, '| picture direct from sallimmang, no token', picture && (await fetch(BASE + new URL(picture).pathname.replace('/preview', ''))).status);
const before = JSON.parse(readFileSync(process.argv[3], 'utf8'));
for (const [what, which] of before) await look(what, which);
server.kill();
await browser.close();
