// node bench-login.mjs: scrypt settings alone and with 100 people at nine in the morning, session lookup in the file.
import { scrypt, randomBytes, createHash } from 'node:crypto'; import { promisify } from 'node:util'; import { DatabaseSync } from 'node:sqlite'; import { monitorEventLoopDelay } from 'node:perf_hooks';
const sc = promisify(scrypt);
for (const [N, r, p] of [[2 ** 14, 8, 5], [2 ** 15, 8, 3], [2 ** 17, 8, 1]]) {
  const one = () => sc('correct horse battery', randomBytes(16), 32, { N, r, p, maxmem: 300e6 });
  let t = performance.now(); for (let i = 0; i < 5; i++) await one(); const alone = (performance.now() - t) / 5;
  const h = monitorEventLoopDelay({ resolution: 5 }); h.enable(); let top = 0; const w = setInterval(() => (top = Math.max(top, process.memoryUsage().rss)), 5);
  t = performance.now(); await Promise.all(Array.from({ length: 100 }, one)); clearInterval(w); h.disable();
  console.log({ N, r, p, alone: +alone.toFixed(0), hundred: +(performance.now() - t).toFixed(0), topMB: Math.round(top / 1e6), worstWaitMs: +(h.max / 1e6).toFixed(0) });
}
const db = new DatabaseSync(process.env.TMPDIR + '/sess-' + process.pid + '.sqlite'); db.exec("create table person(id integer primary key, name text, kind text, out text); create table session(hash text primary key, person integer not null references person(id), created text) without rowid; insert into person values (1,'Ana','editor',null)");
const H = (s) => createHash('sha256').update(s).digest('hex'); db.exec('begin'); for (let i = 0; i < 5000; i++) db.prepare('insert into session values (?,1,?)').run(H('s' + i), 'x'); db.exec('commit');
const q = db.prepare('select p.* from session s join person p on p.id = s.person where s.hash = ? and p.out is null'); let t = performance.now(); for (let i = 0; i < 10000; i++) q.get(H('s' + (i % 5000))); console.log('session lookup', ((performance.now() - t) / 10).toFixed(1), 'µs');
