// node ../../employees/yusra/deleted-walk.mjs <tag>, from inside the clone; mkdir ../shots first
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const tag = process.argv[2] ?? 'now';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  for (const [w, scheme] of [[1100, 'light'], [375, 'light'], [375, 'dark']]) {
    const db = process.env.TMPDIR + '/d-' + Date.now() + '.sqlite';
    execFileSync('node', ['../../employees/yusra/seed-del.mts', db], { env: { ...process.env, REPO: process.cwd() }, stdio: w === 1100 ? 'inherit' : 'ignore' });
    const port = String(3920 + Math.floor(Math.random() * 60));
    const srv = spawn('node', ['src/main.ts'], { env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port, SALLIMMANG_DB: db }, stdio: 'ignore' });
    await new Promise((r) => setTimeout(r, 1200));
    const base = 'http://127.0.0.1:' + port;
    const ctx = await b.newContext({ viewport: { width: w, height: 760 }, colorScheme: scheme });
    const p = await ctx.newPage();
    const loud = w === 1100;
    const wait = async () => { await p.waitForLoadState(); await p.waitForTimeout(400); };
    const shot = async (n) => {
      await p.screenshot({ path: `../shots/${tag}-${n}-${w}${scheme === 'dark' ? '-dark' : ''}.png`, fullPage: true });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) console.log('OVERFLOW', n, w, sw);
      if (loud) console.log('\n##', n, '| title:', await p.title(), '| focus:', await p.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.getAttribute('name') ?? ''} ${(document.activeElement?.textContent ?? '').slice(0, 60)}`), '\n' + (await p.innerText('main')).slice(0, 900));
    };
    const click = async (s) => { await p.click(s); await wait(); };
    const go = async (u) => { await p.goto(base + u); await wait(); };
    await go('/admin/login'); await p.fill('#password', 'pw'); await click('main button');
    await go('/admin/types/recipe/entries'); await shot('list');
    await click('.rows a'); await click('a:has-text("Delete this entry")'); await shot('ask');
    await click('button:has-text("Delete entry")'); await shot('after-delete');
    await go('/admin/types/recipe/entries?q=nothinghere'); await shot('search-none');
    await go('/admin/types/recipe/entries/deleted'); await shot('deleted-list');
    // fits
    await click('.rows a:has-text("Kimchi")'); await shot('one'); const kimchi = p.url();
    const old = await ctx.newPage(); await old.goto(kimchi);
    const oldRemove = await ctx.newPage(); await oldRemove.goto(kimchi + '/remove');
    await click('button:has-text("Bring back")'); await shot('back-fits');
    await old.bringToFront(); await old.click('button:has-text("Bring back")'); await old.waitForTimeout(500); console.log('twice:', (await old.innerText('main')).slice(0, 120));
    await oldRemove.click('button:has-text("Delete for good")'); await oldRemove.waitForTimeout(500); console.log('remove after back:', (await oldRemove.innerText('main')).slice(0, 160));
    await old.close(); await oldRemove.close(); await p.bringToFront();
    // choice gone
    await go('/admin/types/recipe/entries/deleted'); await click('.rows a:has-text("Lemon")'); await shot('tart'); const tart = p.url();
    await click('button:has-text("Bring back")'); await shot('tart-refused');
    await click('button:has-text("Save and bring back")'); await shot('tart-saved');
    // reference deleted
    await go('/admin/types/recipe/entries/deleted'); await click('.rows a:has-text("Dal")'); await shot('dal'); const dal = p.url();
    await click('button:has-text("Bring back")'); await shot('dal-refused');
    // required added
    await go('/admin/types/event/entries'); await shot('event-empty');
    await go('/admin/types/event/entries/deleted'); await click('.rows a'); await click('button:has-text("Bring back")'); await shot('event-refused');
    await click('button:has-text("Save and bring back")'); await shot('event-refused-again');
    // remove for good
    await go('/admin/types/recipe/entries/deleted'); await click('.rows a:has-text("Soup")'); const soup = p.url(); await click('a:has-text("Delete for good")'); await shot('remove-ask');
    const stale = await ctx.newPage(); await stale.goto(soup);
    await click('button:has-text("Delete for good")'); await shot('removed');
    await p.goBack(); await wait(); await shot('back-button');
    await stale.click('button:has-text("Bring back")'); await stale.waitForTimeout(500); console.log('bring after gone:', (await stale.innerText('main')).slice(0, 200)); await stale.close();
    await go(soup.replace(base, '').replace('/deleted', '')); await shot('old-address-gone');
    await go(dal.replace(base, '').replace('/deleted', '')); await shot('old-address-deleted');
    await go('/admin/types/person/entries/deleted'); await shot('many'); await click('a:has-text("Older entries")'); await shot('older');
    await go('/admin/types/recipe'); await shot('type');
    await ctx.close(); srv.kill('SIGINT');
  }
} finally { await b.close(); process.exit(0); }
