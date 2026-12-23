// Save, Back, change it back, Save. One person, nobody else.
import { open, logIn, press, back, until } from './test/browser/chrome.ts';
import { withStore } from './test/server.ts';
import { createType } from './src/types.ts';
import { rmSync } from 'node:fs';

const path = `${process.env.TMPDIR}/undo-${Date.now()}.db`;
const after = [];
const t = { after: (f) => after.push(f) };
withStore(path, (store) => createType(store, { label: 'Recipe', fields: [{ label: 'Title', kind: 'text', required: true }] }));

for (const backForwardCache of [true, false]) {
  const { page } = await open(t, path, { backForwardCache });
  await logIn(page);
  await page.goto('/admin/types/recipe/entries/new');
  const box = () => page.locator('main input:not([type=hidden])').first();
  const save = async () => {
    const button = (await page.locator('main button[type=submit], main button:not([type])').first().innerText()).trim();
    await press(page, button);
  };
  await box().fill('Dal');
  await save();
  const entry = '/admin/types/recipe/entries/' + new URL(page.url()).searchParams.get('added');
  await page.goto(entry);
  await box().fill('Dhal');
  await save();
  const cached = await back(page);
  const shown = await box().inputValue();
  await box().fill('Dal');
  await save();
  await until(async () => (await page.evaluate('document.readyState')) === 'complete');
  console.log(JSON.stringify({ backForwardCache, cached, boxAfterBack: shown, typed: 'Dal', url: page.url().replace(/.*\/entries/, '…/entries'), holds: await box().inputValue(), page: (await page.locator('main').innerText()).slice(0, 300) }, null, 1));
}
for (const f of after) await f();
rmSync(path, { force: true });
