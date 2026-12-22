// Logged-out POST: how big is the page, how long do others wait, what does the server hold for clients that never read.
// node probe-loggedout.mjs <checkout> <port>
import { spawn } from 'node:child_process'; import { rmSync, readFileSync } from 'node:fs'; import net from 'node:net';
const root=process.argv[2],port=process.argv[3],db=`${process.env.TMPDIR}/lo${port}.sqlite`; rmSync(db,{force:true});
const srv=spawn(process.execPath,[root+'/src/main.ts'],{env:{...process.env,SALLIMMANG_PASSWORD:'pw',PORT:port,SALLIMMANG_DB:db},stdio:'ignore'});
await new Promise(r=>setTimeout(r,1500)); const B='http://127.0.0.1:'+port, M=1_048_570;
const rss=()=>Math.round(+readFileSync(`/proc/${srv.pid}/status`,'utf8').match(/VmRSS:\s+(\d+)/)[1]/1024);
const H={origin:B,'content-type':'application/x-www-form-urlencoded'}, med=a=>a.sort((x,y)=>x-y)[a.length>>1];
const fill=s=>s.repeat(Math.floor(M/s.length));
const bodies={'a&':fill('a&'),'=&':fill('=&'),'a=&':fill('a=&'),'one box of "':'f_a='+'"'.repeat(M-4),'49k boxes + "':'a=&'.repeat(49000)+'b='+'"'.repeat(M-147002),'prose':'f_a='+fill('the+onions%2C+').slice(0,M-20)};
try{
 for(const [n,body] of Object.entries(bodies)){const waits=[];let size,status;
  for(let i=0;i<5;i++){const p=fetch(B+'/admin/types',{method:'POST',redirect:'manual',headers:H,body}).then(async r=>{status=r.status;size=(await r.arrayBuffer()).byteLength});
   await new Promise(r=>setTimeout(r,15));const t=performance.now();await fetch(B+'/admin/login').then(r=>r.text());waits.push(performance.now()-t);await p}
  console.log(n.padEnd(14),status,(size/1e6).toFixed(1)+' MB page','others wait',Math.round(med(waits))+' ms')}
 for(const n of ['=&','one box of "']){const before=rss(),b=bodies[n],socks=[];
 for(let i=0;i<20;i++){const s=net.connect(+port,'127.0.0.1');s.on('error',()=>{});s.pause();s.write(`POST /admin/types HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nOrigin: ${B}\r\nContent-Type: ${H['content-type']}\r\nContent-Length: ${b.length}\r\n\r\n`+b);socks.push(s)}
 await new Promise(r=>setTimeout(r,20000));console.log('20 that never read,',n,':',before,'->',rss(),'MB');socks.forEach(s=>s.destroy());await new Promise(r=>setTimeout(r,1000))}
}finally{srv.kill()}
