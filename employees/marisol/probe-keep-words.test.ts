import { test, type TestContext } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { createEntry, updateEntry } from '../../src/entries.ts';
import { addPerson, makeLink } from '../../src/people.ts';
import { createType, type FieldChange } from '../../src/types.ts';
import { withStore } from '../server.ts';
import { open, press, until } from './chrome.ts';
const field = (label: string, kind: string, more: Partial<FieldChange> = {}): FieldChange => ({ label, kind, required: false, ...more });
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
async function setup(t: TestContext, publishing = false) {
  const path = join(mkdtempSync(join(tmpdir(), 'zz-')), 'data.sqlite');
  const link = withStore(path, (s) => {
    must(createType(s, { label: 'Writer', fields: [field('Name', 'text', { required: true })] }));
    for (let i = 0; i < 260; i++) must(createEntry(s, 'writer', { name: `Writer ${i}` }));
    must(createType(s, { label: 'Story', publishing, fields: [field('Headline', 'text', { required: true }), field('Body', 'text'), field('Story', 'rich_text'), field('Notes', 'long_text'), field('Writer', 'reference', { target: 'writer' }), field('Day', 'date')] } as any));
    return makeLink(s, must(addPerson(s, { name: 'Ana', kind: 'editor' })).person.id, null)!;
  });
  const { page, context } = await open(t, path);
  await page.goto(`/admin/link/${link}`);
  await page.fill('[name=password]', 'a long password'); await page.fill('[name=same]', 'a long password'); await press(page, 'Set password');
  page.on('dialog', (d) => void d.accept());
  const entry = withStore(path, (s) => must(createEntry(s, 'story', { headline: 'Storm', body: 'first' })).entry);
  return { path, page, context, entry };
}
const E = (id: string) => `/admin/types/story/entries/${id}`;
const NEW = '/admin/types/story/entries/new';
const rows = (p: string) => withStore(p, (s) => s.listEntries('story', { limit: 20 }).entries.map((e) => JSON.stringify(e.data)));
const copies = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('sallimmang-words:')).map((k) => { const v = JSON.parse(localStorage.getItem(k)!); return { sent: v.sent, words: v.words.filter(([n]: any) => n.startsWith('f_')) }; }));
const offered = async (page: Page) => { await page.waitForLoadState('load'); await page.waitForTimeout(200); return (await page.locator('#kept-offer').count()) === 1; };
const say = (...a: unknown[]) => console.log('  >>', ...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)));
const words = async (page: Page) => (await page.locator('main').innerText()).slice(0, 500);



const leave = async (page: Page) => { await page.goto('/admin'); };
test('A add saved: not offered. A second one either', async (t) => {
  const { path, page } = await setup(t);
  await page.goto(NEW);
  for (const h of ['Gale', 'Lull']) { await page.fill('[name=f_headline]', h); await press(page, 'Add entry'); say('offered after add (want false)', await offered(page), await copies(page)); }
  say('entries (want 3)', rows(path).length);
});
test('B offline save, Bob saves another box', async (t) => {
  const { path, page, context, entry } = await setup(t);
  await page.goto(E(entry.id)); await page.fill('[name=f_body]', 'one'); await press(page, 'Save entry'); say('after a save (want false)', await offered(page), page.url());
  await page.fill('[name=f_headline]', 'MY TWENTY MINUTES'); await context.setOffline(true);
  await page.getByRole('button', { name: 'Save entry' }).click({ noWaitAfter: true }); await page.waitForTimeout(500); await context.setOffline(false);
  withStore(path, (s) => must(updateEntry(s, 'story', entry.id, 2, { headline: 'Storm', body: 'BOB' })));
  await page.goto(E(entry.id)); say('offered (want true)', await offered(page)); await press(page, 'Get them back'); await press(page, 'Save entry'); say(rows(path), 'offered (want false)', await offered(page));
});
test('C offer up, one letter, Save', async (t) => {
  const { path, page, entry } = await setup(t);
  await page.goto(E(entry.id)); await page.fill('[name=f_notes]', 'MY TWENTY MINUTES'); await leave(page);
  await page.goto(E(entry.id)); await offered(page); await page.fill('[name=f_body]', 'firstx'); await press(page, 'Save entry');
  say('offered (want true)', await offered(page)); await press(page, 'Get them back'); await press(page, 'Save entry'); say(rows(path), 'offered (want false)', await offered(page));
});
test('D formatted text in one go, a pick, a day: kept 1 s later', async (t) => {
  const { page, entry } = await setup(t);
  await page.goto(E(entry.id)); await page.locator('[contenteditable=true]').first().click(); await page.keyboard.insertText('A whole dictated paragraph.'); await page.waitForTimeout(1000); say('text', await copies(page));
  await page.goto(NEW); await page.getByPlaceholder('Type part of a name').fill('Writer 259'); await page.getByRole('button', { name: 'Writer 259' }).first().click(); await page.waitForTimeout(1000); say('pick', await copies(page)); await page.getByRole('button', { name: 'Pick a day' }).click(); await page.keyboard.press('Enter'); await page.waitForTimeout(500); say('day', await page.inputValue('[name=f_day]'), (await copies(page)).map((c) => c.words.at(-1)));
});
test('J publishing: a new entry saved, then the add form', async (t) => {
  const { page } = await setup(t, true);
  for (const b of [/^Save, don't publish$/, /^Publish$/]) { await page.goto(NEW); await page.fill('[name=f_headline]', 'Gale'); const l = page.waitForEvent('load'); await page.locator('form.sheet button:visible', { hasText: b }).last().click(); await l; await offered(page); await page.goto(NEW); say('offered (want false)', await offered(page)); }
});
test('I publishing: save, publish, on an entry that is there', async (t) => {
  const { page, entry, path } = await setup(t, true);
  for (const [b, w] of [["Save, don't publish", 'one'], ['Publish', 'two'], ["Save, don't publish", 'three'], ["Save, don't publish", 'four']] as const) {
    await page.goto(E(entry.id)); await page.fill('[name=f_body]', w); const l = page.waitForEvent('load'); await page.locator('form.sheet button:visible', { hasText: new RegExp('^' + b + '$') }).last().click(); await l;
    say(b, page.url().split('?')[1] ?? '', 'offered', await offered(page), await copies(page));
  }
  say(rows(path));
});
test('K refused, left, back', async (t) => {
  const { page, entry, path } = await setup(t);
  await page.goto(E(entry.id)); await page.fill('[name=f_headline]', ''); await page.fill('[name=f_notes]', 'long words'); await press(page, 'Save entry'); say('refused, offered', await offered(page), (await copies(page)).length);
  await page.goto('/admin'); await page.goto(E(entry.id)); say('offered', await offered(page)); await press(page, 'Get them back'); say(await page.inputValue('[name=f_notes]')); await page.fill('[name=f_headline]', 'x'); await press(page, 'Save entry'); say(rows(path), await copies(page));
});
test('L week, and full storage', async (t) => {
  const { page, entry } = await setup(t);
  await page.goto(E(entry.id)); await page.fill('[name=f_notes]', 'old'); await page.goto('/admin');
  await page.evaluate(() => { const k = Object.keys(localStorage)[0]!; const v = JSON.parse(localStorage.getItem(k)!); v.at = Date.now() - 7.01 * 864e5; localStorage.setItem(k, JSON.stringify(v)); });
  await page.goto(NEW); say('after a week, another form opened:', await copies(page));
  await page.evaluate(() => { let s = 'x'.repeat(1e6); let i = 0; while (s.length > 0) { try { localStorage.setItem('other' + i++, s); } catch { s = s.slice(0, s.length >> 1); } } });
  await page.goto(E(entry.id)); await page.fill('[name=f_notes]', 'full'); await press(page, 'Save entry'); say('full storage, saved:', page.url().split('?')[1]!);
});
test('M two people, one browser, no log out', async (t) => {
  const { page, entry, path, context } = await setup(t);
  await page.goto(E(entry.id)); await page.fill('[name=f_notes]', 'anas'); await page.goto('/admin');
  const link = withStore(path, (s) => makeLink(s, must(addPerson(s, { name: 'Bo', kind: 'editor' })).person.id, null)!);
  await context.clearCookies(); await page.goto(`/admin/link/${link}`); await page.fill('[name=password]', 'a long password'); await page.fill('[name=same]', 'a long password'); await press(page, 'Set password');
  await page.goto(E(entry.id)); say('bo offered', await offered(page), 'ana kept', (await copies(page)).length); await page.fill('[name=f_notes]', 'bos'); await press(page, 'Save entry'); say('after bo saves', await copies(page));
  await context.clearCookies(); await page.goto('/admin/login'); await page.fill('[name=name]', 'Ana'); await page.fill('[name=password]', 'a long password'); await press(page, 'Log in'); await page.goto(E(entry.id)); say('ana, new login: offered', await offered(page), await copies(page));
});
test('N formatted text, then Log out at once', async (t) => {
  const { page, entry } = await setup(t);
  await page.goto(E(entry.id)); await page.locator('[contenteditable=true]').first().click(); await page.keyboard.insertText('secret'); await page.waitForTimeout(600); await page.keyboard.insertText(' more');
  await press(page, 'Log out'); say('left after Log out (want [])', await copies(page));
});
