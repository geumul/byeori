// probe-move-kill.mjs <absolute checkout> <port> [stories]: the real server, SIGTERM while the page's press moves everything (#278), started again, pressed again.
const [co, port, count = '20000'] = process.argv.slice(2); const { mkdtempSync } = await import('node:fs'); const { spawn } = await import('node:child_process'); const m = (f) => import(`${co}/src/${f}`);
const { openStore } = await m('store.ts'), { createType } = await m('types.ts'), { createEntry } = await m('entries.ts'), { usersOf } = await m('move.ts');
const dir = mkdtempSync((process.env.TMPDIR ?? '/tmp') + '/mk-'), file = dir + '/x.sqlite', base = `http://localhost:${port}`; let s = openStore(file);
createType(s, { label: 'Writer', fields: [{ label: 'Name', kind: 'text', required: true }] }); createType(s, { label: 'Story', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Body', kind: 'long_text', required: false }, { label: 'Writer', kind: 'reference', target: 'writer', required: false }] });
const add = (t, d) => { const r = createEntry(s, t, d); if (!r.ok) throw new Error(JSON.stringify(r)); return r.entry; };
let from, to; s.transaction(() => { from = add('writer', { name: 'Kim Lee' }); to = add('writer', { name: 'Kim Lee' }); for (let i = 0; i < 1500; i++) add('writer', { name: 'Person ' + i }); });
s.transaction(() => { for (let i = 0; i < Number(count); i++) add('story', { title: 'S' + i, body: 'words '.repeat(1700), writer: from.id }); }); s.close();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function start() { const child = spawn('node', ['src/main.ts'], { cwd: co, env: { ...process.env, SALLIMMANG_PASSWORD: 'correct horse battery', SALLIMMANG_DB: file, PORT: port }, stdio: ['ignore', 'pipe', 'pipe'] }); let out = ''; child.stdout.on('data', (d) => out += d); child.stderr.on('data', (d) => out += d); const gone = new Promise((r) => child.on('exit', (code, sig) => r({ code, sig, at: Date.now() }))); for (let i = 0; i < 100; i++) { try { await fetch(base + '/admin/login'); break; } catch { await sleep(100); } if (i === 99) { console.log(out); process.exit(1); } } return { child, gone, out: () => out }; }
const login = async () => { const r = await fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=correct+horse+battery' }); return r.headers.get('set-cookie')?.split(';')[0]; };
const page = `${base}/admin/types/writer/entries/${from.id}`; let cookie;
const go = async (url, form) => { const r = await fetch(url, { method: form ? 'POST' : 'GET', redirect: 'manual', headers: { origin: base, cookie, ...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) }, body: form && new URLSearchParams(form).toString() }); return { status: r.status, to: r.headers.get('location'), page: await r.text() }; };
const said = (p) => p.match(/role="(?:status|alert)"[^>]*>(.*?)<\/div>/s)?.[1].replace(/<[^>]+>/g, '');
let one = await start(); cookie = await login(); console.log('cookie', !!cookie);
const f = await go(`${page}/move?find=Kim`); console.log('find Kim', f.status, (f.page.match(/<option/g) ?? []).length, 'found, offers the other', f.page.includes(to.id), 'and not itself', !f.page.includes(`value="${from.id}"`));
const look = await go(`${page}/move`, { to: to.id }); console.log('look', look.status, look.page.match(/<h1>(.*?)<\/h1>/)?.[1]);
const t0 = Date.now(); const press = go(`${page}/move/yes`, { to: to.id, count }).then((r) => `${r.status} ${r.to}`, (e) => 'cut: ' + (e.cause?.message ?? e.message));
let worst = 0; while (Date.now() - t0 < 1500) { const t = Date.now(); await go(`${base}/admin/types/writer/entries/${to.id}`); worst = Math.max(worst, Date.now() - t); }
const t = Date.now(); one.child.kill('SIGTERM'); const end = await one.gone; console.log('slowest other page', worst, 'ms; stopped after', end.at - t, 'ms, exit', end.code, end.sig, '; the press got', await press);
s = openStore(file); const left = usersOf(s, from.id, to.id).length; console.log('left', left, 'of', count); s.close();
one = await start(); cookie = await login(); const again = await go(`${page}/move/yes`, { to: to.id, count }); console.log('old page pressed again', again.status, said(again.page));
const more = await go(`${page}/move/yes`, { to: to.id, count: String(left) }); console.log('pressed', more.status, more.to?.split('?')[1]); console.log('says', said((await go(base + more.to)).page));
one.child.kill('SIGTERM'); await one.gone; s = openStore(file); console.log('left', usersOf(s, from.id, to.id).length, 'on the new one', usersOf(s, to.id, from.id).length); s.close(); (await import('node:fs')).rmSync(dir, { recursive: true });
