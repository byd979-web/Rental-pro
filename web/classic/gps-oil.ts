type GpsNum=number|string;
type GpsVehicle={id:string;gpsLat?:GpsNum;gpsLon?:GpsNum;gpsSpeed?:GpsNum;gpsTime?:string;gpsFrom?:string;kmLog?:Record<string,GpsNum>;mileage?:GpsNum;oilLastKm?:GpsNum;oilKm?:GpsNum;oilLastDate?:string;oilDate?:string;odoDate?:string;odoKm?:GpsNum;buyKm?:GpsNum;gpsToday?:{d:string;km:GpsNum;at?:string}};
type GpsHist={id:string;date:string;void?:boolean;type?:string;mileage?:GpsNum;cost?:GpsNum;op?:string;note?:string};
type GpsOp={id:string;date:string;vehicle?:string;kind?:string;type?:string;hist?:string;amount:number;note?:string};
declare const today:string,OIL_STEP:number,REM_KM:number,GPSK:Record<string,boolean>,GLIVE:Record<string,{d:string;km:number;at?:string}>;
declare const GW:{limit:number;gap:number;on:boolean;last:number;checks:number;alerts:number;err?:string;log:{car?:string;kmh:GpsNum;t:number;street?:string;skip?:string;drv?:boolean}[]};
declare function esc(x:unknown):string;
declare function num(n:GpsNum):string;
declare function row(...x:string[]):string;
declare function empty(s:string):string;
declare function vdv(v:GpsVehicle,k:string,id:string):string|undefined|null;
declare function dleft(d:string):number;
declare function hist(id:string):GpsHist[];
declare function ops():GpsOp[];
declare function sum(x:GpsOp[]):number;
declare function fdt(d:string):string;
declare function tkDay(d:string):Date;
declare function profMe():{role?:string}|null|undefined;
// BEGIN PART gps-time
const gpsT=(t:string|number|undefined)=>{const d=new Date(t as string);return isNaN(d as unknown as number)?String(t||'').replace('T',' ').slice(0,16):new Date(d.getTime()+5*36e5).toISOString().slice(0,16).replace('T',' ')};
// END PART gps-time
// BEGIN PART gps-display
const gpsSumH=(v:GpsVehicle)=>`<small>${(()=>{const km=v.kmLog||{},yd=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10),yk=km[yd],ds=Object.keys(km).sort().slice(-7),tot=ds.reduce((a,d)=>a+(+km[d]||0),0);return v.gpsLat?[ '📍 '+esc((t=>t.slice(8,10)+'.'+t.slice(5,7)+' '+t.slice(11))(gpsT(v.gpsTime))),+v.gpsSpeed!?esc(v.gpsSpeed)+' км/соат':'тўхтаган',yk!=null?'кеча '+num(Math.round(+yk))+' км':'',ds.length?ds.length+' кун: '+num(Math.round(tot))+' км':''].filter(Boolean).join(' · '):'GPS маълумоти ҳали олинмаган'})()} · батафсил учун босинг</small>`;
const gpsBodyH=(v:GpsVehicle)=>`${(()=>{const km=v.kmLog||{},ds=Object.keys(km).sort().slice(-7),tot=ds.reduce((a,d)=>a+(+km[d]||0),0);return (v.gpsLat?row('Жойлашуви',`<a href="https://yandex.com/maps/?pt=${esc(v.gpsLon)},${esc(v.gpsLat)}&z=16&l=map" target="_blank" rel="noopener">Яндекс картада очиш</a>`,esc(gpsT(v.gpsTime)),+v.gpsSpeed!?esc(v.gpsSpeed)+' км/соат':'тўхтаган')+row('Координата','',esc(v.gpsLat)+', '+esc(v.gpsLon)):empty('GPS маълумоти ҳали олинмаган.'))+(+v.mileage!>0?row('Умумий пробег','',num(v.mileage!)+' км'):'')+(ds.length?row('Сўнгги '+ds.length+' кун пробеги','',num(Math.round(tot))+' км',ds.map(d=>d.slice(5).split('-').reverse().join('.')+': '+Math.round(km[d] as number)).join(', ')):'')+`<p>${v.gpsLat?`<button type="button" data-groute="${esc(v.id)}">🛣 Бугунги йўл</button> `:''}<button type="button" data-gps="1">🛰 GPS дан янгилаш</button></p>`})()}`;
function gpsData(v:GpsVehicle,part:string){const km=v.kmLog||{},yd=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10),yk=km[yd],ds=Object.keys(km).sort().slice(-7),tot=ds.reduce((a,d)=>a+(+km[d]||0),0);
 const sum=v.gpsLat?['📍 '+(t=>t.slice(8,10)+'.'+t.slice(5,7)+' '+t.slice(11))(gpsT(v.gpsTime)),+v.gpsSpeed!?v.gpsSpeed+' км/соат':'тўхтаган',yk!=null?'кеча '+num(Math.round(+yk))+' км':'',ds.length?ds.length+' кун: '+num(Math.round(tot))+' км':''].filter(Boolean).join(' · '):'GPS маълумоти ҳали олинмаган';
 return{part,id:String(v.id),sum,loc:v.gpsLat?{href:`https://yandex.com/maps/?pt=${v.gpsLon},${v.gpsLat}&z=16&l=map`,time:String(gpsT(v.gpsTime)),spd:+v.gpsSpeed!?v.gpsSpeed+' км/соат':'тўхтаган',lat:String(v.gpsLat),lon:String(v.gpsLon)}:null,
  km:+v.mileage!>0?num(v.mileage!):'',last:ds.length?{n:ds.length,tot:num(Math.round(tot)),list:ds.map(d=>d.slice(5).split('-').reverse().join('.')+': '+Math.round(km[d] as number)).join(', ')}:null}}
// END PART gps-display
// BEGIN PART oil-model
const k1c=(n:number|null|undefined)=>n==null?'k1n':n<=7?'k1r':n<=30?'k1y':'k1g';
const k1term=(v:GpsVehicle,k:string)=>vdv(v,k,v.id);
const k1n=(v:GpsVehicle,k:string)=>{const x=k1term(v,k);return x?dleft(x):null};
function oilCardMetrics(v:GpsVehicle){
 const last=+v.oilLastKm!>0?+v.oilLastKm!:0,target=+v.oilKm!>0?+v.oilKm!:last?last+OIL_STEP:0,current=+v.mileage!>0?vkm(v):0,left=target&&current?Math.round(target-current):null;
 const span=last&&target>last?target-last:OIL_STEP;return{last,target,current,left,fraction:left==null?0:Math.max(0,Math.min(1,left/span)),cls:left==null?'k1n':left<=0?'k1r':left<=REM_KM?'k1y':'k1g'}
}
const cvMoons=(v:GpsVehicle)=>[... [['licenseUntil','Лицензия'],['insuranceUntil','Суғурта'],['tintUntil','Тонировка']].map(([key,label])=>{const n=k1n(v,key);return{key,label,days:n,date:k1term(v,key)||'',cls:k1c(n)}}),(()=>{const x=oilCardMetrics(v);return{key:'oil',label:'Мой',days:null,date:'',cls:x.cls,km:x.left,fraction:x.fraction}})()];
function oilCardReadout(v:GpsVehicle){
 const x=oilCardMetrics(v),km=(n:number)=>n>0?num(n)+' км':'киритилмаган',date=(d:string|undefined)=>d?fdt(d):'киритилмаган',H=hist(v.id).filter(h=>!h.void&&h.type==='Мой алмаштириш'),O=ops().filter(o=>o.vehicle===v.id&&o.kind==='out'&&o.type==='Мой алмаштириш').sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const lastDate=v.oilLastDate||H[0]?.date||'',lastKm=x.last||(+(H.find(h=>h.date===lastDate)?.mileage!)||0);
 const exact=O.filter(o=>o.date===lastDate),linked=new Set(O.map(o=>o.hist).filter(Boolean)),legacy=H.filter(h=>h.date===lastDate&&!h.op&&!linked.has(h.id)&&+h.cost!>0);
 const history=H.map(h=>({date:date(h.date),km:km(+h.mileage!),cost:(linked.has(h.id)||O.some(o=>o.id===h.op))?'Харажат пастда':+h.cost!>0?num(+h.cost!)+' сўм':'киритилмаган',note:String(h.note||'')}));
 return{value:x.left==null?'—':num(Math.abs(x.left))+' км',status:x.left==null?'Маълумот етмайди':x.left<=0?'Алмаштириш вақти келган':'қолди',cls:x.cls,lastDate:date(lastDate),lastKm:km(lastKm),currentKm:km(x.current),nextKm:km(x.target),nextDate:date(v.oilDate),lastCost:exact.length?num(sum(exact))+' сўм':legacy.length===1?num(+legacy[0].cost!)+' сўм (тарих)':'киритилмаган',history,expenses:O.map(o=>({date:date(o.date),cost:num(o.amount)+' сўм',note:String(o.note||'')}))}
}
// END PART oil-model
// BEGIN PART gps-compact
function k1gps(v:GpsVehicle){if(!GPSK[v.id])return'';const km=v.kmLog||{},tk=km[today],yd=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10),yk=km[yd],t=v.gpsTime?new Date(v.gpsTime):null,age=t&&!isNaN(t as unknown as number)?Math.round((Date.now()-t.getTime())/6e4):null;
 return `<section class="c k1gpsp" id="cvgpsk"><div class="k1map${v.gpsLat?'':' off'}"><i>📍</i></div><div class="k1gi"><b>${v.gpsLat?'Машина шу ерда':'GPS маълумоти ҳали олинмаган'}</b>${v.gpsTime?`<small>🕑 ${age!=null&&age>=0&&age<60?age+' дақиқа олдин':esc(gpsT(v.gpsTime))} янгиланди</small>`:''}<div class="k1gch"><span>${+v.gpsSpeed!?esc(v.gpsSpeed)+' км/соат':'тўхтаган'}</span>${tk!=null?`<span>Бугун ${num(Math.round(+tk))} км</span>`:''}${yk!=null?`<span>Кеча ${num(Math.round(+yk))} км</span>`:''}</div></div><div class="k1gb">${v.gpsLat?`<a class="k1gbtn" href="https://yandex.com/maps/?pt=${esc(v.gpsLon)},${esc(v.gpsLat)}&z=16&l=map" target="_blank" rel="noopener">🗺 Харитада очиш</a>`:''}<button type="button" class="k1gbtn" data-scroll="cvgps">Батафсил</button></div></section>`}
// END PART gps-compact
// BEGIN PART gps-distance
const gpsSince=(v:GpsVehicle)=>{const f=v.gpsFrom;if(!f)return'';const kl=v.kmLog||{},tot=Math.max(0,Math.round(((tkDay(today) as unknown as number)-(tkDay(f) as unknown as number))/864e5)),ds=Object.keys(kl).filter(d=>d>=f&&d<today),k=ds.reduce((a,d)=>a+(+kl[d]||0),0);return `<br><small>🛰 GPS бўйича ${esc(f)} дан бери: ${ds.length?num(Math.round(k))+' км':'ҳали ҳисобланмаган'}${ds.length<tot?` (${ds.length}/${tot} кун ҳисобланган, «GPS дан янгилаш» ни босинг)`:''}</small>`};
const yKm=(v:GpsVehicle)=>{const d=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10),k=v.kmLog&&v.kmLog[d];return k!=null?`<br><small>Кеча ${num(Math.round(+k))} км юрди</small>`:''};
// END PART gps-distance
// BEGIN PART gps-odometer
const gTodayKm=(v:GpsVehicle)=>{const L=GLIVE[v.id];return L&&L.d===today?L.km:(v.gpsToday&&v.gpsToday.d===today?+v.gpsToday.km||0:null)};
function vkm(v:GpsVehicle){const m=+v.mileage!||0;if(!(m>0))return 0;if(!(v.odoDate&&+v.odoKm!>0)||v.odoDate>=today)return m;const kl=v.kmLog||{};let gap=0;for(const d in kl)if(d>v.odoDate&&d<today)gap+=+kl[d]||0;return Math.round(m+gap+(gTodayKm(v)||0))}
function ltd(v:GpsVehicle){const k=gTodayKm(v);if(k==null)return '';const L=GLIVE[v.id],at=L&&L.at?new Date(L.at):v.gpsToday&&v.gpsToday.at?new Date(v.gpsToday.at):null,hm=at&&!isNaN(at as unknown as number)?new Date(at.getTime()+5*36e5).toISOString().slice(11,16):'';return `<br><small>🛰 Бугун ${(Math.round(k*10)/10).toLocaleString('ru-RU')} км юрди${hm?' · '+hm+' да янгиланди':''}</small>`}
const odoLine=(v:GpsVehicle)=>{const m=vkm(v),b=+v.buyKm!||0;return m>0?`<p class="odo"><b>🛣 Умумий пробег: <span data-lkm="${esc(v.id)}">${num(m)} км</span></b>${b>0&&m>=b?` <small>· олингандан бери ${num(m-b)} км юрган</small>`:''}${gpsSince(v)}<span data-ltd="${esc(v.id)}">${ltd(v)}</span>${yKm(v)}</p>`:`<p class="odo"><small>Пробег киритилмаган</small></p>`};
// END PART gps-odometer
// BEGIN PART gps-watcher-view
function gpsWatchData(){
 const me=profMe()||{},owner=me.role==='owner';
 const head=`Бу саҳифа очиқ турган телефон ҳар дақиқада ҳамма машиналарни текширади. Тезлик ${GW.limit} км/с дан ошса, ҳайдовчига ва сизга вақти, кўчаси ва тезлиги билан хабар боради. Битта машина учун ${GW.gap} дақиқада бир марта.`;
 if(!owner)return{owner,head};
 const ago=(t:number)=>{const m=Math.round((Date.now()-t)/60e3);return m<1?'ҳозиргина':m+' дақиқа олдин'};
 const status=GW.on?`${GW.last?'Охирги текширув: '+ago(GW.last):'Биринчи текширув кетяпти…'} · ${GW.checks} марта текширилди · ${GW.alerts} та огоҳлантириш`:'Ёқиш учун пастдаги тугмани босинг.';
 return{owner,head,on:GW.on,status,error:GW.err?String(GW.err):'',logs:GW.log.map(l=>({car:String(l.car??''),kmh:String(l.kmh),time:new Date(l.t+5*36e5).toISOString().slice(11,16),street:l.street?String(l.street):'',result:l.skip==='gap'?'олдинроқ юборилган':l.drv?'✅ ҳайдовчига кетди':'🤖 ҳайдовчига кетмади'}))}
}
// END PART gps-watcher-view
