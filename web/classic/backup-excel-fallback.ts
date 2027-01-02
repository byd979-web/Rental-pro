// Classic backup/export fallback: existing formats and checks, no runtime rewrite.
interface ObjectConstructor {hasOwn(o:object, key:PropertyKey):boolean}
interface BackupRow {id?:string;void?:unknown;amount:number;usdRate:number|string;date:string;kind:string;type:string;method?:string;contract:string;rental:string;property:string;vehicle:string;tenant?:string;name?:string;address?:string;note?:string;phone?:string;phone2?:string;phone3?:string;phone4?:string;rent?:number|string;day?:number|string;start?:string;end?:string;from?:string;daily?:number|string;total?:number|string;plate?:string;buyPrice?:string|number;buyUsd?:string|number;buyRate?:string|number;mileage?:string|number;buyDate?:string;licenseUntil?:string;[key:string]:unknown}
type BackupData=Record<string,Record<string,BackupRow>>;
type BackupTuple=[string,string,unknown];
type BackupInput=Record<string,unknown>&{docs?:unknown};
type IncomingDoc={coll:string;id:string;data:unknown};
type RestoreRow=Record<string,unknown>;
type SheetBook={SheetNames:string[];Sheets:Record<string,unknown>};
type SheetLib={utils:{book_new():SheetBook;book_append_sheet(w:SheetBook,s:unknown,n:string):void;json_to_sheet(rows:object[]):unknown;sheet_to_json(w:unknown,opt:object):RestoreRow[]};read(buf:ArrayBuffer):SheetBook;write(w:SheetBook,o:object):ArrayBuffer};
type DownloadReply={bot?:boolean}|void;
type DownloadApi={save(o:{filename:string;data:string|ArrayBuffer|Uint8Array}):Promise<DownloadReply>};
type BackupReportInput={D:BackupData;today:string;rate:typeof rate;vname:typeof vname;state:typeof state;rtotal:typeof rtotal;rdebt:typeof rdebt};
type BackupExcelModule={loadXlsx():Promise<SheetLib>;buildWorkbook(E:unknown,x:BackupReportInput):Promise<{xlsx:{writeBuffer():Promise<ArrayBuffer>}}>;};
interface Window {claude?:{use(name:'downloads'):Promise<DownloadApi|undefined>};RPExcelModule?:BackupExcelModule;ExcelJS?:unknown;RPR?:{has(s:string):boolean}}
declare const D:BackupData,today:string,classic:boolean,PROF:{owner?:boolean}|null,pending:BackupTuple[]|null,pendAll:BackupTuple[]|null,RPR:{has(s:string):boolean};
declare function repOps():BackupRow[];declare function rate(d:string):number;declare function vname(id:string):string;declare function state(c:BackupRow):unknown;declare function rtotal(c:BackupRow):number;declare function rdebt(c:BackupRow):number;declare function homeLbl(id:string):string;declare function msg(s:string,ok?:boolean):void;declare function card(t:string,s:string):string;declare function oBtn(a:string,t:string):string;declare function act(k:string,v:string,t:string):string;
// BEGIN PART fallback-backup-export
async function exportFile(kind:string){
 if(kind==='xlsx')return exportXlsx();
 const dl=await window.claude?.use('downloads');if(!dl)throw 0;
 const cell=(s:unknown)=>{s=String(s??'');if(/^[=+\-@]/.test(s as string))s="'"+s;return '"'+(s as string).replace(/"/g,'""')+'"'};
 if(kind.startsWith('csv:')){const t=kind.slice(4),rows=Object.entries(D[t]||{}).map(([id,v]):BackupRow=>({id,...v})).filter(r=>!r.void),keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  await dl.save({filename:'rental-pro-'+t+'-'+today+'.csv',data:'\ufeff'+[keys,...rows.map(r=>keys.map(k=>typeof r[k]==='object'?JSON.stringify(r[k]):r[k]))].map(r=>r.map(cell).join(';')).join('\n')});return}
 const data=kind==='json'?JSON.stringify(D):'\ufeff'+[['Сана','Кирим/чиқим','Тури','Сумма','Усули','Ижарачи','Изоҳ'],...repOps().map(o=>[o.date,o.kind==='in'?'Кирим':'Чиқим',o.type,o.amount,o.method,D.contracts[o.contract]?.tenant||D.rentals[o.rental]?.tenant,o.note])].map(r=>r.map(cell).join(';')).join('\n');
 await dl.save({filename:'rental-pro-'+today+'.'+kind,data});
}
// END PART fallback-backup-export
// BEGIN PART fallback-backup-import-excel
let excelModuleLoading:Promise<BackupExcelModule>|null=null;
function loadExcelModule(){
 if(window.RPExcelModule)return Promise.resolve(window.RPExcelModule);
 if(excelModuleLoading)return excelModuleLoading;
 excelModuleLoading=new Promise<BackupExcelModule>((resolve,reject)=>{
  const script=document.createElement('script');script.type='module';script.src='./xl.js?v406';
  script.onload=()=>{if(window.RPExcelModule)resolve(window.RPExcelModule);else{script.remove();reject(new Error('Excel модули юкланмади'))}};
  script.onerror=()=>{script.remove();reject(new Error('Excel модули юкланмади'))};
  document.head.appendChild(script)
 }).catch(e=>{excelModuleLoading=null;throw e});
 return excelModuleLoading
}
async function loadSheetJsModule(){const m=await loadExcelModule();return m.loadXlsx()}
async function loadExcelJS(){
 if(window.ExcelJS)return window.ExcelJS;
 await new Promise<Event>((ok,no)=>{const e=document.createElement('script');e.src='https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';e.onload=ok as (this:GlobalEventHandlers,ev:Event)=>void;e.onerror=()=>no(new Error('ExcelJS'));document.head.appendChild(e)});
 return window.ExcelJS;
}
async function exportXlsx(){
 const dl=await window.claude?.use('downloads');if(!dl)throw 0;
 try{
  msg('Excel тайёрланмоқда…',true);
  const[E,m]=await Promise.all([loadExcelJS(),loadExcelModule()]);
  const wb=await m.buildWorkbook(E,{D,today,rate,vname,state,rtotal,rdebt});
  const buf=await wb.xlsx.writeBuffer();
  const sv=await dl.save({filename:'rent-manzul-'+today+'.xlsx',data:new Uint8Array(buf)});msg(sv&&sv.bot?'✅ Excel Telegram ботга юборилди.':'',true);return;
 }catch(e){console.error(e);msg('Чиройли Excel тайёрланмади, оддий вариант сақланмоқда.')}
 return exportXlsxPlain();
}
async function exportXlsxPlain(){
 const X=await loadSheetJsModule(),dl=await window.claude?.use('downloads');if(!dl)throw 0;
 const wb=X.utils.book_new(),add=(n:string,rows:object[])=>X.utils.book_append_sheet(wb,X.utils.json_to_sheet(rows.length?rows:[{'—':'маълумот йўқ'}]),n.slice(0,31));
 const live=(t:string)=>Object.entries(D[t]||{}).filter(([,v])=>!v.void).map(([id,v])=>({id,...v})),usdOf=(o:BackupRow)=>(+o.usdRate||rate(o.date))?Math.round(o.amount/(+o.usdRate||rate(o.date))*100)/100:'';
 const who=(o:BackupRow)=>D.contracts[o.contract]?.tenant||D.rentals[o.rental]?.tenant||'';
 const O=live('ops').sort((a,b)=>String(b.date).localeCompare(a.date));
 add('Кирим-чиқим',O.map(o=>({Сана:o.date,Тури:o.kind==='in'?'Кирим':'Чиқим',Тоифа:o.type,'Сумма (сўм)':o.amount,'Сумма ($)':usdOf(o),Курс:o.usdRate||'',Усули:o.method,Ижарачи:who(o),Объект:(D.properties[o.property]&&o.type==='Коммунал'?homeLbl(o.property):D.properties[o.property]?.name)||D.properties[D.contracts[o.contract]?.property]?.name||'',Авто:o.vehicle?vname(o.vehicle):'',Изоҳ:o.note||''})));
 add('Ижара тўловлари',O.filter(o=>o.kind==='in'&&(o.contract||o.rental)).map(o=>({Сана:o.date,Ижарачи:who(o),Тури:o.contract?'Квартира':'Авто','Сумма (сўм)':o.amount,'Сумма ($)':usdOf(o),Усули:o.method,Изоҳ:o.note||''})));
 add('Квартира ижараси',live('contracts').map(c=>({Ижарачи:c.tenant,Телефон:[c.phone,c.phone2,c.phone3,c.phone4].filter(Boolean).join(', '),Объект:D.properties[c.property]?.name||'','Ойлик ($)':c.rent,'Тўлов куни':c.day,Бошланиш:c.start,Тугаш:c.end||''})));
 add('Квартиралар',live('properties').map(p=>({Номи:p.name,Манзил:p.address||'',Тури:p.type||''})));
 add('Авто ижараси',live('rentals').map(r=>({Ҳайдовчи:r.tenant,Авто:vname(r.vehicle),Бошланиш:r.from,Тугаш:r.end||'','Кунлик':r.daily||'',Жами:r.total||'',Телефон:r.phone||''})));
 add('Автолар',live('vehicles').map(v=>({Номи:v.name,Рақами:v.plate,'Сотиб олинган (сўм)':v.buyPrice||'','Сотиб олинган ($)':v.buyUsd||'','Курс':v.buyRate||'',Пробег:v.mileage||'',Сана:v.buyDate||''})));
 add('Ҳайдовчилар',live('drivers').map(d=>({Исм:d.name,Телефон:d.phone||'',Гувоҳнома:d.licenseUntil||''})));
 for(const t of Object.keys(D)){const rows=Object.entries(D[t]||{}).map(([id,v])=>{const r:RestoreRow={id};for(const k in v)r[k]=v[k]!==null&&typeof v[k]==='object'?JSON.stringify(v[k]):v[k];return r});if(rows.length)add('data_'+t,rows)}
 const buf=X.write(wb,{bookType:'xlsx',type:'array'});
 await dl.save({filename:'rental-pro-'+today+'.xlsx',data:buf});
}
async function readXlsx(file:File,over:boolean){
 const X=await loadSheetJsModule(),wb=X.read(await file.arrayBuffer()),a:BackupTuple[]=[];
 for(const n of wb.SheetNames){if(!n.startsWith('data_'))continue;const t=n.slice(5);if(!Object.hasOwn(D,t))continue;
  for(const r of X.utils.sheet_to_json(wb.Sheets[n],{defval:undefined})){const id=String(r.id??'');if(!/^[\w-]{1,200}$/.test(id))continue;const v:RestoreRow={};
   for(const k in r){if(Object.hasOwn(Object.prototype,k)||k==='id'||r[k]===undefined||r[k]==='')continue;let x=r[k];if(typeof x==='string'&&/^[\[{]/.test(x)){try{x=JSON.parse(x)}catch{}}v[k]=x}
   if(over?JSON.stringify(D[t][id])!==JSON.stringify(v):!D[t][id])a.push([t,id,v])}}
 return a;
}
// END PART fallback-backup-import-excel
// BEGIN PART fallback-backup-page
function backupPage(){return window.RPR&&RPR.has('backup')?'<div data-rpr="backup" style="display:contents"></div>':backupPageH()}
function backupPageH(){
 const cnt=Object.entries(D).map(([t,o]):[string,number]=>[t,Object.keys(o).length]).filter(x=>x[1]),tot=cnt.reduce((s,x)=>s+x[1],0);
 const names:Record<string,string>={ops:'Кирим-чиқим',contracts:'Шартномалар',properties:'Квартиралар',vehicles:'Автолар',drivers:'Ҳайдовчилар',rentals:'Авто ижара',tasks:'Эслатмалар',documents:'Ҳужжатлар'};
 return `<h1>Захира ва экспорт</h1>${!classic&&PROF?.owner?card('Сервер захираси',oBtn('data-nc-backup="1"','Охирги ҳолатни текшириш')+'<p id="nc-backup" style="white-space:pre-line" role="status">Ҳали текширилмаган</p>'):''}<div class="two">${card('💾 Захира олиш',`<p><small>Ҳозирги барча маълумот (${tot} та ёзув) битта Excel ёки JSON файлга сақланади. Файлни телефонда ёки Telegram'да сақлаб қўйинг.</small></p><p><button type="button" class="p" data-x="xlsx">📊 Excel (.xlsx) — ҳаммаси бир файлда</button></p><p><button type="button" data-x="json">💾 Захира (JSON)</button></p><p><small>Автоматик захира ҳам бор: ҳар куни тунда сервердаги нусхага ва ботда /zaxira буйруғи билан олинади. Суратлар ҳам шунга қўшилади.</small></p>`)}${card('📤 Экспорт (CSV)',`<p><small>Алоҳида жадвални Excel'да очиш учун:</small></p><p>${['ops','contracts','properties','vehicles','drivers','rentals'].filter(t=>D[t]).map(t=>`<button type="button" data-x="csv:${t}">${names[t]||t}</button>`).join(' ')}</p>`)}${card('📥 Импорт / тиклаш',`<p><small>Excel (.xlsx, шу иловадан олинган) ёки JSON захира файлини танланг. Сервер захираси ҳам қабул қилинади.</small></p><label class="up">📂 Файл танлаш<input type="file" accept=".json,.xlsx" data-f="bkfile" hidden></label>${pending&&pendAll?`<p>Файлда: <b>${pending.length}</b> та янги ёзув, <b>${pendAll.length-pending.length}</b> та ўзгарган.</p><p>${act('restore','1','➕ Фақат йўқларини қўшиш')}</p><p><button type="button" data-restore2="1">♻ Ҳаммасини файлдагидай алмаштириш (${pendAll.length})</button></p><small>Алмаштиришдан олдин ҳозирги ҳолатнинг захирасини олиб қўйинг. Ўчирилганлар қайта тикланмайди, бошқа ёзувлар сақланади.</small>`:''}`)}</div>`;
}
// END PART fallback-backup-page
