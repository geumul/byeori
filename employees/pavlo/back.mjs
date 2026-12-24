// Logged out mid-typing (another tab logs out), press Publish, then Back as the page says. Is the typing there?
import { createRequire } from 'node:module';
const BASE = 'http://127.0.0.1:3000';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
const login = async (pg) => { await pg.goto(`${BASE}/admin/login`); await pg.fill('input[type=password]', 'harbour-admin-pw'); await pg.press('input[type=password]', 'Enter'); await pg.waitForURL(/\/admin$/); };
await login(p);
await p.goto(`${BASE}/admin/types/article/entries`);
const hrefs = await p.locator('main a[href*="/admin/types/article/entries/"]').evaluateAll((a) => a.map((x) => x.href).filter((h) => /entries\/[0-9a-f-]{36}$/.test(h)));
for (const [label, url] of [['an old story', hrefs[12]], ['a new story', `${BASE}/admin/types/article/entries/new`]]) {
  await p.goto(url); await p.waitForLoadState('networkidle');
  await p.fill('[name=f_headline]', 'Headline typed before logout');
  const box = p.locator('.box').first();
  await box.click(); await p.keyboard.press('Control+End'); await p.keyboard.type(' Ten minutes of typing.');
  const has = async () => ({ box: (await box.innerText()).includes('Ten minutes of typing.'), headline: (await p.inputValue('[name=f_headline]')) === 'Headline typed before logout' });
  console.log(label, 'before:', await has());
  await ctx.clearCookies();
  await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Publish', exact: true }).click()]);
  console.log('  says:', (await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 130));
  const other = await ctx.newPage(); await login(other); await other.close();
  await p.goBack(); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1000);
  console.log('  after Back:', await has(), p.url().replace(BASE, ''));
}
await browser.close();
