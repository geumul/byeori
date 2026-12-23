// walk the entry form in headless chrome against a fresh server
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
const repo = '/home/runner/work/byeori/byeori/work/sallimmang';
const out = '/home/runner/work/byeori/byeori/work/walk';
rmSync(`${out}/db.sqlite`, { force: true });
const server = spawn(process.execPath, [`${repo}/src/main.ts`], { env: { ...process.env, SALLIMMANG_PASSWORD: 'pw', PORT: '3111', SALLIMMANG_DB: `${out}/db.sqlite` }, stdio: 'ignore' });
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9333', `--user-data-dir=${out}/prof`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const base = 'http://127.0.0.1:3111';
try {
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(200);
    try { await fetch(base + '/admin/login'); target = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page'); } catch {}
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m.result); wait.delete(m.id); } };
  const cdp = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) console.log('JSERR', expression.slice(0,80), r.exceptionDetails.exception?.description?.slice(0,200)); return r.result?.value; };
  const size = (w, h) => cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const go = async (p) => { await cdp('Page.navigate', { url: base + p }); await sleep(600); };
  const shot = async (name) => { const s = await cdp('Page.captureScreenshot', { captureBeyondViewport: true }); writeFileSync(`${out}/${name}.png`, Buffer.from(s.data, 'base64')); };
  const text = async (label) => console.log(`--- ${label} [${await js('location.pathname+location.search')}] focus=${await js('document.activeElement.name||document.activeElement.getAttribute("role")||document.activeElement.tagName')}\n` + await js('document.querySelector("main")?.innerText ?? document.body.innerText'));
  const set = (name, value) => js(`(()=>{const e=document.querySelector('[name="${name}"]'); if(!e) return 'no ${name}'; if(e.type==='checkbox') e.checked=${JSON.stringify(value)}; else e.value=${JSON.stringify(value)}; return 'ok'})()`);
  const press = async (label) => { const r = await js(`(()=>{const b=[...document.querySelectorAll('button,a')].find(b=>b.textContent.trim()===${JSON.stringify(label)}); if(!b) return 'no button'; b.click(); return 'ok'})()`); if (r !== 'ok') console.log(label, r); await sleep(800); };
  const post = async (path, form) => { const c = (await cdp('Network.getCookies', { urls: [base + path] })).cookies.map((c) => c.name + '=' + c.value).join('; '); const r = await fetch(base + path, { method: 'POST', redirect: 'manual', headers: { cookie: c, origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form).toString() }); return r.status + ' ' + r.headers.get('location'); };

  await size(1100, 900);
  await go('/admin/login'); await set('password', 'pw'); await press('Log in');
  console.log(await post('/admin/types', { type_label: 'Cook', new_label_0: 'Name', new_kind_0: 'text', new_required_0: 'on' }));
  console.log(await post('/admin/types', { type_label: 'Event', new_label_0: 'Title', new_kind_0: 'text', new_required_0: 'on', new_label_1: 'Date', new_kind_1: 'date', new_label_2: 'Seats', new_kind_2: 'number', new_label_3: 'Notes', new_kind_3: 'long_text', new_label_4: 'Indoors', new_kind_4: 'yes_no', new_label_5: 'Kind', new_kind_5: 'choice', 'choice-lines-new-5': 'Dinner\nPicnic', new_label_6: 'Host', new_kind_6: 'reference', new_target_6: 'cook' }));
  await go('/admin/types/cook/entries/new'); await set('name', 'Ana'); await set('field_name', 'Ana');
  await js(`document.querySelector('form.sheet input[type=text]').value='Ana'`); await press('Add entry');

  await go('/admin/types/event/entries/new'); await text('new'); await shot('new');
  console.log(await js(`[...document.querySelectorAll('form.sheet input,form.sheet select,form.sheet textarea')].map(e=>e.name+':'+e.type).join(' ')`));
  await set('Seats', 'twelve');
  await js(`(()=>{const f=document.querySelector('form.sheet'); const t=[...f.querySelectorAll('input[type=text]:not([type=hidden])')]; t[1].value='next friday'; t[2].value='twelve';})()`);
  await press('Add entry'); await text('refused'); await shot('refused');
  await js(`(()=>{const f=document.querySelector('form.sheet'); const t=[...f.querySelectorAll('input[type=text]')]; t[0].value='Harvest supper'; t[1].value='2027-09-20'; t[2].value='12'; f.querySelector('textarea').value='Bring a dish.\\nDoors at six.'; const s=[...f.querySelectorAll('select')]; s.forEach(x=>x.selectedIndex=x.options.length-1)})()`);
  await press('Add entry'); await text('added'); await shot('added');
  await press('Open it'); await text('change'); await shot('change');
  await js(`document.querySelector('form.sheet input[type=text]').value='Harvest supper, moved'`); await press('Save entry'); await text('saved'); await shot('saved'); const ev = await js('location.pathname'); await go('/admin/types/cook/entries'); await js('document.querySelector(".rows a").click()'); await sleep(800); await press('Delete this entry'); await press('Delete entry'); await text('cook delete refused'); await shot('cook-refused'); await go(ev);
  await size(375, 800); await shot('change-phone');
  console.log('overflow', await js('document.documentElement.scrollWidth'), 'tab order:', await js(`[...document.querySelectorAll('main a, main button, main input:not([type=hidden]), main select, main textarea')].map(e=>(e.textContent.trim()&&e.tagName!=='SELECT'&&e.tagName!=='TEXTAREA'?e.textContent.trim():e.name)).join(' | ')`));
  await press('Delete this entry'); await text('delete'); await shot('delete-phone');
  await size(1100, 900); await shot('delete');
  await press('Delete entry'); await text('deleted');
  await go('/admin/types/cook/entries');
  ws.close();
} finally { chrome.kill(); server.kill(); }
