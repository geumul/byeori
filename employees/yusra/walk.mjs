// Screenshots of the admin at 1100, 375 and dark, with seeded data. First: clone to work/sallimmang, npm ci;
// mkdir -p $TMPDIR/pw && (cd $TMPDIR/pw && npm init -y && npm i playwright-core@1); mkdir -p work/shots.
// Then: node employees/yusra/walk.mjs <tag>. Server and browser must be in one command (sandbox).
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const root = '/home/runner/work/byeori/byeori/work';
const repo = process.env.REPO ?? root + '/sallimmang';
const out = root + '/shots';
const tag = process.argv[2] ?? 'now';
const db = process.env.TMPDIR + '/shoot-' + Date.now() + '.sqlite';
execFileSync('node', ['/home/runner/work/byeori/byeori/employees/yusra/seed.mts', db], { env: { ...process.env, REPO: repo }, stdio: 'inherit' });
const srv = spawn('node', ['src/main.ts'], { cwd: repo, env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: '3911', SALLIMMANG_DB: db }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const base = 'http://127.0.0.1:3911';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  for (const [w, scheme] of [[1100, 'light'], [375, 'light'], [1100, 'dark']]) {
    const p = await b.newPage({ viewport: { width: w, height: 760 }, colorScheme: scheme });
    const errors = []; p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const shot = async (n) => {
      await p.screenshot({ path: `${out}/${tag}-${n}-${w}${scheme === 'dark' ? '-dark' : ''}.png`, fullPage: true });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) console.log('OVERFLOW', n, w, sw);
    };
    await p.goto(base + '/admin/login'); await shot('login');
    await p.fill('#password', 'pw'); await p.click('main button');
    await p.waitForURL(base + '/admin');
    await shot('home');
    await p.goto(base + '/admin/types/recipe/entries'); await shot('list');
    await p.goto(base + '/admin/types/recipe/entries/new'); await shot('add');
    await p.click('button:has-text("Add entry")'); await p.waitForLoadState(); await shot('refused');
    await p.goto(base + '/admin/types/recipe'); await shot('type');
    await p.goto(base + '/admin/tokens'); await shot('tokens');
    if (errors.length) console.log(errors.slice(0, 5));
    await p.close();
  }
} finally { await b.close(); srv.kill('SIGINT'); }
