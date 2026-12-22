// node probe-back-add.mjs <checkout> <port>: Back then Add in Chrome, with and without the back/forward cache, JS off (#84).
// Also Back onto a refused page and onto Update the lists. Copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2); const { openStore } = await import(resolve(co, 'src/store.ts')); const { createType } = await import(resolve(co, 'src/types.ts'));
const base = `http://127.0.0.1:${port}`; const F = (label, kind, more = {}) => ({ label, kind, required: false, ...more });
for (const cache of [true, false]) {
  const f = join(mkdtempSync(join(process.env.TMPDIR, 'ba-')), 'a.db'); const st = openStore(f);
  createType(st, { label: 'Person', fields: [F('Name', 'text')] }); createType(st, { label: 'Recipe', fields: [F('Title', 'text', { required: true }), F('Cook', 'reference', { target: 'person' }), F('Body', 'long_text')] }); st.createEntry('person', { name: 'Ana' });
  const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, SALLIMMANG_PORT: port, PORT: port, SALLIMMANG_DB: f, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/admin/login')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], ignoreDefaultArgs: cache ? ['--disable-back-forward-cache'] : [] }); const p = await (await b.newContext({ javaScriptEnabled: false })).newPage(); p.setDefaultTimeout(5000);
  const count = (t) => [...st.allEntries('recipe')].filter((e) => e.data.title === t).length; const add = async () => { await p.getByRole('button', { name: 'Add entry' }).click(); await p.waitForLoadState(); };
  const type = (t) => p.fill('[name=f_title]', t); const boxes = async () => `box "${await p.inputValue('[name=f_title]').catch(() => '-')}"`; const said = async () => (await p.locator('[role=status],[role=alert]').allInnerTexts()).join(' ').replace(/\s+/g, ' ');
  // With the cache on Playwright never hears the page come back, so don't wait for it. Back onto a refused page is Chrome's "Confirm Form Resubmission": reload says yes to it.
  const back = async () => { const e = await p.goBack({ timeout: 1500 }).then(() => null, (e) => e); if (e && /CACHE_MISS/.test(e.message)) { await p.waitForTimeout(500); await p.reload(); return 'resubmitted, '; } await p.waitForTimeout(200); return ''; };
  const step = async (w, g) => { try { await g(); } catch (e) { console.log(`  ${w} STOPPED at ${p.url()}: ${e.message.split('\n')[0]}`); } };
  console.log(`\nback/forward cache ${cache ? 'on' : 'off'}`);
  await p.goto(base + '/admin/login'); await p.fill('[type=password]', 'pw'); await p.click('button'); await p.goto(base + '/admin/types/recipe/entries/new');
  await step('first visit', async () => { await type('Dal'); await add(); await back(); const s = await boxes(); await add(); console.log(`  first visit, Back, Add: ${count('Dal')} Dal | ${s} | ${await said()}`); });
  await step('second', async () => { await type('Rye'); await add(); await back(); const s = await boxes(); await add(); console.log(`  after an add, Back, Add: ${count('Rye')} Rye | ${s} | ${await said()}`); });
  await step('three times', async () => { await type('Naan'); await add(); for (let i = 0; i < 3; i++) { await back(); await add(); } console.log(`  three times over: ${count('Naan')} Naan`); });
  await step('typed over', async () => { await type('Ramen'); await add(); await back(); await type('Kimchi'); await add(); console.log(`  Back, typed over: ${count('Ramen')} Ramen, ${count('Kimchi')} Kimchi | ${await said()}`); });
  await step('reload', async () => { await type('Miso'); await add(); await back(); await p.reload(); await type('Miso'); await add(); console.log(`  Back, reload, same again: ${count('Miso')} Miso`); });
  await step('two back', async () => { await type('One'); await add(); await type('Two'); await add(); await back(); await back(); const s = await boxes(); await add(); console.log(`  two adds, Back twice, Add: ${count('One')} One, ${count('Two')} Two | ${s}`); });
  await step('refused', async () => { await p.goto(base + '/admin/types/recipe/entries/new'); await p.locator('[name=f_title]').evaluate((e) => e.removeAttribute('required')).catch(() => {}); await p.fill('[name=f_body]', 'Boil'); await add(); const r = await said(); await type('Pho'); await add(); const how = await back(); const s = `${how}${await p.title()} ${await boxes()}`; await add().catch(() => {}); console.log(`  refused first (${r.slice(0, 40)}), fixed, Back, Add: ${count('Pho')} Pho | ${s}`); });
  await step('lists', async () => { await p.goto(base + '/admin/types/recipe/entries/new'); await type('Tteok'); await p.getByRole('button', { name: 'Update the lists' }).click(); await add(); const how = await back(); const s = `${how}${await p.title()} ${await boxes()}`; await add().catch(() => {}); console.log(`  Update the lists, Add, Back, Add: ${count('Tteok')} Tteok | ${s}`); });
  await step('bad', async () => { for (const q of ['?id=1', '?id=', '?id=a&id=b', '?id[]=x', '?id=' + st.listEntries('person').entries[0].id, '?added=a&added=b', '?added=%00', '?id=1&added=%0d%0aX-A:1']) { const r = await p.goto(base + '/admin/types/recipe/entries/new' + q); const u = new URL(p.url()); console.log(`  ${q.slice(0, 26)}: ${r.status()} ${u.search.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>')} ${(await said()) || 'nothing said'}, blank: ${await boxes()}`); } });
  await b.close(); st.close(); c.kill('SIGINT'); await new Promise((r) => c.on('exit', r));
}
