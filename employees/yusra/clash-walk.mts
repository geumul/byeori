import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { chromium, type Page } from 'playwright-core';

mkdirSync('../walk', { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'cw-'));
const img = async (name: string, color: string) => {
  const path = join(dir, name);
  await sharp({ create: { width: 800, height: 500, channels: 3, background: color } }).jpeg().toFile(path);
  return path;
};
const red = await img('red.jpg', '#b33');
const green = await img('green.jpg', '#3a5');
const blue = await img('blue.jpg', '#35b');

const store = openStore(join(dir, 'd.sqlite'));
createType(store, {
  label: 'Recipe',
  fields: [
    { label: 'Title', kind: 'text', required: true },
    { label: 'Meal', kind: 'choice', choices: [{ label: 'Lunch' }, { label: 'Dinner' }, { label: 'Snack' }] },
    { label: 'Steps', kind: 'long_text' },
    { label: 'Photo', kind: 'picture' },
    { label: 'Minutes', kind: 'number' },
    { label: 'Cooked on', kind: 'date' },
  ],
});
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base });
ctx.setDefaultTimeout(10_000);
const me = await ctx.newPage();
const them = await ctx.newPage();

let n = 0;
async function look(name: string, p: Page = me) {
  n++;
  const w = await p.evaluate('document.documentElement.scrollWidth');
  const f = await p.evaluate(`(()=>{const a=document.activeElement; return a===document.body?'body':a.tagName+' '+(a.id||a.name||a.textContent.trim().slice(0,60))})()`);
  const state = await p.evaluate(`(()=>{
    const out=[];
    for (const e of document.querySelectorAll('main form [name]')) {
      if (e.type==='hidden') continue;
      if (e.type==='radio') { if (e.name.startsWith('pick_')) out.push(e.name+'='+e.value+(e.checked?' [x]':' [ ]')); continue; }
      if (e.tagName!=='BUTTON') out.push(e.name+'='+JSON.stringify(e.type==='file'?'(file)':e.value)+(e.getAttribute('aria-describedby')?' d:'+e.getAttribute('aria-describedby').split(' ').map(i=>document.getElementById(i)?.innerText).filter(t=>/Changed by/.test(t||'')).join(''):''));
    }
    return out.join('\\n');
  })()`);
  const main = (await p.locator('main').innerText()).replace(/\n+/g, ' | ');
  console.log(`--- ${n} ${name}  w=${w} focus=${f}\n${main.slice(0, 1500)}\n${state}`);
  await p.screenshot({ path: `../walk/${String(n).padStart(2, '0')}.png`, fullPage: true });
}
const loaded = async (p: Page, act: () => Promise<unknown>) => {
  const l = p.waitForEvent('load');
  await act();
  await l;
  await p.waitForTimeout(300);
};
const press = (p: Page, button: string) => loaded(p, () => p.getByRole('button', { name: button, exact: true }).click());

await me.goto('/admin/login');
await me.fill('[type=password]', 'pw');
await press(me, 'Log in');

async function make(title: string) {
  await me.goto('/admin/types/recipe/entries/new');
  await me.getByLabel('Title').fill(title);
  await me.getByLabel('Meal').selectOption({ label: 'Lunch' });
  await me.getByLabel('Steps').fill('Soak the lentils.\nBoil them.');
  await me.locator('input[type=file]').setInputFiles(red);
  await me.getByLabel(/Describe|description|words/i).first().fill('red pot').catch((e) => console.log('no desc box', e.message.slice(0, 80)));
  await me.getByLabel('Minutes').fill('30');
  await press(me, 'Add entry');
  const id = new URL(me.url()).searchParams.get('added')!;
  return `/admin/types/recipe/entries/${id}`;
}

// Where Tab goes from here, up to the named thing.
async function tabTo(want: string, p: Page = me, back = false) {
  const trail: string[] = [];
  for (let i = 0; i < 40; i++) {
    await p.keyboard.press(back ? 'Shift+Tab' : 'Tab');
    const at = (await p.evaluate(`(()=>{const a=document.activeElement; return a.tagName+' '+(a.name?a.name+(a.type==='radio'?':'+a.value:''):a.textContent.trim().slice(0,30))})()`)) as string;
    trail.push(at);
    if (at.includes(want)) return trail;
  }
  console.log('never got to', want, trail);
  return trail;
}

// ---- 1. everything clashes, answered one at a time, keyboard only
const url = await make('Dal');
await me.goto(url);
await them.goto(url);
await them.getByLabel('Title').fill('Daal');
await them.getByLabel('Meal').selectOption({ label: 'Dinner' });
await them.getByLabel('Steps').fill('Soak the lentils overnight.\nBoil them.');
await them.locator('input[type=file]').setInputFiles(green);
await them.getByLabel('Minutes').fill('45');
await press(them, 'Save entry');
await me.getByLabel('Title').fill('Dhal');
await me.getByLabel('Meal').selectOption({ label: 'Snack' });
await me.getByLabel('Steps').fill('Soak the lentils.\nBoil them slowly.');
await me.locator('input[type=file]').setInputFiles(blue);
await me.getByLabel('Cooked on').fill('2026-12-20');
await press(me, 'Save entry');
await look('first clash screen');

console.log('tab to first pick', await tabTo('pick_title'));
await me.keyboard.press('Space');
await look('title picked, before Enter');
await loaded(me, () => me.keyboard.press('Enter'));
await look('after answering title only (Enter on the radio)');

console.log('tab to meal pick', await tabTo('pick_meal'));
await me.keyboard.press('Space');
await me.keyboard.press('ArrowDown');
await loaded(me, () => me.keyboard.press('Enter'));
await look('meal answered theirs');

console.log('tab to steps pick', await tabTo('pick_steps'));
await me.keyboard.press('Space');
await loaded(me, () => me.keyboard.press('Enter'));
await look('steps answered yours');

console.log('tab to photo pick', await tabTo('pick_photo'));
await me.keyboard.press('Space');
await me.keyboard.press('ArrowDown');
await loaded(me, () => me.keyboard.press('Enter'));
await look('photo answered theirs: saved page');
await me.goto(url);
await look('the entry now');

// ---- 2. only they changed the picture and a field; a second re-show; Update the lists
const url2 = await make('Kimchi');
await me.goto(url2);
await them.goto(url2);
await them.getByLabel('Title').fill('Kimchi jjigae');
await them.locator('input[type=file]').setInputFiles(green);
await them.getByLabel('Minutes').fill('45');
await press(them, 'Save entry');
await me.getByLabel('Title').fill('Kimchi stew');
await press(me, 'Save entry');
await look('theirs-only picture and minutes');
await press(me, 'Save entry');
await look('saved again, nothing picked');
const update = me.getByRole('button', { name: /Update the lists/ });
if (await update.count()) { await loaded(me, () => update.click()); await look('after Update the lists'); await press(me, 'Save entry'); await look('save after Update'); }
await me.locator('input[name=pick_title][value=yours]').check();
await press(me, 'Save entry');
await look('picked yours: saved page');

// ---- 3. I remove the picture, they swapped it
const url3 = await make('Rasam');
await me.goto(url3);
await them.goto(url3);
await them.locator('input[type=file]').setInputFiles(green);
await them.getByLabel('Title').fill('Rasam');
await press(them, 'Save entry');
await me.getByLabel(/Remove this picture/).check();
await press(me, 'Save entry');
await look('I removed, they swapped');
await me.locator('input[name=pick_photo][value=theirs]').check();
await press(me, 'Save entry');
await look('picked theirs');
await me.goto(url3);
await look('entry 3 now');

await browser.close();
await app.close();
