type AuditRecord={id?:string;at:string;coll:string;doc:string;act:string;by_name?:string;src?:string;title?:string;veh?:string;drv?:string;changes?:Record<string,[unknown?,unknown?]>};
type AuditState={c:Record<string,{rows:AuditRecord[];at:number;err:string}>;busy:string;f:string;w:string;veh:string;drv:string;n:number};
type AuditEntity={name?:string;plate?:string;kind?:string};
declare const D:Record<string,Record<string,AuditEntity>> & {vehicles:Record<string,AuditEntity>;drivers:Record<string,AuditEntity>};
declare const today:string;
declare function audLoad():Promise<void>;
declare function num(n:number):string;
declare function fdt(d:string):string;
declare function esc(x:unknown):string;
declare function calAdd(d:string,n:number):string;
declare function empty(s:string):string;
// BEGIN PART audit-state
const AUD:AuditState={c:{},busy:'',f:'all',w:'',veh:'',drv:'',n:60};
const AUD_C:Record<string,string>={ops:'💵',rentals:'🔑',vehicles:'🚗',drivers:'👤',documents:'📁',fines:'🚨',permits:'📜',properties:'🏠',settings:'💰',pending:'🧾',payouts:'🤝',acts:'📋',contracts:'📄',history:'🛠',gnotes:'💬',tasks:'⏰',investors:'🤝'};
const AUD_N:Record<string,string>={ops:'Тўлов',rentals:'Ижара',vehicles:'Машина',drivers:'Ҳайдовчи',documents:'Ҳужжат',fines:'Жарима',permits:'Ишончнома/жавобгарлик',properties:'Квартира',settings:'Касса',pending:'Чек',payouts:'Инвесторга пул',acts:'Акт',contracts:'Шартнома',history:'Таъмир ёзуви',gnotes:'Гуруҳ изоҳи',tasks:'Эслатма',investors:'Инвестор'};
const AUD_F:Record<string,string>={pinfl:'ЖШШИР',ownerPinfl:'Эгасининг ЖШШИР',passport:'Паспорт',license:'Гувоҳнома',techpass:'Техпаспорт',birth:'Туғилган сана',address:'Манзил',ownerAddress:'Эгасининг манзили',home:'Манзил',issuedBy:'Ким берган',amount:'Сумма',date:'Сана',method:'Усули',note:'Изоҳ',type:'Тури',kind:'Тури',color:'Ранги',status:'Ҳолати',driver:'Ҳайдовчи',vehicle:'Машина',daily:'Кунлик нарх',from:'Бошланиши',end:'Тугаши',until:'Муддати',phone:'Телефон',name:'Номи',plate:'Рақами',insuranceUntil:'Суғурта',inspectionUntil:'Техкўрик',tintUntil:'Тонировка',liabilityUntil:'Жавобгарлик',proxyUntil:'Ишончнома',licenseUntil:'Гувоҳнома муддати',passportUntil:'Паспорт муддати',paid:'Тўланган',paidAmount:'Тўланган сумма',mileage:'Пробег',tenant:'Ижарачи',rent:'Ижара ҳақи',owner:'Эгаси',vin:'VIN',year:'Йили',contractUntil:'Шартнома',deposit:'Залог',zalog:'Залог',capex:'Таннархга',payer:'Ким тўлади',sum:'Сумма',text:'Матн',title:'Номи',model:'Модели',modelFull:'Модели',cat:'Тоифаси',reason:'Сабаби',pauses:'Пассив кунлар',photos:'Расмлар'};
const AUD_H=new Set(['pinfl','ownerPinfl','passport','license','techpass','card','birth','ownerAddress','address','home','issuedBy','phone2','phone3']);
const AUD_V:Record<string,string>={add:'қўшди',edit:'ўзгартирди',del:'ўчирди',back:'қайтарди'};
const AUD_G:Record<string,string[]>={pay:['ops','payouts','settings','pending'],car:['vehicles','rentals','permits','fines','history'],drv:['drivers'],doc:['documents','acts','contracts']};
const audKey=()=>AUD.veh?'v:'+AUD.veh:AUD.drv?'d:'+AUD.drv:'all';
// END PART audit-state
// BEGIN PART audit-model
function audVal(k:string,v:unknown){if(v==null||v==='')return '—';if(AUD_H.has(k))return 'ўзгарди';if(typeof v==='boolean')return v?'ҳа':'йўқ';
 if(k==='driver'&&D.drivers&&D.drivers[v as string])return D.drivers[v as string].name||'—';if(k==='vehicle'&&D.vehicles&&D.vehicles[v as string])return D.vehicles[v as string].plate||D.vehicles[v as string].name||'—';
 if(typeof v==='number')return num(v);const s=String(v);if(/^\d{4}-\d\d-\d\d$/.test(s))return fdt(s);if(/^\[\d+ та\]$/.test(s))return s.slice(1,-1);return s.length>70?s.slice(0,70)+'…':s}
const AUD_SKIP=new Set(['ts','botTs','created','src','asset','link','lastBy','lastAt','updatedAt','voidBy','voidAt','voidReason','usdRate','fid','uq','sentChat','signChat','chat','okAt','kindOld','notified','paidSeen']);
function audLines(r:AuditRecord){const ch=r.changes||{},auto='odoDate' in ch||'odoKm' in ch,K=Object.keys(ch).filter(k=>!AUD_SKIP.has(k)&&!k.startsWith('_')&&!k.startsWith('gps')&&k!=='kmLog'&&k!=='id'&&k!=='odoKm'&&k!=='odoDate'&&!(auto&&k==='mileage'));
 const pri=['amount','date','driver','vehicle','type','kind','status','note'];K.sort((a,b)=>((pri.indexOf(a)+1)||99)-((pri.indexOf(b)+1)||99));
 return K.map(k=>{const[o,n]=ch[k]||[];const f=esc(AUD_F[k]||k);
  if(r.act==='add')return `<i>${f}: <b>${esc(audVal(k,n))}</b></i>`;
  if(r.src==='old'&&n==null)return `<i>${f}: аввал <b>${esc(audVal(k,o))}</b> эди</i>`;
  return `<i>${f}: ${esc(audVal(k,o))} → <b>${esc(audVal(k,n))}</b></i>`})}
function audRow(r:AuditRecord){const t=new Date(Date.parse(r.at)+5*3600e3).toISOString(),hm=t.slice(11,16);
 const o=(D[r.coll]||{})[r.doc]||{},v=r.veh&&D.vehicles&&D.vehicles[r.veh],d=r.drv&&D.drivers&&D.drivers[r.drv];
 let nm=AUD_N[r.coll]||r.coll;if(r.coll==='ops')nm=(o.kind==='out'||/харажат|жарима|таъмир/i.test(String(r.title||'')))?'Харажат':'Тўлов';
 const tgt=[r.coll==='vehicles'||!v?'':(v.plate||v.name||''),r.coll==='drivers'||!d?'':(d.name||''),r.coll==='vehicles'?(v?v.plate||v.name:r.title):r.coll==='drivers'?(d?d.name:r.title):''].filter(Boolean).join(' · ');
 const by=String(r.by_name||'—'),via=r.src==='mcp'?' · AI орқали':r.src==='old'?' · эски ёзув':r.src==='bot'&&!/Бот/.test(by)?' · бот орқали':'';
 const L=audLines(r),more=L.length>3?`<details class="au-more"><summary>яна ${L.length-3} та ўзгариш</summary><span>${L.slice(3).join('')}</span></details>`:'';
 const go=r.act==='del'&&(r.coll==='vehicles'||r.coll==='drivers')?'':r.coll==='drivers'||(!v&&d)?`data-dopen="${esc(r.drv||r.doc)}"`:v?`data-vopen="${esc(r.veh)}"`:'';
 const tg2=tgt?(go?` · <button type="button" class="au-go" ${go}>${esc(tgt)} ›</button>`:' · '+esc(tgt)):'';
 return `<div class="au-row au-${esc(r.act)}"><div class="au-top"><b>${hm}</b><span class="au-who">${esc(by)}<small>${esc(via)}</small></span></div><div class="au-what">${AUD_C[r.coll]||'•'} <b>${esc(nm)}</b>${tg2} <em>${AUD_V[r.act]||esc(r.act)}</em></div>${L.length?`<span class="au-ch">${L.slice(0,3).join('')}</span>`:''}${more}</div>`}
// 8-босқич 8-қадам (30.12): «🕓 Ким ўзгартирди» React'да (web/src/screens/audit.tsx). Рўйхат ва саралаш шу ерда, эски auditPage() захирада.
function auditData(){audLoad();const k=audKey(),c=AUD.c[k];
 const v=AUD.veh&&D.vehicles&&D.vehicles[AUD.veh],d=AUD.drv&&D.drivers&&D.drivers[AUD.drv];
 const D0={forTxt:v||d?(v?'🚗 '+String(v.plate||'')+' '+String(v.name||''):'👤 '+String((d as AuditEntity).name||''))+' бўйича ':'',state:'ok',err:'',f:AUD.f,w:AUD.w,who:[],empty:'',days:[],more:0};
 if(!c)return{...D0,state:'loading'};if(c.err)return{...D0,state:'err',err:String(c.err)};
 const all=c.rows,day=(r:AuditRecord)=>new Date(Date.parse(r.at)+5*3600e3).toISOString().slice(0,10);
 const G=AUD.f==='today'?all.filter(r=>day(r)===today):AUD_G[AUD.f]?all.filter(r=>AUD_G[AUD.f].includes(r.coll)):all;
 const who=[...new Set(all.map(r=>String(r.by_name||'—')))].slice(0,8),R0=AUD.w?G.filter(r=>String(r.by_name||'—')===AUD.w):G,R=R0.filter(r=>r.act!=='edit'||audLines(r).length);
 if(!R.length)return{...D0,who,state:'empty',empty:all.length?'Бу танлов бўйича ўзгариш йўқ.':'Ҳали ўзгариш ёзилмаган. Бирор нарса қўшилса ёки ўзгартирилса, шу ерда кўринади.'};
 const yd=calAdd(today,-1),days:{h:string;rows:ReturnType<typeof audRowData>[]}[]=[];let last='';
 for(const r of R.slice(0,AUD.n)){const dd=day(r);if(dd!==last){last=dd;days.push({h:dd===today?'Бугун':dd===yd?'Кеча':String(fdt(dd)),rows:[]})}days[days.length-1].rows.push(audRowData(r))}
 return{...D0,who,days,more:R.length>AUD.n?R.length-AUD.n:0}}
function audRowData(r:AuditRecord){const t=new Date(Date.parse(r.at)+5*3600e3).toISOString(),hm=t.slice(11,16);
 const o=(D[r.coll]||{})[r.doc]||{},v=r.veh&&D.vehicles&&D.vehicles[r.veh],d=r.drv&&D.drivers&&D.drivers[r.drv];
 let nm=AUD_N[r.coll]||r.coll;if(r.coll==='ops')nm=(o.kind==='out'||/харажат|жарима|таъмир/i.test(String(r.title||'')))?'Харажат':'Тўлов';
 const tgt=[r.coll==='vehicles'||!v?'':(v.plate||v.name||''),r.coll==='drivers'||!d?'':(d.name||''),r.coll==='vehicles'?(v?v.plate||v.name:r.title):r.coll==='drivers'?(d?d.name:r.title):''].filter(Boolean).join(' · ');
 const by=String(r.by_name||'—'),via=r.src==='mcp'?' · AI орқали':r.src==='old'?' · эски ёзув':r.src==='bot'&&!/Бот/.test(by)?' · бот орқали':'';
 const go=r.act==='del'&&(r.coll==='vehicles'||r.coll==='drivers')?null:r.coll==='drivers'||(!v&&d)?{k:'d',v:String(r.drv||r.doc)}:v?{k:'v',v:String(r.veh)}:null;
 return{act:String(r.act),hm,by,via,icon:AUD_C[r.coll]||'•',nm:String(nm),tgt:String(tgt),go,verb:AUD_V[r.act]||String(r.act),lines:audLineData(r)}}
function audLineData(r:AuditRecord){const ch=r.changes||{},auto='odoDate' in ch||'odoKm' in ch,K=Object.keys(ch).filter(k=>!AUD_SKIP.has(k)&&!k.startsWith('_')&&!k.startsWith('gps')&&k!=='kmLog'&&k!=='id'&&k!=='odoKm'&&k!=='odoDate'&&!(auto&&k==='mileage'));
 const pri=['amount','date','driver','vehicle','type','kind','status','note'];K.sort((a,b)=>((pri.indexOf(a)+1)||99)-((pri.indexOf(b)+1)||99));
 return K.map(k=>{const[o,n]=ch[k]||[];const f=String(AUD_F[k]||k);
  return{t:r.act==='add'?'add':r.src==='old'&&n==null?'old':'edit',f,o:String(audVal(k,o)),n:String(audVal(k,n))}})}
// END PART audit-model
// BEGIN PART audit-fallback
function auditPage(){audLoad();const k=audKey(),c=AUD.c[k];
 const v=AUD.veh&&D.vehicles&&D.vehicles[AUD.veh],d=AUD.drv&&D.drivers&&D.drivers[AUD.drv];
 const head=`<h1>🕓 Ким ўзгартирди</h1>`+(v||d?`<p class="au-for">${v?'🚗 '+esc(v.plate||'')+' '+esc(v.name||''):'👤 '+esc((d as AuditEntity).name||'')} бўйича <button type="button" data-audgo="">✕ Ҳаммаси</button></p>`:`<p class="muted">Ким, қачон ва нимани қўшди, ўзгартирди ёки ўчирди. Машина ёки исмни босинг, карточкаси очилади.</p>`);
 if(!c)return head+'<p class="muted">⏳ Юкланмоқда…</p>';if(c.err)return head+`<p class="muted">${esc(c.err)}</p>`;
 const all=c.rows,day=(r:AuditRecord)=>new Date(Date.parse(r.at)+5*3600e3).toISOString().slice(0,10);
 const G=AUD.f==='today'?all.filter(r=>day(r)===today):AUD_G[AUD.f]?all.filter(r=>AUD_G[AUD.f].includes(r.coll)):all;
 const who=[...new Set(all.map(r=>String(r.by_name||'—')))].slice(0,8),R0=AUD.w?G.filter(r=>String(r.by_name||'—')===AUD.w):G,R=R0.filter(r=>r.act!=='edit'||audLines(r).length);
 const chip=(k:string,l:string)=>`<button type="button" class="pay-chip${AUD.f===k?' on':''}" data-audf="${k}">${l}</button>`;
 const wchip=(k:string,l:string)=>`<button type="button" class="pay-chip${AUD.w===k?' on':''}" data-audw="${esc(k)}">${esc(l)}</button>`;
 const bar=`<div class="pay-chips au-chips">${chip('all','Ҳаммаси')}${chip('today','Бугун')}${chip('pay','💵 Тўловлар')}${chip('car','🚗 Машиналар')}${chip('drv','👤 Ҳайдовчилар')}${chip('doc','📁 Ҳужжатлар')}</div>`+(who.length>1?`<div class="pay-chips au-chips">${wchip('','Ҳамма одам')}${who.map(w=>wchip(w,w)).join('')}</div>`:'');
 if(!R.length)return head+bar+empty(all.length?'Бу танлов бўйича ўзгариш йўқ.':'Ҳали ўзгариш ёзилмаган. Бирор нарса қўшилса ёки ўзгартирилса, шу ерда кўринади.');
 const yd=calAdd(today,-1);let last='',out='';for(const r of R.slice(0,AUD.n)){const dd=day(r);if(dd!==last){last=dd;out+=`<h2 class="au-day">${dd===today?'Бугун':dd===yd?'Кеча':esc(fdt(dd))}</h2>`}out+=audRow(r)}
 return head+bar+`<div class="au-list">${out}</div>`+(R.length>AUD.n?`<p><button type="button" data-audmore="1">Яна кўрсатиш (${R.length-AUD.n})</button></p>`:'')}
// END PART audit-fallback
