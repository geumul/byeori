import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const repo = process.cwd();
const tag = process.argv[2] ?? 'now';
const db = process.env.TMPDIR + '/e-' + Date.now() + '.sqlite';
execFileSync('node', ['../../employees/yusra/seed.mts', db], { env: { ...process.env, REPO: repo }, stdio: 'inherit' });
const port = String(3920 + Math.floor(Math.random()*50));
const srv = spawn('node', ['src/main.ts'], { env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port, SALLIMMANG_DB: db }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const base = 'http://127.0.0.1:' + port;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  for (const [w, scheme] of [[1100, 'light'], [375, 'light'], [1100, 'dark']]) {
    const p = await b.newPage({ viewport: { width: w, height: 760 }, colorScheme: scheme });
    const wait = async () => { await p.waitForLoadState(); await p.waitForTimeout(500); };
    const shot = async (n) => {
      await p.screenshot({ path: `../shots/${tag}-${n}-${w}${scheme === 'dark' ? '-dark' : ''}.png`, fullPage: true });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) console.log('OVERFLOW', n, w, sw);
    };
    await p.goto(base + '/admin/login'); await p.fill('#password', 'pw'); await p.click('main button'); await p.waitForURL(base + '/admin');
    await p.goto(base + '/admin/types/event/entries/new'); await shot('event-add');
    await p.fill('[name=f_date]', 'soon'); await p.click('button:has-text("Add entry")'); await wait(); await shot('event-refused');
    await p.fill('[name=f_title]', 'Winter supper ' + w + scheme); await p.fill('[name=f_date]', '2026-12-24'); await p.click('button:has-text("Add entry")'); await wait(); await shot('added');
    await p.click('#added a'); await wait(); await shot('change');
    await p.goto(base + '/admin/types/person/entries'); await p.click('.rows a'); await wait(); await p.click('a:has-text("Delete this entry")'); await wait(); await shot('delete');
    await p.click('button:has-text("Delete entry")'); await wait(); await shot('pointed');
    await p.close();
  }
} finally { await b.close(); srv.kill('SIGINT'); }
