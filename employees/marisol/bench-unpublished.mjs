// bench-unpublished.mjs, run from a checkout: somebody with [n] unpublished, how long the person page's two lists take in the store and through HTTP.
const co=process.cwd(), dir=process.env.TMPDIR;
const {openStore}=await import(co+'/src/store.ts');const {addPerson}=await import(co+'/src/people.ts');const {createType}=await import(co+'/src/types.ts');const {addWaiting}=await import(co+'/src/publishing.ts');
const {spawn}=await import('node:child_process');const fs=await import('node:fs');
const N=Number(process.argv[2]??3000);
const p=dir+'/unp.sqlite';for(const x of ['','-journal'])fs.rmSync(p+x,{force:true});
let s=openStore(p);const r=createType(s,{label:'Article',publishing:true,fields:[{label:'Headline',kind:'text',required:true},{label:'Body',kind:'long_text',required:false}]});if(!r.ok)throw r;
const a=addPerson(s,{name:'Ana',kind:'editor'}).person;const by={person:a.id,name:'Ana'};
s.transaction(()=>{for(let i=0;i<N;i++){const r=addWaiting(s,'article',{headline:'H'+i,body:'storm over the harbour '.repeat(170)},undefined,by);if(!r.ok)throw JSON.stringify(r)}});
let t=performance.now();s.savesBy(a.id);console.log('savesBy',(performance.now()-t)|0);t=performance.now();s.unpublishedBy(a.id);console.log('unpublishedBy',(performance.now()-t)|0);s.close();
console.log(a.id);
const {buildApp}=await import(co+'/src/app.ts');s=openStore(p);
const app=buildApp({store:s,password:'correct horse',wrongGuessDelayMs:0});await app.ready();
const H={host:'localhost:3000',origin:'http://localhost:3000','content-type':'application/x-www-form-urlencoded'};
const l=await app.inject({method:'POST',url:'/admin/login',headers:H,payload:'password=correct+horse'});const cookie=String(l.headers['set-cookie']).split(';')[0];
for(const u of [`/admin/people/${a.id}`,`/admin/people/${a.id}/out`]){t=performance.now();const r=await app.inject({url:u,headers:{...H,cookie}});console.log(u,r.statusCode,(performance.now()-t)|0,'ms',(r.body.length/1e3)|0,'KB',(r.body.match(/<li><a/g)??[]).length,'rows')}
await app.close();s.close();
