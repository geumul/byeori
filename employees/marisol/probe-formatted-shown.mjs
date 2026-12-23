// node probe-formatted-shown.mjs <checkout> <shots dir>: every admin page that shows formatted text (#208), in Chrome at phone width, with a long
// article. Prints where the first button after the text is, the headings, axe, page sizes, and what differs when only a link's address does.
import { mkdtempSync, readFileSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module';
const co = resolve(process.argv[2]), shots = resolve(process.argv[3]); const m = (f) => import(`${co}/src/${f}`);
const { chromium } = createRequire(co + '/package.json')('playwright-core');
const { buildApp } = await m('app.ts'); const { openStore } = await m('store.ts');
const store = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'fs-')), 'a.db'));
const f = (key, label, kind, x = {}) => ({ key, label, kind, required: false, hidden: false, ...x });
store.createType({ key: 'art', label: 'Article', fields: [f('title', 'Title', 'text'), f('body', 'Body', 'rich_text')] });
const app = buildApp({ store, password: 'pw', wrongGuessDelayMs: 0 }); const base = await app.listen({ port: 0, host: '127.0.0.1' });
const para = 'The harbour board met on **Tuesday** and [voted](https://a.example/vote) to close the pier until *spring*, after two winters of storms.';
const long = (link = 'https://a.example/x') => ['## The pier', ...Array(30).fill(para), '### What happens now', `- one [here](${link})\n- two`, '> We had no choice.', ...Array(30).fill(para)].join('\n\n');
const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ viewport: { width: 375, height: 800 }, baseURL: base }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button'); await p.waitForLoadState();
const axe = createRequire(co + '/package.json').resolve('axe-core/axe.min.js');
const look = async (name) => { await p.screenshot({ path: `${shots}/${name}.png` });
  const r = await p.evaluate(() => ({ h: document.documentElement.scrollHeight, wide: document.documentElement.scrollWidth, bytes: document.documentElement.outerHTML.length, boxes: document.querySelectorAll('.formatted').length, heads: [...document.querySelectorAll('h1,h2,h3,h4')].map((e) => e.tagName + ' ' + e.textContent).slice(0, 9), buttons: [...document.querySelectorAll('main button, form button')].map((e) => e.textContent.trim() + '@' + Math.round(e.getBoundingClientRect().top + scrollY)), formattedTops: [...document.querySelectorAll('h3')].map((e) => Math.round(e.getBoundingClientRect().top + scrollY)) }));
  await p.evaluate(readFileSync(axe, 'utf8')).catch(() => {}); const v = await p.evaluate(() => window.axe ? window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }).then((r) => r.violations.map((x) => x.id)) : 'no axe').catch((e) => e.message.slice(0, 60));
  console.log(name, JSON.stringify(r), 'axe', JSON.stringify(v)); };
const E = '/admin/types/art/entries'; const e = store.createEntry('art', { title: 'Pier', body: long() }); const u = `${E}/${e.id}`;
await p.goto(u); await look('form');
store.updateEntry('art', e.id, 1, { title: 'Pier', body: long('https://a.example/other') }); // only an address
await p.fill('[name=f_title]', 'Pier 2'); await p.getByRole('button', { name: 'Save entry', exact: true }).click(); await p.waitForLoadState(); await look('saved');
for (const d of await p.$$('details summary')) await d.click(); await look('saved-open');
await p.goto(`${u}/saves`); await look('saves'); await p.goto(`${u}/saves/1`); await look('save-1-only-an-address');
console.log('Then and Now read the same:', await p.evaluate(() => { const d = [...document.querySelectorAll('dl.sheet dd')].map((x) => x.innerText); return d.map((x) => x.length) + ' ' + (d[0] === d[1]); }));
await p.goto(`${u}/delete`); await look('delete');
await p.goto(u); const v = store.getEntry('art', e.id); store.updateEntry('art', e.id, v.version, { ...v.data, body: long() + '\n\nThey added this.' });
await p.fill('[name=f_body]', long() + '\n\nI added this.'); await p.getByRole('button', { name: 'Save entry', exact: true }).click(); await p.waitForLoadState(); await look('clash');
for (const s of await p.$$('main details summary, form details summary')) await s.click().catch(() => {}); await p.evaluate(() => document.querySelector('.formatted')?.scrollIntoView()); await p.screenshot({ path: `${shots}/clash-theirs.png` });
console.log((await p.evaluate(() => document.querySelector('.formatted')?.outerHTML.slice(0, 400))));
// the check before a paste, 200 long articles at once, and how long everybody waits
store.createType({ key: 'p', label: 'P', fields: [f('title', 'Title', 'text'), f('body', 'Body', 'rich_text')] }); await p.goto('/admin/types/p/entries/paste').catch(() => {}); console.log('paste page', p.url(), await p.title());
const cookie = (await ctx.cookies()).map((c) => c.name + '=' + c.value).join('; '); const cell = (x) => '"' + x.replaceAll('"', '""') + '"'; const rows = 'Title\tBody\n' + Array.from({ length: 200 }, (_, i) => `t${i}\t${cell(long())}`).join('\n');
const s0 = performance.now(); const res = await app.inject({ method: 'POST', url: '/admin/types/p/entries/paste', headers: { cookie, origin: base, host: new URL(base).host, 'content-type': 'application/x-www-form-urlencoded' }, payload: new URLSearchParams({ rows, text: rows, pasted: rows }).toString() }); console.log('paste check', res.statusCode, Math.round(performance.now() - s0), 'ms', res.body.length, 'bytes');
const saved = store.getEntry('art', e.id); store.deleteEntry('art', e.id, saved.version); await p.goto(`/admin/types/art/deleted`); await look('deleted-list'); const h = await p.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')).filter((x) => /deleted\/./.test(x))); if (h[0]) { await p.goto(h[0]); await look('deleted-one'); }
await b.close(); await app.close(); store.close();
