import { mkdtempSync } from 'node:fs'; import { join } from 'node:path'; import { createRequire } from 'node:module';
const S='/home/runner/work/byeori/byeori/work/sallimmang/';const m=(f)=>import(S+'src/'+f);const sharp=createRequire(S)('sharp');
const {buildApp}=await m('app.ts'); const {openStore}=await m('store.ts');
const store=openStore(join(mkdtempSync(join(process.env.TMPDIR,'cl-')),'a.db'));
store.createType({key:'art',label:'Article',fields:[{key:'title',label:'Title',kind:'text',required:false,hidden:false},{key:'photo',label:'Photo',kind:'picture',required:false,hidden:false}]});
const app=buildApp({store,password:'pw',wrongGuessDelayMs:0});await app.ready();const H={host:'localhost:3000',origin:'http://localhost:3000'};let cookie='';
const l=await app.inject({method:'POST',url:'/admin/login',headers:{...H,'content-type':'application/x-www-form-urlencoded'},payload:'password=pw'});cookie=[l.headers['set-cookie']].flat()[0].split(';')[0];
const pic=(c)=>sharp({create:{width:300,height:200,channels:3,background:c}}).png().toBuffer();
const get=(url)=>app.inject({url,headers:{...H,cookie}});
const post=async(url,o,file)=>{const fd=new FormData();for(const[k,v]of Object.entries(o))fd.append(k,v);fd.append('file_photo',file?new Blob([file],{type:'image/png'}):new Blob([]),file?'x.png':'');const q=new Request('http://x',{method:'POST',body:fd});return app.inject({method:'POST',url,headers:{...H,cookie,'content-type':q.headers.get('content-type')},payload:Buffer.from(await q.arrayBuffer())});};
const inputs=(b)=>{const o={};const form=/class="sheet"[\s\S]*?<\/form>/.exec(b)?.[0]??'';for(const x of form.matchAll(/<(?:input|textarea|button) ([^>]*)>/g)){const n=/name="([^"]+)"/.exec(x[1])?.[1];if(!n||/type="(file|checkbox)"/.test(x[1]))continue;if(/type="radio"/.test(x[1])&&!/checked/.test(x[1]))continue;if(x[0].startsWith('<button'))continue;o[n]=/value="([^"]*)"/.exec(x[1])?.[1]??'';}return o;};
const nf=await get('/admin/types/art/entries/new');console.log(nf.statusCode,inputs(nf.body));
let r=await post('/admin/types/art/entries',{...inputs(nf.body),f_title:'a'},await pic('red'));console.log(r.statusCode,r.headers.location);
if(r.statusCode!==303){console.log(r.body.slice(0,3000));process.exit();}
const id=store.listEntries?.('art',{limit:1})?.entries?.[0]?.id??new URL(r.headers.location,'http://x').searchParams.get('added');const u='/admin/types/art/entries/'+id;const mineForm=inputs((await get(u)).body);const theirsForm={...mineForm};console.log(mineForm);
const desc=Object.keys(mineForm).find(k=>/photo/.test(k)&&/d_|desc/.test(k));
r=await post(u,theirsForm,await pic('blue'));const theirs=store.getEntry('art',id).data.photo;console.log('theirs',r.statusCode,theirs);
r=await post(u,mineForm,await pic('green'));console.log('clash',r.statusCode,/Which Photo[\s\S]*?<\/fieldset>/.exec(r.body)?.[0]);
const back=inputs(r.body);console.log(back);
const y=await post(u,{...back,pick_photo:'yours'});console.log('yours',y.statusCode,store.getEntry('art',id).data.photo,'mine kept?',JSON.stringify(back).includes(store.getEntry('art',id).data.photo.id));
// theirs only + title clash
const u2=u;const f3=inputs((await get(u2)).body);const v=store.getEntry('art',id);await post(u2,{...f3,f_title:'T'},await pic('pink'));const now=store.getEntry('art',id).data.photo;
r=await post(u2,{...f3,f_title:'M'});const f4=inputs(r.body);console.log('photo box after a title clash shows theirs?',JSON.stringify(f4).includes(now.id),/Changed by[^<]*/.exec(r.body)?.[0]);
const z=await post(u2,{...f4,pick_title:'yours'});console.log(z.statusCode,store.getEntry('art',id).data,'theirs photo kept',store.getEntry('art',id).data.photo.id===now.id);
await app.close();
