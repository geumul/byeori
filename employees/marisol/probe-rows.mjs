// node probe-rows.mjs <checkout> <port> <shots> [entries]: the entry list with bookings (two references), tools, emoji and odd text in Chrome,
// light, dark and phone, then ms and KB of the list page at [entries]. Copy into $TMPDIR/pw (playwright-core).
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, shots, n = '0'] = process.argv.slice(2); const d = mkdtempSync(join(process.env.TMPDIR, 'rw-')); const db = join(d, 'a.db');
const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more }); const file = join(d, 't.json');
writeFileSync(file, JSON.stringify({ sallimmang: 5, types: [
  { key: 'person', label: 'Person', fields: [F('name', 'Name', 'text')] }, { key: 'room', label: 'Room', fields: [F('name', 'Name', 'text')] },
  { key: 'booking', label: 'Booking', fields: [F('guest', 'Guest', 'reference', { target: 'person' }), F('room', 'Room', 'reference', { target: 'room' }), F('day', 'Day', 'date'), F('paid', 'Paid', 'yes_no'), F('nights', 'Nights', 'number')] },
  { key: 'tool', label: 'Tool', fields: [F('name', 'Name', 'text'), F('who', 'Borrowed by', 'reference', { target: 'person' }), F('since', 'Since', 'date'), F('note', 'Note', 'text')] } ] }));
const s = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: db, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const S = `http://127.0.0.1:${port}`; for (let i = 0; i < 60; i++) { try { await fetch(S + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const x = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1100, height: 800 } }); const p = await x.newPage(); p.setDefaultTimeout(5000);
const press = (m) => p.getByRole('button', { name: m }).first().click();
try {
  await p.goto(S + '/admin/login'); await p.fill('input[type=password]', 'pw'); await press(/Log in/);
  await p.goto(S + '/admin/load-types'); await p.setInputFiles('input[type=file]', file); await press(/See what/); await press(/^Load$/);
  const { openStore } = await import(join(resolve(co), 'src/store.ts')); const st = openStore(db);
  const add = (t, data) => st.createEntry(t, data);
  const id = (e) => e.id ?? e.entry?.id;
  const ana = id(add('person', { name: 'Ana' })), ben = id(add('person', { name: 'Ben' })), blue = id(add('room', { name: 'Blue' })), attic = id(add('room', { name: 'Attic' }));
  add('booking', { guest: ana, room: blue, day: '2026-12-24', paid: true, nights: 2 }); add('booking', { guest: ben, room: attic, day: null, paid: false, nights: null }); add('booking', { guest: ana, room: blue, day: '2027-01-02', paid: null, nights: 1 }); add('booking', { guest: ana, room: null, day: null, paid: null, nights: null }); add('booking', { guest: null, room: null, day: null, paid: null, nights: null });
  add('tool', { name: 'Drill', who: ana, since: '2026-12-01', note: null }); add('tool', { name: 'Drill', who: ana, since: '2026-12-02', note: 'blunt' }); add('tool', { name: 'Ladder', who: null, since: null, note: 'a'.repeat(59) + '😀 after the emoji' }); add('tool', { name: 'Saw', who: ben, since: null, note: '<b>x</b> & "y"' });
  for (const t of ['booking', 'tool']) for (const [w, scheme] of [[1100, 'light'], [375, 'dark']]) {
    await p.setViewportSize({ width: w, height: 800 }); await p.emulateMedia({ colorScheme: scheme }); await p.goto(`${S}/admin/types/${t}/entries`);
    if (w === 1100) for (const li of await p.locator('ul.rows li').all()) console.log(t, JSON.stringify(await li.evaluate((e) => [e.querySelector('a').textContent, e.querySelector('p')?.textContent ?? '-'])));
    await p.screenshot({ path: join(shots, `rows-${t}-${w}.png`) });
  }
  await p.emulateMedia({ forcedColors: 'active' }); await p.setViewportSize({ width: 1100, height: 800 }); await p.goto(`${S}/admin/types/tool/entries`); await p.locator('ul.rows a').first().focus(); await p.screenshot({ path: join(shots, 'rows-forced.png') });
  if (+n) { for (let i = 0; i < +n; i++) add('booking', { guest: i % 2 ? ana : ben, room: i % 3 ? blue : attic, day: '2027-02-' + String(1 + (i % 28)).padStart(2, '0'), paid: true, nights: i }); const cookie = (await x.cookies()).map((c) => `${c.name}=${c.value}`).join('; ');
    const ms = []; let size; for (let i = 0; i < 20; i++) { const t0 = performance.now(); const r = await fetch(`${S}/admin/types/booking/entries`, { headers: { cookie } }); size = (await r.arrayBuffer()).byteLength; ms.push(performance.now() - t0); } ms.sort((a, c) => a - c); console.log(`${n} bookings: median ${ms[10].toFixed(1)} ms, worst ${ms[19].toFixed(1)} ms, ${(size / 1024).toFixed(0)} KB`); }
} catch (e) { console.log('STOPPED', p.url(), e.stack.slice(0, 600)); }
await b.close(); s.kill('SIGINT'); process.exit();
