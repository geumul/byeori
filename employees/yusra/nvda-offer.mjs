// What NVDA says about the kept-words offer (sallimmang#315). Prints, judges nothing.
// env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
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
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 300 : ms));
const src = (file) => import(pathToFileURL(join(process.env.REPO, 'src', file)).href);
const { buildApp } = await src('app.ts');
const { openStore } = await src('store.ts');
const { createType } = await src('types.ts');
const { createEntry } = await src('entries.ts');
const { addPerson, makeLink, setPassword } = await src('people.ts');

const store = openStore(join(process.env.SCRATCH, `nvda-${Date.now()}.sqlite`));
createType(store, { label: 'Story', fields: [
  { label: 'Title', kind: 'text', required: true },
  { label: 'Note', kind: 'text', required: false },
] });
const story = createEntry(store, 'story', { title: 'Ferry' }).entry;
const ana = addPerson(store, { name: 'Ana', kind: 'editor' });
await setPassword(store, makeLink(store, ana.person.id, null), 'a long password');

const app = buildApp({ password: 'pick-one', store });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.id ? '#' + e.id : ''} ${(e.getAttribute('aria-label') || e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; }).catch(() => '?');
const heard = async (what, act, wait = 2500) => {
  all.length = 0;
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(all)}   [keyboard: ${await where()}]`);
};
const key = (name, wait) => heard(name, () => (fake ? p.keyboard.press(name) : nvda.press(name)), wait);
const title = (t) => console.log(`\n===== ${t}`);

const newPage = '/admin/types/story/entries/new';
const change = `/admin/types/story/entries/${story.id}`;

const variant = (name) => p.evaluate((n) => localStorage.setItem('probe', n), name);
// Leaves words on a form, so the next opening offers them. Everything kept before is cleared first.
const leave = async (path, words) => {
  await variant('');
  await p.goto(base + path);
  await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('sallimmang-words:')).forEach((k) => localStorage.removeItem(k)));
  await p.reload();
  await p.fill('input[name=f_title]', words);
  await p.goto(base + '/admin');
  await sleep(1000);
};
const open = async (what, path, name) => {
  await p.goto(base + '/admin');
  await variant(name);
  await sleep(1500);
  await heard(`${what}, opening`, () => p.goto(base + path), 12000);
  console.log('offer up:', await p.locator('#kept-offer').count());
};

try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  // Ways the offer could be made to be heard, tried from outside.
  await context.addInitScript(() => {
    new MutationObserver((_, seen) => {
      const line = document.getElementById('kept-offer');
      if (!line) return;
      seen.disconnect();
      const how = localStorage.getItem('probe');
      if (how === 'focus') { line.setAttribute('tabindex', '-1'); line.focus(); }
      // Empty first, filled a second later: what a live region needs to be announced.
      if (how === 'late') { const inside = [...line.childNodes]; line.replaceChildren(); setTimeout(() => line.append(...inside), 1000); }
      if (how === 'described') {
        line.querySelector('p').id = 'kept-said';
        const box = document.querySelector('input[name=f_title]');
        box.setAttribute('aria-describedby', 'kept-said');
      }
    }).observe(document, { childList: true, subtree: true });
  });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  p.on('dialog', (d) => void d.accept().catch(() => {}));
  await p.goto(`${base}/admin/login`);
  await p.fill('[name=name]', 'Ana');
  await p.fill('#password', 'a long password');
  await p.press('#password', 'Enter');
  await p.waitForLoadState();
  await sleep(2000);
  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: true } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  title('NEW, as built');
  await leave(newPage, 'Harbour closed');
  await open('new', newPage, '');
  await key('Shift+Tab', 3500);
  await key('Shift+Tab', 3500);
  await open('new again', newPage, '');
  await key('Tab', 3500);

  title('NEW, status filled late (tried)');
  await open('new', newPage, 'late');

  title('NEW after an add, old offer still up: first box has the keyboard');
  await leave(newPage, 'Harbour closed');
  await open('new', newPage, '');
  await p.fill('input[name=f_title]', 'Pier shut');
  await p.getByRole('button', { name: 'Add entry' }).focus();
  await sleep(3000);
  await key('Enter', 12000);
  console.log('offer up:', await p.locator('#kept-offer').count());
  await key('Shift+Tab', 3500);
  await leave(newPage, 'Harbour closed');

  title('NEW, offer takes focus (tried)');
  await open('new', newPage, 'focus');
  await key('Tab', 3500);
  await key('Tab', 3500);
  await key('Tab', 3500);

  title('NEW, first box described by the offer (tried)');
  await open('new', newPage, 'described');

  title('NEW, Throw them away by keyboard');
  await open('new', newPage, '');
  await p.getByRole('button', { name: 'Throw them away' }).focus();
  await sleep(3000);
  await key('Enter', 5000);
  await key('Tab', 3500);

  title('NEW, Get them back by keyboard');
  await leave(newPage, 'Harbour closed');
  await open('new', newPage, '');
  await p.getByRole('button', { name: 'Get them back' }).focus();
  await sleep(3000);
  await key('Enter', 8000);

  title('CHANGE, as built');
  await leave(change, 'Ferry late');
  await open('change', change, '');
  await key('Tab', 3500);
  await key('Tab', 3500);

  title('CHANGE, status filled late (tried)');
  await open('change', change, 'late');

  title('CHANGE, offer takes focus (tried)');
  await open('change', change, 'focus');
  await key('Tab', 3500);
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  await app.close();
}
