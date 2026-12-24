// Finn has a bad afternoon: 40 published stories get a new headline, and Publish. Ana works on top of 3 of them and 10 others.
// Then the owner tries to find out what Finn touched and put it back.   node damage.mjs   (:3000, publishing on)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const open = async () => (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const main = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
const press = (p, name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).first().click()]);
const owner = await open();
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await owner.press('input[type=password]', 'Enter'); await owner.waitForURL(/\/admin$/);
async function add(name) {
  await owner.goto(`${BASE}/admin/people`);
  await owner.fill('input[name=name]', name);
  await owner.locator('main form button').first().click(); await owner.waitForLoadState();
  const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
  const p = await open();
  await p.goto(BASE + link);
  for (const n of [0, 1]) await p.locator('input[type=password]').nth(n).fill(`correct horse ${name}`);
  await p.locator('input[type=password]').nth(1).press('Enter');
  await p.waitForURL((u) => !u.pathname.includes('/link/'));
  return p;
}
const finn = await add('Finn Marsh');
const ana = await add('Ana Reed');
// 53 stories off the second and third pages of the list
const hrefs = [];
await finn.goto(`${BASE}/admin/types/article/entries`);
while (hrefs.length < 53) {
  await finn.locator('main a', { hasText: /older|next|more/i }).last().click(); await finn.waitForLoadState();
  hrefs.push(...await finn.locator('main li a').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}$/.test(h))));
}
const touched = [];
let start = Date.now();
for (const h of hrefs.slice(0, 40)) {
  await finn.goto(h);
  const was = await finn.inputValue('[name=f_headline]');
  await finn.fill('[name=f_headline]', `HARBOUR PRESS IS LYING TO YOU ${touched.length + 1}`);
  await press(finn, 'Publish');
  touched.push({ url: h, was });
}
console.log(`Finn published 40 in ${Date.now() - start} ms`);
// Ana, after: a standfirst on 3 of the same, and on 10 others
for (const h of [...hrefs.slice(0, 3), ...hrefs.slice(40, 50)]) {
  await ana.goto(h);
  await ana.fill('[name=f_standfirst]', 'Updated by Ana this evening.');
  await press(ana, 'Publish');
}
writeFileSync('touched.json', JSON.stringify(touched));

// ---- next morning ----
await owner.goto(`${BASE}/admin`);
console.log('\nowner, Writing:', (await main(owner)).slice(0, 900));
await owner.goto(`${BASE}/admin/people`);
await owner.locator('main a', { hasText: 'Finn Marsh' }).first().click(); await owner.waitForLoadState();
console.log('\nFinn page:', await main(owner));
await owner.goto(`${BASE}/admin/types/article/entries`);
console.log('\narticle list:', (await main(owner)).slice(0, 900));
await owner.screenshot({ path: 'list.png' });
await owner.goto(`${BASE}/admin?q=Finn`);
console.log('\nsearch Finn:', (await main(owner)).slice(0, 600));
await browser.close();
