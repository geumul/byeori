// Real Chrome, JS off: server restarts while an entry form is open. Save, log in in the new tab, Send again: is the text there?
// node probe-session-lost.mjs <checkout>. Needs playwright-core next to it.
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { rmSync } from 'node:fs';
const root=process.argv[2], db=process.env.TMPDIR+'/sl.sqlite'; for(const s of ['','-journal'])rmSync(db+s,{force:true});
const boot=async()=>{const c=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:'3458',SALLIMMANG_DB:db},stdio:'ignore'});await new Promise(r=>setTimeout(r,1500));return c};
const restart=async()=>{srv.kill();await new Promise(r=>setTimeout(r,700));srv=await boot()};
let srv=await boot(); const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try{const c=await b.newContext({javaScriptEnabled:false});const p=await c.newPage();p.setDefaultTimeout(8000);const B='http://127.0.0.1:3458/admin';
const say=async(w,q=p)=>console.log(w,q.url().slice(21),'|',(await q.locator('[role=alert],[role=status]').allInnerTexts()).join('/').replace(/\n+/g,' '));
await p.goto(B);await p.fill('#password','pw');await p.click('button');await p.click('text=Make a type');await p.fill('#type_label','Recipe');await p.fill('[name=new_label_0]','Title');await p.fill('[name=new_label_1]','Steps');await p.selectOption('[name=new_kind_1]','long_text');await p.click('text=Make type');
const text='chop "onions" & <garlic>\n\n밥 짓기';
await p.goto(B+'/types/recipe/entries/new');await p.fill('[name=f_title]','Soup');await p.fill('[name=f_steps]',text);
await restart();
await p.click('text=Add entry');await say('save while logged out:');
await Promise.all([p.waitForEvent('load'),p.click('button:has-text("Send again")')]);await say('impatient, sent before logging in:');
const [n]=await Promise.all([c.waitForEvent('page'),p.click('text=Log in (opens')]);await n.fill('#password','pw');await n.click('button');await n.waitForLoadState();console.log('new tab',n.url());
await Promise.all([p.waitForEvent('load'),p.click('button:has-text("Send again")')]);await say('sent again:');
console.log('typed text intact:',(await p.inputValue('[name=f_title]'))==='Soup',(await p.inputValue('[name=f_steps]'))===text);
await p.fill('[name=f_title]','Better soup');await restart();await p.click('text=Save entry');await say('change while logged out:');
await n.goto(B+'/login');await n.fill('#password','pw');await n.click('button');await n.waitForLoadState();await Promise.all([p.waitForEvent('load'),p.click('button:has-text("Send again")')]);await say('sent again:');console.log(await p.inputValue('[name=f_title]'));
await p.click('text=Log out');await say('logged out:');
}finally{await b.close();srv.kill()}
