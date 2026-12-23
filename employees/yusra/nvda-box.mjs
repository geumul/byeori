// What NVDA says on the clash screen (sallimmang#202) and the entry form's refusal (#205). Prints, judges nothing.
// env: REPO, SCRATCH, FAKE_NVDA=1 for a dry run on Linux.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';

const fake = process.env.FAKE_NVDA;
const none = async () => {};
const { nvda, windowsActivate } = fake
  ? { nvda: { start: none, stop: none, next: none, press: none, clearSpokenPhraseLog: none, spokenPhraseLog: async () => ['(fake)'] }, windowsActivate: none }
  : await import('@guidepup/guidepup');
const scratch = process.env.SCRATCH;
const all = [];
if (!fake) {
  const { NVDAClient } = createRequire(import.meta.url)('./node_modules/@guidepup/guidepup/lib/windows/NVDA/NVDAClient.js');
  const emit = NVDAClient.prototype.emit;
  NVDAClient.prototype.emit = function (event, ...rest) {
    if (event === 'speak') all.push(rest[0]);
    return emit.call(this, event, ...rest);
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, fake ? 50 : ms));
const base = 'http://127.0.0.1:3101';
const server = spawn(process.execPath, ['src/main.ts'], { cwd: process.env.REPO, stdio: 'ignore',
  env: { ...process.env, PORT: '3101', SALLIMMANG_PASSWORD: 'pick-one', SALLIMMANG_DB: join(scratch, `nvda-${Date.now()}.sqlite`) } });
for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); if (await fetch(`${base}/admin/login`).then((r) => r.ok, () => false)) break; }
const browser = await chromium.launch(fake
  ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }
  : { channel: 'chrome', headless: false, args: ['--force-renderer-accessibility', '--start-maximized'] });
let p;
const where = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.name ? ' ' + e.name : ''}${e.type === 'radio' ? ':' + e.value : ''} ${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`; });
const said = async (what, act, wait = 1500) => {
  await nvda.clearSpokenPhraseLog();
  await act();
  await sleep(wait);
  console.log(`${what}: ${JSON.stringify(await nvda.spokenPhraseLog())}   [keyboard: ${await where()}]`);
};
const button = (name) => p.getByRole('button', { name, exact: true }).press('Enter');
const submit = async (what, name) => {
  await p.getByRole('button', { name, exact: true }).focus();
  await sleep(3000);
  all.length = 0;
  await (fake ? p.keyboard.press('Enter') : nvda.press('Enter'));
  await sleep(10000);
  console.log(`${what}, everything spoken in 10 s: ${JSON.stringify(all)}   [keyboard: ${await where()}]`);
};
const key = (name, wait) => said(name, () => (fake ? p.keyboard.press(name) : nvda.press(name)), wait);
const down = async (n) => {
  await nvda.press('Control+Home');
  await sleep(1000);
  for (let i = 1; i <= n; i++) await said(`down ${i}`, () => nvda.next(), 1200);
};
const tabTo = async (name, value) => {
  for (let i = 0; i < 12; i++) {
    await key('Tab');
    if (await p.evaluate(([n, v]) => document.activeElement.name === n && (!v || document.activeElement.value === v), [name, value])) return;
  }
  console.log('never got to', name);
};
try {
  const context = await browser.newContext(fake ? {} : { viewport: null });
  p = await context.newPage();
  p.setDefaultTimeout(20_000);
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'pick-one');
  await p.press('#password', 'Enter');
  await p.waitForSelector('text=Make a type');
  const F = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
  writeFileSync(join(scratch, 'types.json'), JSON.stringify({ sallimmang: 8, types: [
    { key: 'article', label: 'Article', fields: [F('title', 'Title', 'text', { required: true }), F('body', 'Body', 'rich_text', { required: true }), F('byline', 'Byline', 'text')] }] }));
  await p.goto(`${base}/admin/load-types`);
  await p.setInputFiles('input[type=file]', join(scratch, 'types.json'));
  await p.locator('main button').press('Enter');
  await button('Load');
  await p.waitForSelector('text=Loaded.');
  const newPage = `${base}/admin/types/article/entries/new`;
  await p.goto(newPage);
  await p.getByLabel('Title').fill('Pier');
  const box = () => p.getByRole('textbox', { name: /^Body/ });
  await box().click();
  for (const [tool, words] of [['Heading', 'The pier'], [null, 'It is new and open.'], ['List', 'steel']]) {
    if (tool) await p.getByRole('button', { name: tool, exact: true }).click();
    await p.keyboard.type(words);
    await p.keyboard.press('Enter');
  }
  await p.keyboard.type('timber');
  await p.keyboard.press('Enter');
  await p.keyboard.press('Enter');
  await p.getByRole('button', { name: 'Quote', exact: true }).click();
  await p.keyboard.type('said');
  await button('Add entry');
  await p.waitForSelector('main [role=status]');
  await p.goto(`${base}/admin/types/article/entries`);
  const change = base + await p.getByRole('link', { name: /Pier/ }).first().getAttribute('href');

  await nvda.start({ settings: { virtualBuffers: { autoSayAllOnPageLoad: false } } });
  await p.bringToFront();
  await windowsActivate('chrome.exe', 'Google Chrome');
  await sleep(3000);

  console.log('\n===== TAB from Title to the box');
  await p.goto(change);
  await sleep(2000);
  await p.getByLabel('Title').focus();
  await sleep(1500);
  for (let i = 0; i < 9; i++) await key('Tab');
  console.log('\n===== arrows in the box');
  await key('Control+Home');
  for (let i = 0; i < 6; i++) await key('ArrowDown');
  console.log('\n===== Shift+Tab back to the buttons, press one');
  await key('Shift+Tab');
  await key('Shift+Tab');
  await key('Enter', 2500);
  console.log('\n===== Bold in the box');
  await box().focus();
  await sleep(1000);
  await key('Control+b', 2000);
  await key('Control+b', 2000);
  console.log('\n===== link row');
  await p.getByRole('button', { name: 'Link', exact: true }).focus();
  await sleep(1500);
  await key('Enter', 2500);
  await p.keyboard.type('a.example');
  await sleep(2000);
  await key('Enter', 4000);
  await key('Escape', 2500);
  console.log('\n===== paste');
  await box().focus();
  await sleep(1500);
  await key('Control+End');
  await said('paste', () => p.evaluate(() => {
    const data = new DataTransfer();
    data.setData('text/html', '<p>one <s>two three</s></p><p><img src="x"></p><table><tr><td>a</td></tr></table>');
    document.querySelector('.box').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  }), 6000);
  console.log('\n===== browse mode through the page');
  await p.goto(change);
  await sleep(2000);
  await down(24);
  console.log('\n===== add with an empty body');
  await p.goto(newPage);
  await p.getByLabel('Title').fill('Empty');
  await submit('after Add', 'Add entry');
  await key('Tab', 2500);
  await key('Enter', 3000);
  console.log('\n===== clash');
  await p.goto(change);
  const them = await context.newPage();
  await them.goto(change);
  await them.getByRole('textbox', { name: /^Body/ }).locator('p').first().click();
  await them.keyboard.press('End');
  await them.keyboard.type(' Theirs.');
  await them.getByRole('button', { name: 'Save entry' }).press('Enter');
  await them.waitForSelector('main [role=status]');
  await them.close();
  await p.bringToFront();
  await box().locator('p').first().click();
  await p.keyboard.press('End');
  await p.keyboard.type(' Mine.');
  await submit('after Save', 'Save entry');
  for (let i = 0; i < 14; i++) await key('Tab');
} catch (e) {
  console.log('STOPPED', e.stack);
  process.exitCode = 1;
} finally {
  await nvda.stop().catch((e) => console.log('stop:', e.message));
  await browser.close();
  server.kill();
}
