// node bench-picker.mjs <checkout> <port>: how long the recipe form takes and how big it is with n people to pick from (#57).
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2);
const { openStore } = await import(resolve(co, 'src/store.ts'));
const { createType } = await import(resolve(co, 'src/types.ts'));
const base = `http://127.0.0.1:${port}`;
for (const [n, size, same] of [[30, 200, false], [3000, 200, false], [3000, 5000, false], [3000, 200, true], [30000, 200, false]]) {
  const f = join(mkdtempSync(join(process.env.TMPDIR, 'bp-')), 'a.db'); const st = openStore(f);
  createType(st, { key: 'person', label: 'People', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Bio', kind: 'long_text', required: false }] });
  createType(st, { label: 'Recipe', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Cook', kind: 'reference', required: false, target: 'person' }] });
  for (let i = 0; i < n; i++) st.createEntry('person', { name: same ? 'Paul' : `Person number ${(i * 7919) % n}`, bio: 'x'.repeat(size) });
  st.close();
  const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, SALLIMMANG_PORT: port, PORT: port, SALLIMMANG_DB: f, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let i = 0; i < 100; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const l = await fetch(base + '/admin/login', { method: 'POST', headers: { origin: base }, body: new URLSearchParams({ password: 'pw' }), redirect: 'manual' });
  const cookie = l.headers.getSetCookie()[0].split(';')[0]; const t = []; let kb;
  for (let i = 0; i < 11; i++) { const a = performance.now(); const h = await (await fetch(base + '/admin/types/recipe/entries/new', { headers: { cookie } })).text(); t.push(performance.now() - a); kb = Buffer.byteLength(h) / 1024; }
  t.sort((a, b) => a - b); console.log(`${n} people, ${size} B${same ? ', all Paul' : ''}: median ${t[5].toFixed(0)} ms, worst ${t[10].toFixed(0)} ms, page ${kb.toFixed(0)} KB`);
  c.kill('SIGINT'); await new Promise((r) => c.on('exit', r));
}
