import { readFileSync } from 'node:fs';
const BASE = 'http://127.0.0.1:3000';
const cookie = JSON.parse(readFileSync('sam.json')).cookies.map((c) => `${c.name}=${c.value}`).join('; ');
const get = async (p) => (await fetch(BASE + p, { headers: { cookie } })).text();
const rows = (html) => [...html.matchAll(/href="(\/admin\/types\/article\/entries\/[0-9a-f-]{36})[^"]*"/g)].map((m) => m[1]);
for (const q of ['storm bert', 'bert', 'storm quay', 'storm friday', 'storm']) {
  let url = `/admin/types/article/entries?q=${encodeURIComponent(q)}`, n = 0, at = null, pages = 0;
  const s = Date.now();
  while (url && pages < 400) {
    const html = await get(url); pages++;
    const r = rows(html);
    const i = r.findIndex((h) => h.endsWith('d8b5ea38-8865-46e1-8b3d-75e4a521f15f'));
    if (i >= 0 && at === null) at = n + i + 1;
    n += r.length;
    if (at !== null && n > 100) break;
    const older = /<a[^>]*href="([^"]+)"[^>]*>\s*(?:<[^>]+>\s*)*Older/.exec(html)?.[1];
    url = older?.replace(/&amp;/g, '&');
  }
  console.log(q, '| the storm piece is row', at, '| rows walked', n, 'pages', pages, url ? '(more)' : '(end)', `${Date.now() - s} ms`);
}
