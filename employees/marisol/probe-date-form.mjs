// Date box in Chrome, JS off, keyboard only: node date-form.mjs <checkout> <port>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
const [root, port] = process.argv.slice(2); const T = process.env.TMPDIR; const file = `${T}/df-${Date.now()}.sqlite`;
const { openStore } = await import(resolve(root, 'src/store.ts')); const { createType } = await import(resolve(root, 'src/types.ts'));
const s = openStore(file); createType(s, { label: 'Diary', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Day', kind: 'date', required: true }, { label: 'End', kind: 'date', required: false }] }); s.close();
const k = spawn('node', ['src/main.ts'], { cwd: root, stdio: 'ignore', env: { ...process.env, PORT: port, SALLIMMANG_DB: file, SALLIMMANG_PASSWORD: 'pw' } }); await new Promise((r) => setTimeout(r, 1500));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  const p = await (await b.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 700 }, baseURL: `http://127.0.0.1:${port}` })).newPage();
  await p.goto('/admin'); await p.fill('#password', 'pw'); await p.click('button:has-text("Log in")');
  const ax = async (what) => { const c = await p.context().newCDPSession(p); const { nodes } = await c.send('Accessibility.getFullAXTree'); for (const n of nodes.filter((n) => n.role?.value === 'textbox')) console.log(what, '|', n.name?.value, '|', n.description?.value, '|', n.properties.filter((x) => /invalid|required/.test(x.name)).map((x) => `${x.name}=${x.value.value}`).join(' ')); };
  const U = '/admin/types/diary/entries/new'; await p.goto(U); await ax('blank'); await p.screenshot({ path: `${T}/d1.png` });
  for (const day of ['2026-02-31', '24/12/2026', '2026-12-4', '', '  2026-12-24 ']) {
    await p.goto(U); await p.focus('#field-0'); await p.keyboard.type('Soup'); await p.keyboard.press('Tab'); await p.keyboard.type(day); await Promise.all([p.waitForEvent('load'), p.keyboard.press('Enter')]);
    console.log(JSON.stringify(day), '->', new URL(p.url()).pathname, '|', (await p.innerText('main')).replace(/\s+/g, ' ').slice(0, 260));
    if (day === '2026-02-31') { await ax('refused'); console.log('box', await p.inputValue('#field-1')); await p.screenshot({ path: `${T}/d2.png`, fullPage: true }); }
  }
} finally { await b.close(); k.kill('SIGINT'); }
