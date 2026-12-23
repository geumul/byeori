// two editors on one article, in Chrome (#127). node two.mjs
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const editor = async (n) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.setDefaultTimeout(30000);
  await page.goto(`${BASE}/admin/login`);
  await page.fill('input[name=name]', `Editor ${n}`);
  await page.fill('input[type=password]', `correct horse ${n - 1}`);
  await page.press('input[type=password]', 'Enter');
  await page.waitForURL(/\/admin$/);
  return page;
};
const [ana, bo] = [await editor(1), await editor(3)];
await ana.goto(`${BASE}/admin/types/article/entries`);
const path = await ana.locator('a[href*="/admin/types/article/entries/"]:not([href*="/new"])').nth(3).getAttribute('href');
const text = (p) => p.locator('main').evaluate((m) => { const c = m.cloneNode(true); c.querySelectorAll('select,textarea').forEach((e) => e.remove()); document.body.append(c); const t = c.innerText.replace(/\n+/g, ' | '); c.remove(); return t; });
const save = async (p) => Promise.all([p.waitForNavigation(), p.locator('form button.main').first().click()]);
const body = (p) => p.locator('textarea[name=f_body]');
const both = async () => { await ana.goto(BASE + path); await bo.goto(BASE + path); };

await both();
console.log('body box, long article:', (await body(bo).boundingBox()).height, 'px for', (await body(bo).inputValue()).length, 'chars');
await ana.fill('input[name=f_headline]', 'Ferry timetable changes');
await bo.fill('textarea[name=f_standfirst]', 'Boats leave a quarter of an hour later from Monday.');
await save(ana); await save(bo);
console.log('\n## different fields, Bo reads:', (await text(bo)).slice(0, 500));

await both();
const was = await body(bo).inputValue();
await body(ana).fill('Correction: the council meets Tuesday.\n\n' + was);
const mine = was + '\n\nThe harbour master said the new times would stay until spring. Tickets are unchanged.';
await body(bo).fill(mine);
await save(ana);
const [res] = await save(bo);
console.log('\n## both in the body, Bo reads:', res.status(), (await text(bo)).slice(0, 1200));
await bo.screenshot({ path: 'clash.png' });
const boxes = await bo.locator('textarea').evaluateAll((l) => l.map((e) => `${e.name} ${e.value.length} chars ${e.readOnly ? 'readonly' : ''}`));
console.log('boxes on that page:', boxes, 'Bo typed', mine.length);
const at = async (sel) => Math.round((await bo.locator(sel).first().boundingBox()).y);
console.log('page height', await bo.evaluate(() => document.body.scrollHeight), 'px; alert', await at('[role=alert]'), 'body box', await at('textarea[name=f_body]'), 'theirs', await at('textarea[readonly]'), 'radios', await at('fieldset:has-text("Which Body")'));
// Bo does what the page says: copies their line into the box, picks Yours, saves.
const theirs = await bo.locator('textarea[readonly]').inputValue();
await body(bo).fill(theirs.split('\n\n')[0] + '\n\n' + await body(bo).inputValue());
const yours = bo.getByRole('group', { name: /Which Body/ }).getByRole('radio', { name: /^Yours/ });
await yours.check();
const checked = 'Yours';
const [done] = await save(bo);
await bo.goto(BASE + path);
const now = await body(bo).inputValue();
console.log('picked', JSON.stringify(checked), done.status(), 'saved body has the correction:', now.startsWith('Correction:'), 'and Bo\'s paragraph:', now.includes('harbour master said'), now.length, 'chars');
await browser.close();
