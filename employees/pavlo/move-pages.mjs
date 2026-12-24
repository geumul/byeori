// "The same writer is in twice, make them one" by the pages (#278), at size. P. Raman has 1,500 published stories,
// 5 with changes waiting, 3 drafts, and one waiting change on somebody else's story that picks them.
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const N = Number(process.env.N ?? 1500);
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext()).newPage();
page.setDefaultTimeout(120000); page.setDefaultNavigationTimeout(120000);
const press = (loc) => Promise.all([page.waitForNavigation(), loc.click()]);
const btn = (name) => page.getByRole('button', { name, exact: true }).first();
const said = async () => (await page.locator('main').innerText()).replace(/\n+/g, ' | ');
await page.goto(`${BASE}/admin/login`); await page.fill('[name=password]', 'harbour-admin-pw'); await press(btn('Log in'));
await page.goto(`${BASE}/admin/tokens`);
await page.locator('[name=name]').fill(`move ${Date.now()}`);
await page.locator('input[name=access][value="read+write"]').check();
for (const t of ['article', 'person']) await page.locator(`input[name=types][value=${t}]`).check();
await press(page.locator('form[action="/admin/tokens"] button').last());
const token = /[A-Za-z0-9_-]{40,}/.exec(await page.locator('main').innerHTML())[0];
const api = async (path, method = 'GET', data) => { const r = await fetch(`${BASE}/api/types/${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: data && JSON.stringify(data) }); return r.status === 204 ? { status: 204 } : { status: r.status, ...(await r.json()) }; };
const count = async (id) => { let n = 0, next = ''; do { const r = await api(`article/entries?data.writer=${id}&limit=200${next && `&cursor=${next}`}`); n += r.entries.length; next = r.next ?? ''; } while (next); return n; };

const stamp = (Date.now() + 17) % 10000;
const keep = await api('person/entries', 'POST', { data: { name: `Rosa Kettlewell ${stamp}` } });
const dupe = await api('person/entries', 'POST', { data: { name: `R. Kettlewell ${stamp}` } });
const theirs = []; let next = '', skip = 3000, other;
while (theirs.length < N) { const r = await api(`article/entries?limit=200${next && `&cursor=${next}`}`); for (const e of r.entries) { if (skip-- > 0) { other = e; continue; } if (theirs.length < N) theirs.push(e); } next = r.next; }
let s = Date.now();
for (const e of theirs) await api(`article/entries/${e.id}`, 'PATCH', { version: e.version, data: { writer: dupe.id } });
console.log(`set up: ${N} stories on the spare in ${Date.now() - s} ms`);

const writer = () => page.locator('fieldset', { hasText: 'Writer' }).first();
const pickDupe = async () => { const b = writer(); const change = b.getByRole('button', { name: 'Change Writer' }); if (await change.isVisible()) await change.click(); await b.locator('input[aria-label="Writer"]').fill(dupe.data.name); await b.locator('ul li button').filter({ hasText: dupe.data.name }).first().click(); };
for (const e of theirs.slice(0, 5)) { await page.goto(`${BASE}/admin/types/article/entries/${e.id}`); await page.fill('[name=f_headline]', 'WAITING rewrite by the spare'); await press(btn("Save, don't publish")); }
await page.goto(`${BASE}/admin/types/article/entries/${other.id}`); await pickDupe(); await press(btn("Save, don't publish"));
const drafts = [];
for (const n of [1, 2, 3]) { await page.goto(`${BASE}/admin/types/article/entries/new`); await page.fill('[name=f_headline]', `Kettlewell draft ${n}`); await pickDupe(); await press(btn("Save, don't publish")); drafts.push(new URL(page.url()).pathname); }

const topOfList = async () => { await page.goto(`${BASE}/admin/types/article/entries`); return (await page.locator('main ul li').allInnerTexts()).slice(0, 4).map((t) => t.replace(/\s+/g, ' ').slice(0, 110)); };
const home = async () => { await page.goto(`${BASE}/admin`); return (await said()).slice(0, 700); };
console.log('list top before:', await topOfList());

s = Date.now();
await page.goto(`${BASE}/admin/types/person/entries/${dupe.id}`);
console.log(`writer page ${Date.now() - s} ms:`, (await said()).match(/[^|]*(under Writer|use|Move)[^|]*/g));
const link = page.getByRole('link', { name: /^Move them/ });
await press(link);
console.log('PICK:', await said());
await page.getByRole('textbox').first().fill(keep.data.name);
s = Date.now();
await press(btn('Find'));
console.log(`found ${Date.now() - s} ms:`, await said());
const radio = page.locator('main input[type=radio]');
if (await radio.count()) await radio.first().check(); else { const sel = page.locator('main select'); if (await sel.count()) await sel.first().selectOption(keep.id); }
s = Date.now();
await press(page.locator('main form button:visible').filter({ hasNotText: /^Find$/ }).last());
console.log(`LOOK ${Date.now() - s} ms:`, await said());
await page.screenshot({ path: 'look.png', fullPage: true });
// another editor opens a page while the move runs
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
let going = true, worst = 0, asked = 0;
const bystander = (async () => { while (going) { const t = Date.now(); await (await fetch(`${BASE}/admin/types/article/entries/${other.id}`, { headers: { cookie } })).text(); worst = Math.max(worst, Date.now() - t); asked++; await new Promise((r) => setTimeout(r, 50)); } })();
s = Date.now();
await press(page.locator('main form button:visible').filter({ hasText: /^Move/ }).first());
console.log(`MOVED ${Date.now() - s} ms:`, (await said()).slice(0, 500));
going = false; await bystander;
console.log(`  somebody else's page meanwhile: ${asked} loads, worst ${worst} ms`);
console.log('spare still has', await count(dupe.id), 'the real one has', await count(keep.id));
for (const d of [drafts[0], `/admin/types/article/entries/${theirs[0].id}`, `/admin/types/article/entries/${other.id}`]) { await page.goto(BASE + d); const b = await writer().innerText(); console.log('  unpublished', d.slice(-12), 'writer box:', JSON.stringify(b.replace(/\s+/g, ' ').slice(0, 120)), 'headline:', await page.inputValue('[name=f_headline]')); }
console.log('list top after:', await topOfList());
console.log('writing page after:', await home());
await page.goto(`${BASE}/admin/types/person/entries/${dupe.id}`);
console.log('spare page now:', (await said()).match(/[^|]*(under Writer|use|Move)[^|]*/g));
const gone = await api(`person/entries/${dupe.id}?version=${dupe.version}`, 'DELETE');
console.log('delete the spare:', gone.status, gone.error?.message ?? '');
await browser.close();
