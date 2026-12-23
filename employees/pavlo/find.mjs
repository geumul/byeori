// #171 again: a new article with Related story (60,000) and Place (3,321), in real Chrome, with and without script,
// then ten editors pressing Find at once while another keeps opening the section list. node find.mjs [js|nojs]
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const js = process.argv[2] !== 'nojs';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ javaScriptEnabled: js, viewport: { width: 1280, height: 900 } })).newPage();
page.setDefaultTimeout(60000);
await page.goto(`${BASE}/admin/login`);
await page.fill('input[type=password]', PASSWORD);
await page.press('input[type=password]', 'Enter');
await page.waitForURL(/\/admin$/);
let start = Date.now();
const res = await page.goto(`${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`);
console.log(`js ${js}. blank article: ${Date.now() - start} ms, ${((await res.body()).length / 1024).toFixed(0)} KB, ${await page.locator('option').count()} options`);
console.log('body box height, empty:', (await page.locator('textarea[name=f_body]').boundingBox()).height);
const names = await page.locator('form input, form button').evaluateAll((l) => l.filter((e) => e.type !== 'hidden').map((e) => `${e.tagName.toLowerCase()}[${e.name}${e.value && e.tagName === 'BUTTON' ? '=' + e.value : ''}] ${e.tagName === 'BUTTON' ? e.textContent : ''}`));
console.log(names.join('\n'));

const shown = () => page.locator('main').evaluate((m) => m.innerText.split('\n').filter(Boolean).join(' | '));
const open = async () => page.goto(`${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`);
const find = async (key, words) => {
  await page.fill(`input[name=q_${key}]`, words);
  const s = Date.now();
  await Promise.all([page.waitForNavigation(), page.click(`button[name=find][value=${key}]`)]);
  const text = await shown();
  const from = text.indexOf(key === 'place' ? 'Place' : 'Related story');
  console.log(`\n## find ${key} "${words}": ${Date.now() - s} ms\n${text.slice(from, from + 420)}`);
};
for (const [key, words] of [['place', 'Whitby'], ['place', 'whit lib 3'], ['writer', 'Ana Shaw'], ['related', 'harbour'], ['related', 'counsil'], ['related', '']]) { await open(); await find(key, words); }
// pick the town and save it
await open();
await page.fill('input[name=f_headline]', 'Swing bridge shut till spring');
await page.fill('input[name=f_seo_title]', 'Swing bridge shut');
await find('place', 'Whitby');
await page.getByLabel('Whitby', { exact: true }).check();
await page.fill('input[name=q_writer]', 'Ana Shaw'); // typed, Find not pressed
await Promise.all([page.waitForNavigation(), page.locator('form button.main').last().click()]);
console.log('\n## typed a writer, no Find, pressed Add:', page.url().replace(BASE, ''), '\n', (await shown()).slice(0, 900));
await page.screenshot({ path: 'notfound.png', fullPage: true });
await browser.close();
