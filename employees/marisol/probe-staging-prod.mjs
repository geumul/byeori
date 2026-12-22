// What the CEO asked for, whole: a type made on staging, saved to a file, loaded on prod, both behind nginx with TLS, Chrome
// with JS off. Prod has an entry already. Copy into $TMPDIR/pw (needs playwright-core there). node <this> <checkout> <port> [<kind> <value>] [<checkout for prod>]
import { chromium } from 'playwright-core';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const [root, port, kind, value, prodRoot = root] = [process.argv[2], Number(process.argv[3]), ...process.argv.slice(4)];
const dir = `${process.env.TMPDIR}/sp-${Date.now()}`; mkdirSync(dir);
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=example.com', '-keyout', `${dir}/k.pem`, '-out', `${dir}/c.pem`], { stdio: 'ignore' });
const site = (n) => `server { listen 127.0.0.1:${port + n + 2} ssl; ssl_certificate ${dir}/c.pem; ssl_certificate_key ${dir}/k.pem; location / { proxy_pass http://127.0.0.1:${port + n}; } }`;
writeFileSync(`${dir}/n.conf`, `daemon off; pid ${dir}/pid; error_log ${dir}/err; events {} http { access_log off; client_body_temp_path ${dir}/b; proxy_temp_path ${dir}/p; fastcgi_temp_path ${dir}/f; uwsgi_temp_path ${dir}/u; scgi_temp_path ${dir}/s; ${site(0)} ${site(1)} }`);
const kids = [spawn('nginx', ['-c', `${dir}/n.conf`, '-e', `${dir}/err`], { stdio: 'inherit' })];
for (const n of [0, 1]) kids.push(spawn(process.execPath, ['src/main.ts'], { cwd: n ? prodRoot : root, stdio: 'ignore', env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port + n, SALLIMMANG_DB: `${dir}/${n}.sqlite` } }));
await new Promise((r) => setTimeout(r, 2000));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--host-resolver-rules=MAP *.example.com 127.0.0.1'] });
try {
  const box = async (name, n) => { const p = await (await browser.newContext({ javaScriptEnabled: false, ignoreHTTPSErrors: true, baseURL: `https://${name}.example.com:${port + n + 2}` })).newPage(); await p.goto('/admin'); await p.fill('#password', 'pw'); await p.click('button:has-text("Log in")'); return p; };
  const say = async (what, p) => console.log(what, '|', new URL(p.url()).pathname, '|', (await p.innerText('main')).replace(/\s+/g, ' ').slice(0, 400));
  const staging = await box('staging', 0); const prod = await box('prod', 1);
  const carry = async (step) => {
    await staging.goto('/admin'); const [d] = await Promise.all([staging.waitForEvent('download'), staging.click('text=Save all types to a file')]); await d.saveAs(`${dir}/t.json`);
    await prod.goto('/admin'); await prod.click('text=Load types from a file'); await prod.setInputFiles('#file', `${dir}/t.json`); await prod.click('button:has-text("See what it changes")'); await say(`${step} preview`, prod);
    const load = prod.locator('button:text-is("Load")'); if (await load.count()) { await load.click(); await prod.waitForLoadState(); await say(`${step} loaded`, prod); }
  };
  await staging.click('text=Make a type'); await staging.fill('#type_label', 'Recipe'); await staging.fill('#new_label_0', 'Title'); await staging.fill('#new_label_1', 'Notes'); if (kind) await staging.selectOption('[name="new_kind_1"]', kind); await staging.click('button:has-text("Make type")'); await say('staging made', staging);
  await carry('first');
  await prod.goto('/admin/types/recipe/entries/new'); await prod.fill('#field-0', 'Soup'); if (kind === 'yes_no' || kind === 'choice') await prod.selectOption('#field-1', value); else await prod.fill('#field-1', value ?? 'salt'); await prod.click('button:has-text("Add entry")');
  await staging.goto('/admin/types/recipe'); await staging.fill('[name^="new_label_"]', 'Servings'); await staging.uncheck('[name="keep_notes"]').catch(() => console.log('no keep_notes box')); await staging.click('button:has-text("Save changes")'); await say('staging changed', staging);
  await carry('second'); await carry('third');
} finally { await browser.close(); for (const k of kids) k.kill('SIGINT'); }
