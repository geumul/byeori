// node probe-deleted-walk.mjs <checkout> <port> <shots>: delete by mistake, find it, bring it back, do what each refusal says, old pages, Back. Chrome, JS off, 375 and 1100. Copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, shots] = process.argv.slice(2);
const at = (f) => import(join(resolve(co), 'src', f)); const { openStore } = await at('store.ts'); const { createType } = await at('types.ts'); const E = await at('entries.ts'); const { issueToken } = await at('tokens.ts');
const must = (r) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; }; const F = (label, kind = 'text', more = {}) => ({ label, kind, required: false, ...more });
for (const width of [375, 1100]) {
  const file = join(mkdtempSync(join(process.env.TMPDIR, 'dw-')), 'a.db'); const st = openStore(file);
  must(createType(st, { label: 'Person', fields: [F('Name', 'text', { required: true })] })); must(createType(st, { label: 'Recipe', fields: [F('Title', 'text', { required: true }), F('Method', 'long_text'), F('Course', 'choice', { choices: [{ label: 'Soup' }, { label: 'Side' }] }), F('Cook', 'reference', { target: 'person', required: true })] }));
  const add = (t, d) => must(E.createEntry(st, t, d, undefined, 'admin')).entry; const ana = add('person', { name: 'Ana' }); add('person', { name: 'Kim' });
  const tart = add('recipe', { title: 'Lemon tart', method: 'Zest.\nBake.', course: 'side', cook: ana.id }); const long = add('recipe', { title: 'L' + 'o'.repeat(88) + 'ng', cook: ana.id });
  const tok = issueToken(st, { name: 'w'.repeat(60), access: 'read+write', types: 'every' }); st.close();
  const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] }); const S = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((q) => setTimeout(q, 100)); } }
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const x = await b.newContext({ javaScriptEnabled: false, viewport: { width, height: 700 }, colorScheme: width === 375 ? 'dark' : 'light' }); const p = await x.newPage(); p.setDefaultTimeout(6000);
  let n = 0; const say = async (what) => { const r = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth, focus: (document.activeElement?.innerText || document.activeElement?.name || document.activeElement?.tagName || '').slice(0, 90) })); console.log(`\n[${width}] ${what}${r.wide > width ? `  TOO WIDE ${r.wide}` : ''}  | focus: ${r.focus.replace(/\n/g, ' ')}\n   ` + (await p.locator('main').innerText()).replace(/\n+/g, '\n   ')); await p.screenshot({ path: join(shots, `d${width}-${String(++n).padStart(2, '0')}.png`), fullPage: true }); };
  const press = (t) => p.click(`button:has-text("${t}")`), go = (t) => p.click(`main a:has-text("${t}")`);
  try {
    await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button');
    const R = `${S}/admin/types/recipe/entries`; await p.goto(R); await go('Lemon tart'); const old = await x.newPage(); await old.goto(p.url());
    await go('Delete this entry'); await say('ask'); await press('Delete'); await say('list after delete');
    await go('Deleted entries'); await say('deleted list'); await go('Lemon tart'); await say('one'); const stale = await x.newPage(); await stale.goto(p.url());
    await press('Bring back'); await say('back'); await stale.click('button:has-text("Bring back")'); console.log('\nstale bring back:', (await stale.locator('main').innerText()).split('\n').slice(0, 4).join(' / '));
    await old.fill('[name=f_title]', 'Old typing'); await old.click('button:has-text("Save entry")'); console.log('old form saves:', (await old.locator('[role=alert]').innerText()).slice(0, 200));
    // by a token with a long name, a long title; then the cook goes too
    await fetch(`${S}/api/types/recipe/entries/${long.id}?version=1`, { method: 'DELETE', headers: { authorization: `Bearer ${tok.secret}` } });
    await p.goto(`${R}/${tart.id}/delete`); await press('Delete'); await p.goto(`${S}/admin/types/person/entries/${ana.id}/delete`); await press('Delete');
    await p.goto(`${R}/${tart.id}`); await say('old address'); await go('Look at it'); await press('Bring back'); await say('cook is deleted too');
    // literally what it says
    await p.goto(`${S}/admin`); await say('types'); await p.goto(`${S}/admin/types/person/entries`); await go('Deleted entries'); await go('Ana'); await press('Bring back');
    await p.goto(R); await go('Deleted entries'); await say('two deleted, long names'); await go('Looo'); await say('long one'); await go('Back to deleted'); await go('Lemon tart'); await press('Bring back'); await say('back with its cook');
    await p.goto(`${R}/deleted/${long.id}`); await go('Delete for good'); await say('ask for good'); await press('Delete for good'); await say('gone for good'); await p.goto(`${R}/deleted/${long.id}`); await say('address of one gone for good');
  } catch (e) { console.log('STOPPED', e.message.slice(0, 400), p.url()); await say('here'); }
  await b.close(); s.kill('SIGINT'); await new Promise((r) => s.once('exit', r));
}
