// node probe-choice-page.mjs <checkout> <port>: the choice list on the type form, in Chrome, done the ways a person would (#52, #83).
// Copy into $TMPDIR/pw (needs playwright-core). Prints what was saved or refused, and whether every link in a refusal lands on a visible box.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
const [co, port] = process.argv.slice(2);
const file = join(mkdtempSync(join(process.env.TMPDIR, 'cp-')), 'a.db');
const srv = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const { openStore } = await import(resolve(co, 'src/store.ts'));
const peek = (key) => { const s = openStore(file); const t = s.getType(key); s.close(); return t?.fields.map((f) => `${f.hidden ? '(removed) ' : ''}${f.key}:${f.kind}${f.choices ? '[' + f.choices.map((c) => (c.hidden ? '-' : '') + c.key).join(' ') + ']' : ''}`).join(' | ') ?? 'NOT SAVED'; };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext()).newPage(); p.setDefaultTimeout(4000);
await p.context().addInitScript(() => addEventListener('DOMContentLoaded', () => { if (!document.querySelector('[role=alert]')) for (const x of document.querySelectorAll('details.field')) x.open = true; })); // saved fields are folded since #104, a refused page is left as it came
await p.goto(base + '/admin/login'); await p.fill('input[type=password]', 'pw'); await p.keyboard.press('Enter'); await p.waitForURL((u) => !u.pathname.includes('login'));
const save = async (what, key) => {
  await Promise.all([p.waitForNavigation(), p.locator('button.main').first().click()]);
  const al = p.locator('[role=alert]'); console.log(`\n${what}`);
  if (await al.count()) {
    console.log('  REFUSED ' + (await al.innerText()).replace(/\s+/g, ' '));
    for (const h of await al.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href').slice(1)))) { const t = p.locator(`[id="${h}"]`); console.log(`  link #${h}: ${(await t.count()) ? ((await t.isVisible()) ? 'visible' : 'HIDDEN') : 'MISSING'}`); }
  } else console.log('  saved');
  console.log('  now: ' + peek(key));
};
const fresh = async (label) => { await p.goto(base + '/admin/new-type'); await p.fill('#type_label', label); await p.fill('#new_label_0', 'Course'); };
const step = async (name, f) => { try { await f(); } catch (e) { console.log(`\n${name}\n  PROBE STOPPED: ${e.message.split('\n')[0]}`); } };

await step('A', async () => { await fresh('Aaa'); await p.selectOption('#new_kind_0', 'choice'); console.log('blocks visible on a blank form (want 0):', await p.locator('.choices:visible').count() - 1); console.log('block visible when Choice:', await p.isVisible('#choice-lines-new-0'));
  await p.focus('#new_kind_0'); await p.keyboard.press('Tab'); console.log('Tab from Kind lands on:', await p.evaluate(() => document.activeElement.id));
  await p.focus('#choice-lines-new-0'); await p.keyboard.type('Soup\nMain dish\nBread'); await save('A three lines, one save', 'aaa'); });
await step('B', async () => { await fresh('Bbb'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', 'Starter\n밥\nDessert'); await save('B one needs a key', 'bbb');
  await p.fill('#choice-addkey-new-0-1', 'rice'); await p.fill('#choice-lines-new-0', 'Coffee'); await save('B key given, Coffee typed in the lines box: should go last', 'bbb'); });
await step('C', async () => { await fresh('Ccc'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', 'Soup'); await p.selectOption('#new_kind_0', 'text'); await save('C lines typed, then Kind back to Text', 'ccc'); });
await step('D', async () => { await p.goto(base + '/admin/types/aaa'); await p.selectOption('#kind_course', 'text'); await save('D saved choice field, no entries yet, Kind to Text', 'aaa'); });
await step('E', async () => { await fresh('Eee'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', 'Soup\nBread\nOld'); await p.fill('#new_label_1', 'Title'); await save('E made', 'eee');
  await p.goto(base + '/admin/types/eee'); await p.uncheck('#choice-keep-course-old'); await save('E Old taken off', 'eee');
  await p.goto(base + '/admin/types/eee'); await p.uncheck('#keep_course'); await save('E Course removed', 'eee');
  await p.goto(base + '/admin/types/eee'); await p.check('#back_course'); await save('E Course brought back', 'eee'); });
await step('F', async () => { await fresh('Fff'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', 'Soup\nBread\nOld'); await save('F made', 'fff');
  await p.goto(base + '/admin/types/fff/entries/new'); await p.selectOption('select[name="f_course"]', 'soup'); await Promise.all([p.waitForNavigation(), p.keyboard.press('Tab').then(() => p.locator('button.main').first().click())]);
  await p.goto(base + '/admin/types/fff'); await p.uncheck('#choice-keep-course-old'); await save('F Old off, nobody has it', 'fff');
  await p.goto(base + '/admin/types/fff'); await p.fill('#choice-lines-course', 'Old'); await save('F Old typed again', 'fff');
  await p.check('#choice-back-course-old'); await p.fill('#choice-addlabel-course-0', ''); await save('F did what it said', 'fff');
  await p.goto(base + '/admin/types/fff'); await p.fill('#choice-label-course-bread', ''); await save('F name cleared', 'fff');
  await p.goto(base + '/admin/types/fff'); await p.uncheck('#choice-keep-course-soup'); await save('F Soup off, one entry has it', 'fff');
  await p.goto(base + '/admin/types/fff'); await p.fill('#choice-label-course-bread', 'Rolls'); await p.fill('#choice-lines-course', 'Tea\nTea'); await save('F rename, and Tea twice', 'fff');
  await p.goto(base + '/admin/types/fff'); await p.fill('#label_course', 'Plate'); await p.fill('#choice-lines-course', 'Tea\nCake'); await save('F field renamed, two more', 'fff');
  for (const id of ['soup', 'bread', 'old', 'tea', 'cake']) await p.uncheck(`#choice-keep-course-${id}`).catch(() => {}); await save('F everything off', 'fff'); });
await step('G', async () => { await p.goto(base + '/admin/types/fff'); const q = await p.context().newPage(); await q.goto(base + '/admin/types/fff'); await q.fill('#choice-lines-course', 'Jam'); await Promise.all([q.waitForNavigation(), q.locator('button.main').first().click()]); await q.close();
  await p.fill('#choice-lines-course', 'Fish'); await save('G somebody else added Jam meanwhile', 'fff'); console.log('  Fish still on the page:', (await p.content()).includes('Fish')); });
await step('H', async () => { await fresh('Hhh'); await p.fill('#new_label_1', 'Title'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', 'Soup\nBread'); await save('H made', 'hhh');
  await p.goto(base + '/admin/types/hhh/entries/new'); await p.selectOption('select[name="f_course"]', 'soup'); await Promise.all([p.waitForNavigation(), p.locator('button.main').first().click()]);
  await p.goto(base + '/admin/types/hhh'); await p.uncheck('#choice-keep-course-soup'); await p.fill('#choice-lines-course', 'Tea'); await save('H Soup off while an entry has it, Tea typed', 'hhh');
  const [q] = await Promise.all([p.context().waitForEvent('page'), p.locator('[role=alert] a[target=_blank]').first().click()]); await q.waitForLoadState(); await q.selectOption('select[name="f_course"]', 'bread'); await Promise.all([q.waitForNavigation(), q.locator('button.main').first().click()]); await q.close();
  await save('H entry fixed in the new tab, Save again, nothing retyped', 'hhh'); });
await step('I', async () => { await fresh('Iii'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', 'Soup\n밥'); await save('I needs a key', 'iii');
  await p.selectOption('#new_kind_0', 'number'); await save('I Kind to Number on the refused page', 'iii');
  await p.goto(base + '/admin/types/iii'); await p.selectOption('#kind_course', 'choice'); await p.fill('#choice-lines-course', 'Soup\nBread'); await save('I back to Choice on the saved type', 'iii');
  await p.goto(base + '/admin/types/iii'); await p.fill('#new_label_0', 'Title'); await save('I a text field too', 'iii');
  await p.goto(base + '/admin/types/iii'); await p.uncheck('#keep_course'); await save('I Course removed', 'iii');
  await p.goto(base + '/admin/types/iii'); console.log('  lines under a removed field, Bring back not ticked (want false):', await p.isVisible('#choice-lines-course'));
  await p.goto(base + '/admin/types/iii'); await p.check('#back_course'); await p.uncheck('#choice-keep-course-soup'); await p.fill('#choice-lines-course', 'Tea'); await save('I brought back with Tea on and Soup off', 'iii'); });
await step('J', async () => { await p.setViewportSize({ width: 375, height: 800 }); const wide = () => p.evaluate(() => document.documentElement.scrollWidth); const x = 'x'.repeat(90); await fresh('Jjj'); await p.selectOption('#new_kind_0', 'choice'); await p.fill('#choice-lines-new-0', `${x}\n밥`); await save('J 90 xs', 'jjj'); console.log('  width refused:', await wide());
  await p.fill('#choice-lines-new-0', ''); await p.fill('#choice-addkey-new-0-0', 'xs'); await p.fill('#choice-addkey-new-0-1', 'rice'); await save('J', 'jjj'); await p.goto(base + '/admin/types/jjj'); console.log('  width saved:', await wide()); await p.uncheck('#choice-keep-course-xs'); await save('J off', 'jjj'); await p.goto(base + '/admin/types/jjj'); console.log('  width with it removed:', await wide()); });
await b.close(); srv.kill('SIGINT');
