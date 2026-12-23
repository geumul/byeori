// A sync script sends 200 articles again, unchanged (#183). Do their dates, versions and order stay?
const BASE = 'http://127.0.0.1:3000';
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body: `name=resend${Date.now()}&access=read%2Bwrite&types=article` })).text();
const headers = { authorization: `Bearer ${/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made)[1]}`, 'content-type': 'application/json' };
const get = async () => (await (await fetch(`${BASE}/api/types/article/entries?limit=200`, { headers })).json()).entries;
const key = (l) => l.map((e) => `${e.id} ${e.version} ${e.updatedAt ?? e.updated_at}`).join('\n');
const was = await get();
let bad = 0;
for (const e of was) { const r = await fetch(`${BASE}/api/types/article/entries/${e.id}`, { method: 'PATCH', headers, body: JSON.stringify({ version: e.version, data: e.data }) }); if (!r.ok) bad++; await r.arrayBuffer(); }
console.log(`sent ${was.length} again, ${bad} refused; same versions, dates, order: ${key(was) === key(await get())}`, Object.keys(was[0]).join(' '));
