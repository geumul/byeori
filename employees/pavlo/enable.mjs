// publishing on for Article, then some unpublished work lying about for an upgrade to carry
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext()).newPage();
const press = (name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).first().click()]);
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
await p.goto(`${BASE}/admin/types/article`);
const box = p.getByLabel('Let people save without publishing');
if (!(await box.isChecked())) { await box.check(); await Promise.all([p.waitForNavigation(), p.locator('form[action="/admin/types/article"] button.main').click()]); }
await p.goto(`${BASE}/admin/types/article/entries`);
const hrefs = await p.locator('main li a').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}$/.test(h)));
for (const h of hrefs.slice(3, 8)) { await p.goto(h); await p.fill('[name=f_headline]', 'WAITING correction, not for readers yet'); await press("Save, don't publish"); }
for (const n of [1, 2, 3]) { await p.goto(`${BASE}/admin/types/article/entries/new`); await p.fill('[name=f_headline]', `Draft ${n} from before the upgrade`); await press("Save, don't publish"); }
console.log('5 waiting, 3 drafts');
await browser.close();
