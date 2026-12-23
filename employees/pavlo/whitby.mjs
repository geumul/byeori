// A town saved years ago, then 320 places saved since that have its name in theirs. node whitby.mjs
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: `password=${PASSWORD}` });
const cookie = login.headers.get('set-cookie').split(';')[0];
const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body: `name=whitby${Date.now()}&access=read%2Bwrite&types=place` })).text();
const token = (/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made) ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made))[1];
const post = async (data) => { const r = await fetch(`${BASE}/api/types/place/entries`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ data }) }); if (!r.ok) throw new Error(await r.text()); await r.arrayBuffer(); };
await post({ name: 'Whitby', town: 'Whitby' });
const kinds = ['Library', 'Harbour', 'Swing Bridge', 'Abbey Steps', 'Leisure Centre', 'Town Hall', 'Lifeboat Station', 'Market'];
for (let i = 0; i < 320; i++) await post({ name: `Whitby ${kinds[i % 8]} ${Math.floor(i / 8) + 1}`, town: 'Whitby' });
console.log('Whitby and 320 others');
