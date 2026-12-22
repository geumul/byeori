// Screenshots of the admin in Chrome. First: clone to work/sallimmang, npm ci; mkdir -p $TMPDIR/pw && (cd $TMPDIR/pw && npm init -y && npm i playwright-core@1).
// Then: mkdir -p work/shots; node employees/yusra/walk.mjs. Server and browser must be in one command (sandbox).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const repo = '/home/runner/work/byeori/byeori/work/sallimmang';
const out = '/home/runner/work/byeori/byeori/work/shots'; // Read can't open $TMPDIR
const srv = spawn('node', ['src/main.ts'], { cwd: repo, env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: '3911', SALLIMMANG_DB: process.env.TMPDIR + '/walk-' + process.pid + '.sqlite' }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1500));
const base = 'http://127.0.0.1:3911';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  const p = await b.newPage({ viewport: { width: 1000, height: 800 } });
  const shot = async (n) => p.screenshot({ path: `${out}/${n}.png`, fullPage: true });
  await p.goto(base + '/admin/login'); await p.fill('#password', 'pw'); await p.click('text=Log in >> nth=-1');
  await p.goto(base + '/admin/new-type'); await shot('01-new-type');
  await p.fill('#type_label', 'Recipe');
  const f = [['Title','text',true],['Cook time','number',false],['Method','long_text',false],['Vegetarian','yes_no',false]];
  for (let i=0;i<f.length;i++){ await p.fill(`#new_label_${i}`, f[i][0]); await p.selectOption(`#new_kind_${i}`, f[i][1]); if (f[i][2]) await p.check(`#new_required_${i}`); }
  await p.click('button:has-text("Make type")'); await shot('02-type-saved');
  await p.goto(base + '/admin/types/recipe/entries/new'); await shot('03-add');
  for (const t of ['Kimchi stew','Dal']) { await p.fill('#field-0', t); await p.fill('#field-1', '40'); await p.click('button:has-text("Add entry")'); }
  await shot('04-after-add');
  await p.fill('#field-0',''); await p.fill('#field-1','forty'); await p.fill('#field-2','Boil it.'); await p.click('button:has-text("Add entry")'); await shot('05-refused');
  await p.goto(base + '/admin/types/recipe/entries'); await shot('06-list');
  await p.setViewportSize({ width: 375, height: 740 });
  await p.goto(base + '/admin/types/recipe/entries/new'); await shot('07-add-phone');
  await p.goto(base + '/admin'); await shot('08-home-phone');
} finally { await b.close(); srv.kill('SIGINT'); }
