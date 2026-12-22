// <checkout>. Chrome: / leads in, a locked file gives a page and "Send again" saves, too much text gives a page and Back keeps it.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const C=process.argv[2], db=mkdtempSync(process.env.TMPDIR+'/bp-')+'/a.sqlite', B='http://127.0.0.1:3055';
const s=spawn('node',[C+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:'3055',SALLIMMANG_DB:db},stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const say=async(n,p)=>console.log(`== ${n}\n${p.url()}\n${(await p.locator('body').innerText()).slice(0,700)}`);
try{const p=await b.newPage();p.setDefaultTimeout(30000);
await p.goto(B+'/');console.log('/ ->',p.url());
await p.fill('#password','pw');await p.click('main button');
await p.goto(B+'/admin/new-type');await p.getByLabel('Name').fill('Recipe');
await p.locator('fieldset').nth(0).getByLabel('Label').fill('Title');
await p.locator('fieldset').nth(1).getByLabel('Label').fill('Steps');await p.locator('fieldset').nth(1).getByLabel('Kind').selectOption({label:'Long text'});
await p.getByRole('button',{name:'Make type'}).click();
await p.goto(B+'/admin/nothing');await say('nothing',p);
await p.goto(B+'/admin/types/recipe/entries/new');await p.getByLabel('Title').fill('Dal');await p.getByLabel('Steps').fill('a\nb');
const l=new DatabaseSync(db);l.exec('BEGIN IMMEDIATE');
const t0=Date.now();await p.getByRole('button',{name:'Add entry'}).click();await p.waitForLoadState();console.log('locked',Date.now()-t0,'ms');await say('locked',p);
l.exec('ROLLBACK');l.close();
await p.locator('button:has-text("Send again")').click();await p.waitForURL(/saved=1/);await say('sent again',p);
const r=new DatabaseSync(db);console.log(r.prepare('select data from entry').all());r.close();
for(const n of [1.2e6,12e6]){
await p.goto(B+'/admin/types/recipe/entries/new');await p.getByLabel('Title').fill('Big');await p.getByLabel('Steps').fill('x'.repeat(n));
await p.getByRole('button',{name:'Add entry'}).click().catch(e=>console.log(e.message.slice(0,200)));await p.waitForLoadState();await say('big '+n,p);
await p.goBack();console.log('back:',p.url(),await p.getByLabel('Title').inputValue(),(await p.getByLabel('Steps').inputValue()).length);}
}finally{await b.close();s.kill('SIGKILL')}
