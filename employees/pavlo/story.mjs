// The things an editor would go looking for: Priya Raman's work (12 in Dec 2026) and a storm story with its event.
const BASE = 'http://127.0.0.1:3000';
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
const body = new URLSearchParams({ name: 'story', access: 'read+write' });
for (const t of ['article', 'event', 'person']) body.append('types', t);
const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body })).text();
const token = (/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made) ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made))[1];
const h = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = async (method, path, data) => { const r = await fetch(BASE + '/api/types/' + path, { method, headers: h, body: data && JSON.stringify(data) }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j)); return j; };
const priya = (await api('POST', 'person/entries', { data: { name: 'Priya Raman' } })).id;
const all = [];
let cursor = '';
while (all.length < 20000) { const p = await api('GET', `article/entries?limit=200${cursor}`); all.push(...p.entries); if (!p.next) break; cursor = `&cursor=${p.next}`; }
let n = 0;
for (let i = 0; i < all.length; i += 66) {
  const e = all[i];
  const data = { writer: priya };
  if (n < 11) data.published = `2026-12-${String(2 + n * 2).padStart(2, '0')}`;
  await api('PATCH', `article/entries/${e.id}`, { version: e.version, data }); n++;
}
const storm = await api('POST', 'article/entries', { data: { headline: 'Storm Bert shuts the quay until Friday', standfirst: 'Ferries stopped after waves came over the wall.', body: 'The harbour master closed the quay on Monday night.', writer: priya, published: '2026-12-08', status: 'published' } });
await api('POST', 'event/entries', { data: { title: 'Beach clean-up after Storm Bert', day: '2026-12-12', price: 0, details: 'Bring gloves.' } });
// three weeks of other people's work on top
for (const e of all.slice(1, 1500).filter((_, i) => i % 66 !== 65)) await api('PATCH', `article/entries/${e.id}`, { version: (await api('GET', `article/entries/${e.id}`)).version, data: { standfirst: 'Updated after the storms. ' + e.data.standfirst } });
console.log('priya has', n + 1, 'of', all.length, storm.id);
