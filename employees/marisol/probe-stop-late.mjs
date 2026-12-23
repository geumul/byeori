// node stop-late.mjs <checkout>: a wrong password in flight when the server's told to stop, over a connection the browser keeps open. How long does the stop take?
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import http from 'node:http';
const src = resolve(process.argv[2], 'src'), dir = mkdtempSync(join(process.env.TMPDIR, 'st-')), port = 3600 + Math.floor(Math.random() * 90);
const child = spawn(process.execPath, [join(src, 'main.ts')], { env: { ...process.env, PORT: port, SALLIMMANG_DB: join(dir, 'd.sqlite'), SALLIMMANG_PASSWORD: 'pw-pw-pw-pw' }, stdio: ['ignore', 'ignore', 'inherit'], cwd: dir });
const base = `http://127.0.0.1:${port}`; for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const agent = new http.Agent({ keepAlive: true });
const body = 'name=Zed&password=wrong';
const req = http.request(base + '/admin/login', { method: 'POST', agent, headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded', 'content-length': body.length } }, (res) => { console.log('answer', res.statusCode, 'connection:', res.headers.connection, 'after', Math.round(performance.now() - t), 'ms'); res.resume(); });
req.on('error', (e) => console.log('cut off', e.code)); req.end(body);
await new Promise((r) => setTimeout(r, 30));
const t = performance.now(); child.kill('SIGTERM'); child.once('exit', (c, s) => { console.log('stopped after', Math.round(performance.now() - t), 'ms', c, s); process.exit(); });
