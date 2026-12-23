// node probe-copy-hang.mjs <checkout> <port> <hang.so>: the nightly copy onto a disk that stops answering, or is full. Real server, about 6 minutes.
// The alert only comes after an hour: run it on a copy of the checkout with STUCK in src/copies.ts set to one MINUTE.
// First: gcc -shared -fPIC -o hang.so hang.c -ldl (next to this one). Linux only.
import { spawn } from 'node:child_process'; import { mkdtempSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [co, port, so] = process.argv.slice(2); const m = (f) => import(resolve(co, 'src', f)); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const { openStore } = await m('store.ts'); const base = `http://127.0.0.1:${port}`;
const world = (n) => { const dir = mkdtempSync(join(process.env.TMPDIR, 'ph-')); const to = join(dir, 'copies'); mkdirSync(to); const file = join(dir, 'a.sqlite'); const st = openStore(file);
  st.createType({ key: 'tool', label: 'Tool', fields: [{ key: 'name', label: 'Name', kind: 'text', required: true, hidden: false }] });
  st.transaction(() => { for (let i = 0; i < n; i++) st.createEntry('tool', { name: `t${i} ${'x'.repeat(3000)}` }); }); st.close();
  const flag = join(dir, 'flag'); const set = (c) => writeFileSync(flag, c); set('-'); return { dir, to, file, flag, set }; };
const boot = async (w) => { const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: w.file, SALLIMMANG_PASSWORD: 'pw', SALLIMMANG_COPY_TO: w.to, LD_PRELOAD: resolve(so), HANG_DIR: w.to, HANG_FLAG: w.flag }, stdio: ['ignore', 'pipe', 'pipe'] });
  let o = ''; c.stdout.on('data', (d) => (o += d)); c.stderr.on('data', (d) => (o += d)); const gone = new Promise((r) => c.once('exit', (code, sig) => r(code ?? sig)));
  for (let i = 0; !o.includes('Server listening'); i++) { if (i > 250) { console.log('  never listened', o); break; } await wait(20); }
  return { c, said: () => o.split('\n').filter((l) => l.startsWith('sallimmang:')), gone }; };
const page = async () => { const t = performance.now(); try { const l = await fetch(`${base}/admin/login`, { method: 'POST', redirect: 'manual', headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=pw', signal: AbortSignal.timeout(8000) });
  const cookie = l.headers.get('set-cookie')?.split(';')[0]; const h = await (await fetch(`${base}/admin`, { headers: { cookie }, signal: AbortSignal.timeout(8000) })).text(); const alert = h.match(/<div role="alert">([\s\S]*?)<\/div>/)?.[1], foot = h.match(/<footer>\s*<p>(.*?)<\/p>/)?.[1];
  return `${Math.round(performance.now() - t)} ms | alert: ${alert?.replace(/<[^>]+>|\s+/g, ' ').trim() ?? 'none'} | foot: ${foot}`; } catch (e) { return `NO ANSWER ${e.name}`; } };
const stop = async (s) => { const t = performance.now(); s.c.kill('SIGTERM'); const r = await Promise.race([s.gone, wait(12000).then(() => 'STILL THERE after 12 s')]); s.c.kill('SIGKILL'); await s.gone; return `stop: ${r}, ${Math.round(performance.now() - t)} ms`; };
const only = process.env.ONLY;
if (!only || only.includes('1')) { console.log('1. hung before the start'); const w = world(10); w.set('h'); const s = await boot(w); await wait(1500); console.log(' ', await page()); await wait(125000); console.log('  two minutes on', await page()); console.log(' ', await stop(s)); console.log(' ', s.said()); }
if (!only || only.includes('2')) { console.log('2. fine, then hung for a minute, then back'); const w = world(10); const s = await boot(w); await wait(2500); console.log(' ', await page()); w.set('h'); await wait(125000); console.log('  hung', await page()); w.set('-'); await wait(65000); console.log('  back', await page()); w.set('h'); await wait(61000); console.log(' ', await stop(s)); console.log(' ', s.said()); }
if (!only || only.includes('3')) { console.log('3. hung in the middle of a copy'); const w = world(40000); const s = await boot(w); for (let i = 0; i < 1000 && !readdirSync(w.to).length; i++) await wait(5); await wait(Number(process.env.AFTER ?? 100)); w.set('h'); console.log('  there:', readdirSync(w.to)); await wait(5000); console.log(' ', await page()); console.log(' ', await stop(s)); console.log(' ', s.said(), readdirSync(w.to)); }
if (!only || only.includes('4')) { console.log('4. full'); const w = world(2000); w.set('f'); const s = await boot(w); await wait(4000); console.log(' ', await page()); console.log('  left:', readdirSync(w.to), readdirSync(w.dir)); console.log(' ', await stop(s)); console.log(' ', s.said()); }
process.exit();
