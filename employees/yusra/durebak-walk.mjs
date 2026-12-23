// Screenshots durebak's pages in each state with a fake sallimmang object. node employees/yusra/durebak-walk.mjs <tag>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const root = '/home/runner/work/byeori/byeori/work';
const repo = process.env.REPO ?? root + '/durebak';
const { buildApp } = await import(repo + '/src/app.ts');
const { Unusable } = await import(repo + '/src/sallimmang.ts');
const out = root + '/shots';
mkdirSync(out, { recursive: true });
const tag = process.argv[2] ?? 'now';
const long = 'Averylongtoolnamewithoutanyspacesatallbecausesomebodypastedaserialnumberinhere';
const people = [{ id: 'ana', name: 'Ana' }, { id: 'ben', name: 'Benedikta Oyelaran-Whitcombe' }];
const t = (id, name, borrowedBy = null, since = null) => ({ id, version: 1, name, borrowedBy, since });
const tools = [t('1', 'Cordless drill'), t('2', 'Hedge trimmer', 'ana', '2026-12-20'), t('3', 'Ladder, 3 m', 'ben', '2025-11-02'),
  t('4', long), t('5', 'Saw', 'ana', null), t('6', '사다리', 'gone-person', '2026-12-23')];
let mode = 'some';
const sallimmang = {
  async people() { if (mode === 'down') throw new Unusable('probe'); return mode === 'none' ? [] : people; },
  async tools() { if (mode === 'down') throw new Unusable('probe'); return mode === 'none' ? [] : tools; },
  async take() { if (mode === 'lost') throw new Unusable('probe'); return { ok: false, why: 'changed', message: '' }; },
  async bringBack() { return { ok: false, why: 'refused', message: 'Since is not a date.' }; },
};
const server = buildApp({ sallimmang, today: () => '2026-12-23', log: () => {} });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const gets = [['nobody', 'some', '/', null], ['shelf', 'some', '/', 'ana'], ['done', 'some', '/?now=2', 'ana'], ['who', 'some', '/who', 'ana'],
  ['empty', 'none', '/', null], ['nopeople', 'none', '/who', null], ['down', 'down', '/', 'ana'], ['lost', 'some', '/nope', null]];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  for (const [w, scheme, forced] of [[1100, 'light'], [375, 'light'], [1100, 'dark'], [375, 'dark'], [320, 'light'], [375, 'light', 'active']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 700 }, colorScheme: scheme, forcedColors: forced ?? 'none' });
    const p = await ctx.newPage();
    p.on('console', (m) => m.type() === 'error' && !/status of (4|5)/.test(m.text()) && console.log('CONSOLE', m.text()));
    const shot = async (name) => {
      await p.screenshot({ path: `${out}/${tag}-${name}-${w}${scheme === 'dark' ? '-dark' : ''}${forced ? '-forced' : ''}.png`, fullPage: true });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) console.log('OVERFLOW', name, w, sw);
    };
    const as = async (me) => { await ctx.clearCookies(); if (me) await ctx.addCookies([{ name: 'person', value: me, url: base }]); };
    for (const [name, m, path, me] of gets) { mode = m; await as(me); await p.goto(base + path); await shot(name); }
    mode = 'some'; await as('ana'); await p.goto(base + '/');
    await p.click('button[aria-label="Take Cordless drill"]'); await p.waitForLoadState(); await shot('refused');
    await p.goto(base + '/'); mode = 'lost';
    await p.click('button[aria-label="Take Cordless drill"]'); await p.waitForLoadState(); await shot('unknown');
    mode = 'some'; await as(null); await p.goto(base + '/who'); await p.click('main button'); await p.waitForLoadState(); await shot('whorefused');
    await ctx.close();
  }
} finally {
  await b.close();
  server.close();
}
console.log('done');
