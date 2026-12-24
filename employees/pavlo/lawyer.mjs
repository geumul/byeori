// Harbour Press, 16:10, a lawyer rings (#295): a story with a picture and a reporter's half-done changes on it comes off
// the site, is fixed by an editor with their own login, goes back, gets deleted and brought back.
//   SHOTS=<dir> node lawyer.mjs setup     publishing on for Article (enable.mjs). Makes the story, the editor, the changes
//   SHOTS=<dir> node lawyer.mjs walk      after moving to the version with Unpublish
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { makeToken } from './tok.mjs';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const sharp = (await import('sharp')).default;
const BASE = 'http://127.0.0.1:3000';
const step = process.argv[2];
const SHOTS = process.env.SHOTS ?? 'shots';
const PW = 'correct horse dana';

const browser = await chromium.launch({ channel: 'chrome' });
const fresh = async () => (await browser.newContext()).newPage();
const go = async (locator) => { const p = locator.page(); const s = Date.now(); await Promise.all([p.waitForNavigation(), locator.first().click()]); return Date.now() - s; };
const button = (p, name) => go(p.getByRole('button', { name, exact: true }));
const text = async (p) => (await p.locator('main').innerText()).replace(/\n+/g, ' / ');
const pick = async (p, label, re) => console.log(`  ${label}:`, (await text(p)).split(' / ').filter((l) => re.test(l)).slice(0, 8).join(' / ').slice(0, 700));

let token;
const api = async (path, { method = 'GET', body, t = token } = {}) => {
  const res = await fetch(`${BASE}/api/types/article/entries${path}`, { method, headers: { authorization: `Bearer ${t}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
  return { status: res.status, json: await res.json().catch(() => null) };
};

if (step === 'setup') {
  token = await makeToken('site build', ['article', 'person'], 'read+write');
  const owner = await fresh();
  await owner.goto(`${BASE}/admin/login`); await owner.fill('input[type=password]', 'harbour-admin-pw'); await go(owner.locator('button.main'));
  await owner.goto(`${BASE}/admin/people`);
  await owner.getByLabel('Name').fill('Dana');
  await go(owner.locator('form button.main'));
  const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.content())[0];
  const dana = await fresh();
  await dana.goto(BASE + link);
  const boxes = dana.locator('input[type=password]');
  await boxes.nth(0).fill(PW); await boxes.nth(1).fill(PW);
  await go(dana.locator('form button.main'));
  const writer = (await (await fetch(`${BASE}/api/types/person/entries?data.name=Priya%20Raman`, { headers: { authorization: `Bearer ${token}` } })).json()).entries[0]?.id;
  const made = await api('', { method: 'POST', body: { data: { headline: 'Councillor took ferry money, says source', standfirst: 'A source says cash changed hands on the quay.', body: 'The claim a lawyer wants gone, made about Councillor Hume.\n\nThe council did not reply.', writer, published: '2026-12-24', status: 'published' } } });
  if (!made.json.id) throw new Error(JSON.stringify(made));
  const id = made.json.id;
  const jpeg = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#357' } }).jpeg().toBuffer();
  await owner.goto(`${BASE}/admin/types/article/entries/${id}`);
  await owner.locator('input[type=file][name=file_photo]').setInputFiles({ name: 'hume-on-quay.jpg', mimeType: 'image/jpeg', buffer: jpeg });
  await button(owner, 'Publish');
  let e = (await api(`/${id}`)).json;
  const pic = e.data.photo.url.split('/').pop();
  const patched = await api(`/${id}`, { method: 'PATCH', body: { version: e.version, data: { body: `${e.data.body}\n\n![Councillor Hume on the quay](picture:${pic}) Hume, pictured in May.` } } });
  e = patched.json;
  await dana.goto(`${BASE}/admin/types/article/entries/${id}`);
  await dana.locator('[name=f_standfirst]').fill('HALF DONE: second source to confirm, do not run');
  await button(dana, "Save, don't publish");
  const inBody = /picture:([A-Za-z0-9_-]+)/.exec(e.data.body)[1];
  writeFileSync('lawyer.json', JSON.stringify({ id, writer, token, pics: [`/pictures/${pic}`, `/pictures/${inBody}`] }));
  console.log('setup done', id);
} else {
  const s = JSON.parse(readFileSync('lawyer.json'));
  token = s.token;
  const readOnly = await makeToken('website', ['article'], 'read');
  const word = 'ferry';
  const site = async (label) => {
    const one = await api(`/${s.id}`, { t: readOnly });
    const rw = await api(`/${s.id}`);
    const listed = (await api(`?data.writer=${s.writer}&limit=200`, { t: readOnly })).json.entries.some((e) => e.id === s.id);
    const pics = await Promise.all(s.pics.map(async (u) => (await fetch(BASE + u)).status));
    console.log(`[site] ${label}: by id ${one.status} (write token ${rw.status} ${rw.json?.error?.code ?? ''}), in writer's list ${listed}, pictures ${pics}${one.status === 200 ? `, headline "${one.json.data.headline}", standfirst "${one.json.data.standfirst}"` : ''}`);
  };
  const first = await fetch(BASE + s.pics[0]);
  console.log('picture headers:', first.headers.get('cache-control'), '| etag', first.headers.get('etag'));
  await site('before');

  const dana = await fresh();
  await dana.setViewportSize({ width: 1280, height: 800 });
  const t0 = Date.now();
  await dana.goto(`${BASE}/admin/login`);
  await dana.getByLabel('Name').fill('Dana').catch(() => {});
  await dana.fill('input[type=password]', PW); await go(dana.locator('button.main'));
  await go(dana.getByRole('link', { name: /^Article/ }));
  await dana.locator('input[name=q]').first().fill('Councillor took ferry');
  const found = await (async () => { const a = Date.now(); await dana.locator('input[name=q]').first().press('Enter'); await dana.waitForLoadState('load'); await dana.getByRole('link', { name: /Councillor took ferry/ }).first().waitFor(); return Date.now() - a; })();
  console.log(`found by searching: ${found} ms`);
  await go(dana.getByRole('link', { name: /Councillor took ferry/ }));
  await dana.screenshot({ path: `${SHOTS}/1-entry.png` });
  await pick(dana, 'entry', /publish|apps/i);
  const ask = await go(dana.getByRole('link', { name: 'Unpublish', exact: true }).or(dana.getByRole('button', { name: 'Unpublish', exact: true })));
  console.log(`asking page ${ask} ms:`, (await text(dana)).slice(0, 500));
  const done = await button(dana, 'Unpublish');
  console.log(`unpublished ${done} ms. ${((Date.now() - t0) / 1000).toFixed(1)} s from log in (a script's hands)`);
  await dana.screenshot({ path: `${SHOTS}/2-off.png` });
  await pick(dana, 'after', /publish|apps|saved/i);
  await site('unpublished');
  await dana.goto(`${BASE}/admin/types/article/entries`);
  await pick(dana, 'list', /Councillor|Unpublished/);
  await dana.goto(`${BASE}/admin`);
  await pick(dana, 'front page', /Councillor|Unpublished|Writing/);

  // the fix: headline and the claim's words; then Publish, look, leave it
  await dana.goto(`${BASE}/admin/types/article/entries/${s.id}`);
  await dana.locator('[name=f_headline]').fill('Ferry contract questioned');
  const line = dana.locator('[contenteditable] p', { hasText: 'The claim a lawyer' }).first();
  await line.click(); await dana.keyboard.press('End'); await dana.keyboard.press('Shift+Home'); await dana.keyboard.type('Questions have been asked about the ferry contract.');
  await button(dana, 'Publish');
  console.log('pressing Publish:', (await text(dana)).slice(0, 500));
  await dana.screenshot({ path: `${SHOTS}/3-again.png` });
  await button(dana, 'Leave it unpublished').catch(async () => go(dana.getByRole('link', { name: 'Leave it unpublished' })));
  await site('left it');
  await pick(dana, 'back on the entry', /publish|apps|saved|HALF/i);
  await button(dana, 'Publish');
  const back = await button(dana, 'Publish');
  console.log(`published again ${back} ms`);
  await site('published again');

  // the photo is the next complaint: it has to go for good
  await dana.goto(`${BASE}/admin/types/article/entries/${s.id}`);
  await go(dana.getByRole('link', { name: 'Unpublish', exact: true }).or(dana.getByRole('button', { name: 'Unpublish', exact: true })));
  await button(dana, 'Unpublish');
  await go(dana.getByRole('link', { name: 'Delete this entry' }));
  await button(dana, 'Delete entry');
  await site('deleted');
  await dana.goto(`${BASE}/admin/types/article/entries/deleted`);
  await go(dana.getByRole('link', { name: /Ferry contract questioned/ }));
  console.log('deleted page:', (await text(dana)).slice(0, 300));
  await button(dana, 'Bring back');
  await pick(dana, 'brought back', /publish|apps|brought/i);
  await site('brought back');
  await dana.screenshot({ path: `${SHOTS}/4-back.png` });
  // next morning: what's still off the site?
  await dana.goto(`${BASE}/admin/types/article/entries`);
  console.log('  controls on the list:', (await dana.locator('main select, main input, main a.button, main button').evaluateAll((els) => els.map((e) => e.name || e.textContent.trim()).filter(Boolean))).slice(0, 30).join(', '));
  // the website keeps its own copy: how does it find out?
  let cursor = '', pages = 0, n = 0, bytes = 0;
  const a = Date.now();
  do {
    const res = await fetch(`${BASE}/api/types/article/entries?limit=200&fields=headline${cursor}`, { headers: { authorization: `Bearer ${readOnly}` } });
    const body = await res.text(); bytes += body.length; const j = JSON.parse(body);
    pages++; n += j.entries.length; cursor = j.next ? `&cursor=${j.next}` : '';
  } while (cursor);
  console.log(`a copying site's only way to notice: list everything. ${n} entries, ${pages} requests, ${(bytes / 1e6).toFixed(1)} MB, ${((Date.now() - a) / 1000).toFixed(1)} s`);
}
await browser.close();
