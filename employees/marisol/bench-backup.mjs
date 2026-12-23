// A copy taken while people save: cp, and SQLite's own (VACUUM INTO) from another process.
// node bench-backup.mjs <checkout, npm installed> <empty dir> [entries of 1 KB] [port]
import { spawn } from 'node:child_process';
import { cpSync, rmSync, statSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { setTimeout as sleep } from 'node:timers/promises';
const [checkout, dir, n = 20000, port = 4110] = process.argv.slice(2);
const db = `${dir}/data.sqlite`;
rmSync(db, { force: true });
const { openStore } = await import(`${checkout}/src/store.ts`);
const { issueToken } = await import(`${checkout}/src/tokens.ts`);
const s = openStore(db);
s.createType({ key: 'recipe', label: 'Recipe', fields: [{ key: 'title', label: 'Title', kind: 'text', required: true, hidden: false }] });
const secret = issueToken(s, { name: 'w', access: 'read+write', types: 'every' }).secret;
const first = s.createEntry('recipe', { title: 'x' });
s.close();
{
  // Straight into the table, the API would take minutes at 1 GB.
  const d = new DatabaseSync(db);
  const cols = d.prepare('PRAGMA table_info(entry)').all().map((c) => c.name);
  const row = d.prepare('SELECT * FROM entry').get();
  const put = d.prepare(`INSERT INTO entry (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  d.exec('BEGIN');
  for (let i = 0; i < Number(n); i++)
    put.run(...cols.map((c) => (c === 'id' ? crypto.randomUUID() : c === 'data' ? JSON.stringify({ title: `${i} ${'x'.repeat(1000)}` }) : c.endsWith('seq') ? i + 10 : row[c])));
  d.prepare("UPDATE counter SET value = ? WHERE name = 'save'").run(Number(n) + 100);
  d.exec('COMMIT');
  d.close();
}
console.log('file', Math.round(statSync(db).size / 1e6), 'MB');
const p = spawn('node', ['src/main.ts'], { cwd: checkout, env: { ...process.env, SALLIMMANG_PASSWORD: 'x', PORT: port, SALLIMMANG_DB: db }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((r) => p.stdout.on('data', (x) => /listening/.test(x) && r()));
const save = () => fetch(`http://127.0.0.1:${port}/api/types/recipe/entries`, { method: 'POST', headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' }, body: JSON.stringify({ data: { title: 'live ' + 'y'.repeat(1000) } }) }).then((r) => r.status);
const health = () => fetch(`http://127.0.0.1:${port}/health`).then((r) => r.status);
const during = async (fn) => {
  let on = true;
  const out = {};
  const loop = async (name, f) => { let worst = 0, count = 0; const bad = {}; while (on) { const t = performance.now(); const st = await f(); worst = Math.max(worst, performance.now() - t); count++; if (st >= 300) bad[st] = (bad[st] ?? 0) + 1; await sleep(1); } out[name] = { count, worstMs: Math.round(worst), refused: bad }; };
  const loops = [loop('saves', save), loop('health', health)];
  await sleep(200);
  const t = Date.now(); const result = await fn(); const ms = Date.now() - t;
  on = false; await Promise.all(loops);
  return { result, ms, ...out };
};
const check = (f) => { try { const d = new DatabaseSync(f); const r = Object.values(d.prepare('PRAGMA integrity_check').get())[0]; d.close(); return r === 'ok' ? 'ok' : 'BROKEN'; } catch (e) { return `BROKEN ${e.message}`; } };
const f = `${dir}/copy.sqlite`;
let broken = 0; const rounds = Number(n) > 50000 ? 5 : 40;
for (let i = 0; i < rounds; i++) { rmSync(f, { force: true }); await during(async () => cpSync(db, f)); if (check(f) !== 'ok') broken++; }
console.log(`cp while saving: ${broken} of ${rounds} broken`);
for (let i = 0; i < 3; i++) {
  rmSync(f, { force: true });
  const r = await during(() => new Promise((r) => spawn('node', ['-e', "const d=new(require('node:sqlite').DatabaseSync)(process.argv[1],{timeout:2000});d.prepare('VACUUM INTO ?').run(process.argv[2])", db, f], { stdio: 'ignore' }).on('exit', r)));
  console.log('VACUUM INTO', JSON.stringify(r), check(f));
}
// From inside: only with a checkout that has GET /bk?to=&rate= calling node:sqlite's backup() on the store's own connection.
for (const rate of [100, 1000]) {
  rmSync(f, { force: true });
  const r = await during(() => fetch(`http://127.0.0.1:${port}/bk?rate=${rate}&to=${encodeURIComponent(f)}`).then((r) => r.status));
  if (r.result === 404) break;
  console.log('from inside, rate', rate, JSON.stringify(r), check(f));
}
openStore(f).close();
console.log('sallimmang opens the copy');
p.kill('SIGTERM');
