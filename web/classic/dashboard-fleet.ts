type DashRent={id:string;from:string;end?:string;vehicle:string;driver?:string;daily?:number|string;tenant?:string;deposit?:number|string};
type DashVehicle={id:string;plate?:string;name?:string;void?:boolean};
type DashDriver={id:string;name?:string;void?:boolean};
type DashContract={id:string;property:string;tenant?:string;end?:string;rent:number|string;void?:boolean};
type DashOp={id:string;date:string;amount:number;kind?:string;type?:string;vehicle?:string;rental?:string;property?:string;contract?:string};
type DashRow={r:DashRent;debt:number;dd:number;lp?:string;days?:string;dr?:DashDriver|null};
declare const D:{vehicles:Record<string,DashVehicle>;drivers:Record<string,DashDriver>};
declare const today:string,ym:string,classic:boolean;
declare function list(t:'rentals'):DashRent[];
declare function list(t:'vehicles'):DashVehicle[];
declare function list(t:'drivers'):DashDriver[];
declare function list(t:'properties'):{id:string}[];
declare function list(t:'contracts'):DashContract[];
declare function ops():DashOp[];
declare function sum(o:DashOp[]):number;
declare function isIn(o:DashOp):boolean;
declare function active(c:DashContract):boolean;
declare function state(c:DashContract):{debt:number;next?:string;days:number;left:number;since?:string};
declare function cents(n:number|string):number;
declare function rDue(r:DashRent):boolean;
declare function rdebt(r:DashRent):number;
declare function aptC(o:DashOp):number;
declare function calMon(m:string,n:number):string;
declare function ropen(r:DashRent):boolean;
declare function activeCars(v:DashVehicle[],r:DashRent[]):DashRent[];
declare function depSom(r:DashRent,d:string):number;
declare function depU(r:DashRent):number;
declare function fusd(n:number):string;
declare function num(n:number):string;
declare function usdT(n:number):string;
declare function rate():number;
declare function usd(n:number,r:number):string;
declare function iso(d:Date):string;
declare function cashKind(o:DashOp):string;
declare function rchains(r:DashRent[]):{R:DashRent[];last:DashRent;open:boolean}[];
declare function rdaily(r:DashRent):number;
declare function rentPayment(o:DashOp):boolean;
declare function vname(id:string):string;
declare function cashData(a:string,b:string):{car:{n:number}};
declare function dayItem(r:DashRent):{due:number;state:string;label:string}|null;
declare function offSet(r:DashRent):Set<string>|null;
declare function pauseMap(r:DashRent,d:string):Map<string,unknown>;
declare function assignedNow(r:DashRent):boolean;
declare function calAdd(d:string,n:number):string;
// BEGIN PART home-totals
function homeData(){
 const P=list('properties'),C=list('contracts'),O=ops(),M=O.filter(o=>o.date.startsWith(ym));
 const inc=sum(M.filter(isIn)),out=sum(M.filter(o=>o.kind==='out'));
 const busy=P.filter(p=>C.some(c=>c.property===p.id&&active(c))).length;
 const S=C.map(c=>({c,...state(c)})),debtU=S.reduce((s,x)=>s+cents(x.debt),0)/100,debt=list('rentals').filter(rDue).reduce((s,r)=>s+rdebt(r),0);
 const plan=C.filter(active).reduce((s,c)=>s+cents(c.rent),0)/100,got=M.filter(o=>o.type==='Ижара').reduce((n,o)=>n+aptC(o),0)/100;
 const months=[5,4,3,2,1,0].map(i=>{const k=calMon(ym,-i),a=O.filter(o=>o.date.startsWith(k));return{k,i:sum(a.filter(isIn)),o:sum(a.filter(o=>o.kind==='out'))}});
 const max=Math.max(1,...months.flatMap(x=>[x.i,x.o]));
 const late=S.filter(x=>x.debt).sort((a,b)=>b.days-a.days),soon=S.filter(x=>x.next).sort((a,b)=>a.next!.localeCompare(b.next!)).slice(0,5);
 const ending=C.filter(c=>c.end&&c.end>=today&&((new Date(c.end) as unknown as number)-(new Date(today) as unknown as number))/864e5<=30);
 const V=list('vehicles'),openRows=list('rentals').filter(r=>r.from<=today&&ropen(r)),oR=activeCars(V,list('rentals')),aC=C.filter(active),dep=openRows.reduce((a,r)=>a+depSom(r,today),0),tot=V.length+P.length,occ=tot?Math.round((oR.length+busy)/tot*100):0,dR=openRows.filter(r=>depU(r)||+r.deposit!),depUsd=dR.reduce((a,r)=>a+depU(r),0),depZ=dR.reduce((a,r)=>a+(+r.deposit!||0),0);
 return {P,C,O,M,inc,out,busy,S,debt,debtU,plan,got,months,max,late,soon,ending,V,oR,aC,dep,tot,occ,dR,depUsd,depZ};
}
// END PART home-totals
// BEGIN PART home-deposit-kpi
function hmMoneyData(h:ReturnType<typeof homeData>){return{n:h.dR.length,dep:fusd(h.depUsd)+(h.depZ?' + '+num(h.depZ)+' сўм':''),got:usdT(h.got),plan:usdT(h.plan),w:h.plan?Math.min(100,h.got/h.plan*100):0,rate:rate().toLocaleString('ru-RU')}}
// END PART home-deposit-kpi
// BEGIN PART home-cash-tiles
function payTilesData(tin:number,tout:number,h:ReturnType<typeof homeData>){return [{k:'payf',d:'today',p:'in',cls:'hm-gr',sm:'💵 Бугунги кирим',b:`${num(tin)} сўм`,i:'Бугунги рўйхат ›'},{k:'payf',d:'today',p:'out',cls:'pay-re',sm:'🪙 Бугунги чиқим',b:`${num(tout)} сўм`,i:'Бугунги рўйхат ›'},{k:'p',p:'reports',cls:'hm-b',sm:'👛 Ойлик тушум',b:`${num(h.inc)} сўм`,i:'Бу ой ›'},{k:'p',p:'zalog',cls:'hm-go',sm:'🔒 Залог баланси',b:fusd(h.depUsd)+(h.depZ?' + '+num(h.depZ)+' сўм':''),i:'Алоҳида ҳисоб ›'}]}
// END PART home-cash-tiles
// BEGIN PART home-main-tiles
function hmTilesData(h:ReturnType<typeof homeData>){return [{p:'vehicles',cls:'hm-b',sm:'🚗 Объектлар',b:`${h.V.length} авто · ${h.P.length} уй`,i:`${h.oR.length+h.busy} та ижарада ›`},{k:'payf',d:'month',go:'money',p:'in',cls:'hm-gr',sm:'💰 Ойлик даромад',b:`${num(h.inc)} сўм`,i:'Бу ой ›'},{k:'payf',d:'month',go:'money',p:'out',cls:'hm-pu',sm:'👛 Харажатлар',b:`${num(h.out)} сўм`,i:'Бу ой ›'},{p:'reports',cls:'hm-go',sm:'📈 Соф фойда',b:`${num(h.inc-h.out)} сўм`,i:rate()?'$ '+usd(h.inc-h.out,rate())+' ›':'Бу ой ›'}]}
// END PART home-main-tiles
// BEGIN PART fleet-totals
function nhMonths(f:(o:DashOp)=>boolean,val:(o:DashOp)=>number=o=>o.amount){const O=ops(),R=[];for(let i=5;i>=0;i--){const d=new Date(ym+'-15T00:00:00');d.setMonth(d.getMonth()-i);const k=iso(d).slice(0,7);R.push({k,v:O.filter(o=>o.date.startsWith(k)&&isIn(o)&&f(o)).reduce((n,o)=>n+val(o),0)})}return R}
function nhChart(R:{k:string;v:number}[]){const mx=Math.max(1,...R.map(x=>x.v)),pt=R.map((x,i)=>[8+i*(184/5),52-Math.round(x.v/mx*44)]);return `<svg class="nh-ch" viewBox="0 0 200 60" aria-hidden="true"><polyline points="${pt.map(p=>p.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5"/>${pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5"/>`).join('')}</svg>`}
const nhPct=(a:number,b:number)=>b?Math.round((a-b)/b*100):null;
const nhPctH=(p:number|null)=>p==null?'':`<span class="nh-pct ${p<0?'dn':''}">${p<0?'↓':'↑'} ${p>0?'+':''}${p}%</span>`;
function nhCarData(){const O=ops(),V=list('vehicles').filter(v=>!v.void),R=nhMonths(o=>cashKind(o)==='car'),inc=R[5].v,pct=nhPct(inc,R[4].v);
 const C=rchains(list('rentals').filter(r=>r.from<=today)).filter(c=>c.open&&D.vehicles[c.last.vehicle]&&!D.vehicles[c.last.vehicle].void).map(c=>{const r=c.last,debt=c.R.reduce((a,x)=>a+rdebt(x),0),dd=rdaily(r),ids=new Set(c.R.map(x=>x.id)),lp=O.filter(o=>ids.has(o.rental!)&&rentPayment(o)).map(o=>o.date).sort().pop()||'';return{r,debt,dd,lp,days:dd>0&&debt>0?String(Math.round(debt/dd*10)/10).replace('.',','):'',dr:r.driver&&D.drivers[r.driver]?{...D.drivers[r.driver],id:r.driver}:null}}).sort((a,b)=>((b.debt>0) as unknown as number)-((a.debt>0) as unknown as number)||b.debt-a.debt||String(vname(a.r.vehicle)).localeCompare(String(vname(b.r.vehicle))));
 const paid=C.filter(x=>x.debt<=0).length,owe=C.length-paid,debt=list('rentals').filter(rDue).reduce((s,r)=>s+rdebt(r),0),todayN=cashData(today,today).car.n;
 return{V,R,inc,pct,C,paid,owe,debt,todayN,nDrv:list('drivers').filter(d=>!d.void).length}}
// END PART fleet-totals
// BEGIN PART fleet-today-rows
function nhTodayRows(h:{C:DashRow[]}){const O=ops(),chains=new Map<string,Set<string>>();
 for(const x of rchains(list('rentals'))){const ids=new Set(x.R.map(y=>y.id));for(const y of x.R)chains.set(y.id,ids)}
 return h.C.map(c=>{const ids=chains.get(c.r.id)||new Set([c.r.id]),x=c.r.daily?dayItem(c.r):null,L=offSet(c.r),off=x?!x.due:!!(L&&L.has(today))||pauseMap(c.r,today).has(today),due=x?x.due:off?0:c.dd,paid=sum(O.filter(o=>o.date===today&&rentPayment(o)&&ids.has(o.rental!)));
 const st=c.debt<=0?['g','✅ Тўланган']:paid>0?['y','◐ Қисман тўланган']:c.debt>due&&due>0?['r','⏰ Кечиккан']:c.debt>due?['r','⏰ Кечиккан']:['o','○ Тўланмаган'];if(!classic&&x){return {...c,due:x.due,paid,off:!x.due,st:[x.state==='paid'?'g':x.state==='part'?'y':'r',x.label]}}return{...c,due,paid,off,st}})}
// END PART fleet-today-rows
// BEGIN PART fleet-sort
function carSort(){const R0=list('rentals'),rentedNow=(v:DashVehicle)=>R0.some(r=>r.vehicle===v.id&&assignedNow(r)),d30=calAdd(today,-30),inc30:Record<string,number>={};for(const o of ops())if(isIn(o)&&o.vehicle&&o.date>=d30)inc30[o.vehicle]=(inc30[o.vehicle]||0)+(+o.amount||0);return list('vehicles').sort((a,b)=>((rentedNow(b) as unknown as number)-(rentedNow(a) as unknown as number))||((inc30[b.id]||0)-(inc30[a.id]||0))||String(a.plate||'').replace(/\s/g,'').localeCompare(String(b.plate||'').replace(/\s/g,'')))}
// END PART fleet-sort
