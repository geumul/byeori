const {couldHave,folded}=await import(process.argv[2]+'/src/search.ts');
let no=[],n=0;const bare=(w)=>w.trim()!=='';
// every letter, whole, taken apart, as itself and as either case: what it folds to has to be seen in it
for(let c=0;c<0x110000;c++){if(c>=0xd800&&c<0xe000)continue;const s=String.fromCodePoint(c);
 for(const t of new Set([s,s.normalize('NFD'),s.toUpperCase(),s.toLowerCase()])){const f=folded(t);if(!bare(f))continue;n++;if(!couldHave(f)(t))no.push(c.toString(16)+' '+t+'->'+f);
  // and the first and last letter of what it folds to, alone
  const l=[...f];for(const x of [l[0],l.at(-1)])if(bare(x)&&!couldHave(x)(t))no.push(c.toString(16)+' part '+x);}}
console.log(n,'letters, said no',no.length,no.slice(0,20));
let s=+(process.argv[3]??1);const rnd=(k)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*k)};
const A=[...'aAbikIK;`zé.*[\\İıſßẞΣσςöÅ그물가각ａがガ漢','K','Å',';','`','é','i̇','̇','́','̣','ᄀ','ᅳ','ᆯ','ᄀ','ᅡ','ᆨ','゙','か','豈','ﬀ','ệ','ệ','😀','Ⅷ','ͅ','ᾳ','µ','μ',...'0125+-⁰¹²⁵⁺⁻₀₁₂₅₋'];
let bad=0,found=0,yes=0;const T=6e6;for(let i=0;i<T;i++){let t='';for(let k=1+rnd(9);k--;)t+=A[rnd(A.length)];let q='';if(rnd(2)){const f=[...folded(t)];const a=rnd(f.length);q=f.slice(a,a+1+rnd(4)).join('')}else for(let k=1+rnd(3);k--;)q+=A[rnd(A.length)];
 q=folded(q);const real=folded(t).includes(q);const could=couldHave(q)(t);found+=real;yes+=could;if(real&&!could&&bad++<10)console.log('BAD',JSON.stringify(q),'in',JSON.stringify(t));}
console.log(T,'random, really there',found,'let through',yes,'missed',bad);
