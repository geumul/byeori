// file with a date_time field made by <new>, opened by <old>
import { join, resolve } from 'node:path'; import { mkdtempSync } from 'node:fs';
const [nw, old] = process.argv.slice(2).map((p) => resolve(p)); const f = join(mkdtempSync(join(process.env.TMPDIR, 'bk-')), 'a.db');
{ const { openStore } = await import(nw + '/src/store.ts'); const T = await import(nw + '/src/types.ts'); const E = await import(nw + '/src/entries.ts'); const s = openStore(f);
 console.log(T.createType(s, { label: 'Event', fields: [{ label: 'Title', kind: 'text', required: false }, { label: 'Starts', kind: 'date_time', required: false }] }).ok, E.createEntry(s, 'event', { title: 'Choir', starts: '2026-12-24T19:00' }).ok, E.createEntry(s, 'event', { title: 'Empty' }).ok); s.close(); }
const { openStore } = await import(old + '/src/store.ts'); const { buildApp } = await import(old + '/src/app.ts'); const { issueToken } = await import(old + '/src/tokens.ts');
const s = openStore(f); console.log('old version opened it'); const app = buildApp({ store: s, password: 'pw', wrongGuessDelayMs: 0 }); await app.ready();
const H = { host: 'x', origin: 'http://x', 'content-type': 'application/x-www-form-urlencoded' }; const r = await app.inject({ method: 'POST', url: '/admin/login', headers: H, payload: 'password=pw' }); H.cookie = String(r.headers['set-cookie']).split(';')[0];
const auth = { authorization: 'Bearer ' + issueToken(s, { name: 'x', access: 'read+write', types: 'every' }).secret };
const [e2, e1] = s.listEntries('event').entries;
for (const [m, url, p, h = H] of [['GET', '/admin/types/event'], ['GET', '/admin/types/event/entries'], ['GET', `/admin/types/event/entries/${e1.id}`], ['POST', `/admin/types/event/entries/${e1.id}`, 'version=1&f_title=New&f_starts=2026-12-24T19:00'], ['GET', '/admin/types/event/entries.csv'], ['GET', '/api/types/event/entries', undefined, auth], ['GET', '/api/types/event/entries?data.starts=x', undefined, auth]]) { const a = await app.inject({ method: m, url, headers: h, payload: p }); console.log(a.statusCode, m, url.slice(0, 40)); }
console.log(s.getEntry('event', e1.id).data); await app.close(); s.close();
