// copy an article off a web page, paste it into the box with the real clipboard, save.
// node clip.mjs <dir of wp json> <out> [per file]
import { readdirSync, readFileSync, writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '../sallimmang/node_modules/playwright-core/index.mjs';
import { buildApp } from '../sallimmang/src/app.ts';
import { openStore } from '../sallimmang/src/store.ts';
import { createType } from '../sallimmang/src/types.ts';
import { readRich, wordsOfRich } from '../sallimmang/src/rich-text.ts';
const SRC = process.argv[2], OUT = process.argv[3], PER = Number(process.argv[4] ?? 100);
mkdirSync(OUT, { recursive: true });
const store = openStore(join(mkdtempSync(join(tmpdir(), 'c-')), 'd.sqlite'));
createType(store, { label: 'Article', fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Body', kind: 'rich_text', required: false }] });
const app = buildApp({ store, password: 'pw', wrongGuessDelayMs: 0 });
const base = await app.listen({ port: 0, host: '127.0.0.1' });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const old = await ctx.newPage();
const page = await ctx.newPage();
let html = '';
await old.route('**', (r) => r.request().url() === 'http://old.test/a'
  ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><meta charset=utf-8><style>body{font:18px/1.6 Georgia;max-width:40em;margin:auto;color:#222}</style><article>${html}</article>` })
  : r.abort());
await page.goto(base + '/admin/login');
await page.fill('input[type=password]', 'pw');
await Promise.all([page.waitForEvent('load'), page.click('button:has-text("Log in")')]);
const words = (s) => s.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? [];
const diff = (a, b) => { const m = new Map(); for (const w of b) m.set(w, (m.get(w) ?? 0) + 1); return a.filter((w) => { const n = m.get(w); if (n) { m.set(w, n - 1); return false; } return true; }); };
const results = [];
for (const file of readdirSync(SRC).filter((f) => f.endsWith('.json')).sort()) {
  const posts = JSON.parse(readFileSync(join(SRC, file), 'utf8')).slice(0, PER);
  for (const p of posts) {
    const name = `${file.replace('.json', '')}-${p.id}`;
    html = p.content.rendered.replace(/<script[\s\S]*?<\/script>/gi, '');
    await old.bringToFront();
    await old.goto('http://old.test/a', { waitUntil: 'domcontentloaded' });
    const src = await old.evaluate(() => {
      const a = document.querySelector('article');
      const shown = (e) => e.getClientRects().length > 0;
      const n = (s) => [...a.querySelectorAll(s)].filter((e) => shown(e) && e.textContent.trim()).length;
      return { text: a.innerText, h: n('h1,h2,h3,h4,h5,h6'), li: n('li'), q: n('blockquote'), table: n('table'), cap: n('figcaption'),
        links: [...new Set([...a.querySelectorAll('a[href]')].filter((e) => shown(e) && e.textContent.trim() && /^(https?|mailto):/.test(e.href)).map((e) => e.href))] };
    });
    await old.keyboard.press('Control+a');
    await old.keyboard.press('Control+c');
    await page.bringToFront();
    await page.goto(base + '/admin/types/article/entries/new');
    await page.fill('input[name=f_title]', name);
    await page.click('.box');
    const before = Date.now();
    await page.keyboard.press('Control+v');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
    const ms = Date.now() - before;
    await page.waitForTimeout(150);
    const marks = await page.inputValue('textarea[name=f_body]');
    const said = (await page.textContent('.pasted'))?.trim() ?? '';
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: /^(Save|Create|Add)/ }).first().click()]);
    const saved = store.listEntries('article', { limit: 1, order: 'created' }).entries?.[0];
    const ok = saved?.data?.title === name;
    const refused = ok ? '' : (await page.locator('main').innerText()).slice(0, 400);
    const out = ok ? saved.data.body ?? '' : marks;
    const read = readRich(out);
    const blocks = read.blocks ?? [];
    const got = words(wordsOfRich(out));
    results.push({
      name, ms, said, refused, saved: ok,
      chars: src.text.length, srcWords: words(src.text).length,
      lost: diff(words(src.text), got), extra: diff(got, words(src.text)),
      h: [src.h, blocks.filter((b) => b.kind === 'heading').length],
      li: [src.li, blocks.filter((b) => b.kind === 'list').reduce((t, b) => t + b.items.length, 0)],
      q: [src.q, blocks.filter((b) => b.kind === 'quote').length],
      table: src.table, cap: src.cap,
      links: [src.links.length, src.links.filter((l) => out.includes(l.replace(/\(/g, '%28').replace(/\)/g, '%29'))).length],
      missing: src.links.filter((l) => !out.includes(l.replace(/\(/g, '%28').replace(/\)/g, '%29'))).slice(0, 5),
      out, text: src.text,
    });
  }
  console.log(file, 'done', results.length);
}
writeFileSync(join(OUT, 'clip.json'), JSON.stringify(results));
await browser.close(); await app.close(); store.close();
