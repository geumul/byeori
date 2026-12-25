import { readFileSync } from 'node:fs';
const BASE='http://127.0.0.1:3000', urls = JSON.parse(readFileSync('urls.json'));
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const cookie = (await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: 'password=harbour-admin-pw' })).headers.get('set-cookie').split(';')[0];
const body = new URLSearchParams({ name: 'website', access: 'read' }); body.append('types', 'article');
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body })).text())[1];
const h = { authorization: `Bearer ${token}` };
const due = Date.parse('2026-12-25T02:17:00Z');
while (Date.now() < due - 8000) await new Promise((r) => setTimeout(r, 1000));
const seen = []; let worst = 0, first, last = 0;
while (Date.now() < due + 25000) {
  const s = performance.now();
  const { entries } = await (await fetch(`${BASE}/api/types/article/entries?limit=100&fields=headline`, { headers: h })).json();
  const ms = performance.now() - s; worst = Math.max(worst, ms);
  const out = entries.filter((e) => /^(EMBARGOED|MORNING|LEAVER|PULLED)/.test(e.data.headline));
  if (out.length !== last) { seen.push(`${((Date.now() - due) / 1000).toFixed(2)} s after: ${out.length} out (${Math.round(ms)} ms)`); last = out.length; }
  await new Promise((r) => setTimeout(r, 100));
}
console.log(seen.join('\n')); console.log('slowest read of the list', Math.round(worst), 'ms');
const { entries } = await (await fetch(`${BASE}/api/types/article/entries?limit=45`, { headers: h })).json();
for (const e of entries.filter((e) => /^(EMBARGOED|LEAVER|PULLED)/.test(e.data.headline))) console.log(e.data.headline.slice(0, 20), 'createdAt', e.createdAt, 'standfirst', e.data.standfirst, 'photo', JSON.stringify(e.data.photo)?.slice(0, 120));
console.log('order of the first 6:', entries.slice(0, 6).map((e) => e.data.headline.slice(0, 11)));
