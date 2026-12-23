// Harbour Press changes its Article type with the content in it. Each step is pressed in Chrome on the type form, while
// somebody else opens the section list every 100 ms (the longest they waited is printed).
//   node types.mjs step [step...]   (from a folder next to the unpacked release in ./sallimmang)
import { createRequire } from 'node:module';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const require = createRequire(new URL('./sallimmang/package.json', import.meta.url));
const { chromium } = require('playwright-core');

const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: `password=${PASSWORD}` });
const cookie = login.headers.get('set-cookie').split(';')[0];
let worst = 0, stop = false;
(async () => { while (!stop) { const s = performance.now(); await (await fetch(BASE + '/admin/types/section/entries', { headers: { cookie } })).text(); worst = Math.max(worst, performance.now() - s); await new Promise((r) => setTimeout(r, 100)); } })();

const browser = await chromium.launch({ channel: 'chrome' });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
page.setDefaultTimeout(180000);
await page.goto(`${BASE}/admin/login`);
await page.fill('input[type=password]', PASSWORD);
await page.press('input[type=password]', 'Enter');
await page.waitForURL(/\/admin$/);

const set = (sel, fn, arg) => page.locator(sel).evaluate(fn, arg);
const check = (name, on) => set(`[name="${name}"]`, (e, v) => { e.checked = v; }, on);
const value = (name, v) => set(`[name="${name}"]`, (e, x) => { e.value = x; }, v);
const steps = {
  rename: async () => value('label_headline', 'Title'),
  section: async () => check('required_section', true),
  standfirst: async () => check('required_standfirst', true),
  addRequired: async () => { await value('new_label_0', 'SEO title'); await check('new_required_0', true); },
  addOptional: async () => value('new_label_0', 'SEO title'),
  tighten: async () => check('required_seo_title', true),
  removePlace: async () => check('keep_place', false),
  restorePlace: async () => check('back_place', true),
  another: async () => value('new_label_0', 'Kicker'),
  dropArchived: async () => check('choice-keep-status-archived', false),
};
for (const step of process.argv.slice(2)) {
  await page.goto(`${BASE}/admin/types/article`);
  await steps[step]();
  worst = 0;
  const start = Date.now();
  const [res] = await Promise.all([page.waitForNavigation(), page.locator('form[action="/admin/types/article"] button.main').click()]);
  const ms = Date.now() - start;
  const html = await res?.text().catch(() => '') ?? '';
  const said = await page.locator('main').evaluate((m) => { const c = m.cloneNode(true); c.querySelectorAll('form[action="/admin/types/article"], select, textarea').forEach((e) => e.remove()); return c.innerText.replace(/\n+/g, ' | '); });
  console.log(`\n## ${step}: ${res?.status()} ${ms} ms, ${(html.length / 1024).toFixed(0)} KB, others waited up to ${Math.round(worst)} ms, at ${page.url().replace(BASE, '')}\n${said.slice(0, 900)}`);
  await page.screenshot({ path: `${step}.png` });
}
stop = true;
await browser.close();
