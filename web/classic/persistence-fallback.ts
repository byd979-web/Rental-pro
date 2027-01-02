type PermitField='proxyUntil'|'liabilityUntil';type Stored={id?:string;vehicle?:string;driver?:string;tenant?:string;name?:string;end?:string;void?:boolean;permitsWas?:Partial<Record<PermitField,string>>;lastBy?:string;lastAt?:number|string;history?:unknown[];amount?:number|string;date?:string;method?:string;note?:string;[key:string]:unknown};type Rental=Stored&{id:string;vehicle:string;daily:number|string;from:string};type Vehicle=Stored&Partial<Record<PermitField,string>>;type PayRecord=Stored&{amount:number|string;date:string;rental?:string;contract?:string;type?:string};type Op=PayRecord&{id:string;kind:string};type Permit=Stored&{kind:string};type Batch=[string,string,Stored|null];type AuthWindow=Window&{Telegram?:{WebApp?:{initDataUnsafe?:{user?:{first_name?:string}}}}};type Collection={doc(id:string):{create?(v:Stored):Promise<unknown>;set(v:Stored|null):Promise<unknown>}};
declare const D:Record<string,Record<string,Stored|null>>&{rentals:Record<string,Rental>;vehicles:Record<string,Vehicle>;ops:Record<string,Op>},today:string,armed:string,base:string,HOLDER:string,PROF:{me:string|number;list?:{tg_id:string|number;name?:string}[]}|null,PKF:Record<string,PermitField>,RP_CONFIG:{url:string;key:string},RPDB:{sb:{auth:{getSession():Promise<{data:{session:{access_token:string}}}>}}},db:{collection(k:string):Collection;setMany(b:Batch[]):Promise<unknown>}|null;
declare function rdebt(r:Rental):number;declare function rdaily(r:Rental,d?:string):number;declare function list(k:'rentals'):Rental[];declare function list(k:'ops'):Op[];declare function list(k:'permits'):Permit[];declare function sum(o:Op[]):number;declare function esc(v:unknown):string;declare function vname(k:string):string;declare function money(n:number):string;declare function num(n:number):string;declare function fdt(x:string):string;declare function cashWho(x:Rental):{name:string};declare function row(a:string,b:string,c:string,d:string):string;declare function card(a:string,b:string):string;declare function act(a:string,b:string,c:string):string;declare function assignedNow(r:Rental):boolean;declare function syncedVehicle(v:Vehicle,id:string,r:Rental[]):Vehicle;
// BEGIN PART fallback-quick-payment
function quickPay(id:string){
 const r=D.rentals[id]&&{...D.rentals[id],id};if(!r||r.void||!D.vehicles[r.vehicle])return null;
 const debt=rdebt(r),amount=Math.min(rdaily(r,today)||debt,debt);if(!(amount>0))return null;
 const T=list('ops').filter(o=>o.rental===id&&o.date===today&&o.kind==='in'&&o.type!=='Депозит'),n=T.length,had=sum(T.filter(o=>!o.void));
 return{r,amount,had,oid:'qp_'+id+'_'+today+'_'+n,arm:'p'+id+':'+n+':'+amount}
}
function daily(){
 const a=list('rentals').filter(r=>r.daily&&r.from<=today&&(!r.end||rdebt(r)));
 return a.length?card('Авто: бугунги тўловлар',a.map(r=>{const d=rdebt(r),p=d?quickPay(r.id):null,on=p&&armed===p.arm;return row(esc(r.tenant),esc(vname(r.vehicle))+', кунига '+money(rdaily(r)),d?`<b class="r">Бермаган: ${money(d)}</b>`:'<b class="g">Тўланган</b>',(p?(on?`<div class="qp-ask" role="status"><b>${esc(vname(r.vehicle))}</b><span>👤 ${esc(cashWho(r).name)}</span><span>Сумма: <b class="g">${num(p.amount)} сўм</b> · нақд · ${esc(fdt(today))}</span>${p.had?`<span class="y">Бугун аллақачон ${num(p.had)} сўм ёзилган. Бу алоҳида тўлов бўлса, тасдиқланг.</span>`:''}</div>`:'')+act('paid',r.id,on?'✅ Тасдиқлаш: '+num(p.amount)+' сўм':'Пул берди')+(on?' <button type="button" data-unarm="1">Йўқ</button>':''):'')+' '+(r.end?'':act('ret',r.id,armed==='r'+r.id?'Тасдиқлайсизми?':'Қайтарди')))}).join('')):'';
}
// END PART fallback-quick-payment
// BEGIN PART fallback-new-record
function payId(v:PayRecord){
 const k=[v.rental||'',v.contract||'',v.type||'',v.date,v.amount,String(v.note||'').trim().toLowerCase()].join('|');
 let a=0x811c9dc5,b=0x1000193;for(let i=0;i<k.length;i++){const c=k.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=Math.imul(b^c,2246822519)>>>0;b=(b^b>>>13)>>>0}
 const id='in_'+v.date+'_'+a.toString(36)+b.toString(36);let n=0;while(D.ops[id+'_'+n]?.void)n++;return id+'_'+n
}
async function saveNew(t:string,id:string,v:Stored){
 if(D[t][id])throw Object.assign(Error('exists'),{exists:true});
 if(!db){D[t][id]=v;return}
 const doc=db.collection(base+t).doc(id);
 if(doc.create)await doc.create(v);else await doc.set(v);
 D[t][id]=v
}
let overOk='';
const recentDup=(o:{id?:string;ts?:number|string})=>Date.now()-(+o.ts!||parseInt(String(o.id).replace(/^h/,'').slice(0,8),36)||0)<30*60e3;
// END PART fallback-new-record
// BEGIN PART fallback-actor-and-persistence
function myName(){try{const p=PROF&&(PROF.list||[]).find(x=>x.tg_id===PROF!.me);const n=String(p?.name||(window as AuthWindow).Telegram?.WebApp?.initDataUnsafe?.user?.first_name||'').trim().slice(0,40);return /^manzul$/i.test(n)?HOLDER:n}catch{return ''}}
function lastLine(x:Stored|null|undefined){if(!x||!x.lastBy||!+x.lastAt!)return '';const d=new Date(+x.lastAt!),p=(n:number)=>String(n).padStart(2,'0');return `<small class="lastby">✏️ ${esc(x.lastBy)}, ${p(d.getDate())}.${p(d.getMonth()+1)} ${p(d.getHours())}:${p(d.getMinutes())}</small>`}
const PF:PermitField[]=['proxyUntil','liabilityUntil'];
async function save(t:string,id:string,v:Stored|null,auto?:boolean,batch:Batch[]=[]){
 const was=t==='rentals'?D.rentals[id]:null,car=was&&v?D.vehicles[v.vehicle!]:null;let carNew:Vehicle|null=null;
 if(car&&!was!.end&&v!.end&&!list('rentals').some(r=>r.id!==id&&r.vehicle===v!.vehicle&&assignedNow(r))){
  const old=Object.fromEntries(PF.filter(k=>car[k]).map(k=>[k,car[k]]));
  if(Object.keys(old).length){v={...v,permitsWas:old};carNew={...car,proxyUntil:'',liabilityUntil:''};
   if(v!.driver)for(const[kind,f]of Object.entries(PKF))if(old[f]&&!list('permits').some(p=>!p.void&&p.driver===v!.driver&&p.vehicle===v!.vehicle&&p.kind===kind))batch.push(['permits','pm_'+id+'_'+kind,{kind,driver:v!.driver,vehicle:v!.vehicle,until:old[f]}])}}
 else if(car&&was!.end&&!v!.end&&v!.permitsWas){const{permitsWas,...x}=v!;v=x;carNew={...car};for(const k of PF)if(!carNew[k]&&permitsWas![k])carNew[k]=permitsWas![k]}
 if(!auto&&(t==='vehicles'||t==='drivers')&&v&&typeof v==='object'){const n=myName();if(n)v={...v,lastBy:n,lastAt:Date.now()}}
 if(t==='ops'&&v?.void&&D.ops[id]&&!D.ops[id].void){
  const o=D.ops[id];
  v={...v,history:[...(Array.isArray(o.history)?o.history:[]),{amount:o.amount,date:o.date,method:o.method,note:o.note,changed:today,at:new Date().toISOString(),by:myName(),cancel:true}]}
 }
 if(t==='vehicles'&&v&&D.vehicles[id]&&D.rentals)v=syncedVehicle(v as Vehicle,id,list('rentals'));
 batch.push([t,id,v]);
 if(t==='rentals'&&v){
  const rows=list('rentals').filter(r=>r.id!==id);
  if(!v.void)rows.push({...v,id} as Rental);
  for(const vid of new Set([v.vehicle,was?.vehicle])){
   if(!vid||!D.vehicles[vid])continue;
   const current=D.vehicles[vid],next=syncedVehicle(vid===v.vehicle&&carNew?carNew:current,vid,rows);
   if(next!==current)batch.push(['vehicles',vid,next]);
  }
 }
 if(db){
  if(batch.length===1)await db.collection(base+t).doc(id).set(v);
  else await db.setMany(batch);
 }
 for(const [coll,key,value] of batch)D[coll][key]=value;
}
async function tenantNote(k:string,v:Stored,phones:string){
 try{const{data:{session}}=await RPDB.sb.auth.getSession();
  const who=v.tenant||v.name||'—',what=k==='drivers'?'ҳайдовчи':k==='rentals'?'авто ижарачиси':'ижарачи';
  const text='👤 Янги '+what+' қўшилди: '+who+'\n📞 '+phones+'\n\nИжарачи ботга уланса, қарз ва тўлов эслатмалари ўзи боради. Унга шу ҳаволани юборинг:\nhttps://t.me/manzul_rentbot?start=ijarachi';
  await fetch(RP_CONFIG.url+'/functions/v1/rp-glonass',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token,apikey:RP_CONFIG.key},body:JSON.stringify({alert:text})})
 }catch(e){console.warn('tenantNote',e)}
}
// END PART fallback-actor-and-persistence