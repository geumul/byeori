// Harbour Press: the company I keep on sallimmang. A regional publisher, ~100 editors, 2014-2026.
// Seeded, so every run builds the same content (ids and timestamps differ).
//
//   node harbour-press.mjs [scale]     sallimmang must be running; BASE and PASSWORD from the environment
//
// scale 1 = 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
// What their old system holds and sallimmang can't is counted in `lost`, not silently skipped.

const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const scale = Number(process.argv[2] ?? 1);
const count = (n) => Math.max(1, Math.round(n * scale));
// REAL=<dir of *.json from a public WordPress API>: Body is Formatted text made from real articles (real.mjs), each
// used about 50 times, with its own reference number so no two are the same.
const real = process.env.REAL ? await import('./real.mjs').then(async ({ posts, blocksOfHtml, marksOf }) => {
  const { parseFragment } = await import('parse5');
  const plain = (h) => parseFragment(h).childNodes.map((n) => n.value ?? '').join('').trim();
  return posts(process.env.REAL)
    .map((p) => ({ title: plain(p.title), body: marksOf(blocksOfHtml(p.html, p.site, false)) }))
    .filter((b) => b.body && !/\[\s*\]\(|\[\*+\]\(|^\* /m.test(b.body));
}) : null;

let seed = 7;
const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const pick = (list) => list[Math.floor(rnd() * list.length)];
const words = 'harbour tide council ferry school market storm lantern orchard bridge quay net herring festival budget road library clinic choir boat salt winter planning river museum bakery parade lighthouse allotment rowing'.split(' ');
const firsts = 'Ana Bo Carys Dan Ewa Finn Gita Hal Ines Jon Kim Lea Mo Nia Oz Pia Quin Rui Sol Tam'.split(' ');
const lasts = 'Abbot Baines Cole Dacre Eames Frost Gale Hume Iden Jago Keel Lowe Marsh Nunn Orr Pike Quay Reed Shaw Tolle'.split(' ');
const phrase = (n) => Array.from({ length: n }, () => pick(words)).join(' ');
const sentence = () => { const s = phrase(8 + Math.floor(rnd() * 14)); return s[0].toUpperCase() + s.slice(1) + '.'; };
const paragraph = () => Array.from({ length: 3 + Math.floor(rnd() * 4) }, sentence).join(' ');
const day = () => new Date(Date.UTC(2014, 0, 1) + Math.floor(rnd() * 4700) * 864e5).toISOString().slice(0, 10);

const t = (key, label, kind, extra = {}) => ({ key, label, kind, required: false, ...extra });
const types = [
  { key: 'section', label: 'Section', fields: [t('name', 'Name', 'text', { required: true })] },
  { key: 'person', label: 'Person', fields: [t('name', 'Name', 'text', { required: true }), t('bio', 'Bio', 'long_text'), t('email', 'Email', 'text')] },
  { key: 'place', label: 'Place', fields: [t('name', 'Name', 'text', { required: true }), t('town', 'Town', 'text'), t('about', 'About', 'long_text')] },
  { key: 'article', label: 'Article', fields: [
    t('headline', 'Headline', 'text', { required: true }), t('standfirst', 'Standfirst', 'long_text'), t('body', 'Body', real ? 'rich_text' : 'long_text'),
    t('section', 'Section', 'reference', { target: 'section' }), t('writer', 'Writer', 'reference', { target: 'person' }),
    t('place', 'Place', 'reference', { target: 'place' }), t('published', 'First published', 'date'),
    t('status', 'Status', 'choice', { choices: ['draft', 'published', 'archived'].map((k) => ({ key: k, label: k })) }),
    t('photo', 'Photo', 'picture'),
  ] },
  { key: 'event', label: 'Event', fields: [t('title', 'Title', 'text', { required: true }), t('day', 'Day', 'date'), t('place', 'Place', 'reference', { target: 'place' }), t('price', 'Price', 'number'), t('details', 'Details', 'long_text')] },
];

// ---- the admin, as a browser would use it ----
let cookie = '';
async function admin(path, form) {
  const res = await fetch(BASE + path, {
    method: form ? 'POST' : 'GET',
    redirect: 'manual',
    headers: { cookie, ...(form ? { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body: form ? new URLSearchParams(form) : undefined,
  });
  const set = res.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  return { status: res.status, text: await res.text() };
}

await admin('/admin/login', { password: PASSWORD });
const loaded = await admin('/admin/load-types/yes', { file: JSON.stringify({ sallimmang: real ? 8 : 6, types }), seen: JSON.stringify(Object.fromEntries(types.map((x) => [x.key, 0]))) });
if (loaded.status !== 303) throw new Error(`types not loaded: ${loaded.status} ${loaded.text.slice(0, 2000)}`);
const form = new URLSearchParams({ name: 'importer', access: 'read+write' });
types.forEach((x) => form.append('types', x.key));
const made = await admin('/admin/tokens', form);
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(made.text)?.[1] ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made.text)?.[1];
if (!token) throw new Error(`no token found: ${made.status} ${made.text.slice(0, 4000)}`);

// ---- the import ----
const lost = { tags: 0, extraWriters: 0, related: 0, createdDates: 0, photos: 0, richText: 0 };
const ids = { section: [], person: [], place: [] };
async function post(type, data) {
  let res = await fetch(`${BASE}/api/types/${type}/entries`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ data }) });
  const body = await res.json();
  if (!res.ok && real && type === 'article') { lost.refused = (lost.refused ?? 0) + 1; return null; }
  if (!res.ok) throw new Error(`${type}: ${res.status} ${body.error.message}`);
  return body.id;
}
async function load(type, n, make) {
  const start = Date.now();
  for (let i = 0; i < n; i += 8) {
    // made one at a time, in order, so the seed gives the same company every time
    const batch = Array.from({ length: Math.min(8, n - i) }, (_, j) => make(i + j));
    const got = await Promise.all(batch.map((data) => post(type, data)));
    ids[type]?.push(...got);
  }
  console.log(type, n, `${((Date.now() - start) / 1000).toFixed(1)}s`);
}
const who = () => `${pick(firsts)} ${pick(lasts)}`;

await load('section', count(30), (i) => ({ name: `${phrase(1)} desk ${i + 1}` }));
await load('person', count(1500), (i) => ({ name: who(), bio: paragraph(), email: `p${i}@harbour.example` }));
await load('place', count(3000), () => ({ name: `The ${phrase(2)}`, town: `${phrase(1)}mouth`, about: sentence() }));
let n = 0;
await load('article', count(60000), () => {
  lost.createdDates++;
  lost.tags += Math.floor(rnd() * 5);
  if (rnd() < 0.08) lost.extraWriters++;
  if (rnd() < 0.3) lost.related++;
  if (rnd() < 0.6) lost.photos++;
  lost.richText++; // theirs has headings, links, inline pictures. Ours is plain.
  return {
    ...(real ? (() => { const a = real[n % real.length]; return { headline: a.title.slice(0, 190) || 'untitled', standfirst: sentence(), body: `${a.body}\n\nFile reference HP${100000 + n++}.` }; })()
      : { headline: sentence().slice(0, -1), standfirst: sentence(), body: Array.from({ length: 9 + Math.floor(rnd() * 24) }, paragraph).join('\n\n') }),
    section: pick(ids.section), writer: pick(ids.person), place: rnd() < 0.5 ? pick(ids.place) : null,
    published: day(), status: rnd() < 0.05 ? 'draft' : rnd() < 0.2 ? 'archived' : 'published',
  };
});
await load('event', count(15000), () => ({ title: sentence().slice(0, -1), day: day(), place: pick(ids.place), price: Math.floor(rnd() * 30), details: paragraph() }));
console.log('left behind', JSON.stringify(lost));
