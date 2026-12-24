const BASE = 'http://127.0.0.1:3000';
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
const get = async (p) => (await fetch(BASE + p, { headers: { cookie } })).text();
const rows = (html) => [...html.matchAll(/href="(\/admin\/types\/article\/entries\/[0-9a-f-]{36})[^"]*"/g)].map((m) => m[1]);
for (const q of ['storm bert', 'bert', 'storm quay', 'storm friday', 'storm']) {
  let url = `/admin/types/article/entries?q=${encodeURIComponent(q)}`, n = 0, at = null, pages = 0;
  const s = Date.now();
  while (url && pages < 400) {
    const html = await get(url); pages++;
    const r = rows(html);
    const i = r.findIndex((h) => h.endsWith('941a8be6-4f2e-4331-98f4-85d431596ccf'));
    if (i >= 0 && at === null) at = n + i + 1;
    n += r.length;
    if (at !== null && n > 100) break;
    const older = /<a[^>]*href="([^"]+)"[^>]*>\s*(?:<[^>]+>\s*)*Older/.exec(html)?.[1];
    url = older?.replace(/&amp;/g, '&');
  }
  console.log(q, '| the storm piece is row', at, '| rows walked', n, 'pages', pages, url ? '(more)' : '(end)', `${Date.now() - s} ms`);
}
