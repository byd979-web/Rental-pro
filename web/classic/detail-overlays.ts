// Typed fine and document overlays; only existing runtime behavior.
type DetailFine={id:string;void?:boolean;paid?:boolean;vehicle:string;driver?:string;date:string;needsCheck?:boolean;[k:string]:unknown};
type DetailDriver={id:string;name?:string;[k:string]:unknown};
type DetailVehicle={plate?:string};
type DetailRent={driver:string;vehicle:string;[k:string]:unknown};
type DetailDoc={id:string;link:string;asset:string;date:string;name:string;void?:boolean};
type DetailFineClock={endAt:number;pay:number;pct:number;base:number};
type DetailFinePill={go:string;t:string;end:number;left:string;open:boolean};
type DetailForm=HTMLFormElement & {elements:HTMLFormControlsCollection & {file:HTMLInputElement;link:HTMLInputElement}};
type DetailRenderer={has:(s:string)=>boolean;mount:(s:string,h:HTMLElement,d:unknown)=>boolean;unmount:(h:HTMLElement)=>void;fineLaw?:(x:DetailFine)=>{ref:string}|null};
interface Window {RPR?:DetailRenderer;claude?:{use:(name:string)=>Promise<{upload:(file:File)=>Promise<{id:string}>}|null>}}
declare const RPR:DetailRenderer,D:{drivers:Record<string,DetailDriver>;vehicles:Record<string,DetailVehicle>;fines:Record<string,DetailFine>};
declare let FPAY:{id:string}|null,FEDIT:unknown,edit:unknown,fix:string,armed:string,CHN:Record<string,unknown>;
declare const doc:string,vsel:string,dsel:string,calS:unknown,CVP:{key:string},DRSK:Record<string,(id:string)=>boolean>,DRB:Record<string,unknown>,OPEN:Record<string,boolean>,today:string;
declare function list(k:'fines'):DetailFine[];
declare function list(k:'rentals'):DetailRent[];
declare function list(k:'documents'):DetailDoc[];
declare function norm(x:string|undefined):string;
declare function fineWho(x:DetailFine):string;
declare function fineNow(x:DetailFine):DetailFineClock;
declare function drvBal(x:DetailDriver):{Fi:DetailFine[]};
declare function fineOwe(x:DetailFine):number;
declare function num(x:number|string):string;
declare function fineCdS(x:number):string;
declare function esc(x:unknown):string;
declare function ropen(x:DetailRent):boolean;
declare function fdt(x:string):string;
declare function vname(id:string):string;
declare function fineBtns(x:DetailFine,n:number):string;
declare function cvCompactOn():boolean;
declare function cvFineKind(x:DetailFine):string;
declare function finePayHtml(x:DetailFine):string;
declare function finePayData(x:DetailFine):unknown;
declare function fineIncidentData(x:DetailFine):unknown;
declare function fineIncidentHtml(x:DetailFine):string;
declare function $(s:string):HTMLElement;
declare function drsBack(h:HTMLElement):void;
declare function drsData(k:string,id:string):unknown;
declare function drsH(d:unknown):string;
declare function drsFill(h:HTMLElement,k:string):void;
declare function e3dDom(h:HTMLElement):void;
declare function rpReduce():boolean;
declare function render():void;
declare function filesH(link:string):string;
declare function carRentPart(k:string,d:unknown,f:string):string;
declare function carDetailSummary(t:string,s:string):string;
declare function card(t:string,s:string):string;
declare function fileList(link:string):DetailDoc[];
declare function filesPageData():unknown;
declare function filesPageOpts():[string,string][];
declare function filesPageFields(opt:[string,string][]):{h:string}[];
declare function form(k:string,t:string,s:string):string;
declare function empty(t:string):string;
declare function row(...x:string[]):string;
declare function B(s:string):string;
declare function save(k:string,id:string,data:unknown):Promise<unknown>;
// BEGIN PART fine-sheet-view
let FSH='',FSQ='',FSY=0;
function fsList(k:string,id:string){const nm=k==='d'?norm(D.drivers[id]?.name):'',t=Date.now(),z=(o:{f:DetailFineClock})=>o.f.endAt>t?o.f.endAt:9e15;return list('fines').filter(x=>!x.void&&!x.paid&&(k==='v'?x.vehicle===id:x.driver===id||(nm&&norm(fineWho(x))===nm))).map(x=>({x,f:fineNow(x)})).sort((a,b)=>z(a)-z(b))}
// Биз тўлаб берган, ҳайдовчи ҳали қайтармаган жарималар (29-иш: «Жарима қарзи» блоки ўрнига шу ойнада)
const fsOwes=(id:string)=>drvBal({...D.drivers[id],id}).Fi.filter(x=>fineOwe(x)>0).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
const fsHas=(k:string,id:string)=>DRSK[k]?DRSK[k](id):!!(fsList(k,id).length||k==='d'&&D.drivers[id]&&fsOwes(id).length);
// Карточкадаги белги: нечта жарима ва энг яқин муддатгача қолган вақт; ҳаммаси тўланган, лекин бизга қарзи бўлса, шу қарз
function fsPill(k:string,id:string){const L=fsList(k,id);if(!L.length){const O=k==='d'?fsOwes(id):[];return O.length?{go:k+'|'+id,t:'🚓 Жарима қарзи',end:0,left:num(O.reduce((a,x)=>a+fineOwe(x),0))+' сўм',open:FSH===k+'|'+id}:null}const e=L[0].f.endAt,on=e>Date.now();return{go:k+'|'+id,t:'🚓 '+L.length+' та жарима',end:on?e:0,left:on?fineCdS(e):'',open:FSH===k+'|'+id}}
const fsPillH=(p:DetailFinePill,cl:string)=>`<button type="button" class="${cl}" data-fsh="${esc(p.go)}" aria-expanded="${p.open}"><b>${p.t}</b><em>${p.end?`⏱ <span data-fs="1" data-fend="${p.end}">${esc(p.left)}</span>`:esc(p.left||'чегирма ўтган')}</em></button>`;
function fsData(){const[k,id]=FSH.split('|'),L=fsList(k,id),now=Date.now(),cur=k==='d'?list('rentals').find(r=>r.driver===id&&ropen(r)):null,O=k==='d'?fsOwes(id):[],os=O.length?'Сизга қарзи '+num(O.reduce((a,x)=>a+fineOwe(x),0))+' сўм':'';
 return{t:L.length?'🚓 '+L.length+' та жарима':'🚓 Жарима қарзи',sum:[L.length?(L.length>1?'Жами ':'')+num(L.reduce((a,o)=>a+o.f.pay,0))+' сўм':'',os].filter(Boolean).join(' · '),
  owes:O.map(x=>({k:String(x.id),b:num(fineOwe(x))+' сўм',s:fdt(x.date)+' · '+vname(x.vehicle)+' · сиз тўлагансиз',h:fineBtns(x,1)})),rows:L.map(({x,f})=>{const on=f.endAt>now;return{k:String(x.id),...(k==='v'&&cvCompactOn()?{kind:cvFineKind(x),lawRef:window.RPR?.fineLaw?.(x)?.ref,urgent:on&&f.endAt-now<=5*864e5}:{}),on:FSQ===x.id,chk:!!x.needsCheck,own:'Муҳаммадали тўласа, ҳайдовчига '+num(f.pay)+' сўм қарз ёзилади.',form:FPAY&&FPAY.id===x.id?finePayHtml(x):'',payment:FPAY&&FPAY.id===x.id?finePayData(x):null,incident:fineIncidentData(x),pay:num(f.pay)+' сўм',pct:f.pct+'%',end:on?f.endAt:0,left:on?fineCdS(f.endAt):'',w:on?Math.max(3,Math.min(100,Math.round((f.endAt-now)/(15*864e5)*100))):0,
  s:[fdt(x.date),k==='v'?(x.needsCheck?'ҳайдовчи тасдиқланмаган':fineWho(x)||'ҳайдовчи топилмади'):x.vehicle!==(cur&&cur.vehicle)&&D.vehicles[x.vehicle]?.plate||'',on?'кейин '+num(f.pct===50?Math.round(f.base*.7):f.base)+' сўм':''].filter(Boolean).join(' · ')}})}}
function fsH(){const d=fsData();return `<button type="button" class="cxs-bg" data-fsx="1" aria-label="Ёпиш"></button><div class="cxs-p" role="dialog" aria-label="Жарималар"><div class="cxs-t"><b>${d.t}<small>${d.sum}</small></b><button type="button" data-fsx="1" aria-label="Ёпиш">✕</button></div><div class="cxs-b">${d.rows.map(r=>`<div class="fs-r"><button type="button" class="fs-b" data-fsq="${esc(r.k)}" aria-expanded="${r.on||!!r.form}"><span class="fs-1"><strong>${r.pay}</strong><span class="fs-pc">${r.pct}</span><em>${r.end?`⏱ <span data-fs="1" data-fend="${r.end}">${esc(r.left)}</span>`:'чегирма ўтган'}</em></span>${r.end?`<span class="fs-w"><i style="width:${r.w}%"></i></span>`:''}<small>${esc(r.s)}<u>${r.on||r.form?'ёпиш':'тўланди ›'}</u></small></button>${r.on?fineIncidentHtml({...D.fines[r.k],id:r.k}):''}${r.form?`<div class="fs-pay">${r.form}</div>`:r.on?`<div class="fs-pay"><b>Ким тўлади?</b>${r.chk?'<button type="button" data-p="fines">Аввал ҳайдовчини тасдиқланг ›</button>':`<button type="button" class="p" data-fone="owner|${esc(r.k)}">💳 Муҳаммадали тўлади</button><button type="button" data-fone="driver|${esc(r.k)}">👤 Ҳайдовчи ўзи тўлади</button><button type="button" class="fn-s" data-fpay="sel|${esc(r.k)}">✏️ Бошқа сумма ёки сана</button><small>${esc(r.own)}</small>`}</div>`:''}</div>`).join('')}${d.owes.length?`<h3>Сиз тўлаган, ҳали қайтармаган</h3>${d.owes.map(o=>`<div class="fs-r fs-o"><div class="ds-1"><b>Қарзи</b><strong class="r">${o.b}</strong></div><small>${esc(o.s)}</small><div class="fs-pay">${o.h}</div></div>`).join('')}`:''}<button type="button" class="fs-go" data-p="fines">Жарималар бўлими ›</button></div></div>`}
// Ойнани чизади. render() дан кейин ҳам чақирилади: карточка алмашган ёки жарима қолмаган бўлса ойна ёпилади
function fsDraw(anim?:string){const app=$('#app');let h=app.querySelector<HTMLElement>(':scope>.fsh');const[k,id]=FSH.split('|');if(FSH&&(!(k==='v'?vsel===id:dsel===id&&!vsel)||doc||!fsHas(k,id)))FSH=FSQ='';
 document.querySelectorAll<HTMLElement>('#app [data-fsh]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.fsh===FSH)));
 if(h)drsBack(h);if(!FSH){if(h){try{if(h.dataset.rpr)RPR.unmount(h)}catch{}h.remove()}if(!calS&&!CVP.key)document.documentElement.classList.remove('cs-on');return}
 const y=h?h.querySelector('.cxs-b')?.scrollTop||0:anim==='in'?0:FSY,N=DRSK[k]?'drvsheet':'finesheet';if(h){try{if(h.dataset.rpr)RPR.unmount(h)}catch{}h.remove()}
 h=document.createElement('div');h.className='fsh';app.append(h);let ok=false;if(window.RPR&&RPR.has(N))try{h.dataset.rpr=N;ok=RPR.mount(N,h,{d:DRSK[k]?drsData(k,id):fsData()})}catch(e){console.error(e)}if(!ok){delete h.dataset.rpr;h.innerHTML=DRSK[k]?drsH(drsData(k,id)):fsH()}
 if(DRB[k])drsFill(h,k);
 try{e3dDom(h)}catch(e){console.error(e)}document.documentElement.classList.add('cs-on');const b=h.querySelector<HTMLElement>('.cxs-b')!;b.scrollTop=y;if(anim==='in'&&!rpReduce()){h.classList.add('in');setTimeout(()=>h!.classList.remove('in'),300)}else if(anim==='q')h.querySelector('.fs-pay')?.scrollIntoView({block:'nearest'})}
function fsClose(){const h=document.querySelector('#app>.fsh');if(FSH[0]==='e'){edit=null;fix=''}FSH=FSQ='';FPAY=null;FEDIT=null;if(!h||rpReduce())return fsDraw();h.classList.add('out');if(!CVP.key)document.documentElement.classList.remove('cs-on');setTimeout(()=>{if(!FSH)fsDraw()},200)}
// END PART fine-sheet-view
// BEGIN PART fine-sheet-open
function fsGo(v:string){FSH=v;FSQ='';FPAY=null;armed='';const y=scrollY;render();scrollTo(0,y);const h=document.querySelector('#app>.fsh');if(h&&!rpReduce()){h.classList.add('in');setTimeout(()=>h!.classList.remove('in'),300)}return !!h}
// END PART fine-sheet-open
// BEGIN PART document-card-view
const filesBox=(link:string)=>window.RPR&&RPR.has('files')?`<div data-rpr="files" data-link="${esc(link)}" style="display:contents"></div>`:filesH(link);
function docsCard(link:string,kinds:[string,string][]=[['Паспорт','Паспорт юклаш'],['Шартнома','Шартнома юклаш'],['Бошқа','Бошқа файл']],fold?:boolean,pre='',legacy=false){
 const upload=`<div class="carbtn">${kinds.map(([k,t])=>`<label class="up">${t}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" data-up="${esc(link)}" data-kind="${k}" hidden></label><button type="button" class="up" data-cam data-up="${esc(link)}" data-kind="${k}">📷 Камера</button>`).join('')}</div>`,body=pre+((link.startsWith('v:')||link.startsWith('a:'))&&!legacy?carRentPart('carDetailUpload',{link,kinds},upload):upload)+(legacy?filesH(link):filesBox(link));
 if(fold){const n=fileList(link).length;return `<details class="c buyd" data-keep="docs-${esc(link)}" ${OPEN['docs-'+link]?'open':''}>${link.startsWith('v:')&&!legacy?carDetailSummary('📄 Ҳужжатлар',(n?n+' та файл юкланган':'Ҳали файл юкланмаган')+' · юклаш ва кўриш учун босинг'):`<summary><b>📄 Ҳужжатлар</b><br><small>${n?n+' та файл юкланган':'Ҳали файл юкланмаган'} · юклаш ва кўриш учун босинг</small></summary>`}${body}</details>`}
 return link.startsWith('a:')&&!legacy?'<section class="c">'+carRentPart('carActDocsTitle',{},'<h2>Ҳужжатлар</h2>')+body+'</section>':card('Ҳужжатлар',body);
}
// END PART document-card-view
// BEGIN PART document-upload-view
function files(){if(window.RPR&&RPR.has('filesPage')){const d=filesPageData();if(d){CHN.filesPage={d};return '<div data-rpr="filesPage" style="display:contents"></div>'}}return filesPageH()}
function filesPageH(){
 const opts=filesPageOpts(),names=Object.fromEntries(opts);
 return `<h1>Ҳужжатлар</h1><div class="two">${opts.length?form('documents','Файл юклаш',filesPageFields(opts).map(x=>x.h).join('')):card('Файл юклаш',empty('Аввал объект қўшинг.'))}${card('Файллар',list('documents').filter(d=>!d.void).map(d=>row(esc(d.name),esc((names[d.link]||'—')+', '+d.date),/^[\w-]+$/.test(d.asset)?`<a href="${B(d.asset)}" target="_blank">Очиш</a>`:'',`<button data-t="documents" data-void="${esc(d.id)}">${armed===d.id?'Тасдиқлайсизми?':'Яшириш'}</button>`)).join('')||empty('Ҳали файл йўқ.'))}</div>`;
}
async function upload(f:DetailForm,say:(text:string)=>void){
 const file=f.elements.file.files![0],link=f.elements.link.value;
 if(!file||file.size>10485760)return say('Файл 10 МБ дан катта бўлмасин.');
 const h=[...new Uint8Array(await file.slice(0,4).arrayBuffer())].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(!/^(25504446|89504e47|ffd8ff)/.test(h))return say('Фақат PDF, JPG ёки PNG файл юкланг.');
 const btn=f.querySelector<HTMLButtonElement>('.p')!;btn.disabled=true;
 try{const assets=await window.claude?.use('assets');if(!assets)throw 0;
  const a=await assets.upload(file);
  await save('documents',a.id,{link,name:file.name,asset:a.id,date:today});say('');render();
 }catch(e){console.error(e);btn.disabled=false;say('Файл юкланмади.')}
}
// END PART document-upload-view
