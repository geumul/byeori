// Run from a sallimmang clone (copy to its root). Times, every state, the pages that ask. Shots in ../walk/.
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { addPerson, makeLink, setPassword } from './src/people.ts';
import { addPublished, addWaiting } from './src/publishing.ts';
import { setTime, TimedPublishing } from './src/timed.ts';
import { chromium } from 'playwright-core';

mkdirSync('../walk', { recursive: true });
const file = join(mkdtempSync(join(tmpdir(), 'tw-')), `d${Date.now()}.sqlite`);
const store = openStore(file);
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const f = (label: string, kind: string, more: object = {}) => ({ label, kind, required: label === 'Title' || label === 'Name', ...more });
must(createType(store, { label: 'Writer', publishing: true, fields: [f('Name', 'text')] }));
must(createType(store, { label: 'Story', publishing: true, fields: [f('Title', 'text'), f('Standfirst', 'text'), f('Writer', 'reference', { target: 'writer' })] }));
const people: Record<string, any> = {};
for (const name of ['Ana', 'Ben']) {
  const p: any = addPerson(store, { name, kind: 'editor' });
  people[name] = p.person ?? p;
  await setPassword(store, makeLink(store, people[name].id, null)!, 'correct horse battery');
}
const ana = { person: people.Ana.id, name: 'Ana' };
const story = (title: string) => must(addWaiting(store, 'story', { title, standfirst: 'The ferry company has put its fares up.' }, undefined, ana)).id as string;
const out = (title: string) => must(addPublished(store, 'story', { title, standfirst: 'A single is £4.00.' }, undefined, ana)).id as string;

const app = buildApp({ password: 'pw', store, logger: false } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const base2 = base;
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
const page = await ctx.newPage();
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
let n = 0;
async function look(name: string, p = page) {
  n++;
  await p.waitForTimeout(500);
  const w = await p.evaluate('document.documentElement.scrollWidth');
  const at = await p.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.id||a.textContent.slice(0,60))})()`);
  const main = (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
  const num = String(n).padStart(2, '0');
  console.log(`--- ${num} ${name}  w=${w} focus=${at}\n  title=${await p.title()}\n  ${main.slice(0, 900)}`);
  await p.screenshot({ path: `../walk/${num}-${name.replace(/\W+/g, '-')}.png`, fullPage: true });
}
const go = async (fn: () => Promise<unknown>) => { const l = page.waitForEvent('load'); await fn(); await l; await page.waitForTimeout(400); };
const button = (name: string) => go(() => page.getByRole('button', { name, exact: true }).last().click());
const open = (path: string, b = base) => page.goto(b + path);
const at = (id: string) => `/admin/types/story/entries/${id}`;

await open('/admin/login');
await page.fill('[name=name]', 'Ana');
await page.fill('[type=password]', 'correct horse battery');
await button('Log in');

// 1: a new one, set for tomorrow, keyboard only on the time page
const storm = story('Storm on the quay');
await open(at(storm));
await look('waiting, no time');
await button('Publish later');
await look('the page that asks when');
await page.keyboard.press('Enter');
await page.waitForTimeout(600);
await look('empty');
await page.fill('[name=f_when]', '2020-01-01 06:00');
await button('Set the time');
await look('past');
await page.fill('[name=f_when]', '9999-12-31 23:59');
await button('Set the time');
await look('never');
await go(() => page.getByRole('link', { name: 'Change the time' }).click());
await look('change the time');
await page.fill('[name=f_when]', '2026-12-26 06:00');
await button('Set the time');
await look('set');
await page.fill('[name=f_standfirst]', 'The ferry company has put its fares up again.');
await button("Save, don't publish");
await look('typo fix at five');
await button('Publish');
await look('publish now instead');
await go(() => page.getByRole('link', { name: /Leave it for/ }).click());
await look('left it');
await button('Take the time off');
await look('taken off');

// 2: an entry that's out, with a change waiting and a time; fix what's published
const fares = out('Ferry fares');
await open(at(fares));
await page.fill('[name=f_standfirst]', 'A single is £4.50 from January.');
await button("Save, don't publish");
await button('Publish later');
await page.fill('[name=f_when]', '2026-12-26 06:00');
await button('Set the time');
await look('out, set');
await go(() => page.getByRole('link', { name: /fix what/i }).click());
await look('fix published, time set');
await page.fill('[name=f_standfirst]', 'A single is £4.20.');
await go(() => page.getByRole('button', { name: /publish|fix/i }).last().click());
await look('after the fix');
await open(at(fares));
await look('out, changed under');

// 3: states somebody finds in the morning
const gone = async (title: string, when: string) => {
  const id = story(title);
  await open(at(id));
  await button('Publish later');
  await page.fill('[name=f_when]', when);
  await button('Set the time');
  return id;
};
const inSeconds = (s: number) => {
  const d = new Date(Math.ceil((Date.now() + s * 1000) / 60000) * 60000);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const late = await gone('Lifeboat crew of the year', '2026-12-26 06:00');
const stuck = await gone('Harbour wall repairs', '2026-12-26 07:00');
// empty the required box: it won't go
await open(at(stuck));
await page.fill('[name=f_title]', '');
await button("Save, don't publish");
await look('required box emptied');
// lists and Writing with times ahead, from the second half
await open('/admin', base2);
await look('377 writing, all ahead');
await open('/admin/types/story/entries', base2);
await look('377 list, all ahead');

// the clock goes past them
await new TimedPublishing(store, (l) => console.log('TICK', l)).look(() => new Date('2026-12-26T07:30:00'));
await open('/admin', base2);
await look('377 writing, after');
await open('/admin/types/story/entries', base2);
await look('377 list, after');
const waits = page.getByRole('link', { name: /Show them|not published/i }).first();
if (await waits.count()) { await go(() => waits.click()); await look('377 what waits'); }
await open(at(late));
await look('went late');
await open(at(stuck));
await look('did not go');
await page.getByRole('button', { name: 'Take the time off' }).focus();
await go(() => page.keyboard.press('Enter'));
await look('put away');
await open('/admin');
await look('writing after put away');
await open(at(stuck));
await open(at(fares));
await look('fares did not go');

// dark, the refused one
await page.emulateMedia({ colorScheme: 'dark' });
await look('fares did not go, dark');
await page.emulateMedia({ colorScheme: 'light' });

// the pages that ask, on the second half
const herring = out('Herring festival');
await open(at(herring));
await page.fill('[name=f_standfirst]', 'Moved to May.');
await button("Save, don't publish");
await button('Publish later');
await page.fill('[name=f_when]', '2026-12-27 06:00');
await button('Set the time');
await open(at(herring), base2);
const ask = page.getByRole('link', { name: /Unpublish/ }).or(page.getByRole('button', { name: /Unpublish/ })).first();
await go(() => ask.click());
await look('377 unpublish asks');


// Back after setting, and after taking off
const back = story('Regatta');
await open(at(back));
await button('Publish later');
await page.fill('[name=f_when]', '2026-12-28 06:00');
await button('Set the time');
await page.goBack(); await page.waitForTimeout(600);
await look('back after set');
await page.fill('[name=f_when]', '2026-12-29 06:00');
await button('Set the time');
await look('set again from the old page');
// an old entry page, pressed after the time changed elsewhere
await open(at(back));
const other = await ctx.newPage();
await other.goto(base + at(back));
await button('Take the time off');
await other.getByRole('button', { name: 'Take the time off' }).click(); await other.waitForTimeout(800);
await look('old page takes off', other);
await open(at(back));
await button('Publish later');
await page.fill('[name=f_when]', '2026-12-28 06:00');
await button('Set the time');
await open(at(back), base2);
await go(() => page.getByRole('link', { name: /Delete this/ }).or(page.getByRole('button', { name: /Delete this/ })).first().click());
await look('377 delete asks');
await open(at(herring), base2);
await go(() => page.getByRole('link', { name: /Throw away/ }).or(page.getByRole('button', { name: /Throw away/ })).first().click());
await look('377 throw away asks');
const boss = await browser.newContext({ viewport: { width: 375, height: 800 } });
const b = await boss.newPage();
await b.goto(base2 + '/admin/login');
await b.fill('[type=password]', 'pw');
await b.getByRole('button', { name: 'Log in' }).click(); await b.waitForTimeout(800);
await b.goto(base2 + '/admin/people/' + people.Ana.id); await b.waitForTimeout(500);
await look('377 Ana before taken out', b);
const out1 = b.getByRole('link', { name: /Take out Ana/ }).or(b.getByRole('button', { name: /Take out Ana/ })).first();
await out1.click(); await b.waitForTimeout(800);
await look('377 take Ana out', b);
await browser.close();
await app.close();
process.exit(0);
