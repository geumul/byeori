// Throwaway: walks README steps 4 to 7 in Chrome against a server already on 3000. argv: README path, work folder.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const [, , readme, dir] = process.argv;
const { chromium } = createRequire(join(dir, 'x.js'))('playwright-core');
const script = readFileSync(readme, 'utf8').replace(/\r\n/g, '\n').match(/```js\n([\s\S]*?)```/)[1];
const setup = async (p) => { const s = p.getByRole('link', { name: 'Setup', exact: true }); if (await s.count()) await s.first().click(); };
const b = await chromium.launch({ channel: 'chrome' });
try {
  const p = await b.newPage(); p.setDefaultTimeout(15000);
  await p.goto('http://127.0.0.1:3000/admin'); await p.fill('#password', 'pick-one'); await p.click('button');
  await setup(p); await p.click('text=Make a type'); await p.getByLabel('Name').fill('Recipe');
  const f = p.locator('fieldset');
  const row = async (i, l, k, r) => { await f.nth(i).getByLabel('Label').fill(l); await f.nth(i).getByLabel('Kind').selectOption({ label: k }); if (r) await f.nth(i).getByLabel('Required').check(); };
  await row(0, 'Title', 'Text', true); await row(1, 'Cook time', 'Number'); await row(2, 'Method', 'Long text');
  await p.getByRole('button', { name: 'Make type' }).click(); console.log(await p.locator('[role=status]').innerText());
  await p.click('text=Entries of this type'); await p.click('text=Add an entry');
  await p.getByLabel('Title').fill('Kimchi jjigae'); await p.getByLabel('Cook time').fill('40'); await p.getByLabel('Method').fill('one\ntwo');
  await p.getByRole('button', { name: 'Add entry' }).click(); console.log(await p.locator('main').innerText());
  await setup(p); await p.locator('a[href="/admin/tokens"]').first().click(); await p.getByLabel('Name').fill('my script');
  await p.getByLabel('Recipe').check(); await p.getByRole('button', { name: 'Make token' }).click();
  const t = await p.locator('[role=status] code').innerText();
  writeFileSync(join(dir, 'recipes.mjs'), script.replace('PASTE-YOUR-TOKEN-HERE', t));
  const out = execFileSync('node', [join(dir, 'recipes.mjs')]).toString(); console.log('script said:', out);
  if (out.trim() !== 'Kimchi jjigae, 40 minutes') process.exitCode = 1;
} finally { await b.close(); }
