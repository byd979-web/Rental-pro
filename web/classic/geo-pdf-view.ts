// Typed existing PDF composition and GPS presentation. No changes to operations or external calls.
type GeoNum = number|string;
type GeoPoint = {latitude:number;longitude:number;speed:GeoNum;deviceTime:string};
type GeoVehicle = {id:string;void?:boolean;name:string;plate:string;gpsLat:number;gpsLon:number;gpsTime:string;gpsSpeed:GeoNum;mileage:GeoNum;kmLog?:Record<string,number>;buyPrice:GeoNum;oilKm:GeoNum;oilDate?:string;insuranceUntil?:string;inspectionUntil?:string;tintUntil?:string;licenseUntil?:string;[key:string]:unknown};
type GeoGpsVehicle = {vehicleId:string};
type GeoPair = {x:GeoGpsVehicle;v:GeoVehicle};
type GeoLogin = {pairs:GeoPair[];wait:()=>Promise<unknown>;tok:string;call:(p:string,m:string,tok:string,body?:unknown)=>Promise<{counters?:{mileage?:number}}|null>;msgs:(v:GeoGpsVehicle,from:Date,to:Date)=>Promise<GeoPoint[]>};
type GeoOp={date:string;kind:string;type:string;amount:GeoNum;vehicle?:string;capex?:boolean;note?:unknown};
type GeoRent={id:string;vehicle:string;tenant:string;phone:string;from:string;void?:boolean};
type GeoContract={tenant:string;phone:string;property:string;void?:boolean;[key:string]:unknown};
type GeoProperty={name?:string;void?:boolean};
type GeoDriver={name:string;licenseUntil:string;void?:boolean};
type GeoFine={date:string;vehicle:string;needsCheck?:boolean;amount:GeoNum;place?:string;note?:string;void?:boolean;paid?:boolean};
type GeoDebt={who:string;phone:string;what:string;amt:number;u?:number;days:number};
type GeoAlert={what:string;who:string;d:string};
type GeoPdfCar={name:string;plate:string;busy:boolean;driver:string;gps:boolean;km:number[];maxSp:number[];first:string[];last:string[];odo:number;oilKm:number;oilDate?:string;ins?:string;lia?:string;proxy?:string;insp?:string;tint?:string;lic?:string;inc:number;out:number;ops:GeoOp[];buy:number;capex:number;cost:number;incAll:number;outAll:number;roi:number|null};
type GeoPdfData={from:string;to:string;days:string[];today:string;rate:number;props:number;vehicles:GeoPdfCar[];debts:GeoDebt[];fines:{veh:string;date:string;who:string;amt:number;place:string}[];alerts:GeoAlert[]};
type GeoPdfModule={makePdf:(data:GeoPdfData,progress:(i:number,n:number)=>void)=>Promise<ArrayBuffer|Uint8Array>};
type GeoDownload={save:(data:{filename:string;data:ArrayBuffer|Uint8Array})=>Promise<{bot?:boolean}|null>};
type GeoMapObject={geometry?:{getBounds:()=>unknown}};
type GeoMap={geoObjects:{add:(p:GeoMapObject)=>void;getBounds:()=>unknown};setBounds:(b:unknown,o:unknown)=>void;setZoom:(n:number)=>void};
declare const ymaps:{Map:new(id:string,opt:unknown)=>GeoMap;Placemark:new(point:number[],data:unknown,opt:unknown)=>GeoMapObject;Polyline:new(points:number[][],data:unknown,opt:unknown)=>GeoMapObject & {geometry:{getBounds:()=>unknown}}};
interface Window {RPPdfModule?:GeoPdfModule;RPR?:{has:(s:string)=>boolean};claude?:{use:(k:string)=>Promise<GeoDownload|null>}}
declare const RPR:{has:(s:string)=>boolean};
declare const GW:{limit:number;gap:number;on:boolean;last:number;checks:number;alerts:number;err:string;log:{car:string;kmh:number;t:number;street?:string;skip?:string;drv?:boolean}[]};
declare const D:{properties:Record<string,GeoProperty>},today:string,VD:[string,string][];
declare function esc(x:unknown):string;
declare function msg(x:string,quiet?:boolean):void;
declare function profMe():{role?:string}|null;
declare function card(t:string,s:string):string;
declare function empty(t:string):string;
declare function list(k:'vehicles'):GeoVehicle[];
declare function list(k:'rentals'):GeoRent[];
declare function list(k:'contracts'):GeoContract[];
declare function list(k:'drivers'):GeoDriver[];
declare function list(k:'properties'):GeoProperty[];
declare function list(k:'fines'):GeoFine[];
declare function ops():GeoOp[];
declare function gpsLogin():Promise<GeoLogin>;
declare function leaflet():Promise<unknown>;
declare function gpsT(s:string):string;
declare function vname(id:string):string;
declare function save(k:string,id:string,data:unknown,auto?:boolean):Promise<unknown>;
declare function isIn(o:GeoOp):boolean;
declare function assignedNow(r:GeoRent):boolean;
declare function vdv(v:GeoVehicle,k:string,id?:string):string|undefined;
declare function state(c:GeoContract):{debt:number;days:number};
declare function rdebt(r:GeoRent):number;
declare function rate(d:string):number;
declare function fineWho(f:GeoFine):string;
// BEGIN PART geo-distance-view
const hav=(a:GeoPoint,b:GeoPoint)=>{const r=Math.PI/180,dl=(b.latitude-a.latitude)*r,dn=(b.longitude-a.longitude)*r,s=Math.sin(dl/2)**2+Math.cos(a.latitude*r)*Math.cos(b.latitude*r)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.sqrt(s))};
const trackKm=(ms:GeoPoint[])=>{let k=0;for(let i=1;i<ms.length;i++){const d=hav(ms[i-1],ms[i]);if(d<30)k+=d}return k};
const tkDay=(d:string)=>new Date(d+'T00:00:00+05:00');
function gpsOverlay(title:string,html:string,after?:()=>void){let o=document.getElementById('gpso');if(!o){o=document.createElement('div');o.id='gpso';o.style.cssText='position:fixed;inset:0;z-index:90;background:#05152A;color:#eef3ff;display:flex;flex-direction:column';document.body.appendChild(o)}
 o.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px"><b>${esc(title)}</b><button type="button" id="gpsx" style="width:auto;padding:8px 14px">✕ Ёпиш</button></div><div id="gpsb" style="flex:1;overflow:auto;padding:0 12px 12px">${html}</div>`;
 document.getElementById('gpsx')!.onclick=()=>o!.remove();if(after)after()}
// END PART geo-distance-view
// BEGIN PART geo-error-view
const gpsErr=(e:unknown)=>msg('GPS: '+((e&&(e as {message?:string}).message)||'хато')+'.');
// END PART geo-error-view
// BEGIN PART geo-watch-view
function gpsWatchPage(){return window.RPR&&RPR.has('gpswatch')?'<div data-rpr="gpswatch" style="display:contents"></div>':gpsWatchPageH()}
function gpsWatchPageH(){
 const me=profMe()||{},own=me.role==='owner';
 const head=`<h1>📡 GPS кузатувчи</h1><p class="muted">Бу саҳифа очиқ турган телефон ҳар дақиқада ҳамма машиналарни текширади. Тезлик ${GW.limit} км/с дан ошса, ҳайдовчига ва сизга вақти, кўчаси ва тезлиги билан хабар боради. Битта машина учун ${GW.gap} дақиқада бир марта.</p>`;
 if(!own)return head+empty('Кузатувчини фақат бош админ ёқа олади.');
 const ago=(t:number)=>{const m=Math.round((Date.now()-t)/60e3);return m<1?'ҳозиргина':m+' дақиқа олдин'};
 const st=GW.on?card('🟢 Кузатувчи ишлаяпти',`<small class="gw-sm">${GW.last?'Охирги текширув: '+ago(GW.last):'Биринчи текширув кетяпти…'} · ${GW.checks} марта текширилди · ${GW.alerts} та огоҳлантириш</small>`)
  :card('⚪ Кузатувчи ўчиқ','<small class="gw-sm">Ёқиш учун пастдаги тугмани босинг.</small>');
 const er=GW.err?`<p class="gw-err">⚠️ ${esc(GW.err)}</p>`:'';
 const btn=GW.on?`<p><button type="button" data-gw="stop">⏹ Тўхтатиш</button></p>`:`<p><button type="button" class="p" data-gw="start">▶️ Бошлаш</button></p>`;
 const tips=`<details class="c gw-how"><summary>📱 Қандай телефонда ва қандай қилиб?</summary><ol><li>Телефонни зарядга улаб, Wi-Fi'га уланг.</li><li>Chrome'да Rental Pro'ни очиб, шу саҳифада «▶️ Бошлаш»ни босинг.</li><li>Телефон созламаларида Chrome учун «батареяни тежаш»ни ўчиринг.</li><li>Бошқа илова очманг ва Chrome'ни ёпманг: экран ўзи ўчмайди.</li></ol><p class="muted">Кузатувчи 10 дақиқа жим қолса, сизга Telegram'да «📡 жим турибди» деб хабар келади.</p></details>`;
 const log=GW.log.length?card('Охирги огоҳлантиришлар',GW.log.map(l=>`<div class="gw-row"><b>${esc(l.car)}</b> · ${l.kmh} км/с<small>${new Date(l.t+5*36e5).toISOString().slice(11,16)}${l.street?' · '+esc(l.street):''} · ${l.skip==='gap'?'олдинроқ юборилган':l.drv?'✅ ҳайдовчига кетди':'🤖 ҳайдовчига кетмади'}</small></div>`).join('')):'';
 return head+st+er+btn+tips+log}
// END PART geo-watch-view
// BEGIN PART geo-pdf-report
let pdfModuleLoading:Promise<GeoPdfModule>|null=null;
function loadPdfModule(){
 if(window.RPPdfModule)return Promise.resolve(window.RPPdfModule);
 if(pdfModuleLoading)return pdfModuleLoading;
 pdfModuleLoading=new Promise<GeoPdfModule>((resolve,reject)=>{
  const script=document.createElement('script');script.type='module';script.src='./pdf.js?v405';
  script.onload=()=>{if(window.RPPdfModule)resolve(window.RPPdfModule);else{script.remove();reject(new Error('PDF модули юкланмади'))}};
  script.onerror=()=>{script.remove();reject(new Error('PDF модули юкланмади'))};
  document.head.appendChild(script)
 }).catch(e=>{pdfModuleLoading=null;throw e});
 return pdfModuleLoading
}
function pdfAsk(){
 const mo=today.slice(0,8)+'01';
 gpsOverlay('📄 PDF ҳисобот',`<p>Даврни танланг (кўпи билан 31 кун). Ҳар бир машина учун кунлик юрган масофа (GPS), мой, ҳужжатлар, кирим-чиқим ва қарзлар PDF'га чиқади.</p>
 <p><label>Бошланиш<br><input type="date" id="pdf-f" value="${today}" max="${today}"></label></p><p><label>Тугаш<br><input type="date" id="pdf-t" value="${today}" max="${today}"></label></p>
 <p><button type="button" class="p" id="pdf-d">Бугун</button> <button type="button" class="p" id="pdf-w">7 кун</button> <button type="button" class="p" id="pdf-m">Шу ой</button></p>
 <p><button type="button" class="p" id="pdf-go" style="font-size:16px;padding:12px 18px">📄 PDF яратиш</button></p><p id="pdf-st"></p>`,()=>{
  const f=document.getElementById('pdf-f') as HTMLInputElement,t=document.getElementById('pdf-t') as HTMLInputElement,ago=(n:number)=>new Date(tkDay(today).getTime()-n*864e5+5*3600e3).toISOString().slice(0,10);
  document.getElementById('pdf-d')!.onclick=()=>{f.value=t.value=today};document.getElementById('pdf-w')!.onclick=()=>{f.value=ago(6);t.value=today};document.getElementById('pdf-m')!.onclick=()=>{f.value=mo;t.value=today};
  document.getElementById('pdf-go')!.onclick=()=>pdfRun(f.value,t.value)})
}
async function pdfRun(from:string,to:string){
 const st=document.getElementById('pdf-st'),say=(t:string)=>{if(st)st.textContent=t};
 try{
  if(!from||!to||from>to)return say('Санани тўғри танланг.');
  const days=[];for(let t=tkDay(from).getTime(),e=tkDay(to).getTime();t<=e&&days.length<40;t+=864e5)days.push(new Date(t+5*3600e3).toISOString().slice(0,10));
  if(days.length>31)return say('Давр 31 кундан ошмасин.');
  say('GPS га уланмоқда…');
  let g:GeoLogin|null=null,gerr='';try{g=await gpsLogin()}catch(e){gerr=((e&&(e as {message?:string}).message)||'хато') as string}
  const V=list('vehicles').filter(v=>!v.void),O=ops(),R=list('rentals').filter(r=>!r.void),vs:GeoPdfCar[]=[];
  const hm=(s:string)=>new Date(new Date(s).getTime()+5*3600e3).toISOString().slice(11,16);
  let k=0;
  for(const v of V){
   k++;const pr=g&&g.pairs.find(p=>p.v.id===v.id),km:number[]=[],maxSp:number[]=[],first:string[]=[],last:string[]=[];let odo=+v.mileage||0;
   if(pr){
    say(`GPS: ${vname(v.id)} (${k}/${V.length})…`);
    try{await g!.wait();const dd=await g!.call('/vehicles/'+pr.x.vehicleId,'GET',g!.tok);const m=dd&&dd.counters&&dd.counters.mileage;if(typeof m==='number'&&m>0)odo=Math.round(m/1000)}catch{}
    for(let i=0;i<days.length;i++){
     say(`GPS: ${vname(v.id)} · ${days[i].slice(5)} (${k}/${V.length})`);
     const a=tkDay(days[i]),b=new Date(Math.min(a.getTime()+864e5,Date.now()));
     if(a>b){km.push(0);maxSp.push(0);first.push('');last.push('');continue}
     const ms=await g!.msgs(pr.x,a,b),mv=ms.filter(q=>(+q.speed||0)>3);
     km.push(trackKm(ms));maxSp.push(Math.max(0,...ms.map(q=>+q.speed||0)));first.push(mv.length?hm(mv[0].deviceTime):'');last.push(mv.length?hm(mv[mv.length-1].deviceTime):'');
    }
   }else days.forEach(()=>{km.push(0);maxSp.push(0);first.push('');last.push('')});
   if(pr){try{const kl={...(v.kmLog||{})};days.forEach((dd,i)=>{if(dd<today)kl[dd]=Math.round(km[i]*10)/10});const keep=Object.keys(kl).sort().slice(-62),nk:Record<string,number>={};keep.forEach(x=>nk[x]=kl[x]);await save('vehicles',v.id,{...v,kmLog:nk},true)}catch{}}
   const o=O.filter(x=>x.vehicle===v.id),op=o.filter(x=>x.date>=from&&x.date<=to).sort((a,b)=>b.date.localeCompare(a.date));
   const sm=(a:GeoOp[])=>a.reduce((s,x)=>s+(+x.amount||0),0),incAll=sm(o.filter(isIn)),capx=sm(o.filter(x=>x.kind==='out'&&x.capex)),outAll=sm(o.filter(x=>x.kind==='out'&&!x.capex)),buy=+v.buyPrice||0,cost=buy+capx;
   const rr=R.find(r=>r.vehicle===v.id&&assignedNow(r));
   vs.push({name:v.name||'',plate:v.plate||'',busy:!!rr,driver:rr?rr.tenant:'',gps:!!pr,km,maxSp,first,last,odo,oilKm:+v.oilKm||0,oilDate:v.oilDate,ins:v.insuranceUntil,lia:vdv(v,'liabilityUntil',v.id),proxy:vdv(v,'proxyUntil',v.id),insp:v.inspectionUntil,tint:v.tintUntil,lic:v.licenseUntil,
    inc:sm(op.filter(isIn)),out:sm(op.filter(x=>x.kind==='out'&&!x.capex)),ops:op,buy,capex:capx,cost,incAll,outAll,roi:cost?(incAll-outAll)/cost:null});
  }
  const debts:GeoDebt[]=[];list('contracts').filter(c=>!c.void).forEach(c=>{const s=state(c);if(s.debt>0)debts.push({who:c.tenant,phone:c.phone,what:(D.properties[c.property]||{}).name||'',amt:s.debt,u:1,days:s.days})});
  R.forEach(r=>{const x=rdebt(r);if(x>0)debts.push({who:r.tenant,phone:r.phone,what:vname(r.vehicle),amt:x,days:Math.max(0,Math.round((Date.parse(today)-Date.parse(r.from))/864e5))})});
  debts.sort((a,b)=>(a.u||0)-(b.u||0)||b.amt-a.amt);
  const alerts:GeoAlert[]=[];for(const v of V)for(const[kk,l]of VD)if(vdv(v,kk))alerts.push({what:l,who:vname(v.id),d:v[kk] as string});
  list('drivers').filter(d=>d.licenseUntil&&!d.void).forEach(d=>alerts.push({what:'Ҳайдовчилик гувоҳномаси',who:d.name,d:d.licenseUntil}));
  alerts.sort((a,b)=>a.d.localeCompare(b.d));
  say('PDF чизилмоқда…');
  const{makePdf}=await loadPdfModule();
  const bytes=await makePdf({from,to,days,today,rate:rate(today)||0,props:list('properties').filter(p=>!p.void).length,vehicles:vs,debts,fines:list('fines').filter(x=>!x.void&&!x.paid).map(x=>({veh:vname(x.vehicle),date:x.date,who:x.needsCheck?'⚠️ текшириш керак':fineWho(x),amt:+x.amount||0,place:x.place||x.note||''})).sort((p,q)=>q.date.localeCompare(p.date)),alerts:alerts.slice(0,16)},(i,n)=>say(`PDF саҳифа ${i}/${n}…`));
  const dl=await window.claude?.use('downloads');if(!dl)throw new Error('юклаш йўқ');
  const sv=await dl.save({filename:`rent-manzul-${from}${to!==from?'_'+to:''}.pdf`,data:bytes});
  say((sv&&sv.bot?'✅ PDF Telegram ботга юборилди.':'Тайёр.')+(gerr?' GPS уланмади ('+gerr+'), км маълумоти йўқ.':''));
 }catch(e){console.error(e);say('PDF хато: '+((e&&(e as {message?:string}).message)||'')) }
}
async function gpsMap(){
 try{
  const V=list('vehicles').filter(v=>!v.void&&v.gpsLat);
  if(!V.length)return msg('Аввал «🛰 GPS дан янгилаш» ни босинг.');
  await leaflet();
  gpsOverlay('Машиналар харитада','<div id="gpsmap" style="height:calc(100vh - 80px);border-radius:12px;overflow:hidden"></div>',()=>{
   const m=new ymaps.Map('gpsmap',{center:[V[0].gpsLat,V[0].gpsLon],zoom:12,controls:['zoomControl','typeSelector','fullscreenControl']});
   V.forEach(v=>m.geoObjects.add(new ymaps.Placemark([v.gpsLat,v.gpsLon],{hintContent:vname(v.id),balloonContent:`<b>${esc(vname(v.id))}</b><br>${esc(gpsT(v.gpsTime))}<br>${+v.gpsSpeed?esc(v.gpsSpeed)+' км/с':'тўхтаган'}`},{preset:'islands#blueAutoIcon'})));
   if(V.length>1)m.setBounds(m.geoObjects.getBounds(),{checkZoomRange:true,zoomMargin:40});else m.setZoom(15)})
 }catch(e){gpsErr(e)}
}
async function gpsRoute(vid:string){
 try{
  msg('Бугунги йўл олинмоқда…',true);
  const g=await gpsLogin(),p=g.pairs.find(q=>q.v.id===vid);if(!p)return msg('Бу машина GPS рўйхатида топилмади.');
  const ms=await g.msgs(p.x,tkDay(today),new Date());
  if(ms.length<2)return msg('Бугун ҳали ҳаракат йўқ.',true);
  await leaflet();const km=trackKm(ms),mx=Math.max(0,...ms.map(q=>+q.speed||0));
  gpsOverlay(vname(vid)+' · бугунги йўл',`<p><a href="https://yandex.com/maps/?pt=${ms[ms.length-1].longitude},${ms[ms.length-1].latitude}&z=16&l=map" target="_blank" rel="noopener">📍 Ҳозирги жойи Яндекс картада</a><br>Юрилган: <b>${km.toFixed(1)} км</b> · энг юқори тезлик: <b>${Math.round(mx)} км/с</b> · нуқталар: ${ms.length}</p><div id="gpsmap" style="height:calc(100vh - 150px);border-radius:12px;overflow:hidden"></div>`,()=>{
   const pts=ms.map(q=>[q.latitude,q.longitude]),m=new ymaps.Map('gpsmap',{center:pts[0],zoom:13,controls:['zoomControl','typeSelector','fullscreenControl']});
   const pl=new ymaps.Polyline(pts,{},{strokeColor:'#f1a33c',strokeWidth:5});m.geoObjects.add(pl);
   m.geoObjects.add(new ymaps.Placemark(pts[0],{hintContent:'Бошланиш'},{preset:'islands#greenDotIcon'}));m.geoObjects.add(new ymaps.Placemark(pts[pts.length-1],{hintContent:'Ҳозир'},{preset:'islands#redAutoIcon'}));
   m.setBounds(pl.geometry.getBounds(),{checkZoomRange:true,zoomMargin:30})});
  msg('',true);
 }catch(e){gpsErr(e)}
}
async function gpsWeek(){
 try{
  msg('7 кунлик пробег ҳисобланмоқда (1–2 дақиқа)…',true);
  const g=await gpsLogin(),days=[];for(let i=6;i>=0;i--)days.push(new Date(tkDay(today).getTime()-i*864e5));
  const rows=[];
  for(const p of g.pairs){const cells:number[]=[];let tot=0;
   for(const d of days){const ms=await g.msgs(p.x,d,new Date(Math.min(d.getTime()+864e5,Date.now())));const k=trackKm(ms);tot+=k;cells.push(k)}
   try{const kl={...(p.v.kmLog||{})};days.forEach((d,i)=>{const k=new Date(d.getTime()+5*3600e3).toISOString().slice(0,10);if(k<today)kl[k]=Math.round(cells[i]*10)/10});const keep=Object.keys(kl).sort().slice(-62),nk:Record<string,number>={};keep.forEach(x=>nk[x]=kl[x]);await save('vehicles',p.v.id,{...p.v,kmLog:nk},true)}catch{}
   rows.push({v:p.v,cells,tot})}
  const hd=days.map(d=>new Date(d.getTime()+5*3600e3).toISOString().slice(5,10));
  gpsOverlay('7 кунлик пробег (км)',`<table style="width:100%;border-collapse:collapse;font-size:14px"><tr><th align="left">Машина</th>${hd.map(h=>`<th>${h}</th>`).join('')}<th>Жами</th></tr>${rows.map(r=>`<tr style="border-top:1px solid #ffffff22"><td>${esc(vname(r.v.id))}</td>${r.cells.map(c=>`<td align="right">${c?c.toFixed(0):'–'}</td>`).join('')}<td align="right"><b>${r.tot.toFixed(0)}</b></td></tr>`).join('')}</table>`);
  msg('',true);
 }catch(e){gpsErr(e)}
}
// END PART geo-pdf-report
