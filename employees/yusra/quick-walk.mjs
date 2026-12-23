// Follows the README quickstart against the released app, then opens step 8's page in several states.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const tmp = process.env.TMPDIR;
const { chromium } = createRequire(tmp + '/pw/package.json')('playwright-core');
const here = '/home/runner/work/byeori/byeori/work/';
const readme = readFileSync(here + 'sallimmang/README.md', 'utf8');
const tpl = readme.split('```html\n')[1].split('\n```')[0];
const server = spawn('node', ['src/main.ts'], {
  cwd: tmp + '/rel/sallimmang',
  env: { ...process.env, SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: `${tmp}/walk-${Date.now()}.sqlite` },
});
await new Promise((r) => setTimeout(r, 1500));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 700, height: 500 } })).newPage();
const A = 'http://127.0.0.1:3000/admin';
const settle = async () => { await p.waitForLoadState(); await p.waitForTimeout(400); };
const press = async (name) => { await p.getByRole('button', { name }).click(); await settle(); };
const follow = async (name) => { await p.getByRole('link', { name }).first().click(); await settle(); };

await p.goto(A);
await p.fill('input[type=password]', 'pick-one');
await p.keyboard.press('Enter'); await settle();
await follow('Make a type');
await p.fill('[name=type_label]', 'Recipe');
const rows = [['Title', 'Text'], ['Cook time', 'Number'], ['Method', 'Long text']];
for (let i = 0; i < rows.length; i++) {
  await p.fill(`[name=new_label_${i}]`, rows[i][0]);
  await p.selectOption(`[name=new_kind_${i}]`, { label: rows[i][1] });
}
await press('Make type');
console.log('AFTER MAKE', p.url(), '\n', await p.locator('body').innerText());
await p.screenshot({ path: here + 's-typepage.png', fullPage: true });
await follow('Entries of this type');
console.log('ENTRIES', p.url(), '\n', await p.locator('body').innerText());

async function add(title, minutes) {
  await follow('Add an entry');
  const boxes = p.locator('form input:not([type=hidden])');
  await boxes.nth(0).fill(title);
  if (minutes) await boxes.nth(1).fill(minutes);
  await press('Add entry');
  await p.goto(A + '/types/recipe/entries');
}
await add('Dal', '40');
await add('Toast', '');

async function token(name, tick) {
  await p.goto(A + '/tokens');
  await p.getByRole('textbox').first().fill(name);
  if (tick) await p.check('#type_recipe');
  await press('Make token');
  const vals = await p.$$eval('input,code,textarea', (e) => e.map((x) => x.value || x.textContent));
  const t = vals.find((v) => v && v.length > 20 && !/\s/.test(v));
  if (!t) console.log('TOKEN PAGE', await p.locator('body').innerText());
  return t;
}
const good = await token('my script', true);
const none = await token('nothing ticked', false);
await p.goto(A + '/tokens');
await p.check('[name=access][value="read+write"]').catch((e) => console.log('no write radio', e.message.split('\n')[0]));
await p.getByRole('textbox').first().fill('writer');
await p.check('#type_recipe');
await press('Make token');
const writer = (await p.$$eval('input,code,textarea', (e) => e.map((x) => x.value || x.textContent))).find((v) => v && v.length > 20 && !/\s/.test(v));
await p.goto(A);
await follow('Change Recipe');
await p.getByText('Cook time', { exact: false }).first().click();
console.log('KEY SHOWN', (await p.locator('body').innerText()).includes('Key: cook_time'));

const q = await b.newPage({ viewport: { width: 700, height: 300 } });
q.on('console', (m) => console.log('  console:', m.text()));
q.on('pageerror', (e) => console.log('  pageerror:', e.message));
async function open(name, tok) {
  const f = `${tmp}/pw/${name}.html`;
  writeFileSync(f, tok === null ? tpl : tpl.replace('PASTE-YOUR-TOKEN-HERE', tok));
  await q.goto('file://' + f);
  await q.waitForTimeout(1200);
  console.log(`== ${name}:`, JSON.stringify(await q.locator('body').innerText()));
  await q.screenshot({ path: here + `s-${name}.png` });
}
await open('works', good);
await open('unpasted', null);
if (none) await open('nothing-ticked', none);
if (writer) await open('write-token', writer);
server.kill();
await new Promise((r) => setTimeout(r, 500));
await open('serveroff', good);
await b.close();
