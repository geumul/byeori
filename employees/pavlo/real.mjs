// Moving real newsroom articles (public WordPress API, kept as data only) into Formatted text, the way a
// migration script would be written from the README alone.  Needs: npm install parse5
//   node real.mjs <dir of *.json>      sallimmang running; BASE, PASSWORD from the environment
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parseFragment } from 'parse5';

const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const dir = process.argv[2];

export const dropped = {};
const drop = (what) => (dropped[what] = (dropped[what] ?? 0) + 1);
const SKIP = new Set(['figure', 'img', 'table', 'iframe', 'script', 'style', 'video', 'audio', 'form', 'svg', 'noscript']);
const BLOCK = new Set(['p', 'div', 'section', 'article', 'aside', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'hr', 'header', 'footer', 'center', 'dl', 'dt', 'dd', 'figcaption']);
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;

function address(href, site) {
  if (!href) return undefined;
  try {
    const url = new URL(href, site);
    if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) return undefined;
    return url.href.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\\/g, '%5C');
  } catch {
    return undefined;
  }
}

// html -> blocks of spans
export function blocksOfHtml(source, site, count = true) {
  const blocks = [];
  let spans = [];
  let kind = 'p';
  const flush = () => {
    if (spans.some((s) => s.text.trim() !== '')) blocks.push({ kind, spans });
    spans = [];
  };
  const walk = (node, style, ctx) => {
    if (node.nodeName === '#text') {
      spans.push({ text: node.value.replace(/[\t\n\f\r ]+/g, ' '), ...style });
      return;
    }
    if (node.nodeName === '#comment') return;
    const tag = node.tagName;
    if (tag && SKIP.has(tag)) return void (count && drop(tag));
    if (tag === 'br') return void spans.push({ text: '\n', ...style });
    let next = style;
    if (tag === 'strong' || tag === 'b') next = { ...style, b: true };
    if (tag === 'em' || tag === 'i') next = { ...style, i: true };
    if (tag === 'a') {
      const link = address(attr(node, 'href'), site);
      if (link) next = { ...style, link };
      else if (attr(node, 'href') && count) drop('link with another scheme');
    }
    if (tag && BLOCK.has(tag)) {
      flush();
      const was = kind;
      if (tag === 'h1' || tag === 'h2') kind = 'h2';
      else if (/^h[3-6]$/.test(tag)) kind = 'h3';
      else if (tag === 'li') {
        if (ctx.quote) kind = 'quote';
        else kind = ctx.list === 'ol' ? 'ol' : 'ul';
        if (ctx.depth > 1 && count) drop('nested list item made flat');
      } else if (tag === 'blockquote') kind = 'quote';
      else if (kind !== 'quote' && kind !== 'ul' && kind !== 'ol') kind = 'p';
      const inner = tag === 'ul' || tag === 'ol' ? { ...ctx, list: tag, depth: (ctx.depth ?? 0) + 1 } : tag === 'blockquote' ? { ...ctx, quote: true } : ctx;
      for (const child of node.childNodes ?? []) walk(child, next, inner);
      flush();
      kind = was;
      return;
    }
    for (const child of node.childNodes ?? []) walk(child, next, ctx);
  };
  walk(parseFragment(source), {}, {});
  flush();
  return blocks;
}

// blocks -> the marks, by the README's rules
function inline(spans) {
  let out = '';
  let now = {};
  for (const span of [...spans.filter((s) => s.text !== ''), { text: '' }]) {
    if (now.link !== span.link && now.link) out += `](${now.link})`;
    out += '*'.repeat((!now.b === !span.b ? 0 : 2) + (!now.i === !span.i ? 0 : 1));
    if (now.link !== span.link && span.link) out += '[';
    out += span.text.replace(/[\\*[\]]/g, '\\$&');
    now = span;
  }
  return out.split('\n').map((l) => l.trim());
}
const atStart = (line) => line.replace(/^(?=[#>|]|-(?:[ \t]|$)|!\[)/, '\\').replace(/^(\d+)(?=\.(?:[ \t]|$))/, '$1\\');

export function marksOf(blocks) {
  let out = '';
  let last;
  let n = 0;
  for (const { kind, spans } of blocks) {
    const lines = inline(spans).filter((l) => l !== '').map(atStart);
    if (lines.length === 0) continue;
    const list = kind === 'ul' || kind === 'ol';
    n = list && kind === last ? n + 1 : 1;
    let text;
    if (kind === 'h2') text = `## ${lines.join(' ')}`;
    else if (kind === 'h3') text = `### ${lines.join(' ')}`;
    else if (kind === 'quote') text = lines.map((l) => `> ${l}`).join('\n');
    else if (list) text = `${kind === 'ol' ? `${n}.` : '-'} ${lines.join('\n  ')}`;
    else text = lines.join('\n');
    const join = !last ? '' : list && kind === last ? '\n' : kind === 'quote' && last === 'quote' ? '\n>\n' : '\n\n';
    out += join + text;
    last = kind;
  }
  return out;
}

// Only the words and the links, to compare what went in with what comes out.
export const wordsOf = (blocks) => blocks.map((b) => b.spans.map((s) => s.text).join('')).join(' ').replace(/\s+/g, ' ').trim();
export const linksOf = (blocks) => [...new Set(blocks.flatMap((b) => b.spans.filter((s) => s.link && s.text.trim()).map((s) => s.link)))].sort();

export function posts(from = dir) {
  return readdirSync(from)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => {
      const site = f.startsWith('gv') ? 'https://globalvoices.org/' : f.startsWith('news') ? 'https://news.mongabay.com/' : 'https://calmatters.org/';
      return JSON.parse(readFileSync(`${from}/${f}`, 'utf8')).map((p) => ({ site, id: p.id, title: p.title.rendered, html: p.content.rendered }));
    });
}

// ---- the server ----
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

export async function setUp(types, version = 8) {
  await admin('/admin/login', { password: PASSWORD });
  const loaded = await admin('/admin/load-types/yes', { file: JSON.stringify({ sallimmang: version, types }), seen: JSON.stringify(Object.fromEntries(types.map((x) => [x.key, 0]))) });
  if (loaded.status !== 303) throw new Error(`types not loaded: ${loaded.status} ${loaded.text.slice(0, 2000)}`);
  const form = new URLSearchParams({ name: 'importer', access: 'read+write' });
  types.forEach((x) => form.append('types', x.key));
  const made = await admin('/admin/tokens', form);
  const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(made.text)?.[1] ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made.text)?.[1];
  if (!token) throw new Error(`no token: ${made.status}`);
  writeFileSync('token', token);
  return token;
}

const decode = (s) => parseFragment(s).childNodes.map((n) => n.value ?? '').join('').trim();

if (process.argv[1].endsWith('real.mjs')) {
  const text = (key, label, kind) => ({ key, label, kind, required: false });
  const token = await setUp([{ key: 'story', label: 'Story', fields: [{ ...text('headline', 'Headline', 'text'), required: true }, text('body', 'Body', 'rich_text')] }]);
  const all = posts();
  const refused = {};
  const lostWords = [];
  const lostLinks = [];
  let ok = 0, respelled = 0, chars = 0, htmlChars = 0;
  const lengths = [];
  const start = Date.now();
  for (const post of all) {
    const blocks = blocksOfHtml(post.html, post.site);
    const body = marksOf(blocks);
    lengths.push(wordsOf(blocks).length);
    chars += body.length;
    htmlChars += post.html.length;
    const res = await fetch(`${BASE}/api/types/story/entries`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ data: { headline: decode(post.title).slice(0, 200) || 'untitled', body } }) });
    const got = await res.json();
    if (!res.ok) {
      const why = got.error.fields?.map((f) => f.message).join(' | ') ?? got.error.message;
      (refused[why.replace(/line \d+/i, 'line N')] ??= []).push({ site: post.site, id: post.id, why });
      continue;
    }
    ok++;
    if (got.data.body !== body) respelled++;
    const back = blocksOfHtml(got.html.body ?? '', post.site, false);
    if (wordsOf(back) !== wordsOf(blocks)) lostWords.push({ id: post.id, site: post.site, in: wordsOf(blocks), out: wordsOf(back) });
    const [a, b] = [linksOf(blocks), linksOf(back)];
    if (JSON.stringify(a) !== JSON.stringify(b)) lostLinks.push({ id: post.id, missing: a.filter((x) => !b.includes(x)), extra: b.filter((x) => !a.includes(x)) });
  }
  lengths.sort((a, b) => a - b);
  console.log({ posts: all.length, ok, seconds: (Date.now() - start) / 1000, respelled, avgMarks: Math.round(chars / all.length), avgHtml: Math.round(htmlChars / all.length), medianWordsChars: lengths[lengths.length >> 1], p90: lengths[Math.floor(lengths.length * 0.9)], dropped });
  console.log('refused', Object.entries(refused).map(([why, l]) => [l.length, why, l.slice(0, 3).map((x) => `${x.site}?p=${x.id}`)]));
  console.log('words differ', lostWords.length, 'links differ', lostLinks.length);
  writeFileSync('diffs.json', JSON.stringify({ refused, lostWords, lostLinks }, null, 1));
}
