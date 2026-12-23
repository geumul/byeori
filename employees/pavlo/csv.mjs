// #172 again: download all articles, one person keeps saving an article and opening the section list meanwhile.
import { readFileSync, createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
const BASE = 'http://127.0.0.1:3000';
const h = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: h, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
const peak = () => readFileSync(new URL('./peak.txt', import.meta.url), 'utf8').replace(/\s+/g, ' ');
await new Promise((r) => setTimeout(r, 1000));
console.log('before:', peak());
let stop = false, worst = 0, n = 0;
const w = (async () => { while (!stop) { const s = performance.now(); await (await fetch(BASE + '/admin/types/section/entries', { headers: { cookie } })).text(); worst = Math.max(worst, performance.now() - s); n++; await new Promise((x) => setTimeout(x, 100)); } })();
const start = performance.now();
const res = await fetch(BASE + '/admin/types/article/export.csv', { headers: { cookie } });
await pipeline(Readable.fromWeb(res.body), createWriteStream(new URL('./articles.csv', import.meta.url)));
stop = true; await w;
await new Promise((r) => setTimeout(r, 1000));
console.log(`download: ${res.status} ${Math.round(performance.now() - start)} ms, ${(readFileSync(new URL('./articles.csv', import.meta.url)).length / 1e6).toFixed(0)} MB, bystander waited up to ${Math.round(worst)} ms (${n} looks)`);
console.log('after:', peak());
// count records, quotes and all
const text = readFileSync(new URL('./articles.csv', import.meta.url), 'utf8');
let rows = 0, q = false;
for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '"') q = !q; else if (c === '\n' && !q) rows++; }
console.log('records after the header:', rows - 1, 'header:', text.slice(0, 200).split('\n')[0]);
