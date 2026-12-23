// node probe-looks.mjs <checkout> <port> <shots dir>: every admin page in Chrome, JS off, 375 and 1000 px wide. Says which
// page is wider than the screen, which box or button is under 44px, and which form has not exactly one filled button.
// Copy into $TMPDIR/pw (playwright-core). LONG=1 puts a long name in.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [co, port, shots] = process.argv.slice(2);
const d = mkdtempSync(join(process.env.TMPDIR, 'lk-'));
const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
const file = join(d, 'types.json');
writeFileSync(file, JSON.stringify({ sallimmang: 7, types: [
  { key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text', { required: true }), F('minutes', 'Minutes', 'number'), F('day', 'Day', 'date'), F('starts', 'Starts', 'date_time'), F('veg', 'Vegetarian', 'yes_no'), F('course', 'Course', 'choice', { choices: [{ key: 'soup', label: 'Soup' }, { key: 'bread', label: 'Bread' }] }), F('cook', 'Cook', 'reference', { target: 'person' }), F('method', 'Method', 'long_text')] },
  { key: 'person', label: 'Person', fields: [F('name', 'Name', 'text', { required: true })] } ] }));
const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, SALLIMMANG_PORT: port, PORT: port, SALLIMMANG_DB: join(d, 'a.db'), SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--force-color-profile=srgb'] });
const x = await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 667 } });
const p = await x.newPage();
const look = async (name) => {
  for (const width of [375, 1000]) {
    await p.setViewportSize({ width, height: 667 });
    const r = await p.evaluate(() => {
      const seen = (e) => e.getClientRects().length > 0;
      const small = [...document.querySelectorAll('button, select, textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio])')].filter((e) => seen(e) && e.getBoundingClientRect().height < 43.9).map((e) => (e.name || e.textContent) + ' ' + Math.round(e.getBoundingClientRect().height));
      const forms = [...document.querySelectorAll('main form')].map((f) => [...f.querySelectorAll('button')].map((b) => (getComputedStyle(b).backgroundColor === 'rgb(13, 92, 99)' ? '[#' : '[ ') + b.textContent.trim() + ']').join(''));
      const wide = [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 3).map((e) => e.tagName + ' ' + (e.name ?? e.textContent.slice(0, 20)));
      const nav = document.querySelector('nav')?.getBoundingClientRect().height;
      return { page: document.documentElement.scrollWidth, small, forms, wide, nav };
    });
    console.log(`${name} @${width}: page ${r.page}${r.page > width ? ' TOO WIDE ' + r.wide.join('; ') : ''}, nav ${Math.round(r.nav ?? 0)}${r.small.length ? ', SMALL ' + r.small.join('; ') : ''}${width === 375 ? ' | ' + r.forms.join(' ') : ''}`);
    if (shots) await p.screenshot({ path: join(shots, `${name.replaceAll(' ', '-')}-${width}.png`), fullPage: false });
  }
};
const go = (u) => p.goto(base + u);
const press = (n) => p.getByRole('button', { name: n }).first().click();
try {
  await go('/admin/login'); await look('login'); await p.fill('input[type=password]', 'pw'); await press(/Log in/);
  await go('/admin/load-types'); await look('load'); await p.setInputFiles('input[type=file]', file); await press(/See what/); await look('load preview'); await press(/^Load$/);
  await go('/admin'); await look('types'); await go('/admin/types/new'); await look('new type'); await go('/admin/types/recipe'); await look('type');
  await go('/admin/types/person/entries/new'); await p.fill('[name=f_name]', process.env.LONG ? 'Ana '.repeat(20) : 'Ana'); await press(/^Add/); await look('added');
  await go('/admin/types/recipe/entries/new'); await look('add'); await press(/^Add/); await look('add refused');
  await p.fill('[name=f_starts]', '2026-12-24 7pm'); await press(/^Add/); await look('add bad time'); await p.fill('[name=f_starts]', '2026-12-24 9:30'); await p.fill('[name=f_title]', 'Soup'); const cook = p.locator('[name=f_cook]'); if (await cook.evaluate((e) => e.tagName) === 'SELECT') await cook.selectOption({ index: 1 }); await press(/^Add/);
  await go('/admin/types/recipe/entries'); await look('entries'); await p.click('main a:has-text("Soup")'); await look('entry'); await p.click('a:has-text("Delete this entry")'); await look('delete');
  await go('/admin/types/recipe'); await p.locator('input[name=keep_day]').uncheck(); await press(/^Save/); await go('/admin/types/recipe'); const purge = p.locator('a:has-text("Remove its values"), a:has-text("Remove the values")'); if (await purge.count()) { await purge.first().click(); await look('purge'); }
  await go('/admin/tokens'); await look('tokens'); await p.fill('input[type=text], input:not([type])', 'site'); await press(/Make token/); await look('token made');
  await go('/admin/nothing'); await look('not found');
} catch (e) { console.log('STOPPED at ' + p.url(), e.message); }
await b.close(); c.kill('SIGINT');
