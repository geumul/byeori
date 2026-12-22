// kill -9 mid-transaction, copy only the main file: is the copy corrupt? usage: node crashcopy.mjs [rows] [runs]
import { DatabaseSync } from 'node:sqlite';
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
if (process.argv[2] === 'child') {
  const db = new DatabaseSync(process.argv[3]);
  console.log('go');
  for (let i = 0; ; i++) db.exec(`BEGIN IMMEDIATE; UPDATE e SET d = '${i % 10}' || substr(d, 2) || 'x'; COMMIT`);
}
const rows = Number(process.argv[2] ?? 30000), runs = Number(process.argv[3] ?? 20);
let bad = 0, journal = 0, reopenedBad = 0;
const ok = (p) => { try { const d = new DatabaseSync(p); const r = d.prepare('PRAGMA integrity_check').get().integrity_check; d.close(); return r === 'ok'; } catch { return false; } };
for (let i = 0; i < runs; i++) {
  const dir = mkdtempSync(join(process.env.TMPDIR, 'cc-')), p = join(dir, 'a.sqlite');
  const db = new DatabaseSync(p);
  db.exec(`PRAGMA journal_mode=delete; CREATE TABLE e(id INTEGER PRIMARY KEY, d TEXT); CREATE INDEX x ON e(d); WITH RECURSIVE c(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM c WHERE n<${rows}) INSERT INTO e SELECT n, n || hex(randomblob(200)) FROM c`);
  db.close();
  const c = spawn(process.execPath, [fileURLToPath(import.meta.url), 'child', p], { stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((r) => c.stdout.once('data', r));
  await new Promise((r) => setTimeout(r, 100 + Math.random() * 400));
  c.kill('SIGKILL'); await new Promise((r) => c.once('exit', r));
  if (existsSync(p + '-journal')) journal++;
  copyFileSync(p, p + '.copy'); if (!ok(p + '.copy')) bad++;
  ok(p); copyFileSync(p, p + '.copy2'); if (!ok(p + '.copy2')) reopenedBad++;
}
console.log({ rows, runs, journalLeft: journal, copyCorrupt: bad, copyCorruptAfterReopen: reopenedBad });
process.exit(0);
