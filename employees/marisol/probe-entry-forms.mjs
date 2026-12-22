// Entry form edges on the admin: session lost mid-edit, too-big body, huge numbers, double submit. Usage: node probe-entry-forms.mjs <checkout>
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
const root=process.argv[2], db=process.env.TMPDIR+'/ef.sqlite'; for(const s of ['','-journal'])rmSync(db+s,{force:true});
const {openStore}=await import(root+'/src/store.ts');
const boot=async()=>{const c=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:'3457',SALLIMMANG_DB:db},stdio:'ignore'});await new Promise(r=>setTimeout(r,1500));return c};
const B='http://127.0.0.1:3457'; let cookie='';
const post=async(p,o)=>{const r=await fetch(B+p,{method:'POST',redirect:'manual',headers:{cookie,origin:B,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(o)});const t=await r.text();return{s:r.status,loc:r.headers.get('location'),c:r.headers.get('set-cookie'),t}};
const get=async p=>{const r=await fetch(B+p,{headers:{cookie}});return{s:r.status,t:await r.text()}};
const login=async()=>{cookie=(await post('/admin/login',{password:'pw'})).c.split(';')[0]};
let srv=await boot();
try{
await login();
console.log('type',await post('/admin/types',{type_label:'Recipe',new_label_0:'Title',new_kind_0:'text',new_label_1:'Steps',new_kind_1:'long_text',new_label_2:'Amount',new_kind_2:'number'}).then(r=>[r.s,r.loc]));
const E='/admin/types/recipe/entries';
const a=await post(E,{f_title:'Soup',f_steps:'boil',f_amount:'2'}); console.log('add',a.s,a.loc); const id=a.loc?.split('/').pop().split('?')[0];
for(const n of ['12345678901234567890','0.1234567890123456789','9'.repeat(400),'1,5','007']){const r=await post(E,{f_title:'n',f_steps:'',f_amount:n});let v='';if(r.loc){v=(await get(r.loc)).t.match(/name="f_amount"[^>]*value="([^"]*)"/)?.[1]}else v=r.t.match(/role="alert">([\s\S]*?)<\/div>/)?.[1].replace(/<[^>]+>|\n/g,' ').trim();console.log('number',n.slice(0,24),r.s,v)}
const big='밥'.repeat(120000); const r=await post(`${E}/${id}`,{version:'1',f_title:'Soup',f_steps:big,f_amount:'2'}); console.log('120k hangul',r.s,r.loc,r.t.slice(0,300));
srv.kill(); await new Promise(r=>setTimeout(r,700)); srv=await boot();
const lost=await post(`${E}/${id}`,{version:'1',f_title:'Soup',f_steps:'an hour of typing',f_amount:'2'}); console.log('after restart, save:',lost.s,lost.loc,'typed text in answer:',lost.t.includes('an hour of typing'));
await login(); console.log('stored after login:',(await get(`${E}/${id}`)).t.includes('an hour of typing'));
}finally{srv.kill()}
