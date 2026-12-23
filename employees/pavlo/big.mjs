// 60,000 real-size articles, the same bodies as long text and as formatted text, then what gets slower.
//   node big.mjs <dir of *.json>     on an empty file
import { setUp, posts, blocksOfHtml, marksOf } from './real.mjs';

const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const text = (key, label, kind) => ({ key, label, kind, required: false });
const type = (key, label, kind) => ({ key, label, fields: [{ ...text('headline', 'Headline', 'text'), required: true }, text('body', 'Body', kind)] });
const token = await setUp([type('plain', 'Plain', 'long_text'), type('formatted', 'Formatted', 'rich_text')]);
const auth = { authorization: `Bearer ${token}` };

// only the ones the server takes
const bodies = posts()
  .map((p) => ({ title: p.title.slice(0, 200), body: marksOf(blocksOfHtml(p.html, p.site, false)) }))
  .filter((b) => !/\[\s*\]\(|\[\*+\]\(|^\* /m.test(b.body));

async function load(key, n) {
  const start = Date.now();
  let made = 0, refused = 0, next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < n) {
      const i = next++;
      const b = bodies[i % bodies.length];
      const res = await fetch(`${BASE}/api/types/${key}/entries`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ data: { headline: `${b.title} ${i}`, body: b.body } }) });
      await res.arrayBuffer();
      res.ok ? made++ : refused++;
    }
  }));
  console.log(key, { made, refused, seconds: (Date.now() - start) / 1000 });
}

const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ password: process.env.PASSWORD ?? 'harbour-admin-pw' }) });
const cookie = login.headers.get('set-cookie').split(';')[0];

async function time(label, path, at = 1) {
  const runs = [];
  let size = 0, worst = 0;
  for (let r = 0; r < 3; r++) {
    let done = false;
    // somebody else, asking for one small thing while this goes on
    const bystander = (async () => {
      while (!done) {
        const s = performance.now();
        await (await fetch(`${BASE}/health`)).arrayBuffer();
        worst = Math.max(worst, performance.now() - s);
        await new Promise((ok) => setTimeout(ok, 25));
      }
    })();
    const s = performance.now();
    await Promise.all(Array.from({ length: at }, async () => {
      const res = await fetch(BASE + path, { headers: path.startsWith('/admin') ? { cookie } : auth });
      const buffer = await res.arrayBuffer();
      if (!res.ok) throw new Error(`${path} ${res.status}`);
      size = buffer.byteLength;
    }));
    runs.push(performance.now() - s);
    done = true;
    await bystander;
  }
  console.log(label.padEnd(34), `${Math.round(Math.min(...runs))} ms`, `${(size / 1e6).toFixed(1)} MB`, `others waited ${Math.round(worst)} ms`);
}

await load('plain', 60000);
await load('formatted', 60000);
for (const key of ['plain', 'formatted']) {
  await time(`${key}: 50 of them`, `/api/types/${key}/entries?limit=50`);
  await time(`${key}: 200 of them`, `/api/types/${key}/entries?limit=200`);
  await time(`${key}: 200, ten at once`, `/api/types/${key}/entries?limit=200`, 10);
  await time(`${key}: search, nothing found`, `/admin/types/${key}/entries?q=zzqxv`);
  await time(`${key}: search, ten at once`, `/admin/types/${key}/entries?q=zzqxv`, 10);
}
