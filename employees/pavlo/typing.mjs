// #372 again: keep typing while a photo goes up on a slow line, three ways of getting at Add picture, then Save too early.
import { BASE, browser, as, main } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const sharp = createRequire(new URL('./package.json', import.meta.url))('sharp');
const w = 4032, h = 3024, raw = Buffer.alloc(w * h * 3); for (let i = 0; i < raw.length; i++) raw[i] = 90 + ((Math.random() * 40) | 0);
const photo = { name: 'quay.jpg', mimeType: 'image/jpeg', buffer: await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 85 }).toBuffer() };
console.log('photo', (photo.buffer.length / 1e6).toFixed(1), 'MB');
for (const way of ['click', 'enter on the button', 'never clicked in the text', 'save too early']) {
  const p = await as(11);
  const cdp = await p.context().newCDPSession(p); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 4e6, uploadThroughput: 0.3 * 1024 * 1024 });
  await p.goto(`${BASE}/admin/types/article/entries/new`);
  await p.fill('[name=f_headline]', 'Typing while it goes up: ' + way);
  const box = p.locator('[contenteditable=true]').first();
  if (way !== 'never clicked in the text') { await box.click(); await p.keyboard.type('Divers went down on Monday.'); await p.keyboard.press('Enter'); }
  const button = p.getByRole('button', { name: 'Add picture', exact: true });
  const chooser = p.waitForEvent('filechooser');
  if (way === 'enter on the button') { await button.focus(); await p.keyboard.press('Enter'); } else await button.click();
  await (await chooser).setFiles(photo);
  const t = Date.now();
  await p.keyboard.type('What they found was a gap you could drive a van into.', { delay: 60 }); await p.keyboard.press('Enter'); await p.keyboard.type('The crane arrives in January.', { delay: 60 });
  const shape = () => box.evaluate((el) => [...el.children].map((c) => (c.querySelector('img') ? '<PICTURE>' : c.innerText.trim() || '_')).join(' | '));
  console.log(`== ${way}: typed for ${((Date.now() - t) / 1000).toFixed(1)} s`);
  if (way === 'save too early') {
    const save = p.getByRole('button', { name: "Save, don't publish", exact: true }).last();
    await save.click(); await p.waitForTimeout(500);
    console.log('said, on screen:', await p.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.childElementCount === 0 && /going up|press save|still/i.test(e.textContent) && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0).map((e) => e.textContent.trim())));
  }
  await p.locator('figure img').first().waitFor({ timeout: 90000 }); await p.waitForTimeout(1000);
  console.log('arrived after', ((Date.now() - t) / 1000).toFixed(1), 's:', await shape(), '| still a new page:', p.url().includes('/new'));
  await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: "Save, don't publish", exact: true }).last().click()]);
  console.log('after save:', await shape());
  await p.context().close();
}
await browser.close();
