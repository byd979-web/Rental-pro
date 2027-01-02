type PayAlloc=[string,number];
type PayViewOp={id:string;receipt?:string;date:string;amount:number;kind?:string;type?:string;method?:string;note?:string;vehicle?:string;rental?:string;contract?:string;property?:string;ts?:number|string;usdRate?:number|string};
type PayViewRent={id:string;driver?:string;vehicle:string;tenant?:string;daily?:number|string;from:string};
type PayViewDriver={id:string;name?:string;photo?:string};
declare const D:{rentals:Record<string,PayViewRent>;drivers:Record<string,PayViewDriver>;vehicles:Record<string,object>;contracts:Record<string,{tenant?:string;property:string}>;properties:Record<string,object>};
declare const armed:string;
declare function list(t:'documents'):{link:string;kind?:string;date?:string;asset:string}[];
declare function rentPayment(o:PayViewOp):boolean;
declare function rentDays(r:PayViewRent):{al:Record<string,PayAlloc[]>;st:Record<string,string>};
declare function rentalPayments(id:string):PayViewOp[];
declare function rdaily(r:PayViewRent,d:string):number;
declare function calAdd(d:string,n:number):string;
declare function fdt(d:string):string;
declare function num(n:number):string;
declare function esc(x:unknown):string;
declare function drvAt(vid:string,d:string):PayViewDriver|null;
declare function vname(id:string):string;
declare function pname(id:string):string;
declare function homeLbl(id:string):string;
declare function rate(d:string):number;
declare function mny(a:number,r:number):unknown;
declare function dPicI(d:PayViewDriver):{src:string;stk?:boolean;zoom?:string}|null;
declare function dIni(d:PayViewDriver):string;
// BEGIN PART payment-identity
const payIni=(t:string|undefined)=>esc(String(t||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?'),payDd=(d:string|undefined)=>d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'';
const payIniT=(t:string|undefined)=>String(t||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?';
const payDrv=(o:PayViewOp)=>{const r=o.rental&&D.rentals[o.rental],id=r&&r.driver;return id&&D.drivers[id]?{...D.drivers[id],id}:!o.rental&&o.kind==='out'&&o.vehicle&&o.date?drvAt(o.vehicle,o.date):null};
const payWho=(o:PayViewOp)=>payDrv(o)?payDrv(o)!.name:o.rental&&D.rentals[o.rental]?D.rentals[o.rental].tenant:o.contract&&D.contracts[o.contract]?D.contracts[o.contract].tenant:'';
const payObj=(o:PayViewOp)=>o.vehicle&&D.vehicles[o.vehicle]?vname(o.vehicle):o.rental&&D.rentals[o.rental]?vname(D.rentals[o.rental].vehicle):o.property&&D.properties[o.property]?(o.type==='Коммунал'?homeLbl:pname)(o.property):o.contract&&D.contracts[o.contract]?pname(D.contracts[o.contract].property):'';
const payBadge=(o:PayViewOp)=>o.type==='Депозит'?'<em class="pay-bd go">Залог</em>':o.kind==='in'?'<em class="pay-bd gr">Кассага кирим</em>':'<em class="pay-bd re">Чиқим</em>';
// END PART payment-identity
// BEGIN PART payment-coverage
const payRcpt=(o:PayViewOp)=>{if(o.receipt)return String(o.receipt);const m=String(o.id).match(/^(?:rc|kx|cx)_([0-9a-f-]{36})/);if(m)return m[1];if(!/^bx_/.test(o.id))return'';const F=list('documents').filter(x=>x.link==='v:'+o.vehicle&&x.kind==='Чек: '+o.type&&x.date===o.date&&/^[\w-]+$/.test(x.asset||''));return F.length===1?'a:'+F[0].asset:''};
// 16-иш: ҳар тўлов қайси ижара кунларини ёпгани («Тўловлар» қатори очилганда). Фақат кўрсатади, тақсимот rentDays'дан.
function payCovMap(L:PayViewOp[]){const M:Record<string,string>={};for(const id of new Set(L.filter(o=>o.rental&&rentPayment(o)).map(o=>o.rental))){const r=D.rentals[id!];if(!r||!(+r.daily!)||!r.from)continue;const Q:Record<string,PayAlloc[]>={},ts=(o:PayViewOp)=>+o.ts!||0,RD=rentDays({...r,id} as PayViewRent);
 for(const[d,A]of Object.entries(RD.al))for(const[pd,a]of A)(Q[pd]=Q[pd]||[]).push([d,a]);
 for(const o of rentalPayments(id!).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))||ts(a)-ts(b)||String(a.id).localeCompare(String(b.id)))){let n=+o.amount||0;const T:PayAlloc[]=[],q=Q[o.date]||[];while(n>0&&q.length){const t=Math.min(n,q[0][1]);T.push([q[0][0],t]);n-=t;q[0][1]-=t;if(q[0][1]<=0)q.shift()}M[o.id]=payCovT(r,T,n,RD.st)}}
 return M}
// Орада ҳақ олинмайдиган кун бўлса (дам, бонус, тўхтатилган, таъмир), у ҳам ёзилади: акс ҳолда саналар сони кунлар сонига тўғри келмайди
const payGap=(st:Record<string,string>,a:string,b:string)=>{const G:Record<string,string[]>={};for(let d=calAdd(a,1);d<b;d=calAdd(d,1)){const c=st[d]||'',k=/^off/.test(c)?(/\bbon\b/.test(c)?'бонус куни':'дам куни'):/^pause/.test(c)?(/\brep\b/.test(c)?'таъмирда':'тўхтатилган'):'';if(k)(G[k]=G[k]||[]).push(d)}
 return Object.entries(G).map(([k,L])=>(L.length>3?L.length+(/куни$/.test(k)?' та':' кун'):L.map(d=>d.slice(8,10)+'.'+d.slice(5,7)).join(', '))+' '+k).join(', ')};
const payCovT=(r:PayViewRent,T:PayAlloc[],free:number,st:Record<string,string>)=>{const full=T.filter(x=>x[1]>=rdaily(r,x[0])),part=T.filter(x=>x[1]<rdaily(r,x[0]));
 const gap=full.length>1?payGap(st,full[0][0],full[full.length-1][0]):'';
 return[full.length?(full.length>1?fdt(full[0][0])+' – '+fdt(full[full.length-1][0]):fdt(full[0][0]))+` (${full.length} кун${gap?'; '+gap+', ҳисобга кирмайди':''})`:'',...part.map(x=>`${fdt(x[0])} учун ${num(x[1])} сўм`),free>0?`${num(free)} сўм аванс`:''].filter(Boolean).join(', ')};
let PCOV:Record<string,string>={};const payCov=(o:PayViewOp)=>PCOV[o.id]?'📅 Ёпган кунлари: '+PCOV[o.id]:'';
// END PART payment-coverage
// BEGIN PART payment-row-data
const payOpData=(o:PayViewOp)=>{const w=payWho(o),ob=payObj(o),dv=payDrv(o),pd=(x:string|undefined)=>x?x.slice(8,10)+'.'+x.slice(5,7)+'.'+x.slice(0,4):'',m=mny(o.amount,+o.usdRate!||rate(o.date)),i=dv?dPicI(dv):null;
 return{id:String(o.id),txt:String([w,ob,o.type,o.method,o.note,o.date,o.amount].join(' ')).toLowerCase(),av:dv?(i?{src:i.src,stk:!!i.stk,zoom:i.stk?String(i.zoom):undefined}:{ini:dIni(dv)}):null,ini:dv?'':w?String(w||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase()||'?':o.kind==='out'?'🔧':'💵',in:o.kind==='in',t:[w,ob].filter(Boolean).join(' • ')||esc(o.type),sub:[o.type,o.method,pd(o.date),o.note,payCov(o)].filter(Boolean).join(' • '),sh:[pd(o.date),o.type].filter(Boolean).join(' • '),amt:m,dep:o.type==='Депозит',armed:armed===o.id,rc:payRcpt(o)}};
// END PART payment-row-data
