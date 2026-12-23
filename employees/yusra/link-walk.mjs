// The link page in real Chrome: two real clicks on Set password, then Back. Run from inside the sallimmang clone,
// after npm ci, with playwright-core in $TMPDIR/pw.
import { join } from 'node:path';
const here = process.cwd();
const { openStore } = await import(join(here, 'src/store.ts'));
const { buildApp } = await import(join(here, 'src/app.ts'));
const { addPerson, makeLink } = await import(join(here, 'src/people.ts'));
const { chromium } = await import(join(process.env.TMPDIR, 'pw/node_modules/playwright-core/index.mjs'));

const store = openStore(join(process.env.TMPDIR, `link-${Date.now()}.db`));
const app = buildApp({ store, password: 'pw' });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  ignoreDefaultArgs: ['--disable-back-forward-cache'],
});
const GOOD = 'a long enough one';
let n = 0;
async function run(gap) {
  const who = addPerson(store, { name: `Bo${++n}`, kind: 'editor' }).person;
  const context = await browser.newContext({ viewport: { width: 375, height: 700 } });
  const page = await context.newPage();
  const statuses = [];
  page.on('response', (r) => r.request().method() === 'POST' && statuses.push(r.status()));
  await page.goto(`${base}/admin/link/${makeLink(store, who.id, null)}`);
  await page.fill('#password', GOOD);
  await page.fill('#same', GOOD);
  const box = await page.getByRole('button', { name: 'Set password' }).boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
  await page.waitForTimeout(gap);
  await page.mouse.click(box.x + 5, box.y + 5).catch(() => {});
  await page.waitForTimeout(1500);
  const text = async () => (await page.innerText('body')).replace(/\s+/g, ' ').slice(0, 220);
  console.log(`gap ${gap}ms`, new URL(page.url()).pathname + new URL(page.url()).search, statuses, await text());
  await page.goBack({ waitUntil: 'commit' });
  await page.waitForTimeout(800);
  console.log('  Back:', new URL(page.url()).pathname.slice(0, 12), await text());
  const login = page.getByRole('link', { name: 'log in' });
  if (await login.count()) {
    await login.click();
    await page.waitForTimeout(600);
    console.log('  log in:', new URL(page.url()).pathname, await text());
  }
  await context.close();
}
for (const gap of [40, 120, 200, 450]) await run(gap);
await browser.close();
await app.close();
