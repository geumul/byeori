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
{ console.log('--- one pick at a time');
 const e=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u='/admin/types/art/entries/'+e.id;
 let form=read((await send('GET',u)).body);
 store.updateEntry('art',e.id,1,{title:'T',steps:'T',n:1,writer:w[0]});
 form.f_title='M';form.f_steps='M';
 let r=await send('POST',u,form);
 for(let i=0;i<4&&r.statusCode===422;i++){console.log(i,alert(r.body),radios(r.body));form=read(r.body);
  const k=Object.keys(form).find(k=>k.startsWith('t_')&&!form['pick_'+k.slice(2)]);console.log('   answer only',k);form['pick_'+k.slice(2)]='yours';r=await send('POST',u,form);}
 console.log(r.statusCode,store.getEntry('art',e.id).data);}
{ console.log('--- a writer in a big type');
 const e=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u='/admin/types/art/entries/'+e.id;
 let form=read((await send('GET',u)).body);console.log('picked at open',form.f_writer===w[0]);
 store.updateEntry('art',e.id,1,{title:'a',steps:'a',n:1,writer:w[1]});form.f_writer=w[2];
 let r=await send('POST',u,form);console.log(r.statusCode,radios(r.body));
 form=read(r.body);const g=await send('POST',u,{...form,q_writer:'Writer 5',find:'writer'});console.log('after Find',g.statusCode,radios(g.body));
 // theirs only
 const e2=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u2='/admin/types/art/entries/'+e2.id;
 form=read((await send('GET',u2)).body);store.updateEntry('art',e2.id,1,{title:'b',steps:'a',n:1,writer:w[7]});form.f_title='c';
 r=await send('POST',u2,form);const f2=read(r.body);console.log('box shows theirs',f2.f_writer===w[7],/Changed by[^<]*/.exec(r.body)?.[0]);
 f2.pick_title='theirs';r=await send('POST',u2,f2);console.log(r.statusCode,r.headers.location,store.getEntry('art',e2.id).data.writer===w[7]);}
{ console.log('--- mine is nonsense');
 const e=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u='/admin/types/art/entries/'+e.id;
 let form=read((await send('GET',u)).body);store.updateEntry('art',e.id,1,{title:'a',steps:'a',n:2,writer:w[0]});form.f_n='abc';
 let r=await send('POST',u,form);form=read(r.body);let a=await send('POST',u,{...form,pick_n:'yours'});console.log(a.statusCode,alert(a.body),radios(a.body));
 a=await send('POST',u,{...form,pick_n:'theirs'});console.log(a.statusCode,store.getEntry('art',e.id).data.n);}
{ console.log('--- theirs is put back to what I opened on, while I pick');
 const e=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u='/admin/types/art/entries/'+e.id;
 let form=read((await send('GET',u)).body);store.updateEntry('art',e.id,1,{title:'b',steps:'a',n:1,writer:w[0]});form.f_title='c';
 let r=await send('POST',u,form);form=read(r.body);store.updateEntry('art',e.id,2,{title:'a',steps:'a',n:1,writer:w[0]});
 let a=await send('POST',u,{...form,pick_title:'theirs'});console.log(a.statusCode,a.headers.location,store.getEntry('art',e.id).data.title,'(theirs was picked)');
 store.updateEntry('art',e.id,store.getEntry('art',e.id).version,{title:'z',steps:'a',n:1,writer:w[0]});}
{ console.log('--- theirs picked, then I edit the box to be what they have / leave as is');
 const e=store.createEntry('art',{title:'a',steps:'a',n:1,writer:w[0]});const u='/admin/types/art/entries/'+e.id;
 let form=read((await send('GET',u)).body);store.updateEntry('art',e.id,1,{title:'b',steps:'a',n:1,writer:w[0]});form.f_title='c';
 let r=await send('POST',u,form);form=read(r.body);let a=await send('POST',u,{...form,pick_title:'theirs'});console.log(a.statusCode,a.headers.location);
 const p=await send('GET',a.headers.location);console.log(alert(p.body),/role="status"[\s\S]*?<\/div>/.exec(p.body)?.[0].replace(/<[^>]+>/g,' '));}
await app.close();store.close();
