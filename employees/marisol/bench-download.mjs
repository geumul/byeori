// The csv download on a big file (sallimmang#172): node bench-download.mjs <checkout> <db> <port> <password> [type]
// Peak memory, how long, what the types page takes meanwhile, a sha of the file. Then once on a slow line, and a stop in
// the middle of it. The db is Harbour Press: pavlo's harbour-press.mjs against a running server.
import { spawn } from 'node:child_process'; import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { get } from 'node:http';
const [co, db, port, password, type = 'article'] = process.argv.slice(2); const base = `http://127.0.0.1:${port}`; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function up() {
  const c = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: resolve(db), SALLIMMANG_PASSWORD: password }, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let i = 0; i < 100; i++) { try { await fetch(base + '/health'); break; } catch { await wait(100); } }
  const r = await fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=' + password });
  const cookie = r.headers.get('set-cookie').split(';')[0]; const mem = (k) => Math.round(Number(new RegExp(`${k}:\\s+(\\d+)`).exec(readFileSync(`/proc/${c.pid}/status`, 'utf8'))[1]) / 1024);
  return { c, cookie, mem };
}
{ const { c, cookie, mem } = await up(); console.log('before', mem('VmRSS'), 'MB'); let done = false; const turns = [];
  const poll = (async () => { while (!done) { const a = performance.now(); await (await fetch(base + '/admin', { headers: { cookie } })).text(); turns.push(performance.now() - a); await wait(20); } })();
  const a = performance.now(); const res = await fetch(`${base}/admin/types/${type}/export.csv`, { headers: { cookie } }); const first = performance.now() - a; const h = createHash('sha256'); let n = 0; for await (const b of res.body) { h.update(b); n += b.length; } done = true; await poll;
  console.log(res.status, (n / 1e6).toFixed(0), 'MB', 'first byte', first.toFixed(0), 'ms, all', (performance.now() - a).toFixed(0), 'ms, peak', mem('VmHWM'), 'MB, types page meanwhile at worst', Math.max(...turns).toFixed(0), 'ms', turns.length, 'times, sha', h.digest('hex').slice(0, 12)); c.kill('SIGINT'); await wait(1000); }
{ const { c, cookie, mem } = await up(); let got = 0, ended = 'nothing'; const res = await new Promise((r) => get(`${base}/admin/types/${type}/export.csv`, { headers: { cookie } }, r));
  res.on('data', (b) => { got += b.length; res.pause(); setTimeout(() => res.resume(), 20); }); res.on('error', (e) => (ended = e.code)); res.on('end', () => (ended = 'end')); await wait(4000);
  console.log('slow line: after 4 s', (got / 1e6).toFixed(1), 'MB sent, peak', mem('VmHWM'), 'MB'); const a = performance.now(); const gone = new Promise((r) => c.on('exit', r)); c.kill('SIGTERM'); const how = await Promise.race([gone.then(() => 'stopped'), wait(12000).then(() => 'STILL UP')]); console.log(how, 'after', (performance.now() - a).toFixed(0), 'ms; the browser saw', ended); c.kill('SIGKILL'); }
process.exit();
