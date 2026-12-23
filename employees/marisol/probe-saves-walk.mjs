// node probe-saves-walk.mjs <checkout> <port> <shots>: a script overwrites an entry, find the earlier save, put it back, one that doesn't fit (does what it says), stale, delete them, Back. Chrome, JS off, 375 and 1100. Copy into $TMPDIR/pw.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, shots] = process.argv.slice(2);
const at = (f) => import(join(resolve(co), 'src', f)); const { openStore } = await at('store.ts'); const { createType } = await at('types.ts'); const E = await at('entries.ts'); const { issueToken } = await at('tokens.ts');
const must = (r) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; }; const F = (label, kind = 'text', more = {}) => ({ label, kind, required: false, ...more });
for (const width of [375, 1100]) {
  const file = join(mkdtempSync(join(process.env.TMPDIR, 'sw-')), 'a.db'); const st = openStore(file);
  must(createType(st, { label: 'Person', fields: [F('Name', 'text', { required: true })] })); must(createType(st, { label: 'Recipe', fields: [F('Title', 'text', { required: true }), F('Method', 'long_text'), F('Course', 'choice', { choices: [{ label: 'Soup' }, { label: 'Side' }] }), F('Cook', 'reference', { target: 'person', required: true }), F('N'.repeat(60), 'yes_no')] }));
  const add = (t, d) => must(E.createEntry(st, t, d, undefined, 'admin')).entry; const ana = add('person', { name: 'Ana' }), kim = add('person', { name: 'Kim' });
  const tart = add('recipe', { title: 'Lemon tart', method: 'Zest.\nBake.', course: 'side', cook: ana.id }); const tok = issueToken(st, { name: 'w'.repeat(60), access: 'read+write', types: 'every' }); st.close();
  const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] }); const S = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((q) => setTimeout(q, 100)); } }
  const api = async (data) => { const h = { authorization: `Bearer ${tok.secret}`, 'content-type': 'application/json' }, u = `${S}/api/types/recipe/entries/${tart.id}`; const v = (await (await fetch(u, { headers: h })).json()); const r = await fetch(u, { method: 'PATCH', headers: h, body: JSON.stringify({ version: v.version ?? v.entry?.version, data }) }); if (!r.ok) console.log('API', r.status, await r.text()); };
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const x = await b.newContext({ javaScriptEnabled: false, viewport: { width, height: 700 }, colorScheme: width === 375 ? 'dark' : 'light' }); const p = await x.newPage(); p.setDefaultTimeout(6000);
  let n = 0; const say = async (what, q = p) => { await q.waitForTimeout(250); const r = await q.evaluate(() => ({ wide: document.documentElement.scrollWidth, focus: (document.activeElement?.innerText || document.activeElement?.name || document.activeElement?.tagName || '').slice(0, 90) })); console.log(`\n[${width}] ${what}${r.wide > width ? `  TOO WIDE ${r.wide}` : ''}  | focus: ${r.focus.replace(/\n/g, ' ')}\n   ` + (await q.locator('main').innerText()).replace(/\n+/g, '\n   ').slice(0, 1500)); await q.screenshot({ path: join(shots, `s${width}-${String(++n).padStart(2, '0')}.png`), fullPage: true }); };
  const press = (t, q = p) => q.click(`button:has-text("${t}")`), go = (t) => p.click(`main a:has-text("${t}")`);
  try {
    await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button'); const R = `${S}/admin/types/recipe/entries/${tart.id}`;
    await api({ title: 'X'.repeat(90), method: null, cook: kim.id, ['n'.repeat(60)]: true }).catch((e) => console.log(e.message)); await api({ title: 'wiped' });
    await p.goto(R); await go('Earlier saves'); await say('list'); await p.locator('ul.rows a').last().click(); await say('the good one'); const stale = await x.newPage(); await stale.goto(p.url());
    await press('Put these values back'); await say('put back'); await press('Put these values back', stale); await say('same button in the other tab', stale);
    await api({ title: 'wiped again' }); const third = await x.newPage(); await third.goto(`${R}/saves/1`); await api({ method: 'junk' }); await press('Put these values back', third); await say('stale', third); await press('Put these values back', third); await say('pressed again, as shown', third);
    await api({ cook: kim.id }); await p.goto(`${S}/admin/types/person/entries/${ana.id}/delete`); await press('Delete'); await p.goto(`${R}/saves/1`); await say('cook deleted: one save'); await press('Put these values back'); await say("doesn't fit");
    await p.goto(`${S}/admin/types/person/entries`); await go('Deleted entries'); await go('Ana'); await press('Bring back'); await p.goto(`${R}/saves/1`); await press('Put these values back'); await say('back with its cook');
    await go('Earlier saves'); await go('Delete earlier saves'); await say('ask'); await press('Delete earlier saves'); await say('deleted'); await p.goBack(); await say('Back'); await p.goto(`${R}/saves/1`); await say('old address'); await p.goto(`${R}/saves`); await say('list, empty');
  } catch (e) { console.log('STOPPED', e.message.slice(0, 400), p.url()); await say('here'); }
  await b.close(); s.kill('SIGINT'); await new Promise((r) => s.once('exit', r));
}
