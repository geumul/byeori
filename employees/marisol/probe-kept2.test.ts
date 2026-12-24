import { test, type TestContext } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { createEntry } from '../../src/entries.ts';
import { addPerson, makeLink } from '../../src/people.ts';
import { createType } from '../../src/types.ts';
import { withStore } from '../server.ts';
import { open, press } from './chrome.ts';
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
async function setup(t: TestContext) {
  const path = join(mkdtempSync(join(tmpdir(), 'zz-')), 'data.sqlite');
  const link = withStore(path, (s) => {
    must(createType(s, { label: 'Story', fields: [{ label: 'Headline', kind: 'text', required: true }, { label: 'Body', kind: 'rich_text', required: false }, { label: 'Notes', kind: 'long_text', required: false }] } as any));
    return makeLink(s, must(addPerson(s, { name: 'Ana', kind: 'editor' })).person.id, null)!;
  });
  const { page, context } = await open(t, path);
  await page.goto(`/admin/link/${link}`);
  await page.fill('[name=password]', 'a long password'); await page.fill('[name=same]', 'a long password'); await press(page, 'Set password');
  page.on('dialog', (d) => void d.accept());
  const entry = withStore(path, (s) => must(createEntry(s, 'story', { headline: 'Storm' })).entry);
  return { path, page, context, entry };
}
const NEW = '/admin/types/story/entries/new';
const E = (id: string) => `/admin/types/story/entries/${id}`;
const n = (p: string) => withStore(p, (s) => s.listEntries('story', { limit: 20 }).entries.map((e) => JSON.stringify(e.data)));
const offer = async (page: Page) => { await page.waitForLoadState('load'); await page.waitForTimeout(200); const o = page.locator('#kept-offer'); return (await o.count()) ? (await o.innerText()).replace(/\n+/g, ' | ') : 'none'; };
const kept = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('sallimmang-words:')).map((k) => { const v = JSON.parse(localStorage.getItem(k)!); return [k.slice(17), v.sent, v.words.filter(([x]: any) => x.startsWith('f_') && true).map((w: any) => w[1]).join('/')]; }));
const say = (...a: unknown[]) => console.log('  >>', ...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)));
test('O offer ignored, twenty more minutes typed, tab dies', async (t) => {
  const { page, context } = await setup(t);
  await page.goto(NEW); await page.fill('[name=f_headline]', 'OLD'); await page.close();
  const two = await context.newPage(); await two.goto(NEW); say('offer', await offer(two));
  await two.fill('[name=f_headline]', 'NEW ONE'); await two.fill('[name=f_notes]', 'TWENTY MORE MINUTES'); await two.waitForTimeout(500); say('kept', await kept(two)); await two.close();
  const three = await context.newPage(); await three.goto(NEW); say('kept after', await kept(three), await offer(three));
});
test('P an add that arrived, page after it never seen', async (t) => {
  const { page, path } = await setup(t);
  await page.goto(NEW); await page.fill('[name=f_headline]', 'Gale');
  await page.route('**/*added=*', (r) => r.abort());
  await page.getByRole('button', { name: 'Add entry' }).click({ noWaitAfter: true }); await page.waitForTimeout(700); await page.unroute('**/*added=*');
  say('in', n(path)); await page.goto(NEW); say('offer', await offer(page), await kept(page));
  await press(page, 'Get them back'); say((await page.locator('main').innerText()).slice(0, 200)); await press(page, 'Add entry'); say((await page.locator('main').innerText()).slice(0, 400)); say(n(path));
});
test('W login ended, Save', async (t) => {
  const { page, path, context, entry } = await setup(t);
  await page.goto(E(entry.id)); await page.fill('[name=f_notes]', 'LONG WORDS'); await context.clearCookies(); await press(page, 'Save entry'); say(page.url(), (await page.locator('main').innerText()).slice(0, 200), await kept(page));
  await page.goto('/admin/login'); await page.fill('[name=name]', 'Ana'); await page.fill('[name=password]', 'a long password'); await press(page, 'Log in'); await page.goto(E(entry.id)); say(await offer(page)); await press(page, 'Get them back'); await press(page, 'Save entry'); say(n(path), await offer(page));
});
test('X tab open first, only Saved, other tab typed', async (t) => {
  const { page, context, entry } = await setup(t);
  await page.goto(E(entry.id)); const two = await context.newPage(); await two.goto(E(entry.id));
  await page.fill('[name=f_notes]', 'LONG WORDS'); say(await kept(page));
  await two.locator('[contenteditable=true]').first().click(); await two.locator('[name=f_headline]').click(); say('after a click in and out', await kept(page));
  await press(two, 'Save entry'); say('after an unchanged Save there', await kept(page));
});
test('Y add, Back, leave', async (t) => {
  const { page, path } = await setup(t);
  await page.goto(NEW); await page.fill('[name=f_headline]', 'Gale'); await press(page, 'Add entry'); await page.goBack({ waitUntil: 'commit' }); await page.waitForTimeout(500); say('headline', await page.inputValue('[name=f_headline]'), await kept(page));
  await page.goto('/admin'); await page.goto(NEW); say(await offer(page), n(path));
});
