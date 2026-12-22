// node probe-choice-back.mjs <checkout> <port>: staging removes a choice field, prod loads the file, brings it back in the admin and uses it.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [co, port] = process.argv.slice(2);
const { openStore } = await import(resolve(co, 'src/store.ts'));
const { createType, changeType } = await import(resolve(co, 'src/types.ts'));
const { writeTypeFile, readTypeFile, loadTypes } = await import(resolve(co, 'src/type-file.ts'));
const d = mkdtempSync(join(process.env.TMPDIR, 'cb-'));
const st = openStore(join(d, 'staging.db'));
const T = { label: 'Title', kind: 'text', required: true };
let r = createType(st, { label: 'Meal', fields: [T, { label: 'Course', kind: 'choice', required: false, choices: [{ label: 'Soup' }, { label: 'Bread' }, { label: 'Old' }] }] });
r = changeType(st, 'meal', { version: 1, label: 'Meal', fields: [{ from: 'title', ...T }, { from: 'course', label: 'Course', kind: 'choice', required: false, choices: [{ from: 'soup', label: 'Soup' }, { from: 'bread', label: 'Bread' }] }] });
r = changeType(st, 'meal', { version: 2, label: 'Meal', fields: [{ from: 'title', ...T }] }); console.log('staging', r.ok);
const text = writeTypeFile([st.getType('meal')]); console.log(text);
const file = join(d, 'prod.db'); const p = openStore(file);
const f = readTypeFile(text); console.log('load', loadTypes(p, f.types, { meal: 0 }).ok);
// hand-edited: a bad key on a choice of a removed field
const bad = readTypeFile(text.replaceAll('"soup"', '"Soup Bowl"').replaceAll('"meal"', '"meal2"').replaceAll('"Meal"', '"Meal2"'));
const l = bad.ok ? loadTypes(p, bad.types, { meal2: 0 }) : bad; console.log('bad key in removed field:', l.ok, l.message ?? l.reason ?? '');
p.close(); st.close();
const c = spawn('node', ['src/main.ts'], { cwd: co, env: { ...process.env, PORT: port, SALLIMMANG_PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { await fetch(base + '/admin/login'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
let cookie = '';
const send = async (path, form) => { const x = await fetch(base + path, { method: form ? 'POST' : 'GET', headers: { origin: base, cookie }, body: form && new URLSearchParams(form), redirect: 'manual' }); const k = x.headers.getSetCookie()[0]; if (k) cookie = k.split(';')[0]; return { s: x.status, l: x.headers.get('location'), h: await x.text() }; };
const alert = (h) => (h.match(/<div role="alert"[\s\S]*?<\/div>/)?.[0] ?? '(no alert)').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
await send('/admin/login', { password: 'pw' });
for (const ty of ['meal', 'meal2']) {
  const page = (await send('/admin/types/' + ty)).h;
  if (process.env.SHOW) console.log(page);
  const form = {}; const body = page.match(/<form[^>]*action="\/admin\/types\/meal2?"[\s\S]*?<\/form>/)?.[0] ?? page;
  for (const m of body.matchAll(/<input([^>]*)>/g)) { const n = m[1].match(/name="([^"]+)"/)?.[1]; if (!n) continue; if (/checkbox/.test(m[1]) && !/ checked/.test(m[1]) && !n.startsWith('back_')) continue; form[n] = m[1].match(/value="([^"]*)"/)?.[1] ?? 'on'; }
  for (const m of body.matchAll(/<select[^>]*name="([^"]+)"[\s\S]*?<\/select>/g)) form[m[1]] = m[0].match(/value="([^"]+)" selected/)?.[1] ?? 'text';
  const b = await send('/admin/types/' + ty, form); console.log(ty, 'bring back', b.s, b.l, alert(b.h));
  for (const v of ['soup', 'Soup', 'old', '']) { const e = await send(`/admin/types/${ty}/entries`, { f_title: 'x', f_course: v }); console.log('  add', JSON.stringify(v), e.s, e.s === 303 ? '' : alert(e.h)); }
}
c.kill('SIGINT');
