// node spike-box.mjs <checkout>: could the box for formatted text (#170, part 4) be contenteditable + execCommand, with src/rich-text.ts itself
// in the browser (types stripped by Node)? Prints the HTML Chrome makes for each button, what reading it back gives, and what Ctrl+Z does.
import http from 'node:http'; import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { createRequire, stripTypeScriptTypes } from 'node:module';
const co = resolve(process.argv[2]); const { chromium } = createRequire(co + '/package.json')('playwright-core');
const js = (f) => stripTypeScriptTypes(readFileSync(`${co}/src/${f}`, 'utf8'));
const box = `
import { writeRich, readRich, richHtml } from '/rich-text.ts';
const BLOCK = { P: 1, DIV: 1, H2: 1, H3: 1, UL: 1, OL: 1, BLOCKQUOTE: 1, LI: 1 };
const spans = (node, on = {}) => [...node.childNodes].flatMap((n) => n.nodeType === 3 ? [{ text: n.data.replaceAll('\\u00a0', ' '), ...on }] : n.nodeName === 'BR' ? [{ text: '\\n', ...on }]
  : spans(n, { ...on, ...(/^(B|STRONG)$/.test(n.nodeName) && { bold: true }), ...(/^(I|EM)$/.test(n.nodeName) && { italic: true }), ...(n.nodeName === 'A' && { link: n.getAttribute('href') }) }));
export const blocks = (el) => [...el.childNodes].flatMap((n) => { const t = n.nodeName;
  if (t === 'H2' || t === 'H3') return [{ kind: 'heading', level: +t[1], text: spans(n) }];
  if (t === 'UL' || t === 'OL') return [{ kind: 'list', numbered: t === 'OL', items: [...n.children].map((li) => spans(li)) }];
  if (t === 'BLOCKQUOTE') return [{ kind: 'quote', paragraphs: [...n.childNodes].some((c) => BLOCK[c.nodeName]) ? [...n.children].map((p) => spans(p)) : [spans(n)] }];
  if (t === 'P' || t === 'DIV') return [...n.children].some((c) => BLOCK[c.nodeName]) ? blocks(n) : [{ kind: 'paragraph', text: spans(n) }];
  return [{ kind: 'paragraph', text: spans({ childNodes: [n] }) }]; });
window.read = () => writeRich(blocks(document.querySelector('#e')));
window.show = (s) => { document.querySelector('#e').innerHTML = String(richHtml(readRich(s).blocks)); };
window.ready = true;`;
const srv = http.createServer((q, r) => { const f = q.url.slice(1); const code = f === 'box.js' ? box : /^(rich-text|html)\.ts$/.test(f) ? js(f) : undefined;
  r.setHeader('content-type', code ? 'text/javascript' : 'text/html; charset=utf-8'); r.end(code ?? '<!doctype html><div id="e" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Body"></div><script type="module" src="/box.js"></script>'); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const browser = await chromium.launch({ channel: 'chrome' }); const page = await browser.newPage(); page.on('pageerror', (e) => console.log('ERROR', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction('window.ready');
const cmd = (c, v) => page.evaluate(([c, v]) => document.execCommand(c, false, v), [c, v]); const html = () => page.evaluate(() => document.querySelector('#e').innerHTML); const read = () => page.evaluate(() => window.read());
const say = async (what) => console.log(`${what}\n   ${await html()}\n   ${JSON.stringify(await read())}`);
const start = '## Pier\n\nIt is **new** and [open](https://a.example).\ntwo lines\n\n- one\n- two\n\n> said so';
const fresh = async (s = '') => { await page.evaluate((s) => window.show(s), s); await page.focus('#e'); await cmd('defaultParagraphSeparator', 'p'); await cmd('styleWithCSS', 'false'); await page.keyboard.press('Control+End'); };
await fresh(start); console.log('shown and read back is the same:', (await read()) === start);
await fresh(); await cmd('formatBlock', 'p'); await page.keyboard.type('one'); await page.keyboard.press('Enter'); await page.keyboard.type('two'); await page.keyboard.press('Shift+Enter'); await page.keyboard.type('three'); await say('typing, Enter, Shift+Enter');
for (const [name, c, v] of [['heading', 'formatBlock', 'h2'], ['plain again', 'formatBlock', 'p'], ['list', 'insertUnorderedList'], ['list off', 'insertUnorderedList'], ['quote', 'formatBlock', 'blockquote'], ['plain again', 'formatBlock', 'p']]) { await cmd(c, v); await say(name); }
await page.keyboard.press('Shift+Home'); await cmd('bold'); await say('bold'); await cmd('createLink', 'https://a.example'); await say('link'); await cmd('unlink'); await say('unlink');
for (let i = 0; i < 4; i++) { await page.keyboard.press('Control+z'); await say(`Ctrl+Z ${i + 1}`); }
await fresh('a'); await cmd('insertHTML', '<h2>Pasted</h2><p>x <b>y</b></p><ul><li>one</li></ul>'); await say('insertHTML, as a paste'); await page.keyboard.press('Control+z'); await say('Ctrl+Z after it');
await fresh('- one\n- two'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.keyboard.type('out'); await say('Enter twice in a list');
await fresh('## Head'); await page.keyboard.press('Enter'); await page.keyboard.type('after'); await say('Enter after a heading');
await fresh('> said'); await page.keyboard.press('Enter'); await page.keyboard.type('more'); await say('Enter in a quote');
// Korean, letter by letter as an input method does it: composing ㅎ 하 한, then the next syllable.
const cdp = await page.context().newCDPSession(page); const compose = (text) => cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length }); const done = (text) => cdp.send('Input.insertText', { text });
const hangul = async (...steps) => { for (const syllable of steps) { for (const s of syllable) await compose(s); await done(syllable.at(-1)); } };
await fresh('가'); await cmd('bold'); await hangul(['ㅅ', '서', '서', '서울'].slice(0, 3), ['ㅇ', '우', '울']); await cmd('bold'); await hangul(['ㅇ', '에', '에서']); await say('bold while writing Korean, then off in the middle of a word');
await fresh('가'); await compose('ㅎ'); await compose('하'); await cmd('bold'); await say('bold pressed while a syllable is open'); await done('한'); await say('and finished');
await fresh('- 가'); await compose('나'); await page.keyboard.press('Enter'); await page.keyboard.type('x'); await say('Enter while a syllable is open, in a list');
for (let i = 0; i < 3; i++) await page.keyboard.press('Control+z'); await say('Ctrl+Z three times');
await browser.close(); srv.close();
