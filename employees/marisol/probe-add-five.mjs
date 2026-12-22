import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process';
const [root, port] = [process.argv[2], process.argv[3]];
const k = spawn(process.execPath, ['src/main.ts'], { cwd: root, stdio: 'ignore', env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port, SALLIMMANG_DB: `${process.env.TMPDIR}/add5-${Date.now()}.sqlite` } });
await new Promise((r) => setTimeout(r, 1500));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try { const p = await (await b.newContext({ javaScriptEnabled: false, baseURL: `http://127.0.0.1:${port}` })).newPage();
  await p.goto('/admin'); await p.fill('#password', 'pw'); await p.click('button:has-text("Log in")');
  await p.click('text=Make a type'); await p.fill('#type_label', 'Recipe'); await p.fill('#new_label_0', 'Title'); await p.click('button:has-text("Make type")');
  await p.click('text=Entries of this type'); await p.click('text=Add an entry');
  for (const t of ['Soup', 'Dal', 'Bread', 'Kimchi', '<b>Pie</b>']) { await p.fill('#field-0', t); await p.click('button:has-text("Add entry")'); console.log(t, '|', await p.innerText('[role=status]'), '| box:', JSON.stringify(await p.inputValue('#field-0'))); }
  await p.click('text=Open it'); console.log(await p.innerText('h1'), await p.inputValue('#field-0')); await p.fill('#field-0', 'Pie'); await p.click('button:has-text("Save entry")'); console.log(await p.innerText('main'));
  await p.click('text=Back to entries'); console.log(await p.innerText('ol'));
} finally { await b.close(); k.kill('SIGINT'); }
