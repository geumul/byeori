// bench-their-saves.mjs, run from a checkout: what one person saved (#322), warm and cold, with and without an index on past.
const co=process.cwd(), dir=process.env.TMPDIR;
const {openStore}=await import(co+'/src/store.ts');const {addPerson}=await import(co+'/src/people.ts');
const {DatabaseSync}=await import('node:sqlite');const fs=await import('node:fs');const {execFileSync}=await import('node:child_process');
const EACH=Number(process.argv[2]??5);
const p=dir+'/their.sqlite';for(const x of ['','-journal'])fs.rmSync(p+x,{force:true});
let s=openStore(p);const f=(key,label,kind)=>({key,label,kind,required:false,hidden:false});
s.createType({key:'article',label:'Article',fields:[f('headline','Headline','text'),f('body','Body','long_text')]});
const ps=[];for(let i=0;i<101;i++){const a=addPerson(s,{name:'P'+i,kind:'editor'});if(!a.ok)throw a;ps.push(a.person)}
const body='storm over the harbour today '.repeat(130);
s.transaction(()=>{for(let i=0;i<60000;i++){const w=ps[i%100];s.createEntry('article',{headline:'H'+i,body:body+i},undefined,{person:w.id,name:w.name})}});s.close();
const drop=()=>execFileSync('dd',['if='+p,'iflag=nocache','count=0'],{stdio:'ignore'});
const raw=new DatabaseSync(p);const old=new Date(Date.now()-60*864e5).toISOString(),lately=new Date(Date.now()-5*864e5).toISOString();
raw.exec('BEGIN');
for(let k=0;k<EACH;k++)raw.prepare(`INSERT INTO past (entry,type,version,data,created,created_seq,updated,saved_by,saved_by_made,saved_by_person,gone,deleted,daily,seq) SELECT id,type,?,data,created,created_seq,CASE WHEN created_seq%10=0 THEN ? ELSE ? END,saved_by,saved_by_made,(created_seq*7+?)%100+1,?,0,0,seq FROM entry`).run(-1-k,lately,old,k,lately);
raw.exec('COMMIT');console.log(raw.prepare('select count(*) n from past').get(),(fs.statSync(p).size/1e6|0)+' MB');raw.close();
const run=(n,cold)=>{let r=[];for(let i=0;i<3;i++){if(cold)drop();const s=openStore(p);const t=performance.now();const l=s.savesBy(ps[3].id).length;r.push((performance.now()-t).toFixed(0));s.close();if(i==2)r.push('rows '+l)}console.log(n,r.join(' '))};
run('warm');run('cold',true);
const r=new DatabaseSync(p);
for(const q of ['SELECT entry,type,updated FROM past WHERE saved_by_person=3 AND updated>=?'])console.log(r.prepare('EXPLAIN QUERY PLAN '+q).all('x').map(x=>x.detail));
const b=fs.statSync(p).size;drop();let t=performance.now();r.exec('CREATE INDEX past_saved_by_person ON past (saved_by_person, updated, entry, type)');console.log('make index, cold',(performance.now()-t).toFixed(0),'ms',((fs.statSync(p).size-b)/1e6).toFixed(0)+' MB');
console.log(r.prepare('EXPLAIN QUERY PLAN SELECT entry,type,updated FROM past WHERE saved_by_person=3 AND updated>=?').all('x').map(x=>x.detail));r.close();
run('index warm');run('index cold',true);
