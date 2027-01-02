type ReportApi={periodBounds(k:string,t:string):[string,string];pickKey(k:string):string;periodKey(f:string,t:string,p:string,d:string):{picked:string;key:string}};type Snapshot={docs:{id:string;data():Record<string,unknown>}[]};type Database={collection(k:string):{onSnapshot(cb:(s:Snapshot)=>void,err:()=>void):()=>void}};type User={id():Promise<string>};type StartupWindow=Window&{RPR?:{off?:boolean;reportPeriod?:ReportApi};claude?:{use(k:'db'):Promise<Database>;use(k:'user'):Promise<User>}};
declare const today:string,ym:string,RPR:{off?:boolean;reportPeriod?:ReportApi},D:Record<string,Record<string,unknown>>,classic:boolean;
declare let rf:string,rt:string,ready:boolean,db:Database|null,base:string;
declare function day(n:number):string;declare function $(s:string):HTMLElement|null;declare function esc(x:unknown):string;declare function render():void;declare function renderSoon(t?:string):void;declare function glOver():void;declare function remPopAuto():void;declare function gpsLiveStart():void;declare function profMe():{role?:string}|null;declare function gwStart():void;
// BEGIN PART fallback-report-period
const qStart=()=>today.slice(0,5)+String(Math.floor((+today.slice(5,7)-1)/3)*3+1).padStart(2,'0')+'-01';
let repPicked='';
const RPP=()=>(window as StartupWindow).RPR&&!RPR.off&&RPR.reportPeriod;
function repBounds(k:string):[string,string]{const P=RPP();if(P)return P.periodBounds(k,today);return [k==='a'?'':k==='m'?ym+'-01':k==='q'?qStart():k==='y'?today.slice(0,4)+'-01-01':day(-k),k==='a'?'':today]}
function repPick(k:string){[rf,rt]=repBounds(k);const P=RPP();repPicked=P?P.pickKey(k):['0','6','m','q','y','a'].includes(k)?k:''}
function repKey(){const P=RPP();if(P){const r=P.periodKey(rf,rt,repPicked,today);repPicked=r.picked;return r.key}if(repPicked){const [a,b]=repBounds(repPicked);if(rf===a&&rt===b)return repPicked;repPicked=''}if(!rf&&!rt)return 'a';if(rt!==today)return 'c';if(rf===today)return '0';if(rf===day(-6))return '6';if(rf===ym+'-01')return 'm';if(rf===qStart())return 'q';if(rf===today.slice(0,4)+'-01-01')return 'y';return 'c'}
// END PART fallback-report-period
// BEGIN PART fallback-boot-state
const NAMES:Record<string,string>={permits:'Ишончномалар',acts:'Актлар',fines:'Штрафлар',investors:'Инвесторлар',payouts:'Инвесторга тўловлар',properties:'Объектлар',contracts:'Шартномалар',ops:'Тўловлар',settings:'Созламалар',meters:'Ҳисоблагичлар',readings:'Кўрсаткичлар',vehicles:'Авто',rentals:'Авто ижара',tasks:'Эслатмалар',documents:'Ҳужжатлар',categories:'Категориялар',drivers:'Ҳайдовчилар',history:'Авто тарихи'};
const ALL=Object.keys(D).length,got=new Set<string>(),unsub:Record<string,(()=>void)|undefined>={};
let tmr=0,starting=false,booted=false;
let rsT=0,rsHold=0,rsWait=false;
const SNAPS:Record<string,string>={};
var lastDraw=0;
// END PART fallback-boot-state
// BEGIN PART fallback-data-startup
async function holdRender<T>(f:()=>Promise<T>|T){rsHold++;try{return await f()}finally{rsHold--;if(!rsHold&&rsWait){rsWait=false;renderSoon()}}}
const wait=<T>(p:Promise<T>|T,ms:number)=>Promise.race([p,new Promise<'timeout'>(r=>setTimeout(()=>r('timeout'),ms))]);
const retryBtn='<button type="button" data-retry="1" style="margin-left:8px">Қайта уриниш</button>';
function progress(){if(got.size<ALL&&!ready)$('#msg')!.textContent='Юкланмоқда… '+got.size+' / '+ALL}
function partFail(){
 const miss=Object.keys(D).filter(t=>!got.has(t)).map(t=>NAMES[t]);
 if(!miss.length)return;
 ready=true;$('#msg')!.innerHTML=esc('Бу бўлимлар юкланмади: '+miss.join(', ')+'. Қолганлари кўрсатилмоқда.')+retryBtn;render();
}
function sub(t:string){
 try{typeof unsub[t]==='function'&&unsub[t]!()}catch{}
 unsub[t]=db!.collection(base+t).onSnapshot(s=>{
  const was=ready&&SNAPS[t]?JSON.stringify(D[t]):'',raw=JSON.stringify(D[t]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()])));if(t==='vehicles')glOver();got.add(t);
 const same=was&&raw===SNAPS[t]&&was===JSON.stringify(D[t])&&Date.now()-lastDraw<6e4;SNAPS[t]=raw;
  if(got.size===ALL&&!booted){booted=true;clearTimeout(tmr);if(!ready||$('#msg [data-retry]'))$('#msg')!.textContent='';ready=true;render();if(classic)setTimeout(remPopAuto,1200);setTimeout(gpsLiveStart,1500);if(localStorage.getItem('rp-gpswatch')==='1'&&(profMe()||{}).role==='owner')setTimeout(gwStart,9000)}
  else if(ready){if(got.size===ALL&&$('#msg [data-retry]'))$('#msg')!.textContent='';if(!same)renderSoon(t)}
  else progress();
 },()=>{got.delete(t);clearTimeout(tmr);partFail()});
}
async function start(){
 if(starting)return;starting=true;
 try{
  if(!db){
   $('#msg')!.textContent='Базага уланмоқда…';
   const d=await wait((window as StartupWindow).claude?.use('db'),15000),u=await wait((window as StartupWindow).claude?.use('user'),15000);
   if(d==='timeout'||u==='timeout'){ready=true;$('#msg')!.innerHTML=esc('База жавоб бермаяпти. Интернетни текширинг.')+retryBtn;render();return}
   const uid=d&&await wait(u?.id(),15000);
   if(uid==='timeout'){ready=true;$('#msg')!.innerHTML=esc('Фойдаланувчини аниқлаб бўлмади.')+retryBtn;render();return}
   if(!uid){db=null;ready=true;$('#msg')!.textContent='База уланмаган: маълумотлар саҳифа ёпилса ўчади.';render();return}
   db=d!;base='data/users/'+uid+'/rp/';
  }
  progress();
  for(const t in D)if(!got.has(t))sub(t);
  clearTimeout(tmr);tmr=setTimeout(partFail,10000);
 }catch{ready=true;$('#msg')!.innerHTML=esc('Базага уланишда хато.')+retryBtn;render()}
 finally{starting=false}
}
// END PART fallback-data-startup