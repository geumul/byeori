import { spawn } from 'node:child_process'; import { once } from 'node:events'; import { chromium } from 'playwright-core'; import { readFileSync, rmSync, writeFileSync } from 'node:fs';
const [repo,out]=process.argv.slice(2); const base='http://127.0.0.1:3217', db=out+'/purge.sqlite'; rmSync(db,{force:true});
const s=spawn(process.execPath,['src/main.ts'],{cwd:repo,stdio:'ignore',env:{...process.env,PORT:'3217',SALLIMMANG_PASSWORD:'pick-one',SALLIMMANG_DB:db}});
await new Promise(r=>setTimeout(r,1500));
const b=await chromium.launch({channel:'chrome',headless:true}); const c=await b.newContext({viewport:{width:375,height:700},javaScriptEnabled:false}); const p=await c.newPage(); p.setDefaultTimeout(6000);
const go=async(q,n)=>{await q.getByRole('button',{name:n,exact:true}).click();await q.waitForLoadState()};
const msg=async(q)=>(await q.locator('[role=alert],[role=status]').allInnerTexts()).join(' | ')||'(no message) h1: '+await q.locator('h1').innerText();
const raw=(w)=>readFileSync(db).toString('latin1').split(w).length-1;
try{
await p.goto(base+'/admin/login');await p.fill('#password','pick-one');await go(p,'Log in');
await p.goto(base+'/admin/new-type');await p.getByLabel('Name').fill('Recipe');await p.fill('#new_label_0','Title');await p.fill('#new_label_1','Source');await go(p,'Make type');
for(let i=0;i<3;i++){await p.goto(base+'/admin/types/recipe/entries/new');await p.fill('#field-0','Soup'+i);if(i<2)await p.fill('#field-1','GRANDMA'+i);await go(p,'Add entry');}
// an entry form open from before
const e=await c.newPage();await e.goto(base+'/admin/types/recipe/entries');await e.locator('ol a').last().click();await e.waitForLoadState();
await p.goto(base+'/admin/types/recipe');console.log('link on a kept field:',await p.locator('text=Remove its values').count());
await p.uncheck('#keep_source');await go(p,'Save changes');
const t=await c.newPage();await t.goto(base+'/admin/types/recipe'); // type form open from before the purge
const two=await c.newPage();await two.goto(base+'/admin/types/recipe/fields/source/purge');
await p.click('text=Remove its values');await p.waitForLoadState();console.log('asks:',await p.locator('main').innerText());await p.screenshot({path:out+'/purge-ask.png'});
await go(p,'Remove its values');console.log('after:',p.url(),await msg(p));await p.screenshot({path:out+'/purge-after.png',fullPage:true});
console.log('GRANDMA in file, running:',raw('GRANDMA'));
await go(two,'Remove its values');console.log('second press:',two.url(),await msg(two));
await go(t,'Save changes');console.log('old type form:',await msg(t));
console.log('old entry form:',await e.locator('main').innerText().then(x=>x.replace(/\n+/g,' / ').slice(0,200)));await go(e,'Save entry');console.log('  saved:',await msg(e));console.log('GRANDMA after that:',raw('GRANDMA'));
await p.goto(base+'/admin/types/recipe');await p.check('#back_source');await go(p,'Save changes');console.log('back:',await msg(p));
await p.goto(base+'/admin/types/recipe/entries');await p.locator('ol a').first().click();await p.waitForLoadState();console.log('value now:',JSON.stringify(await p.inputValue('#field-1')));
await p.fill('#field-1','NEWSRC');await go(p,'Save entry');
await p.goto(base+'/admin/types/recipe');await p.uncheck('#keep_source');await go(p,'Save changes');console.log('removed again, offers:',await p.locator('text=Remove its values').count(),'| says empty:',await p.locator('text=comes back empty').count());
}finally{await b.close();s.kill('SIGINT');await once(s,'exit');console.log('GRANDMA stopped:',raw('GRANDMA'),'Soup:',raw('Soup'));}
