// Two real servers, Chrome with JS off: make a type on one, save it to a file, load it on the other, twice. Then hostile
// uploads while logged out. Copy into $TMPDIR/pw (needs playwright-core there). node <this> <checkout> <port>
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
const [root, port] = [process.argv[2], Number(process.argv[3])];
const dir = `${process.env.TMPDIR}/walk-${Date.now()}`;
const kids = [0, 1].map((i) => spawn(process.execPath, ['src/main.ts'], { cwd: root, stdio: 'ignore',
  env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port + i, SALLIMMANG_DB: `${dir}-${i}.sqlite` } }));
await new Promise((r) => setTimeout(r, 2000));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  const page = [];
  for (const i of [0, 1]) {
    const p = await (await browser.newContext({ javaScriptEnabled: false, acceptDownloads: true, baseURL: `http://127.0.0.1:${port + i}` })).newPage();
    await p.goto('/admin'); await p.fill('#password', 'pw'); await p.click('button:has-text("Log in")'); page.push(p);
  }
  const [a, b] = page;
  const main = async (p) => console.log((await p.innerText('main')).split('\n').filter(Boolean).map((l) => '  | ' + l).join('\n'));
  await a.click('text=Make a type'); await a.fill('#type_label', 'Recipe');
  await a.fill('#new_label_0', 'Title'); await a.check('#new_required_0');
  await a.fill('#new_label_1', 'Cook time'); await a.selectOption('#new_kind_1', 'number'); await a.click('button:has-text("Make type")');
  const carry = async () => {
    const [d] = await Promise.all([a.waitForEvent('download'), a.click('text=Save this type to a file')]);
    const path = `${dir}-${d.suggestedFilename()}`; await d.saveAs(path); console.log('downloaded', d.suggestedFilename(), readFileSync(path).length, 'bytes');
    await b.goto('/admin'); await b.click('text=Load types from a file'); await b.setInputFiles('#file', path);
    await b.click('button:has-text("See what it changes")'); await main(b);
  };
  await carry(); console.log('double click:'); await b.dblclick('button:has-text("Load")'); await b.waitForTimeout(1500); await main(b); await b.goto('/admin');
  await b.click('text=Recipe'); await b.click('text=Add an entry'); await b.fill('#field-0', 'Soup'); await b.fill('#field-1', '20'); await b.click('button:has-text("Add entry")');
  await a.uncheck('#keep_cook_time'); await a.fill('#new_label_0', 'Servings'); await a.selectOption('#new_kind_0', 'number'); await a.click('button:has-text("Save changes")');
  await carry(); await b.click('button:has-text("Load")'); await main(b);
  await carry();
  const { writeFileSync } = await import('node:fs');
  const text = readFileSync(`${dir}-recipe.sallimmang.json`, 'utf8').replace('Servings', 'Durée');
  for (const enc of ['latin1', 'utf16le', 'utf8']) { writeFileSync(`${dir}-x.json`, Buffer.concat([Buffer.from(enc === 'utf16le' ? [0xff, 0xfe] : []), Buffer.from(text, enc)]));
    await b.goto('/admin/load-types'); await b.setInputFiles('#file', `${dir}-x.json`); await b.click('button:has-text("See what it changes")'); console.log(enc); await main(b); }
  const at = `http://127.0.0.1:${port}`;
  const B = 'xx', head = { origin: at, 'content-type': `multipart/form-data; boundary=${B}` };
  const part = (n, v) => `--${B}\r\nContent-Disposition: form-data; name="${n}"\r\n\r\n${v}\r\n`;
  const fill = (s) => s.repeat(Math.floor(1_040_000 / s.length));
  for (const [what, body] of [['tiny parts', fill(part('a', '')) + `--${B}--`], ['one file of quotes', part('file', '"'.repeat(1_000_000)) + `--${B}--`],
    ['boundaries only', fill(`--${B}\r\n`)], ['dashes', fill('\r\n--x')], ['headers', `--${B}\r\n` + fill('a: b\r\n')]]) {
    const t0 = performance.now(); const sent = fetch(`${at}/admin/load-types`, { method: 'POST', headers: head, body });
    await new Promise((r) => setTimeout(r, 20)); const t1 = performance.now(); await (await fetch(`${at}/health`)).text(); const other = performance.now() - t1;
    const res = await sent; const size = (await res.text()).length;
    console.log(`logged out, ${what}: ${res.status}, ${Math.round(performance.now() - t0)} ms, page ${(size / 1e6).toFixed(1)} MB, others wait ${Math.round(other)} ms`);
  }
} finally { await browser.close(); for (const k of kids) k.kill('SIGINT'); }
