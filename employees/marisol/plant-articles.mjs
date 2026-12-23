// plant.mjs <checkout> <file> <long|rich> <dir of posts>: Pavlo's 60,000 articles straight into the store
import { readFileSync, readdirSync } from 'node:fs';
const [co,file,kind,dir]=process.argv.slice(2);
const {openStore}=await import(co+'/src/store.ts'); const {richToKeep}=await import(co+'/src/rich-text.ts');
process.argv[2]=dir; process.argv[1]='x';
const {blocksOfHtml,marksOf}=await import('./real.mjs');
const text=(html)=>html.replace(/<(script|style|figure|iframe)[\s\S]*?<\/\1>/g,'').replace(/<\/(p|h\d|li|blockquote)>/g,'\n\n').replace(/<[^>]+>/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(n)).replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\n{3,}/g,'\n\n').trim();
const posts=readdirSync(dir).filter(x=>x.endsWith('.json')).sort().flatMap(x=>JSON.parse(readFileSync(`${dir}/${x}`,'utf8'))).flatMap(p=>{const title=text(p.title.rendered).slice(0,180);if(kind==='long')return [{title,slug:p.slug,body:text(p.content.rendered)}];const r=richToKeep(marksOf(blocksOfHtml(p.content.rendered,'https://a.example')));return r.ok&&r.text?[{title,slug:p.slug,body:r.text}]:[];});
const s=openStore(file);const f=(key,label,k,x={})=>({key,label,kind:k,required:false,hidden:false,...x});
s.createType({key:'section',label:'Section',fields:[f('name','Name','text')]});
s.createType({key:'article',label:'Article',fields:[f('headline','Headline','text'),f('slug','Web address','text'),f('body','Body',kind==='long'?'long_text':'rich_text'),f('section','Section','reference',{target:'section'}),f('published','Published','date'),f('status','Status','choice',{choices:['draft','published'].map(k=>({key:k,label:k,hidden:false}))})]});
const sec=[];for(let i=0;i<30;i++)sec.push(s.createEntry('section',{name:'Desk '+(i+1)}).id);
const t=Date.now();for(let i=0;i<60000;i++){const p=posts[i%posts.length];s.createEntry('article',{headline:p.title,slug:`${p.slug}-${i}`,body:p.body,section:sec[i%30],published:new Date(Date.UTC(2014,0,1)+((i*7919)%4700)*864e5).toISOString().slice(0,10),status:i%20?'published':'draft'});}
console.log(kind,posts.length,'posts, avg',Math.round(posts.reduce((n,p)=>n+p.body.length,0)/posts.length),(Date.now()-t)/1000,'s');s.close();
