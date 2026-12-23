const {readRich,writeRich,richHtml,wordsOfRich,plainAsRich}=await import(process.argv[2]+'/src/rich-text.ts');
const many=[['*',1e6],['[',1e6],['*a* ',250000],['[a](https://a.example) ',40000],['- a\n',250000],['> a\n',250000],['a\n',500000],[' ',1e6],['1',1e6],['](',500000],['** ',340000],['**a***b*',125000],['a\n\n',330000],['1\\. ',250000],['*a*\n',250000],['> a\n>\n',160000],['## a\n',200000],['\\*',500000],['\n',1e6],['가',340000],['\r',1e6],['\u2028',340000],['[*a*](https://a.example)',38000]];
const around=[['',''],['x\n',''],['- a\n** **\n',''],['','x'],['> x\n> ',''],['- x\n  ',''],['## ',''],['**','**'],['[',"](https://a.example)"]];
const out=[];
for(const [p,n] of many) for(const [b,a] of around){const s=b+p.repeat(n)+a;const row=[JSON.stringify([b,p,a])];let t=performance.now();const m=()=>{const x=performance.now()-t;t=performance.now();return Math.round(x)};
 let r;try{r=readRich(s);row.push('read',m());if(r.ok){const w=writeRich(r.blocks);row.push('write',m());richHtml(r.blocks);row.push('html',m());wordsOfRich(w);row.push('words',m())}plainAsRich(s);row.push('plain',m())}catch(e){row.push('THROW '+e.message)}
 out.push([Math.max(...row.filter(x=>typeof x==='number')),row.join(' ')]);}
out.sort((a,b)=>b[0]-a[0]);console.log(out.filter(o=>o[1].includes('THROW')).map(o=>o[1]).join('\n'));console.log(out.slice(0,14).map(o=>o[1]).join('\n'));
