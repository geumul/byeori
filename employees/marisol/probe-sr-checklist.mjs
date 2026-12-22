// Does what docs/screen-reader-check.md (sallimmang#47) says, literally, in Chrome with JS off, to see each task reaches
// what it asks you to listen for. Copy into $TMPDIR/pw (needs playwright-core there). node <this> <checkout> <port>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
const [root, port] = [process.argv[2], process.argv[3]];
const dir = `${process.env.TMPDIR}/sr-${Date.now()}`;
const kid = spawn(process.execPath, ['src/main.ts'], { cwd: root, stdio: 'ignore', env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port, SALLIMMANG_DB: `${dir}.sqlite` } });
await new Promise((r) => setTimeout(r, 2000));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  const p = await (await browser.newContext({ javaScriptEnabled: false, baseURL: `http://127.0.0.1:${port}` })).newPage();
  const at = async (what) => console.log(`${what}\n   ${new URL(p.url()).pathname} | h1 ${await p.innerText('h1')} | alert ${JSON.stringify(await p.locator('[role=alert]').allInnerTexts())} | stopped by the browser: ${await p.locator('input:invalid,textarea:invalid').count()} | status ${JSON.stringify(await p.locator('[role=status]').allInnerTexts())}`);
  const press = async (name) => { await p.click(`button:has-text("${name}")`); await p.waitForTimeout(400); };
  await p.goto('/admin/login'); await p.fill('#password', 'no'); await press('Log in'); await at('1 wrong password');
  await p.waitForTimeout(1500); await p.fill('#password', 'pw'); await press('Log in');
  await p.goto('/admin/new-type'); await p.fill('#type_label', 'Recipe'); await p.fill('#new_label_0', 'Title'); await p.fill('#new_label_1', 'Title'); await p.selectOption('#new_kind_1', 'number'); await p.check('#new_required_1');
  await press('Make type'); await at('2 two fields called Title');
  const go = p.locator('[role=alert] a').first(); if (await go.count()) { console.log('   link:', await go.innerText(), await go.getAttribute('href')); await go.click(); console.log('   that box:', await p.locator(await go.getAttribute('href')).evaluate((e) => `${e.name} value=${e.value} invalid=${e.getAttribute('aria-invalid')}`)); }
  await p.goto('/admin/types/recipe'); console.log('   is there a type to go on with in 3?', !(await p.innerText('main')).includes('Not found'), '|', (await p.innerText('main')).slice(0, 80));
  // The checklist doesn't say to fix it, so this does.
  await p.goto('/admin/new-type'); await p.fill('#type_label', 'Recipe'); await p.fill('#new_label_0', 'Title'); await p.fill('#new_label_1', 'Minutes'); await p.selectOption('#new_kind_1', 'number'); await p.check('#new_required_1'); await press('Make type'); await at('2 fixed');
  await p.goto('/admin/types/recipe/entries/new'); await p.fill('#field-0', 'Soup'); await press('Add entry'); await at('3 required box empty');
  await p.fill('#field-1', '10'); await press('Add entry'); await at('3 fixed');
  await p.fill('#field-0', 'Stew'); await p.fill('#field-1', '20'); await press('Add entry'); await at('3 second one');
  await p.goto('/admin/types/recipe/entries'); await p.click('a:has-text("Stew")'); await p.click('text=Delete'); await p.waitForTimeout(300); await at('4 delete'); console.log('  ', (await p.innerText('main')).replace(/\s+/g, ' ').slice(0, 300));
  await p.goto('/admin'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('text=Save all types to a file')]); await d.saveAs(`${dir}.json`);
  await p.goto('/admin/types/recipe'); await p.fill('[name^="new_label_"]', 'Servings'); await press('Save changes'); await at('5 Servings added');
  await p.goto('/admin/types/recipe/entries'); await p.click('a:has-text("Soup")'); await p.fill('#field-2', '4'); await press('Save'); await at('5 filled in');
  const load = async () => { await p.goto('/admin/load-types'); await p.setInputFiles('#file', `${dir}.json`); await press('See what it changes'); };
  await load(); await at('5 preview'); console.log('  ', (await p.innerText('main')).replace(/\s+/g, ' ').slice(0, 500));
  await p.click('text=Cancel, change nothing'); await at('5 cancelled'); await load(); await p.click('button:text-is("Load")'); await p.waitForTimeout(400); await at('5 loaded');
  await p.goto('/admin/tokens'); console.log('6', (await p.innerText('main')).replace(/\s+/g, ' ').slice(0, 200));
} finally { await browser.close(); kid.kill('SIGINT'); }
