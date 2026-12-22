// node probe-no-label.mjs <checkout> <port>: new field with something set and no Label, in Chrome, then does what the refusal says, both ways.
// Copy into $TMPDIR/pw (needs playwright-core).
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
const [co, port] = process.argv.slice(2);
const file = join(mkdtempSync(join(process.env.TMPDIR, 'nl-')), 'a.db');
const srv = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const { openStore } = await import(resolve(co, 'src/store.ts'));
const peek = (key) => { const s = openStore(file); const t = s.getType(key); s.close(); return t?.fields.map((f) => `${f.key}:${f.kind}${f.choices ? '[' + f.choices.map((c) => c.key).join(' ') + ']' : ''}${f.required ? '!' : ''}`).join(' | ') ?? 'NOT SAVED'; };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 375, height: 800 } })).newPage(); p.setDefaultTimeout(4000);
await p.goto(base + '/admin/login'); await p.fill('input[type=password]', 'pw'); await p.keyboard.press('Enter'); await p.waitForURL((u) => !u.pathname.includes('login'));
const save = async (what, key) => { await Promise.all([p.waitForNavigation(), p.locator('button.main').first().click()]); const al = p.locator('[role=alert]'); console.log('\n' + what);
  if (await al.count()) { console.log('  REFUSED ' + (await al.innerText()).replace(/\s+/g, ' ')); for (const h of await al.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href').slice(1)))) { await al.locator(`a[href="#${h}"]`).click(); console.log(`  link #${h}: visible ${await p.locator(`[id="${h}"]`).isVisible()}, keyboard then goes to ${await p.evaluate(() => document.activeElement.id)}`); } } else console.log('  saved');
  console.log('  now: ' + peek(key) + '  width ' + await p.evaluate(() => document.documentElement.scrollWidth)); };
const start = async (label) => { await p.goto(base + '/admin/new-type'); await p.fill('#type_label', label); await p.fill('#new_label_0', 'Title'); };
await start('Aaa'); await save('nothing set in the four blank ones', 'aaa');
await start('Bbb'); await p.selectOption('#new_kind_1', 'choice'); await p.fill('#choice-lines-new-1', 'Soup\nBread\nTea'); await save('three choices, no Label', 'bbb'); await p.fill('#new_label_1', 'Course'); await save('gave it one', 'bbb');
await start('Ccc'); await p.selectOption('#new_kind_1', 'choice'); await p.fill('#choice-lines-new-1', 'Soup'); await save('no Label', 'ccc'); await p.selectOption('#new_kind_1', 'text'); await save('set back to Text', 'ccc');
await start('Ddd'); await p.check('#new_required_3'); await save('only Required, in the fourth box', 'ddd'); await p.uncheck('#new_required_1'); await save('unticked', 'ddd');
await p.goto(base + '/admin/types/bbb'); await p.selectOption('#new_kind_1', 'number'); await save('saved type, second blank one', 'bbb');
const pick = async (to) => { await p.selectOption('#new_kind_1', 'reference'); if (to) await p.selectOption('#new_target_1', to); };
await start('Eee'); await pick('aaa'); await save('reference, target picked, no Label', 'eee'); console.log('  still picked: ' + await p.inputValue('#new_target_1')); await p.fill('#new_label_1', 'Cook'); await save('gave it one', 'eee');
await start('Fff'); await pick(); await save('reference, nothing picked, no Label', 'fff'); await p.fill('#new_label_1', 'Cook'); await save('gave it one', 'fff'); await p.selectOption('#new_target_1', 'bbb'); await save('picked', 'fff');
await start('Ggg'); await p.locator('summary').nth(2).click(); await p.fill('#new_key_1', 'course'); await save('only a key', 'ggg'); console.log('  key box showing: ' + await p.isVisible('#new_key_1')); await p.screenshot({ path: 'key-only.png', fullPage: true }); await p.fill('#new_key_1', ''); await save('emptied', 'ggg');
await b.close(); srv.kill('SIGINT');
