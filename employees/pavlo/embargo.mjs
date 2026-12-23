// An embargoed story: written Wednesday afternoon, due on the site at 06:00 Thursday, nobody awake.
// sallimmang running on an empty file.  node embargo.mjs
const BASE = 'http://127.0.0.1:3000';
let cookie = '';
async function admin(path, form) {
  const res = await fetch(BASE + path, { method: form ? 'POST' : 'GET', redirect: 'manual',
    headers: { cookie, ...(form ? { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body: form ? new URLSearchParams(form) : undefined });
  const set = res.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  return { status: res.status, text: await res.text() };
}
const f = (key, label, kind, required = false) => ({ key, label, kind, required });
const load = async (fields) => {
  const file = JSON.stringify({ sallimmang: 7, types: [{ key: 'article', label: 'Article', fields }] });
  const preview = await admin('/admin/load-types', { file });
  const seen = /name="seen" value="([^"]*)"/.exec(preview.text)?.[1].replaceAll('&quot;', '"') ?? '{}';
  const r = await admin('/admin/load-types/yes', { file, seen });
  console.log('types', r.status);
};
await admin('/admin/login', { password: 'harbour-admin-pw' });
const before = [f('headline', 'Headline', 'text', true), f('body', 'Body', 'long_text'), f('published', 'First published', 'date')];
await load(before);
const form = new URLSearchParams({ name: 'website', access: 'read+write' });
form.append('types', 'article');
const made = await admin('/admin/tokens', form);
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(made.text)?.[1] ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made.text)?.[1];
const api = async (path, body) => {
  const r = await fetch(BASE + '/api/types/article/entries' + path, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
for (let i = 1; i <= 200; i++) await api('', { data: { headline: `old story ${i}`, body: 'x', published: `2025-03-${String(1 + (i % 28)).padStart(2, '0')}` } });
// the only way in: a date and time of our own, and a website that asks for it
await load([...before, f('goes_out', 'Goes out', 'date_time')]);
const london = (d) => d.toLocaleString('sv', { timeZone: 'Europe/London' }).slice(0, 16).replace(' ', 'T');
const now = london(new Date());
const tomorrow6 = london(new Date(Date.now() + 864e5)).slice(0, 10) + 'T06:00';
const story = await api('', { data: { headline: 'EMBARGOED: ferry contract goes to Quay Lines', body: 'under embargo until 06:00', published: tomorrow6.slice(0, 10), goes_out: tomorrow6 } });
console.log('saved', story.status, 'now', now, 'goes out', tomorrow6);
const has = (r) => (r.entries ?? r.items ?? []).some((e) => e.data.headline.startsWith('EMBARGOED'));
const show = async (name, path) => {
  const r = await api(path);
  const list = r.entries ?? r.items;
  console.log(name.padEnd(46), r.status, list ? `${list.length} back, embargoed ${has(r) ? 'IN IT' : 'not in it'}` : r.data ? 'the whole story' : JSON.stringify(r));
};
await show('front page as it was (newest date first)', '?sort=-data.published&limit=20');
await show('front page asking goes_out.to=now', `?data.goes_out.to=${now}&sort=-data.goes_out&limit=20`);
await show('asking at 06:01 tomorrow', `?data.goes_out.to=${tomorrow6.slice(0, 11)}06:01&sort=-data.goes_out&limit=20`);
await show('everything, no filter (a feed, a sitemap)', '?limit=200&sort=-data.published');
await show('the story by its id', `/${story.id}`);
const page = await admin('/admin/types/article');
const list = await admin('/admin/entries/article');
for (const [n, p] of [['admin list', list], ['admin type', page]]) console.log(n, p.status, /scheduled|not yet|goes out/i.exec(p.text)?.[0] ?? '-', p.text.includes('EMBARGOED'));
console.log('id', story.id);
