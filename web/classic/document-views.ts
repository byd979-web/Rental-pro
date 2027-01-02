type DocSlot='p'|'j'|'g'|'u'|'a';
type DocKind={label:string;kind:string;pk?:string;field?:'licenseUntil'|'passportUntil'};
type DocFile={id:string;name:string;asset:string;link:string;kind?:string;date?:string;void?:boolean;ts?:number;until?:string};
type DocDriver={id?:string;name?:string;home?:string;licenseUntil?:string;passportUntil?:string;void?:boolean};
type DocRent={id:string;driver?:string;vehicle:string;tenant?:string};
type DocPermit={id:string;kind:string;vehicle:string;driver?:string;doc:string;until?:string};
type DocContract={id:string;tenant?:string;phone?:string;property:string;rent:number;day?:number;start?:string;end?:string};
type DocProperty={id?:string;name?:string;address?:string};
type DocOp={id?:string;date:string;contract?:string;rental?:string;type?:string;method?:string;amount:number;usdRate?:number|string;note?:string};
type DocField={h:string;s?:Record<string,unknown>|Record<string,unknown>[]};
declare const D:{drivers:Record<string,DocDriver>,documents:Record<string,DocFile>,vehicles:Record<string,{id:string;plate?:string}>,ops:Record<string,DocOp>,contracts:Record<string,DocContract>,properties:Record<string,DocProperty>,rentals:Record<string,DocRent>};
declare const armed:string,doc:string,edit:{k:string}|null;
declare function list(t:'documents'):DocFile[];
declare function list(t:'rentals'):DocRent[];
declare function list(t:'drivers'):(DocDriver&{id:string})[];
declare function list(t:'contracts'):DocContract[];
declare function list(t:'properties'):(DocProperty&{id:string})[];
declare function list(t:'vehicles'):{id:string;plate?:string}[];
declare function assignedNow(r:DocRent):boolean;
declare function permitsOf(f:string,id:string):DocPermit[];
declare function dleft(d:string):number;
declare function k1c(n:number|null):string;
declare function k1dt(n:number):string;
declare function B(asset:string):string;
declare function F(l:string,n:string,t:string,x:string):string;
declare function vname(id:string):string;
declare function fdt(d:string):string;
declare function esc(s:unknown):string;
declare function pmData(f:string,id:string):{id:string}[];
declare function row(...a:string[]):string;
declare function pkL(k:string):string;
declare function plateH(p?:string):string;
declare function dueTag(d:string):string;
declare function empty(s:string):string;
declare function aptIn(o:DocOp):boolean;
declare function aptC(o:DocOp):number;
declare function num(n:number):string;
declare function rate(d:string):number;
declare function usd(n:number,r:number):string;
declare function usdT(n:number):string;
declare function card(title:string,content:string):string;
declare function carRentPart(k:string,d:{title:string;rows:[string,string|number|undefined][];sign:boolean},h:string):string;
declare function SX(l:string,n:string,opts:string[][]):DocField;
declare function FX(l:string,n:string,t:string,x:string):DocField;
// BEGIN PART doc-image-kind
const isImg=(d:DocFile)=>/\.(jpe?g|png|webp)$/i.test(d.name);
// END PART doc-image-kind
// BEGIN PART driver-doc-slots
const DTYPE:Record<DocSlot,DocKind>={p:{label:'Ишончнома',kind:'Ишончнома',pk:'proxy'},j:{label:'Жавобгарлик',kind:'Жавобгарлик',pk:'liab'},g:{label:'Гувоҳнома',kind:'Гувоҳнома',field:'licenseUntil'},u:{label:'Паспорт',kind:'Паспорт',field:'passportUntil'},a:{label:'Яшаш манзили',kind:'Яшаш манзили'}};
function drvDocKind(kind:string|undefined){
 const k=String(kind||'').toLowerCase().trim();
 if(['ишончнома','доверенность'].includes(k))return'p';
 if(['жавобгарлик','жавобгарлик (my.gov.uz)'].includes(k))return'j';
 if(['гувоҳнома','ҳайдовчилик гувоҳномаси','водительское удостоверение'].includes(k))return'g';
 if(['паспорт','паспорт / id','паспорт/id','id карта','id-card'].includes(k))return'u';
 if(['яшаш манзили','прописка','справка о регистрации','справка о месте жительства'].includes(k))return'a';
 return'';
}
function drvDocInfo(k:DocSlot,id:string){
 const t=DTYPE[k],d=D.drivers[id]||{},link='d:'+id,R=list('rentals').filter(r=>r.driver===id&&assignedNow(r)),cur=R.length===1?R[0]:null;
 const vids=cur?String(cur.vehicle):'',P=t.pk?permitsOf('driver',id).filter(p=>p.kind===t.pk&&String(p.vehicle)===vids&&vids):[];
 const pm=P.filter(p=>p.until).sort((a,b)=>String(b.until).localeCompare(String(a.until)))[0];
 const validFile=(f:DocFile)=>f&&!f.void&&drvDocKind(f.kind)===k&&/^[\w-]+$/.test(f.asset||'');
 const F=fileList(link).filter(f=>drvDocKind(f.kind)===k);
 // Фақат шу ҳайдовчи ва машина билан аниқ боғланган permit.doc. Бошқа машина/ҳайдовчининг файлини тахмин қилмаймиз.
 for(const r of P){const f=D.documents[r.doc];if(validFile(f)&&(f.link===link||f.link==='v:'+r.vehicle)&&!F.some(x=>x.id===r.doc))F.push({...f,id:r.doc})}
 const proof=pm&&F.some(f=>String(f.id)===String(pm.doc)&&(!f.until||f.until===pm.until));
 const until=t.pk?(pm?.until||''):t.field?(d[t.field]||''):'';
 const n=until?dleft(until):null,has=t.pk?!!proof:F.length>0;
 return{t,d,vid:vids,pm,P,F,until,n,has,c:has?k1c(n):'k1n'};
}
function drvDocSheet(k:DocSlot,id:string){
 const x=drvDocInfo(k,id),t=x.t,link='d:'+id,cur=x.vid,rows=x.F.map(f=>({id:String(f.id),href:B(f.asset),img:/\.(jpe?g|png|webp)$/i.test(f.name),kind:f.kind||t.label,sub:String(f.name||'Файл')+' · '+String(f.date||'')})),upload='<div class="carbtn"><label class="up">PDF / расм юклаш<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" data-up="'+esc(link)+'" data-kind="'+esc(t.kind)+'" hidden></label><button type="button" class="up" data-cam data-up="'+esc(link)+'" data-kind="'+esc(t.kind)+'">📷 Камера</button></div>';
 let form='';
 if(t.pk&&cur)form='<input type="hidden" name="driver" value="'+esc(id)+'"><input type="hidden" name="kind" value="'+esc(t.pk)+'"><input type="hidden" name="vehicle" value="'+esc(cur)+'"><p>'+esc(vname(cur))+'</p>'+F('Қачонгача','until','date','required value="'+esc(x.until)+'"')+'<button class="p">Сақлаш</button>';
 return{k:'z',t:t.label,s:x.d.name||'',docRows:rows,docStatus:x.n!=null?k1dt(x.n):k==='a'?(x.F.length?'Файл бор':'Файл йўқ'):'Муддат киритилмаган',docClass:x.c,docDate:x.until?fdt(x.until):'',docMissing:!x.has,docAddress:k==='a'?String(x.d.home||''):'',docVehicle:t.pk?(cur?vname(cur):'Жорий машина йўқ'):'',upload,form,uploadData:{link,kind:t.kind},deadlineData:t.pk&&cur?{driver:id,kind:t.pk,vehicle:cur,vehicleName:vname(cur),until:x.until}:null,edit:id,permitRows:t.pk?pmData('driver',id).filter(r=>x.P.some(p=>String(p.id)===r.id)):[],permitHtml:t.pk?x.P.map(p=>row(esc(pkL(p.kind))+' · '+(plateH(D.vehicles[p.vehicle]?.plate)||esc(vname(p.vehicle))),p.until?esc(fdt(p.until))+' гача':'муддати киритилмаган',p.until?dueTag(p.until):'',`<button type="button" data-t="permits" data-void="${esc(p.id)}">${armed===p.id?'Тасдиқлайсизми?':'Ўчириш'}</button>`)).join(''):''};
}
function drvDocSheetH(d:ReturnType<typeof drvDocSheet>){
 const rows=(d.docRows||[]).map(f=>`<div class="ds-d drv-doc-file"><span><b>${esc(f.kind)}</b><small>${esc(f.sub)}</small></span><a href="${esc(f.href)}" target="_blank" rel="noopener">Очиш</a></div>`).join('');
 return `<div class="ds-r fs-r drv-doc-status ${esc(d.docClass||'k1n')}"><b>${esc(d.docStatus)}</b>${d.docDate?`<small>${esc(d.docDate)} гача</small>`:''}${d.docVehicle?`<small>${esc(d.docVehicle)}</small>`:''}${d.docAddress?`<p>${esc(d.docAddress)}</p>`:''}${d.docMissing?'<small>Асл файл аниқ боғланмаган. Текшириш керак.</small>':''}</div>${d.permitHtml||''}<h3>Ҳужжат файллари</h3>${rows||'<p class="ds-m">Ҳали файл юкланмаган.</p>'}<div>${d.upload||''}</div>${d.form?`<h3>Муддатни янгилаш</h3><form data-k="permits">${d.form}</form>`:''}<p><button type="button" data-edit="drivers:${esc(d.edit)}">✏️ Ҳайдовчи маълумотларини таҳрирлаш</button></p>`;
}
// END PART driver-doc-slots
// BEGIN PART file-list-core
const fileList=(link:string)=>list('documents').filter(d=>!d.void&&d.link===link&&/^[\w-]+$/.test(d.asset)).sort((a,b)=>(b.ts||0)-(a.ts||0));
const thumb=(d:DocFile)=>/\.(jpe?g|png|webp)$/i.test(d.name)?`<img src="${B(d.asset)}" alt="" class="th">`:`<span class="th pdf">PDF</span>`;
// END PART file-list-core
// BEGIN PART file-row-model
const filesH=(link:string)=>fileList(link).map(d=>row(`<a href="${B(d.asset)}" target="_blank" rel="noopener">${thumb(d)}</a>`+esc(d.kind||'Файл'),esc(d.name+', '+d.date),`<a href="${B(d.asset)}" target="_blank" rel="noopener">Очиш</a>`,`<button data-t="documents" data-void="${esc(d.id)}">${armed===d.id?'Тасдиқлайсизми?':'Ўчириш'}</button>`)).join('')||empty('Ҳали файл юкланмаган.');
const filesData=(link:string)=>fileList(link).map(d=>({id:String(d.id),href:B(d.asset),img:/\.(jpe?g|png|webp)$/i.test(d.name),kind:String(d.kind||'Файл'),sub:d.name+', '+d.date,armed:armed===d.id}));
// END PART file-row-model
// BEGIN PART printable-doc
function docView(){const[k,i]=doc.split(':');let title:string,rows:[string,string|number|undefined][],sign=false;
 if(k==='r'){const o=D.ops[i];title='Тўлов чеки';rows=[['Рақам',i],['Сана',o.date],['Тўловчи',D.contracts[o.contract!]?.tenant||D.rentals[o.rental!]?.tenant],['Тури',o.type],['Усули',o.method],['Сумма',aptIn(o)?usdT(aptC(o)/100)+' ('+num(o.amount)+' сўм, курс '+(+o.usdRate!||rate(o.date)).toLocaleString('ru-RU')+')':num(o.amount)+' сўм'+((+o.usdRate!||rate(o.date))?' / $ '+usd(o.amount,+o.usdRate!||rate(o.date)):'')],['Изоҳ',o.note]]}
 else{const c=D.contracts[i],p=D.properties[c.property]||{};title='Ижара шартномаси маълумотномаси';sign=true;rows=[['Ижарачи',c.tenant],['Телефон',c.phone],['Объект',p.name],['Манзил',p.address],['Ойлик тўлов',usdT(c.rent)],['Тўлов куни',c.day],['Бошланиш',c.start],['Тугаш',c.end]]}
 rows=rows.map(([key,val])=>[key,String(val||'—')]);
 const h='<p class="np"><small>PDF учун саҳифа менюсидан Export → PDF ни танланг.</small></p>'+card(title,rows.map(([k,v])=>row(k,'',esc(v))).join('')+(sign?'<p>Ижарага берувчи: ______________</p><p>Ижарачи: ______________</p>':''));
 return carRentPart('printableDoc',{title,rows,sign},h)
}
// END PART printable-doc
// BEGIN PART files-page-model
function filesPageOpts(){return [...list('properties').map(p=>['p:'+p.id,'Объект: '+p.name]),...list('contracts').map(c=>['c:'+c.id,'Шартнома: '+c.tenant]),...list('vehicles').map(v=>['v:'+v.id,'Авто: '+vname(v.id)]),...list('drivers').filter(d=>!d.void).map(d=>['d:'+d.id,'Ҳайдовчи: '+d.name])]}
function filesPageFields(opts:string[][]){return [SX('Тегишли ёзув','link',opts),FX('Файл (PDF, JPG, PNG, 10 МБ гача)','file','file','required accept=".pdf,.jpg,.jpeg,.png"')]}
function filesPageData(){
 const opts=filesPageOpts(),names=Object.fromEntries(opts),items=opts.length?filesPageFields(opts):[],on=edit?.k==='documents';
 if(items.some(x=>!x.s))return null;
 return {form:opts.length?{k:'documents',t:on?'Таҳрирлаш':'Файл юклаш',open:on,cancel:on,fields:items.flatMap(x=>Array.isArray(x.s)?x.s:[x.s])}:null,rows:list('documents').filter(d=>!d.void).map(d=>({id:String(d.id),name:String(d.name??''),info:(names[d.link]||'—')+', '+d.date,href:/^[\w-]+$/.test(d.asset)?B(d.asset):'',armed:armed===d.id}))};
}
// END PART files-page-model
