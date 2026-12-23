// The README's server update (stop, copy, unpack, npm install, start), timed, with a "website" asking all along.
//   node downtime.mjs <opt/sallimmang> <db> <new sallimmang.tar.gz> <backup dir>      nothing else running on :3000
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
const [app, db, tar, backups] = process.argv.slice(2).map((p) => resolve(p));
const env = { ...process.env, SALLIMMANG_PASSWORD: 'harbour-admin-pw', SALLIMMANG_DB: db };
const up = async () => { try { return (await fetch('http://127.0.0.1:3000/health', { signal: AbortSignal.timeout(1000) })).ok; } catch { return false; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitUp = async () => { while (!(await up())) await sleep(50); };
const start = () => spawn('node', ['src/main.ts'], { cwd: app, env, stdio: ['ignore', 'ignore', 'inherit'] });
const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;
const run = async (name, cmd, args) => {
  const s = Date.now();
  const code = await new Promise((r) => spawn(cmd, args, { cwd: app, env, stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', r));
  if (code !== 0) throw new Error(`${name}: exit ${code}`);
  console.log(`${name.padEnd(12)} ${secs(Date.now() - s)}`);
};

let server = start();
await waitUp();
let downFrom, backAt, stop = false;
const asking = (async () => { while (!stop) { const ok = await up(); if (!ok) downFrom ??= Date.now(); else if (downFrom) backAt ??= Date.now(); await sleep(50); } })();
await sleep(500);
const s = Date.now();
server.kill('SIGTERM');
await new Promise((r) => server.on('exit', r));
console.log(`${'stop'.padEnd(12)} ${secs(Date.now() - s)}`);
await run('copy', 'node', ['src/copy.ts', backups]);
await run('unpack', 'tar', ['-xf', tar, '--strip-components=1']);
await run('npm install', 'npm', ['install', '--omit=dev']);
const t = Date.now();
server = start();
await waitUp();
console.log(`${'start'.padEnd(12)} ${secs(Date.now() - t)}`);
await sleep(300);
stop = true;
await asking;
console.log(`the website got nothing for ${secs(backAt - downFrom)}`);
server.kill('SIGTERM');
