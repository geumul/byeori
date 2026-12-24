import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const owner = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const main = async () => (await owner.locator('main').innerText()).replace(/\n+/g, ' | ');
const press = (loc) => Promise.all([owner.waitForNavigation(), loc.first().click()]);
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await owner.press('input[type=password]', 'Enter'); await owner.waitForURL(/\/admin$/);
await owner.goto(`${BASE}/admin/people`);
await press(owner.getByRole('link', { name: /Finn Marsh/ }));
const list = owner.url();
const hrefs = await owner.locator('main li a').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}/.test(h)));
const touched = new Map(JSON.parse(readFileSync('touched.json')).map((t) => [t.url.split('/').pop(), t.was]));
let done = 0, loads = 0, shown = false; const s = Date.now(); const odd = [];
owner.on('load', () => loads++);
for (const h of hrefs) {
  const id = new URL(h).pathname.split('/').pop();
  await owner.goto(h);
  const anas = (await owner.inputValue('[name=f_standfirst]')) === 'Updated by Ana this evening.';
  await press(owner.getByRole('link', { name: 'Earlier saves' }));
  // the newest earlier save that has the old headline
  const was = touched.get(id);
  const rows = owner.locator('main li').filter({ hasText: was.slice(0, 30) });
  await press(rows.first().getByRole('link'));
  if (!shown) console.log('ONE SAVE:', (await main()).slice(0, 500));
  await press(owner.getByRole('button', { name: /Put these values back/ }).or(owner.getByRole('link', { name: /Put these values back/ })));
  if (!shown) { console.log('FORM:', (await main()).slice(0, 500)); shown = true; }
  if (anas) await owner.fill('[name=f_standfirst]', 'Updated by Ana this evening.');
  await press(owner.getByRole('button', { name: 'Publish', exact: true }));
  const now = await owner.inputValue('[name=f_headline]');
  if (now !== was) odd.push({ id, now, was, said: (await main()).slice(0, 200) }); else done++;
}
console.log(`put back ${done} of ${hrefs.length} in ${Date.now() - s} ms, ${loads} page loads`, odd.slice(0, 3));
await owner.goto(list);
console.log('THEIR PAGE after:', (await main()).slice((await main()).indexOf('What Finn'), (await main()).indexOf('What Finn') + 500));
await browser.close();
