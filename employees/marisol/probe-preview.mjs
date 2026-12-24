const co=process.argv[2]; const m=(f)=>import(`${co}/src/${f}`);
import {mkdtempSync} from 'node:fs'; import {join} from 'node:path';
const {buildApp}=await m('app.ts');const {openStore}=await m('store.ts');const {createEntry}=await m('entries.ts');const {createType}=await m('types.ts');const {addWaiting,saveWaiting,publish}=await m('publishing.ts');const {issueToken}=await m('tokens.ts');
const store=openStore(join(mkdtempSync(join(process.env.TMPDIR,'pv-')),'a.db'));const ok=(r)=>{if(!r.ok)throw new Error(JSON.stringify(r));return r};
ok(createType(store,{label:'Person',publishing:true,fields:[{label:'Name',kind:'text',required:true}]}));
const kinds=['text','long_text','rich_text','number','date','boolean','yes_no','url','email','picture'];
const good=[];for(const k of kinds){const r=createType(store,{label:'T '+k,publishing:true,fields:[{label:'V',kind:k,required:false}]});if(r.ok)good.push(k)}
console.log('kinds',good);
ok(createType(store,{label:'Story',publishing:true,fields:[{label:'Title',kind:'text',required:true},{label:'By',kind:'reference',target:'person',required:false},{label:'Sort',kind:'choice',required:false,choices:[{label:'A'},{label:'B'}]},{label:'Day',kind:'date',required:false},{label:'Constructor',kind:'long_text',required:false}]}));
const app=buildApp({store,password:'pw',wrongGuessDelayMs:0});await app.ready();
const types=store.listTypes().map(t=>t.key);const pv=issueToken(store,{name:'p',access:'read',preview:true,types}).secret;const rd=issueToken(store,{name:'r',access:'read',types}).secret;
const get=async(s,u,h={},method='GET')=>{const r=await app.inject({method,url:u,headers:{authorization:'Bearer '+s,...h}});return [r.statusCode,r.body,r.headers]};
const kim=ok(addWaiting(store,'person',{name:'Kim'}));const c=store.getType('story').fields[2].choices[1].key;
const st=ok(addWaiting(store,'story',{title:'Storm',by:kim.id,sort:c,day:'2026-12-24'}));
console.log('new story by a new writer',(await get(pv,'/api/types/story/entries/'+st.id)).slice(0,2));
console.log('read',(await get(rd,'/api/types/story/entries/'+st.id)).slice(0,2));
console.log('writer',(await get(pv,'/api/types/person/entries/'+kim.id)).slice(0,2));
for(const u of ['/api/types','/api/types/story/entries','/api/types/story/entries?q=storm','/api/types/story/entries?by='+kim.id,'/api/types/story/entries/'+st.id+'?x=1','/api/types/story/entries/'+st.id+'/','/api/types/person/entries/'+st.id])console.log(u.slice(0,60),(await get(pv,u)).slice(0,2).map(x=>String(x).slice(0,170)));
for(const me of ['HEAD','POST','PATCH','DELETE'])console.log(me,(await get(pv,'/api/types/story/entries'+(me==='POST'?'':'/'+st.id),{},me))[0]);
console.log('null origin',(await get(pv,'/api/types/story/entries/'+st.id,{origin:'null'}))[0]);
// time: one long story
const big='word '.repeat(30000);const l=ok(addWaiting(store,'story',{title:'Long',constructor:big}));const t=performance.now();for(let i=0;i<200;i++)await get(pv,'/api/types/story/entries/'+l.id);console.log('ms each, 150 KB',((performance.now()-t)/200).toFixed(2));
await app.close();store.close();
