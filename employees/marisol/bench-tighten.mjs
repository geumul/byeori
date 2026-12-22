// cost of "refuse a type change that would make existing entries invalid": scan all entries of a type
import {DatabaseSync} from 'node:sqlite'; import fs from 'node:fs';
const f=process.env.TMPDIR+'/t.db'; const rm=()=>{for(const s of ['','-wal','-shm']) fs.rmSync(f+s,{force:true})}; rm();
const d=new DatabaseSync(f); d.exec('pragma journal_mode=wal');
d.exec('create table entry(id text primary key,type text not null,data text not null,updated int); create index e_t on entry(type,updated)');
const ie=d.prepare('insert into entry values(?,?,?,?)');
d.exec('begin');for(let i=0;i<100000;i++){const e={name:'p'+i,price:i%500,body:'x'.repeat(800),status:['draft','live','old'][i%3]};if(i%1000)e.sku='s'+i;ie.run('p'+i,'product',JSON.stringify(e),i)}d.exec('commit');
const t=(n,sql)=>{const q=d.prepare(sql);q.all();const a=[];let r;for(let i=0;i<10;i++){const s=performance.now();r=q.all();a.push(performance.now()-s)}a.sort((x,y)=>x-y);console.log(n.padEnd(48),a[5].toFixed(0)+'ms',JSON.stringify(r).slice(0,110))};
t('make sku required: count missing',"select count(*) n from entry where type='product' and data->>'$.sku' is null");
t('same, all present (worst case, name)',"select count(*) n from entry where type='product' and data->>'$.name' is null");
t('drop choice "old": count users',"select count(*) n from entry where type='product' and data->>'$.status'='old'");
t('first 20 offenders',"select id from entry where type='product' and data->>'$.sku' is null limit 20");
d.close();rm();
