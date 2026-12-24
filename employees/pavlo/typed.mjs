const BASE = 'http://127.0.0.1:3000';
const { chromium } = (await import('node:module')).createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const p = await (await browser.newContext()).newPage();
await p.goto(`${BASE}/admin/login`); await p.fill('input[type=password]', 'harbour-admin-pw'); await p.press('input[type=password]', 'Enter'); await p.waitForURL(/\/admin$/);
await p.goto(`${BASE}/admin/types/article/entries`);
await p.locator('main li a').nth(12).click(); await p.waitForLoadState();
let asked = 0; p.on('dialog', (d) => { asked++; d.accept(); });
for (const [what, go] of [['reload', () => p.reload()], ['Writing, then the article again', async () => { const u = p.url(); await p.getByRole('link', { name: 'Writing' }).click(); await p.waitForURL(/\/admin$/); await p.goto(u); }]]) {
  await p.locator('.box').click(); await p.keyboard.press('Control+End'); await p.keyboard.type(' Twenty minutes of rewriting.');
  await go(); await p.waitForTimeout(800);
  console.log(what, '| still there:', (await p.locator('.box').innerText()).includes('Twenty minutes'), '| asked:', asked);
}
await browser.close();
