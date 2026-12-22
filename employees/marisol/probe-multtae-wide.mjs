import { chromium } from 'playwright-core'; import { createHandler } from '/home/runner/work/byeori/byeori/work/multtae/src/app.ts'; import http from 'node:http';
const h = createHandler({ client: { upcoming: async () => ({ ok: true, events: [], more: false }) , events: async () => ({ ok: true, events: [], more: false }) }, today: () => '2026-12-22', log: console.log });
const s = http.createServer(h).listen(4320); const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 375, height: 700 } })).newPage();
for (const q of ['', '?place=' + 'H'.repeat(90), '?place=Harbour%20Hall', '?place=%20', '?place=']) { const r = await p.goto('http://127.0.0.1:4320/' + q); console.log(q.slice(0, 20), r.status(), await p.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('main').innerText.slice(-120), document.querySelector('main p a')?.getBoundingClientRect().height])); }
await b.close(); s.close();
