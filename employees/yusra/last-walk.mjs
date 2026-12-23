// Tokens, purge, load-type and delete pages at 1100, 375 and dark. Run from inside the clone: node ../../employees/yusra/last-walk.mjs <tag>
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const repo = process.cwd();
const tag = process.argv[2] ?? 'now';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  let n = 0;
  for (const [w, scheme] of [[1100, 'light'], [375, 'light'], [1100, 'dark']]) {
    const db = process.env.TMPDIR + '/l-' + Date.now() + '.sqlite';
    execFileSync('node', ['../../employees/yusra/seed.mts', db], { env: { ...process.env, REPO: repo }, stdio: 'inherit' });
    const port = String(3960 + n++);
    const srv = spawn('node', ['src/main.ts'], { env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port, SALLIMMANG_DB: db }, stdio: 'ignore' });
    await new Promise((r) => setTimeout(r, 1500));
    const base = 'http://127.0.0.1:' + port;
    const p = await b.newPage({ viewport: { width: w, height: 760 }, colorScheme: scheme });
    const wait = async () => { await p.waitForLoadState(); await p.waitForTimeout(500); };
    const shot = async (name) => {
      await p.screenshot({ path: `../shots/${tag}-${name}-${w}${scheme === 'dark' ? '-dark' : ''}.png`, fullPage: true });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) console.log('OVERFLOW', name, w, sw);
    };
    await p.goto(base + '/admin/login'); await p.fill('#password', 'pw'); await p.click('main button'); await p.waitForURL(base + '/admin');
    await p.goto(base + '/admin/tokens'); await shot('tokens-none');
    await p.fill('#token_name', 'website'); await p.check('#type_recipe'); await p.check('#type_person'); await p.click('button:has-text("Make token")'); await wait(); await shot('tokens-made');
    await p.fill('#token_name', 'a-very-long-token-name-with-no-spaces-at-all-for-the-narrow-screen'); await p.check('#access_write'); await p.check('#type_recipe'); await p.click('button:has-text("Make token")'); await wait(); await shot('tokens-two'); await p.goto(base + '/admin/tokens'); await shot('tokens-list'); const bg = () => p.locator('.rows li').first().evaluate((e) => getComputedStyle(e).backgroundColor); await p.hover('.rows li'); console.log('token row hover', await bg()); await p.goto(base + '/admin'); await p.hover('.rows li'); console.log('type row hover', await bg());
    await p.goto(base + '/admin/types/recipe'); await p.click('summary:has-text("Method")'); await p.uncheck('.field[open] [name^=keep_]'); await p.click('button:has-text("Save")'); await wait();
    const link = p.locator('a[href$="/purge"]').first();
    await p.locator('details:has(a[href$="/purge"]) > summary').first().click().catch(() => {});
    await link.click(); await wait(); await shot('purge');
    await p.goto(base + '/admin/load-types'); await shot('load');
    const file = await (await p.request.get(base + '/admin/type-file')).text();
    const changed = JSON.parse(file);
    changed.types[0].label = 'Human';
    changed.types.push({ ...changed.types[0], key: 'note', label: 'Note' });
    writeFileSync(db + '.json', JSON.stringify(changed));
    await p.setInputFiles('#file', db + '.json'); await p.click('button:has-text("See what it changes")'); await wait(); await shot('load-preview');
    writeFileSync(db + '.json', 'nonsense');
    await p.goto(base + '/admin/load-types'); await p.setInputFiles('#file', db + '.json'); await p.click('button:has-text("See what it changes")'); await wait(); await shot('load-bad');
    await p.goto(base + '/admin/types/recipe/entries'); await p.click('.rows a'); await wait(); await p.click('a:has-text("Delete this entry")'); await wait(); await shot('delete'); await p.close(); srv.kill('SIGINT');
  }
} finally { await b.close(); }
