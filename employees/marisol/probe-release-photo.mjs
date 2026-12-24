// For probe-release.yml, as .github/probe/photo.mjs: server on 3000 with a Recipe. Adds a type with a picture, puts one in.
// Run from the installed folder, `sharp` comes from there.
import { createRequire } from 'node:module'; import { join } from 'node:path';
const sharp = createRequire(join(process.cwd(), 'x.js'))('sharp'); const b = 'http://127.0.0.1:3000';
const at = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 600);
const { chromium } = createRequire(join(process.cwd(), '..', 'x.js'))('playwright-core'); const c = await chromium.launch({ channel: 'chrome' });
try {
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  await p.goto(b + '/admin'); await p.fill('#password', 'pick-one'); await p.click('button');
  await (async () => { const s = p.getByRole('link', { name: 'Setup', exact: true }); if (await s.count()) await s.first().click(); })(); await p.click('text=Make a type'); await p.getByLabel('Name').fill('Tool'); const f = p.locator('fieldset');
  await f.nth(0).getByLabel('Label').fill('Name'); await f.nth(0).getByLabel('Kind').selectOption({ label: 'Text' });
  await f.nth(1).getByLabel('Label').fill('Photo'); await f.nth(1).getByLabel('Kind').selectOption({ label: 'Picture' });
  await p.getByRole('button', { name: 'Make type' }).click(); await p.goto(b + '/admin/types/tool/entries/new');
  await p.fill('[name=f_name]', 'Drill');
  await p.setInputFiles('[name=file_photo]', { name: 'drill.jpg', mimeType: 'image/jpeg', buffer: await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#c84' } }).jpeg().toBuffer() });
  await p.getByRole('button', { name: 'Add entry' }).click(); console.log(at(await p.locator('main').innerHTML()));
  await p.goto(b + '/admin/types/tool/entries'); await p.getByRole('link', { name: 'Drill' }).click();
  const src = await p.locator('main img').first().getAttribute('src'); const wide = await p.locator('main img').first().evaluate((i) => i.naturalWidth);
  console.log('picture', src, wide, 'wide'); if (!(wide > 0)) process.exitCode = 1;
} finally { await c.close(); }
