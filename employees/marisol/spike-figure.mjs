// node spike-figure.mjs <checkout> [chromium|firefox|webkit] [shot.png]: a picture with its boxes INSIDE the editing box (#180, piece 2).
// PUT_AS=lock: contenteditable=false set again after insertHTML, Safari takes it out. PUT_AS=bare: that, and no new line made first.
// Nothing of sallimmang's in it, only what a browser does. First with caption and description as boxes in the card, then as words only.
import http from 'node:http'; import { resolve } from 'node:path'; import { createRequire } from 'node:module';
const co = resolve(process.argv[2]), kind = process.argv[3] ?? 'chromium', shot = process.argv[4];
const pw = createRequire(co + '/package.json')('playwright-core');
const page0 = `<!doctype html><meta charset=utf-8><style>.box{border:1px solid;padding:8px;width:340px}figure{border:1px solid #999;margin:8px 0;padding:6px}img{width:60px;height:40px;background:#9bc}</style>
<button id=before>before</button><div class=box contenteditable=true role=textbox aria-multiline=true aria-label=Body></div><button id=after>after</button>
<script>
const box=document.querySelector('.box');document.execCommand('defaultParagraphSeparator',false,'p');document.execCommand('styleWithCSS',false,'false');
let n=0;
const card=(state,boxes)=>'<figure contenteditable="false" data-n="'+(++n)+'" data-state="'+state+'"><img alt="">'+(state==='adding'?'<i>Adding</i>':'')+(boxes?'<textarea class="cap" rows="1" aria-label="Caption"></textarea><input class="alt" aria-label="What is in it"><button type="button">Remove picture</button>':'<figcaption></figcaption>')+'</figure>';
window.fill=(h)=>{box.innerHTML=h};
const PUT='PUT_AS';window.put=(state,boxes)=>{if(PUT!=='bare')document.execCommand('insertParagraph');document.execCommand('insertHTML',false,card(state,boxes)+(navigator.userAgent.includes('Firefox')?'':'<p><br></p>'));window.held=box.querySelector('figure[data-n="'+n+'"]');if(PUT!=='')window.held.contentEditable='false'};
window.arrived=(held)=>{const f=held?window.held:box.querySelector('figure[data-state=adding]');if(!f)return 'no card in the box';f.dataset.state='there';f.querySelector('i').remove();f.querySelector('img').setAttribute('src','data:image/gif;base64,R0lGODlhAQABAAAAACw=');return 'ok'};
window.caret=(sel,end)=>{box.focus();const e=box.querySelector(sel);const r=document.createRange();r.selectNodeContents(e);r.collapse(!end);const s=getSelection();s.removeAllRanges();s.addRange(r)};
window.selectCard=()=>{const f=box.querySelector('figure');box.focus();const r=document.createRange();r.selectNode(f);const s=getSelection();s.removeAllRanges();s.addRange(r)};
window.view=()=>[...box.childNodes].map(function v(e){if(e.nodeType===3)return JSON.stringify(e.data);if(e.nodeName==='FIGURE'){const c=e.querySelector('.cap'),a=e.querySelector('.alt');return '[PIC '+e.dataset.state+(c?' cap='+c.value+' alt='+a.value:'')+(e.getAttribute('contenteditable')==='false'?'':' EDITABLE')+(e.querySelector('img')?'':' NOIMG')+']'}
 return e.querySelector&&e.querySelector('figure')?e.nodeName.toLowerCase()+'{'+[...e.childNodes].map(v).join(' ')+'}':e.nodeName.toLowerCase()+':'+e.textContent}).join(' | ');
</script>`;
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(page0.replace('PUT_AS', process.env.PUT_AS ?? '')); }).listen(0, '127.0.0.1'); await new Promise((r) => srv.on('listening', r));
const b = await pw[kind].launch(kind === 'chromium' ? { channel: 'chrome' } : {}); const p = await b.newPage({ viewport: { width: 375, height: 700 } }); p.setDefaultTimeout(4000); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
const mac = process.platform === 'darwin', mod = mac ? 'Meta' : 'Control', redoKey = mac ? 'Meta+Shift+z' : 'Control+Shift+z';
const ev = (f, ...a) => p.evaluate(([f, a]) => window[f](...a), [f, a]); const view = () => ev('view');
const key = async (k, times = 1) => { for (let i = 0; i < times; i++) { await p.keyboard.press(k); await p.waitForTimeout(30); } }; const type = (t) => p.keyboard.type(t);
const undo = (n = 1) => key(`${mod}+z`, n), redo = (n = 1) => key(redoKey, n);
let odd = 0;
const see = async (name, want) => { const got = await view(); const ok = want === undefined ? '    ' : got === want ? 'ok  ' : (odd++, 'ODD '); console.log(`${ok} ${name}\n        ${got}${ok === 'ODD ' ? `\n  want  ${want}` : ''}`); };
const where = () => p.evaluate(() => { const a = document.activeElement; return a.className || a.id || a.nodeName; });
const fresh = async () => { await p.goto(`http://127.0.0.1:${srv.address().port}/`); await ev('fill', '<p>one</p><p>two</p><p>three</p>'); await ev('caret', 'p:nth-child(2)', true); };
const step = async (name, f) => { console.log(`\n## ${name}`); try { await fresh(); await f(); } catch (e) { odd++; console.log('ODD  threw', e.message.split('\n')[0]); } };
const P = 'p:one | p:two | ', END = ' | p: | p:three';
for (const boxes of [true, false]) {
  const pic = (state, cap = '', alt = '') => `[PIC ${state}${boxes ? ` cap=${cap} alt=${alt}` : ''}]`;
  console.log(`\n==================== ${kind}: ${boxes ? 'boxes in the card' : 'only words in the card'}`);
  await step('put in, words after it, back, forward', async () => {
    await ev('put', 'there', boxes); await see('put in', P + pic('there') + END);
    await type('next'); await see('typed after', P + pic('there') + ' | p:next | p:three');
    await undo(4); await see('Ctrl+Z four times'); await redo(4); await see('and forward', P + pic('there') + ' | p:next | p:three');
  });
  await step('the upload finishes, then Ctrl+Z over it, then forward', async () => {
    await type('A'); await ev('put', 'adding', boxes); await type('while'); await see('typed while it goes up');
    console.log('        arrived:', await ev('arrived')); await type('B'); await see('arrived', 'p:one | p:twoA | ' + pic('there') + ' | p:whileB | p:three');
    for (let i = 1; i <= 7; i++) { await undo(); await see(`Ctrl+Z ${i}`); }
    await redo(7); await see('forward seven', 'p:one | p:twoA | ' + pic('there') + ' | p:whileB | p:three');
  });
  await step('Ctrl+Z took the card away, THEN the upload finishes, then forward', async () => {
    await ev('put', 'adding', boxes); await undo(4); await see('taken back', 'p:one | p:two | p:three'); console.log('        arrived:', await ev('arrived')); await redo(4); await see('forward: stuck on adding?');
    await fresh(); await ev('put', 'adding', boxes); await undo(4); console.log('        arrived, on the card we held on to:', await ev('arrived', true)); await redo(4); await see('forward', P + pic('there') + END);
  });
  await step('Backspace after it, and selected and deleted, then Ctrl+Z', async () => {
    await ev('put', 'there', boxes); await ev('caret', 'figure + p'); await key('Backspace'); await see('one plain Backspace in the empty line after it, nothing of ours');
    await fresh(); await ev('put', 'there', boxes); if (boxes) { await p.click('.cap'); await type('Boats'); await p.click('.alt'); await type('A boat'); }
    await ev('selectCard'); await p.evaluate(() => { document.execCommand('delete'); }); await see('selected and deleted'); await undo(); await see('Ctrl+Z once', P + pic('there', 'Boats', 'A boat') + END);
  });
  await step('Enter, letters and arrows round it', async () => {
    await ev('put', 'there', boxes); await ev('caret', 'p:nth-child(2)', true); await key('ArrowDown'); console.log('        down from the line above: keyboard is in', await where()); await type('x'); await see('x typed there');
    await fresh(); await ev('put', 'there', boxes); await ev('caret', 'figure + p'); await key('ArrowUp'); await type('y'); await see('up from the line under, y typed');
    await fresh(); await ev('put', 'there', boxes); await ev('caret', 'p:nth-child(2)', true); await key('Delete'); await see('Delete at the end of the line above');
    await fresh(); await ev('put', 'there', boxes); await ev('selectCard'); await type('z'); await see('selected, a letter typed');
  });
  await step('all selected and deleted, then Ctrl+Z', async () => {
    await ev('put', 'there', boxes); if (boxes) { await p.click('.cap'); await type('Boats'); } await ev('caret', 'p'); await key(`${mod}+a`); await key('Backspace'); await see('all deleted'); await undo(); await see('Ctrl+Z', P + pic('there', boxes ? 'Boats' : '') + END);
  });
  if (!boxes) continue;
  await step('typing in the caption', async () => {
    await ev('put', 'there', true); await type('next'); await p.click('.cap'); await type('Boats'); await key('ArrowLeft', 2); await type('_'); await see('typed, arrows, typed', P + '[PIC there cap=Boa_ts alt=] | p:next | p:three');
    console.log('        keyboard is in', await where()); await key('Backspace'); await key('End'); await key('Backspace'); await see('Backspace twice', P + '[PIC there cap=Boat alt=] | p:next | p:three');
    await key(`${mod}+a`); await type('New'); await see('all in the caption, typed over', P + '[PIC there cap=New alt=] | p:next | p:three');
    await key('Tab'); console.log('        Tab goes to', await where()); await type('A boat'); await key('Tab'); console.log('        Tab goes to', await where()); await key('Tab'); console.log('        Tab goes to', await where()); await see('both filled', P + '[PIC there cap=New alt=A boat] | p:next | p:three');
  });
  await step('Ctrl+Z in the caption takes back the caption only', async () => {
    await ev('put', 'there', true); await type('next'); await p.click('.cap'); await type('Boats'); await undo(); await see('Ctrl+Z 1'); await undo(); await see('Ctrl+Z 2', P + '[PIC there cap= alt=] | p:next | p:three'); await undo(3); await see('and 3 more', P + '[PIC there cap= alt=] | p:next | p:three'); console.log('        keyboard is in', await where());
  });
  await step('caption typed, then words in the text, Ctrl+Z in the text', async () => {
    await ev('put', 'there', true); await p.click('.cap'); await type('Boats'); await ev('caret', 'figure + p'); await type('next'); for (let i = 1; i < 4; i++) { await undo(); await see(`Ctrl+Z ${i}`); } await undo(4); await see('and 4 more'); await redo(8); await see('forward: the caption back?', P + '[PIC there cap=Boats alt=] | p:next | p:three');
  });
  await step('Enter in the description, a word taken out', async () => {
    await ev('put', 'there', true); await p.click('.alt'); await type('a'); await key('Enter'); await type('b'); await see('Enter in the description', P + '[PIC there cap= alt=ab]' + END); await p.dblclick('.alt'); await key('Backspace'); await see('double click and Backspace in it', P + '[PIC there cap= alt=]' + END);
  });
  await step('Ctrl+B in the caption', async () => {
    await ev('put', 'there', true); await p.click('.cap'); await type('Boats'); await key(`${mod}+b`); await type('x'); await see('Ctrl+B in the caption', P + '[PIC there cap=Boatsx alt=]' + END); if (shot) await p.screenshot({ path: shot });
  });
}
console.log(`\n${kind}: ${odd} odd`); await b.close(); srv.close();
