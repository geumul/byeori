// A day at Harbour Press, as requests: how long each admin page takes and how big it is.
//   node day.mjs            sallimmang running on BASE with PASSWORD; prints ms and KB per step
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
let cookie = '';

async function go(label, path, form) {
  const start = performance.now();
  const res = await fetch(BASE + path, {
    method: form ? 'POST' : 'GET',
    redirect: 'manual',
    headers: { cookie, ...(form ? { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body: form ? new URLSearchParams(form) : undefined,
  });
  const text = await res.text();
  const set = res.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  if (label) console.log(`${label.padEnd(34)} ${res.status} ${String(Math.round(performance.now() - start)).padStart(6)} ms ${(Buffer.byteLength(text) / 1024).toFixed(0).padStart(6)} KB  options:${text.split('<option').length - 1}`);
  return text;
}

await go('log in', '/admin/login', { password: PASSWORD });
await go('types page', '/admin');
const list = await go('article list', '/admin/types/article/entries');
await go('article list, page 2', '/admin/types/article/entries' + (/\?before=\d+/.exec(list)?.[0] ?? ''));
const id = /\/admin\/types\/article\/entries\/([0-9a-f-]{36})/.exec(list)[1];
await go('search, common word', '/admin/types/article/entries?q=harbour');
await go('search, word that is nowhere', '/admin/types/article/entries?q=zeppelin');
await go('open an article', `/admin/types/article/entries/${id}`);
await go('open it again', `/admin/types/article/entries/${id}`);
const blank = (type) => `/admin/types/${type}/entries/new?id=${crypto.randomUUID()}`;
const form = await go('blank new article', blank('article'));
await go('new event', blank('event'));
await go('new person', blank('person'));
await go('download all articles as CSV', '/admin/types/article/export.csv');

// while one editor opens articles, how long does another wait for a person page?
const many = Array.from({ length: 10 }, () => go(null, `/admin/types/article/entries/${id}`));
const start = performance.now();
await go('types page, while 10 open articles', '/admin');
await Promise.all(many);
console.log(`all 10 article forms done after ${Math.round(performance.now() - start)} ms`);
