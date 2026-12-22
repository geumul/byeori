// node probe-ref-walk.mjs <checkout> <port>: references in Chrome, JS off. Load a file with two types that point at each other,
// then only the admin: rename the target, add, delete refused, do what it says, remove the field, delete refused, do what it says.
// Copy into $TMPDIR/pw (playwright-core). Screenshots go to <checkout>/../ref-*.png.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2);
const d = mkdtempSync(join(process.env.TMPDIR, 'rw-'));
const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
const file = join(d, 'types.json');
writeFileSync(file, JSON.stringify({ sallimmang: 5, types: [
  { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text', { required: true }), F('cook', 'Cook', 'reference', { target: 'person' })] },
  { key: 'person', label: 'Person', fields: [F('name', 'Name', 'text', { required: true }), F('favourite', 'Favourite', 'reference', { target: 'recipe' })] } ] }));
const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, SALLIMMANG_PORT: port, PORT: port, SALLIMMANG_DB: join(d, 'a.db'), SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 600, height: 700 } })).newPage();
const main = async () => (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
const alert = async () => { const a = p.locator('[role=alert]'); return (await a.count()) ? (await a.first().innerText()).replace(/\n+/g, ' | ') : '(no alert)'; };
const say = (w, t) => console.log(`\n## ${w}\n${t}`);
const go = (u) => p.goto(base + u);
try {
  await go('/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button');
  await go('/admin/load-types'); await p.setInputFiles('input[type=file]', file); await p.click('main button'); say('preview', await main());
  await p.click('main button'); say('loaded', await main());
  await go('/admin/types/recipe'); say('type page', await main()); await p.screenshot({ path: resolve(co, '..', 'ref-type.png'), fullPage: true });
  await p.getByRole('button', { name: /^Save/ }).first().click(); say('saved untouched', p.url() + ' ' + (await main()).slice(0, 160));
  await go('/admin/types/person'); const key = p.locator('input[name=key], input[name=type_key]'); if (await key.count()) { await p.locator('summary').first().click(); await key.fill('cook'); await p.getByRole('button', { name: /^Save/ }).first().click(); say('person is now cook', p.url() + ' ' + (await main()).slice(0, 200)); }
  const t = p.url().includes('/cook') ? 'cook' : 'person';
  await go(`/admin/types/${t}/entries/new`); if ((await p.locator('input[name=f_name]').count()) === 0) await go(`/admin/types/${t}`);
  say('add page', (await main()).slice(0, 300)); await p.fill('input[name=f_name]', 'Ana'); await p.getByRole('button', { name: /^Add|^Save/ }).first().click();
  await go(`/admin/types/${t}/entries`); await p.click('main a:has-text("Ana")'); const ana = p.url(); const id = ana.split('/').at(-1);
  await go('/admin/types/recipe/entries/new'); await p.locator('[name=f_title]').fill('Soup'); await p.locator('[name=f_cook]').selectOption({ label: 'Ana' }); await p.getByRole('button', { name: /^Add|^Save/ }).first().click(); say('picked Ana', (await main()).slice(0, 200));
  await go('/admin/tokens'); await p.fill('input[name=name]', 'x'); await p.getByRole('button', { name: 'Make token' }).click(); const secret = (await main()).match(/[A-Za-z0-9_-]{30,}/)?.[0];
  const ask = async (path) => (await fetch(base + '/api/types/' + path, { headers: { authorization: 'Bearer ' + secret } })).json();
  const [row] = (await ask('recipe/entries')).entries; say('a script reads', row.data.title + ', cook: ' + (await ask(t + '/entries/' + row.data.cook)).data.name);
  const del = async (w) => { await go(new URL(ana).pathname + '/delete'); await p.click('main button'); say(w, p.url().endsWith('/delete') ? await alert() : 'GONE ' + (await main()).slice(0, 120)); };
  await del('delete Ana'); await p.screenshot({ path: resolve(co, '..', 'ref-delete.png'), fullPage: true });
  say('keyboard is on', await p.evaluate(() => document.activeElement.getAttribute('role')).catch((e) => e.message));
  await p.click('[role=alert] a:has-text("Soup")'); const soup = p.url(); say('followed Soup', soup.replace(base, ''));
  const box = p.locator('[name=f_cook]'); say('box holds the id', (await box.inputValue()) === id);
  await go('/admin/types/recipe'); const keep = p.locator('input[name=keep_cook]'); await keep.uncheck().catch(() => say('no keep box', '')); await p.getByRole('button', { name: /^Save/ }).first().click(); say('Cook removed from Recipe', (await main()).slice(0, 160));
  await del('delete Ana, Cook removed'); await p.screenshot({ path: resolve(co, '..', 'ref-delete-removed.png'), fullPage: true });
  await p.click('[role=alert] a:has-text("Remove its values")'); say('followed Remove its values', await main()); await p.click('main button'); say('removed', (await main()).slice(0, 200));
  await del('delete Ana again');
} catch (e) { say('STOPPED at ' + p.url(), e.message + '\n' + (await main().catch(() => ''))); }
await b.close(); c.kill('SIGINT');
