// A solicitor writes about a story from October: what did we say, from when to when, who changed it, was it taken down.
//   node complaint.mjs setup|ask     sallimmang on an empty file, started with clock.mjs; ./clock holds days ago
import { setUp } from './real.mjs';
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const BASE = 'http://127.0.0.1:3000';
const at = (days) => writeFileSync('clock', String(days));
const f = (key, label, kind, more = {}) => ({ key, label, kind, ...more });
const browser = await chromium.launch({ channel: 'chrome' });
const page = async () => (await browser.newContext()).newPage();
const press = async (p, name) => { await p.getByRole('button', { name, exact: true }).first().click(); await p.waitForTimeout(700); };
const follow = async (p, name) => { await p.getByRole('link', { name }).first().click(); await p.waitForLoadState('load'); };
const login = async (p, name) => { await p.goto(`${BASE}/admin`); if (!/login/.test(p.url())) return; if (name) { await p.getByLabel('Name').fill(name); } await p.fill('input[type=password]', name ? `correct horse ${name}` : 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/); };
const para = async (p, i, text) => { await p.locator('[contenteditable=true] p').nth(i).evaluate((el, t) => { el.textContent = t; el.closest('[contenteditable]').dispatchEvent(new InputEvent('input', { bubbles: true })); }, text); };
const body = async (p) => (await p.locator('main').innerText()).replace(/\n{2,}/g, '\n');

if (process.argv[2] === 'setup') {
  at(80);
  const token = await setUp([{ key: 'article', label: 'Article', publishing: true, fields: [f('headline', 'Headline', 'text', { required: true }), f('standfirst', 'Standfirst', 'text'), f('body', 'Body', 'rich_text')] }]);
  const owner = await page(); await login(owner);
  async function editor(name) {
    await owner.goto(`${BASE}/admin/people`);
    await owner.getByLabel('Name', { exact: true }).fill(name);
    await press(owner, await owner.getByRole('button', { name: /Add|Make/ }).first().innerText());
    const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(await owner.locator('body').innerHTML())[0];
    const p = await page(); await p.goto(BASE + link);
    for (const box of await p.locator('input[type=password]').all()) await box.fill(`correct horse ${name}`);
    await p.locator('main button').first().click(); await p.waitForTimeout(900);
    return p;
  }
  const ana = await editor('Ana'), ben = await editor('Ben');
  const make = async (p, headline, paras) => {
    await p.goto(`${BASE}/admin/types/article/entries/new`);
    await p.fill('[name=f_headline]', headline);
    await p.locator('[contenteditable=true]').click(); await p.keyboard.type(paras.join('\n'));
    await press(p, 'Publish');
    await p.goto(`${BASE}/admin/types/article/entries`);
    return new URL(await p.getByRole('link', { name: new RegExp(headline.slice(0, 20)) }).first().getAttribute('href'), BASE).pathname.split('/').pop();
  };
  const id = await make(ana, 'Harbourmaster sacked over mooring fees', ['Tom Reyes was sacked on Friday for pocketing mooring fees.', 'The port authority declined to comment.']);
  const entry = `${BASE}/admin/types/article/entries/${id}`;
  await ana.goto(entry); await para(ana, 1, 'The port authority would not comment.'); await press(ana, 'Publish');
  at(78); await login(ben, 'Ben');
  await ben.goto(entry); await ben.fill('[name=f_headline]', 'Harbourmaster suspended over mooring fees'); await para(ben, 0, 'Tom Reyes was suspended on Friday while mooring fees are looked into.'); await press(ben, 'Publish');
  at(60); await login(ben, 'Ben');
  await ben.goto(entry); await follow(ben, 'Unpublish'); await press(ben, 'Unpublish');
  at(58); await login(ben, 'Ben');
  await ben.goto(entry); await press(ben, 'Publish');
  if (await ben.getByRole('button', { name: /Publish/ }).count() && /again\?/.test(await body(ben))) await press(ben, 'Publish');
  // a storm live story, the same week in October: 26 publishes in one day
  at(80); await login(ana, 'Ana');
  const storm = await make(ana, 'Storm live: quay closed', ['06:00 The quay is closed. The council says no one was warned.']);
  for (let i = 1; i <= 25; i++) { await ana.goto(`${BASE}/admin/types/article/entries/${storm}`); await para(ana, 0, `${String(6 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'} update ${i}.`); await press(ana, 'Publish'); }
  at(20); await login(ana, 'Ana');
  await ana.goto(entry); await ana.fill('[name=f_standfirst]', 'Inquiry still open, says port authority.'); await press(ana, 'Publish');
  at(0);
  writeFileSync('complaint.json', JSON.stringify({ id, storm, token }));
  console.log('setup', id, storm);
}
if (process.argv[2] === 'ask') {
  at(0);
  const s = JSON.parse(readFileSync('complaint.json'));
  const owner = await page(); await login(owner);
  for (const [label, id] of [['council', s.id], ['storm', s.storm]]) {
    const entry = `${BASE}/admin/types/article/entries/${id}`;
    await owner.goto(entry); console.log(`\n=== ${label}: entry\n`, (await body(owner)).replace(/Heading\n[\s\S]*?Quote\n/, '').slice(0, 900));
    await follow(owner, 'Earlier saves'); console.log(`=== ${label}: earlier saves\n`, await body(owner));
    await owner.screenshot({ path: `${label}-saves.png` });
    const links = await owner.locator('main ul.rows a').evaluateAll((a) => a.map((x) => x.href));
    await owner.goto(links.at(-1)); console.log(`=== ${label}: the oldest one\n`, await body(owner));
    // one write today, which is when old saves are swept
    await owner.goto(entry); await owner.locator('[name=f_standfirst]').fill('checked today'); await press(owner, 'Publish');
    await owner.goto(`${entry}/saves`); console.log(`=== ${label}: after a save today\n`, (await body(owner)).split('\n').filter((l) => /Saved|kept|Now/.test(l)).join('\n'));
  }
}
await browser.close();
