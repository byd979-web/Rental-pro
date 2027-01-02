
type FallbackRental={id:string;vehicle:string;driver:string;tenant?:string;phone?:string;from:string;to?:string;end?:string;daily?:number|string|boolean;void?:boolean;pauses?:readonly ({from?:string;to?:string}|null)[]};
type FallbackVehicle={id:string;name?:string;plate?:string;status?:string;void?:boolean};
type FallbackRow={r:FallbackRental;due:number;left:number;old:number;state:string;label:string;paid:number;pre:number;adv:number};
type FallbackOwnerDay={rows:FallbackRow[];closed:FallbackRental[];old:number;oldClosed:number};
type FallbackPerson={name?:string;phone?:string};type FallbackContract={id:string;tenant:string;property:string;phone?:string};
type FallbackOp={id:string;kind:string;type:string;amount:number|string;date:string;usdRate?:number|string;contract:string;method?:string;note?:string};
type FallbackApt={c:FallbackContract;debt:number;left:number;days:number;next:string};type FallbackMonth={i:number;o:number;k:string};
type FallbackHome={P:unknown[];C:FallbackContract[];O:FallbackOp[];M:FallbackOp[];inc:number;out:number;busy:number;S:{debt:number}[];debt:number;plan:number;got:number;months:FallbackMonth[];max:number;late:FallbackApt[];soon:FallbackApt[];ending:unknown[];V:FallbackVehicle[];oR:FallbackRental[];aC:unknown[];dep:number;tot:number;occ:number};
type FallbackRank={v:FallbackVehicle};
type FallbackOccupancy={hasDriver(r:FallbackRental):boolean;pausedNow(r:FallbackRental|boolean|null|undefined,today:string):boolean;assignedNow(r:FallbackRental|null|undefined,today:string):boolean;vehicleLabel(v:FallbackVehicle,r:FallbackRental|boolean|null|undefined,today:string):string;activeCars<V extends FallbackVehicle,R extends FallbackRental>(v:readonly V[],r:readonly R[],today:string):R[]};
declare const today:string,ownerFilter:string,ownerSort:string,classic:boolean,OPEN:Record<string,boolean>,pages:Record<string,readonly string[]>,D:{drivers:Record<string,FallbackPerson>;vehicles:Record<string,FallbackVehicle>;contracts:Record<string,FallbackContract>},CHN:Record<string,{d:unknown;h:string}>,EXC:string[];declare let chnN:number,armed:string;
declare function ownerDay():FallbackOwnerDay;declare function ownerTotal(a:FallbackOwnerDay):string;declare function oBtn(a:string,b:string,c?:string):string;declare function esc(x:unknown):string;declare function vImg(v:string,c:string):string;declare function cashWho(r:FallbackRental):{name:string};declare function num(n:number):string;declare function rdebt(r:FallbackRental):number;declare function rdaily(r:FallbackRental):number;declare function oHead(t:string):string;declare function empty(t:string):string;
declare function MAINS():string[];declare function btnsOf(p:unknown):{home:string[];row:string[]};declare function profMe():unknown;declare function rpPal():string;declare function rpModes():string;declare function rpReduce():boolean;declare function oLink(k:string,t?:string):string;declare function ownerRankState():{a:FallbackRank[];keys:Record<string,string>;val(x:FallbackRank):number};declare function vname(id:string):string;declare function carTiles(n:number):string;
declare function homeData():FallbackHome;declare function pname(id:string):string;declare function usdT(n:number):string;declare function opInvL(o:FallbackOp):string;declare function aptIn(o:FallbackOp):boolean;declare function aptAmt(o:FallbackOp):string;declare function money(n:number|string,rate?:number):string;declare function rate(d?:string):number;declare function events():[string,string?,string?,string?][];declare function day(n:number):string;declare function card(t:string,h:string):string;declare function evRows(e:ReturnType<typeof events>):string;declare function hmDrv(v:{oR:FallbackRental[];aC:unknown[];all:number}):string;declare function hmListData(r:FallbackRental[],c:unknown[]):unknown;declare function homeTop(v:{only:string;oR:FallbackRental[];aC:unknown[]}):string;declare function hsBack(t:string):string;declare function ownerPayments():string;declare function dayClassic():string;declare function row(a:string,b:string,c:string,d?:string):string;declare function opRows(o:FallbackOp[]):string;declare function expCard(t:string,o:FallbackOp[]):string;declare function list(k:'vehicles'):FallbackVehicle[];declare function list(k:'rentals'):FallbackRental[];declare function active(c:FallbackContract):boolean;declare function split(t:string,a:number,b:number,x:string,y:string):string;declare function late_(s:{debt:number}[]):number;declare function usd(n:number,r:number):string;
type FallbackTheme={pref?():string;eff():string};type FallbackRPR={off?:boolean;occupancy?:FallbackOccupancy;has(k:string):boolean};interface Window{RPTheme?:FallbackTheme;RPR?:FallbackRPR}declare const RPTheme:FallbackTheme,RPR:FallbackRPR;
// BEGIN PART fallback-owner-payment-menu
function ownerPaymentsH(){
 const a=ownerDay(),filters={all:'Барчаси',due:'Кутилган',left:'Қолдиқ бор',unpaid:'Тўламаган',part:'Қисман',paid:'Тўланган',old:'Эски қарз'};
 const rows=a.rows.filter(x=>ownerFilter==='due'?x.due:ownerFilter==='left'?x.left:ownerFilter==='unpaid'?x.state==='due':ownerFilter==='part'?x.state==='part':ownerFilter==='old'?x.old:ownerFilter==='paid'?x.state==='paid':true);
 const closed=ownerFilter==='old'?a.closed.map(r=>oBtn('data-vopen="'+esc(r.vehicle)+'"','<span class="ow-row">'+vImg(r.vehicle,'nh-car')+'<span><strong>'+esc(D.vehicles[r.vehicle]?.name||'Авто')+'</strong>'+esc(D.vehicles[r.vehicle]?.plate||'')+'<br>'+esc(cashWho(r).name)+'</span><b class="ow-due">'+num(rdebt(r))+' сўм</b></span>','ow-item risk-high')+owCall({r,old:1})).join(''):'';
 const item=(x:FallbackRow)=>{
  const rate=rdaily(x.r),days=rate>0?x.old/rate:0;
  const tier=days>10?'critical':days>5?'high':days>2?'medium':'low';
  const r=x.r,v=D.vehicles[r.vehicle],name=D.drivers[r.driver]?.name||r.tenant||'—';
  return oBtn(document.documentElement.classList.contains('ro')?'data-vopen="'+esc(r.vehicle)+'"':'data-goform="vehicles:carpay:'+esc(r.id)+'"', '<span class="ow-row">'+vImg(r.vehicle,'nh-car')+'<span><strong>'+esc(v.name||'Авто')+'</strong>'+esc(v.plate||'')+'<br>'+esc(name)+'</span><b class="ow-'+x.state+'">'+x.label+'</b></span><span class="ow-cash">Тушди '+num(x.paid)+'<b>Қолдиқ '+num(x.left)+'</b></span>'+(x.pre||x.adv?'<span class="ow-pre">'+[x.pre?'Аввалги тўловдан қопланди '+num(x.pre)+' сўм':'',x.adv?'кейинги кунларга аванс '+num(x.adv)+' сўм':''].filter(Boolean).join(' · ')+'</span>':'')+(x.old?'<span class="ow-old">Аввалги қарз '+num(x.old)+' сўм'+(days?' · ≈ '+(days<0.1?'&lt;0,1':days.toFixed(1).replace('.',','))+' кунлик':'')+'</span>':''),'ow-item'+(x.old?' risk-'+tier:''))+owCall(x)
 };
 return '<div class="ow">'+oHead('Тўловлар')+ownerTotal(a)+'<div class="ow-actions">'+oBtn('data-ledger="1"','Барча операциялар ›')+oBtn('data-goform="money:in"','＋ Кирим','ow-main')+'</div><div class="ow-tabs">'+Object.entries(filters).map(([k,t])=>oBtn('data-owner-day="'+k+'" aria-pressed="'+(k===ownerFilter)+'"',t)).join('')+'</div><h2>'+(ownerFilter==='old'?'Ҳозирги ижаралар · '+rows.length+' · '+num(a.old)+' сўм':'Кунлик ижара · '+rows.length)+'</h2>'+ (rows.map(item).join('')||empty('Бу гуруҳда ижара йўқ.'))+(closed?'<h2>Ижараси ёпилган, қарзи қолган · '+a.closed.length+' · '+num(a.oldClosed)+' сўм</h2>'+closed:'')+'</div>'
}
// v287: тўламаганлар ёнида тез алоқа: 📞 қўнғироқ ва Telegram (телефон рақами бўлса)
function owPhone(r:FallbackRental){const d=D.drivers[r.driver]||{};let p=String(d.phone||r.phone||'').replace(/[^\d]/g,'');if(p.length===9)p='998'+p;return p.length>=11?p:''}
function owCall(x:{r:FallbackRental;left?:number;old?:number}){if(!x.left&&!x.old)return '';const p=owPhone(x.r);if(!p)return '<div class="ow-call ow-call-no"><small>📵 Телефон рақами йўқ</small></div>';
 return '<div class="ow-call"><a class="ow-tel" href="tel:+'+p+'">📞 Қўнғироқ</a><a class="ow-tg" href="https://t.me/+'+p+'" target="_blank" rel="noopener">✈️ Telegram</a></div>'}
// A8: typed menu in both layouts. Keep all existing route keys, preference and navigation handlers.
function classicMenuKeys(){const M=MAINS(),BH=btnsOf(profMe()),H=[...BH.home,...BH.row];const DUP=['rpDetail','hs_day','hs_add','hs_util','zalog','invest','objects','carlist','debts',...(M.includes('objects')?['vehicles','properties']:[]),...(H.includes('hs_docs')?['remind']:[])];return Object.entries(pages).filter(([k])=>!M.includes(k)&&!DUP.includes(k)&&(!k.startsWith('hs_')||!H.includes(k)))}
function menuData(){
 const overrides:Record<string,string>={investors:'Инвесторлар',btns:'Тугмаларим'},group=(title:string,keys:string[])=>({title,items:keys.map(key=>({key,label:overrides[key]||pages[key][0]}))});
 const current=window.RPTheme?.pref?.()||'auto',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 return{classic,open:!!OPEN.mnrare,themeText:RPTheme.eff()==='dark'?'☀ Кундузги режим':'☾ Тунги режим',
 groups:[group('Ҳар куни',['control','debts','fines','drivers','properties','find']),group('Календар ва ҳужжат',['calendar','gantt','remind','files','contracts','gaps']),group('Молия',['hs_month','reports','zalog','investors','backup'])],management:group('Бошқарув',['profile','settings','btns','perm','mcpkeys','gpswatch','audit','faces']),
 items:classic?classicMenuKeys().map(([key,v])=>({key,label:v[0]})):[],
 modes:[['light','Кундуз'],['dark','Тун'],['auto','Тизим']].map(([key,label])=>({key,label,on:key===current})),
 palettes:[['emerald','🌿 Зумрад'],['sea','🌊 Денгиз'],['clean','☀️ Оқ-тоза']].map(([key,label])=>({key,label,on:key===rpPal()})),reduced,quiet:rpReduce()}
}
function classicMenuH(){return `<h1>Яна</h1>${rpModes()}<div class="grid"><button type="button" class="c" data-thm="1"><b>${RPTheme.eff()==='dark'?'☀ Кундузги режим':'☾ Тунги режим'}</b></button>${classicMenuKeys().map(([k,v])=>`<button class="c" data-p="${k}"><b>${v[0]}</b></button>`).join('')}</div>`}
function menuPageH(){return classic?classicMenuH():ownerMenu()}
function menuPage(){return window.RPR&&RPR.has('menu')?'<div data-rpr="menu" style="display:contents"></div>':menuPageH()}
function ownerMenu(){
 const group=(title:string,keys:string[])=>'<h2>'+title+'</h2><div class="grid">'+keys.map(k=>oLink(k,({investors:'Инвесторлар',btns:'Тугмаларим'} as Record<string,string>)[k])).join('')+'</div>';
 return '<div class="ow"><h1>Яна</h1>'+group('Ҳар куни',['control','debts','fines','drivers','properties','find'])+
 group('Календар ва ҳужжат',['calendar','gantt','remind','files','contracts','gaps'])+
 group('Молия',['hs_month','reports','zalog','investors','backup'])+
 '<details class="c buyd" data-keep="mnrare" '+(OPEN.mnrare?'open':'')+'><summary><b>⚙️ Созлама ва кам керак бўладиганлар</b><br><small>профил, рухсатлар, тугмалар, GPS кузатувчи, ким ўзгартирди · 8 та</small></summary>'+group('Бошқарув',['profile','settings','btns','perm','mcpkeys','gpswatch','audit','faces'])+'</details>'+rpModes()+'</div>'
}
// END PART fallback-owner-payment-menu
// BEGIN PART fallback-owner-tools
function ownerRank(){
 const {a,keys,val}=ownerRankState();
 return '<details class="ow" data-keep="rank" '+(OPEN.rank?'open':'')+'><summary>Автомобиллар рейтинги</summary><div class="ow-tabs">'+Object.entries(keys).map(([k,v])=>oBtn('data-owner-sort="'+k+'" aria-pressed="'+(k===ownerSort)+'"',v)).join('')+'</div><p>'+(ownerSort==='idle'?'Охирги 90 кунгача':'Барча давр · капитал харажатсиз, сўм')+'</p>'+a.map((x,i)=>oBtn('data-vopen="'+esc(x.v.id)+'"',(i+1)+'. '+esc(vname(x.v.id))+'<strong>'+num(val(x))+'</strong>','ow-item')).join('')+'</details>'
}
function ownerTools(){
 return '<div class="ow ow-tools">'+oBtn('data-vehicle-tool="pay"','💵<strong>Пул олиш</strong>','ow-main')+oBtn('data-vehicle-tool="cost"','↗<strong>Харажат</strong>')+oBtn('data-gpsmap="1"','📍<strong>GPS</strong>')+oBtn('data-p="gantt"','📅<strong>Календар</strong>')+oBtn('data-goform="vehicles:rentals"','🔑<strong>Ижарага бериш</strong>')+oBtn('data-vehicle-tool="more"','☰<strong>Бошқа</strong>')+'</div><div id="ow-more" hidden>'+carTiles(0).replace(/<button [^>]*data-(?:openf|gpsmap|p)="[^"]+"[\s\S]*?<\/button>/g,'')+'</div>'
}
// END PART fallback-owner-tools
// BEGIN PART fallback-occupancy-rules
function hasDriver(r:FallbackRental){const api=typedOccupancy();return api?api.hasDriver(r):!!(String(r.driver||'').trim()||String(r.tenant||'').trim())}
function typedOccupancy(){return typeof window!=='undefined'&&window.RPR&&!RPR.off?RPR.occupancy:null}
function pausedNow(r:FallbackRental|boolean|null|undefined){const api=typedOccupancy();if(api)return api.pausedNow(r,today);return Array.isArray((r as FallbackRental|null|undefined)?.pauses)&&(r as FallbackRental).pauses!.some(p=>p?.from&&p.from<=today&&(!p.to||p.to>=today))}
function overlapsRental(a:FallbackRental,b:FallbackRental){
 // Return dates exclude the day of return. Fixed contracts include their last day.
 const before=(x:FallbackRental,y:FallbackRental)=>x.end?x.end<=y.from:!x.daily&&x.to&&x.to<y.from;
 return !b.void&&hasDriver(b)&&!before(a,b)&&!before(b,a);
}
function assignedNow(r:FallbackRental|null|undefined){
 const api=typedOccupancy();if(api)return api.assignedNow(r,today);
 if(!r||r.void||!r.from||r.from>today||r.end&&r.end<=today)return false;
 if(!hasDriver(r))return false;
 return r.daily?true:r.to!>=today;
}
function vehicleLabel(v:FallbackVehicle,r:FallbackRental|boolean|null|undefined){
 const api=typedOccupancy();if(api)return api.vehicleLabel(v,r,today);
 if(r)return pausedNow(r)?'Пассив':'Ижарада';
 return !v.status||v.status==='Ижарада'?'Бўш':v.status;
}
function activeCars<V extends FallbackVehicle,R extends FallbackRental>(V:readonly V[],R:readonly R[]){
 const api=typedOccupancy();if(api)return api.activeCars(V,R,today);
 const byCar=new Map<string,R>();
 for(const r of R)if(assignedNow(r)&&(!byCar.has(r.vehicle)||byCar.get(r.vehicle)!.from<r.from))byCar.set(r.vehicle,r);
 return V.map(v=>byCar.get(v.id)).filter(r=>r&&!pausedNow(r)) as R[];
}
function syncedVehicle<V extends FallbackVehicle>(car:V|null|undefined,id:string,R:readonly FallbackRental[]){
 if(!car||car.void||!['','Бўш','Ижарада'].includes(car.status||''))return car;
 const status=vehicleLabel(car,R.some(r=>r.vehicle===id&&assignedNow(r)));
 return car.status===status?car:{...car,status};
}
// END PART fallback-occupancy-rules
// BEGIN PART fallback-home-report-views
function aptData(k:string){const {late,soon}=homeData(),L=k==='late';return{title:L?'Квартира · кечиккан тўловлар':'Квартира · яқин тўловлар',h1:L?'⏰ Квартира · кечиккан тўловлар':'📅 Квартира · яқин тўловлар',empty:L?'Қарздорлик йўқ.':'Шартнома қўшинг.',rows:(L?late:soon).map(x=>({a:String(x.c.tenant),b:String(pname(x.c.property)),c:L?usdT(x.debt):usdT(x.left),red:L,d:L?x.days+' кун':String(x.next)}))}}
function aptScreen(k:string){return window.RPR&&RPR.has('aptlist')?'<div data-rpr="aptlist" data-k="'+k+'" style="display:contents"></div>':hsPage(k)}
// 8-босқич 7-қадам (30.12): «Охирги операциялар» React'да (web/src/screens/ops.tsx); ҳисоб шу ерда, эски hsPage('ops') захирада
function opsData(){const {O}=homeData();return{rows:O.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(o=>({id:String(o.id),type:String(o.type),info:[o.date,D.contracts[o.contract]?.tenant,opInvL(o),o.method,o.note].filter(Boolean).join(', '),inc:o.kind==='in',...(m=>{const r=/^(.*?) <small class="usd">(.*)<\/small>$/.exec(m);return r?{amt:(o.kind==='in'?'+':'−')+r[1]+' ',sub:r[2]}:{amt:(o.kind==='in'?'+':'−')+m,sub:''}})(aptIn(o)?aptAmt(o):money(o.amount,+o.usdRate!||rate(o.date)))}))}}
function opsScreen(){return window.RPR&&RPR.has('ops')?'<div data-rpr="ops" style="display:contents"></div>':hsPage('ops')}
// 8-босқич 17-қадам (31.12): «🔔 Эслатмалар» рўйхати React'да (web/src/screens/remlist.tsx). Ҳисоб ва сақлаш эски кодда қолади:
// remBodyH — эски кўриниш (React юкланмаса шу чиқади), remListD — React учун тайёр матн («📋 Ҳужжат муддатлари»нинг remData'си бошқа). «Бажарилди» тугмаси (data-void) эски умумий
// босиш ишловчиси орқали аввалгидек «Тасдиқлайсизми?» деб сўраб, кейин белгилайди.
const remEv=()=>events().filter(e=>e[0]<=day(30)).slice(0,6);
function remBodyH(){return card('Эслатмалар',evRows(remEv()))}
function remListD(){return{rows:remEv().map(([d,n,t,id])=>({d:String(d),n:String(n??''),t:String(t??''),c:d<today?'r':'y',id:id?String(id):'',arm:!!id&&armed===id}))}}
function hsPage(k:string){
 const {P,C,O,M,inc,out,busy,S,debt,plan,got,months,max,late,soon,ending,V,oR,aC,dep,tot,occ}=homeData();
 if(k==='drv')return hmDrv({oR,aC,all:1});
 if(k==='obj')return window.RPR&&RPR.has('homelist')?(()=>{const k2='l'+(++chnN);CHN[k2]={d:hmListData(oR,aC),h:homeTop({only:'list',oR,aC})};return `<div data-rpr="homelist" data-k="${k2}" data-page="1" style="display:contents"></div>`})():hsBack('🚗 Ижарадаги объектлар')+homeTop({only:'list',oR,aC});
 if(k==='today'&&!classic)return ownerPayments();if(k==='today')return dayClassic();
 if(k==='late')return hsBack('⏰ Квартира · кечиккан тўловлар')+`${card('Квартира · кечиккан тўловлар',late.map(x=>row(esc(x.c.tenant),esc(pname(x.c.property)),`<span class="r">${usdT(x.debt)}</span>`,x.days+' кун')).join('')||empty('Қарздорлик йўқ.'))}`;
 if(k==='soon')return hsBack('📅 Квартира · яқин тўловлар')+`${card('Квартира · яқин тўловлар',soon.map(x=>row(esc(x.c.tenant),esc(pname(x.c.property)),usdT(x.left),x.next)).join('')||empty('Шартнома қўшинг.'))}`;
 if(k==='ops')return hsBack('🧾 Охирги операциялар')+`${card('Охирги операциялар',opRows(O.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5))||empty('Ҳали операция йўқ.'))}`;
 if(k==='rem')return window.RPR&&RPR.has('remlist')?'<div data-rpr="remlist" data-page="1" style="display:contents"></div>':hsBack('🔔 Эслатмалар')+remBodyH();
 return window.RPR&&RPR.has('expg')?'<div data-rpr="expg" data-page="1" style="display:contents"></div>':hsBack('📊 Харажатлар ва графиклар')+expBodyH();
}
// 8-босқич 15-қадам (30.12): «📊 Харажатлар ва графиклар» саҳифаси React'да (web/src/screens/expg.tsx). Ҳисоб шу ерда қолади:
// expBodyH — эски кўриниш (React юкланмаса шу чиқади), expData — React учун тайёр матн ва сонлар. Иккаласи бир хил homeData() дан.
function expBodyH(h?:FallbackHome){const {P,C,O,M,inc,out,busy,S,debt,months,max}=h||homeData();
 return `<div class="two">${expCard('Харажатлар тури бўйича (бу ой)',M)}${expCard('Харажатлар тури бўйича (ҳаммаси)',O)}</div>
 <div class="grid">${[['properties','Квартиралар',busy+' / '+P.length+' ижарада'],['vehicles','Авто',activeCars(list('vehicles'),list('rentals')).length+' / '+list('vehicles').length+' ижарада'],['contracts','Ижарачилар',new Set(C.filter(active).map(c=>c.phone)).size],['debts','Қарздорлик',money(debt),debt?'r':''],['money','Даромад',money(inc),'g'],['money','Харажат',money(out),'y']].map(([p,a,b,k=''])=>`<button class="c" data-p="${p}"><small>${a}</small><b class="n ${k}">${b}</b></button>`).join('')}</div>
 <details><summary>Графиклар</summary><div class="two">${split('Объектлар бандлиги',busy,P.length-busy,'Ижарада','Ижарада эмас')}${split('Тўлов ҳолати',S.length-late_(S),late_(S),'Қарзсиз шартнома','Қарздор')}${card('Даромад ва харажат',`<div class="bars">${months.map(x=>`<div title="Фойда: ${num(x.i-x.o)}"><i style="height:${x.i/max*100}%"></i><i style="height:${x.o/max*100}%"></i></div>`).join('')}</div><div class="lbl">${months.map(x=>`<span>${x.k.slice(5)}<br><b class="${x.i<x.o?'r':'g'}">${num((x.i-x.o)/1000)}</b></span>`).join('')}</div><small>Кўк: даромад, сариқ: харажат. Пастда фойда (минг сўм).</small>`)}
 </div></details>`;
}
function expCardD(t:string,a:FallbackOp[]){const m:Record<string,number>={};for(const o of a)if(o.kind==='out')m[o.type||'Бошқа']=(m[o.type||'Бошқа']||0)+(+o.amount||0);const e=Object.entries(m).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]),tot=e.reduce((q,x)=>q+x[1],0);if(!tot)return{t,e:null,em:'Харажат йўқ.'};let p=0;const g=e.map((x,i)=>{const a0=p/tot*100;p+=x[1];return EXC[i%EXC.length]+' '+a0.toFixed(2)+'% '+(p/tot*100).toFixed(2)+'%'}).join(',');
 return{t,g,tot:num(tot),e:e.map((x,i)=>({n:x[0],c:EXC[i%EXC.length],v:num(x[1]),pct:Math.round(x[1]/tot*100)}))}}
function expData(h?:FallbackHome){const {P,C,O,M,inc,out,busy,S,debt,months,max}=h||homeData(),r=rate(),mo=(n:number)=>({s:num(n)+' сўм',u:r?usd(n,r):''}),pl=(b:unknown)=>({s:String(b),u:''});
 return{cards:[expCardD('Харажатлар тури бўйича (бу ой)',M),expCardD('Харажатлар тури бўйича (ҳаммаси)',O)],
  grid:[['properties','Квартиралар',pl(busy+' / '+P.length+' ижарада')],['vehicles','Авто',pl(activeCars(list('vehicles'),list('rentals')).length+' / '+list('vehicles').length+' ижарада')],['contracts','Ижарачилар',pl(new Set(C.filter(active).map(c=>c.phone)).size)],['debts','Қарздорлик',mo(debt),debt?'r':''],['money','Даромад',mo(inc),'g'],['money','Харажат',mo(out),'y']].map(([p,a,b,k=''])=>({p,a,b,k})),
  splits:[{t:'Объектлар бандлиги',a:busy,b:P.length-busy,la:'Ижарада',lb:'Ижарада эмас'},{t:'Тўлов ҳолати',a:S.length-late_(S),b:late_(S),la:'Қарзсиз шартнома',lb:'Қарздор'}],
  months:months.map(x=>({ti:'Фойда: '+num(x.i-x.o),ih:x.i/max*100+'%',oh:x.o/max*100+'%',m:x.k.slice(5),c:x.i<x.o?'r':'g',p:num((x.i-x.o)/1000)}))}}
// END PART fallback-home-report-views