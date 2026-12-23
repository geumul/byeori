// node probe-upload.mjs [MB]: Chrome, JS off, posts a photo-sized file to a server that says no (#120).
// Three ways to say no: at once and leave the body / at once and hang up / read it all, throw it away, then answer. Then Back: are the words and the file still there?
// Copy into $TMPDIR/pw. Upload is throttled to about 2 MB/s unless FAST=1.
import { chromium } from 'playwright-core'; import http from 'node:http'; import { writeFileSync } from 'node:fs'; import { join } from 'node:path';
const mb = Number(process.argv[2] ?? 30), file = join(process.env.TMPDIR, 'big.jpg'); writeFileSync(file, Buffer.alloc(mb * 1e6, 7));
for (const how of ['leave', 'hangup', 'drain']) for (const cache of [false, true]) {
  let got = 0, last = '';
  const s = http.createServer((q, r) => { r.setHeader('cache-control', 'no-store'); r.setHeader('content-type', 'text/html');
    if (q.method === 'GET') return r.end('<title>form</title><form method=post enctype=multipart/form-data><input name=t><input type=file name=p><button>Save</button></form>');
    const no = () => { r.statusCode = 413; r.end('<title>too big</title><p>Nothing was saved. Press Back.'); };
    if (how === 'hangup') { r.setHeader('connection', 'close'); return no(); } if (how === 'leave') return no();
    got = 0; q.on('data', (c) => { got += c.length; }); q.on('end', no); });
  await new Promise((d) => s.listen(0, '127.0.0.1', d)); const u = `http://127.0.0.1:${s.address().port}/`;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], ignoreDefaultArgs: cache ? ['--disable-back-forward-cache'] : [] });
  const p = await (await b.newContext({ javaScriptEnabled: false })).newPage(); p.setDefaultTimeout(60000);
  if (!process.env.FAST) { const cdp = await p.context().newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: 5e6, uploadThroughput: 2e6 }); }
  await p.goto(u); await p.fill('[name=t]', 'my words'); await p.setInputFiles('[name=p]', file); const t = Date.now();
  try { await p.click('button'); await p.waitForLoadState(); last = `page "${await p.title()}"`; } catch (e) { last = `NO PAGE ${e.message.split('\n')[0]}`; }
  const ms = Date.now() - t; await p.goBack({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500);
  const words = await p.inputValue('[name=t]').catch(() => '-'), kept = await p.locator('[name=p]').evaluate((e) => e.files.length).catch(() => '-');
  console.log(`${how}, bfcache ${cache ? 'on' : 'off'}: ${last} after ${ms} ms | Back: words "${words}", files ${kept}`); await b.close(); s.closeAllConnections(); s.close();
}
