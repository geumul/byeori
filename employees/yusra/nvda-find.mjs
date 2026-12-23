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
const { createType } = await src('types.ts');
const { createEntry } = await src('entries.ts');

const store = openStore(join(process.env.SCRATCH, `nvda-${Date.now()}.sqlite`));
createType(store, { label: 'Writer', fields: [{ label: 'Name', kind: 'text', required: true }] });
createType(store, { label: 'Story', fields: [
  { label: 'Title', kind: 'text', required: true },
  { label: 'Writer', kind: 'reference', target: 'writer', required: false },
  { label: 'Note', kind: 'text', required: false },
] });
const ids = [];
for (let i = 0; i < 260; i++) ids.push(createEntry(store, 'writer', { name: i < 3 ? `Kim Lee ${i}` : `Writer ${i}` }).entry.id);
const story = createEntry(store, 'story', { title: 'Ferry', writer: ids[100] }).entry;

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

  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForLoadState();
  await sleep(2000);

  const change = `/admin/types/story/entries/${story.id}`;
  const find = async (words) => {
    await p.locator('input[name=q_writer]').fill(words);
    await p.locator('input[name=q_writer]').focus();
    await sleep(1500);
    await enter(`Enter in the Find box with "${words}"`);
    // NVDA's log misses what is said as a page loads, so leave the box and come back.
    // From Find, already inside the group, so the group's name doesn't crowd out the box's.
    await said('Tab to Find', () => nvda.press('Tab'), 3000);
    await said('Shift+Tab back to the box', () => nvda.press('Shift+Tab'), 3000);
  };
  const down2 = () => said('Down arrow', () => (fake ? p.keyboard.press('ArrowDown') : nvda.press('ArrowDown')));

  title('CHANGE PAGE, reading down');
  await open(change);
  await top();
  await down(22);

  title('CHANGE PAGE, from Title by Tab');
  await p.goto(`${base}${change}`);
  await sleep(3000);
  await p.locator('input[name=f_title]').focus();
  await sleep(1500);
  await tab(5);

  title('find Kim, then by keyboard to the second match');
  await p.goto(`${base}${change}`);
  await sleep(3000);
  await find('Kim');
  await tab(2);
  await down2();
  await down2();
  await tab(2);

  title('nothing found');
  await p.goto(`${base}${change}`);
  await sleep(3000);
  await find('zzz');
  await tab(3);

  title('more than 20');
  await p.goto(`${base}/admin/types/story/entries/new`);
  await sleep(3000);
  await find('Writer');
  await tab(3);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  await app.close();
}
