// An editor's day in a real Chrome: owner adds Robin, Robin writes a story with a photo, clicks away and back,
// gets one save refused, finds the story by words, fixes it. Also how much of a long body the box shows.
//   SALLIMMANG=<unpacked release, with node_modules> node editor.mjs     (running on BASE, Harbour Press loaded)
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const require = createRequire(`${process.env.SALLIMMANG}/package.json`);
const { chromium } = require('playwright-core');
const sharp = require('sharp');

const raw = Buffer.alloc(4032 * 3024 * 3);
for (let i = 0; i < raw.length; i++) raw[i] = ((i % 251) + Math.random() * 60) | 0;
const photo = await sharp(raw, { raw: { width: 4032, height: 3024, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();

const browser = await chromium.launch({ channel: 'chrome' });
const open = async () => (await browser.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true })).newPage();
const press = async (page, name) => { const s = Date.now(); await page.getByRole('button', { name }).first().click(); await page.waitForLoadState('load'); return `${Date.now() - s} ms`; };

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
await p.fill('[name=f_headline]', 'Ferry back on Monday after slipway repairs');
await p.fill('[name=f_body]', 'First paragraph typed by hand.\n\nSecond paragraph.');
await p.getByRole('link', { name: 'Types' }).click();
await p.waitForURL(/\/admin$/);
await p.goBack();
console.log('after Types and Back, body chars:', (await p.inputValue('[name=f_body]')).length);
// a short list is a dropdown; 1,500 writers are Find, then pick
if (await p.locator('select[name=f_section]').count()) await p.selectOption('[name=f_section]', { index: 3 });
else await p.locator('input[name=f_section]').nth(3).check();
await p.fill('[name=q_writer]', 'Sol Frost');
await press(p, 'Find');
await p.locator('input[name=f_writer]').nth(1).check();
await p.fill('[name=f_seo_title]', 'Ferry back after slipway repairs');
await p.fill('[name=f_published]', '23/12/2026');
await p.setInputFiles('input[type=file]', { name: 'phone.jpg', mimeType: 'image/jpeg', buffer: photo });
console.log('refused save', await press(p, 'Add entry'), '| body kept:', (await p.inputValue('[name=f_body]')).length, '| photo kept:', (await p.locator('text=Picked, not saved yet').count()) === 1);
await p.fill('[name=f_published]', '2026-12-23');
console.log('save', await press(p, 'Add entry'), (await p.locator('main').innerText()).slice(0, 60).replace(/\n+/g, ' | '));

await p.goto(`${BASE}/admin/types/article/entries`);
await p.fill('[name=q]', 'ferry slipway repair');
const s = Date.now();
await p.press('[name=q]', 'Enter');
await p.waitForLoadState('load');
console.log('find it', `${Date.now() - s} ms`, /.*of \d+ entr.*/.exec(await p.locator('main').innerText())?.[0]);
await p.locator('main li a').first().click();
await p.waitForLoadState('load');
await p.fill('[name=f_headline]', 'Ferry back on Tuesday after slipway repairs');
console.log('fix it', await press(p, /save/i));

await p.goto(`${BASE}/admin/types/article/entries?q=2016-02-24`);
await p.locator('main li a').first().click();
await p.waitForLoadState('load');
console.log('an old article', await p.$eval('[name=f_body]', (e) => ({ box: e.clientHeight, text: e.scrollHeight, chars: e.value.length })));
await browser.close();
