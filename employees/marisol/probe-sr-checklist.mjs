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
  const form = async (label1, required = true) => { await p.goto('/admin/new-type'); await p.fill('#type_label', 'Recipe'); await p.fill('#new_label_0', 'Title'); await p.check('#new_required_0');
    await p.fill('#new_label_1', label1); await p.selectOption('#new_kind_1', 'number'); if (required) await p.check('#new_required_1'); };
  await form('Title', false); await press('Make type'); await at('2 with the label Title twice');
  await form(''); await press('Make type'); await at('2 as written, Minutes with no label');
  if (!(await p.locator('text=Minutes').count())) { await p.fill('#new_label_0', 'Minutes'); await p.selectOption('#new_kind_0', 'number'); await press('Save changes'); }
  await p.goto('/admin/types/recipe/entries/new'); await press('Add entry'); await at('3 as written, required box empty');
  await p.fill('#field-0', 'Soup'); await p.fill('#field-1', 'ten'); await press('Add entry'); await at('3 with "ten" in Minutes');
  await p.fill('#field-1', '10'); await press('Add entry'); await at('3 fixed');
  const [d] = await Promise.all([p.waitForEvent('download'), p.goto('/admin').then(() => p.click('text=Save all types to a file'))]); await d.saveAs(`${dir}.json`);
  await p.goto('/admin/load-types'); await p.setInputFiles('#file', `${dir}.json`); await press('See what it changes'); await at('5 the same file on the same admin');
  console.log('   Load buttons:', await p.locator('button:text-is("Load")').count());
} finally { await browser.close(); kid.kill('SIGINT'); }
