// an editor saves and opens a page while the website has readers
import { readFileSync } from 'node:fs';
const BASE = 'http://127.0.0.1:3000';
const auth = { authorization: `Bearer ${readFileSync('token', 'utf8')}` };
const a = `${BASE}/api/types/article/entries`;
const e = (await (await fetch(a + '?limit=3', { headers: auth })).json()).entries[2];
for (const readers of [0, 1, 5, 20]) {
  let done = false;
  let views = 0;
  const waits = [];
  const crowd = Array.from({ length: readers }, async () => {
    while (!done) {
      const s = performance.now();
      await (await fetch(`${a}?data.slug=${e.data.slug}`, { headers: auth })).arrayBuffer();
      waits.push(performance.now() - s);
      views++;
    }
  });
  await new Promise((ok) => setTimeout(ok, 1000));
  const t = async (f) => { const s = performance.now(); const r = await f(); await r.arrayBuffer(); return [Math.round(performance.now() - s), r.status]; };
  const open = await t(() => fetch(`${a}/${e.id}`, { headers: auth }));
  const version = (await (await fetch(`${a}/${e.id}`, { headers: auth })).json()).version;
  const save = await t(() => fetch(`${a}/${e.id}`, { method: 'PATCH', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ version, data: { headline: `edit ${Date.now()}` } }) }));
  const start = performance.now();
  const before = views;
  await new Promise((ok) => setTimeout(ok, 10000));
  const rate = ((views - before) / (performance.now() - start)) * 1000;
  done = true;
  await Promise.all(crowd);
  waits.sort((x, y) => x - y);
  console.log({ readers, open: open, save, viewsPerSecond: +rate.toFixed(1), medianView: Math.round(waits[waits.length >> 1] ?? 0) });
}
