// What NVDA says on logins and people (sallimmang#132): log in, the link's page, People, take out. Prints, judges nothing.
// buildApp in process, so no server to set up. Runs on windows-latest; env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none, clearSpokenPhraseLog: none, spokenPhraseLog: async () => ['(fake)'] }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 50 : ms));
const src = (file) => import(pathToFileURL(join(process.env.REPO, 'src', file)).href);
const { buildApp } = await src('app.ts');
const { openStore } = await src('store.ts');
const { addPerson, makeLink, setPassword } = await src('people.ts');
const { issueToken } = await src('tokens.ts');

const store = openStore(join(process.env.SCRATCH, `nvda-${Date.now()}.sqlite`));
issueToken(store, { name: 'old script', access: 'read', types: 'every', by: null });
const add = (name, kind, by) => addPerson(store, { name, kind }).person.id;
const inn = async (name, kind, by) => {
  const id = add(name, kind, by);
  await setPassword(store, makeLink(store, id, by), 'a long password');
  return id;
};
const ana = await inn('Ana', 'owner', null);
await inn('Bo', 'owner', ana);
await inn('Dee', 'editor', ana);
makeLink(store, add('Chi', 'editor', ana), ana);
issueToken(store, { name: 'website', access: 'read', types: 'every', by: { person: ana, name: 'Ana' } });
const eve = add('Eve', 'editor', null);
const link = makeLink(store, eve, null);

const app = buildApp({ password: 'pick-one', store });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.id ? '#' + e.id : ''} ${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; }).catch(() => '?');
const said = async (what, act, wait = 1500) => {
  await nvda.clearSpokenPhraseLog();
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(await nvda.spokenPhraseLog())}   [keyboard: ${await where()}]`);
};
const open = (path) => said(`opens ${path}`, () => p.goto(`${base}${path}`), 5000);
const top = async () => { await nvda.press('Control+Home'); await sleep(1000); };
const down = async (n) => { for (let i = 1; i <= n; i++) await said(`down ${i}`, () => nvda.next(), 1200); };
const tab = async (n) => { for (let i = 1; i <= n; i++) await said(`Tab ${i}`, () => nvda.press('Tab')); };
const enter = (what) => said(what, () => (fake ? p.keyboard.press('Enter').then(() => p.waitForTimeout(800)) : nvda.press('Enter')), 6000);
const title = (t) => console.log(`\n===== ${t}`);
try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  title('LOG IN, as it opens, then a wrong password');
  await open('/admin/login');
  await p.fill('#name', 'Ana');
  await p.locator('#password').focus();
  await p.keyboard.type('not the password');
  await enter('Enter on a wrong password');
  await top();
  await tab(5);

  title("THE LINK'S PAGE");
  await open(`/admin/link/${link}`);
  await said('Shift+Tab', () => nvda.press('Shift+Tab'));
  await tab(3);
  await p.fill('#password', 'short');
  await p.fill('#same', 'short');
  await p.locator('#same').focus();
  await enter('Enter on a short password');
  await p.fill('#password', 'a long password');
  await p.fill('#same', 'a long password');
  await p.locator('#same').focus();
  await enter('Enter on a good one (Eve is in)');

  // The rest as the server password, an owner.
  await context.clearCookies();
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForLoadState();
  await sleep(2000);

  title('PEOPLE, reading down');
  await open('/admin/people');
  await top();
  await down(40);

  title('TAKE OUT ANA, the page that asks, by Tab');
  await open(`/admin/people/${ana}/out`);
  await top();
  await tab(10); // the nav, then boxes, button, cancel

  title('the page that asks, reading down');
  await open(`/admin/people/${ana}/out`);
  await top();
  await down(34);

  title('tick Bo, press the button');
  await p.goto(`${base}/admin/people/${ana}/out`);
  await sleep(3000);
  await p.getByLabel(/Take out Bo too/).focus();
  await sleep(1500);
  await said('Space on Bo', () => (fake ? p.keyboard.press('Space') : nvda.press('Space')));
  await p.getByRole('button', { name: 'Take out Ana', exact: true }).focus();
  await sleep(1500);
  await enter('Enter on Take out Ana');
  await tab(4);

  title("Ana's page later, reading down");
  await open(`/admin/people/${ana}`);
  await top();
  await down(34);

  title('press with nothing ticked');
  await p.getByRole('button', { name: /what I ticked/ }).focus();
  await sleep(1500);
  await enter('Enter, nothing ticked');

  title('let her back in');
  await p.getByRole('button', { name: 'Let Ana back in' }).focus();
  await sleep(1500);
  await enter('Enter on Let Ana back in');
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  await app.close();
}
