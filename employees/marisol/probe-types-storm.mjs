// node storm-types.mjs <checkout a> <checkout b> [rounds] [seed]: the same type changes, saves, deletes and restores in both; every answer has to be the same.
import {mkdtempSync} from 'node:fs'; import {join} from 'node:path';
const load=async d=>({...(await import(d+'/src/types.ts')),...(await import(d+'/src/entries.ts')),...(await import(d+'/src/store.ts'))});
const [A,B]=[await load(process.argv[2]),await load(process.argv[3])]; let seed=Number(process.argv[5]??3); const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647); const pick=a=>a[Math.floor(rnd()*a.length)];
let yes=0,no=0,bad=0; const said={};
for(let r=0;r<Number(process.argv[4]??200);r++){
 const S=[A,B].map(M=>{const store=M.openStore(join(mkdtempSync(join(process.env.TMPDIR,'ty-')),'d'));M.createType(store,{label:'Person',fields:[{label:'Name',kind:'text',required:true}]});M.createType(store,{label:'Recipe',fields:[{label:'Title',kind:'text',required:false}]});return{M,store,ids:[],people:[]}});
 for(const s of S) for(let i=0;i<3;i++) s.people.push(s.M.createEntry(s.store,'person',{name:'P'+i}).entry.id);
 const both=f=>{const [a,b]=S.map(f);return [a,b]}; let n=0;
 for(let i=0;i<60;i++){
  const type=S[0].store.getType('recipe'), live=type.fields.filter(f=>!f.hidden), hid=type.fields.filter(f=>f.hidden); const k=rnd();
  if(k<.45){ // change the type
   const as=f=>({from:f.key,label:f.label,kind:f.kind,required:f.required,...(f.target?{target:f.target}:{}),...(f.choices?{choices:f.choices.filter(c=>!c.hidden).map(c=>({from:c.key,label:c.label}))}:{})});
   let fs=live.map(as); const m=rnd();
   if(m<.3) {const kind=pick(['text','number','choice','reference','yes_no','date']);fs.push({label:'F'+(++n),kind,required:rnd()<.3,...(kind==='choice'?{choices:[{label:'A'},{label:'B'},{label:'C'}]}:{}),...(kind==='reference'?{target:'person'}:{})})}
   else if(m<.5&&fs.length>1) fs.splice(Math.floor(rnd()*fs.length),1);
   else if(m<.7&&hid.length) {const h=as(pick(hid)); h.required=rnd()<.3; if(h.choices&&h.choices.length>1&&rnd()<.4)h.choices.pop(); fs.push(h)}
   else if(m<.85) pick(fs).required=rnd()<.7; else {const c=fs.find(f=>f.choices?.length>1); if(c)c.choices.splice(Math.floor(rnd()*c.choices.length),1)}
   const [a,b]=both(s=>s.M.changeType(s.store,'recipe',{version:s.store.getType('recipe').version,label:'Recipe',fields:structuredClone(fs)}));
   const flat=(x,s)=>JSON.stringify(x.ok?{ok:x.type.fields}:{m:x.message,p:x.pointers,e:x.entries.map(id=>s.ids.indexOf(id)).sort()});
   if(flat(a,S[0])!==flat(b,S[1])){bad++;if(bad<4)console.log('BAD',r,i,flat(a,S[0]),'\n   ',flat(b,S[1]))} a.ok?yes++:(no++,said[a.message.replace(/"[^"]*"|\d+/g,'_').slice(0,60)]=1);
  } else if(k<.75){const d={},c=rnd();for(const f of live)if(f.required||rnd()<.6)d[f.key]=f.kind==='number'?3:f.kind==='yes_no'?false:f.kind==='date'?'2026-01-01':f.kind==='choice'?pick(f.choices.filter(x=>!x.hidden).map(x=>x.key)):f.kind==='reference'?Math.floor(rnd()*3):'x';
   both(s=>{const e=s.M.createEntry(s.store,'recipe',Object.fromEntries(Object.entries(d).map(([q,v])=>[q,type.fields.find(f=>f.key===q).kind==='reference'?s.people[v]:v])));if(e.ok)s.ids.push(e.entry.id);return e.ok});
  } else if(S[0].ids.length){const at=Math.floor(rnd()*S[0].ids.length);const x=both(s=>{const id=s.ids[at],e=s.store.getEntry('recipe',id);if(e)return 'd'+s.M.deleteEntry(s.store,'recipe',id,e.version,'every').ok;const g=s.store.getDeleted('recipe',id);return 'r'+(g&&s.M.restoreEntry(s.store,'recipe',id,g.entry.version,{}).ok)});if(x[0]!==x[1]){bad++;console.log('BAD entries',x)}}
 }
 for(const s of S)s.store.close();
}
console.log({yes,no,bad});console.log(Object.keys(said));
