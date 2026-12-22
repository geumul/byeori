// node probe-same-names.mjs <checkout> <port> [shots]: entries that share a name, in the list, delete refused, type change refused and the API's 409.
// Chrome at 375. Copy into $TMPDIR/pw (playwright-core).
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, shots] = process.argv.slice(2); const file = join(mkdtempSync(join(process.env.TMPDIR, 'sn-')), 'a.db');
const at = (f) => import(join(resolve(co), 'src', f)); const { openStore } = await at('store.ts'); const { createType } = await at('types.ts'); const { createEntry } = await at('entries.ts'); const { issueToken } = await at('tokens.ts');
const must = (r) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; }; const st = openStore(file); const F = (label, kind = 'text', more = {}) => ({ label, kind, required: false, ...more });
must(createType(st, { label: 'Guest', fields: [F('Name'), F('Town')] })); must(createType(st, { label: 'Room', fields: [F('Colour')] }));
must(createType(st, { label: 'Booking', fields: [F('From', 'date'), F('Nights', 'number'), F('Guest', 'reference', { target: 'guest' }), F('Room', 'reference', { target: 'room' }), F('Notes', 'long_text'), F('Paid', 'yes_no')] }));
const add = (t, d) => must(createEntry(st, t, d)).entry; const ana = add('guest', { name: 'Ana', town: 'Busan' }); add('guest', { name: 'Ana', town: 'Seoul' }); add('guest', { name: 'Ana' }); add('guest', { name: 'Ana, Busan' }); const blue = add('room', { colour: 'Blue' });
const g = ana.id, r = blue.id; add('booking', { from: '2026-12-26', nights: 2, guest: g, room: r }); add('booking', { from: '2027-01-02', nights: 3, guest: g, room: r }); add('booking', { from: '2027-01-02', nights: 5, guest: g, room: r }); add('booking', { guest: g, room: r });
add('booking', { guest: g, notes: 'Late, after ten\nand a cot\n' + 'x'.repeat(100), from: '2027-02-01' }); add('booking', { guest: g, notes: 'Late, after ten\nand a cot\n' + 'x'.repeat(100), from: '2027-03-01' }); add('booking', {}); add('booking', {});
let token; try { token = issueToken(st, { name: 'p', access: 'read+write', types: 'every' }).secret; } catch (e) { console.log('token', e.message); } st.close();
const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] }); const S = `http://127.0.0.1:${port}`;
for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((q) => setTimeout(q, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } })).newPage(); p.setDefaultTimeout(5000);
const shot = async (n) => { console.log(`   width ${await p.evaluate(() => document.documentElement.scrollWidth)}`); if (shots) await p.screenshot({ path: join(shots, n + '.png'), fullPage: true }); }; const flat = (t) => t.replace(/\s+/g, ' ');
try {
  await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button');
  for (const t of ['guest', 'booking']) { await p.goto(`${S}/admin/types/${t}/entries`); console.log(`\n${t} list`); for (const l of await p.locator('main li').allInnerTexts()) console.log('   ' + flat(l)); await shot('list-' + t); }
  await p.goto(`${S}/admin/types/guest/entries/${g}`); await p.locator('main a, main button').filter({ hasText: /Delete/ }).first().click(); const del = p.getByRole('button', { name: 'Delete entry' }); if (await del.count()) await del.click(); console.log('\ndelete refused\n   ' + flat(await p.locator('[role=alert]').innerText())); await shot('delete');
  await p.goto(`${S}/admin/types/booking`); await p.locator('[name=required_nights]').check(); await p.locator('button.main').first().click(); console.log('\ntype refused\n   ' + flat(await p.locator('[role=alert]').innerText())); await shot('type');
  const secret = typeof token === 'string' ? token : token?.token ?? token?.secret; if (secret) { const a = await fetch(`${S}/api/types/guest/entries/${g}?version=1`, { method: 'DELETE', headers: { authorization: 'Bearer ' + secret } }); console.log('\napi', a.status, await a.text()); } else console.log('token looks like', token);
} catch (e) { console.log('STOPPED', e.message.slice(0, 400), p.url()); }
await b.close(); s.kill('SIGINT');
