// node storm-find.mjs <absolute checkout> [rounds]: findByName while others save and delete, against a plain filter done at the end (#171).
const src=process.argv[2]+'/src/'; const {findByName,FOUND_SHOWN}=await import(src+'find.ts'); const {openStore}=await import(src+'store.ts');
const {createEntry,updateEntry,deleteEntry}=await import(src+'entries.ts');
import {mkdtempSync} from 'node:fs'; import {join} from 'node:path';
let seed=Number(process.argv[4]??5); const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647); const pick=a=>a[Math.floor(rnd()*a.length)];
const f=(key,kind,x={})=>({key,label:key,kind,required:false,hidden:false,...x});
const W=['whitby','Whitby','whitby library','Joan Whitby','harbour','Whitby harbour','','한글','Ann Lee'];
let bad=0,short=0,seen=0;
for(let r=0;r<Number(process.argv[3]??300);r++){
 const store=openStore(join(mkdtempSync(join(process.env.TMPDIR,'sf-')),'d')); store.createType({key:'p',label:'P',fields:[f('name','text'),f('note','long_text'),f('boss','reference',{target:'p'})]});
 const ids=new Map(); const data=()=>({name:pick(W)||null,note:rnd()<.2?pick(W)||null:null,boss:rnd()<.3&&ids.size?pick([...ids.keys()]):null});
 const add=()=>{const x=createEntry(store,'p',data());if(x.ok)ids.set(x.entry.id,1)};
 const n=Math.floor(rnd()*900); store.transaction(()=>{for(let i=0;i<n;i++)add()});
 const act=()=>{const k=rnd(); if(k<.3||!ids.size)return add(); const id=pick([...ids.keys()]),e=store.getEntry('p',id); if(k<.7)updateEntry(store,'p',id,e.version,data()); else if(deleteEntry(store,'p',id,e.version,'every').ok)ids.delete(id)};
 const q=pick(['whitby','Whitby harbour','한','ann lee','whitby lib','zz']); let done=false; const p=findByName(store,store.getType('p'),q).then(x=>(done=true,x));
 let got; p.then(x=>got=x);
 const wait=(async()=>{while(!done){const k=Math.floor(rnd()*12);for(let i=0;i<k&&!done;i++)act();await new Promise(r=>setImmediate(r));}})();
 // what's right at the moment it answers: compared in the same microtask turn
 const res=await p; const all=[...store.entriesBySaved('p')].map(x=>x.entry);
 const {namesOf}=await import(src+'entry-name.ts'); const names=namesOf(store,store.getType('p'),all,'every',Infinity).map(x=>x[0]??'Untitled entry');
 const words=q.toLowerCase().split(' '); const m=all.filter((e,i)=>words.every(w=>names[i].toLowerCase().includes(w))); const exact=m.filter(e=>names[all.indexOf(e)].toLowerCase()===q.toLowerCase());
 const want=[...exact,...m.filter(e=>!exact.includes(e))].slice(0,FOUND_SHOWN).map(e=>e.id); const have=res.entries.map(e=>e.id); seen+=have.length;
 if(JSON.stringify(want)!==JSON.stringify(have)){ if(have.length<want.length&&have.every(id=>want.includes(id)))short++; else {bad++; if(bad<4)console.log('BAD',r,q,n,want.length,have.length,want.findIndex((x,i)=>x!==have[i]))} }
 if(res.more!==(m.length>have.length)){bad++;console.log('BAD more',r,res.more,m.length,have.length)}
 await wait; store.close();
}
console.log({bad,short,seen});
