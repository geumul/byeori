import { spawn } from 'node:child_process'; import { rmSync } from 'node:fs';
const root=process.argv[2],db=process.env.TMPDIR+'/g.sqlite'; rmSync(db,{force:true});
const srv=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'right',PORT:'3457',SALLIMMANG_DB:db},stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500)); const B='http://127.0.0.1:3457';
const go=(pw,ms)=>fetch(B+'/admin/login',{method:'POST',redirect:'manual',headers:{origin:B,'content-type':'application/x-www-form-urlencoded'},body:'password='+pw,signal:ms?AbortSignal.timeout(ms):undefined}).then(r=>r.status,()=>'hung up');
const count=a=>a.reduce((o,s)=>(o[s]=(o[s]||0)+1,o),{});
try{
 console.log('200 parallel',count(await Promise.all(Array.from({length:200},(_,i)=>go('w'+i)))));
 console.log('hang up',await go('no',50),'then right:',await go('right'));
 await new Promise(r=>setTimeout(r,2300)); console.log('after wait, right:',await go('right'));
 console.log('one wrong',await go('no'),'right straight after its answer:',await go('right'));
}finally{srv.kill()}
