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

const phone = await browser.newContext({ ...devices['Pixel 7'] });
let p = await add(phone, `Jo ${tag}`);
await owner.goto(`${BASE}/admin/types/article/entries`);
const hrefs = await owner.locator('main li a').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}$/.test(h)));
const sentence = 'Fire crews took eleven people out by boat.';
const keptBody = () => p.evaluate(() => { const v = Object.entries(localStorage).filter(([k]) => k.startsWith('sallimmang-words:')).map(([, v]) => JSON.parse(v).words.find((w) => w[0] === 'f_body')?.[1] ?? ''); return v; });
let n = 8;
for (const [label, type] of [['150 ms a key', () => p.keyboard.type(' ' + sentence, { delay: 150 })], ['300 ms a key', () => p.keyboard.type(' ' + sentence, { delay: 300 })],
  ['one paste', () => p.evaluate((t) => { const data = new DataTransfer(); data.setData('text/plain', t); document.querySelector('.box').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); }, ' ' + sentence)]]) {
  const url = hrefs[n++];
  await p.goto(url); await p.waitForLoadState();
  await p.locator('.box p').last().click(); await p.keyboard.press('End');
  await type(); await p.waitForTimeout(3000);
  const inBox = (await p.locator('.box').innerText()).includes('by boat.');
  await p.close(); p = await phone.newPage();   // the tab is killed: no beforeunload
  await p.goto(url); await p.waitForTimeout(800);
  const offered = await p.getByRole('button', { name: 'Get them back' }).count();
  let got = '';
  if (offered) { await getBack(p); await p.waitForTimeout(800); const t = await p.locator('.box').innerText(); const i = t.indexOf('Fire'); got = i < 0 ? '' : t.slice(i, i + 60).split('\n')[0]; await p.getByRole('button', { name: 'Get them back' }).count(); }
  console.log(`${label.padEnd(14)} in the box before the kill: ${inBox} | offered: ${offered === 1} | got back: ${JSON.stringify(got)}`);
  await p.evaluate(() => localStorage.clear());
}

console.log('\n=== saved, then the desk rewrites it, then the reporter takes the offer');
await newArticle(p); await p.fill('[name=f_headline]', `Quay shut ${tag}`);
await Promise.all([p.waitForURL(/back=/), press(p, "Save, don't publish")]);
const made = p.url().replace(/\?.*/, ''); console.log('reporter saved', made.replace(BASE, ''));
await owner.goto(made); await owner.fill('[name=f_headline]', `Desk headline ${tag}`); await Promise.all([owner.waitForURL(/back=/), press(owner, 'Publish')]); console.log('desk published');
await newArticle(p); await p.waitForTimeout(800);
console.log('offered:', await p.getByRole('button', { name: 'Get them back' }).count());
await getBack(p); await state(p, 'got them back');
await Promise.all([p.waitForNavigation(), press(p, "Save, don't publish")]); await state(p, 'save'); console.log('page says:', (await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 500));
await owner.goto(made); console.log('desk sees headline:', await owner.inputValue('[name=f_headline]'), '|', (await owner.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 200));
await browser.close(); await stop();
