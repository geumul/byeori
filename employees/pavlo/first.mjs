// From the moment of a start: how long till a search is quick, and what everything else costs meanwhile. One search for
// a word that's nowhere every 2 s, a section list and an article save in between.
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const h = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const born = Date.now();
for (;;) { try { if ((await fetch(BASE + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
console.log('answers after', Date.now() - born, 'ms');
const cookie = (await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: h, body: 'password=harbour-admin-pw' })).headers.get('set-cookie').split(';')[0];
const form = new URLSearchParams({ name: `first ${born}`, access: 'read+write' }); form.append('types', 'article');
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...h, cookie }, body: form })).text())[1];
const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const timed = async (f) => { const s = performance.now(); await f(); return Math.round(performance.now() - s); };
let e = (await (await fetch(`${BASE}/api/types/article/entries?limit=1`, { headers: auth })).json()).entries[0];
let quick = 0, pages = [], saves = [], slow = [], last = 0;
while (quick < 3 && Date.now() - born < 600000) {
  const find = await timed(async () => (await fetch(`${BASE}/admin/types/article/entries?q=zzqxv`, { headers: { cookie } })).text());
  quick = find < 200 ? quick + 1 : 0;
  slow.push(find);
  for (let i = 0; i < 5; i++) {
    pages.push(await timed(async () => (await fetch(`${BASE}/admin/types/section/entries`, { headers: { cookie } })).text()));
    saves.push(await timed(async () => { e = await (await fetch(`${BASE}/api/types/article/entries/${e.id}`, { method: 'PATCH', headers: auth, body: JSON.stringify({ version: e.version, data: { standfirst: 'kept up ' + saves.length } }) })).json(); }));
    await new Promise((r) => setTimeout(r, 300));
  }
  if (Date.now() - born - last > 15000) { last = Date.now() - born; console.log(`${Math.round(last / 1000)} s: search ${find} ms`); }
}
const q = (a) => { const s = [...a].sort((x, y) => x - y); return { n: s.length, median: s[s.length >> 1], p99: s[Math.floor(s.length * 0.99)], max: s.at(-1) }; };
console.log('search quick after', Math.round((Date.now() - born) / 1000), 's (includes 3 quick ones)');
console.log('searches', q(slow), '\nsection list', q(pages), '\nsave', q(saves));
