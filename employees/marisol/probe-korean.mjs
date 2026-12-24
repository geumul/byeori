// probe-korean.mjs <checkout> (Chrome): a Korean syllable composed over selections with a picture card in or around them (#371). Prints the text that would be saved, you read it.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module';
const co = resolve(process.argv[2]), m = (f) => import(`${co}/src/${f}`), pw = createRequire(`${co}/package.json`)('playwright-core'); const { buildApp } = await m('app.ts'), { openStore } = await m('store.ts'), { createEntry } = await m('entries.ts');
const store = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'k-')), 'a.db')), f = (key, label, kind) => ({ key, label, kind, required: false, hidden: false }); store.createType({ key: 'art', label: 'Article', fields: [f('title', 'Title', 'text'), f('body', 'Body', 'rich_text')] });
const app = buildApp({ store, password: 'pw', wrongGuessDelayMs: 0 }), base = await app.listen({ port: 0, host: '127.0.0.1' }), b = await pw.chromium.launch({ channel: 'chrome' }), p = await (await b.newContext({ baseURL: base })).newPage(); p.setDefaultTimeout(5000);
await p.goto('/admin/login'); await p.fill('input[type=password]', 'pw'); await p.click('main button'); await p.waitForURL('**/admin');
const sel = (a, i, z, j) => p.evaluate(([a, i, z, j]) => { const at = (s) => { const n = document.querySelector('.box ' + (s.startsWith('p') ? '> ' : '') + s); return n.firstChild?.nodeType === 3 ? n.firstChild : n; }; const [x, y] = [at(a), at(z)]; const r = document.querySelector('.box'); (x.parentElement.closest('figcaption') ?? r).focus(); getSelection().setBaseAndExtent(x, i, y, j); return getSelection().toString(); }, [a, i, z, j]);
const card = () => { const id = store.holdPicture('art', 'body', { mime: 'image/jpeg', width: 4, height: 3, bytes: Buffer.from('x' + Math.random()) }); return `![a boat](picture:${id}) The boat.`; };
for (const [name, body, how] of [
  ['all, card in the middle', () => `One two.\n\n${card()}\n\nThree four.`, async () => { await p.locator('.box p').first().click(); await p.keyboard.press('Control+A'); }],
  ['all, card last', () => `One two.\n\n${card()}`, async () => { await p.locator('.box p').first().click(); await p.keyboard.press('Control+A'); }],
  ['all, card first', () => `${card()}\n\nThree four.`, async () => { await p.locator('.box p').last().click(); await p.keyboard.press('Control+A'); }],
  ['all, only a card', () => card(), async () => { await p.locator('.box').click({ position: { x: 5, y: 5 } }); await p.keyboard.press('Control+A'); }],
  ['from One into Three', () => `One two.\n\n${card()}\n\nThree four.`, () => sel('p:first-child', 4, 'p:last-child', 5)],
  ['backwards, Three to One', () => `One two.\n\n${card()}\n\nThree four.`, () => sel('p:last-child', 5, 'p:first-child', 4)],
  ['a word in the caption, no card in it', () => `One two.\n\n${card()}\n\nThree four.`, () => sel('figcaption', 4, 'figcaption', 8)],
  ['from One into the caption', () => `One two.\n\n${card()}\n\nThree four.`, () => sel('p:first-child', 4, 'figcaption', 3)],
  ['a word, no card near', () => `One two.\n\n${card()}\n\nThree four.`, () => sel('p:first-child', 0, 'p:first-child', 3)]]) {
  const { id } = createEntry(store, 'art', { title: 't', body: body() }).entry; await p.goto('/admin/types/art/entries/' + id); await p.locator('.box').waitFor(); const picked = await how(); const c = await p.context().newCDPSession(p);
  for (const t of ['ㅎ', '하', '한']) await c.send('Input.imeSetComposition', { text: t, selectionStart: 1, selectionEnd: 1 }); await c.send('Input.insertText', { text: '한' }); for (const t of ['ㄱ', '그', '글']) await c.send('Input.imeSetComposition', { text: t, selectionStart: 1, selectionEnd: 1 }); await c.send('Input.insertText', { text: '글' });
  const seen = await p.evaluate(() => document.querySelector('.box').innerText.replace(/\s+/g, ' ')); if (process.argv[3] === 'undo') { await p.keyboard.press('Control+Z'); await p.keyboard.press('Control+Z'); await p.keyboard.press('Control+Z'); }
  await p.getByRole('button', { name: 'Save entry' }).click(); await p.waitForLoadState(); await p.waitForTimeout(150); console.log(name.padEnd(38), JSON.stringify(store.getEntry('art', id).data.body?.replace(/picture:[\w-]+/g, 'picture:X')), '\n      in the box', seen); }
await b.close(); await app.close(); store.close();
