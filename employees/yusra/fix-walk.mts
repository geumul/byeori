import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { addPerson, makeLink, setPassword } from './src/people.ts';
import { chromium, type Page, type Browser } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'fx-')), 'd.sqlite'));
createType(store, { label: 'Article', publishing: true, fields: [
  { label: 'Title', kind: 'text', required: true },
  { label: 'Standfirst', kind: 'text' },
  { label: 'Body', kind: 'rich_text' },
] } as any);
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const who = async (name: string) => {
    const made = addPerson(store, { name, kind: 'editor' }) as any;
    const person = made.person ?? made;
    const link = makeLink(store, person.id, null)!;
    await setPassword(store, link, 'a long password');
    const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base });
    const p = await ctx.newPage();
    p.setDefaultTimeout(10_000);
    await p.goto('/admin/login');
    await p.fill('[name=name]', name); await p.fill('[name=password]', 'a long password');
    await Promise.all([p.waitForEvent('load'), p.getByRole('button', { name: 'Log in' }).click()]);
    return p;
  };
  const ana = await who('Ana'), ben = await who('Ben');
  let n = 0;
  const look = async (name: string, p: Page) => {
    n++;
    const w = await p.evaluate('document.documentElement.scrollWidth');
    const main = (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
    console.log(`--- ${n} ${name} w=${w}\n${main.slice(0, 1200)}`);
    await p.screenshot({ path: `../walk/f${String(n).padStart(2, '0')}.png`, fullPage: true });
  };
  const press = async (p: Page, b: string) => {
    await Promise.all([p.waitForEvent('load'), p.getByRole('button', { name: b, exact: true }).click()]);
    await p.waitForTimeout(400);
  };
  await ben.goto('/admin/types/article/entries/new');
  await ben.getByLabel('Title').fill('Ferry fares go up');
  await ben.getByLabel('Standfirst').fill('A single is £45 from January.');
  await press(ben, 'Publish');
  await look("after first publish", ben);
  const url = (await ben.getByRole('link', { name: 'Open it' }).getAttribute('href'))!.split('?')[0]!;
  await ana.goto(url);
  await look("ana opens", ana);
  await ana.getByLabel("Standfirst").fill('A single is £45 from January, and the harbour master says the last boat is');
  await press(ana, "Save, don't publish");
  await ben.goto(url);
  await look('Ben entry page with something waiting', ben);
  await ben.getByRole('link', { name: "fix what's published" }).click(); await ben.waitForLoadState(); await ben.waitForTimeout(300);
  await look('fix page', ben);
  await ben.getByLabel('Standfirst').fill('A single is £4.50 from January.');
  await press(ben, 'Publish the fix');
  await look('after fix', ben);
  await ana.goto(url);
  await look('Ana looks', ana);
  await press(ana, 'Publish');
  await look('Ana publishes: clash', ana);
  // unpublished meanwhile
  await ben.goto(url + '/published');
  await ben.getByLabel('Title').fill('Ferry fares go up in January');
  await ana.goto(url + '/unpublish');
  await press(ana, 'Unpublish');
  await press(ben, 'Publish the fix');
  await look('unpublished meanwhile', ben);
} catch (e) { console.log(e); }
finally { await browser.close(); await app.close(); process.exit(0); }
