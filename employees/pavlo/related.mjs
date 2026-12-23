// Add a "Related story" reference (article -> article) through the type file. relate.mjs then fills ~500.
//   PLAYWRIGHT=<path to playwright-core/index.mjs> node related.mjs
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const { chromium } = await import(process.env.PLAYWRIGHT);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
page.setDefaultTimeout(180000);
await page.goto(`${BASE}/admin/login`);
await page.fill('input[type=password]', PASSWORD);
await page.press('input[type=password]', 'Enter');
await page.waitForURL(/\/admin$/);
const file = await (await page.request.get(`${BASE}/admin/type-file`)).text();
const types = JSON.parse(file);
const article = types.types.find((x) => x.key === 'article');
if (!article.fields.some((f) => f.key === 'related')) article.fields.push({ key: 'related', label: 'Related story', kind: 'reference', target: 'article', required: false });
await page.goto(`${BASE}/admin/load-types`);
await page.setInputFiles('input[type=file]', { name: 'types.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(types)) });
await page.click('main button');
await page.click('main button.main');
await page.waitForURL(/loaded=1/);
await browser.close();
