import { mkdtempSync } from 'node:fs'; import { join } from 'node:path';
const m=(f)=>import('/home/runner/work/byeori/byeori/work/sallimmang/src/'+f);
const {buildApp}=await m('app.ts'); const {openStore}=await m('store.ts');
const store=openStore(join(mkdtempSync(join(process.env.TMPDIR,'cl-')),'a.db'));
const f=(key,label,kind,x={})=>({key,label,kind,required:false,hidden:false,...x});
store.createType({key:'writer',label:'Writer',fields:[f('name','Name','text',{required:true})]});
const w=[];for(let i=0;i<260;i++)w.push(store.createEntry('writer',{name:'Writer '+i}).id);
store.createType({key:'art',label:'Article',fields:[f('title','Title','text'),f('steps','Steps','long_text'),f('n','Pages','number'),f('writer','Writer','reference',{target:'writer'})]});
const app=buildApp({store,password:'pw',wrongGuessDelayMs:0});await app.ready();
const H={host:'localhost:3000',origin:'http://localhost:3000'};let cookie='';
const send=(method,url,b)=>app.inject({method,url,headers:{...H,cookie,...(b?{'content-type':'application/x-www-form-urlencoded'}:{})},payload:b&&new URLSearchParams(b).toString()});
const l=await send('POST','/admin/login',{password:'pw'});cookie=[l.headers['set-cookie']].flat()[0].split(';')[0];
const un=(s)=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&amp;/g,'&');
// what a browser would send back from this page
export function read(body){const o={};const form=/<form method="post" action="[^"]*entries\/[^"]*" class="sheet"[\s\S]*?<\/form>/.exec(body)?.[0]??'';
 for(const x of form.matchAll(/<input ([^>]*)>/g)){const a=x[1];const n=/name="([^"]+)"/.exec(a)?.[1];if(!n)continue;const v=un(/value="([^"]*)"/.exec(a)?.[1]??'');if(/type="radio"/.test(a)&&!/ checked/.test(a))continue;o[n]=v;}
 for(const x of form.matchAll(/<textarea ([^>]*)>\n?([\s\S]*?)<\/textarea>/g)){const n=/name="([^"]+)"/.exec(x[1])?.[1];if(n)o[n]=un(x[2]);}
 for(const x of form.matchAll(/<select ([^>]*)>([\s\S]*?)<\/select>/g)){const n=/name="([^"]+)"/.exec(x[1])[1];o[n]=/value="([^"]*)" selected/.exec(x[2])?.[1]??'';}
 return o;}
const alert=(b)=>/role="alert"[\s\S]*?<\/div>/.exec(b)?.[0].replace(/<[^>]+>/g,'').trim();
const radios=(b)=>[...b.matchAll(/<fieldset class="picks"><legend>Which[\s\S]*?<\/fieldset>/g)].map(x=>x[0].replace(/<input[^>]*value="(yours|theirs)"( checked)?>/g,'($2)').replace(/<[^>]+>/g,'').trim());
// #202: Title clashes, Pages is changed by them only and shown as theirs. What happens to Pages after that?
const run=async(name,{typed,later,lists,lose,twice},want)=>{
 const e=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u='/admin/types/art/entries/'+e.id;
 let form=read((await send('GET',u)).body);store.updateEntry('art',e.id,1,{title:'b',steps:'a',n:2,writer:w[0]});form.f_title='c';
 let r=await send('POST',u,form);form=read(r.body);if(form.f_n!=='2')console.log('BAD box',form.f_n);
 if(lists){r=await send('POST',u,{...form,lists:'1'});form=read(r.body);}
 if(lose){const q=await send('POST',u,{...form,pick_title:undefined});form=read(q.body);}
 if(later!==undefined)store.updateEntry('art',e.id,2,{title:'b',steps:'a',n:later,writer:w[0]});
 if(typed!==undefined)form.f_n=typed;
 if(twice){r=await send('POST',u,form);form=read(r.body);}
 r=await send('POST',u,{...form,pick_title:'yours'});const now=store.getEntry('art',e.id).data;
 let said='';if(r.statusCode===303)said=(/role="status"[\s\S]*?<\/div>/.exec((await send('GET',r.headers.location)).body)?.[0]??'').replace(/<[^>]+>/g,' ').replace(/^[^>]*>/,'').replace(/\s+/g,' ').trim();
 const got=r.statusCode===303?'n='+now.n:'asks: '+radios(r.body).map(x=>/Which (\w+)/.exec(x)[1]);
 console.log(got===want?'ok ':'BAD',name,'|',got,'| want',want,'|',said);};
for(const lists of [false,true]){const L=lists?' (lists)':'';
await run('left alone'+L,{lists},'n=2');
await run('left alone, one more save unpicked'+L,{lists,lose:true},'n=2');
await run('they change it again'+L,{lists,later:3},'n=3');
await run('they put it back'+L,{lists,later:1},'n=1');
await run('I type over it'+L,{lists,typed:'5'},'n=5');
await run('I put back what it was'+L,{lists,typed:'1'},'n=1');
await run('I type over it, one save unpicked'+L,{lists,typed:'5',twice:true},'n=5');
await run('I put back what it was, one save unpicked'+L,{lists,typed:'1',twice:true},'n=1');
await run('I type over it, they change it too'+L,{lists,typed:'5',later:3},'asks: Title,Pages');}
await app.close();store.close();
