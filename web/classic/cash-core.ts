// Canonical strict classic cash summaries. Same operation selection, grouping,
// contract matching, previous debt and calendar allocation as the prior script.
type CashOp={id:string;date:string;amount:number;kind:string;type?:string;vehicle?:string;rental?:string;contract?:string;property?:string;time?:string;ts?:number|string};
type CashRental={id:string;vehicle:string;from:string;daily?:number|string;end?:string;to?:string;driver?:string;tenant?:string};
type CashDriver={id:string;name:string};
type CashWho={d:CashDriver|null;key:string;name:string};
type CashPack={ops:CashOp[];sum:number;n:number;cars:number};
type CashData={all:CashPack;car:CashPack;apt:CashPack;other:CashPack};
type CashGroup={v:string;key:string;ops:CashOp[];who:Map<string,CashWho&{r:CashRental|null}>};
declare const D:{rentals:Record<string,Omit<CashRental,'id'>>;drivers:Record<string,Omit<CashDriver,'id'>>};
declare const today:string,rpFrame:Record<string,unknown>|null;
declare function list(t:'rentals'):CashRental[];
declare function ops():CashOp[];
declare function sum(a:CashOp[]):number;
declare function isIn(o:CashOp):boolean;
declare function norm(s:unknown):string;
declare function rDue(r:CashRental):boolean;
declare function rdebt(r:CashRental):number;
declare function rentDays(r:CashRental):{st:Record<string,string>};
declare function calAdd(d:string,n:number):string;
const cashVid=(o:CashOp)=>o.vehicle||D.rentals[o.rental!]?.vehicle||'';
const cashKind=(o:CashOp)=>o.rental||o.type==='Автомобиль ижараси'||(o.vehicle&&/ижара/i.test(o.type||''))?'car':o.contract||o.property?'apt':'other';
// Тўлов қайси ижарага тегишли: аввал операциядаги ижара, бўлмаса шу машинанинг ўша кундаги ижараси (алмашган куни янгиси).
function cashRent(o:CashOp):CashRental|null{
 const own=o.rental&&D.rentals[o.rental!];if(own)return{...own,id:o.rental!};
 const v=cashVid(o);if(!v||!o.date)return null;
 const R=list('rentals').filter(r=>r.vehicle===v&&r.from&&r.from<=o.date).sort((a,b)=>b.from.localeCompare(a.from));
 return R.find(r=>{const e=r.end||(r.daily?'':r.to||'');return !e||e>o.date})||R.find(r=>(r.end||r.to||'')===o.date)||null
}
const cashWho=(r:CashRental|null):CashWho=>{const d=r&&r.driver&&D.drivers[r.driver]?{...D.drivers[r.driver],id:r.driver}:null;return{d,key:d?'d:'+d.id:r?'t:'+norm(r.tenant):'',name:d?d.name:r?r.tenant||'—':'Ҳайдовчи аниқланмади'}};
function cashData(from:string,to:string):CashData{
 const key='cash:'+from+':'+to;if(rpFrame?.[key])return rpFrame[key] as CashData;
 const all=ops().filter(o=>isIn(o)&&+o.amount>0&&o.date>=from&&o.date<=to).sort((a,b)=>b.date.localeCompare(a.date)||String(b.time||'').localeCompare(String(a.time||''))||(+b.ts!||0)-(+a.ts!||0)||String(b.id).localeCompare(String(a.id)));
 const pack=(L:CashOp[]):CashPack=>({ops:L,sum:sum(L),n:L.length,cars:new Set(L.map(cashVid).filter(Boolean)).size});
 const res={all:pack(all)} as CashData;for(const g of ['car','apt','other'])res[g as 'car'|'apt'|'other']=pack(all.filter(o=>cashKind(o)===g));
 if(rpFrame)rpFrame[key]=res;
 return res
}
// Машиналар бўйича: гуруҳ калити — машина ID. Рақам ўзгарса ҳам бир машина бўлиб қолади.
function cashCars(L:CashOp[]){
 const M=new Map<string,CashGroup>();
 for(const o of L){const v=cashVid(o),k=v||'?';if(!M.has(k))M.set(k,{v,key:k,ops:[],who:new Map()});const x=M.get(k)!;x.ops.push(o);const r=cashRent(o),w=cashWho(r);if(!x.who.has(w.key))x.who.set(w.key,{...w,r})}
 return [...M.values()].map(x=>{const who=[...x.who.values()],keys=new Set(who.map(w=>w.key).filter(Boolean));
  const debt=list('rentals').filter(r=>r.vehicle===x.v&&rDue(r)&&keys.has(cashWho(r).key)).reduce((a,r)=>a+rdebt(r),0);
  return{...x,who,sum:sum(x.ops),n:x.ops.length,debt,known:keys.size>0}}).sort((a,b)=>b.sum-a.sum||String(a.key).localeCompare(String(b.key)))
}
// Даврдаги ижара кунлари: тўлиқ, қисман ва тўланмаган. Тақсимот календардаги билан бир хил (rentDays).
function cashDays(from:string,to:string){
 const e=to>today?today:to,x={paid:0,part:0,due:0};
 for(const r of list('rentals')){if(!(+r.daily!>0)||!r.from||r.from>e||(r.end&&r.end<=from))continue;const{st}=rentDays(r);
  for(let d=r.from>from?r.from:from;d<=e;d=calAdd(d,1)){const k=(st[d]||'').split(' ')[0];if(k in x)x[k as keyof typeof x]++}}
 return x
}
