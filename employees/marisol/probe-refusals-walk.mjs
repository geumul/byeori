import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
const root=process.argv[2], T=process.env.TMPDIR;
const {openStore}=await import(root+'/src/store.ts');
const db=T+'/w23.sqlite'; for(const s of ['','-journal'])rmSync(db+s,{force:true});
const srv=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:'3456',SALLIMMANG_DB:db},stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try{
const c=await b.newContext({javaScriptEnabled:false}); const p=await c.newPage(); p.setDefaultTimeout(8000);
const B='http://127.0.0.1:3456'; const U=B+'/admin/types/recipe';
const msg=async(q)=>(await q.locator('[role=alert],[role=status]').allInnerTexts()).join('/').replace(/\n+/g,' | ');
await p.goto(B+'/admin'); await p.fill('#password','pw'); await p.click('button');
await p.click('text=Make a type'); await p.fill('#type_label','Recipe');
for(const [i,l] of ['Title','Cook time','Method','Serves'].entries()) await p.fill(`[name=new_label_${i}]`,l);
await p.click('text=Make type'); console.log('made',await msg(p),'blanks',await p.locator('[name^=new_label_]').count());
// opened before first entry, kind changed, entry arrives
await p.selectOption('[name=kind_cook_time]','number');
const s=openStore(db); s.transaction(()=>{for(let i=0;i<3;i++)s.createEntry('recipe',{title:'t'+i,cook_time:'x'})});
await p.click('text=Save changes'); console.log('kind on frozen:',await msg(p));
// do what it says
await p.uncheck('[name=keep_cook_time]'); await p.fill('[name=new_label_0]','Minutes'); await p.selectOption('[name=new_kind_0]','number');
await p.click('text=Save changes'); console.log('followed:',await msg(p), await p.locator('legend').allInnerTexts());
// required, then undo in place
await p.check('[name=required_method]'); await p.click('text=Save changes'); console.log('required:',await msg(p));
await p.uncheck('[name=required_method]'); await p.click('text=Save changes'); console.log('undone:',await msg(p));
// stale, plus stale AND otherwise refused
const q=await c.newPage(); await q.goto(U); await p.fill('[name=label_title]','Name'); await p.click('text=Save changes');
await q.check('[name=required_method]'); await q.fill('[name=label_title]','Dish'); await q.click('text=Save changes'); console.log('stale+required:',await msg(q));
const [n]=await Promise.all([c.waitForEvent('page'),q.click('text=Open the type as it is now')]); await n.waitForLoadState();
console.log('new tab',n.url(),await n.inputValue('[name=label_title]'),'| old tab still',await q.inputValue('[name=label_title]'));
await n.fill('[name=label_title]','Dish'); await n.click('text=Save changes'); console.log('again there:',await msg(n));
s.close();
}finally{await b.close();srv.kill()}
