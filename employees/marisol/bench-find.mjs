// node bench-find.mjs <absolute checkout> [entries] [people]: Find on a form with a reference to a big type (#171): times, what others wait, a stop in the middle.
import { spawn } from 'node:child_process'; import { mkdtempSync, readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const src = resolve(process.argv[2], 'src'), n = Number(process.argv[3] ?? 60000), people = Number(process.argv[4] ?? 10);
const { openStore } = await import(join(src, 'store.ts'));
const f = (key, kind, extra = {}) => ({ key, label: key, kind, required: false, hidden: false, ...extra });
const dir = mkdtempSync(join(process.env.TMPDIR, 'sw-')), file = join(dir, 'd.sqlite'), port = 3700 + Math.floor(Math.random() * 90);
const store = openStore(file); let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const words = 'harbour tide council ferry school market storm lantern orchard bridge quay net herring festival'.split(' ');
const phrase = (k) => Array.from({ length: k }, () => words[Math.floor(rnd() * words.length)]).join(' ');
store.createType({ key: 'person', label: 'Person', fields: [f('name', 'text')] });
store.createType({ key: 'article', label: 'Article', fields: [f('headline', 'text'), f('body', 'long_text'), f('writer', 'reference', { target: 'person' })] });
store.createType({ key: 'note', label: 'Note', fields: [f('title', 'text'), f('about', 'reference', { target: 'article' })] });
store.transaction(() => { const p = Array.from({ length: 1500 }, (_, i) => store.createEntry('person', { name: `Person ${i}` }).id);
  for (let i = 0; i < n; i++) store.createEntry('article', { headline: `${phrase(6)} ${i}`, body: phrase(360), writer: p[i % 1500] }); });
store.close();
const child = spawn(process.execPath, [join(src, 'main.ts')], { env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw-pw-pw-pw' }, stdio: ['ignore', 'ignore', 'inherit'], cwd: dir });
const base = `http://127.0.0.1:${port}`; for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const login = await fetch(`${base}/admin/login`, { method: 'POST', redirect: 'manual', headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=pw-pw-pw-pw' });
const cookie = String(login.headers.get('set-cookie')).split(';')[0];
const get = async (path) => { const t = performance.now(), r = await fetch(base + path, { headers: { cookie } }); const text = await r.text(); return { ms: Math.round(performance.now() - t), status: r.status, text }; };
const rss = () => /VmHWM:\s+(\d+)/.exec(readFileSync(`/proc/${child.pid}/status`, 'utf8'))[1] / 1000 | 0;

const post = async (body) => { const t = performance.now(); const r = await fetch(base + '/admin/types/note/entries', { method: 'POST', redirect: 'manual', headers: { cookie, origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) }); const text = await r.text(); return { ms: Math.round(performance.now() - t), status: r.status, text, size: text.length }; };
await get('/admin'); console.log('types page alone', (await get('/admin')).ms, 'ms');
const id = crypto.randomUUID();
const find = (q) => post({ id, f_title: 'x', f_about: '', q_about: q, find: 'about' });
const blank = await get('/admin/types/note/entries/new'); console.log('blank form', blank.ms, 'ms', blank.text.length, 'letters');
for (const q of ['council', `${n >> 1}`, 'nowhere', '']) { const r = await find(q); console.log(`"${q}"`, r.ms, 'ms', r.status, r.size, /-found">(.*?)<\/span>/.exec(r.text)?.[1]); }
for (const k of [1, people]) { const all = Array.from({ length: k }, () => find('nowhere')); await new Promise((r) => setTimeout(r, 50));
  const other = []; for (let i = 0; i < 5; i++) other.push((await get('/admin')).ms); console.log(`${k} finding: types page`, other.join(' '), 'ms; finds', Math.max(...(await Promise.all(all)).map((r) => r.ms)), 'ms'); }
console.log('peak', rss(), 'MB');
const last = Array.from({ length: people }, () => find('nowhere').catch(() => null)); await new Promise((r) => setTimeout(r, 200));
const t = performance.now(); child.kill('SIGTERM'); await new Promise((r) => child.once('exit', (code, sig) => { console.log('stopped after', Math.round(performance.now() - t), 'ms', code, sig); r(); })); await Promise.all(last);
