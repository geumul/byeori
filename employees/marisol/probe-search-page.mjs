// node probe-search-page.mjs <checkout> <port> <shots>: the search box on the entry list in Chrome, JS off, keyboard only: find, focus, older, open and
// Back, nothing found, long words at 375. Copy into $TMPDIR/pw (playwright-core).
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, shots] = process.argv.slice(2); const db = join(mkdtempSync(join(process.env.TMPDIR, 'sp-')), 'a.db');
const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: db, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const S = `http://127.0.0.1:${port}`; for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const x = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1100, height: 800 } }); const p = await x.newPage(); p.setDefaultTimeout(5000);
const { openStore } = await import(join(resolve(co), 'src/store.ts')); const st = openStore(db);
const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, hidden: false, ...more });
st.createType({ key: 'person', label: 'Person', fields: [F('name', 'Name', 'text')] });
st.createType({ key: 'recipe', label: 'Recipe', fields: [F('title', 'Title', 'text'), F('method', 'Method', 'long_text'), F('cook', 'Cook', 'reference', { target: 'person' })] });
const ana = st.createEntry('person', { name: 'Ana' }).id;
for (let i = 0; i < 200; i++) st.createEntry('recipe', { title: i === 7 ? '김치찌개' : `Dish ${i}`, method: i === 40 ? 'Finish with parsley.' : 'Boil.', cook: i % 50 ? null : ana });
const at = async (what) => console.log(`${what}\n   ${decodeURIComponent(p.url().slice(S.length))} | title: ${await p.title()}\n   line: ${await p.locator('#found').textContent({ timeout: 300 }).catch(() => '-')} | rows: ${await p.locator('ul.rows li').count()} | focus: ${await p.locator(':focus').first().evaluate((e) => `${e.tagName}#${e.id} ${e.textContent.slice(0, 40)}`, null, { timeout: 300 }).catch(() => 'none')} | too wide: ${await p.locator('html').evaluate((e) => e.scrollWidth - e.clientWidth)}`);
try {
  await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await Promise.all([p.waitForNavigation(), p.keyboard.press('Enter')]);
  await p.goto(`${S}/admin/types/recipe/entries`); await at('list'); await p.screenshot({ path: join(shots, 'search-list-1100.png') });
  const go = async (text) => { await p.fill('#q', text); await p.focus('#q'); await Promise.all([p.waitForNavigation(), p.keyboard.press('Enter')]); };
  await go('parsley'); await at('parsley'); await p.screenshot({ path: join(shots, 'search-one-1100.png') });
  await p.keyboard.press('Tab'); await at('Tab'); await p.keyboard.press('Tab'); await at('Tab'); await Promise.all([p.waitForNavigation(), p.keyboard.press('Enter')]); await at('Enter');
  await p.goBack(); await at('Back');
  await go('김치'); await at('김치'); await go('ana'); await at('ana'); await go('dish'); await at('dish');
  await p.getByRole('link', { name: 'Older entries' }).click(); await at('older'); await p.getByRole('link', { name: 'Show all entries' }).click(); await at('all');
  await p.setViewportSize({ width: 375, height: 800 }); await p.emulateMedia({ colorScheme: 'dark' });
  await go('w'.repeat(90)); await at('90 w at 375'); await p.screenshot({ path: join(shots, 'search-none-375.png') }); await go('dish 1'); await at('dish 1 at 375'); await p.screenshot({ path: join(shots, 'search-some-375.png') });
  const box = await p.locator('#q').boundingBox(), btn = await p.getByRole('button', { name: 'Find' }).boundingBox(); console.log('box', box, 'button', btn);
} catch (e) { console.log('STOPPED', p.url(), e.stack.slice(0, 600)); }
await b.close(); s.kill('SIGINT'); process.exit();
