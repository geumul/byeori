// An editor adds links to old articles on the 60,000, once Body is formatted text. Chrome, as Editor 3.
//   node links.mjs      sallimmang (0.6.0+) on BASE, Harbour Press after upgrade.mjs and turn.mjs
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
p.setDefaultTimeout(60000);
const timed = async (label, f) => { const s = Date.now(); await f(); console.log(`-- ${label}: ${Date.now() - s} ms`); };
const main = async () => (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
await p.goto(`${BASE}/admin/login`); await p.fill('[name=name]', 'Editor 3'); await p.fill('[name=password]', 'correct horse 2'); await p.press('[name=password]', 'Enter'); await p.waitForURL(/\/admin$/);

await p.goto(`${BASE}/admin/types/article/entries`);
await p.fill('[name=q]', 'lighthouses parade regatta');
await timed('search, word that is nowhere', () => Promise.all([p.waitForNavigation(), p.press('[name=q]', 'Enter')]));
await p.fill('[name=q]', 'lighthouses parade');
await timed('search, two words', () => Promise.all([p.waitForNavigation(), p.press('[name=q]', 'Enter')]));
console.log((await main()).slice(0, 200));
await timed('open an old article', () => Promise.all([p.waitForNavigation(), p.locator('main li a').nth(3).click()]));
const url = p.url().split('?')[0];
const box = p.locator('.box');
console.log('box', await box.evaluate((e) => ({ chars: e.innerText.length, height: e.clientHeight, paragraphs: e.querySelectorAll('p').length })), 'page height', await p.evaluate(() => document.body.scrollHeight));

// select one word in the second paragraph, press Link, type an address
const select = (word) => box.evaluate((el, word) => { const walk = document.createTreeWalker(el.querySelectorAll('p')[1] ?? el, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const i = word ? n.data.indexOf(word) : n.data.indexOf(' ') + 1; if (i >= 0) { const end = word ? i + word.length : n.data.indexOf(' ', i); const r = document.createRange(); r.setStart(n, i); r.setEnd(n, end); el.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r); n.parentElement.scrollIntoView({ block: 'center' }); return r.toString(); } } }, word);
for (const address of ['/news/2019/ferry-timetable', 'harbourpress.example/news/ferry', 'https://harbourpress.example/news/ferry-(updated)']) {
  console.log('selected', await select());
  if (!(await p.getByLabel('Address').isVisible())) await p.getByRole('button', { name: 'Link', exact: true }).click();
  await p.getByLabel('Address').fill(address);
  await p.getByRole('button', { name: 'Add link' }).click();
  const links = await box.locator('a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  console.log(address, '->', JSON.stringify(links), '|', /A link goes[^|]*/.exec(await main())?.[0] ?? '');
}
await p.screenshot({ path: 'link-added.png' });
await box.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el.querySelectorAll('p')[0]); r.collapse(false); el.focus(); getSelection().removeAllRanges(); getSelection().addRange(r); });
await timed('type 40 characters', () => p.keyboard.type(' The ferry runs again from Tuesday next.'));
await timed('publish', () => Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Publish', exact: true }).click()]));
console.log((await main()).slice(0, 120));
const marks = await p.inputValue('textarea[name=f_body]');
console.log('stored:', marks.split('\n').filter((l) => l.includes('](')).join(' ').slice(0, 300));

// a very long one: a feature of 60,000 characters pasted in, then typing in it
await p.goto(`${BASE}/admin/types/article/entries/new?id=${crypto.randomUUID()}`);
const html = Array.from({ length: 150 }, (_, i) => `<p>Paragraph ${i}. ${'The council met about the slipway and the ferry and said very little. '.repeat(5)}<a href="https://harbourpress.example/a/${i}">more</a></p>`).join('');
await timed('paste 60,000 characters with 150 links', async () => { await box.click(); await box.evaluate((el, h) => { const dt = new DataTransfer(); dt.setData('text/html', h); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, html); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r)))); });
console.log('links in box', await box.locator('a').count());
await timed('type 40 characters at the end of it', () => p.keyboard.type(' The ferry runs again from Tuesday next.'));
await browser.close();
