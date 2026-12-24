// A script puts a picture in the middle of a story (one that's already on another), then an editor fixes a word
// in the admin and publishes. Is the picture still there, and what does the site get?   node midpic.mjs  (:3000)
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const sharp = createRequire(new URL('./package.json', import.meta.url))('sharp');
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const press = (name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).first().click()]);
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
// a story with a photo, to borrow from
await p.goto(`${BASE}/admin/types/article/entries/new`);
await p.fill('[name=f_headline]', 'Quay wall repairs begin');
await p.setInputFiles('input[type=file]', { name: 'quay.jpg', mimeType: 'image/jpeg', buffer: await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#468' } }).jpeg().toBuffer() });
await press('Publish');
console.log('after publish at', p.url());
const donor = null;
const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded', cookie: (await p.context().cookies()).map((c) => `${c.name}=${c.value}`).join('; ') };
const body = new URLSearchParams({ name: 'pictures', access: 'read+write' }); body.append('types', 'article');
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: form, body })).text())[1];
const h = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const api = async (method, path, data) => { const r = await fetch(`${BASE}/api/types/article/${path}`, { method, headers: h, body: data && JSON.stringify(data) }); return { status: r.status, ...(await r.json()) }; };
const url = (await api('GET', 'entries?limit=50')).entries.find((e) => e.data.photo)?.data.photo.url;
const id = url.split('/').pop();
const list = await api('GET', 'entries?limit=20');
const story = list.entries.find((e) => (e.data.body ?? '').split('\n\n').length > 6);
const parts = story.data.body.split('\n\n');
parts.splice(3, 0, `![The quay wall](picture:${id}) Work started on Monday.`);
let s = performance.now();
const put = await api('PATCH', `entries/${story.id}`, { version: story.version, data: { body: parts.join('\n\n') } });
console.log('script puts it in:', put.status, put.error?.message ?? '', `${Math.round(performance.now() - s)} ms, body ${parts.join('\n\n').length} characters`);
const lineOf = (b) => b.split('\n\n').find((x) => x.startsWith('!['));
console.log('stored line:', lineOf(put.data.body));
// the editor's half: a text with a picture is a plain textarea (until the box learns pictures)
await p.goto(`${BASE}/admin/types/article/entries/${story.id}`); await p.waitForLoadState('networkidle');
const t = p.locator('[name=f_body]');
await t.fill((await t.inputValue()).replace('Work started on Monday.', 'Work started on Tuesday.'));
await press('Publish');
const got = await api('GET', `entries/${story.id}`);
const fig = /<figure>[\s\S]*?<\/figure>/.exec(got.html.body)?.[0];
console.log('site gets:', fig, '| picture answers', (await fetch(/src="([^"]+)"/.exec(fig)[1])).status);
await browser.close();
