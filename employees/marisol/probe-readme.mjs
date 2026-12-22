import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const W=process.argv[2];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try{const p=await b.newPage();p.setDefaultTimeout(8000);
await p.goto('http://127.0.0.1:3000/admin');await p.fill('#password','pick-one');await p.click('button');
await p.click('text=Make a type');await p.getByLabel('Name').fill('Recipe');
const f=p.locator('fieldset');const row=async(i,l,k,r)=>{await f.nth(i).getByLabel('Label').fill(l);await f.nth(i).getByLabel('Kind').selectOption({label:k});if(r)await f.nth(i).getByLabel('Required').check()};
await row(0,'Title','Text',true);await row(1,'Cook time','Number');await row(2,'Method','Long text');
await p.getByRole('button',{name:'Make type'}).click();console.log(await p.locator('[role=status]').innerText());
await p.click('text=Entries of this type');await p.click('text=Add an entry');
await p.getByLabel('Title').fill('Kimchi jjigae');await p.getByLabel('Cook time').fill('40');await p.getByLabel('Method').fill('one\ntwo');
await p.getByRole('button',{name:'Add entry'}).click();console.log(p.url(),await p.locator('main').innerText());
await p.click('text=Tokens');
const mk=async(n,rw)=>{await p.getByLabel('Name').fill(n);if(rw)await p.getByLabel('Read and write').check();await p.getByRole('button',{name:'Make token'}).click();return p.locator('[role=status] code').innerText()};
const t=await mk('my script');
const l=await fetch('http://127.0.0.1:3000/admin/login',{method:'POST',headers:{origin:'https://127.0.0.1:3000','content-type':'application/x-www-form-urlencoded'},body:'password=pick-one'});console.log('https login',l.status);
const s=readFileSync(W+'/recipes.mjs','utf8');
try{execFileSync('node',[W+'/recipes.mjs'],{stdio:'pipe'})}catch(e){console.log('unpasted:',String(e.stderr).split('\n').find(x=>x.startsWith('Error')))}
writeFileSync(W+'/recipes.mjs',s.replace('PASTE-YOUR-TOKEN-HERE',t));console.log('script:',execFileSync('node',[W+'/recipes.mjs']).toString());
}finally{await b.close()}
