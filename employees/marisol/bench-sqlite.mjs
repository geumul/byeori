import {DatabaseSync} from 'node:sqlite'; import fs from 'node:fs';
const f=process.env.TMPDIR+'/s.db'; for(const s of ['','-wal','-shm']) fs.rmSync(f+s,{force:true});
const d=new DatabaseSync(f); d.exec('pragma journal_mode=wal; pragma foreign_keys=on');
d.exec(`create table entry(id text primary key,type text not null,data text not null,updated int);
create index e_t on entry(type,updated);
create table ref(src text references entry(id) on delete cascade,field text,dst text references entry(id) on delete restrict,primary key(src,field,dst)) without rowid; create index r_d on ref(dst);`);
const t=(n,fn,k=20)=>{fn();const a=[];for(let i=0;i<k;i++){const s=performance.now();fn(i);a.push(performance.now()-s)}a.sort((x,y)=>x-y);console.log(n.padEnd(46),a[k>>1].toFixed(3)+'ms median',a[k-1].toFixed(3)+' max')};
const N=100000,ie=d.prepare('insert into entry values(?,?,?,?)'),ir=d.prepare('insert into ref values(?,?,?)');
let s=performance.now();d.exec('begin');
for(let i=0;i<100;i++)ie.run('c'+i,'cat',JSON.stringify({name:'cat '+i}),i);
for(let i=0;i<N;i++){ie.run('p'+i,'product',JSON.stringify({name:'product '+i,price:(i*7919)%50000,body:'x'.repeat(800),cat:'c'+i%100}),i);ir.run('p'+i,'cat','c'+i%100)}
d.exec('commit');console.log('load 100k w/ refs',((performance.now()-s)/1000).toFixed(2)+'s',(fs.statSync(f).size/1e6|0)+'MB+wal');
const q=d.prepare(`select id,data from entry where type='product' and data->>'$.price' between ? and ? order by data->>'$.price' limit 50`);
t('get by id',i=>d.prepare('select data from entry where id=?').get('p'+(i??0)*99),200);
t('newest 50',()=>d.prepare("select * from entry where type='product' order by updated desc limit 50").all());
t('filter+sort on field, no index',()=>q.all(100,900));
s=performance.now();d.exec(`create index f_price on entry(type,data->>'$.price')`);console.log('build field index',(performance.now()-s|0)+'ms');
t('filter+sort on field, index',()=>q.all(100,900),200);
t('what points at c5, first 50',()=>d.prepare('select src from ref where dst=? limit 50').all('c5'),200);
let k=0;t('single write, own transaction (synchronous=FULL)',()=>ie.run('w'+k++,'product','{"price":1}',1),500);
try{d.exec("delete from entry where id='c5'");console.log('DELETE ALLOWED, bad')}catch(e){console.log('delete pointed-at entry:',e.message)}
console.log(d.prepare('explain query plan '+`select id from entry where type='product' and data->>'$.price' between 1 and 9 order by data->>'$.price'`).all().map(r=>r.detail));
s=performance.now();d.exec(`update entry set data=json_insert(data,'$.sku','n/a') where type='product'`);console.log('backfill a field on 100k',(performance.now()-s|0)+'ms');
s=performance.now();d.exec(`vacuum into '${process.env.TMPDIR}/copy.db'`);console.log('full copy',(performance.now()-s|0)+'ms');fs.rmSync(process.env.TMPDIR+'/copy.db');
