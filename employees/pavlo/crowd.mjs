// ten editors on the 60,000-article form at once, one more opening the section list every 50 ms. node crowd.mjs
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const h = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: h, body: `password=${PASSWORD}` });
const cookie = login.headers.get('set-cookie').split(';')[0];
const get = async (p) => { const s = performance.now(); const r = await fetch(BASE + p, { headers: { cookie } }); const t = await r.text(); return { ms: Math.round(performance.now() - s), kb: Math.round(t.length / 1024), status: r.status, t }; };
const blank = () => `/admin/types/article/entries/new?id=${crypto.randomUUID()}`;
const first = (await get(blank())).t;
const hidden = Object.fromEntries([...first.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const watch = async (label, work) => {
  let stop = false, worst = 0;
  const w = (async () => { while (!stop) { const r = await get('/admin/types/section/entries'); worst = Math.max(worst, r.ms); await new Promise((x) => setTimeout(x, 50)); } })();
  const s = performance.now();
  const got = await work();
  stop = true; await w;
  console.log(`${label}: ${got.map((g) => g.status).join(',')} all done ${Math.round(performance.now() - s)} ms, the bystander waited up to ${worst} ms`);
};
await watch('10 open the article form', () => Promise.all(Array.from({ length: 10 }, () => get(blank()))));
const find = async (words) => { const s = performance.now(); const path = first.match(/<form[^>]*method="post"[^>]*action="(\/admin\/types\/article\/entries[^"]*)"/)?.[1] ?? '/admin/types/article/entries'; const r = await fetch(BASE + path, { method: 'POST', redirect: 'manual', headers: { ...h, cookie }, body: new URLSearchParams({ ...hidden, q_related: words, find: 'related' }) }); const t = await r.text(); return { status: `${r.status}${/found|newest|No Article/.test(t) ? '' : '?'}`, ms: Math.round(performance.now() - s) }; };
await watch('10 press Find at once (common word)', () => Promise.all(Array.from({ length: 10 }, () => find('harbour'))));
await watch('10 press Find at once (word nowhere)', () => Promise.all(Array.from({ length: 10 }, () => find('counsil'))));
await watch('10 search the list for a word nowhere', () => Promise.all(Array.from({ length: 10 }, () => get('/admin/types/article/entries?q=zeppelin'))));
