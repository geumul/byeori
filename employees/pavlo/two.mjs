// two editors in one formatted article: one adds a link near the top, one adds a paragraph at the end. node two-rich.mjs
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const editor = async (n) => { const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.setDefaultTimeout(30000);
  await p.goto(`${BASE}/admin/login`); await p.fill('input[name=name]', `Editor ${n}`); await p.fill('input[type=password]', `correct horse ${n - 1}`); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/); return p; };
const [ana, bo] = [await editor(1), await editor(3)];
await ana.goto(`${BASE}/admin/types/article/entries`);
const path = await ana.locator('a[href*="/admin/types/article/entries/"]:not([href*="/new"])').nth(12).getAttribute('href');
const publish = (p) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Publish', exact: true }).click()]);
await ana.goto(BASE + path); await bo.goto(BASE + path);
// Ana: a link on the first word of the first paragraph
await ana.locator('.box p').first().evaluate((el) => { const n = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, n.data.indexOf(' ')); el.closest('.box').focus(); getSelection().removeAllRanges(); getSelection().addRange(r); });
await ana.getByRole('button', { name: 'Link', exact: true }).click(); await ana.getByLabel('Address').fill('https://harbourpress.example/news/ferry'); await ana.getByRole('button', { name: 'Add link' }).click();
// Bo: a paragraph at the end
await bo.locator('.box').evaluate((el) => { el.focus(); const r = document.createRange(); r.selectNodeContents(el.lastElementChild); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r); });
await bo.keyboard.press('Enter'); await bo.keyboard.type('The harbour master said the new times would stay until spring.');
await publish(ana); const [res] = await publish(bo);
const text = () => bo.locator('main').innerText().then((t) => t.replace(/\n+/g, ' | '));
const t = await text();
console.log('Bo gets', res.status(), '|', t.slice(0, 500));
console.log('...', /.{0,400}Which Body.{0,400}/.exec(t)?.[0]);
const y = async (sel) => (await bo.locator(sel).count()) ? Math.round((await bo.locator(sel).first().boundingBox()).y) : 'none';
console.log('page', await bo.evaluate(() => document.body.scrollHeight), 'px; alert', await y('[role=alert]'), 'my box', await y('.box'), 'radios', await y('fieldset:has-text("Which Body")'), 'their link', await y('main a[href="https://harbourpress.example/news/ferry"]'));
await bo.screenshot({ path: 'clash-rich.png', fullPage: true });
await browser.close();
