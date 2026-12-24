// The admin's search, every page of it, for a list of searches: `node diff.mjs <out.json>`. Run on two versions over
// copies of one file and compare: `node diff.mjs compare a.json b.json`.
import { readFileSync, writeFileSync } from 'node:fs';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PAGES = Number(process.env.PAGES ?? 40);
if (process.argv[2] === 'compare') {
  const [a, b] = process.argv.slice(3).map((f) => JSON.parse(readFileSync(f)));
  let same = 0;
  for (const q of Object.keys(a)) {
    const A = a[q], B = b[q];
    const lost = A.ids.filter((id) => !B.ids.includes(id)), more = B.ids.filter((id) => !A.ids.includes(id));
    if (!lost.length && !more.length && JSON.stringify(A.ids) === JSON.stringify(B.ids)) { same++; continue; }
    console.log(JSON.stringify(q), { old: A.ids.length, new: B.ids.length, cut: A.cut || B.cut, lost: lost.length, more: more.length, lostFirst: lost.slice(0, 3), moreFirst: more.slice(0, 3) });
  }
  console.log(`${same} of ${Object.keys(a).length} searches the same`);
  process.exit();
}
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ password: 'harbour-admin-pw' }) });
const cookie = login.headers.get('set-cookie').split(';')[0];
const out = {};
for (const [type, q] of JSON.parse(readFileSync('queries.json'))) {
  let path = `/admin/types/${type}/entries?q=${encodeURIComponent(q)}`;
  const ids = [];
  let pages = 0, first = 0;
  const start = performance.now();
  while (path && pages < PAGES) {
    const res = await fetch(BASE + path, { headers: { cookie } });
    const html = (await res.text()).replace(/<style[\s\S]*?<\/style>/g, '');
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    first ||= performance.now() - start;
    pages++;
    for (const m of html.matchAll(new RegExp(`href="/admin/types/${type}/entries/([0-9a-f-]{36})`, 'g'))) if (!ids.includes(m[1])) ids.push(m[1]);
    path = /href="([^"]*[?&](?:amp;)?before=\d+[^"]*)"/.exec(html)?.[1].replace(/&amp;/g, '&');
  }
  out[`${type}: ${q}`] = { ids, cut: Boolean(path), first: Math.round(first), all: Math.round(performance.now() - start) };
  console.log(`${type}: ${q}`.padEnd(40), String(ids.length).padStart(5), path ? '+' : ' ', `${Math.round(first)} ms`);
}
writeFileSync(process.argv[2], JSON.stringify(out));
