// node probe-long-names.mjs <checkout> <port> [posts]: the real server, logins under 600-letter names that fold into 10,800,
// 40 at a time. Memory before, on the way and after.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const [, , where, port, posts = '3000'] = process.argv;
const db = join(mkdtempSync(join(tmpdir(), 'long-')), 'd.sqlite');
const { openStore } = await import(join(resolve(where), 'src/store.ts'));
openStore(db).close();
const server = spawn(process.execPath, ['src/main.ts'], { cwd: resolve(where), stdio: 'ignore', env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', SALLIMMANG_DB: db, PORT: port } });
const base = `http://127.0.0.1:${port}`;
while (!(await fetch(`${base}/health`).catch(() => null))) await new Promise((r) => setTimeout(r, 50));
const rss = () => Math.round(Number(readFileSync(`/proc/${server.pid}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)[1]) / 1024);
console.log(`before ${rss()} MB`);
let n = 0; const said = {}; const start = Date.now();
await Promise.all(Array.from({ length: 40 }, async () => {
  while (n < Number(posts)) {
    const i = n++;
    const r = await fetch(`${base}/admin/login`, { method: 'POST', headers: { origin: base }, body: new URLSearchParams({ name: `${i}${'ﷺ'.repeat(590)}`, password: 'guess' }) });
    await r.arrayBuffer(); said[r.status] = (said[r.status] ?? 0) + 1;
    if (i % 1000 === 999) console.log(`${i + 1}: ${rss()} MB, ${Math.round((Date.now() - start) / 1000)} s`);
  }
}));
await new Promise((r) => setTimeout(r, 2000));
console.log(`after ${rss()} MB`, JSON.stringify(said));
server.kill('SIGTERM');
