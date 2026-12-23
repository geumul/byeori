// Two things on a running Harbour Press: the CSV download alone (memory), then a "Related story" reference
// (article -> article) added through the type file, and what the article form becomes in a real Chrome.
//   PID=<server pid> PLAYWRIGHT=<path to playwright-core/index.mjs> node related.mjs
import { readFileSync } from 'node:fs';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const { chromium } = await import(process.env.PLAYWRIGHT);
const peak = () => (process.env.PID ? `${Math.round(+/VmHWM:\s+(\d+)/.exec(readFileSync(`/proc/${process.env.PID}/status`, 'utf8'))[1] / 1024)} MB peak` : '');

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
page.setDefaultTimeout(180000);
await page.goto(`${BASE}/admin/login`);
await page.fill('input[type=password]', PASSWORD);
await page.press('input[type=password]', 'Enter');
await page.waitForURL(/\/admin$/);
const timed = async (label, path) => {
  const start = Date.now();
  const res = await page.goto(BASE + path, { waitUntil: 'load' });
  const ms = Date.now() - start;
  console.log(label, res.status(), `${ms} ms in Chrome`, `${((await res.body()).length / 1024).toFixed(0)} KB`, `server ${peak()}`);
};
const blank = () => `/admin/types/article/entries/new?id=${crypto.randomUUID()}`;
await timed('new article, as imported:', blank());

const file = await (await page.request.get(`${BASE}/admin/type-file`)).text();
const types = JSON.parse(file);
const article = types.types.find((x) => x.key === 'article');
if (!article.fields.some((f) => f.key === 'related')) article.fields.push({ key: 'related', label: 'Related story', kind: 'reference', target: 'article', required: false });
await page.goto(`${BASE}/admin/load-types`);
await page.setInputFiles('input[type=file]', { name: 'types.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(types)) });
await page.click('main button');
await page.click('main button.main');
await page.waitForURL(/loaded=1/);
for (const n of [1, 2]) await timed(`new article, with Related story (${n}):`, blank());
const select = page.locator('select[name=f_related]');
console.log('choices under Related story:', await select.locator('option').count());
await page.fill('input[name=f_headline]', 'Harbour ferry back on Monday');
const start = Date.now();
await page.locator('form button.main').first().click();
await page.waitForURL((url) => url.searchParams.has('added') || url.searchParams.has('saved'));
console.log('add it, press to next page:', `${Date.now() - start} ms`, `server ${peak()}`);
await browser.close();
