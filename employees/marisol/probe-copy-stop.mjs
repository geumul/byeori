// node probe-copy-stop.mjs <checkout> <big db> <empty dir>: Ctrl+C at 40 moments of `npm run copy`, and what's left behind.
import { spawn } from 'node:child_process'; import { readdirSync, rmSync, statSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { once } from 'node:events';
const [co, db, to] = process.argv.slice(2); let bad = 0, whole = 0;
for (let ms = 100; ms <= 2500; ms += 60) { const c = spawn('node', [resolve(co, 'src/copy.ts'), join(to, 'c.sqlite')], { env: { ...process.env, SALLIMMANG_DB: db }, stdio: 'ignore' }); const end = once(c, 'exit'); setTimeout(() => c.kill('SIGINT'), ms); await end; await new Promise((r) => setTimeout(r, 100));
  for (const d of new Set([to, dirname(db)])) for (const f of readdirSync(d)) if (f.includes('part')) { bad++; console.log(ms, f, statSync(join(d, f)).size); rmSync(join(d, f)); } else if (f === 'c.sqlite') { whole++; rmSync(join(d, f)); } }
console.log({ bad, whole });
