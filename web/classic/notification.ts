// Strict classic notification client, including the original fallback.
type NReceipt={id:string;contract_id?:string|null;status:string;decided_by?:string|number|null;decided_at?:string|null;amount?:string|number|null;created_at:string;paid_date?:string|null;paid_time?:string|null;provider?:string|null;txn?:string|null};
type NRent={vehicle:string;driver:string;tenant?:string;[key:string]:unknown};
type NOp={void?:unknown;kind?:string;type?:string;amount:number;date?:string;rental?:string;[key:string]:unknown};
type NData={rentals?:Record<string,NRent>;vehicles?:Record<string,{name?:string;plate?:string}>;drivers?:Record<string,{name?:string}>;investors?:Record<string,{name?:string}>;properties?:Record<string,{name?:string}>;contracts?:Record<string,{tenant?:string}>;ops?:Record<string,NOp>};
type NProfiles={list?:{tg_id?:string|number|null;name?:string}[]};
type NState={rental?:string;state:string};
type NHost={data:NData;profiles?:NProfiles;today:string;homeLabel?:(id:string)=>string;carState?:(id:string)=>NState};
type NAPI={receiptInfo(r:NReceipt,h:NHost):{title:string;detail:string;status:string};mergeNotices(p:NReceipt[],r:NReceipt[]):{waiting:NReceipt[];rows:NReceipt[]}};
type NQueryResult={data:NReceipt[]|null;error?:{code?:string}|null};
interface NQuery {select(fields:string):NQuery;in(field:string,values:string[]):NQuery;order(field:string,opts?:{ascending:boolean}):NQuery;limit(n:number):Promise<NQueryResult>;range(a:number,b:number):Promise<NQueryResult>}
interface NChannel {on(event:string,filter:{event:string;schema:string;table:string},fn:()=>Promise<void>):NChannel;subscribe():unknown}
interface Window {RPR?:{off?:boolean;receiptNotification?:NAPI};RPPay?:typeof RPPay;RPDB?:{sb?:{from(table:string):NQuery;channel(ch:string):NChannel};uid?:string};ncShowReceipts:()=>void}
declare const D:NData,PROF:NProfiles,today:string,classic:boolean,ready:boolean,page:string,vsel:string,dsel:string,sel:string;
declare let ncReceipts:NReceipt[],ncReceiptState:string;
declare const RPPay:{carState(ctx:{today:string;rentals:NRent[];ops:NOp[];rentDays:typeof rentDays;rdebt:typeof rdebt},v:string):NState};
declare function list(type:'rentals'):NRent[];
declare function list(type:'ops'):NOp[];
declare function rentDays(r:NRent):unknown;
declare function rdebt(r:NRent):number;
declare function homeLbl(id:string):string;
declare function who(r:NReceipt):string;
declare function rpBuild(fn:typeof ncSync):void;
declare function ncSync():void;
declare function invLoad():void;
declare function msg(s:string,notify:boolean):void;
declare function render():void;
declare function ncOpen():void;
declare function ownerDay():{left:number;old:number};
declare function rpFleet():unknown;
declare function rpDates(f:unknown):{n:number;label:string;name:string;date:string}[];
// Билдиришнома: ижарачилардан келган тўлов чеклари (қўнғироқча + рўйхат)
(function(){
const $=(s:string)=>document.querySelector<HTMLElement>(s)!;
const css=document.createElement('style');
css.textContent=`#bell{position:fixed;z-index:20;top:calc(12px + env(safe-area-inset-top,0px));right:calc(max(14px,env(safe-area-inset-right,0px)) + 54px);width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;font-size:20px;display:none;place-items:center;cursor:pointer;color:var(--ink);background:var(--card);border:1px solid var(--line);box-shadow:0 4px 14px #0003}
html.authed #bell{display:grid}#bell b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#e5484d;color:#fff;font-size:12px;line-height:20px;text-align:center;padding:0 5px;display:none}#bell.has b{display:block}#bell.has{animation:bellring 2.4s ease-in-out infinite}
@keyframes bellring{0%,86%,100%{transform:rotate(0)}88%{transform:rotate(14deg)}90%{transform:rotate(-12deg)}92%{transform:rotate(9deg)}94%{transform:rotate(-6deg)}96%{transform:rotate(0)}}
#rcp{position:fixed;inset:0;z-index:60;background:#0008;display:none;align-items:flex-start;justify-content:center;padding:calc(64px + env(safe-area-inset-top,0px)) 12px 12px;overflow:auto}#rcp.on{display:flex}
#rcp .box{width:min(560px,100%);background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:0 20px 60px #0006}
#rcp h3{margin:0 0 10px;display:flex;justify-content:space-between;align-items:center}#rcp .it{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0}
#rcp .it.p{color:var(--ink)!important;border-color:#e5a50a;background:color-mix(in srgb,#e5a50a 10%,transparent)}#rcp small{color:var(--mut);display:block;margin-top:3px;line-height:1.45}`;
document.head.appendChild(css);
const bell=document.createElement('button');bell.id='bell';bell.type='button';bell.setAttribute('aria-label','Билдиришнома');bell.innerHTML='🔔<b>0</b>';document.body.appendChild(bell);
const pop=document.createElement('div');pop.id='rcp';pop.innerHTML='<div class="box"><h3><span>🔔 Хабарлар</span><button type="button" id="rcx" style="min-height:36px">✕</button></h3><div id="owner-alerts"></div><h4>Тўлов чеклари</h4><div id="rcl"></div></div>';document.body.appendChild(pop);
let rows:NReceipt[]=[],seen=0;
const stt:Record<string,string>={pending:'🟡 Муҳаммадали тасдиғини кутмоқда',error:'⚠️ Сақланмаган, қайта уриниш керак',approved:'🟢 Тўлов тасдиқланди',rejected:'🔴 Чек рад этилди'};
function rpNotice(){return window.RPR&&!window.RPR.off?window.RPR.receiptNotification:null}
function receiptInfo(r:NReceipt){
 const typed=rpNotice();if(typed)return typed.receiptInfo(r,{data:typeof D==='undefined'?{}:D,profiles:typeof PROF==='undefined'?undefined:PROF,today:typeof today==='undefined'?'':today,homeLabel:typeof homeLbl==='function'?homeLbl:undefined,carState:window.RPPay&&typeof list==='function'?v=>RPPay.carState({today,rentals:list('rentals'),ops:list('ops'),rentDays,rdebt},v):undefined});
 const id=String(r.contract_id||'').startsWith('r:')?r.contract_id!.slice(2):'';
 const rent=id&&typeof D!=='undefined'&&D.rentals?.[id];
 const car=rent&&D.vehicles?.[rent.vehicle];
 const name=rent&&D.drivers?.[rent.driver]?.name||who(r);
 const title=[name,(car as {name?:string;plate?:string}|undefined)?.name,(car as {name?:string;plate?:string}|undefined)?.plate].filter(Boolean).join(' · ');
 let detail='';
 if(r.status==='approved'||r.status==='rejected'){
  const profile=r.decided_by!=null&&typeof PROF!=='undefined'&&PROF?.list?.find(x=>x.tg_id!=null&&String(x.tg_id)===String(r.decided_by));
  const dt=r.decided_at&&new Date(r.decided_at);
  const time=dt&&Number.isFinite(dt.getTime())?dt.toLocaleString('ru-RU',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
  detail=[(profile as {name?:string}|undefined)?.name||'Ходим кўрсатилмаган',time].filter(Boolean).join(' · ');
 }
 let part=false;
 if(r.status==='approved'&&car&&window.RPPay&&typeof list==='function'){
  const op=D.ops?.['rc_'+r.id];
  if(op&&!op.void&&op.kind==='in'&&op.type!=='Депозит'&&op.amount>0&&op.date===today&&op.rental===id){
   const state=RPPay.carState({today,rentals:list('rentals'),ops:list('ops'),rentDays,rdebt},rent!.vehicle);
   part=state.rental===id&&state.state==='part';
  }
 }
 const status=part?'🟠 Қисман тўланди · Чек тасдиқланди':Object.prototype.hasOwnProperty.call(stt,r.status)?stt[r.status]:'Ҳолат номаълум';
 return {title,detail,status};
}
// D — index.html даги умумий маълумот (const, шунинг учун window.D эмас)
const isPay=(r:NReceipt)=>String(r.contract_id||'').startsWith('payout:'),isApt=(r:NReceipt)=>String(r.contract_id||'').startsWith('apt:');
const who=(r:NReceipt)=>{const k=String(r.contract_id||''),d=typeof D==='undefined'?{}:D;
 if(isPay(r))return d.investors?.[k.slice(7)]?.name||'Инвестор (танланмаган)';
 if(isApt(r))return d.properties?.[k.slice(4)]?(typeof homeLbl==='function'?homeLbl(k.slice(4)):d.properties[k.slice(4)].name):'Уй танланмаган';
 return (k.startsWith('r:')?d.rentals?.[k.slice(2)]:d.contracts?.[k])?.tenant||'Ижарачи'};
const waits=(r:NReceipt)=>r.status==='pending'||r.status==='error';
const money=(n:string|number)=>String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const e=(s:unknown)=>String(s==null?'':s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'} as Record<string,string>)[c]);
function paint(){
 const p=rows.filter(waits);
 if(classic){bell.classList.toggle('has',p.length>0);bell.querySelector('b')!.textContent=p.length as unknown as string}
 else if(ready)rpBuild(ncSync);
 const stale=ncReceiptState==='error';
 $('#rcl').innerHTML=(stale?'<p role="status">Чеклар янгиланмади. Маълумот эски бўлиши мумкин.</p>':'')+(rows.length?rows.map(r=>{
  const {title,detail,status}=receiptInfo(r);
  const hint=r.status!=='pending'?'':isPay(r)?'Тасдиқлаш учун бот ёки «Акага ҳисоб» бўлими.':'';
  const type=isPay(r)?'Инвесторга берилган пул':isApt(r)?'Коммунал тўлов':'Ижара тўлови';
  const sent=new Date(r.created_at).toLocaleString('ru-RU',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  return `<div class="it ${waits(r)?'p':''}" style="overflow-wrap:anywhere"><b>${e(title)}</b>
   <div>${r.amount!=null?money(r.amount)+' сўм':'сумма ўқилмаган'}</div>
   <div>${status}</div>${detail?'<small>'+e(detail)+'</small>':''}
   <small>${e([type,r.provider,r.paid_date?.split('-').reverse().join('.'),r.paid_time,'Юборилди '+sent].filter(Boolean).join(' · '))}${r.txn?'<br>Тўлов №: '+e(r.txn):''}</small>${hint?'<small>'+hint+'</small>':''}</div>`
 }).join(''):stale?'':'<p style="color:var(--mut)">Ҳозирча чек келмаган.</p>')+'<p style="margin:12px 0 0"><a href="https://t.me/manzul_rentbot" target="_blank" rel="noopener" class="lgo" style="display:inline-block;padding:10px 14px;border-radius:12px;background:var(--sky);color:#fff;text-decoration:none">Ботни очиш</a></p>';
}
let loading=false,hasActor=true;
async function load(){
 const db=window.RPDB;if(!db||!db.sb||!db.uid||loading)return;
 loading=true;
 const before=JSON.stringify(ncReceipts),status=ncReceiptState;
 try{
 const fields='id,contract_id,status,amount,paid_date,paid_time,provider,txn,created_at,decided_at';
 // Older databases record only the decision time. Never infer the actor from the viewer.
 const latest=()=>db.sb!.from('rp_receipts').select(fields+(hasActor?',decided_by':'')).order('created_at',{ascending:false}).limit(25);
 let recent=await latest();
 if(hasActor&&['42703','PGRST204'].includes(recent.error?.code!)){hasActor=false;recent=await latest()}
 if(recent.error||!recent.data)throw Error('receipts');
 const pending:NReceipt[]=[];
 for(let i=0;;i+=250){
  const {data,error}=await db.sb.from('rp_receipts').select(fields).in('status',['pending','error']).order('created_at',{ascending:false}).order('id').range(i,i+249);
  if(error||!data)throw Error('pending');
  pending.push(...data);
  if(data.length<250)break
 }
 const had=rows.filter(waits).length;
 const typed=rpNotice();
 if(typed){const merged=typed.mergeNotices(pending,recent.data);ncReceipts=merged.waiting;rows=merged.rows}
 else{const unique=new Map(pending.map(r=>[r.id,r]));ncReceipts=[...unique.values()];rows=ncReceipts.concat(recent.data.filter(r=>!waits(r)&&!unique.has(r.id)))}
 ncReceiptState='ok';
 paint();
 if(typeof page!=='undefined'&&page==='investors'&&typeof invLoad==='function'&&before!==JSON.stringify(ncReceipts))invLoad();
 const now=rows.filter(waits).length;
 if(now>had&&seen){if(typeof msg==='function')msg('🔔 Янги тўлов чеки келди',true)}
 seen=1;
 }catch{ncReceiptState='error';if(pop.classList.contains('on'))paint()}
 finally{
  loading=false;
  if(ready&&!classic&&(status!==ncReceiptState||before!==JSON.stringify(ncReceipts))&&(page==='control'||page==='home'&&!vsel&&!dsel&&!sel)&&!document.activeElement?.closest('form'))render()
 }
}
bell.onclick=()=>{if(classic)window.ncShowReceipts();else ncOpen()};
window.ncShowReceipts=()=>{paint();
 const alerts=$('#owner-alerts');alerts.textContent='';
 try{
  const a=ownerDay(),dates=rpDates(rpFleet()).filter(d=>d.n<=30);
  alerts.innerHTML='<p>Кунлик авто · бугунги қолдиқ <b>'+money(a.left)+'</b> сўм<br>Аввалги қарз <b>'+money(a.old)+'</b> сўм</p><details><summary>Ўтган ва яқин муддатлар · '+dates.length+'</summary>'+dates.map(d=>'<p>'+e(d.label)+' · '+e(d.name)+' · '+e(d.date)+'</p>').join('')+'</details>'
 }catch{}pop.classList.add('on')};$('#rcx').onclick=()=>pop.classList.remove('on');pop.addEventListener('click',ev=>{if(ev.target===pop)pop.classList.remove('on')});
function start(){load();setInterval(()=>{if(!document.hidden)load()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
 try{const db=window.RPDB;db!.sb!.channel('rp-rcpt').on('postgres_changes',{event:'*',schema:'public',table:'rp_receipts'},load).subscribe()}catch{}}
document.addEventListener('rp-authed',()=>setTimeout(start,800),{once:true});
if(document.documentElement.classList.contains('authed'))setTimeout(start,800);
})();
