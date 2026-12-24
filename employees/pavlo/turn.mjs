// Rehearsal of turning Body into formatted text (#212) on Harbour Press.
//   node turn.mjs before   (old version up: adds awkward articles, writes down every body)
//   node turn.mjs press    (new version up: opens the page, presses the button in Chrome, times who waits)
//   node turn.mjs after    (compares every article with what was written down)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, appendFileSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const step = process.argv[2];
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body: `name=turn${Date.now()}&access=read%2Bwrite&types=article` })).text();
const token = (/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made) ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made))[1];
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = async (path, method = 'GET', body) => { const r = await fetch(`${BASE}/api/types/article/entries${path}`, { method, headers, body: body && JSON.stringify(body) }); const j = await r.json(); if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 300)}`); return j; };
const all = async () => { const out = []; let cursor = ''; do { const p = await api(`?limit=200${cursor}`); out.push(...p.entries); cursor = p.next ? `&cursor=${p.next}` : ''; } while (cursor); return out; };

const awkward = [
  'The club won 2*3*4 and a *star* stayed. [sic] [link](https://example.com)',
  '# 1 in the county\n## not a heading\n- not a list\n> not a quote\n1986. A good year\n1) one',
  '<b>not bold</b> <a href="https://x.test">words</a> & co &amp; already <script>alert(1)</script>',
  '  two spaces first\n\ttab here\nends with spaces   \n\n\n\nfour lines down',
  'C:\\temp\\news\\ and a lone \\',
  '**서울(Seoul)**에서 | a | b |\n![x](y)\n---\n***\n```\ncode\n```',
  'windows\r\nlines\r\nhere',
  '-\n- \n*\n+ plus\n=\n___\n<!-- note -->',
  'mr. o’brien said “no” — 100% 🎣  double  spaces',
];
if (step === 'record') {
  const list = await all();
  writeFileSync('turn-rows.ndjson', '');
  for (let i = 0; i < list.length; i += 1000) appendFileSync('turn-rows.ndjson', list.slice(i, i + 1000).map((e) => JSON.stringify([e.id, e.data.body, e.updatedAt, e.version]) + '\n').join(''));
  console.log('recorded', list.length);
}
if (step === 'before') {
  const sample = (await api('?limit=1')).entries[0];
  const ids = [];
  for (const [i, body] of awkward.entries()) {
    const data = { ...sample.data, headline: undefined, body };
    for (const k of Object.keys(data)) if (data[k] === undefined || data[k] === null) delete data[k];
    const titleKey = Object.keys(sample.data).find((k) => /title|headline/.test(k) && k !== 'seo_title');
    data[titleKey] = `awkward ${i}`; data.seo_title = `awkward ${i}`;
    const e = await api('', 'POST', { data });
    await api(`/${e.id}`, 'PATCH', { version: e.version, data: { body: `${body}\nsecond save` } });
    ids.push(e.id);
  }
  const t = Date.now();
  const list = await all();
  console.log('read', list.length, 'in', (Date.now() - t) / 1000, 's');
  writeFileSync('turn-before.json', JSON.stringify({ ids }));
  writeFileSync('turn-rows.ndjson', '');
  for (let i = 0; i < list.length; i += 1000) appendFileSync('turn-rows.ndjson', list.slice(i, i + 1000).map((e) => JSON.stringify([e.id, e.data.body, e.updatedAt, e.version]) + '\n').join(''));
}
if (step === 'press') {
  const require = createRequire(new URL('./new/package.json', import.meta.url));
  const { chromium } = createRequire(new URL('./package.json', import.meta.url))('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.setDefaultTimeout(180000);
  const main = async () => (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
  await page.goto(`${BASE}/admin/login`); await page.fill('[name=password]', 'harbour-admin-pw'); await page.press('[name=password]', 'Enter'); await page.waitForLoadState();
  await page.goto(`${BASE}/admin/types/article`);
  let t = Date.now();
  const opener = page.locator('a[href$="/fields/body/format"]');
  if (!(await opener.isVisible())) { const sum = page.locator('details', { has: opener }).locator('summary').first(); console.log('the link is folded away under:', await sum.innerText()); await sum.click(); }
  t = Date.now();
  await Promise.all([page.waitForNavigation(), opener.click()]);
  console.log(`-- the asking page: ${Date.now() - t} ms\n${await main()}`);
  await page.screenshot({ path: 'turn-ask.png', fullPage: true });
  let worst = 0, stop = false;
  const probe = (async () => { while (!stop) { const s = Date.now(); await (await fetch(`${BASE}/admin/types/section`, { headers: { cookie } })).text(); worst = Math.max(worst, Date.now() - s); await new Promise((r) => setTimeout(r, 100)); } })();
  t = Date.now();
  await Promise.all([page.waitForNavigation(), page.getByRole('button', { name: /^Turn .* into formatted text$/ }).click()]);
  stop = true; await probe;
  console.log(`-- the press: ${Date.now() - t} ms, others waited up to ${worst} ms\n${(await main()).slice(0, 500)}`);
  await browser.close();
}
if (step === 'after') {
  const { ids } = JSON.parse(readFileSync('turn-before.json', 'utf8'));
  const rows = [];
  for await (const line of createInterface({ input: createReadStream('turn-rows.ndjson') })) rows.push(JSON.parse(line));
  const list = await all();
  const now = new Map(list.map((e) => [e.id, e]));
  const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const shown = (h) => decode((h ?? '').replace(/<br>/g, '\n').replace(/<\/(p|h2|h3|li|blockquote)>/g, '\n\n').replace(/<[^>]+>/g, ''));
  const squash = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
  let gone = 0, words = 0, dates = 0, versions = 0, marked = 0, tags = new Set();
  const order = list.map((e) => e.id).join() === rows.map((r) => r[0]).join();
  for (const [id, body, updatedAt, version] of rows) {
    const e = now.get(id);
    if (!e) { gone++; continue; }
    if (squash(shown(e.html?.body)) !== squash(body)) { if (words++ < 5) console.log('differs', JSON.stringify(body?.slice(0, 200)), JSON.stringify(e.html?.body?.slice(0, 200))); }
    if (e.updatedAt !== updatedAt) dates++;
    if (e.version !== version) versions++;
    if (e.data.body !== body) marked++;
    for (const m of (e.html?.body ?? '').matchAll(/<\/?([a-z0-9]+)/g)) tags.add(m[1]);
  }
  console.log({ entries: list.length, before: rows.length, gone, wordsDiffer: words, datesMoved: dates, versionsMoved: versions, bodyNowSpelledDifferently: marked, sameOrder: order, tagsInHtml: [...tags] });
  for (const i of [0, 3, 5]) console.log(i, JSON.stringify(now.get(ids[i]).data.body), JSON.stringify(now.get(ids[i]).html.body));
}
