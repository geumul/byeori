// node probe-card-edges.mjs <checkout> [chrome|firefox] [ours]: keys round a picture's card in the box (#180 piece 2, #342).
// `ours`: with the listeners below put in from outside, to see what puts it right before building it.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path';
import pw from 'playwright-core';
const co = resolve(process.argv[2]); const which = process.argv[3] ?? 'chrome'; const ours = process.argv[4] === 'ours'; const m = (f) => import(`${co}/src/${f}`);
const { buildApp } = await m('app.ts'); const { openStore } = await m('store.ts');
const store = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'ce-')), 'a.db')); const f = (key, label, kind) => ({ key, label, kind, required: false, hidden: false });
store.createType({ key: 'art', label: 'Article', fields: [f('title', 'Title', 'text'), f('body', 'Body', 'rich_text')] });
const { createEntry } = await m('entries.ts');
const app = buildApp({ store, password: 'pw', wrongGuessDelayMs: 0 }); const base = await app.listen({ port: 0, host: '127.0.0.1' });
const b = which === 'firefox' ? await pw.firefox.launch() : await pw.chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ baseURL: base })).newPage(); p.setDefaultTimeout(4000); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto('/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('button.main, main button'); await p.waitForURL('**/admin');
const pic = () => store.holdPicture('art', 'body', { mime: 'image/jpeg', width: 4, height: 3, bytes: Buffer.from('x' + Math.random()) });
const saved = async () => { await p.waitForTimeout(350); return p.evaluate(() => { const a = document.activeElement, s = getSelection(); return document.querySelector('textarea[name=f_body]').value.replace(/picture:[\w-]+/g, 'P') + `   [keyboard ${a.nodeName}, selected ${s.isCollapsed ? 'nothing' : JSON.stringify(s.toString().slice(0, 40))}]`; }); };
const fix = () => {
  const box = document.querySelector('.box'), CARD = 'figure[data-picture]', el = (n) => (n instanceof Element ? n : n?.parentElement);
  const pick = (card) => { const r = document.createRange(); r.selectNode(card); const s = getSelection(); box.focus(); s.removeAllRanges(); s.addRange(r); };
  const picked = () => { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return; const r = s.getRangeAt(0); const c = [...box.querySelectorAll(CARD)].filter((x) => r.intersectsNode(x)); if (c.length !== 1) return; const o = document.createRange(); o.selectNode(c[0]); return r.toString().trim() === o.toString().trim() ? c[0] : undefined; };
  const side = (back) => { const s = getSelection(); if (!s.isCollapsed) return; let block = el(s.anchorNode); if (block === box) return; while (block && block.parentElement !== box) block = block.parentElement; if (!block || block.matches(CARD)) return;
    const next = back ? block.previousElementSibling : block.nextElementSibling; if (!next?.matches(CARD)) return; const r = document.createRange(); r.selectNodeContents(block); if (back) r.setEnd(s.anchorNode, s.anchorOffset); else r.setStart(s.anchorNode, s.anchorOffset); return r.toString() === '' ? next : undefined; };
  const out = (card) => { pick(card); document.execCommand('insertHTML', false, '<p><br></p>'); };
  for (const c of box.querySelectorAll(CARD)) if (!c.previousElementSibling || c.previousElementSibling.matches(CARD)) c.insertAdjacentHTML('beforebegin', '<p><br></p>');
  if (box.lastElementChild.matches(CARD)) box.insertAdjacentHTML('beforeend', '<p><br></p>');
  box.addEventListener('keydown', (e) => { const cap = el(e.target)?.closest('figcaption') ?? el(getSelection().anchorNode)?.closest('figcaption');
    if (cap && (e.ctrlKey || e.metaKey) && e.key === 'a') { e.preventDefault(); e.stopImmediatePropagation(); getSelection().selectAllChildren(cap); return; }
    if (el(e.target)?.closest(CARD) || cap) return;
    const back = e.key === 'Backspace', del = e.key === 'Delete'; const on = picked();
    if (on) { if (back || del) { e.preventDefault(); out(on); } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) e.preventDefault(); return; }
    const up = e.shiftKey && /^Arrow(Up|Left)$/.test(e.key), down = e.shiftKey && /^Arrow(Down|Right)$/.test(e.key); const next = (back || del || up || down) && side(back || up); if (next) { e.preventDefault(); pick(next); } }, true);
  box.addEventListener('click', (e) => { const c = e.target.closest('[data-remove]')?.closest(CARD); if (!c) return; e.preventDefault(); e.stopImmediatePropagation(); out(c); }, true);
};
const go = async (name, body, act) => { const made = createEntry(store, 'art', { title: 'T', body }); if (!made.ok) throw new Error(JSON.stringify(made)); await p.goto(`/admin/types/art/entries/${made.entry.id}`); await p.waitForSelector('.box'); if (ours) await p.evaluate(fix); console.log(`\n${name}`); try { await act(async (w) => console.log('  ', w.padEnd(22), JSON.stringify(await saved()))); } catch (e) { console.log('  threw', e.message.split('\n')[0]); } };
const k = (x, n = 1) => p.keyboard.press(x).then(() => n > 1 ? k(x, n - 1) : p.waitForTimeout(60));
const three = () => `one\n\n![a boat](picture:${pic()}) The harbour.\n\nafter`;
await go('Ctrl+A in a caption, then type', three(), async (see) => { await p.click('.box figcaption'); await k('Control+a'); await see('Ctrl+A'); await p.keyboard.type('New'); await see('typed'); });
await go('Delete at the end of the line above', three(), async (see) => { await p.click('.box p'); await k('End'); await k('Delete'); await see('once'); await k('Delete'); await see('twice'); await k('Control+z'); await see('Ctrl+Z'); });
await go('Backspace at the start of the line under', three(), async (see) => { await p.locator('.box > p').last().click(); await k('Home'); await k('Backspace'); await see('once'); await k('Backspace'); await see('twice'); await k('Control+z'); await see('Ctrl+Z'); });
await go('Remove picture, words typed first', three(), async (see) => { await p.click('.box figcaption'); await k('End'); await p.keyboard.type(' 1968'); await p.fill('.box figure input', 'two boats'); await see('typed'); await p.click('[data-remove]'); await see('Remove'); await p.keyboard.type('x'); await see('and a letter'); await k('Control+z', 2); await see('Ctrl+Z twice'); await k('Control+z'); await see('Ctrl+Z again'); await k('Control+Shift+z'); await see('forward'); });
await go('selected, then a letter', three(), async (see) => { await p.click('.box p'); await k('End'); await k('Delete'); await p.keyboard.type('z'); await see('z'); });
await go('Shift+Down from the line above, a letter', three(), async (see) => { await p.click('.box p'); await k('End'); await k('Shift+ArrowDown'); await see('Shift+Down'); await p.keyboard.type('z'); await see('z'); });
await go('two together, Remove the first', `one\n\n![a](picture:${pic()}) A.\n\n![b](picture:${pic()}) B.\n\nafter`, async (see) => { await p.locator('[data-remove]').first().click(); await see('Remove'); await k('Control+z'); await see('Ctrl+Z'); });
await go('two together, Remove both, then Ctrl+Z', `![a](picture:${pic()}) A.\n\n![b](picture:${pic()}) B.`, async (see) => { await p.locator('[data-remove]').last().click(); await p.locator('[data-remove]').click(); await see('Remove both'); await k('Control+z', 2); await see('Ctrl+Z twice'); });
await go('only a picture, a word above it', `![a](picture:${pic()}) A.`, async (see) => { await p.click('.box > p'); await p.keyboard.type('Hi'); await see('typed'); });
await go('only a picture, Remove', `![a](picture:${pic()}) A.`, async (see) => { await p.locator('[data-remove]').click(); await see('Remove'); await p.keyboard.type('hello'); await see('typed'); await k('Control+z', 3); await see('Ctrl+Z three times'); });
for (const [name, act] of [['Heading', () => p.click('[data-tool=h3]')], ['Bulleted list', () => p.click('[data-tool=ul]')], ['Quote', () => p.click('[data-tool=blockquote]')], ['Ctrl+B', () => k('Control+b')], ['Enter', () => k('Enter')], ['Ctrl+X', () => k('Control+x')]])
  await go(`selected, then ${name}`, three(), async (see) => { await p.click('.box p'); await k('End'); await k('Delete'); await act(); await see(name); await p.keyboard.type('z'); await see('z'); });
await go('all of it in a list, Heading, card in between', three(), async (see) => { await p.click('.box p'); await k('Control+a'); await p.click('[data-tool=h3]'); await see('Heading'); await p.click('[data-tool=ul]'); await see('list'); await k('Control+z', 2); await see('Ctrl+Z twice'); });
await b.close(); await app.close(); process.exit(0);
