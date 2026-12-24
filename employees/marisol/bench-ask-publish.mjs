// node bench-ask-publish.mjs <checkout> [entries]: Unpublish and Publish pressed in the admin on a section that n articles of 8 KB point at (#295, #362), and what each press holds everybody up. Needs nothing.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
const co = resolve(process.argv[2]), N = Number(process.argv[3] ?? 60000); const m = (f) => import(`${co}/src/${f}`);
const { openStore } = await m('store.ts'), T = await m('types.ts'), { buildApp } = await m('app.ts');
const s = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'ap-')), 'a.db')); const f = (label, kind, x = {}) => ({ label, kind, required: false, ...x });
for (const t of [{ label: 'Section', publishing: true, fields: [f('Name', 'text')] }, { label: 'Story', publishing: true, fields: [f('Title', 'text'), f('Section', 'reference', { target: 'section' }), f('Body', 'long_text')] }]) { const r = T.createType(s, t); if (!r.ok) throw new Error(JSON.stringify(r)); }
const sec = s.createEntry('section', { name: 'News' }).id; const body = 'word '.repeat(1600); s.transaction(() => { for (let i = 0; i < N; i++) s.createEntry('story', { title: 'T' + i, section: sec, body: body + i }); });
const app = buildApp({ store: s, password: 'pw', wrongGuessDelayMs: 0 }); await app.ready(); const H = { host: 'localhost', origin: 'http://localhost' };
let cookie; const call = async (method, url, form) => { const a = performance.now(); const r = await app.inject({ method, url, headers: { ...H, ...(cookie && { cookie }), ...(form && { 'content-type': 'application/x-www-form-urlencoded' }) }, payload: form && new URLSearchParams(form).toString() }); return { ms: Math.round(performance.now() - a), code: r.statusCode, to: r.headers.location, body: r.body, headers: r.headers }; };
const li = await call('POST', '/admin/login', { password: 'pw' }); cookie = String(li.headers['set-cookie']).split(';')[0];
const at = `/admin/types/section/entries/${sec}`; const inputs = (b) => Object.fromEntries([...b.matchAll(/<input[^>]*name="([^"]+)"[^>]*value="([^"]*)"/g)].map((x) => [x[1], x[2]]));
const say = (w, r) => console.log(w.padEnd(34), String(r.ms).padStart(6), 'ms', r.code, r.to ?? '');
say('entry page', await call('GET', at)); say('Unpublish asks', await call('GET', at + '/unpublish')); say('Unpublish', await call('POST', at + '/unpublish', {}));
let page = await call('GET', at); say('entry page, unpublished', page); const form = { ...inputs(page.body), f_name: 'News desk', publish: '1' }; delete form.preview;
const v = s.getEntry('story', s.listEntries('story', { limit: 1 }).entries[0].id).version; const asked = await call('POST', at, form); say('Publish on the form (asks)', asked); const q = await call('GET', asked.to); say('Publish it again?', q);
console.log('   articles moved a version by asking:', s.getEntry('story', s.listEntries('story', { limit: 1 }).entries[0].id).version - v); say('Publish there', await call('POST', at + '/publish', inputs(q.body))); await app.close(); s.close();
