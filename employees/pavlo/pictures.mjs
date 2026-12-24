// A reporter's story with pictures between the paragraphs (#180), typed in the admin, on a slow line.
//   node pictures.mjs      sallimmang on :3000 with Harbour Press, publishing on for Article
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { makeToken } from './tok.mjs';
const BASE = 'http://127.0.0.1:3000';
const UP = Number(process.env.UP ?? 1) * 1024 * 1024; // bytes a second
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const sharp = createRequire(new URL('./package.json', import.meta.url))('sharp');
const shot = async (rgb) => {
  const w = 4032, h = 3024, raw = Buffer.alloc(w * h * 3);
  for (let i = 0; i < raw.length; i++) raw[i] = Math.min(255, rgb[i % 3] + ((Math.random() * 40) | 0));
  return sharp(raw, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();
};
const files = [];
for (const [name, rgb] of [['quay', [40, 80, 120]], ['crane', [160, 110, 40]], ['crowd', [60, 130, 70]]]) files.push({ name: `${name}.jpg`, mimeType: 'image/jpeg', buffer: await shot(rgb) });
console.log('photos', files.map((f) => `${(f.buffer.length / 1e6).toFixed(1)} MB`).join(' '));
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const p = await ctx.newPage();
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
const cdp = await ctx.newCDPSession(p);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 30, downloadThroughput: 4e6, uploadThroughput: UP });
await p.goto(`${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`);
const box = p.locator('[contenteditable=true]').first();
const shape = async (label) => console.log(`[box] ${label}:`, await box.evaluate((el) => [...el.children].map((c) => c.querySelector('img') ? `<PICTURE cap="${c.querySelector('textarea')?.value ?? ''}">` : c.innerText.trim() || `<empty ${c.tagName}>`).join(' | ')));
const seen = async (label) => {
  await p.screenshot({ path: `${label}.png` });
  console.log(`[said on screen] ${label}:`, await p.evaluate(() => [...document.querySelectorAll('main [role=alert], main [role=status], main .said, main p')].filter((e) => { const r = e.getBoundingClientRect(); return e.innerText.trim() && r.bottom > 0 && r.top < innerHeight; }).map((e) => e.innerText.trim()).join(' / ').slice(0, 300)));
};
await p.fill('[name=f_headline]', 'Quay wall: what the divers found');
await box.click(); await p.keyboard.type('Divers went down on Monday.'); await p.keyboard.press('Enter');
const add = async (file) => {
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'), p.getByRole('button', { name: 'Add picture', exact: true }).click()]);
  await chooser.setFiles(file);
};
// wait for each one, as you learn to
await add(files[0]); await p.waitForTimeout(6000);
await box.locator('figcaption').first().click(); await p.keyboard.type('The north end of the wall, Monday.');
await box.locator('figure input').first().fill('Grey stone wall with a dark gap at the waterline');
await box.locator(':scope > p').last().click(); await p.keyboard.type('What they found was a gap you could drive a van into.'); await p.keyboard.press('Enter');
await add(files[1]); await p.waitForTimeout(7000);
await p.keyboard.type('The crane arrives in January.'); await p.keyboard.press('Enter');
await shape('second added');
await seen('1-two-in');
// third, then press Save at the bottom of the page at once, as someone in a hurry does
await box.locator('p').last().click(); await p.keyboard.press('End'); await p.keyboard.press('Enter');
await add(files[2]);
const save = p.getByRole('button', { name: "Save, don't publish", exact: true }).last();
await save.click();
await p.waitForTimeout(700);
const where = () => p.evaluate(() => { const el = [...document.querySelectorAll('main *')].find((e) => e.childElementCount === 0 && /press Save|still going|going up/i.test(e.textContent)); if (!el) return 'no message'; const r = el.getBoundingClientRect(); return `"${el.textContent}" at y=${Math.round(r.top)} of a ${innerHeight}px window`; });
console.log('after Save:', await where());
await seen('2-save-while-going-up');
console.log('button now:', await save.evaluate((b) => `${b.innerText} disabled=${b.disabled} aria=${b.getAttribute('aria-disabled')}`), 'url', p.url().slice(21, 60));
await p.waitForTimeout(8000);
await seen('3-after-it-arrived'); console.log('once up:', await where());
await shape('after waiting');
console.log('still on the new-entry page:', p.url().includes('/new'));
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Publish', exact: true }).last().click()]);
console.log('published ->', (await p.locator('main').innerText()).slice(0, 80).replace(/\n+/g, ' / '));
const id = new URL(p.url()).searchParams.get('added');
const token = await makeToken('website2', ['article'], 'read');
const got = await (await fetch(`${BASE}/api/types/article/entries/${id}`, { headers: { authorization: `Bearer ${token}` } })).json();
console.log('site html:', got.html.body);
for (const m of got.html.body.matchAll(/src="([^"]+)"/g)) { const r = await fetch(m[1]); console.log('  picture', r.status, `${((await r.arrayBuffer()).byteLength / 1e3).toFixed(0)} KB`); }
writeFileSync('pictures.json', JSON.stringify({ id }));
await browser.close();
