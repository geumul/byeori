import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from './src/app.ts';
import { openStore } from './src/store.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { chromium } from 'playwright-core';

const store = openStore(join(mkdtempSync(join(tmpdir(), 'w-')), 'd.sqlite'));
const must = (r: any) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const f = (label: string, kind: string, required = false, more: object = {}) => ({ label, kind, required, ...more });
must(createType(store, { label: 'Article', publishing: true, fields: [f('Title', 'text', true), f('Summary', 'long_text'), f('Body', 'long_text'), f('Date', 'date'), f('Photo', 'picture')] } as any));
must(createType(store, { label: 'Person', fields: [f('Name', 'text', true)] }));
must(createType(store, { label: 'Event', fields: [f('Title', 'text', true), f('Date', 'date', true)] }));
const app = buildApp({ password: 'pw', store } as any);
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
let n = 0;
const mk = async (opts: any = {}) => { const c = await browser.newContext({ viewport: { width: 375, height: 800 }, baseURL: base, ...opts }); return c.newPage(); };
async function look(name: string, p: any) {
  n++;
  const w = await p.evaluate('document.documentElement.scrollWidth');
  const main = (await p.locator('body').innerText()).replace(/\n+/g, ' | ');
  console.log(`--- ${n} ${name} w=${w}\n${main.slice(0, 700)}`);
  await p.screenshot({ path: `../walk/${String(n).padStart(2, '0')}-${name}.png`, fullPage: true });
}
const press = async (button: string, p: any) => { const l = p.waitForEvent('load'); await p.getByRole('button', { name: button, exact: true }).click(); await l; await p.waitForTimeout(300); };
const tabs = async (p: any, count: number) => { const out = []; await p.locator('body').click({ position: { x: 1, y: 700 } }); for (let i = 0; i < count; i++) { await p.keyboard.press('Tab'); out.push(await p.evaluate(`(()=>{const a=document.activeElement; const r=a.getBoundingClientRect(); return (a.textContent||a.name||a.tagName).trim().replace(/\\s+/g,' ').slice(0,30)+' ['+Math.round(r.width)+'x'+Math.round(r.height)+']'})()`)); } console.log('tabs', out.join(' / ')); };
try {
  const owner = await mk();
  await owner.goto('/admin/login'); await owner.fill('[type=password]', 'pw'); await press('Log in', owner);
  await owner.goto('/admin/people');
  await owner.fill('[name=name]', 'Ana'); await owner.check('#kind_owner'); await press('Add and make a link', owner);
  const l1 = await owner.inputValue('#link');
  await owner.goto('/admin/people');
  await owner.fill('[name=name]', 'Bo'); await press('Add and make a link', owner);
  const l2 = await owner.inputValue('#link');
  for (const [who, link, scheme] of [['Ana', l1, 'light'], ['Bo', l2, 'light']] as const) {
    const p = await mk();
    await p.goto(new URL(link).pathname); await p.fill('#password', 'a long password'); await p.fill('#same', 'a long password'); await press('Set password', p);
    await p.goto('/admin'); await look(`${who}-writing-375`, p); await tabs(p, 14);
    const d = await mk({ viewport: { width: 1100, height: 800 }, colorScheme: 'dark', storageState: await p.context().storageState() });
    await d.goto('/admin'); await look(`${who}-writing-dark`, d);
    await p.goto('/admin/setup'); await look(`${who}-setup-375`, p);
    if (who === 'Ana') {
      await tabs(p, 16);
      await d.goto('/admin/setup'); await look(`${who}-setup-dark`, d);
      await p.goto('/admin/people'); await look('people', p);
      await p.goto('/admin/tokens'); await look('tokens', p);
    }
  }
  // five kinds
  must(createType(store, { label: 'Recipe of the very long name indeed with many words', fields: [f('Title', 'text', true)] }));
  must(createType(store, { label: 'Pneumonoultramicroscopicsilicovolcanoconiosisreport', fields: [] }));
  must(createEntry(store, 'person', { name: 'Zed' }));
  const p = await mk();
  await p.goto('/admin/login'); await p.fill('#name', 'Ana'); await p.fill('#password', 'a long password'); await press('Log in', p);
  await p.goto('/admin'); await look('five-writing-375', p); await tabs(p, 16);
  console.log(await p.evaluate(`[...document.querySelectorAll('main a')].map(a=>{const r=a.getBoundingClientRect();return a.textContent.trim().slice(0,20)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' @'+Math.round(r.x)+','+Math.round(r.y)}).join('\\n')`));
  await p.goto('/admin/setup'); await look('five-setup-375', p);
  const d = await mk({ viewport: { width: 1100, height: 800 }, storageState: await p.context().storageState() });
  await d.goto('/admin'); await look('five-writing-wide', d);
  await d.goto('/admin/setup'); await look('five-setup-wide', d);
  await p.fill('input[type=search]', 'Zed').catch(()=>{}); await p.goto('/admin'); await p.fill('input[type=search]', 'Zed'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); await look('search', p);
} finally { await browser.close(); await app.close(); process.exit(0); }
