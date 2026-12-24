// A woman named in Harbour Press's stories asks to be taken out. `node erasure.mjs setup` makes the history a paper has
// (run once), then `find`. Needs tok.mjs, publishing on for Article.
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
import { makeToken } from './tok.mjs';
const BASE = 'http://127.0.0.1:3000';
const NAME = 'Nell Ashworth';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext()).newPage();
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
const press = (name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).first().click()]);
const step = process.argv[2];

if (step === 'setup') {
  const h = { authorization: `Bearer ${await makeToken('erasure', ['article', 'event', 'person'])}`, 'content-type': 'application/json' };
  const api = async (method, path, data) => { const r = await fetch(`${BASE}/api/types/${path}`, { method, headers: h, body: data && JSON.stringify(data) }); if (r.status === 204) return; const j = await r.json(); if (!r.ok) throw new Error(`${path} ${JSON.stringify(j)}`); return j; };
  const patch = async (type, id, change) => { const e = await api('GET', `${type}/entries/${id}`); return api('PATCH', `${type}/entries/${id}`, { version: e.version, data: change(e.data) }); };
  const list = (await api('GET', 'article/entries?limit=40')).entries.slice(10);
  const line = `\n\n${NAME}, 34, of Netmouth, told the hearing she had not been there.`;
  const made = {};
  made.person = (await api('POST', 'person/entries', { data: { name: NAME, bio: 'Witness at the quay inquiry.', email: 'nell.ashworth@example.net' } })).id;
  for (let i = 0; i < 4; i++) await patch('article', list[i].id, (d) => ({ body: d.body + line }));
  made.body = list.slice(0, 4).map((e) => e.id);
  await patch('article', list[4].id, () => ({ headline: `${NAME} cleared over quay fire` })); made.headline = list[4].id;
  await patch('article', list[5].id, () => ({ standfirst: `${NAME} was released without charge.` })); made.standfirst = list[5].id;
  const event = (await api('GET', 'event/entries?limit=1')).entries[0];
  await patch('event', event.id, (d) => ({ details: `Speakers include ${NAME}. ${d.details}` })); made.event = event.id;
  // named once, taken out again by an ordinary correction
  const was = list[6].data.standfirst;
  await patch('article', list[6].id, () => ({ standfirst: `${NAME} was arrested on the quay on Monday.` }));
  await patch('article', list[6].id, () => ({ standfirst: was })); made.corrected = list[6].id;
  // named in a story that was later deleted
  made.deleted = (await api('POST', 'article/entries', { data: { headline: 'Quay fire: woman questioned', body: `${NAME} was questioned by police.`, status: 'published', published: '2025-03-02' } })).id;
  const gone = await api('GET', `article/entries/${made.deleted}`);
  await api('DELETE', `article/entries/${made.deleted}?version=${gone.version}`);
  // a follow-up waiting to go out, and a draft
  await p.goto(`${BASE}/admin/types/article/entries/${list[7].id}`); await p.fill('[name=f_standfirst]', `What happened to ${NAME} next.`); await press("Save, don't publish"); made.waiting = list[7].id;
  await p.goto(`${BASE}/admin/types/article/entries/new`); await p.fill('[name=f_headline]', `${NAME}: a year on`); await press("Save, don't publish"); made.draft = p.url();
  writeFileSync('erasure.json', JSON.stringify(made));
  console.log(made);
} else if (step === 'find') {
  for (const q of [NAME, 'Ashworth', 'nell.ashworth@example.net']) {
    const s = Date.now();
    await p.goto(`${BASE}/admin/search?q=${encodeURIComponent(q)}`);
    console.log(`== ${q} ${Date.now() - s} ms`);
    console.log((await p.locator('main').innerText()).slice(0, 2500));
  }
} else if (step === 'remove') {
  const made = JSON.parse(readFileSync('erasure.json'));
  const h = { authorization: `Bearer ${await makeToken('erasure2', ['article', 'event', 'person'])}`, 'content-type': 'application/json' };
  const api = async (method, path, data) => { const r = await fetch(`${BASE}/api/types/${path}`, { method, headers: h, body: data && JSON.stringify(data) }); const j = await r.json(); if (!r.ok) throw new Error(`${path} ${JSON.stringify(j)}`); return j; };
  const clean = (v) => typeof v === 'string' ? v.replaceAll(NAME, 'A witness') : v;
  const forget = async (type, id) => { await p.goto(`${BASE}/admin/types/${type}/entries/${id}/saves/remove`); await press('Delete earlier saves'); };
  const published = [...made.body, made.headline, made.standfirst];
  for (const [type, id] of [...published.map((id) => ['article', id]), ['event', made.event]]) {
    const e = await api('GET', `${type}/entries/${id}`);
    await api('PATCH', `${type}/entries/${id}`, { version: e.version, data: Object.fromEntries(Object.entries(e.data).filter(([, v]) => typeof v === 'string' && v.includes(NAME)).map(([k, v]) => [k, clean(v)])) });
    await forget(type, id);
  }
  await p.goto(`${BASE}/admin/types/article/entries/${made.waiting}`); await p.fill('[name=f_standfirst]', 'What happened next.'); await press('Publish'); await forget('article', made.waiting);
  // the draft and her own entry: delete, then delete for good
  for (const [type, url] of [['article', made.draft], ['person', `${BASE}/admin/types/person/entries/${made.person}`]]) {
    await p.goto(url);
    await p.getByRole('link', { name: /^Delete/ }).last().click(); await p.waitForLoadState();
    await press('Delete entry');
    await p.goto(`${BASE}/admin/types/${type}/entries/deleted`);
    await Promise.all([p.waitForNavigation(), p.getByRole('link', { name: new RegExp(NAME) }).first().click()]);
    await Promise.all([p.waitForNavigation(), p.getByRole('link', { name: 'Delete for good' }).click()]);
    await press('Delete for good');
  }
  await p.goto(`${BASE}/admin/types/article/entries/deleted`);
  console.log('Deleted articles page:', (await p.locator('main').innerText()).slice(0, 700));
  console.log('links on it:', await p.locator('main li a').count());
}
await browser.close();
