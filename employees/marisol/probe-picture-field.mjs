// node probe-picture-field.mjs <checkout> <empty dir> <port>: picture fields over real HTTP, admin forms and API. Needs nothing (sharp from the checkout).
import { spawn } from 'node:child_process'; import { resolve, join } from 'node:path'; import { createRequire } from 'node:module';
const [co, dir, port] = process.argv.slice(2); const m = (f) => import(resolve(co, 'src', f));
const sharp = createRequire(resolve(co, 'package.json'))('sharp');
const { openStore } = await m('store.ts'); const { createType } = await m('types.ts'); const { issueToken } = await m('tokens.ts');
const file = join(dir, 'f.db'); const st = openStore(file);
const P = { label: 'Photo', kind: 'picture', required: false };
for (const l of ['Recipe', 'Tool', 'Fresh', 'Fresh2']) { const r = createType(st, { label: l, fields: [{ label: 'Title', kind: l === 'Fresh2' ? 'text' : 'text', required: false }, P] }); if (!r.ok) throw r; }
const tok = issueToken(st, { name: 's', access: 'read+write', types: 'every' }).secret; st.close();
const srv = spawn('node', ['src/main.ts'], { cwd: resolve(co), env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' }, stdio: ['ignore', 'ignore', 'inherit'] });
const base = `http://127.0.0.1:${port}`; for (let i = 0; i < 80; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const H = { origin: base }; const login = await fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { ...H, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=pw' });
H.cookie = login.headers.get('set-cookie').split(';')[0];
const img = (n, w = 300, h = 200) => sharp({ create: { width: w, height: h, channels: 3, background: { r: n * 37 % 256, g: n * 91 % 256, b: 40 } } }).jpeg().toBuffer();
const post = async (path, fields, files = {}, headers = H) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.append(k, v); for (const [k, v] of Object.entries(files)) f.append(k, new File([v[0]], v[1] ?? 'a.jpg')); const r = await fetch(base + path, { method: 'POST', body: f, headers, redirect: 'manual' }); return { status: r.status, to: r.headers.get('location'), text: await r.text() }; };
const get = async (path) => { const r = await fetch(base + path, { headers: H }); return { status: r.status, text: await r.text() }; };
const api = async (method, path, body) => { const r = await fetch(`${base}/api/types/${path}`, { method, headers: { authorization: `Bearer ${tok}`, ...(body !== undefined ? { 'content-type': 'application/json' } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }); const t = await r.text(); return { status: r.status, body: t && JSON.parse(t) }; };
const boxOf = (html, name) => html.match(new RegExp(`name="${name}"[^>]*value="([^"]*)"`))?.[1]; const say = (html) => (html.match(/role="alert"[\s\S]*?<\/div>/)?.[0] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const count = async (t) => (await api('GET', `${t}/entries?limit=200`)).body.entries.length;
const newId = async (t) => boxOf((await get(`/admin/types/${t}/entries/new`)).text, 'id');
const ok = (n, c, x = '') => console.log(c ? 'ok  ' : 'BAD ', n, c ? '' : x);

// add, with odd file names
for (const name of ['사진.jpg', 'a"b.jpg', "it's; filename=x.png", '😀.jpg', 'no-extension']) { const id = await newId('recipe'); const r = await post('/admin/types/recipe/entries', { id, f_title: name, f_photo: '', d_photo: 'x' }, { file_photo: [await img(1), name] }); ok(`file called ${name}`, r.status === 303, r.status + say(r.text)); }
// text survives multipart
{ const id = await newId('recipe'); const t = 'ünï 한 😀 "q" & = % + \\'; await post('/admin/types/recipe/entries', { id, f_title: t, f_photo: '', d_photo: '' }); const e = (await api('GET', 'recipe/entries?limit=1')).body.entries; const all = (await api('GET', 'recipe/entries?limit=200')).body.entries; ok('text as typed', all.some((x) => x.data.title === t), JSON.stringify(e)); }
// deleted while editing, then Add twice
{ const id = await newId('tool'); await post('/admin/types/tool/entries', { id, f_title: 'Saw', f_photo: '', d_photo: 'saw' }, { file_photo: [await img(2)] });
  const e = (await api('GET', 'tool/entries')).body.entries[0]; const page = (await get(`/admin/types/tool/entries/${e.id}`)).text; const f = { version: String(e.version), f_title: 'Saw 2', f_photo: boxOf(page, 'f_photo'), d_photo: 'saw' };
  await api('DELETE', `tool/entries/${e.id}?version=${e.version}`); ok('address gone with its entry', (await fetch(base + e.data.photo.url)).status === 404);
  const back = await post(`/admin/types/tool/entries/${e.id}`, f); const add = { id: boxOf(back.text, 'id'), f_title: 'Saw 2', f_photo: boxOf(back.text, 'f_photo'), d_photo: 'saw' };
  ok('form still has the picture', !!add.f_photo && back.status === 422); const [a, b] = [await post('/admin/types/tool/entries', add), await post('/admin/types/tool/entries', add)];
  ok('Add twice after a delete makes one', (await count('tool')) === 1, `made ${await count('tool')}, ${a.status} ${b.status}`);
  const n = (await api('GET', 'tool/entries')).body.entries[0]; ok('the copy has its own address, and it answers', n.data.photo.url !== e.data.photo.url && (await fetch(base + n.data.photo.url)).status === 200); }
// uploaded, refused, Add twice with the held one; then with a new file twice at once
{ const before = await count('recipe'); const id = await newId('recipe'); const pic = await img(5); const rs = await Promise.all([1, 2, 3].map(() => post('/admin/types/recipe/entries', { id, f_title: 'Same', f_photo: '', d_photo: '' }, { file_photo: [pic] }))); ok('three at once make one', (await count('recipe')) === before + 1, rs.map((r) => r.status) + ' ' + (await count('recipe') - before)); }
// the API
{ const e = (await api('GET', 'tool/entries')).body.entries[0]; const o = (await api('GET', 'recipe/entries')).body.entries.find((x) => x.data.photo); const p = e.data.photo; const patch = async (v) => { const now = (await api('GET', `tool/entries/${e.id}`)).body; return api('PATCH', `tool/entries/${e.id}`, { version: now.version, data: { photo: v } }); };
  ok('sent back as read', (await patch(p)).status === 200); ok('new description', (await patch({ ...p, description: 'new' })).body.data.photo.description === 'new'); ok('without size', (await patch({ url: p.url, description: 'b' })).status === 200);
  for (const [n, v] of Object.entries({ 'other entry': o.data.photo, id: { id: p.url.split('/').pop(), description: '' }, 'with id': { ...p, id: 'x' }, 'wrong width': { ...p, width: 1 }, 'full address': { ...p, url: 'http://x' + p.url }, 'bare address': p.url, 'number description': { ...p, description: 5 }, 'null description': { ...p, description: null }, list: [p], number: 7, false: false, empty: {} })) { const r = await patch(v); ok(`refused: ${n}`, r.status === 422 && !JSON.stringify(r.body).includes('undefined'), r.status + JSON.stringify(r.body)); }
  for (const v of [p, false, {}, 'x']) { const r = await api('POST', 'tool/entries', { data: { title: 'n', photo: v } }); ok(`create refused: ${JSON.stringify(v).slice(0, 30)}`, r.status === 422, r.status); }
  ok('null takes it off', (await patch(null)).body.data.photo === null); ok('address stops', (await fetch(base + p.url)).status === 404); ok('and the old one is not taken back', (await patch(p)).status === 422);
  for (const q of ['data.photo=x', 'data.photo.from=1', 'sort=data.photo', 'data.photo=']) { const r = await api('GET', `tool/entries?${q}`); ok(`?${q} is a no`, r.status >= 400 && r.status < 500, r.status); console.log('      ', r.body.error?.message); } }
// kind changed under an open form (no entries yet)
for (const [t, from] of [['fresh', 'picture'], ['fresh2', 'text']]) { const id = await newId(t); const s = openStore(file); const { changeType } = await m('types.ts'); const type = s.getType(t);
  const change = (kinds) => changeType(s, t, { version: s.getType(t).version, label: type.label, fields: s.getType(t).fields.map((x) => ({ from: x.key, label: x.label, kind: kinds[x.key] ?? x.kind, required: false })) }); let r;
  try { if (from === 'picture') { const held = await post(`/admin/types/${t}/entries`, { id, f_title: 'T', f_photo: '', d_photo: 'words', lists: '1' }, { file_photo: [await img(8)] }); r = change({ photo: 'text' }); const f = await post(`/admin/types/${t}/entries`, { id, f_title: 'T', f_photo: boxOf(held.text, 'f_photo'), d_photo: 'words' }); console.log('picture -> text, held:', r.ok, f.status, say(f.text), JSON.stringify((await api('GET', `${t}/entries`)).body.entries.map((x) => x.data))); }
    else { r = change({ title: 'picture' }); const f = await post(`/admin/types/${t}/entries`, { id, f_title: 'My long title', f_photo: '', d_photo: '' }); console.log('text -> picture:', r.ok, f.status, say(f.text), 'typing still on the page:', f.text.includes('My long title')); } } catch (e) { console.log(e); } s.close(); }
// logged out, too big, broken bodies
{ const r = await post('/admin/types/recipe/entries', { f_title: 'x' }, { file_photo: [await img(3)] }, { origin: base }); ok('logged out', r.status === 401 && r.text.includes("Don't close this tab"));
  const raw = await fetch(base + '/admin/types/recipe/entries', { method: 'POST', headers: { ...H, 'content-type': 'multipart/form-data; boundary=x' }, body: 'nonsense' }); ok('nonsense body', raw.status === 400, raw.status);
  const nb = await fetch(base + '/admin/types/recipe/entries', { method: 'POST', headers: { ...H, 'content-type': 'multipart/form-data' }, body: 'nonsense' }); ok('no boundary', nb.status === 400, nb.status);
  const other = await post('/admin/types/recipe/entries', { f_title: 'x' }, {}, { ...H, origin: 'https://evil.example' }); ok('from another site', other.status === 403);
  const big = await post('/admin/types/recipe/entries', { id: await newId('recipe'), f_title: 'x', f_photo: '', d_photo: '' }, { file_photo: [Buffer.alloc(26 * 1024 * 1024)] }); ok('26 MB', big.status === 422 && big.text.includes('takes up to 25 MB'), big.status);
  const url = await fetch(base + '/admin/types/recipe/entries', { method: 'POST', headers: { ...H, 'content-type': 'application/x-www-form-urlencoded' }, body: 'f_title=' + 'x'.repeat(9e6) }); ok('9 MB of words', url.status === 413, url.status);
  const up = await post('/admin/types', { label: 'x' }, { file: [await img(1)] }); ok('no uploads elsewhere', up.status === 415 || up.status === 400, up.status);
  for (const id of ['x', '..%2f..%2fetc', "'", '%00']) { const g = await get('/admin/pictures/' + id); ok(`/admin/pictures/${id}`, g.status === 404 || g.status === 400, g.status); }
  const pub = (await api('GET', 'recipe/entries')).body.entries.find((x) => x.data.photo).data.photo.url; const lo = await fetch(base + '/admin' + pub, { redirect: 'manual' }); ok('admin address needs a login', lo.status === 303, lo.status); }
// memory with ten 24 MB uploads at once
{ const noise = Buffer.alloc(3600 * 2700 * 3); for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 256; const big = await sharp(noise, { raw: { width: 3600, height: 2700, channels: 3 } }).jpeg({ quality: 97 }).toBuffer(); console.log('big one:', (big.length / 1e6).toFixed(1), 'MB'); const { readFileSync } = await import('node:fs'); const rss = () => +readFileSync(`/proc/${srv.pid}/status`, 'utf8').match(/VmHWM:\s+(\d+)/)[1] / 1024 | 0; const b4 = rss(); const ids = await Promise.all(Array.from({ length: 10 }, () => newId('recipe'))); const t0 = Date.now(); let worst = 0, on = true; const ping = (async () => { while (on) { const s = performance.now(); await api('GET', 'tool/entries'); worst = Math.max(worst, performance.now() - s); await new Promise((r) => setTimeout(r, 20)); } })();
  const rs = await Promise.all(ids.map((id) => post('/admin/types/recipe/entries', { id, f_title: 'big', f_photo: '', d_photo: '' }, { file_photo: [big] }))); on = false; await ping; console.log('ten at once:', rs.map((r) => r.status).join(), `${Date.now() - t0} ms, top memory ${b4} -> ${rss()} MB, longest wait for an API read ${worst | 0} ms`); }
srv.kill('SIGINT'); process.exit();
