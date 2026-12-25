// An editor at work, over and over, timed: log in with their own password, open an article, put a phone photo on it
// and Publish, then add a picture in the text. node watch-editor.mjs <label> <rounds>
import { createRequire } from 'node:module';
import { appendFileSync } from 'node:fs';
const BASE = 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const [label, rounds] = process.argv.slice(2);
const raw = Buffer.alloc(4032 * 3024 * 3);
for (let i = 0; i < raw.length; i++) raw[i] = ((i % 251) + Math.random() * 60) | 0;
const photo = await sharp(raw, { raw: { width: 4032, height: 3024, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();
const file = { name: 'phone.jpg', mimeType: 'image/jpeg', buffer: photo };
const browser = await chromium.launch({ channel: 'chrome' });
const page = async () => (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();

const owner = await page();
await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await owner.press('input[type=password]', 'Enter'); await owner.waitForURL(/\/admin$/);
await owner.goto(`${BASE}/admin/people`);
const name = `Robin ${label} ${Date.now() % 100000}`;
await owner.fill('input[name=name]', name);
const kind = owner.locator('[name=kind]');
if ((await kind.first().evaluate((e) => e.tagName)) === 'SELECT') await kind.selectOption('editor'); else await owner.check('[name=kind][value=editor]');
await owner.locator('main form button').first().click();
await owner.waitForLoadState('load');
const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
const first = await page();
await first.goto(BASE + link);
for (const n of [0, 1]) await first.locator('input[type=password]').nth(n).fill('correct horse robin');
await first.locator('input[type=password]').nth(1).press('Enter');
await first.waitForURL((u) => !u.pathname.includes('/link/'));
await first.context().close();

// an article of Robin's own, so the script and Robin never fight over one
const t = {};
const timed = async (key, work) => { const s = Date.now(); await work(); (t[key] ??= []).push(Date.now() - s); appendFileSync(`editor-${label}.jsonl`, JSON.stringify({ key, at: s, ms: Date.now() - s }) + '\n'); };
let mine;
for (let r = 0; r < Number(rounds); r++) {
  const p = await page();
  await p.goto(`${BASE}/admin/login`);
  await p.fill('[name=name]', name); await p.fill('input[type=password]', 'correct horse robin');
  await timed('log in', async () => { await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/); });
  await timed('open', async () => { await p.goto(mine ?? `${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`); });
  if (!mine) await p.fill('[name=f_headline]', `Robin's piece ${name}`);
  else await p.fill('[name=f_standfirst]', `Round ${r}.`);
  await p.locator('.box').first().click(); await p.keyboard.type(`Round ${r}. `);
  await timed('add picture in text', async () => {
    const sent = p.waitForResponse((res) => res.request().method() === 'POST' && /picture/.test(res.url()), { timeout: 60000 });
    const chooser = p.waitForEvent('filechooser');
    await p.getByRole('button', { name: 'Add picture' }).first().click();
    await (await chooser).setFiles(file);
    const res = await sent;
    if (res.status() >= 400) throw new Error(`upload ${res.status()}`);
  });
  const remove = p.getByRole('button', { name: 'Remove picture' });
  while (await remove.count() > 1) await remove.first().click();
  await p.setInputFiles('input[type=file][name=file_photo]', file);
  await timed('publish with photo', async () => { await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: /^(Publish|Save)$/ }).first().click()]); });
  const said = await p.locator('main').innerText();
  if (!/Published|Saved/.test(said)) throw new Error(`lost: ${p.url()} ${said.slice(0, 300)}`);
  mine ??= await p.getByRole('link', { name: 'Open it' }).evaluate((a) => a.href);
  await timed('save words', async () => { const g = await p.goto(mine); if (!(await p.locator('[name=f_standfirst]').count())) console.log(g.status(), mine, p.url(), (await p.locator('main').innerText()).slice(0, 300)); await p.fill('[name=f_standfirst]', `Words only ${r}.`); await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: /^(Publish|Save)$/ }).first().click()]); });
  await p.context().close();
  await new Promise((x) => setTimeout(x, Number(process.env.GAP ?? 1000)));
}
for (const [k, v] of Object.entries(t)) { v.sort((a, b) => a - b); console.log(label, k.padEnd(20), 'n', v.length, 'median', v[v.length >> 1], 'p95', v[Math.floor(v.length * 0.95)], 'max', v.at(-1)); }
await browser.close();
