// An editor's day in a real Chrome: owner adds Robin, Robin writes a story with a photo, clicks away and back,
// gets one save refused, finds the story by words, fixes it. Also how much of a long body the box shows.
//   SALLIMMANG=<unpacked release, with node_modules> node editor.mjs     (running on BASE, Harbour Press loaded)
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const sharp = require('sharp');

const raw = Buffer.alloc(4032 * 3024 * 3);
for (let i = 0; i < raw.length; i++) raw[i] = ((i % 251) + Math.random() * 60) | 0;
const photo = await sharp(raw, { raw: { width: 4032, height: 3024, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();

const browser = await chromium.launch({ channel: 'chrome' });
const open = async () => (await browser.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true })).newPage();
const press = async (page, name) => { const s = Date.now(); await Promise.all([page.waitForNavigation(), page.getByRole('button', { name }).first().click()]); return `${Date.now() - s} ms`; };

const owner = await open();
await owner.goto(`${BASE}/admin/login`);
await owner.fill('input[type=password]', PASSWORD);
await owner.press('input[type=password]', 'Enter');
await owner.waitForURL(/\/admin$/);
await owner.goto(`${BASE}/admin/people`);
const name = `Robin ${Date.now() % 10000}`;
await owner.fill('input[name=name]', name);
const kind = owner.locator('[name=kind]');
if ((await kind.first().evaluate((e) => e.tagName)) === 'SELECT') await kind.selectOption('editor');
else await owner.check('[name=kind][value=editor]');
await owner.locator('main form button').first().click();
const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];

const p = await open();
await p.goto(BASE + link);
for (const n of [0, 1]) await p.locator('input[type=password]').nth(n).fill('correct horse robin');
await p.locator('input[type=password]').nth(1).press('Enter');
await p.waitForURL((u) => !u.pathname.includes('/link/'));

await p.goto(`${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`);
const box = p.locator('.box').first();
const main = async () => (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
await p.fill('[name=f_headline]', 'Ferry’s back on Monday after slipway repairs');
await box.click(); await p.keyboard.type('First paragraph typed by hand.'); await p.keyboard.press('Enter'); await p.keyboard.type('Second paragraph.');
await p.getByRole('link', { name: 'Writing' }).click();
await p.waitForURL(/\/admin$/);
await p.goBack(); await p.waitForLoadState('networkidle');
console.log('after Writing and Back, body:', JSON.stringify(await box.innerText()), '| headline:', await p.inputValue('[name=f_headline]'));
await p.getByRole('textbox', { name: 'Section' }).or(p.getByRole('combobox', { name: 'Section' })).first().fill('desk 7');
await p.locator('ul li button').filter({ hasText: 'desk 7' }).first().click();
const w = p.locator('fieldset', { hasText: 'Writer' }).first();
await w.locator('input[aria-label="Writer"]').fill('Sol Fro');
await w.locator('ul li button').first().waitFor();
console.log('offered for "Sol Fro":', await w.locator('ul li button').count(), await w.locator('.said').innerText());
await w.locator('ul li button').first().click();
await p.getByLabel('First published').first().fill('2026-12-24');
await p.setInputFiles('input[type=file][name=file_photo]', { name: 'phone.jpg', mimeType: 'image/jpeg', buffer: photo });
console.log('save unpublished', await press(p, "Save, don't publish"), (await main()).slice(0, 160));
console.log('publish', await press(p, /^Publish$/), (await main()).slice(0, 160));
for (const q of ["ferry's slipway", 'ferry’s slipway', 'slipway repair']) {
  await p.goto(`${BASE}/admin/types/article/entries`);
  await p.fill('[name=q]', q);
  const s = Date.now();
  await p.press('[name=q]', 'Enter');
  await p.waitForLoadState('load');
  console.log('find', q, `${Date.now() - s} ms`, (await main()).match(/Entries with[^|]*|[^|]*Ferry[^|]*|Nothing[^|]*/g)?.slice(0, 2));
}
await p.locator('main li a').first().click();
await p.waitForLoadState('load');
await p.fill('[name=f_headline]', 'Ferry’s back on Tuesday after slipway repairs');
console.log('fix it', await press(p, /^Publish$/), (await main()).slice(0, 160));
await p.screenshot({ path: 'day.png' });
await browser.close();
