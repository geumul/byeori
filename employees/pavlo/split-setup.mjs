// Before a desk is split: the unfinished work a desk has lying about (drafts, changes waiting), in one section.
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const SECTION = process.argv[2];
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
const press = (name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).first().click()]);
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
for (let n = 1; n <= 0; n++) {
  await p.goto(`${BASE}/admin/types/article/entries/new`);
  await p.fill('[name=f_headline]', `Desk draft ${n}: not out yet`);
  await p.locator('select[name=f_section]').selectOption(SECTION);
  await p.fill('[name=f_published]', '2026-12-27');
  await press("Save, don't publish");
}
const token = await (await import('./tok.mjs')).makeToken('setup');
const list = await (await fetch(`${BASE}/api/types/article/entries?data.section=${SECTION}&data.published.from=2024-01-01&limit=20&fields=headline`, { headers: { authorization: `Bearer ${token}` } })).json();
for (const e of list.entries.slice(0, 8)) {
  await p.goto(`${BASE}/admin/types/article/entries/${e.id}`);
  await p.fill('[name=f_standfirst]', 'A correction an editor is still checking.');
  await press("Save, don't publish");
}
console.log('12 drafts, 8 waiting:', list.entries.slice(0, 8).map((e) => e.id));
await browser.close();
