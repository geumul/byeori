// Real photos from the pictures in the real articles, polite: one at a time.
//   node get-photos.mjs <dir of posts json> <out dir> [how many]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
const [from, out, want = 250] = process.argv.slice(2);
const urls = new Set();
for (const f of readdirSync(from).filter((f) => f.endsWith('.json')))
  for (const p of JSON.parse(readFileSync(`${from}/${f}`, 'utf8')))
    for (const m of p.content.rendered.matchAll(/<img[^>]+src="(https:\/\/(?:imgs\.mongabay\.com|globalvoices\.org)\/[^"]+?\.(?:jpe?g|png))(?:\?[^"]*)?"/gi))
      urls.add(m[1]);
const list = [...urls];
let got = 0, failed = 0, bytes = 0;
for (let i = 0; got < Number(want) && i < list.length; i += Math.max(1, Math.floor(list.length / (want * 1.3)))) {
  const full = list[i].replace(/-\d+x\d+(\.\w+)$/, '$1');
  for (const u of full === list[i] ? [full] : [full, list[i]]) {
    try {
      const r = await fetch(u, { headers: { 'user-agent': 'photo-fetch-test/1.0' }, signal: AbortSignal.timeout(30000) });
      if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) continue;
      const b = Buffer.from(await r.arrayBuffer());
      writeFileSync(`${out}/${String(got).padStart(4, '0')}${u.match(/\.\w+$/)[0].toLowerCase()}`, b);
      got++; bytes += b.length; break;
    } catch { failed++; }
  }
  await new Promise((r) => setTimeout(r, 200));
}
console.log({ inArticles: list.length, got, failed, MB: Math.round(bytes / 1e6) });
