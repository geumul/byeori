// What NVDA says around the box's Add picture button (sallimmang#355). Prints, judges nothing.
// env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const all = [];
if (!fake) {
  const { NVDAClient } = createRequire(import.meta.url)('./node_modules/@guidepup/guidepup/lib/windows/NVDA/NVDAClient.js');
  const emit = NVDAClient.prototype.emit;
  NVDAClient.prototype.emit = function (event, ...rest) {
    if (event === 'speak') all.push(rest[0]);
    return emit.call(this, event, ...rest);
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 400 : ms));
const src = (file) => import(pathToFileURL(join(process.env.REPO, 'src', file)).href);
const { buildApp } = await src('app.ts');
const { openStore } = await src('store.ts');
const { createType } = await src('types.ts');
const { addPerson, makeLink, setPassword } = await src('people.ts');
const sharp = createRequire(join(process.env.REPO, 'package.json'))('sharp');

const scratch = process.env.SCRATCH;
const photo = join(scratch, 'harbour.jpg');
await sharp({ create: { width: 900, height: 600, channels: 3, background: '#357' } }).jpeg().toFile(photo);
const notPhoto = join(scratch, 'notes.jpg');
writeFileSync(notPhoto, 'not a picture');

const store = openStore(join(scratch, `nvda-${Date.now()}.sqlite`));
createType(store, { label: 'Article', fields: [
  { label: 'Title', kind: 'text', required: true },
  { label: 'Body', kind: 'rich_text', required: false },
] });
const ana = addPerson(store, { name: 'Ana', kind: 'editor' });
await setPassword(store, makeLink(store, ana.person.id, null), 'a long password');

const app = buildApp({ password: 'pick-one', store });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName} ${(e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 60)}`; }).catch(() => '?');
const heard = async (what, act, wait = 2500) => {
  all.length = 0;
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(all)}   [keyboard: ${await where()}]`);
};
const key = (name, wait) => heard(name, () => (fake ? p.keyboard.press(name) : nvda.press(name)), wait);
const title = (t) => console.log(`\n===== ${t}`);
// The system's file window can't be driven, so the file is handed to the page as it's asked for.
let next = photo;
const pick = async (file, wait = 9000) => {
  next = file;
  await p.getByRole('button', { name: 'Add picture' }).focus();
  await sleep(3000);
  await key('Enter', wait);
};
const fresh = async () => {
  await p.goto(`${base}/admin/types/article/entries/new`);
  await sleep(3000);
  await p.evaluate(() => Object.keys(localStorage).forEach((k) => localStorage.removeItem(k)));
  await p.locator('.rich [contenteditable=true]').first().click();
  await p.keyboard.type('The harbour opens on Monday.');
  await sleep(2500);
};

try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  p.on('filechooser', (c) => void c.setFiles(next));
  p.on('dialog', (d) => void d.accept().catch(() => {}));
  await p.goto(`${base}/admin/login`);
  await p.fill('[name=name]', 'Ana');
  await p.fill('#password', 'a long password');
  await p.press('#password', 'Enter');
  await p.waitForLoadState();
  await sleep(2000);
  await nvda.start();
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  title('REACHING the button from the words');
  await fresh();
  await key('Shift+Tab', 3500);
  await key('End', 3500);

  title('ADD by keyboard');
  await fresh();
  await pick(photo);
  await key('ArrowUp', 3500);
  await key('Tab', 3500);
  await key('Tab', 3500);
  await key('Tab', 3500);
  await key('Tab', 3500);
  await key('Shift+Tab', 3500);
  await key('Shift+Tab', 3500);

  title('A FILE that is no picture');
  await fresh();
  await pick(notPhoto);

  title('NO ANSWER');
  await fresh();
  await p.route('**/picture', (r) => r.abort());
  await pick(photo);
  await p.unroute('**/picture');

  title('SLOW: held 16 s, Save pressed while it goes up');
  await fresh();
  await p.route('**/picture', async (r) => { await new Promise((d) => setTimeout(d, fake ? 3000 : 16000)); await r.continue(); });
  await pick(photo, 2000);
  await p.getByRole('button', { name: 'Add entry' }).focus();
  await sleep(2000);
  await key('Enter', 3000);
  await heard('waiting for it to arrive', none, 14000);
  await p.unroute('**/picture');
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  await app.close();
}
