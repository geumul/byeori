// Harbour Press's website, on the API: what a reader's page view asks for, and how the site keeps up to date.
//   node site.mjs load <dir of WP *.json with slug,date>   on an empty file (60,000 real-length articles, long text)
//   node site.mjs run                                      times it
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { setUp, blocksOfHtml, marksOf } from './real.mjs';
const KIND = process.env.KIND ?? 'rich_text';

const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const [mode, dir] = process.argv.slice(2);
const f = (key, label, kind, extra = {}) => ({ key, label, kind, required: false, ...extra });
let token, auth;
const api = async (path, init = {}) => {
  const res = await fetch(BASE + path, { ...init, headers: { ...auth, 'content-type': 'application/json' } });
  return { status: res.status, body: await res.json() };
};
const post = async (type, data) => {
  const r = await api(`/api/types/${type}/entries`, { method: 'POST', body: JSON.stringify({ data }) });
  if (r.status >= 300) throw new Error(`${type} ${r.status} ${JSON.stringify(r.body)}`);
  return r.body;
};

if (mode === 'load') {
  token = await setUp([
    { key: 'section', label: 'Section', fields: [f('name', 'Name', 'text', { required: true })] },
    { key: 'article', label: 'Article', fields: [f('headline', 'Headline', 'text', { required: true }), f('slug', 'Web address', 'text'), f('body', 'Body', KIND), f('section', 'Section', 'reference', { target: 'section' }), f('published', 'Published', 'date'), f('status', 'Status', 'choice', { choices: ['draft', 'published'].map((k) => ({ key: k, label: k })) })] },
  ], KIND === 'rich_text' ? 8 : 6);
  auth = { authorization: `Bearer ${token}` };
  const sections = [];
  for (let i = 0; i < 30; i++) sections.push((await post('section', { name: `Desk ${i + 1}` })).id);
  const text = (html) => html.replace(/<(script|style|figure|iframe)[\s\S]*?<\/\1>/g, '').replace(/<\/(p|h\d|li|blockquote)>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
  const posts = readdirSync(dir).filter((x) => x.endsWith('.json')).sort().flatMap((x) => JSON.parse(readFileSync(`${dir}/${x}`, 'utf8'))).map((p) => ({ title: text(p.title.rendered).slice(0, 180), slug: p.slug, body: KIND === 'rich_text' ? marksOf(blocksOfHtml(p.content.rendered, 'https://globalvoices.org/', false)) : text(p.content.rendered) })).filter((b) => !/\[\s*\]\(|\[\*+\]\(|^\* /m.test(b.body));
  const start = Date.now();
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < Number(process.env.N ?? 60000)) {
      const i = next++;
      const p = posts[i % posts.length];
      await post('article', { headline: p.title, slug: `${p.slug}-${i}`, body: p.body, section: sections[i % 30], published: new Date(Date.UTC(2014, 0, 1) + ((i * 7919) % 4700) * 864e5).toISOString().slice(0, 10), status: i % 20 ? 'published' : 'draft' });
    }
  }));
  console.log('posts used', posts.length, 'avg body', Math.round(posts.reduce((n, p) => n + p.body.length, 0) / posts.length), 'load s', (Date.now() - start) / 1000);
}

if (mode === 'run') {
  token = readFileSync('token', 'utf8');
  auth = { authorization: `Bearer ${token}` };
  const section = (await api('/api/types/section/entries?limit=1')).body.entries[0].id;
  const some = (await api('/api/types/article/entries?limit=3')).body.entries[2];
  const time = async (label, path, at = 1) => {
    const runs = [];
    let n;
    for (let r = 0; r < 3; r++) {
      const s = performance.now();
      const all = await Promise.all(Array.from({ length: at }, () => api(path)));
      runs.push(performance.now() - s);
      if (all[0].status !== 200) return console.log(label, all[0].status, all[0].body.error.message);
      n = all[0].body.entries?.length ?? 1;
    }
    console.log(label.padEnd(44), `${Math.round(Math.min(...runs))} ms`, `${n} entries`);
  };
  const a = '/api/types/article/entries';
  await time('article page, by id', `${a}/${some.id}`);
  await time('article page, by web address', `${a}?data.slug=${some.data.slug}`);
  await time('article page, by web address, ten readers', `${a}?data.slug=${some.data.slug}`, 10);
  await time('article page, by web address, 50 readers', `${a}?data.slug=${some.data.slug}`, 50);
  await time('old address that is gone (404)', `${a}?data.slug=nothing-here`);
  await time('front page, newest 20 published', `${a}?data.status=published&sort=-data.published&limit=20`);
  await time('front page, ten readers', `${a}?data.status=published&sort=-data.published&limit=20`, 10);
  await time('section page', `${a}?data.section=${section}&sort=-data.published&limit=20`);
  await time('section page, ten readers', `${a}?data.section=${section}&sort=-data.published&limit=20`, 10);
  await time('one day', `${a}?data.published=2020-01-01`);

  // the sitemap, or a static build: everything
  let s = performance.now();
  let cursor, n = 0, bytes = 0, pages = 0;
  do {
    const res = await fetch(`${BASE}${a}?limit=200${cursor ? `&cursor=${cursor}` : ''}`, { headers: auth });
    const raw = await res.text();
    const body = JSON.parse(raw);
    bytes += raw.length; n += body.entries.length; cursor = body.next; pages++;
  } while (cursor);
  console.log('walk everything', ((performance.now() - s) / 1000).toFixed(1), 's', n, 'entries', pages, 'requests', Math.round(bytes / 1e6), 'MB');

  // what changed?
  for (const q of ['sort=-updatedAt', 'updatedAt.from=2026-12-23', 'sort=-data.updatedAt']) await time(`what changed: ?${q}`, `${a}?${q}&limit=5`);
  // two editors, one web address
  const twin = await api(a, { method: 'POST', body: JSON.stringify({ data: { headline: 'a second story', slug: some.data.slug, status: 'published' } }) });
  console.log('same web address twice:', twin.status);
  const got = (await api(`${a}?data.slug=${some.data.slug}`)).body.entries;
  console.log('that address now has', got.length, 'first is', got[0].data.headline);
  await api(`${a}/${twin.body.id}?version=1`, { method: 'DELETE' }).catch(() => {});
}
