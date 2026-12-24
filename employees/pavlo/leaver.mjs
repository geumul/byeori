// Someone leaves: an editor with drafts and waiting changes, one story open on their screen, is taken out. What happens
// to what they were typing, and can the owner find their unfinished work?   node leaver.mjs   (:3000, publishing on)
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const open = async () => (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const main = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
const press = (p, name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).first().click()]);
const owner = await open();
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await owner.press('input[type=password]', 'Enter'); await owner.waitForURL(/\/admin$/);
await owner.goto(`${BASE}/admin/people`);
const name = `Dana Leaving ${Date.now() % 1000}`;
await owner.fill('input[name=name]', name);
await owner.locator('main form button').first().click(); await owner.waitForLoadState();
const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
const p = await open();
await p.goto(BASE + link);
for (const n of [0, 1]) await p.locator('input[type=password]').nth(n).fill('correct horse dana');
await p.locator('input[type=password]').nth(1).press('Enter');
await p.waitForURL((u) => !u.pathname.includes('/link/'));
for (const n of [1, 2]) {
  await p.goto(`${BASE}/admin/types/article/entries/new`);
  await p.fill('[name=f_headline]', `Dana's unfinished piece ${n}`);
  await press(p, "Save, don't publish");
}
await p.goto(`${BASE}/admin/types/article/entries`);
const hrefs = await p.locator('main a[href*="/admin/types/article/entries/"]').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}$/.test(h)));
console.log('links', hrefs.length);
await p.goto(hrefs[10]);
await p.fill('[name=f_headline]', 'Half-made correction by Dana'); await press(p, "Save, don't publish");
// Dana is half way through typing into another one when the owner takes them out
await p.goto(hrefs[11]);
await p.locator('.box').click(); await p.keyboard.press('End'); await p.keyboard.type(' Ten minutes of Dana typing.');

await owner.goto(`${BASE}/admin/people`);
console.log('people:', (await main(owner)).slice(0, 700));
await owner.locator('main a', { hasText: name }).first().click(); await owner.waitForLoadState();
console.log('person page:', (await main(owner)).slice(0, 500));
await owner.locator('main a, main button').filter({ hasText: /take|remove|delete/i }).first().click(); await owner.waitForLoadState();
console.log('asks:', (await main(owner)).slice(0, 700));
await owner.locator('main button').filter({ hasText: /take|remove|delete|yes/i }).first().click(); await owner.waitForLoadState();
console.log('after:', (await main(owner)).slice(0, 300));

await press(p, 'Publish').catch((e) => console.log(e.message.split('\n')[0]));
console.log('\nDana presses Publish:', p.url().replace(BASE, ''), '|', (await main(p)).slice(0, 400));
await p.screenshot({ path: 'dana.png' });
await p.goBack(); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
console.log('Dana presses Back, typing still there:', (await p.locator('body').innerText()).includes('Ten minutes of Dana'));

await owner.goto(`${BASE}/admin/types/article/entries?waiting=1`);
console.log('\nowner, waiting list:', (await main(owner)).slice(0, 900));
await owner.goto(`${BASE}/admin`);
console.log('\nowner home:', (await main(owner)).slice(0, 500));
await browser.close();
