import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
const root=process.argv[2], T=process.env.TMPDIR;
const {openStore}=await import(root+'/src/store.ts');
const db=T+'/walk.sqlite'; for(const s of ['','-journal'])rmSync(db+s,{force:true});
const srv=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:'3456',SALLIMMANG_DB:db},stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try{
const c=await b.newContext({javaScriptEnabled:false}); const p=await c.newPage(); p.setDefaultTimeout(8000);
const B='http://127.0.0.1:3456';
const say=async(l)=>console.log('##',l,'|',p.url(),'|',(await p.locator('[role=alert],[role=status]').allInnerTexts()).join(' / '));
await p.goto(B+'/admin'); await say('open');
await p.fill('#password','pw'); await p.click('button'); await say('in');
await p.click('text=Make a type');
await p.fill('#type_label','Recipe');
const lab=(n)=>p.locator(`[name=new_label_${n}]`);
await lab(0).fill('Title'); await p.check('[name=new_required_0]'); await lab(1).fill('Cook time'); await p.selectOption('[name=new_kind_1]','number');
await p.screenshot({path:T+'/new.png',fullPage:true});
await p.click('text=Make type'); await say('made');
await lab(0).fill('Method'); await p.selectOption('[name=new_kind_0]','long_text'); await lab(1).fill('Serves'); await p.click('text=Save changes'); await say('4 fields');
console.log(await p.locator('legend').allInnerTexts());
// enter key in first field: which button?
// stale
const p2=await c.newPage(); await p2.goto(B+'/admin/types/recipe');
await p.fill('[name=label_title]','Name'); await p.click('text=Save changes'); await say('first tab');
await p2.fill('[name=label_title]','Dish'); await p2.locator('[name=new_label_0]').fill('Notes'); await p2.click('text=Save changes');
console.log('stale:',p2.url(),await p2.locator('[role=alert]').innerText(), 'links:',await p2.locator('main a').allInnerTexts());
p2.on('dialog',d=>d.accept()); await p2.reload(); console.log('after reload:',await p2.locator('[role=alert]').allInnerTexts(), await p2.inputValue('[name=label_title]'));
await p2.screenshot({path:T+'/stale.png',fullPage:true});
await p2.goto(B+'/admin/types/recipe');console.log('typed url:',await p2.inputValue('[name=label_title]'));
// token
await p.click('text=Tokens'); await p.fill('#token_name','site'); await p.click('text=Make token'); await say('token'); 
await p.reload(); await say('token page reloaded'); console.log(await p.locator('h2:has-text("Existing") + ul p').allInnerTexts());
// many entries
const s=openStore(db); const N=+process.argv[3]; s.transaction(()=>{for(let i=0;i<N;i++)s.createEntry('recipe',{title:'t'+i})}); s.close();
await p.goto(B+'/admin/types/recipe'); await p.check('[name=required_method]'); let t=Date.now(); await p.click('text=Save changes',{timeout:120000,noWaitAfter:true}).catch(e=>console.log('click',e.message.split('\n')[0]));
await p.waitForSelector('[role=alert]',{timeout:120000}); console.log('refusal ms',Date.now()-t,'bytes',(await p.content()).length,'links',await p.locator('[role=alert] a').count());
console.log((await p.locator('[role=alert] p').first().innerText()));
await p.screenshot({path:T+'/refused.png'});
}finally{await b.close();srv.kill()}
