// idx.mjs <file copy>: what a table of values would cost and give (#217). Compares with expression indexes.
import { DatabaseSync } from 'node:sqlite'; import { statSync } from 'node:fs';
const file=process.argv[2], how=process.argv[3]; const db=new DatabaseSync(file); db.exec('PRAGMA foreign_keys=ON;PRAGMA secure_delete=ON;PRAGMA journal_mode=delete');
const size=()=>(statSync(file).size/1e6).toFixed(0)+' MB'; const ms=(l,f,n=1)=>{let best=1e9,r;for(let i=0;i<n;i++){const t=performance.now();r=f();best=Math.min(best,performance.now()-t);}console.log(l.padEnd(46),best.toFixed(1)+' ms',r===undefined?'':Array.isArray(r)?r.length+' rows':r);return r;};
const keys=['headline','slug','section','published','status'];
console.log(how,size());
if(how==='table'){
 db.exec(`CREATE TABLE value (type TEXT NOT NULL, field TEXT NOT NULL, value NOT NULL, created_seq INTEGER NOT NULL, PRIMARY KEY (type, field, value, created_seq)) WITHOUT ROWID`);
 ms('fill (first start)',()=>{db.exec('BEGIN');db.exec(`INSERT INTO value SELECT e.type, f.value->>'$.key', e.data->>('$."'||(f.value->>'$.key')||'"'), e.created_seq FROM type t, json_each(t.fields) f, entry e WHERE e.type=t.key AND f.value->>'$.kind' NOT IN ('long_text','rich_text','picture') AND e.data->>('$."'||(f.value->>'$.key')||'"') IS NOT NULL ORDER BY 1,2,3,4`);db.exec('COMMIT');});
}else{ms('fill (first start)',()=>{db.exec('BEGIN');for(const k of keys)db.exec(`CREATE INDEX v_${k} ON entry (type, data->>'$."${k}"', created_seq)`);db.exec('COMMIT');});}
console.log(size());
const slug=db.prepare(`SELECT data->>'$.slug' s, data->>'$.section' sec FROM entry WHERE type='article' ORDER BY created_seq LIMIT 1 OFFSET 30001`).get();
const run=(l,sql,...v)=>{ms(l,()=>db.prepare(sql).all(...v),5);if(process.argv[4])console.log('    ',db.prepare('EXPLAIN QUERY PLAN '+sql).all(...v).map(x=>x.detail).join(' | '));};
const E=`e.type='article'`;
if(how==='table'){
 const has=(k)=>`EXISTS (SELECT 1 FROM value w WHERE w.type='article' AND w.field='${k}' AND w.value=? AND w.created_seq=v.created_seq)`;
 const q=(k,cond,rest='',order='v.created_seq DESC')=>`SELECT e.* FROM value v CROSS JOIN entry e ON e.type='article' AND e.created_seq=v.created_seq WHERE v.type='article' AND v.field='${k}' ${cond} ${rest} ORDER BY ${order} LIMIT 21`;
 run('slug',q('slug','AND v.value=?'),slug.s); run('slug not there',q('slug','AND v.value=?'),'nope');
 run('front: published, newest date',q('published','',`AND ${has('status')}`,'v.value DESC, v.created_seq DESC'),'published');
 run('section, newest date',q('published','',`AND ${has('section')}`,'v.value DESC, v.created_seq DESC'),slug.sec);
 run('section, newest date, last pages',q('published','AND v.value<?',`AND ${has('section')}`,'v.value DESC, v.created_seq DESC'),'2014-02-01',slug.sec);
 run('draft + a section that never has one',q('published','',`AND ${has('section')} AND ${has('status')}`,'v.value DESC, v.created_seq DESC'),db.prepare(`SELECT data->>'$.section' s FROM entry WHERE type='article' AND data->>'$.status'='published' ORDER BY created_seq LIMIT 1 OFFSET 0`).get().s,'draft');
 run('one day',q('published','AND v.value=?'),'2020-01-01');
 run('from a day, soonest first',q('published','AND v.value>=?','','v.value, v.created_seq DESC'),'2020-01-01');
}else{
 const v=(k)=>`data->>'$."${k}"'`; const s=(w,o='created_seq DESC')=>`SELECT * FROM entry WHERE type='article' AND ${w} ORDER BY ${o} LIMIT 21`;
 run('slug',s(`${v('slug')}=?`),slug.s); run('slug not there',s(`${v('slug')}=?`),'nope');
 const d=`${v('published')} DESC, created_seq DESC`;
 run('front: published, newest date',s(`${v('status')}=?`,d),'published'); run('section, newest date',s(`${v('section')}=?`,d),slug.sec);
 run('one day',s(`${v('published')}=?`),'2020-01-01'); run('from a day, soonest first',s(`${v('published')}>=?`,`${v('published')}, created_seq DESC`),'2020-01-01');
}
// saves
const some=db.prepare(`SELECT id,data,created_seq FROM entry WHERE type='article' ORDER BY id LIMIT 200`).all();
const save=(touch)=>{const t=performance.now();for(const r of some){db.exec('BEGIN IMMEDIATE');const d=JSON.parse(r.data);const old=d.published;if(touch)d.published='2025-0'+(1+Math.floor(Math.random()*9))+'-11';d.body+='x';db.prepare('UPDATE entry SET data=? WHERE id=?').run(JSON.stringify(d),r.id);if(how==='table'&&touch){db.prepare(`DELETE FROM value WHERE type='article' AND field='published' AND value=? AND created_seq=?`).run(old,r.created_seq);db.prepare(`INSERT INTO value VALUES ('article','published',?,?)`).run(d.published,r.created_seq);}r.data=JSON.stringify(d);db.exec('COMMIT');}return ((performance.now()-t)/some.length).toFixed(2)+' ms each';};
console.log('200 saves, only the text',save(false)); console.log('200 saves, the date too',save(true)); db.close();
