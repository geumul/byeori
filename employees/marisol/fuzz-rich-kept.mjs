const R=await import('/home/runner/work/byeori/byeori/work/sallimmang/src/rich-text.ts');
let seed=+process.argv[2]||1;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;const pick=(a)=>a[rnd()*a.length|0];
const bits=['a','가','*','**','***','[','](https://a.example)','\n','\n\n','- ','1. ','2. ','> ','## ','### ','#',' ','\\*','\\','|','!','  ','b c','<i>','&',"'",'\r\n','\t','\\-','\\1.','1986\\.',' ',' '];
let ok=0,bad=0,n=0;const t=Date.now();
while(Date.now()-t<20000){n++;let s='';for(let i=rnd()*14;i>0;i--)s+=pick(bits);const k=R.richToKeep(s);if(!k.ok)continue;ok++;if(k.text===null)continue;const r=R.readRich(k.text);const again=R.richToKeep(k.text);
 if(!again.ok||again.text!==k.text||R.htmlOfRich(k.text)!==R.richHtml(r.blocks).toString()||k.text.trim()===''){bad++;if(bad<5)console.log(JSON.stringify(s),JSON.stringify(k.text));}
 const w=R.wordsOfRich(k.text.split('\n',1)[0]);if(w.trim()===''){bad++;if(bad<9)console.log('no name',JSON.stringify(k.text));}
 if(/[*]{2}|\]\(/.test(w)&&!/\\/.test(k.text)){bad++;if(bad<9)console.log('marks in name',JSON.stringify(k.text),JSON.stringify(w));}}
console.log({n,ok,bad});
