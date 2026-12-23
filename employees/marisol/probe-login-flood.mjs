// node probe-login-flood.mjs <checkout> <port>: the real server under a flood of logins under new names, 30 s. How long an
// ordinary page, a photo and Ana's own login take meanwhile, memory, and how long a stop takes. Needs nothing.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const [, , where, port] = process.argv;
const dir = resolve(where);
const from = (f) => import(join(dir, 'src', f));
const { openStore } = await from('store.ts');
const { addPerson, makeLink, setPassword } = await from('people.ts');
const { createType } = await from('types.ts');
const sharp = createRequire(join(dir, 'package.json'))('sharp');
const db = join(mkdtempSync(join(tmpdir(), 'flood-')), 'd.sqlite');
const store = openStore(db);
const ana = addPerson(store, { name: 'Ana', kind: 'editor' }).person;
await setPassword(store, makeLink(store, ana.id, null), 'a long password');
createType(store, { label: 'Tool', fields: [{ label: 'Name', kind: 'text', required: true }, { label: 'Photo', kind: 'picture', required: false }] });
store.close();
const server = spawn(process.execPath, ['src/main.ts'], { cwd: dir, stdio: 'ignore', env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', SALLIMMANG_DB: db, PORT: port } });
const base = `http://127.0.0.1:${port}`;
while (!(await fetch(`${base}/health`).catch(() => null))) await new Promise((r) => setTimeout(r, 50));
const post = (path, form, cookie = '') => fetch(base + path, { method: 'POST', redirect: 'manual', headers: { origin: base, cookie }, body: form instanceof FormData ? form : new URLSearchParams(form) });
const cookie = (await post('/admin/login', { password: 'pw' })).headers.getSetCookie()[0].split(';')[0];
const photo = await sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#c84' } }).jpeg().toBuffer();
const rss = () => Math.round(Number(readFileSync(`/proc/${server.pid}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)[1]) / 1024);
let peak = 0;
const watch = setInterval(() => (peak = Math.max(peak, rss())), 50);
const timed = async (f) => { const at = performance.now(); const res = await f(); await res.arrayBuffer(); return [Math.round(performance.now() - at), res.status]; };
async function look(what) {
  peak = 0;
  const out = { page: [], photo: [], ana: [], server: [] };
  const end = Date.now() + 10_000;
  while (Date.now() < end) {
    out.page.push(await timed(() => fetch(`${base}/admin`, { headers: { cookie } })));
    const form = new FormData(); form.set('f_name', 'Saw'); form.set('file_photo', new File([photo], 'a.jpg'));
    out.photo.push(await timed(() => post('/admin/types/tool/entries', form, cookie)));
    out.ana.push(await timed(() => post('/admin/login', { name: 'Ana', password: 'a long password' })));
    out.server.push(await timed(() => post('/admin/login', { password: 'pw' })));
  }
  for (const [k, v] of Object.entries(out)) {
    const ms = v.map((x) => x[0]).sort((a, b) => a - b);
    const by = {}; for (const [, s] of v) by[s] = (by[s] ?? 0) + 1;
    console.log(what, k, `half under ${ms[ms.length >> 1]} ms, worst ${ms.at(-1)}`, JSON.stringify(by));
  }
  console.log(what, `memory at the top ${peak} MB`);
}
await look('quiet');
let on = true, sent = 0; const said = {};
const flood = Array.from({ length: Number(process.env.LINES ?? 200) }, async () => {
  while (on) { try { const r = await post('/admin/login', { name: `x${sent++}`, password: 'guess' }); await r.arrayBuffer(); said[r.status] = (said[r.status] ?? 0) + 1; } catch { said.dead = (said.dead ?? 0) + 1; await new Promise((r) => setTimeout(r, 20)); } }
});
await new Promise((r) => setTimeout(r, 500));
await look('flood');
clearInterval(watch);
const at = performance.now();
server.kill('SIGTERM');
await new Promise((r) => server.once('exit', r));
console.log(`stopped in ${Math.round(performance.now() - at)} ms, flood got`, JSON.stringify(said));
on = false; await Promise.all(flood); process.exit(0);
