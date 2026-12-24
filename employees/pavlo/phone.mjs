// A reporter files from a phone at a flood: types a story with a photo, the signal drops as they press save.
// What's left when it comes back?   node phone.mjs   (:3000, Harbour Press, publishing on)
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium, devices } = require('playwright-core');
const sharp = require('sharp');
const photo = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#345' } }).jpeg().toBuffer();
(await import('node:fs')).writeFileSync('flood.jpg', photo);
const browser = await chromium.launch({ channel: 'chrome' });
const owner = await (await browser.newContext()).newPage();
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await owner.press('input[type=password]', 'Enter'); await owner.waitForURL(/\/admin$/);
await owner.goto(`${BASE}/admin/people`);
await owner.fill('input[name=name]', `Fern ${Date.now() % 100000}`);
await owner.locator('main form button').first().click(); await owner.waitForLoadState();
const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
const p = await ctx.newPage();
await p.goto(BASE + link);
for (const n of [0, 1]) await p.locator('input[type=password]').nth(n).fill('correct horse fern');
await p.locator('input[type=password]').nth(1).press('Enter');
await p.waitForURL((u) => !u.pathname.includes('/link/'));
const state = async (label) => {
  const got = await p.evaluate(() => ({ h: document.querySelector('[name=f_headline]')?.value, b: document.querySelector('.box')?.innerText, f: [...document.querySelectorAll('input[type=file]')].map((i) => i.files.length), t: document.body.innerText.replace(/\n+/g, ' | ').slice(0, 250) })).catch((e) => ({ t: e.message.split('\n')[0] }));
  console.log(`-- ${label} | ${p.url().replace(BASE, '')}\n   headline: ${JSON.stringify(got.h)} body: ${JSON.stringify(got.b)} file: ${JSON.stringify(got.f)}\n   page: ${got.t}`);
};
async function write() {
  await p.goto(`${BASE}/admin`);
  await p.getByRole('link', { name: 'New Article' }).click(); await p.waitForURL(/new/);
  await p.fill('[name=f_headline]', 'Bridge Street under a metre of water');
  await p.locator('.box').click(); await p.keyboard.type('Fire crews took eleven people out by boat.'); await p.keyboard.press('Enter'); await p.keyboard.type('The road will be shut overnight.');
  await p.setInputFiles('input[type=file]', 'flood.jpg');
}
for (const then of ['back', 'reload']) {
  console.log(`\n=== signal drops on "Save, don't publish", then ${then}`);
  await write();
  await ctx.setOffline(true);
  await p.getByRole('button', { name: "Save, don't publish" }).first().click();
  await p.waitForTimeout(1500);
  await state('pressed with no signal');
  await ctx.setOffline(false);
  if (then === 'back') await p.goBack().catch((e) => console.log(e.message.split('\n')[0]));
  else await p.reload().catch((e) => console.log(e.message.split('\n')[0]));
  await p.waitForTimeout(1500);
  await state(then);
  await p.screenshot({ path: `phone-${then}.png` });
}
console.log('\n=== Back, then press save again as the page is');
await write(); await ctx.setOffline(true);
await p.getByRole('button', { name: "Save, don't publish" }).first().click(); await p.waitForTimeout(1000);
await ctx.setOffline(false); await p.goBack(); await p.waitForTimeout(1500);
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: "Save, don't publish" }).first().click()]);
await state('saved again');
console.log('   pictures on the saved page:', await p.locator('img[src*="/pictures/"]').count());

console.log('\n=== closes the tab mid-story, opens New Article again');
await write();
let asked = null; p.once('dialog', (d) => { asked = d.type(); d.accept(); });
const url = p.url();
await p.close({ runBeforeUnload: true }); await new Promise((r) => setTimeout(r, 1000));
const q = await ctx.newPage(); await q.goto(url);
console.log('asked before closing:', asked, '| headline after reopening:', JSON.stringify(await q.inputValue('[name=f_headline]')), '| body:', JSON.stringify(await q.locator('.box').innerText()));
await browser.close();
