// Give 500 articles a Related story: each points at the next in the list. node relate.mjs
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: `password=${PASSWORD}` });
const cookie = login.headers.get('set-cookie').split(';')[0];
const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body: `name=relater${Date.now()}&access=read%2Bwrite&types=article` })).text();
const token = (/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made) ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made))[1];
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
let cursor = '', done = 0, prev = null;
while (done < 500) {
  const page = await (await fetch(`${BASE}/api/types/article/entries?limit=100${cursor}`, { headers })).json();
  for (const e of page.entries ?? page.items) {
    if (prev) { const r = await fetch(`${BASE}/api/types/article/entries/${e.id}`, { method: 'PATCH', headers, body: JSON.stringify({ version: e.version, data: { related: prev } }) }); if (!r.ok) throw new Error(await r.text()); await r.arrayBuffer(); done++; }
    prev = e.id;
  }
  cursor = `&cursor=${page.next}`;
}
console.log('related set on', done);
