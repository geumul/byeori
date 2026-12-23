// Worst save during backup() on a 1.5 GB file, with and without flushing the copy as it grows. geumul/sallimmang#135.
// In an empty dir: build big.db first (table t of 260 KB randomblobs, ~5800 rows), then: node backup-flush.mjs plain|trickle
import { DatabaseSync, backup } from 'node:sqlite';
import { rmSync, openSync, fdatasync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
const mode = process.argv[2];
rmSync('copy.db', { force: true }); execSync('sync');
const d = new DatabaseSync('big.db', { timeout: 2000 }); d.exec('PRAGMA journal_mode=delete');
d.exec('CREATE TABLE IF NOT EXISTS s(x)');
const ins = d.prepare('INSERT INTO s VALUES (1)'), read = d.prepare('SELECT count(*) FROM s');
let on = true, last = { left: -1, at: 0 }, worst = { ms: 0 }, t0 = performance.now(), fd, busy = false, seen = 0, errs = 0;
const tick = () => {
  if (!on) return;
  const a = performance.now(); try { read.get(); ins.run(); } catch { errs++ } const ms = performance.now() - a;
  if (ms > worst.ms) worst = { ms: Math.round(ms), at: Math.round(a - t0), pagesLeftThen: last.left };
  setTimeout(tick, 5);
};
tick();
const pages = await backup(d, 'copy.db', { rate: 100, progress: ({ totalPages, remainingPages }) => {
  last = { left: remainingPages };
  if (mode === 'trickle' && !busy && (totalPages - remainingPages) - seen > 4000) {
    seen = totalPages - remainingPages; busy = true; fd ??= openSync('copy.db', 'r'); fdatasync(fd, () => busy = false);
  }
} });
on = false;
console.log(mode, 'pages', pages, 'took', Math.round(performance.now() - t0), 'ms, worst save', JSON.stringify(worst), 'errors', errs);
