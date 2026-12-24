// A week of losing and finding words, on #315. A reporter on a phone, a shared newsroom computer, an upgrade while
// somebody is typing.   node keep.mjs   (nothing on :3000; runs the branch itself on hp.db)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const BASE = 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium, devices } = require('playwright-core');
const sharp = require('sharp');
(await import('node:fs')).writeFileSync('flood.jpg', await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#345' } }).jpeg().toBuffer());
const env = { ...process.env, SALLIMMANG_PASSWORD: 'harbour-admin-pw', SALLIMMANG_DB: `${process.cwd()}/hp.db` };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let server;
const start = async () => { server = spawn('node', ['src/main.ts'], { cwd: 'opt/keep/sallimmang', env, stdio: 'ignore' }); for (;;) { try { if ((await fetch(BASE + '/health')).ok) return; } catch {} await sleep(100); } };
const stop = async () => { server.kill('SIGTERM'); await new Promise((r) => server.on('exit', r)); };
await start();
const browser = await chromium.launch({ channel: 'chrome' });
const login = async (p, name, password) => { await p.goto(`${BASE}/admin/login`); if (name) await p.fill('input[name=name]', name); await p.fill('input[type=password]', password); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/); };
const owner = await (await browser.newContext()).newPage();
await login(owner, '', 'harbour-admin-pw');
const tag = Date.now() % 100000;
async function add(ctx, name) {
  await owner.goto(`${BASE}/admin/people`);
  await owner.fill('input[name=name]', name);
  await owner.locator('main form button').first().click(); await owner.waitForLoadState();
  const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
  const p = await ctx.newPage();
  await p.goto(BASE + link);
  for (const n of [0, 1]) await p.locator('input[type=password]').nth(n).fill('correct horse staple');
  await p.locator('input[type=password]').nth(1).press('Enter');
  await p.waitForURL((u) => !u.pathname.includes('/link/'));
  return p;
}
const state = async (p, label, shot) => {
  await p.waitForTimeout(700);
  const got = await p.evaluate(() => {
    const offer = [...document.querySelectorAll('button')].find((b) => /Get them back/.test(b.textContent));
    return { h: document.querySelector('[name=f_headline]')?.value, b: document.querySelector('.box')?.innerText.slice(0, 80), offer: offer ? offer.closest('div,section,form')?.innerText.replace(/\n+/g, ' | ') : null, t: document.body.innerText.replace(/\n+/g, ' | ').slice(0, 220), stored: Object.keys(localStorage).length };
  }).catch((e) => ({ t: e.message.split('\n')[0] }));
  console.log(`-- ${label} | ${p.url().replace(BASE, '')}\n   headline ${JSON.stringify(got.h)} body ${JSON.stringify(got.b)} kept:${got.stored}\n   offer: ${got.offer ?? '(none)'}`);
  if (got.h === undefined) console.log('   page:', got.t);
  if (shot) await p.screenshot({ path: `keep-${shot}.png` });
};
const press = (p, name) => p.getByRole('button', { name, exact: true }).first().click();
const getBack = async (p) => { await p.getByRole('button', { name: 'Get them back' }).click(); await p.waitForLoadState(); await p.waitForTimeout(500); };
const NEW = `${BASE}/admin`;
const newArticle = async (p) => { await p.goto(NEW); await p.getByRole('link', { name: 'New Article' }).click(); await p.waitForURL(/new/); };
const write = async (p, head, body) => { await p.fill('[name=f_headline]', head); await p.locator('.box').click(); await p.keyboard.type(body); };

console.log('=== 1. phone: new story with a photo, no signal at Save, the tab is killed');
const phone = await browser.newContext({ ...devices['Pixel 7'] });
let p = await add(phone, `Fern ${tag}`);
await newArticle(p); await write(p, 'Bridge Street under a metre of water', 'Fire crews took eleven people out by boat.');
await p.setInputFiles('input[type=file]', 'flood.jpg');
await phone.setOffline(true); await press(p, "Save, don't publish"); await p.waitForTimeout(1500);
await p.close(); await phone.setOffline(false);
p = await phone.newPage(); await newArticle(p); await state(p, 'New Article again', 'phone-offer');
await getBack(p); await state(p, 'got them back');
await press(p, "Save, don't publish"); await p.waitForLoadState(); await state(p, 'saved');

console.log('\n=== 2. same phone, the next story: is the last one offered again?');
await newArticle(p); await state(p, 'New Article after a save that arrived', 'phone-again');
if (await p.getByRole('button', { name: 'Get them back' }).count()) {
  await getBack(p); await press(p, "Save, don't publish"); await p.waitForLoadState(); await state(p, 'did what it offered and saved');
  await owner.goto(`${BASE}/admin/types/article/entries`);
  console.log('   stories with that headline in the list:', await owner.locator('main li', { hasText: 'Bridge Street under a metre of water' }).count());
}
await newArticle(p); await state(p, 'and New Article once more');

console.log('\n=== 3. a correction on the phone, app switched away and killed, nothing pressed');
await owner.goto(`${BASE}/admin/types/article/entries`);
const hrefs = await owner.locator('main li a').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}$/.test(h)));
await p.goto(hrefs[5]);
await p.fill('[name=f_standfirst]', 'Correction typed on the bus.');
await p.waitForTimeout(1500); await p.close();
p = await phone.newPage(); await p.goto(hrefs[5]); await state(p, 'same story again');
if (await p.getByRole('button', { name: 'Get them back' }).count()) { await getBack(p); console.log('   standfirst:', await p.inputValue('[name=f_standfirst]')); await press(p, 'Publish'); await p.waitForLoadState(); await state(p, 'published'); await p.goto(hrefs[5]); await state(p, 'opened once more'); }

console.log('\n=== 4. shared desk computer: Gus is mid-story, closes the window, Hana sits down');
const desk = await browser.newContext();
let g = await add(desk, `Gus ${tag}`);
await g.goto(hrefs[6]); await g.fill('[name=f_headline]', 'GUS HALF A HEADLINE'); await g.waitForTimeout(1500); await g.close();
await desk.clearCookies();
// Hana's login is made elsewhere, then she logs in here over Gus's, without anyone pressing Log out
const other = await browser.newContext(); await (await add(other, `Hana ${tag}`)).close();
let h = await desk.newPage(); await login(h, `Hana ${tag}`, 'correct horse staple');
await h.goto(hrefs[6]); await state(h, 'Hana opens the same story', 'desk-hana');
await desk.clearCookies();
g = await desk.newPage(); await login(g, `Gus ${tag}`, 'correct horse staple');
await g.goto(hrefs[6]); await state(g, 'Gus is back');

console.log('\n=== 5. the server is updated while somebody is typing, they press Save while it is down');
const d = await (await browser.newContext()).newPage();
await login(d, `Hana ${tag}`, 'correct horse staple');
await d.goto(hrefs[7]); await d.fill('[name=f_headline]', 'Ferry cancelled again'); await d.locator('.box p').last().click(); await d.keyboard.press('End'); await d.keyboard.type(' Added during the update.', { delay: 120 }); await d.waitForTimeout(1500);
await stop(); await press(d, "Save, don't publish").catch(() => {}); await state(d, 'pressed while down');
await start(); await d.goto(hrefs[7]).catch((e) => console.log(e.message.split('\n')[0])); await state(d, 'server back, open the story', 'update');
if (await d.getByRole('button', { name: 'Get them back' }).count()) { await getBack(d); await state(d, 'got them back'); console.log('   added sentence is back in the body:', (await d.locator('.box').innerText()).includes('during the update')); await press(d, "Save, don't publish"); await d.waitForLoadState(); await state(d, 'saved'); await d.goto(hrefs[7]); await state(d, 'opened once more'); }

await browser.close();
await stop();
