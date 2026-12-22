const d='/home/runner/work/byeori/byeori/work/sallimmang/src/';
const {draftFromForm,changesOf}=await import(d+'admin.ts');
const {typeFormPage}=await import(d+'admin-pages.ts');
const s=new URLSearchParams({type_label:'Recipe',type_key:'',new_label_0:'Title',new_kind_0:'text',new_label_1:'',new_key_1:'',new_label_2:'',new_key_2:'',new_label_3:'살림',new_key_3:'',new_kind_3:'text'});
const show=(dr:any)=>{const h=typeFormPage(dr);const t=String((h as any).text??(h as any).value??(h as any).html??h);console.log([...t.matchAll(/<input id="(\w*label_\w+)"[^>]*value="([^"]*)"/g)].map(m=>m[1]+'='+JSON.stringify(m[2])).join('  ')||t.slice(0,200)+JSON.stringify(h).slice(0,300))};
const dr=draftFromForm(undefined,s);console.log('sent new_label_3=살림');console.log('changes',changesOf(dr.rows).map((c:any)=>c.label));show(dr);
// frozen type, form opened before first entry
const cur:any={key:'recipe',label:'Recipe',version:1,hasEntries:true,fields:[{key:'title',label:'Title',kind:'text',required:false,hidden:false}]};
const f=draftFromForm(cur,new URLSearchParams({version:'1',type_label:'Recipe',type_key:'recipe',keep_title:'on',label_title:'Title',key_title:'name',kind_title:'number'}));
const t=JSON.stringify(typeFormPage(f));console.log('frozen: key box',t.includes('id=\\"key_title'),'kind box',t.includes('id=\\"kind_title'),'label box',t.includes('id=\\"label_title'));
