// What does the form store for line breaks? Real Chrome. node probe-crlf.mjs <checkout>
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { rmSync } from 'node:fs';
const root=process.argv[2], db=process.env.TMPDIR+'/cr.sqlite'; for(const s of ['','-journal'])rmSync(db+s,{force:true});
const {openStore}=await import(root+'/src/store.ts');
const srv=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:'3459',SALLIMMANG_DB:db},stdio:'ignore'});await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try{const p=await(await b.newContext({javaScriptEnabled:false})).newPage();p.setDefaultTimeout(8000);const B='http://127.0.0.1:3459/admin';
await p.goto(B);await p.fill('#password','pw');await p.click('button');await p.click('text=Make a type');await p.fill('#type_label','Recipe');await p.fill('[name=new_label_0]','Title');await p.fill('[name=new_label_1]','Steps');await p.selectOption('[name=new_kind_1]','long_text');await p.click('text=Make type');
const s=openStore(db);
await p.goto(B+'/types/recipe/entries/new');await p.fill('[name=f_title]','typed');await p.fill('[name=f_steps]','one\ntwo');await p.click('button:has-text("Add entry")');await p.waitForLoadState();
console.log('typed in the form :',JSON.stringify(s.listEntries('recipe',{limit:1}).entries[0].data.steps));
const e=s.transaction(()=>s.createEntry('recipe',{title:'script',steps:'one\ntwo\nthree'}));
await p.goto(B+'/types/recipe/entries/'+e.id);await p.click('button:has-text("Save entry")');await p.waitForLoadState();console.log('script, untouched :',JSON.stringify(s.getEntry('recipe',e.id).data.steps));
await p.fill('[name=f_steps]','one\ntwo\nthree!');await p.click('button:has-text("Save entry")');await p.waitForLoadState();console.log('script, one char  :',JSON.stringify(s.getEntry('recipe',e.id).data.steps));
s.close()}finally{await b.close();srv.kill()}
