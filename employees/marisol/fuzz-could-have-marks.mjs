const R=process.argv[2];const {couldHave,folded}=await import(R+'/src/search.ts');const {MARKS_BETWEEN,wordsOfRich,writeRich,readRich}=await import(R+'/src/rich-text.ts');
let s=+(process.argv[3]??1);const rnd=(k)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*k)};
const A=[...'aAbiIKs*\\[]()#>-1.|! 그물각é`;İ','K','e','\u0301','\u0307','ᄀ','ᅳ','ᆯ','\n'];
let there=0,bad=0,yes=0;const T=3e6;
for(let i=0;i<T;i++){const spans=[];for(let k=1+rnd(5);k--;){let t='';for(let j=1+rnd(3);j--;)t+=A[rnd(A.length)];spans.push({text:t,...(rnd(3)?{}:{bold:true}),...(rnd(3)?{}:{italic:true}),...(rnd(3)?{}:{link:['https://a.example/x','mailto:a@b.c'][rnd(2)]})});}
 const kind=rnd(4);const stored=writeRich([kind===0?{kind:'heading',level:2,text:spans}:kind===1?{kind:'list',numbered:!!rnd(2),items:[spans]}:kind===2?{kind:'quote',paragraphs:[spans]}:{kind:'paragraph',text:spans}]);
 const whole=folded(wordsOfRich(stored));const words=whole.split(/\s+/).filter(Boolean);if(!words.length)continue;const w=[...words[rnd(words.length)]];const a=rnd(w.length);const q=w.slice(a,a+1+rnd(5)).join('');if(!whole.includes(q))continue;there++;
 if(!couldHave(q,MARKS_BETWEEN)(stored)&&bad++<10)console.log('BAD',JSON.stringify(q),JSON.stringify(stored));
 const r=A[rnd(20)]+A[rnd(20)];const f=folded(r);if(!/\s/.test(f))yes+=couldHave(f,MARKS_BETWEEN)(stored)&&!whole.includes(f);}
console.log({there,bad,'let through for nothing':yes});
// something nasty, a megabyte each
for(const [n,t] of [['stars','\\*'.repeat(5e5)],['links','[a](https://a.example/b)'.repeat(4e4)],['same','a'.repeat(1e6)],['bold','**a**b'.repeat(1.6e5)],['open',']('.repeat(5e5)]])for(const q of ['***','aaaaaaaaz','a]'.repeat(50),'*'.repeat(100)+'z','a'.repeat(199)+'z']){const c=couldHave(q,MARKS_BETWEEN);const b=performance.now();c(t);const ms=performance.now()-b;if(ms>30)console.log('slow',n,q.slice(0,12),q.length,Math.round(ms),'ms');}
