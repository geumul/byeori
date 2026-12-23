import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readRich, wordsOfRich } from '../sallimmang/src/rich-text.ts';
const FX = process.argv[2];
const R = JSON.parse(readFileSync(process.argv[3], 'utf8'));
const words = (s) => (s.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? []);
const diff = (a, b) => { const m = new Map(); for (const w of b) m.set(w, (m.get(w) ?? 0) + 1); return a.filter((w) => { const n = m.get(w); if (n) { m.set(w, n - 1); return false; } return true; }); };
let t = {};
for (const r of R) {
  const h = readFileSync(join(FX, r.name), 'utf8');
  const word = (h.match(/style=(['"])[^'"]*mso-list:\s*l\d+/g) ?? []).length;
  const blocks = readRich(r.saved).blocks ?? [];
  const items = blocks.filter((b) => b.kind === 'list').reduce((n, b) => n + b.items.length, 0);
  const li = (h.match(/<li[\s>]/g) ?? []).length;
  const links = new Set([...h.matchAll(/href=["']?((?:https?:|mailto:)[^"'\s>]+)/g)].map((m) => m[1])).size;
  const kept = new Set([...r.saved.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1])).size;
  const lost = diff(words(r.seen), words(wordsOfRich(r.saved)));
  const extra = diff(words(wordsOfRich(r.saved)), words(r.seen));
  const hs = blocks.filter((b) => b.kind === 'heading').length;
  const h16 = (h.match(/<h[1-6][\s>]/g) ?? []).length;
  console.log([r.name.replace(/_input|\.html/g, ''), `wl=${word} li=${li} items=${items}`, `h=${h16}/${hs}`, `a=${links}/${kept}`, `lost=${lost.length} ${lost.slice(0, 5).join(' ')}`, `extra=${extra.length} ${extra.slice(0, 5).join(' ')}`, r.said ? `SAID ${r.said}` : ''].join(' | '));
}
