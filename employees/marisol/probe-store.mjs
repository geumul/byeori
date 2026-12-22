import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const { openStore, StoreError } = await import(process.argv[2]);
const dir = mkdtempSync(join(process.env.TMPDIR, 'p-'));
const t = (name, fn) => { try { console.log(name, '=>', JSON.stringify(fn())); } catch (e) { console.log(name, '=> THROW', e.constructor.name, e.message); } };
const f=[{key:'name',label:'Name',kind:'text',required:true,hidden:false}];
// anouk 1: WAL schema 2
{ const p=join(dir,'a'); const r=new DatabaseSync(p); r.exec('PRAGMA journal_mode=wal; create table x(a); PRAGMA user_version=2'); r.close(); t('newer', ()=>openStore(p)); const q=new DatabaseSync(p); console.log(' mode after', q.prepare('PRAGMA journal_mode').get().journal_mode); }
// 2 foreign db
{ const p=join(dir,'b'); const r=new DatabaseSync(p); r.exec('create table photos(a)'); r.close(); t('foreign', ()=>{openStore(p).close();return 'opened'}); const q=new DatabaseSync(p); console.log(' tables', q.prepare("select name from sqlite_master where type='table'").all().map(x=>x.name).join()); }
// 3
{ const p=join(dir,'c'); writeFileSync(p,'hello this is a text file, long enough to be read as a header of sorts........................................................................'); t('text', ()=>openStore(p)); t('missing dir', ()=>openStore(join(dir,'no','x'))); }
const p=join(dir,'d'); const s=openStore(p); s.createType({key:'r',label:'R',fields:f});
const e=s.createEntry('r',{name:'x'}); for(let i=0;i<3;i++) s.createEntry('r',{name:'y'+i});
t('NaN before', ()=>s.listEntries('r',{before:NaN,limit:2}).entries.length); t('NaN limit', ()=>s.listEntries('r',{limit:NaN}));
// outer catches inner failure: partial write kept?
t('inner throw caught by outer', ()=>{ s.transaction(()=>{ try { s.transaction(()=>{ s.createEntry('r',{name:'half'}); throw new Error('inner'); }); } catch {} }); return s.listEntries('r').entries.map(x=>x.data.name); });
// async
t('async tx', ()=>{ s.transaction(async()=>{ await null; }); return 'committed early'; });
// second process/connection reading while we write
{ const r=new DatabaseSync(p); r.exec('BEGIN'); r.prepare('select * from entry').all(); t0(); function t0(){ const a=Date.now(); t('write while reader holds lock', ()=>s.createEntry('r',{name:'busy'}).data); console.log(' ms',Date.now()-a);} r.exec('COMMIT'); t('after reader done', ()=>s.createEntry('r',{name:'ok'}).data); }
// second server on same file
t('second server opens same file', ()=>{ const s2=openStore(p); s2.createEntry('r',{name:'other'}); return 'both write'; });
// disk full
{ const p2=join(dir,'full'); const st=openStore(p2); st.createType({key:'r',label:'R',fields:f}); st.close(); 
  const real = DatabaseSync.prototype.exec; let db; DatabaseSync.prototype.exec=function(q){db=this;return real.call(this,q)}; const s3=openStore(p2); DatabaseSync.prototype.exec=real; db.exec('PRAGMA max_page_count=12');
  t('disk full', ()=>{ s3.createEntry('r',{name:'z'.repeat(200000)}); }); t('after full, small save', ()=>s3.createEntry('r',{name:'ok'}).data); }
