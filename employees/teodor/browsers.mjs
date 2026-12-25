import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
const repo = process.env.REPO ?? '/home/runner/work/byeori/byeori/work/sallimmang'; // REPO=work/old for an upgrade walk
const out = '/home/runner/work/byeori/byeori/work/walk';
if (!process.env.KEEP) rmSync(`${out}/db.sqlite`, { force: true }); rmSync(`${out}/prof1`, { recursive: true, force: true }); rmSync(`${out}/prof2`, { recursive: true, force: true });
const server = spawn(process.execPath, [`${repo}/src/main.ts`], { env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: '3111', SALLIMMANG_DB: `${out}/db.sqlite` }, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const base = 'http://127.0.0.1:3111';
const chromes = [];
async function browser(n) {
  const port = 9340 + n;
  chromes.push(spawn('google-chrome', ['--headless=new', '--no-sandbox', `--remote-debugging-port=${port}`, `--user-data-dir=${out}/prof${n}`, 'about:blank'], { stdio: 'ignore' }));
  let target;
  for (let i = 0; i < 100 && !target; i++) { await sleep(200); try { await fetch(base + '/admin/login'); target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m.result); wait.delete(m.id); } };
  const cdp = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) console.log('JSERR', expression.slice(0,80), r.exceptionDetails.exception?.description?.slice(0,200)); return r.result?.value; };
  const size = (w, h) => cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const go = async (p) => { await cdp('Page.navigate', { url: p.startsWith('http') ? p : base + p }); await sleep(600); };
  const shot = async (name) => { const s = await cdp('Page.captureScreenshot', { captureBeyondViewport: true }); writeFileSync(`${out}/${name}.png`, Buffer.from(s.data, 'base64')); };
  const text = async (label) => console.log(`\n--- ${n===1?'OWNER':'OTHER'} ${label} [${await js('location.pathname+location.search')}]\n` + await js('document.body.innerText'));
  const set = (sel, value) => js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return 'no ${sel.replace(/'/g,'')}'; if(e.type==='checkbox'||e.type==='radio') e.checked=${JSON.stringify(value)}; else e.value=${JSON.stringify(value)}; return 'ok'})()`).then((r) => r !== 'ok' && console.log(r));
  const press = async (label) => { const r = await js(`(()=>{const b=[...document.querySelectorAll('button,a,summary')].find(b=>b.textContent.trim()===${JSON.stringify(label)}); if(!b) return 'no button'; b.click(); return 'ok'})()`); if (r !== 'ok') console.log(label, r); await sleep(1000); };
  const inputs = () => js(`[...document.querySelectorAll('main input,main select,main textarea')].filter(e=>e.type!=='hidden').map(e=>e.name+':'+e.type+(e.readOnly?':ro':'')).join(' ')`);
  const post = async (path, form) => { const c = (await cdp('Network.getCookies', { urls: [base + path] })).cookies.map((c) => c.name + '=' + c.value).join('; '); const r = await fetch(base + path, { method: 'POST', redirect: 'manual', headers: { cookie: c, origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form).toString() }); return r.status + ' ' + r.headers.get('location'); };
  await size(375, 800);
  return { cdp, js, size, go, shot, text, set, press, inputs, post };
}
export { browser, base, sleep };
export const stop = () => { chromes.forEach((c) => c.kill()); server.kill(); };
