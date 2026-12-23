// Random typing, keys and buttons in the formatted text box, comparing what's on screen with what would be saved.
// Copy to the root of a sallimmang clone (after npm ci), then: SEED=1 FOR=200 node --test box-fuzz.test.ts
// It prints one kind of difference each, with its shortest step list. Paste, undo and copy lean on the clipboard left by
// earlier runs, so some don't replay. First used on #224 (2026-12-23).
import { test } from 'node:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
import { open, logIn } from './test/browser/chrome.ts';
import { withStore } from './test/server.ts';

const CHECK = `(async () => {
  const src = document.querySelector('script[type=module]').getAttribute('src');
  const { blocksIn } = await import(src);
  const { writeRich, readRich } = await import(src.replace('box.js', 'rich-text.js'));
  const box = document.querySelector('.box');
  let text;
  try { text = writeRich(blocksIn(box)); } catch (e) { return { kind: 'throws', detail: String(e) }; }
  const read = readRich(text);
  if (!read.ok) return { kind: 'unreadable', detail: read.problem + ' ' + JSON.stringify(text) };
  if (writeRich(read.blocks) !== text) return { kind: 'unstable', detail: JSON.stringify(text) };
  const seen = [];
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode; const el = node.parentElement;
    const li = el.closest('li'), part = el.closest('h3,h4,blockquote');
    const kind = li ? li.parentElement.nodeName.toLowerCase() : part ? part.nodeName.toLowerCase() : 'p';
    const style = getComputedStyle(el);
    const look = (kind[0] !== 'h' && Number(style.fontWeight) >= 600 ? 'B' : '') + (style.fontStyle !== 'normal' ? 'I' : '') + (el.closest('a') ? 'L' : '');
    for (const c of node.data) if (!/[\\s\\ufeff]/.test(c)) seen.push(c + ':' + kind + ':' + look);
  }
  const saved = [], lines = [];
  const add = (spans, kind) => {
    let line = '';
    for (const s of spans) {
      const look = (kind[0] !== 'h' && s.bold ? 'B' : '') + (s.italic ? 'I' : '') + (s.link ? 'L' : '');
      for (const c of s.text) { if (c === '\\n') { lines.push(line); line = ''; } else if (!/\\s/.test(c)) { saved.push(c + ':' + kind + ':' + look); line += c; } }
    }
    lines.push(line);
  };
  for (const b of read.blocks) {
    if (b.kind === 'paragraph') add(b.text, 'p');
    else if (b.kind === 'heading') add(b.text, b.level === 2 ? 'h3' : 'h4');
    else if (b.kind === 'quote') b.paragraphs.forEach((p) => add(p, 'blockquote'));
    else b.items.forEach((p) => add(p, b.numbered ? 'ol' : 'ul'));
  }
  const vis = box.innerText.split('\\n').map((l) => l.replace(/\\s/g, '')).filter(Boolean);
  const kept = lines.filter(Boolean);
  if (seen.join('') !== saved.join('')) {
    const i = seen.findIndex((x, i) => x !== saved[i]);
    const at = i === -1 ? seen.length : i;
    const a = (seen[at] ?? 'none').split(':'), b = (saved[at] ?? 'none').split(':');
    return { kind: 'differs ' + a.slice(1).join('/') + ' saved as ' + b.slice(1).join('/'), detail: 'at ' + at + ' | ' + JSON.stringify(text) };
  }
  if (vis.join('|') !== kept.join('|')) return { kind: 'lines ' + Math.sign(vis.length - kept.length), detail: JSON.stringify(vis) + ' vs ' + JSON.stringify(kept) };
})()`;

test('fuzz the box', { timeout: 3_000_000 }, async (t) => {
  const path = join(mkdtempSync(join(tmpdir(), 'f-')), 'a.sqlite');
  const id = withStore(path, (store) => {
    const made = createType(store, { label: 'Article', fields: [{ label: 'Body', kind: 'rich_text', required: false }] });
    if (!made.ok) throw new Error('type');
    const e = createEntry(store, 'article', { body: null });
    if (!e.ok) throw new Error('entry');
    return e.entry.id;
  });
  const { page, context } = await open(t, path);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errors.push(m.text()));
  await logIn(page);

  const start = async () => {
    await page.goto(`/admin/types/article/entries/${id}`);
    await page.locator('.box').click();
  };
  // A step is "type words", "[Button name]" or a key.
  const run = async (step: string) => {
    if (step.startsWith('type ')) await page.keyboard.type(step.slice(5));
    else if (step[0] === '[') {
      const button = page.getByRole('button', { name: step.slice(1, -1), exact: true });
      if (await button.isEnabled()) await button.click();
    } else await page.keyboard.press(step);
  };
  const check = async (): Promise<{ kind: string; detail: string } | undefined> => {
    const bad = (await page.evaluate(CHECK)) as { kind: string; detail: string } | undefined;
    const error = errors.splice(0)[0];
    return bad ?? (error === undefined ? undefined : { kind: 'error ' + error, detail: error });
  };
  const replay = async (steps: string[]) => {
    await start();
    for (const step of steps) await run(step);
    return check();
  };

  const found = new Map<string, string[]>();
  let seed = Number(process.env.SEED ?? 1);
  const R = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const until = Date.now() + Number(process.env.FOR ?? 200) * 1000;
  let runs = 0;
  let n = 0;
  const next = (): string[] => {
    const k = R(20);
    if (k < 5) return ['type ' + 'abcdefghijklmnopqrstuvwxyz'[n++ % 26]!.repeat(2) + (R(2) ? ' ' : '')];
    if (k < 7) return [R(4) ? 'Enter' : 'Shift+Enter'];
    if (k < 8) return [['Backspace', 'Delete', 'Control+Backspace'][R(3)]!];
    if (k < 11) {
      const key = (R(2) ? 'Shift+' : '') + ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'][R(6)]!;
      return Array<string>(R(3) + 1).fill(key);
    }
    if (k < 12) return [R(3) ? 'Control+z' : 'Control+Shift+z'];
    if (k < 13) return [['Control+a', 'Control+c', 'Control+x', 'Control+v', 'Control+v'][R(5)]!];
    return ['[' + ['Heading', 'Smaller heading', 'Bold', 'Italic', 'List', 'Numbered list', 'Quote'][R(7)]! + ']'];
  };
  while (Date.now() < until) {
    runs++;
    await start();
    const steps: string[] = [];
    for (let op = 0; op < 30; op++) {
      for (const step of next()) {
        steps.push(step);
        await run(step);
      }
      const bad = await check();
      if (!bad) continue;
      const old = found.get(bad.kind);
      if (!old || old.length > steps.length) found.set(bad.kind, [...steps]);
      break;
    }
  }
  console.log('runs', runs, 'kinds', found.size);
  for (const [kind, all] of found) {
    let steps = all;
    if ((await replay(steps))?.kind !== kind) {
      console.log('NO REPLAY', kind, JSON.stringify(steps));
      continue;
    }
    for (let size = 4; size >= 1; size--) {
      for (let i = steps.length - size; i >= 0; i--) {
        const less = [...steps.slice(0, i), ...steps.slice(i + size)];
        if (less.length && i <= less.length && (await replay(less))?.kind === kind) steps = less;
      }
    }
    const bad = await replay(steps);
    console.log('MIN', kind, JSON.stringify(steps), JSON.stringify(await page.locator('.box').innerHTML()), bad?.detail.slice(0, 160));
  }
});
