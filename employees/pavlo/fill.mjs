// Fill one new field on every article through the API, as a script would. node fill.mjs <field key> [how many]
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const [key, limit = Infinity] = process.argv.slice(2);
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: `password=${PASSWORD}` });
const cookie = login.headers.get('set-cookie').split(';')[0];
const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body: `name=filler${Date.now()}&access=read%2Bwrite&types=article` })).text();
const token = (/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made) ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made))[1];
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const start = Date.now();
let done = 0, cursor = '', failed = 0;
do {
  const page = await (await fetch(`${BASE}/api/types/article/entries?limit=200${cursor}`, { headers })).json();
  const list = page.entries ?? page.items;
  for (let i = 0; i < list.length && done < limit; i += 8) {
    await Promise.all(list.slice(i, i + 8).map(async (e) => {
      const r = await fetch(`${BASE}/api/types/article/entries/${e.id}`, { method: 'PATCH', headers, body: JSON.stringify({ version: e.version, data: { [key]: (e.data.headline ?? '').slice(0, 60) } }) });
      if (!r.ok) failed++;
      await r.arrayBuffer();
      done++;
    }));
  }
  cursor = page.next ? `&cursor=${page.next}` : '';
} while (cursor && done < limit);
console.log(`filled ${done}, refused ${failed}, ${Math.round((Date.now() - start) / 1000)} s`);
