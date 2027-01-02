type ReminderShort={l:string;n:number};
type ReminderRow=ReminderShort&{id:string;kind:string;cls:'r'|'y'|'g';t:string};
type ReminderDriver={id:string;name?:string;void?:boolean;phone?:string;phone2?:string;phone3?:string;passport?:string;pinfl?:string;license?:string;birth?:string;home?:string;address?:string;licenseUntil?:string;passportUntil?:string};
type ReminderVehicle={id:string;name?:string;plate?:string;void?:boolean;oilLastKm?:string|number;oilKm?:string|number;buyPrice?:string|number;buyUsd?:string|number;price?:string|number;mileage?:string|number;vin?:string};
type ReminderRent={id:string;driver?:string;vehicle:string;tenant?:string};
type ReminderContract={id:string;tenant?:string;property:string;void?:boolean};
type ReminderPermit={kind:string;until?:string;vehicle:string};
type ReminderFine={id:string;vehicle:string;date:string;paidDate?:string;void?:boolean;paid?:boolean;needsCheck?:boolean};
type ReminderFile={kind?:string;name:string};
declare const today:string,REM_DAYS:number,REM_KM:number,OIL_STEP:number,APT_SOON:number,VD:[string,string][],PKF:Record<string,string>;
declare const D:{vehicles:Record<string,ReminderVehicle>,drivers:Record<string,ReminderDriver>};
declare const GWL:{ok:boolean;set:Set<string>};
declare function list(t:'drivers'):ReminderDriver[];
declare function list(t:'vehicles'):ReminderVehicle[];
declare function list(t:'rentals'):ReminderRent[];
declare function list(t:'contracts'):ReminderContract[];
declare function list(t:'fines'):ReminderFine[];
declare function permitsOf(t:string,id:string):ReminderPermit[];
declare function vdv(v:ReminderVehicle,k:string,id:string):string|undefined;
declare function dleft(d:string):number;
declare function vkm(v:ReminderVehicle):number;
declare function num(n:number):string;
declare function esc(s:string):string;
declare function pkL(k:string):string;
declare function ropen(r:ReminderRent):boolean;
declare function assignedNow(r:ReminderRent):boolean;
declare function carKind(v:ReminderVehicle,r:ReminderRent[]):string;
declare function vPicI(id:string):unknown;
declare function k1n(v:ReminderVehicle,k:string):number|null;
declare function fileList(link:string):ReminderFile[];
declare function isImg(d:ReminderFile):boolean;
declare function gwLinked():Promise<void>;
declare function day(n:number):string;
declare function active(c:ReminderContract):boolean;
declare function state(c:ReminderContract):{debt:number;next?:string;left:number;days:number};
declare function pname(id:string):string;
declare function usdT(n:number):string;
declare function fdt(d:string):string;
declare function rchains(r:ReminderRent[]):{last:ReminderRent;open:boolean;R:ReminderRent[]}[];
declare function rdaily(r:ReminderRent):number;
declare function rdebt(r:ReminderRent):number;
declare function vname(id:string):string;
declare function fineNow(f:ReminderFine):{left:number;pay:number;pct:number};
declare function fineWho(f:ReminderFine):string;
declare function fineOwes():ReminderFine[];
declare function fineOwe(f:ReminderFine):number;
// BEGIN PART reminder-popup-model
function remPopData(){
 const lim=day(APT_SOON),A=list('contracts').filter(c=>!c.void&&active(c)).map(c=>({c,...state(c)})).filter(x=>x.debt>0||(x.next&&x.next<=lim))
  .map(x=>({t:String(x.c.tenant||'—'),s:pname(x.c.property),a:usdT(x.debt>0?x.debt:x.left),w:x.debt>0?'кечикди '+x.days+' кун':x.next===today?'бугун тўлов куни':fdt(x.next!)+' тўлов куни',red:x.debt>0}));
 const Dr=rchains(list('rentals')).filter(c=>c.open).map(c=>{const r=c.last,dd=rdaily(r),debt=c.R.reduce((a,x)=>a+rdebt(x),0);return{r,dd,debt}}).filter(x=>x.dd>0&&x.debt>=2*x.dd).sort((a,b)=>b.debt-a.debt)
  .map(({r,dd,debt})=>({t:String(D.drivers[r.driver!]?.name||r.tenant||'—'),s:vname(r.vehicle),a:num(debt)+' сўм',w:Math.floor(debt/dd)+' кунлик қарз',red:true}));
 const Dc=remAll().filter(x=>x.cls==='r').map(x=>({t:x.kind==='v'?vname(x.id):String(D.drivers[x.id]?.name||'—'),s:String(x.l),a:'',w:String(x.t),red:true}));
 // v265: 🚓 тўланмаган жарималар: ҳозир қанча тўланади ва чегирмага неча кун қолди
 const Fn=list('fines').filter(x=>!x.void&&!x.paid&&D.vehicles[x.vehicle]).map(x=>{const f=fineNow(x),n=f.left;return{t:String(x.needsCheck?vname(x.vehicle):(fineWho(x)||vname(x.vehicle))),s:vname(x.vehicle),a:num(f.pay)+' сўм',w:f.pct<100?f.pct+'% · '+(n<=1?'бугун охирги кун':n+' кун қолди'):'тўлиқ, чегирма тугаган',red:true,n}}).sort((a,b)=>a.n-b.n);
 const Fo=fineOwes().map(x=>({t:String(fineWho(x)||'ҳайдовчи топилмади'),s:vname(x.vehicle),a:num(fineOwe(x))+' сўм',w:'биз тўлаганмиз, '+fdt(x.paidDate||x.date),red:true,id:x.id}));
 return{A,Dr,Dc,Fn,Fo,n:A.length+Dr.length+Dc.length+Fn.length+Fo.length}}
// END PART reminder-popup-model
// BEGIN PART reminder-expiry
const remT=(n:number)=>n<0?'ўтди · '+(-n)+' кун':n===0?'бугун тугайди':n<=REM_DAYS?n+' кун қолди':n>=365?Math.floor(n/365)+' йил+':n+' кун';
function remOf(kind:string,id:string){const out:ReminderRow[]=[];
 if(kind==='v'){const v=D.vehicles[id];if(!v||v.void)return out;
  const pmv=new Set(permitsOf('vehicle',id).map(p=>PKF[p.kind]));
  for(const[k,l]of VD){const x=k==='oilDate'?'':vdv(v,k,id);if(!x||pmv.has(k))continue;const n=dleft(x);out.push({kind,id,l,n,cls:n<0?'r':n<=REM_DAYS?'y':'g',t:remT(n)})}
  const last=+v.oilLastKm!||0,oil=+v.oilKm!>0?+v.oilKm!:last>0?last+OIL_STEP:0,km=+v.mileage!>0?vkm(v):0;
  if(oil&&km){const left=Math.round(oil-km);out.push({kind,id,l:'Мой',n:left<=0?-1:left<=REM_KM?1:999,cls:left<=0?'r':left<=REM_KM?'y':'g',t:left<=0?num(-left)+' км ошди':num(left)+' км қолди'})}}
 else{const d=D.drivers[id];if(!d||d.void)return out;
  for(const[k,l]of[['licenseUntil','Гувоҳнома'],['passportUntil','Паспорт']] as ['licenseUntil'|'passportUntil',string][]){if(!d[k])continue;const n=dleft(d[k]!);out.push({kind,id,l,n,cls:n<0?'r':n<=REM_DAYS?'y':'g',t:remT(n)})}
  for(const p of permitsOf('driver',id)){if(!p.until)continue;const n=dleft(p.until),pl=D.vehicles[p.vehicle]?.plate||'';out.push({kind,id,l:pkL(p.kind)+(pl?' '+pl:''),n,cls:n<0?'r':n<=REM_DAYS?'y':'g',t:remT(n)})}}
 return out}
const remWorst=(a:ReminderRow[])=>a.some(x=>x.cls==='r')?'r':a.some(x=>x.cls==='y')?'y':'';
// END PART reminder-expiry
// BEGIN PART reminder-list
const remChips=(a:ReminderRow[])=>a.length?`<div class="rm-chips">${a.slice().sort((x,y)=>({r:0,y:1,g:2}[x.cls]-{r:0,y:1,g:2}[y.cls])||x.n-y.n).map(x=>`<span class="rm-chip ${x.cls}">${esc(x.l)} · ${esc(x.t)}</span>`).join('')}</div>`:'';
function remAll(){const busy=new Set(list('rentals').filter(r=>ropen(r)&&r.driver&&D.drivers[r.driver]).map(r=>r.driver));
 return [...list('vehicles').filter(v=>!v.void).flatMap(v=>remOf('v',v.id)),...[...busy].flatMap(id=>remOf('d',id!))].filter(x=>x.cls!=='g').sort((a,b)=>(a.cls===b.cls?0:a.cls==='r'?-1:1)||a.n-b.n)}
// END PART reminder-list
// BEGIN PART reminder-summary
const remSoon=(a:ReminderShort[])=>a.filter(x=>x.n<=7);
const remSub=(a:ReminderShort[])=>{const x=a.slice().sort((p,q)=>p.n-q.n)[0];return x?String(x.l).split(/\s+/)[0]+' · '+(x.n<0?'ўтди':x.n===0?'бугун':x.n+' кун'):'муддатлар жойида'};
// END PART reminder-summary
// BEGIN PART missing-data
function gapsList(){const act=new Set(list('rentals').filter(ropen).map(r=>r.driver)),old=(d:string|undefined)=>!!d&&/^\d{4}-\d\d-\d\d$/.test(d)&&d<today;
 return list('drivers').filter(d=>!d.void).map(d=>{const F=fileList('d:'+d.id),miss:string[]=[],fld:Record<string,string>={},no=(m:string,f:string)=>{miss.push(m);fld[m]=f},has=(k:string[])=>F.some(x=>k.includes(x.kind!)),nil=(k:keyof ReminderDriver)=>!String(d[k]??'').trim();
  if(String(d.phone||'').replace(/\D/g,'').length<9)no('📞 телефон','phone');
  // 15-иш: ёзилмаган маълумотлар ҳам чиқади. Босилса, шакл шу майдонда очилади (fld)
  if(nil('passport'))no('🔢 паспорт рақами','passport');
  if(nil('pinfl'))no('🔢 ЖШШИР','pinfl');
  if(nil('license'))no('🔢 гувоҳнома рақами','license');
  if(nil('birth'))no('🎂 туғилган сана','birth');
  if(nil('home')&&nil('address'))no('🏠 манзил','home');
  const pas=has(['Паспорт','Паспорт (орқа)']),lic=has(['Гувоҳнома','Гувоҳнома (орқа)']);
  if(!pas)miss.push('🪪 паспорт');
  if(!lic)miss.push('🚘 гувоҳнома (права)');
  // v290: ҳужжат бор, лекин муддати ёзилмаган (бот ўқий олмаган)
  if(lic&&!d.licenseUntil)no('📅 гувоҳнома муддати','licenseUntil');else if(lic&&old(d.licenseUntil))miss.push('⛔ гувоҳнома муддати ўтган');
  if(pas&&!d.passportUntil)no('📅 паспорт муддати','passportUntil');else if(pas&&old(d.passportUntil))miss.push('⛔ паспорт муддати ўтган');
  if(!F.some(x=>x.kind==='Фото'&&isImg(x)))miss.push('👤 расм');
  // v291: телефони бор, лекин Telegram ботга уланмаган (тезлик огоҳлантириши етиб бормайди)
  if(GWL.ok){const p9=[d.phone,d.phone2,d.phone3].map(x=>String(x||'').replace(/\D/g,'').slice(-9)).filter(x=>x.length===9);if(p9.length&&!p9.some(x=>GWL.set.has(x)))miss.push('🤖 ботга уланмаган')}
  return{d,miss,fld,act:act.has(d.id)}}).filter(x=>x.miss.length).sort((a,b)=>((b.act as unknown as number)-(a.act as unknown as number))||(b.miss.length-a.miss.length)||String(a.d.name).localeCompare(String(b.d.name)))}
// v328: машиналарнинг йўқ ҳужжатлари. Муддатлар машина карточкасидаги билан бир хил ҳисобланади (k1n).
function gapsCars(){const R=list('rentals');
 return list('vehicles').filter(v=>!v.void).map(v=>{const F=fileList('v:'+v.id),has=(k:string[])=>F.some(x=>k.includes(x.kind!)),miss:string[]=[],fld:Record<string,string>={},no=(m:string,f:string)=>{miss.push(m);fld[m]=f},rent=carKind(v,R)==='rent',cur=rent?R.find(r=>r.vehicle===v.id&&assignedNow(r)):null;
  if(![v.buyPrice,v.buyUsd].some(x=>Number.isFinite(+x!)&&+x!>0))no('💰 сотиб олинган нарх','buyPrice');
  if(!(+v.price!>0))no('💵 кунлик нарх','price');
  if(!String(v.vin??'').trim())no('🔢 VIN','vin');
  if(!vPicI(v.id))miss.push('📷 расм');
  if(!has(['Техпаспорт','Техпаспорт (орқа)']))miss.push('📄 техпаспорт');
  const term=(k:string,files:string[],ic:string,l:string)=>{const n=k1n(v,k);if(n==null&&!has(files))miss.push(ic+' '+l);else if(n!=null&&n<0)miss.push('⛔ '+l+' муддати ўтган')};
  term('insuranceUntil',['Суғурта'],'🛡','суғурта (ОСАГО)');
  term('inspectionUntil',['Техкўрик','Техкўрик (орқа)'],'🔧','техкўрик');
  term('licenseUntil',['Лицензия'],'📋','лицензия');
  if(rent){const pm=(k:string,l:string,ic:string)=>{const n=k1n(v,k);if(n==null)miss.push(ic+' '+l);else if(n<0)miss.push('⛔ '+l+' муддати ўтган')};pm('proxyUntil','ишончнома','📜');pm('liabilityUntil','жавобгарлик','🚨')}
  return{v,miss,fld,rent,drv:cur?(D.drivers[cur.driver!]?.name||cur.tenant||''):''}}).filter(x=>x.miss.length).sort((a,b)=>((b.rent as unknown as number)-(a.rent as unknown as number))||(b.miss.length-a.miss.length)||String(a.v.plate).localeCompare(String(b.v.plate)))}
// 8-босқич 2-қадам (29.12): «⚠️ Тўлдирилмаган» React'да (web/src/screens/gaps.tsx). Маълумот шу ерда, эски gapsPage захирада.
function gapsData(){gwLinked();const G=gapsList(),C=gapsCars(),n=(k:string)=>G.filter(x=>x.miss.includes(k)).length,nc=(p:string)=>C.filter(x=>x.miss.some(m=>m.includes(p))).length,ch=(l:string,k:number)=>({l,k});
 const ct=(m:string)=>(m+' йўқ').replace(' муддати ўтган йўқ',' муддати ўтган'),dt=(m:string)=>m+(/^(📞|🪪|🚘|👤|🔢|🎂|🏠)/.test(m)?' йўқ':/^📅/.test(m)?' ёзилмаган':''),ms=(x:{miss:string[];fld:Record<string,string>},t:(m:string)=>string)=>x.miss.map(m=>({t:t(m),f:x.fld[m]||''}));
 return{empty:!G.length&&!C.length,
  sumC:[ch('💰 Сотиб олинган нарх йўқ',nc('сотиб олинган нарх')),ch('💵 Кунлик нарх йўқ',nc('кунлик нарх')),ch('🔢 VIN йўқ',nc('VIN')),ch('📷 Расм йўқ',nc('📷 расм')),ch('📄 Техпаспорт йўқ',nc('техпаспорт')),ch('🛡 Суғурта',nc('суғурта')),ch('🔧 Техкўрик',nc('техкўрик')),ch('📋 Лицензия',nc('лицензия')),ch('📜 Ишончнома',nc('ишончнома')),ch('🚨 Жавобгарлик',nc('жавобгарлик'))].filter(x=>x.k),
  sumD:[ch('📞 Телефон йўқ',n('📞 телефон')),ch('🔢 Паспорт рақами йўқ',n('🔢 паспорт рақами')),ch('🔢 ЖШШИР йўқ',n('🔢 ЖШШИР')),ch('🔢 Гувоҳнома рақами йўқ',n('🔢 гувоҳнома рақами')),ch('🎂 Туғилган сана йўқ',n('🎂 туғилган сана')),ch('🏠 Манзил йўқ',n('🏠 манзил')),ch('🪪 Паспорт йўқ',n('🪪 паспорт')),ch('🚘 Гувоҳнома йўқ',n('🚘 гувоҳнома (права)')),ch('👤 Расм йўқ',n('👤 расм')),ch('📅 Муддат',G.filter(x=>x.miss.some(m=>m.startsWith('📅')||/^⛔/.test(m))).length),...(GWL.ok?[ch('🤖 Ботга уланмаган',n('🤖 ботга уланмаган'))]:[])].filter(x=>x.k),
  cars:C.map(x=>({id:String(x.v.id),plate:String(x.v.plate||''),name:String(x.v.name||''),rent:!!x.rent,drv:x.drv?String(x.drv):'',miss:ms(x,ct)})),
  drv:G.map(x=>({id:String(x.d.id),name:String(x.d.name||'—'),act:!!x.act,miss:ms(x,dt)}))}}
// END PART missing-data
