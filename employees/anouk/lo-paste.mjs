// Paste what LibreOffice Calc copied (lo-copy.py) into a textarea in real Chrome, post it, print what the server got.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
const T = process.env.TMPDIR;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lo = `${T}/lo-root/opt/libreoffice26.2/program`;
const office = spawn(`${lo}/python`, [`${T}/probe/lo-copy.py`, `${lo}/soffice`, `${T}/work/profile`], { stdio: ['pipe', 'pipe', 'inherit'] });
await new Promise((ok, no) => { office.stdout.on('data', (d) => String(d).includes('copied') && ok()); office.on('exit', (c) => no(new Error('lo exit ' + c))); });
let posted;
const server = createServer((q, a) => {
  let body = '';
  q.on('data', (d) => (body += d));
  q.on('end', () => { if (q.method === 'POST') posted = body; a.setHeader('content-type', 'text/html; charset=utf-8'); a.end('<form method=post><textarea name=rows autofocus></textarea></form>'); });
}).listen(3999, '127.0.0.1');
const chrome = spawn('google-chrome', ['--no-sandbox', '--no-first-run', `--user-data-dir=${T}/work/chrome`, '--remote-debugging-port=9333', 'http://127.0.0.1:3999/'], { stdio: 'ignore' });
let page;
for (let i = 0; i < 60 && !page; i++) { await sleep(500); page = await fetch('http://127.0.0.1:9333/json').then((r) => r.json()).then((l) => l.find((t) => t.url.includes('3999')), () => null); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await sleep(1500);
await send('Runtime.evaluate', { expression: 'document.querySelector("textarea").focus()' });
await send('Input.dispatchKeyEvent', { type: 'keyDown', modifiers: 2, key: 'v', code: 'KeyV', windowsVirtualKeyCode: 86, commands: ['paste'] });
await sleep(1500);
await send('Runtime.evaluate', { expression: 'document.forms[0].submit()' });
await sleep(1500);
console.log(JSON.stringify(new URLSearchParams(posted ?? '').get('rows')));
chrome.kill(); office.stdin.write('\n'); server.close(); ws.close();
