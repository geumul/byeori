// Random HTML with pictures: fromHtml without and with `pictures`, no word or picture lost between them (sallimmang #211). From the clone: node <this> <seed> <rounds>
import { createHash } from 'node:crypto';
const { fromHtml } = await import(process.cwd()+'/src/from-html.ts'); const { readRich, writeRich } = await import(process.cwd()+'/src/rich-text.ts');
let a=+process.argv[2]||1; const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; const pick=(x)=>x[rnd()*x.length|0];
let w=0; const word=()=>'w'+(++w)+'q'; const N=+process.argv[3]||20000; const idOf=(u)=>createHash('sha256').update(u).digest('base64url').slice(0,32);
const img=()=>pick(['<img src=/a.jpg>','<img src=b.jpg alt="d*[x] \\ d">','<picture><source srcset=x><img src=/c.jpg alt="l1\nl2"></picture>','<img>','<svg></svg>','<img src="data:x,y" data-src=/d.jpg>','<img src=/e.jpg srcset="/e1.jpg 1w,/e2.jpg 3w , /e3.jpg 2w">','<img src=/no.jpg>','<img src=/f.jpg alt=" x ">']);
const piece=(d)=>{ if(d<=0||rnd()<.25) return pick([word,word,img,()=>' ',()=>'<br>',()=>'\n\n',()=>`<iframe></iframe>`])(); const k=()=>{let s='';for(let i=rnd()*4|0;i>=0;i--)s+=piece(d-1);return s;};
 return pick([()=>`<p>${k()}</p>`,()=>`<figure>${k()}<figcaption>${k()}</figcaption>${k()}</figure>`,()=>`<figure><figcaption>${k()}</figcaption>${k()}</figure>`,()=>`<figure>${img()}<figcaption>${k()}</figcaption></figure>`,()=>`<div class="wp-caption x">${img()}<p class="wp-caption-text">${word()} ${k()}</p></div>`,()=>`<div class="wp-caption">${k()}<h4 class="wp-caption-text">${k()}</h4></div>`,()=>`<a href="${pick(['https://x.example/','/a.jpg','#q','mongabay://x'])}">${k()}</a>`,()=>`<b>${k()}</b>`,()=>`<ul><li>${k()}<li>${k()}</ul>`,()=>`<ol><li>${k()}</ol>`,()=>`<blockquote>${k()}</blockquote>`,()=>`<table><tr><td>${k()}<td>${k()}</table>`,()=>`<h${pick([1,2,3])}>${k()}</h2>`,()=>`<del datetime=x>${k()}</del>`,()=>`<noscript>${k()}</noscript>`,()=>`<div>${k()}</div>`,()=>`<figure>${k()}</figure>`,()=>`<p style="mso-list:l0 level1"><span style="mso-list:Ignore">1.${rnd()<.3?img():''}</span>${k()}</p>`,()=>`<p class=MsoListContinue>${k()}</p>`,()=>`<sup>${k()}</sup>`,()=>`<u>${k()}</u>`,()=>`</p></div>`,()=>`<figcaption>${k()}</figcaption>`])(); };
const cnt=(r,k)=>r.lost.find(l=>l.kind===k)?.count??0; let bad=0, came=0, capd=0, skippedWords=0;
for(let i=0;i<N&&bad<8;i++){ w=0; let html=''; for(let j=rnd()*5|0;j>=0;j--) html+=piece(4); const how={site:'https://o.example/s/',newlines:rnd()<.3}; const no=(m)=>{bad++;console.log(m,'\n',html,'\n',JSON.stringify(one),'\n',JSON.stringify(two));}; let one,two;
 try{ one=fromHtml(html,how); two=fromHtml(html,{...how,pictures:new Map(one.pictures.filter(p=>!p.url.includes('/no')).map(p=>[p.url,idOf(p.url)]))}); }catch(e){ console.log('THROWS',e.message,html); bad++; continue; }
 if(JSON.stringify(one.pictures)!==JSON.stringify(two.pictures)) no('answers differ');
 const blocks=two.text?readRich(two.text).blocks:[]; const pics=blocks.filter(b=>b.kind==='picture'); came+=pics.length; capd+=pics.filter(p=>p.caption).length;
 if(cnt(one,'picture')!==cnt(two,'picture')+pics.length) no('count');
 if(two.text && writeRich(blocks)!==two.text) no('not as written');
 const ws=(t)=>(t??'').match(/w\d+q/g)?.sort().join(' ')??''; if(ws(one.text)!==ws(two.text)) no('words');
 for (const k of ['deleted_word','table','embed','crossed_out','link_local']) if(cnt(one,k)!==cnt(two,k)) no(k);
 if(cnt(two,'caption')>cnt(one,'caption')) no('caption'); if(cnt(one,'picture_link')+cnt(one,'caption_link')) no('first links'); }
console.log({N,bad,came,capd});
