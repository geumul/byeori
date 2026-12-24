// node probe-held-route.mjs <checkout> [port]: the held-picture route (#352) on a real server from a real Chrome page: what does fetch() get for each no?
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import http from 'node:http';
const co = resolve(process.argv[2]), port = Number(process.argv[3] ?? 4391), req = createRequire(join(co, 'package.json'));
const { chromium } = req('playwright-core'), sharp = req('sharp');
const dir = mkdtempSync(join(process.env.TMPDIR, 'held-')), file = join(dir, 'd.sqlite');
const { openStore } = await import(pathToFileURL(join(co, 'src/store.ts'))); const { createType } = await import(pathToFileURL(join(co, 'src/types.ts')));
const { createEntry } = await import(pathToFileURL(join(co, 'src/entries.ts')));
let st = openStore(file);
const F = (label, kind, required = false) => ({ label, kind, required });
for (const label of ['Recipe', 'Other']) { const r = createType(st, { label, fields: [F('Title', 'text', true), F('Body', 'rich_text'), F('Second', 'rich_text'), F('Photo', 'picture')] }); if (!r.ok) throw Error(JSON.stringify(r)); }
st.close();
const srv = spawn(process.execPath, ['src/main.ts'], { cwd: co, env: { ...process.env, PORT: String(port), SALLIMMANG_PASSWORD: 'pw', SALLIMMANG_DB: file, SALLIMMANG_DATA: file, DATABASE: file }, stdio: ['ignore', 'pipe', 'pipe'] });
let out = ''; srv.stdout.on('data', (d) => (out += d)); srv.stderr.on('data', (d) => (out += d));
const U = `http://localhost:${port}`; for (let i = 0; i < 80; i++) { try { await fetch(U + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const ctx = await b.newContext(); const p = await ctx.newPage();
const log = []; p.on('console', (m) => log.push(m.text()));
const logIn = async () => { await p.goto(U + '/admin/login'); await p.fill('[name=password]', 'pw'); await p.press('[name=password]', 'Enter'); await p.waitForURL('**/admin'); };
await logIn(); await p.goto(U + '/admin/types/recipe/entries/new'); console.log('page', p.url(), await p.title());
const jpeg = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#2a6' } }).jpeg().toBuffer();
const noise = await sharp({ create: { width: 3600, height: 2600, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 60 }, background: '#000' } }).png({ compressionLevel: 1 }).toBuffer();
console.log('noise MB', (noise.length / 1048576).toFixed(1));
const send = (url, spec) => p.evaluate(async ({ url, spec }) => { const f = new FormData(); for (const [name, b64, zeros] of spec) f.append(name, new File([b64 !== null ? Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) : new Uint8Array(zeros)], 'a.jpg')); const t = performance.now();
  try { const r = await fetch(url, { method: 'POST', body: f, redirect: 'error' }); const type = r.headers.get('content-type'); const x = await r.text(); return { s: r.status, type, body: x.slice(0, 160), ms: Math.round(performance.now() - t) }; } catch (e) { return { threw: String(e), ms: Math.round(performance.now() - t) }; } }, { url, spec });
const R = (t, f) => `/admin/types/${t}/fields/${f}/picture`; const J = jpeg.toString('base64'); const say = async (n, x) => { const r = await x; console.log(n.padEnd(34), JSON.stringify(r)); return r; };
const ok = await say('fine', send(R('recipe', 'body'), [['file_body', J, 0]]));
await say('9 MP png', send(R('recipe', 'body'), [['file_body', noise.toString('base64'), 0]]));
await say('two files', send(R('recipe', 'body'), [['file_body', J, 0], ['file_second', J, 0]]));
await say('same name twice', send(R('recipe', 'body'), [['file_body', J, 0], ['file_body', J, 0]]));
await say('name of another field', send(R('recipe', 'body'), [['file_second', J, 0]]));
await say('no file', send(R('recipe', 'body'), []));
await say('picture field', send(R('recipe', 'photo'), [['file_photo', J, 0]]));
await say('__proto__', send(R('recipe', '__proto__'), [['file_body', J, 0]]));
await say('bad escape', send('/admin/types/recipe/fields/%ZZ/picture', [['file_body', J, 0]]));
await say('25 MB + 1 KB', send(R('recipe', 'body'), [['file_body', null, 25 * 1048576 + 1024]]));
await say('26 MB', send(R('recipe', 'body'), [['file_body', null, 26 * 1048576]]));
await say('60 MB', send(R('recipe', 'body'), [['file_body', null, 60 * 1048576]]));
const many = await Promise.all(Array.from({ length: 20 }, () => send(R('recipe', 'body'), [['file_body', J, 0]]))); console.log('20 at once', many.filter((r) => r.s === 201).length, 'held, slowest', Math.max(...many.map((r) => r.ms)), 'ms, different ids', new Set(many.map((r) => r.body)).size);
// does the id it hands back save in a text, and only in its own place?
const id = JSON.parse(ok.body).id; st = openStore(file);
const tryIt = (n, t, data) => { let r; try { r = createEntry(st, t, data); } catch (e) { r = { threw: e.message }; } console.log(n.padEnd(34), JSON.stringify(r).slice(0, 230)); return r; };
const line = `![boat](picture:${id}) Harbour`;
tryIt('id in another type', 'other', { title: 'x', body: line }); tryIt('id in another field', 'recipe', { title: 'x', second: line }); tryIt('id in a picture field', 'recipe', { title: 'x', photo: { id, description: 'x' } });
tryIt('id where it belongs', 'recipe', { title: 'x', body: line }); tryIt('same id, second entry', 'recipe', { title: 'y', body: line }); console.log('info', JSON.stringify(st.pictureInfo(id))); st.close();
await ctx.clearCookies();
await say('logged out, small', send(R('recipe', 'body'), [['file_body', J, 0]])); await say('logged out, 20 MB', send(R('recipe', 'body'), [['file_body', null, 20 * 1048576]]));
await ctx.addCookies([{ name: 'sallimmang_session', value: 'x'.repeat(43), url: U }]); await say('dead cookie, 20 MB', send(R('recipe', 'body'), [['file_body', null, 20 * 1048576]]));
console.log('page console:', [...new Set(log)].slice(0, 8)); await b.close(); srv.kill('SIGINT'); await new Promise((r) => srv.on('exit', r)); console.log('server said:', out.slice(-900));
