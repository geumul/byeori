import { readFileSync } from 'node:fs';
import { BASE, browser, as, press, main } from './lib.mjs';
const urls = JSON.parse(readFileSync('urls.json'));
// the boss lets Editor 7 go
const boss = await (await browser.newContext()).newPage();
await boss.goto(`${BASE}/admin/login`); await boss.fill('input[type=password]','harbour-admin-pw'); await boss.press('input[type=password]','Enter'); await boss.waitForURL(/\/admin$/);
await boss.goto(`${BASE}/admin/people`); await boss.getByRole('link', { name: /^Editor 7\b/ }).click(); await boss.waitForTimeout(500);
console.log('--- Editor 7 page\n' + (await main(boss)).slice(0, 700));
await boss.getByRole('link', { name: /take .*out/i }).or(boss.getByRole('button', { name: /take .*out/i })).first().click(); await boss.waitForTimeout(700);
console.log('--- take out asks\n' + (await main(boss)).slice(0, 700));
await boss.getByRole('button', { name: /take .*out/i }).first().click(); await boss.waitForTimeout(700);
console.log('--- after\n' + (await main(boss)).slice(0, 300));
// the night editor: what goes out at six?
const night = await as(5);
for (const path of ['/admin', '/admin/types/article/entries', '/admin/types/article']) {
  await night.goto(BASE + path);
  const t = await main(night);
  console.log('=== ' + path, 'length', t.length); console.log(t.split('\n').filter((l) => /set|goes|go out|Show them|02:17|not published/i.test(l)).slice(0, 14).join('\n'));
}
await night.goto(BASE + '/admin/types/article/entries'); await night.screenshot({ path: 'list.png' });
const show = night.getByRole('link', { name: /Show (them|it)/ });
console.log('show links', await show.count(), await show.allInnerTexts());
// the photo, before six, for somebody with no login
await night.goto(urls.main);
const src = await night.locator('main img').evaluateAll((i) => i.map((x) => x.src));
for (const s of src.slice(0, 1)) { const r = await fetch(s); console.log('photo with no login:', r.status, r.headers.get('content-type'), r.headers.get('cache-control'), new URL(s).pathname); }
await browser.close();
