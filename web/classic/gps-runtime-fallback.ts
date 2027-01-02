
type GPSVehicle={id:string;void?:boolean;plate?:string;gpsLat?:number|string;gpsLon?:number|string;gpsTime?:string;gpsSpeed?:number|string;gpsAlertAt?:number|string;gpsToday?:{d:string;km:number;at:string};gpsFrom?:string;odoDate?:string;odoKm?:number|string;mileage?:number|string;kmLog?:Record<string,number>};
type GPSRemoteVehicle={name:string;vehicleId:string|number};type GPSMessage={latitude:number|string;longitude:number|string;deviceTime:string;speed:number|string};type GPSPair={x:GPSRemoteVehicle;v:GPSVehicle};
type GPSConnection={call:(p:string,m:string,tok:string,body:unknown)=>Promise<unknown>;wait:()=>Promise<unknown>;tok:string;pairs:GPSPair[];arr:GPSRemoteVehicle[];msgs:(x:GPSRemoteVehicle,from:Date,to:Date)=>Promise<GPSMessage[]>};
type GPSProviderResult={AuthId?:string;authId?:string;items?:GPSRemoteVehicle[]|GPSMessage[];vehicles?:GPSRemoteVehicle[];messages?:GPSMessage[]};
type GPSWatchResponse={error?:string;ok?:boolean;skip?:string;driver_sent?:number;limit?:number;gap?:number};
type GPSWatch={on:boolean;busy:boolean;g:GPSConnection|null;gAt:number;last:number;checks:number;alerts:number;limit:number;gap:number;lastPt:Record<string,number>;cool:Record<string,number>;log:{t:number;car:string;kmh:number;street:string;drv:boolean;skip:string}[];err:string;wake:WakeLockSentinel|null;tmr:number|null};
type GPSLive={d:string;km:number;last:GPSMessage|null;from:Date;saved:string|null;at?:number};
declare const RPDB:{sb:{auth:{getSession():Promise<{data:{session:{access_token:string}|null}}>}}},RP_CONFIG:{url:string;key:string},D:{vehicles:Record<string,GPSVehicle>},GLIVE:Record<string,GPSLive>,today:string;declare let page:string,vsel:string,ready:boolean;
interface Window{RPDB?:typeof RPDB}declare function list(k:'vehicles'):GPSVehicle[];declare function list(k:'rentals'):unknown[];declare function norm(s:unknown):string;declare function vname(id:string):string;declare function msg(t:string,success?:boolean):void;declare function render():void;declare function renderSoon():void;declare function formBusy():boolean;declare function holdRender<T>(f:()=>Promise<T>):Promise<T>;declare function carKind(v:GPSVehicle,r:unknown[]):string;declare function save(t:'vehicles',id:string,v:GPSVehicle,auto:boolean):Promise<unknown>;declare function gpsErr(e:unknown):void;declare function tkDay(d:string):Date;declare function trackKm(ms:GPSMessage[]):number;declare function vkm(v:GPSVehicle):number;declare function ltd(v:GPSVehicle):string;declare function num(n:number):string;declare function esc(x:unknown):string;declare function gpsOverlay(t:string,h:string):void;
// BEGIN PART fallback-gps-login
async function gpsLogin(){
 const{data:{session}}=await RPDB.sb.auth.getSession();if(!session)throw new Error('аввал киринг');
 const c=await(await fetch(RP_CONFIG.url+'/functions/v1/rp-glonass',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session!.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({creds:1})})).json();
 if(!c.login)throw new Error(c.error==='owner_only'?'GPS ни фақат ҳисобот ҳуқуқи бор ходимлар ишлата олади':'GPS ҳали уланмаган');
 const call=async(p:string,m:string,tok:string,body:unknown)=>{const r=await fetch(c.base+p,{method:m,headers:{'content-type':'application/json',...(tok?{'X-Auth':tok}:{})},body:body?JSON.stringify(body):undefined});return r.json().catch(()=>null) as Promise<GPSProviderResult|GPSRemoteVehicle[]|GPSMessage[]|null>};
 const wait=()=>new Promise(r=>setTimeout(r,1100));
 const a=await call('/auth/login','POST','',{login:c.login,password:c.password});
 const tok=a&&((a as GPSProviderResult).AuthId||(a as GPSProviderResult).authId);if(!tok)throw new Error('логин қабул қилинмади');
 await wait();const L=await call('/vehicles/find','POST',tok,{});
 const arr=(Array.isArray(L)?L:(L&&(L.items||L.vehicles))||[]) as GPSRemoteVehicle[];
 const V=list('vehicles').filter(v=>!v.void&&v.plate);
 const pairs=arr.map(x=>({x,v:V.find(v=>norm(x.name).includes(norm(v.plate)))})).filter(p=>p.v) as GPSPair[];
 const msgs=async(x:GPSRemoteVehicle,from:Date,to:Date)=>{await wait();const m=await call('/terminalMessages','POST',tok,{vehicleId:x.vehicleId,from:from.toISOString(),to:to.toISOString()});return((Array.isArray(m)?m:(m&&(m.items||m.messages))||[]) as GPSMessage[]).filter(q=>q.latitude!=null).sort((p,q)=>String(p.deviceTime).localeCompare(String(q.deviceTime)))};
 return{call,wait,tok,pairs,arr,msgs};
}
// END PART fallback-gps-login
// BEGIN PART fallback-gps-watch
const GW:GPSWatch={on:false,busy:false,g:null,gAt:0,last:0,checks:0,alerts:0,limit:100,gap:15,lastPt:{},cool:{},log:[],err:'',wake:null,tmr:null};
async function gwCall(body:unknown){const{data:{session}}=await RPDB.sb.auth.getSession();if(!session)throw new Error('аввал киринг');
 const r=await fetch(RP_CONFIG.url+'/functions/v1/rp-gpswatch',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session!.access_token,apikey:RP_CONFIG.key},body:JSON.stringify(body)});
 const j=await r.json().catch(()=>({}));if(j.error==='owner_only')throw new Error('кузатувчини фақат бош админ ишлата олади');return j as GPSWatchResponse}
async function gwStreet(lat:number|string,lon:number|string){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=uz,ru&lat=${(+lat).toFixed(6)}&lon=${(+lon).toFixed(6)}`);const a=(((await r.json())||{}).address||{}) as Record<string,string>;
 return [a.road||a.pedestrian,a.neighbourhood||a.suburb||a.city_district,a.city||a.town||a.village].filter(Boolean).filter((x,i,A)=>A.indexOf(x)===i).slice(0,2).join(', ')}catch(e){return ''}}
async function gwWake(){try{if(GW.on&&!document.hidden&&'wakeLock'in navigator&&!GW.wake){GW.wake=await navigator.wakeLock.request('screen');GW.wake.addEventListener('release',()=>{GW.wake=null})}}catch(e){GW.wake=null}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&GW.on){gwWake();gwTick()}});
async function gwTick(){
 if(!GW.on||GW.busy||!window.RPDB||!RPDB.sb)return;GW.busy=true;
 try{
  if(!GW.g||Date.now()-GW.gAt>15*60e3){GW.g=await gpsLogin();GW.gAt=Date.now()}
  const now=new Date();
  for(const{x,v}of GW.g.pairs){
   const from=GW.lastPt[v.id]?new Date(GW.lastPt[v.id]+1000):new Date((now as unknown as number)-3*60e3);
   const ms=await GW.g.msgs(x,from,now);if(ms.length)GW.lastPt[v.id]=Date.parse(ms[ms.length-1].deviceTime)||GW.lastPt[v.id];
   const hi=ms.filter(q=>(+q.speed||0)>GW.limit);if(!hi.length||Date.now()-(GW.cool[v.id]||0)<GW.gap*60e3)continue;
   const top=hi.reduce((a,b)=>(+b.speed||0)>(+a.speed||0)?b:a);
   const street=await gwStreet(top.latitude,top.longitude);
   const r=await gwCall({speed:{vehicle:v.id,kmh:Math.round(+top.speed),lat:top.latitude,lon:top.longitude,time:top.deviceTime,street}});
   GW.cool[v.id]=Date.now();
   if(r.ok||r.skip==='gap'){if(r.ok)GW.alerts++;GW.log.unshift({t:Date.now(),car:vname(v.id),kmh:Math.round(+top.speed),street,drv:r.driver_sent!>0,skip:r.skip||''});GW.log=GW.log.slice(0,20)}
  }
  const b=await gwCall({beat:1});if(+b.limit!)GW.limit=+b.limit!;if(+b.gap!)GW.gap=+b.gap!;
  GW.checks++;GW.last=Date.now();GW.err='';
 }catch(e){GW.err=String(e&&(e as {message?:string}).message||'хато').slice(0,120);GW.g=null}
 finally{GW.busy=false;if(page==='gpswatch')render()}
}
function gwStart(){if(GW.on)return;GW.on=true;localStorage.setItem('rp-gpswatch','1');gwWake();clearInterval(GW.tmr!);GW.tmr=setInterval(gwTick,60e3);gwTick()}
function gwStop(){GW.on=false;localStorage.removeItem('rp-gpswatch');clearInterval(GW.tmr!);GW.tmr=null;try{GW.wake&&GW.wake.release()}catch(e){}GW.wake=null;gwCall({stop:1}).catch(()=>{});render()}
// END PART fallback-gps-watch
// BEGIN PART fallback-gps-sync
let gaBusy=false,gaLast=0,gaStop=false;
async function gpsSync(quiet:boolean){return holdRender(()=>gpsSync0(quiet))}
async function gpsSync0(quiet:boolean){
 if(gaBusy){if(!quiet)msg('GPS янгиланмоқда, бироз кутинг…',true);return}gaBusy=true;gaLast=Date.now();
 try{
  if(!quiet)msg('GPS га уланмоқда…',true);
  const g=await gpsLogin();let n=0;const miss=g.arr.filter(x=>!g.pairs.some(p=>p.x===x)).map(x=>String(x.name||x.vehicleId).slice(0,18)),alerts:string[]=[];
  for(const{x,v}of glOrder(g.pairs)){
   const now=new Date(),ms=await g.msgs(x,new Date((now as unknown as number)-12*3600e3),now);
   const last=ms[ms.length-1],upd:Partial<GPSVehicle>={};

   if(last){upd.gpsLat=last.latitude;upd.gpsLon=last.longitude;upd.gpsTime=last.deviceTime;upd.gpsSpeed=last.speed;
    const ageMin=((now as unknown as number)-(new Date(last.deviceTime) as unknown as number))/60000,hr=(now.getUTCHours()+5)%24,qa=Date.now()-(+v.gpsAlertAt!||0)>3*3600e3;
    const mx=Math.max(0,...ms.map(q=>+q.speed||0));
    // v291: тезлик огоҳлантиришини энди «📡 GPS кузатувчи» юборади (100 км/с, ҳайдовчига ва эгасига); кечаги «🌙 ҳаракатда» хабари ўчирилди
    if(qa&&(()=>{const la=+last.latitude,lo=+last.longitude;return la&&lo&&Math.hypot((la-41.3111)*111,(lo-69.2797)*83.5)>45})()){alerts.push(`🧭 ${vname(v.id)}: Тошкентдан ${Math.round(Math.hypot((+last.latitude-41.3111)*111,(+last.longitude-69.2797)*83.5))} км узоқда`)}
    else if(qa&&carKind(v,list('rentals'))==='rent'&&ms.length>3&&mx<3&&((now as unknown as number)-(new Date(ms[0].deviceTime) as unknown as number))>10*3600e3){alerts.push(`⏸ ${vname(v.id)}: ижарада, лекин 10 соатдан кўп жойидан қўзғалмаган`)}
    if(alerts.length&&alerts[alerts.length-1].includes(vname(v.id)))upd.gpsAlertAt=Date.now()}
   if(D.vehicles[v.id]&&Object.keys(upd).length)await save('vehicles',v.id,{...D.vehicles[v.id],...upd},true);n++;
  }
  if(!quiet)msg('Километр тўлдирилмоқда… иловани ёпманг',true);const nb=await kmBackfill(g,quiet?6:30,quiet?null:t=>msg(t+'. Иловани ёпманг',true));await odoApply(list('vehicles').filter(v=>!v.void&&v.plate));
  if(alerts.length){const{data:{session}}=await RPDB.sb.auth.getSession();fetch(RP_CONFIG.url+'/functions/v1/rp-glonass',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session!.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({alert:'🛰 GPS огоҳлантириш\n'+alerts.join('\n')})}).catch(()=>{})}
  if(quiet){glPaint();return}
  msg(`GPS янгиланди: ${n} та машина.${nb.did?' '+nb.did+' кун километри олинди.':''}${nb.rest?' Яна '+nb.rest+' кун етишмайди, яна босинг.':''}${alerts.length?' Огоҳлантириш: '+alerts.length+' та ботга юборилди.':''}${miss.length?' Мослашмади: '+miss.slice(0,4).join(', '):''}`,true);render();
 }catch(e){if(!quiet)return gpsErr(e);const m=String(e&&(e as {message?:string}).message||'');if(/ҳуқуқи|уланмаган|аввал киринг|логин/.test(m))gaStop=true;console.warn('gpsAuto',m)}
 finally{gaBusy=false}
}
// END PART fallback-gps-sync
// BEGIN PART fallback-gps-mileage
async function kmBackfill(g:GPSConnection,max:number,say?:((t:string)=>void)|null){ // odoDate дан кейинги кунлар бўйича етишмаган GPS километрни (энг эскисидан бошлаб) тўлдиради; ҳар 3 кунда сақлайди
 let left=max||12,did=0,rest=0;
 for(const pr of g.pairs){
  const v0=D.vehicles[pr.v.id];if(!v0||!v0.odoDate)continue;
  const kl={...(v0.kmLog||{})};let ch=0;
  const flush=async()=>{if(!ch)return;const keep=Object.keys(kl).sort().slice(-400),nk:Record<string,number>={};keep.forEach(x=>nk[x]=kl[x]);await save('vehicles',pr.v.id,{...D.vehicles[pr.v.id],kmLog:nk},true);ch=0};
  const st=(v0.gpsFrom&&v0.gpsFrom<=v0.odoDate)?v0.gpsFrom:null;for(let t=st?tkDay(st).getTime():tkDay(v0.odoDate).getTime()+864e5;;t+=864e5){
   const d=new Date(t+5*36e5).toISOString().slice(0,10);if(d>=today)break;
   if(kl[d]!=null)continue;
   if(left<=0){rest++;continue}
   if(say)say(`Километр: ${vname(pr.v.id)}, ${d} (${did+1}/${max})`);
   const a=tkDay(d),ms=await g.msgs(pr.x,a,new Date(a.getTime()+864e5));kl[d]=Math.round(trackKm(ms)*10)/10;ch++;left--;did++;
   if(ch>=3)await flush();
  }
  await flush();
 }
 return{did,rest};
}
let kmAutoRan=false,kmBusy=false;
async function autoKm(){kmBusy=true;try{return await holdRender(autoKm0)}finally{kmBusy=false}}
async function autoKm0(){ // кунига бир марта: охирги 3 кунлик километрни GPS дан олиб сақлайди (фақат бош админ телефонида ишлайди)
 if(kmAutoRan)return;kmAutoRan=true;
 try{
  if(localStorage.getItem('rp-kmauto')===today)return;
  const V=list('vehicles').filter(v=>!v.void&&v.plate);if(!V.length)return;
  const ds=[1,2,3].map(n=>new Date(tkDay(today).getTime()-n*864e5+5*3600e3).toISOString().slice(0,10));
  const g=await gpsLogin();
  for(const pr of g.pairs){
   const v=D.vehicles[pr.v.id];if(!v)continue;const kl={...(v.kmLog||{})};let ch=false;
   for(const d of ds){if(kl[d]!=null)continue;const a=tkDay(d),ms=await g.msgs(pr.x,a,new Date(a.getTime()+864e5));kl[d]=Math.round(trackKm(ms)*10)/10;ch=true}
   if(ch){const keep=Object.keys(kl).sort().slice(-400),nk:Record<string,number>={};keep.forEach(x=>nk[x]=kl[x]);await save('vehicles',v.id||pr.v.id,{...v,kmLog:nk},true)}
  }
  await kmBackfill(g,12);
  await odoApply(V);
  localStorage.setItem('rp-kmauto',today);
 }catch(e){console.warn('autoKm',e&&(e as {message?:string}).message)}
}
// GPS жонли: илова очиқ турганда ҳар дақиқада бугунги километр ва жой янгиланади (базага ҳар 10 дақиқада)
// v313: очиқ турган машина биринчи, кейин юраётганлар, кейин қолгани (GPS хизмати ҳар сўров орасида 1 сония кутишни талаб қилади)
const glOrder=(P:GPSPair[])=>{const k=(v:GPSVehicle)=>v.id===vsel&&page==='vehicles'?0:+(D.vehicles[v.id]||v).gpsSpeed!>0?1:2;return[...P].sort((a,b)=>k(a.v)-k(b.v))};
// Жонли олинган жой дарров экранга чиқади (базага ҳар 10 дақиқада ёзилади). Янгироғи бўлса эскиси устидан ёзмайди.
function glOver(){let ch=false;for(const id in GLIVE){const q=GLIVE[id].last,v=D.vehicles[id];if(!q||!v||!(Date.parse(q.deviceTime)>(Date.parse(v.gpsTime!)||0)))continue;Object.assign(v,{gpsLat:q.latitude,gpsLon:q.longitude,gpsTime:q.deviceTime,gpsSpeed:q.speed});ch=true}return ch}
const glShow=()=>{if(glOver()&&page==='vehicles'&&!formBusy())renderSoon()};
let glG:GPSConnection|null=null,glGAt=0,glBusy=false,glStop=false,glLast=0,glSaveAt=Date.now(),glTmr:number|null=null,glFirst=false;
function glPaint(){document.querySelectorAll<HTMLElement>('[data-lkm]').forEach(e=>{const id=e.dataset.lkm!,v=D.vehicles[id]&&{...D.vehicles[id],id};if(v&&+v.mileage!>0)e.textContent=num(vkm(v))+' км'});document.querySelectorAll<HTMLElement>('[data-ltd]').forEach(e=>{const id=e.dataset.ltd!,v=D.vehicles[id]&&{...D.vehicles[id],id};if(v)e.innerHTML=ltd(v)})}
async function gpsLiveTick(){return holdRender(gpsLiveTick0)}
async function gpsLiveTick0(){
 if(glStop||glBusy||gaBusy||kmBusy||document.hidden||!ready||!window.RPDB||!RPDB.sb)return;
 if(!glFirst&&!gaStop&&Date.now()-gaLast>10*60e3){glLast=Date.now();gpsSync(true);return}
 glBusy=true;glLast=Date.now();
 try{
  if(!glG||Date.now()-glGAt>15*60e3){glG=await gpsLogin();glGAt=Date.now()}
  const now=new Date();
  for(const{x,v}of glOrder(glG.pairs)){
   let L=GLIVE[v.id];if(!L||L.d!==today)L=GLIVE[v.id]={d:today,km:0,last:null,from:tkDay(today),saved:null};
   const ms=await glG.msgs(x,L.from,now),nw=L.last?ms.filter(q=>String(q.deviceTime)>String(L.last!.deviceTime)):ms;
   if(nw.length){L.km=Math.round((L.km+trackKm(L.last?[L.last,...nw]:nw))*10)/10;L.last=nw[nw.length-1];L.from=new Date(new Date(L.last.deviceTime).getTime()+1000)}
   L.at=Date.now();glPaint();if(v.id===vsel)glShow();
  }
  glShow();
  const typing=document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if(Date.now()-glSaveAt>10*60e3&&!typing){glSaveAt=Date.now();
   for(const id in GLIVE){const L=GLIVE[id],v=D.vehicles[id];if(!v||L.d!==today||L.saved===L.km+'|'+(L.last&&L.last.deviceTime))continue;
    const u={...v,gpsToday:{d:today,km:L.km,at:new Date(L.at!).toISOString()}};if(L.last){u.gpsLat=L.last.latitude;u.gpsLon=L.last.longitude;u.gpsTime=L.last.deviceTime;u.gpsSpeed=L.last.speed}
    await save('vehicles',id,u,true);L.saved=L.km+'|'+(L.last&&L.last.deviceTime)}}
 }catch(e){const m=String(e&&(e as {message?:string}).message||'');if(/ҳуқуқи|уланмаган|аввал киринг|логин/.test(m))glStop=true;glG=null;console.warn('gpsLive',m)}
 finally{glBusy=false}
}
// Илова очилганда: аввал жойлар (ҳар машинага 1 та сўров), кейин кунлик километр, кейин базага тўлиқ ёзиш. Сўнг ҳар дақиқада жонли.
async function gpsLiveStart(){if(glTmr)return;glTmr=setInterval(gpsLiveTick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-glLast>30000)gpsLiveTick()});
 glFirst=true;try{await gpsLiveTick()}finally{glFirst=false}await autoKm();if(!glStop&&!document.hidden)await gpsSync(true)}
async function gpsCred(){
 try{
  const{data:{session}}=await RPDB.sb.auth.getSession();if(!session)return msg('аввал киринг');
  const c=await(await fetch(RP_CONFIG.url+'/functions/v1/rp-glonass',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session!.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({creds:1})})).json();
  if(!c.login)return msg(c.error==='owner_only'?'Бу сизга очиқ эмас':'GPS ҳали уланмаган');
  gpsOverlay('🔑 GoGPS логин-пароли',`<p>Сайт: <b>geo.gogps.uz</b></p><p>Логин: <b>${esc(c.login)}</b></p><p>Пароль: <b>${esc(c.password)}</b></p><small>Буни бошқа одамга берманг.</small>`);
 }catch(e){msg('Очиб бўлмади')}
}
async function odoApply(V:GPSVehicle[]){ // спидометр кўрсаткичи (odoKm, odoDate) + шу кундан кейинги GPS километрлар = жорий пробег
 for(const x of V){
  const b=D.vehicles[x.id];if(!b||!b.odoDate||!(+b.odoKm!>0))continue;
  const kl=b.kmLog||{},ds=[];for(let t=tkDay(b.odoDate).getTime()+864e5;;t+=864e5){const d=new Date(t+5*36e5).toISOString().slice(0,10);if(d>=today||kl[d]==null)break;ds.push(d)}if(!ds.length)continue;
  const exact=+b.odoKm!+ds.reduce((a,d)=>a+(+kl[d]||0),0);
  await save('vehicles',x.id,{...b,mileage:String(Math.round(exact)),odoKm:Math.round(exact*10)/10,odoDate:ds[ds.length-1]},true);
 }
}
// END PART fallback-gps-mileage