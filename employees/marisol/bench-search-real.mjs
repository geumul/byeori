// se.mjs <checkout> <file>: searchEntries alone and ten at once
const [co,file]=process.argv.slice(2);const {openStore}=await import(co+'/src/store.ts');const {searchEntries,wordsOf}=await import(co+'/src/search.ts');
const s=openStore(file);const type=s.getType('article');
for(const q of ['zzqxv','electionz qx','살림망','café','government'])for(const n of [1,10]){let best=1e9,found;for(let r=0;r<(n===1?3:1);r++){const t=performance.now();const a=await Promise.all(Array.from({length:n},()=>searchEntries(s,type,wordsOf(q),{limit:20})));best=Math.min(best,performance.now()-t);found=a[0].entries.length;}console.log(q.padEnd(14),'x'+n,(best/1000).toFixed(2)+' s',found);}
s.close();
