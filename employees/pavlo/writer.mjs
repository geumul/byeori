// A writer asks for their profile to come down. Their articles stay up. (#295, what points at it)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { makeToken } from './tok.mjs';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const BASE = 'http://127.0.0.1:3000';
const s = JSON.parse(readFileSync('lawyer.json'));
const token = await makeToken('nightly sync', ['article', 'person'], 'read+write');
const h = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = async (path, method = 'GET', body) => { const r = await fetch(`${BASE}/api/types/${path}`, { method, headers: h, body: body && JSON.stringify(body) }); return { status: r.status, json: await r.json().catch(() => null) }; };
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const go = async (l) => { const a = Date.now(); await Promise.all([p.waitForNavigation({ timeout: 90000 }), l.first().click()]); return Date.now() - a; };
const press = (name) => go(p.getByRole('button', { name, exact: true }));
const text = async () => (await p.locator('main').innerText()).replace(/\n+/g, ' / ');
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
await p.goto(`${BASE}/admin/types/person`);
const box = p.getByLabel('Let people save without publishing');
if (!(await box.isChecked())) { await box.check(); console.log(`publishing on for Person: ${await go(p.locator('form[action="/admin/types/person"] button.main'))} ms`); }
const theirs = (await api(`article/entries?data.writer=${s.writer}&limit=50`)).json.entries;
console.log('their articles:', theirs.length);
await p.goto(`${BASE}/admin/types/person/entries/${s.writer}`);
console.log(`asking page ${await go(p.getByRole('link', { name: 'Unpublish', exact: true }).or(p.getByRole('button', { name: 'Unpublish', exact: true })))} ms:`, (await text()).slice(0, 700));
await p.screenshot({ path: 'shots/6-ask-writer.png', fullPage: true });
console.log(`unpublished ${await press('Unpublish')} ms`);
const one = (await api(`article/entries/${theirs[1].id}`)).json;
console.log('site reads writer as', one.data.writer, '| filter by them finds', (await api(`article/entries?data.writer=${s.writer}`)).json.entries?.length);
// the nightly sync: reads an article, sends all of it back with one word changed
const sent = await api(`article/entries/${one.id}`, 'PATCH', { version: one.version, data: { ...one.data, standfirst: 'synced. ' + one.data.standfirst } });
console.log('sync sends it all back:', sent.status, sent.json.error?.message ?? '');
// an editor edits one of their articles and publishes
await p.goto(`${BASE}/admin/types/article/entries/${theirs[2].id}`);
console.log('  under the box:', (await text()).split(' / ').filter((l) => /unpublish/i.test(l)));
await p.locator('[name=f_standfirst]').fill('Edited while the writer is off the site.');
console.log(`edit and publish: ${await press('Publish')} ms`, (await text()).slice(0, 160));
// and they come back
await p.goto(`${BASE}/admin/types/person/entries/${s.writer}`);
await press('Publish'); await press('Publish');
const after = await Promise.all([1, 2].map(async (i) => (await api(`article/entries/${theirs[i].id}`)).json.data.writer === s.writer));
console.log('back, both articles name them again:', after);
// the same asking page for a desk 2,000 stories hang off
await p.goto(`${BASE}/admin/types/section`);
const sbox = p.getByLabel('Let people save without publishing');
if (!(await sbox.isChecked())) { await sbox.check(); await go(p.locator('form[action="/admin/types/section"] button.main')); }
await p.goto(`${BASE}/admin/types/section/entries`);
await go(p.locator('main li a'));
console.log(`desk asking page ${await go(p.getByRole('link', { name: 'Unpublish', exact: true }).or(p.getByRole('button', { name: 'Unpublish', exact: true })))} ms:`, (await text()).slice(-200));
console.log(`desk unpublished ${await press('Unpublish')} ms`);
await press('Publish'); console.log(`desk published again ${await press('Publish')} ms`);
await b.close();
