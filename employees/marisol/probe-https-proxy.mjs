// Real nginx with TLS in front of the server, Chrome with JS off: log in, make a type, save an entry, log out. With
// and without the proxy passing Host on. Copy into $TMPDIR/pw (needs playwright-core
// there). node <this> <checkout> <port>
import { chromium } from 'playwright-core';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const [root, port] = [process.argv[2], Number(process.argv[3])];
const dir = `${process.env.TMPDIR}/proxy-${Date.now()}`; mkdirSync(dir);
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=recipes.example.com', '-keyout', `${dir}/k.pem`, '-out', `${dir}/c.pem`], { stdio: 'ignore' });
const site = (listen, host) => `server { listen 127.0.0.1:${listen} ssl; ssl_certificate ${dir}/c.pem; ssl_certificate_key ${dir}/k.pem; location / { proxy_pass http://127.0.0.1:${port}; ${host} } }`;
writeFileSync(`${dir}/n.conf`, `daemon off; pid ${dir}/pid; error_log ${dir}/err; events {} http { access_log off; client_body_temp_path ${dir}/b; proxy_temp_path ${dir}/p; fastcgi_temp_path ${dir}/f; uwsgi_temp_path ${dir}/u; scgi_temp_path ${dir}/s; ${site(port + 1, '')} ${site(port + 2, 'proxy_set_header Host $http_host;')} }`);
const nginx = spawn('nginx', ['-c', `${dir}/n.conf`, '-e', `${dir}/err`], { stdio: 'inherit' });
const serve = async (env) => { const kid = spawn(process.execPath, ['src/main.ts'], { cwd: root, stdio: 'ignore', env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: port, SALLIMMANG_DB: `${dir}/d.sqlite`, ...env } }); await new Promise((r) => setTimeout(r, 1500)); return async () => { kid.kill('SIGINT'); await new Promise((r) => kid.once('exit', r)); }; };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--host-resolver-rules=MAP recipes.example.com 127.0.0.1'] });
try {
  for (const [what, p] of [['nginx as it comes', port + 1], ['nginx passing Host on', port + 2]]) {
    const at = `https://recipes.example.com:${p}`; console.log(`\n${what}, ${at}`);
    const ctx = await browser.newContext({ javaScriptEnabled: false, ignoreHTTPSErrors: true, baseURL: at }); const page = await ctx.newPage();
    const logIn = async () => { await page.goto('/admin'); await page.fill('#password', 'pw'); await page.click('button:has-text("Log in")'); };
    const say = async () => console.log('  ', new URL(page.url()).pathname, '|', (await page.innerText('main')).replace(/\s+/g, ' ').slice(0, 260));
    let stop;
    stop = await serve({}); await logIn(); await say();
    console.log('   cookie', (await ctx.cookies()).map((c) => `secure=${c.secure} httpOnly=${c.httpOnly} sameSite=${c.sameSite}`));
    const key = `r${p}`; await page.click('text=Make a type'); await page.fill('#type_label', key); await page.fill('#new_label_0', 'Title'); await page.click('button:has-text("Make type")');
    await page.goto(`/admin/types/${key}/entries/new`); await page.fill('#field-0', 'Soup'); await page.click('button:has-text("Add entry")'); await say();
    for (const from of ['https://evil.example/', 'https://recipes.example.com:9999/', 'http://recipes.example.com:9998/']) {
      const bad = await ctx.newPage(); await bad.route(from, (r) => r.fulfill({ contentType: 'text/html', body: `<form method="post" action="${at}/admin/tokens"><input name="name" value="sneaky"><input name="access" value="read"><button>Go</button></form>` }));
      await bad.goto(from); const [req] = await Promise.all([bad.waitForRequest(`${at}/admin/tokens`), bad.click('button')]); await bad.waitForLoadState(); await bad.waitForTimeout(300);
      const h = await req.allHeaders(); console.log('   form from', from, '| cookie sent', 'cookie' in h, '|', h['sec-fetch-site'], '|', (await bad.innerText('main')).replace(/\s+/g, ' ').slice(0, 60)); await bad.close();
    }
    await page.click('button:has-text("Log out")'); await say();
    const direct = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await direct.goto(`http://127.0.0.1:${port}/admin`); await direct.fill('#password', 'pw'); await direct.click('button:has-text("Log in")');
    console.log('   past the proxy |', (await direct.innerText('main')).replace(/\s+/g, ' ')); await stop();
  }
} finally { await browser.close(); nginx.kill('SIGTERM'); }
