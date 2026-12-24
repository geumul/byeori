// A desk is split, by script, the way docs/api.md reads: everything in one section from a date on goes to another.
import { makeToken } from './tok.mjs';
const BASE = 'http://127.0.0.1:3000';
const S = 'b133f3ee-1593-4f65-b044-33aa2fba0554';
const NORTH = 'c79d7ba0-4449-4400-b9b3-8c44d9089701';
const h = { authorization: `Bearer ${await makeToken('split')}`, 'content-type': 'application/json' };
const start = performance.now();
let next = '', found = 0, moved = 0, odd = [];
do {
  const page = await (await fetch(`${BASE}/api/types/article/entries?data.section=${S}&data.published.from=2024-01-01&limit=200&fields=published${next}`, { headers: h })).json();
  for (const e of page.entries) {
    found++;
    const res = await fetch(`${BASE}/api/types/article/entries/${e.id}`, { method: 'PATCH', headers: h, body: JSON.stringify({ version: e.version, data: { section: NORTH } }) });
    if (res.ok) moved++; else odd.push([e.id, res.status, (await res.json()).error.message]);
  }
  next = page.next ? `&cursor=${page.next}` : '';
} while (next);
console.log({ found, moved, odd, seconds: ((performance.now() - start) / 1000).toFixed(1) });
