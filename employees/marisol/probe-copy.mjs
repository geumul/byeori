// node probe-copy.mjs <checkout> <entries> <ms between saves> <port>: real server with saves coming in while `src/copy.ts` runs three times.
// Every save that got its 200 before a copy began has to be in it, the copy opens, nothing half-made is left. Then the copy command is killed halfway.
import { spawn, spawnSync } from 'node:child_process'; import { mkdtempSync, readdirSync, statSync, existsSync, rmSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { DatabaseSync } from 'node:sqlite';
const [co, n, gap, port] = process.argv.slice(2); const m = (f) => import(resolve(co, 'src', f)); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const { openStore } = await m('store.ts'); const { issueToken } = await m('tokens.ts');
const dir = mkdtempSync(join(process.env.TMPDIR, 'pc-')); const file = join(dir, 'a.sqlite'); let st = openStore(file);
st.createType({ key: 'tool', label: 'Tool', fields: [{ key: 'name', label: 'Name', kind: 'text', required: true, hidden: false }, { key: 'notes', label: 'Notes', kind: 'long_text', required: false, hidden: false }] });
st.transaction(() => { for (let i = 0; i < Number(n); i++) st.createEntry('tool', { name: `t${i}`, notes: 'lorem ipsum '.repeat(250) }); });
const token = issueToken(st, { name: 's', access: 'read+write', types: 'every' }).secret; st.close(); console.log('file', Math.round(statSync(file).size / 1e6), 'MB');
const env = { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' };
const srv = spawn('node', ['src/main.ts'], { cwd: resolve(co), env, stdio: ['ignore', 'ignore', 'inherit'] }); const api = `http://127.0.0.1:${port}/api/types/tool/entries`; const h = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
for (let i = 0; i < 80; i++) { try { await fetch(api, { headers: h }); break; } catch { await wait(100); } }
const saved = []; let on = true, worst = 0, bad = 0;
const loop = (async () => { while (on) { const a = performance.now(); const r = await fetch(api, { method: 'POST', headers: h, body: JSON.stringify({ data: { name: 'live' } }) }); const b = await r.json(); worst = Math.max(worst, performance.now() - a); if (r.status === 201) saved.push(b.id); else bad++; await wait(Number(gap)); } })();
const copy = (to) => { const c = spawn('node', ['src/copy.ts', to], { cwd: resolve(co), env, stdio: ['ignore', 'pipe', 'pipe'] }); let o = ''; c.stdout.on('data', (d) => (o += d)); c.stderr.on('data', (d) => (o += d)); return { c, done: new Promise((r) => c.once('close', (code) => r({ code, o: o.trim() }))) }; };
await wait(1000); console.log('no copy running: worst save', Math.round(worst), 'ms');
for (let k = 0; k < 3; k++) {
  worst = 0; const before = saved.length; const t = performance.now(); const to = join(dir, `c${k}.sqlite`); const p = copy(to); const r = await Promise.race([p.done, wait(60000).then(() => { p.c.kill('SIGINT'); return { code: 'gave up after 60 s' }; })]);
  if (r.code !== 0) { console.log(r); continue; }
  const d = new DatabaseSync(to); const ids = new Set(d.prepare('SELECT id FROM entry').all().map((x) => x.id)); const missing = saved.slice(0, before).filter((x) => !ids.has(x)).length;
  console.log(`copy ${k}: ${Math.round(performance.now() - t)} ms, worst save ${Math.round(worst)} ms, refused ${bad}, missing ${missing} of ${before}, ${Object.values(d.prepare('PRAGMA integrity_check').get())}`); d.close();
}
for (const sig of ['SIGINT', 'SIGTERM', 'SIGKILL']) for (const ms of [150, 400, 900]) { const to = join(dir, `k.sqlite`); const p = copy(to); await wait(ms); p.c.kill(sig); const r = await p.done; await wait(300); console.log(sig, ms, r.code, existsSync(to) ? 'COPY THERE' : 'no copy', readdirSync(dir).filter((f) => f.includes('.part'))); rmSync(to, { force: true }); }
on = false; await loop; const t = performance.now(); srv.kill('SIGTERM'); await new Promise((r) => srv.once('exit', r)); console.log('stop took', Math.round(performance.now() - t), 'ms, saves refused', bad); process.exit();
