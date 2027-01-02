// Canonical strict classic calendar allocation. Oldest-first allocation unchanged.
type CalendarRent={id:string;from:string;end?:string;daily:number|string};
type CalendarChunk=[string,number];
declare const today:string;
declare function offD(r:CalendarRent):number;
declare function offSet(r:CalendarRent):Set<string>|null;
declare function bonSet(r:CalendarRent):Set<string>;
declare function pauseMap(r:CalendarRent,upto:string):Map<string,string>;
declare function rdaily(r:CalendarRent,d:string):number;
declare function rentalPayments(id:string):{date:string;amount:number|string}[];
const calAdd=(s:string,n:number)=>new Date(Date.parse(s+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
let calM:Record<string,string>={},calD:Record<string,string>={};
function rentDays(r:CalendarRent){const st:Record<string,string>={},pays:Record<string,number>={},al:Record<string,CalendarChunk[]>={},off=offD(r),OS=offSet(r),BS=bonSet(r),PM=pauseMap(r,'9999-12-31'),dl=+r.daily||0;if(!dl||!r.from)return{st,pays,al,dl};
 for(const o of rentalPayments(r.id))pays[o.date]=(pays[o.date]||0)+(+o.amount||0);
 const Q=Object.keys(pays).sort().map(d=>({d,a:pays[d]})).filter(x=>x.a>0);let qi=0;const left=()=>Q.slice(qi).reduce((a,x)=>a+x.a,0);const end=r.end||'';
 for(let i=0;i<1500;i++){const d=calAdd(r.from,i);if(end&&d>=end)break;const rateToday=rdaily(r,d);if(d>today&&left()<rateToday)break;
  if(OS?OS.has(d):(off&&i%30>=30-off)){st[d]=(d>today?'off f':'off')+(OS&&BS.has(d)?' bon':'');continue}
  if(PM.has(d)){st[d]='pause'+(PM.get(d)==='Таъмир'?' rep':'')+(d>today?' f':'');continue}
  let need=rateToday;const A:CalendarChunk[]=[];while(need>0&&qi<Q.length){const t=Math.min(need,Q[qi].a);A.push([Q[qi].d,t]);Q[qi].a-=t;need-=t;if(Q[qi].a<=0)qi++}
  if(A.length)al[d]=A;st[d]=need<=0?'paid':need<rateToday?'part':'due'}
 return{st,pays,al,dl}}
