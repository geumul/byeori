// #199/#206: marks and names per box, odd field keys, picks, publish with something typed, purge in the raw file. Path written in.
import { mkdtempSync, readFileSync } from 'node:fs'; import { join } from 'node:path';
const m=(f)=>import((process.argv[2]??'/home/runner/work/byeori/byeori/work/sm-waiting')+'/src/'+f);
const {openStore}=await m('store.ts');const {createType}=await m('types.ts');const P=await m('publishing.ts');const {markOf}=await m('marks.ts');const {valuesOf}=await m('admin-entries.ts');const people=await m('people.ts');
const file=join(mkdtempSync(join(process.env.TMPDIR,'b-')),'a.db');const st=openStore(file);
const F=[['Title','text'],['Price','number'],['By','text'],['Person','text'],['Constructor','text']].map(([label,kind])=>({label,kind,required:false}));
const made=createType(st,{label:'Thing',fields:F,publishing:true});console.log(made.ok,made.type?.fields.map(f=>f.key));const T=()=>st.getType('thing');
const who=(n)=>{const p=people.addPerson(st,{name:n,kind:'editor'}).person;return{person:p.id,name:n}};const ana=who('Ana'),ben=who('Ben');
const page=(id)=>{const e=st.getEntry('thing',id);const w=st.getWaiting('thing',id);const live=valuesOf(T(),e);const shown=valuesOf(T(),{...e,data:{...e.data,...w?.data}});return{shown,live,seen:{waiting:w?.version,entry:e.version}}};
const save=(id,p,typed,by,ans={})=>P.saveWaiting(st,'thing',id,[...p.shown].map(([key,text])=>{const t=Object.hasOwn(typed,key)?typed[key]:text;return{key,text:t,value:key==='price'?(t===''?null:Number(t)):t===''?null:t,opened:markOf(text),live:markOf(p.live.get(key)??''),...(Object.hasOwn(ans,key)?{pick:ans[key],shown:markOf(p.live.get(key)??'')}:{})}}),(e)=>valuesOf(T(),e),by);
const script=(id,x)=>{const e=st.getEntry('thing',id);return st.updateEntry('thing',id,e.version,{...e.data,...x},{token:'shop',made:'x'}).ok};
const names=(w)=>Object.fromEntries(Object.entries(w?.was??{}).map(([k,b])=>[k,b.by?.name??b.by]));
const say=(name,got,want)=>console.log(JSON.stringify(got)===JSON.stringify(want)?'ok ':'BAD',name,JSON.stringify(got),JSON.stringify(got)===JSON.stringify(want)?'':'want '+JSON.stringify(want));
const fresh=()=>st.createEntry('thing',{title:'Dhal',price:12}).id;
{const id=fresh();save(id,page(id),{price:'15',by:'x',person:'y',constructor:'z'},ana);const w=save(id,page(id),{title:'Dal'},ben).waiting;
 say('who per box, odd keys',names(w),{price:'Ana',by:'Ana',person:'Ana',constructor:'Ana',title:'Ben'});
 say('read again',names(st.getWaiting('thing',id)),names(w));
 const r=people.renamePerson?.(st,ana.person,'Anna');console.log('   rename',r?.ok,names(st.getWaiting('thing',id)).price);
 say('publish',P.publish(st,'thing',id,page(id).seen,ben).ok,true);say('out',st.getEntry('thing',id).data,{title:'Dal',price:15,by:'x',person:'y',constructor:'z'});}
{const id=fresh();save(id,page(id),{price:'15'},ana);const old=page(id);script(id,{price:13});
 say('Ana types 16 on a page that said 12',save(id,old,{price:'16'},ana).ok,true);say('  publish still asks',P.publish(st,'thing',id,page(id).seen,ana).keys,['price']);
 const p=page(id);script(id,{price:14});save(id,p,{},ana,{price:'yours'});say('pick on a 13 that is 14 by now',P.publish(st,'thing',id,page(id).seen,ana).keys,['price']);
 save(id,page(id),{},ben,{price:'yours'});say('  who stays Ana after Ben picks',names(st.getWaiting('thing',id)),{price:'Ana'});
 say('picked on 14, publishes',P.publish(st,'thing',id,page(id).seen,ben).ok,true);say('out',st.getEntry('thing',id).data.price,16);}
{const id=fresh();save(id,page(id),{price:'15',title:'Dal'},ana);script(id,{price:13});save(id,page(id),{},ben,{price:'theirs'});
 say('theirs picked',st.getWaiting('thing',id).data,{title:'Dal'});say('publish',P.publish(st,'thing',id,page(id).seen,ben).ok,true);say('out',st.getEntry('thing',id).data,{title:'Dal',price:13});}
{const id=fresh();save(id,page(id),{price:'15'},ana);const anas=page(id);save(id,page(id),{title:'WRONG'},ben);
 say('publish from the old page',P.publish(st,'thing',id,anas.seen,ana).reason,'stale');
 const saved=save(id,anas,{by:'me'},ana);
 say('typed + publish, page\'s own version',P.publish(st,'thing',id,anas.seen,ana).reason,'stale');
 const r=P.publish(st,'thing',id,{waiting:saved.waiting.version,entry:anas.seen.entry},ana);
 console.log('   typed + publish, version from saveWaiting:',r.ok,st.getEntry('thing',id).data,'(Ana never saw WRONG)');}
{const id=fresh();save(id,page(id),{by:'findmeplease'},ana);const v=st.getWaiting('thing',id).version;P.throwAway(st,'thing',id,v,ana);
 save(id,page(id),{title:'Q'},ben);const b=P.bringBack(st,'thing',v);say('bring back keeps each name',names(b.waiting),{title:'Ben',by:names(b.waiting).by});}
st.close();
