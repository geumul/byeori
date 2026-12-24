// bench-saved.mjs, run from a checkout: You saved last (#314) at 60,000 entries, the upgrade, the query plans, then with 500 to 20,000 waiting.
const co=process.cwd(), dir=process.env.TMPDIR;
const {openStore}=await import(co+'/src/store.ts');const {addPerson}=await import(co+'/src/people.ts');
const {DatabaseSync}=await import('node:sqlite');const fs=await import('node:fs');
const p=dir+'/saved.sqlite';for(const x of ['','-journal'])fs.rmSync(p+x,{force:true});
let s=openStore(p);const f=(key,label,kind)=>({key,label,kind,required:false,hidden:false});
for(const k of ['article','person_','section'])s.createType({key:k,label:k,fields:[f('headline','Headline','text'),f('body','Body','long_text')]});
const ps=[];for(let i=0;i<101;i++){const a=addPerson(s,{name:'P'+i,kind:'editor'});if(!a.ok)throw a;ps.push(a.person)}
const body='storm over the harbour today '.repeat(130);
s.transaction(()=>{for(let i=0;i<60000;i++){const w=ps[i%100];s.createEntry('article',{headline:'H'+i,body:body+i},undefined,{person:w.id,name:w.name})}});
s.close();
const raw=new DatabaseSync(p);console.log(raw.prepare('select count(*) n,count(saved_by_person) m from entry').get(),(fs.statSync(p).size/1e6|0)+' MB');
raw.exec('DROP INDEX entry_saved_by_person; PRAGMA user_version=10');raw.close();
let t=performance.now();s=openStore(p);console.log('open + upgrade',(performance.now()-t).toFixed(0),'ms');
const time=(n,g)=>{let b=1e9;for(let i=0;i<4;i++){const t=performance.now();g();b=Math.min(b,performance.now()-t)}console.log(n,b.toFixed(1),'ms')};
time('anyone',()=>s.recentSaves(5));time('one person',()=>s.recentSaves(5,ps[3].id));time('person with nothing',()=>s.recentSaves(5,ps[100].id));time('recentWaiting',()=>s.recentWaiting(5));s.close();
const r=new DatabaseSync(p);const N='id NOT IN (SELECT entry FROM waiting WHERE thrown IS NULL)';
for(const q of [`SELECT * FROM entry WHERE ${N} ORDER BY seq DESC LIMIT 5`,`SELECT * FROM entry WHERE saved_by_person=3 AND ${N} ORDER BY seq DESC LIMIT 5`])console.log(r.prepare('EXPLAIN QUERY PLAN '+q).all().map(x=>x.detail));
const q=r.prepare(`SELECT * FROM entry WHERE type=? AND ${N} ORDER BY seq DESC LIMIT 5`);
time('newest five of each type, then five',()=>['article','person_','section'].flatMap(k=>q.all(k)).sort((a,b)=>b.seq-a.seq).slice(0,5));
{

const NEW='SELECT entry, type, was, version FROM waiting WHERE thrown IS NULL AND (new = 1 OR EXISTS (SELECT 1 FROM entry WHERE entry.id = waiting.entry)) ORDER BY version DESC';
for(const n of [500,3000,20000]){
 const r=new DatabaseSync(p);r.exec('PRAGMA foreign_keys=OFF; DELETE FROM waiting; BEGIN');
 const es=r.prepare('SELECT id,type,data,saved_by,saved_by_made,saved_by_person w FROM entry ORDER BY seq LIMIT ?').all(n);let v=r.prepare('SELECT max(seq) m FROM entry').get().m;
 const ins=r.prepare('INSERT INTO waiting(entry,type,new,data,was,version,saved) VALUES(?,?,0,?,?,?,?)');const at=new Date().toISOString();
 for(const e of es)ins.run(e.id,e.type,e.data,JSON.stringify({headline:{mark:'x',by:{person:e.w,name:'P'},at},body:{mark:'y',by:{person:e.w,name:'P'},at}}),++v,at);
 r.exec('COMMIT');console.log(n,'waiting');
 time('anyone (narrow columns, stops at 5)',()=>{let k=0;for(const x of r.prepare(NEW).iterate()){JSON.parse(x.was);if(++k===5)break}});
 time('nothing of mine (narrow columns)',()=>{for(const x of r.prepare(NEW).iterate())JSON.parse(x.was)});
 r.close();const s=openStore(p);
 time('PR: anyone',()=>s.recentSaves(5));time('PR: one person',()=>s.recentSaves(5,3));time('PR: nothing of mine',()=>s.recentSaves(5,101));s.close();
}
}
