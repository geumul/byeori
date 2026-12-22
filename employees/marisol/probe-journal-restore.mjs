import { DatabaseSync } from 'node:sqlite'; import { copyFileSync, writeFileSync, existsSync, rmSync, readFileSync } from 'node:fs';
const [,,sall,d]=process.argv; const {openStore}=await import(sall+'/src/store.ts');
// needs in <d>: j (a hot journal, from a SIGKILL mid-write) and saved-earlier.sqlite (a good copy). 'zz' table is mine.
const f=d+'/live.sqlite', bak=d+'/saved-earlier.sqlite', J=readFileSync(d+'/j'), B=readFileSync(bak);
const integ=()=>{try{const x=new DatabaseSync(f);const o=x.prepare('pragma integrity_check(1)').get().integrity_check.slice(0,40);x.close();return o}catch(e){return e.message}};
const garbage=Buffer.from('garbage'.repeat(1000));
const cut=n=>B.subarray(0,n);
const mains={garbage, cut4096:cut(4096), cutHalf:cut(B.length>>1), badPage2:(()=>{const b=Buffer.from(B);b.fill(7,4096,8192);return b})()};
const zeroHead=Buffer.from(J);zeroHead.fill(0,0,28); const bad=Buffer.from(J);bad.fill(9,512,J.length);
const js={full:J, half:J.subarray(0,J.length>>1), headOnly:J.subarray(0,512), short100:J.subarray(0,100), zeroHead, badBody:bad, none:null};
for(const [m,mb] of Object.entries(mains)) for(const [j,jb] of Object.entries(js)){
  rmSync(f+'-journal',{force:true}); writeFileSync(f,mb); if(jb)writeFileSync(f+'-journal',jb);
  let r;try{openStore(f).close();r='opens'}catch(e){r='REFUSED'}
  const left=existsSync(f+'-journal'); let after='';
  if(r=='REFUSED'){copyFileSync(bak,f);let s;try{openStore(f).close();s='opens'}catch(e){s='refused'};after=`restored: ${s}, ${integ()}`}
  console.log(m.padEnd(9),j.padEnd(9),r,'journal left:',left,after);
}
// the other way: crash, person doesn't start it, puts yesterday's copy back
rmSync(f+'-journal',{force:true}); copyFileSync(bak,f); writeFileSync(f+'-journal',J); openStore(f).close(); console.log('crash, copy put back without starting first:',integ());
