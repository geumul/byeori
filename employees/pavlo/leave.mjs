// #310 (part 1 of #308): does the form ask before it's left, in the places an editor loses words.  node q.mjs  (PR build on :3100, empty file)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3100';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const sharp = require('sharp');
writeFileSync('pic.jpg', await sharp({ create: { width: 800, height: 500, channels: 3, background: '#357' } }).jpeg().toBuffer());
let cookie = '';
const admin = async (path, form) => { const r = await fetch(BASE + path, { method: 'POST', redirect: 'manual', headers: { cookie, origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) }); const s = r.headers.get('set-cookie'); if (s) cookie = s.split(';')[0]; return r; };
await admin('/admin/login', { password: 'harbour-admin-pw' });
const t = (key, label, kind, extra = {}) => ({ key, label, kind, required: false, ...extra });
const types = [
  { key: 'person', label: 'Person', fields: [t('name', 'Name', 'text', { required: true })] },
  { key: 'article', label: 'Article', fields: [t('headline', 'Headline', 'text', { required: true }), t('body', 'Body', 'rich_text'), t('day', 'Day', 'date'), t('writer', 'Writer', 'reference', { target: 'person' }), t('photo', 'Photo', 'picture')] },
];
const loaded = await admin('/admin/load-types/yes', { file: JSON.stringify({ sallimmang: 8, types }), seen: JSON.stringify({ person: 0, article: 0 }) });
console.log('types', loaded.status);
const tk = new URLSearchParams({ name: 'x', access: 'read+write' }); tk.append('types', 'person'); tk.append('types', 'article');
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(await (await admin('/admin/tokens', tk)).text())[1];
const api = async (path, data) => (await fetch(BASE + '/api/types/' + path, { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify({ data }) })).json();
for (let i = 0; i < Number(process.env.WRITERS ?? 40); i++) await api('person/entries', { name: `Writer ${i} Quay` });
const story = await api('article/entries', { headline: 'Ferry cancelled', body: 'The ferry is off.' });
const id = story.id ?? story.data?.id;

const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
const ctx = await browser.newContext();
const login = async (p) => { await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/); };
const first = await ctx.newPage(); await login(first);
const NEW = `${BASE}/admin/types/article/entries/new`, OLD = `${BASE}/admin/types/article/entries/${id}`;
// reload, and say whether the browser asked. Staying is the answer, so the page is left as it was.
const asks = async (p) => { let n = 0; const on = (d) => { n++; d.dismiss(); }; p.on('dialog', on); await p.evaluate(() => { location.reload(); }); await p.waitForTimeout(700); p.off('dialog', on); return n > 0 ? 'asks' : 'NO QUESTION'; };
const fresh = async (url) => { const p = await ctx.newPage(); await p.goto(url); await p.waitForLoadState('load'); await p.waitForTimeout(300); return p; };
const say = async (what, p) => console.log(what.padEnd(62), await asks(p));
const type = async (p, sel, text) => { await p.locator(sel).click(); await p.keyboard.press('End'); await p.keyboard.type(text); await p.waitForTimeout(400); };

let p = await fresh(NEW); await say('new, untouched (want no question)', p); await p.close();
p = await fresh(OLD); await say('saved entry, untouched (want no question)', p); await p.close();
p = await fresh(OLD); await type(p, '.box', ' more'); await say('formatted text only', p); await p.close();
p = await fresh(NEW); await p.locator('input[type=file]').setInputFiles('pic.jpg'); await say('photo picked only', p); await p.close();
p = await fresh(NEW); await type(p, 'input[name=f_day]', '24 Dec 2026'); await say('date only', p); await p.close();
p = await fresh(NEW); if (await p.locator('select[name=f_writer]').isVisible()) await p.locator('select[name=f_writer]').selectOption({ index: 1 }); else { await p.getByPlaceholder('Type part of a name').click(); await p.keyboard.type('Writer 7'); await p.waitForTimeout(800); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); } await say('writer picked only', p); await p.close();

// a save that's refused: the words are still not saved
p = await fresh(OLD);
const other = await fresh(OLD); await type(other, 'input[name=f_headline]', ' (desk)'); await Promise.all([other.waitForNavigation(), other.getByRole('button', { name: 'Save entry', exact: true }).click()]); await other.close();
await type(p, 'input[name=f_headline]', ' until Friday'); await type(p, '.box', ' Twenty minutes of rewriting.');
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Save entry', exact: true }).click()]); await p.waitForTimeout(500);
console.log('  refused:', (await p.getByRole('alert').first().innerText()).split('\n')[0]);
await say('after a save refused as a clash', p); await p.close();
p = await fresh(NEW); await type(p, 'input[name=f_headline]', 'Harbour wall to close'); await type(p, '.box', 'Twenty minutes of typing.'); await type(p, 'input[name=f_day]', 'next tuesday');
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Add entry', exact: true }).click()]); await p.waitForTimeout(500);
console.log('  refused:', (await p.getByRole('alert').first().innerText()).replace(/\n+/g, ' '));
await say('after Add refused over a date it could not read', p);
await type(p, 'input[name=f_headline]', ' x'); await say('  ...then one more letter typed', p); await p.close();

// Update the lists (only there with a plain dropdown: WRITERS=3)
p = await fresh(NEW);
if (await p.getByRole('button', { name: 'Update the lists' }).count()) {
  await type(p, 'input[name=f_headline]', 'Harbour wall to close'); await type(p, '.box', 'Twenty minutes of typing.');
  await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Update the lists' }).click()]); await p.waitForTimeout(500);
  console.log('  words there:', (await p.locator('.box').innerText()).includes('Twenty'));
  await say('after Update the lists', p);
} else console.log('  (no Update the lists button)');
await p.close();

// nothing typed, refused
p = await fresh(NEW); await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Add entry', exact: true }).click()]); await p.waitForTimeout(500);
await say('blank form refused (asks, by design)', p); await p.close();

// a picture that's refused, with words beside it
writeFileSync('bad.jpg', 'not a picture');
p = await fresh(NEW); await type(p, 'input[name=f_headline]', 'Harbour wall to close'); await p.locator('input[type=file]').setInputFiles('bad.jpg');
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Add entry', exact: true }).click()]); await p.waitForTimeout(500);
console.log('  refused:', (await p.getByRole('alert').first().innerText()).replace(/\n+/g, ' '));
await say('after a refused picture', p); await p.close();

// session over, then Back
p = await fresh(NEW); await type(p, 'input[name=f_headline]', 'Harbour wall to close'); await type(p, '.box', 'Twenty minutes of typing.');
const keep = await ctx.cookies(); await ctx.clearCookies();
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Add entry', exact: true }).click()]);
console.log('  logged out, pressed Add, on:', p.url().replace(BASE, ''));
console.log('  page says:', (await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 160)); const re = await ctx.newPage(); await login(re); await re.close();
await p.goBack(); await p.waitForTimeout(800);
console.log('  after Back, page:', p.url().replace(BASE, ''), (await p.locator('h1').first().innerText()));
if (await p.locator('.box').count()) { console.log('  words there:', (await p.locator('.box').innerText()).includes('Twenty')); await say('after Back from the login page', p); } await p.close();

// Save, Back, type

p = await fresh(OLD); await type(p, 'input[name=f_headline]', ' one');
await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Save entry', exact: true }).click()]);
await p.evaluate(() => addEventListener('pageshow', (e) => { window.kept = e.persisted; })); await p.goBack({ waitUntil: 'commit' }); await p.waitForTimeout(800); console.log('  Back gave the kept page:', await p.evaluate(() => window.kept === true));
await say('Save, Back, untouched', p); await type(p, 'input[name=f_headline]', ' two');
await say('Save, Back, type again', p); await p.close();
await browser.close();
