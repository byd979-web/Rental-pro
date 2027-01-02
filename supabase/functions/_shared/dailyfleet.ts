// 49A draft: report-only aggregation. Uses existing bot rtotal and rentPayment,
// verifies status parity with the app paystatus.js/rentDays in synthetic tests.
type FleetVehicle={id:string;plate?:unknown;void?:unknown;[key:string]:unknown};
type FleetRental={id:string;vehicle:string;driver?:unknown;tenant?:unknown;from:string;end?:string;daily:number|string;void?:unknown;[key:string]:unknown};
type FleetOp={id:string;rental:string;date:string;amount:unknown;[key:string]:unknown};
type FleetData={vehicles?:(FleetVehicle|null|undefined)[];rentals?:(FleetRental|null|undefined)[];ops?:(FleetOp|null|undefined)[]};
type FleetDeps={rtotal:(r:FleetRental,day:string)=>number;rdailyNow:(r:FleetRental,day:string)=>number;rentPayment:(o:FleetOp)=>boolean};
type FleetCar={label:string;state:'free'|'unknown'|'paid'|'part'|'due';need:boolean|null;paidToday:number};
const dayOK=(d:unknown):d is string=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d;
const numOK=(n:unknown)=>(typeof n==='number'||(typeof n==='string'&&/^\d+(\.\d+)?$/.test(n)))&&Number.isFinite(+n)&&+n>=0&&+n<=Number.MAX_SAFE_INTEGER;
const uniq=(rows:{id:unknown}[])=>rows.every(x=>typeof x.id==='string'&&x.id.length>0)&&new Set(rows.map(x=>x.id)).size===rows.length;
const who=(r:FleetRental)=>r.driver||String(r.tenant||'').replace(/\s/g,'').toUpperCase();
const sum=(rows:FleetOp[])=>rows.reduce((s,o)=>s+Number(o.amount),0);
const safe=(n:unknown):n is number=>Number.isFinite(n)&&Math.abs(Number(n))<=Number.MAX_SAFE_INTEGER;
const plate=(v:FleetVehicle)=>typeof v.plate==='string'&&/^[a-zA-Z0-9\s-]{1,20}$/.test(v.plate)?v.plate.trim():'Машина';
export function dailyFleet(u:FleetData,day:string,deps:FleetDeps){
 if(!dayOK(day))throw Error('invalid report date');
 const prev=new Date(Date.parse(day)-864e5).toISOString().slice(0,10);
 const vs=(u.vehicles||[]).filter((v):v is FleetVehicle=>!!v&&!v.void);
 const rs=(u.rentals||[]).filter((r):r is FleetRental=>!!r&&!r.void);
 const live=new Set(vs.map(v=>v.id));
 const by=new Map(rs.map(r=>[r.id,r]));
 const ops=(u.ops||[]).filter((o):o is FleetOp=>!!o&&deps.rentPayment(o)&&!!o.rental&&live.has(by.get(o.rental)?.vehicle as string)&&(!dayOK(o.date)||o.date<=day));
 const invalidOps=!uniq(ops)||ops.some(o=>!dayOK(o.date)||!numOK(o.amount));
 const invalidBase=!uniq(vs)||!uniq(rs)||rs.some(r=>r.daily&&(!dayOK(r.from)||(r.end&&!dayOK(r.end))||!numOK(r.daily)||+r.daily<=0));
 const dueAt=(r:FleetRental,d:string)=>{
   if(r.from>d)return 0;
   // End is first excluded day. Historical report ignores later return date.
   const x=r.end&&r.end>d?{...r,end:''}:r;
   return deps.rtotal(x,d);
 };
 const paidAt=(r:FleetRental,d:string)=>sum(ops.filter(o=>o.rental===r.id&&o.date<=d));
 const debtAt=(r:FleetRental)=>Math.max(0,dueAt(r,day)-paidAt(r,day));
 const paidToday=(ids:Set<string>)=>sum(ops.filter(o=>ids.has(o.rental)&&o.date===day));
 let expected=0,required=0,paid=0,part=0,due=0,unknown=0;
 const cars:Record<string,FleetCar>={};
 for(const v of vs){
   const out:FleetCar={label:plate(v),state:'free',need:false,paidToday:0};
   cars[v.id]=out;
   const markUnknown=()=>{out.state='unknown';out.need=null;unknown++;};
   if(invalidOps||invalidBase){markUnknown();continue;}
   const active=rs.filter(r=>r.vehicle===v.id&&+r.daily>0&&r.from<=day&&(!r.end||r.end>day));
   if(!active.length)continue;
   if(active.length!==1){markUnknown();continue;}
   const r=active[0];
   const cur=dueAt(r,day),prior=dueAt(r,prev),fee=cur-prior;
   if(!safe(cur)||!safe(prior)||cur<0||prior<0||fee<0||Math.round((Date.parse(day)-Date.parse(r.from))/864e5)>=1500){markUnknown();continue;}
   if(fee===0)continue;
   // A billable day must be the existing price; any disagreement is unknown.
   if(fee!==deps.rdailyNow(r,day)){markUnknown();continue;}
   const old=rs.filter(x=>x.id!==r.id&&x.vehicle===v.id&&who(x)===who(r)&&x.from&&x.from<r.from);
   const debt=old.map(debtAt),priorDebt=debt.reduce((a,b)=>a+b,0);
   const collected=paidAt(r,day),todayCash=paidToday(new Set([r.id,...old.map(x=>x.id)]));
   if(!safe(priorDebt)||!safe(collected)||!safe(todayCash)||!safe(expected+fee)){markUnknown();continue;}
   required++;expected+=fee;
   out.need=true;out.paidToday=todayCash;
   if(collected>=cur&&priorDebt<=0){paid++;out.state='paid';}
   else if(collected>prior||todayCash>0){part++;out.state='part';}
   else {due++;out.state='due';}
 }
 const income=invalidOps||invalidBase?null:sum(ops.filter(o=>o.date===day));
 const debt=invalidOps||invalidBase?null:rs.filter(r=>+r.daily>0&&r.from<=day&&live.has(r.vehicle)).reduce((s,r)=>s+debtAt(r),0);
 return {day,cars,required,paid,part,due,unknown,expected:unknown?null:expected,income:safe(income)&&income!==null?income:null,debt:unknown||debt===null||!safe(debt)?null:debt};
}
