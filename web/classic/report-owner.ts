type ReportPause={from:string;to?:string};
type ReportRent={id:string;vehicle:string;from:string;end?:string;to:string;daily:number;driver?:string;tenant?:string;phone?:string;void?:boolean;contractUntil?:string;pauses?:ReportPause[]};
type ReportVehicle={id:string;name?:string;plate?:string;void?:boolean;buyDate?:string;diagnosticUntil?:string;passiveUntil?:string};
type ReportDriver={id:string;name:string;phone?:string;passport?:string;license?:string;void?:boolean};
type ReportContract={id:string;property:string;tenant?:string;phone?:string;start?:string;end?:string;rent:number;day:number;void?:boolean};
type ReportProperty={id:string;name?:string;address?:string;void?:boolean};
type ReportOp={id:string;date:string;kind:string;type?:string;amount:number;vehicle?:string;rental:string;property?:string;contract:string;method?:string;note?:string;usdRate?:number|string};
type ReportEcon={paid:number;out:number;idle:number;occ:number;debt:number;cost:number;left:number;pct:number|null;eta:number|null};
type ReportDue={label:string;date:string;name:string;attr:string;n:number};
type ReportFleetRow={v:ReportVehicle;r?:ReportRent;pause?:ReportPause;passive:boolean;free:boolean};
type ReportSearchRow={kind:string;id:string;title:string;info:string;inc?:boolean;amt?:string;sub?:string};
type ReportSearchTable={contracts:ReportContract;properties:ReportProperty;vehicles:ReportVehicle;drivers:ReportDriver};
type ReportSearchArgs={contracts:()=>ReportContract[];properties:()=>ReportProperty[];vehicles:()=>ReportVehicle[];drivers:()=>ReportDriver[];operations:()=>ReportOp[];propertyName:(id:string)=>string;tenant:(id:string)=>string|undefined;investor:(o:ReportOp)=>string;formatAmount:(o:ReportOp)=>string};
declare const today:string,ym:string,rf:string,rt:string,scope:string,q:string,classic:boolean;
declare const D:{vehicles:Record<string,ReportVehicle>;rentals:Record<string,ReportRent>;drivers:Record<string,ReportDriver>;contracts:Record<string,ReportContract>;properties:Record<string,ReportProperty>;ops:Record<string,ReportOp>};
declare const PROF:{owner?:boolean}|null,OPEN:Record<string,boolean>,ownerSort:'net'|'paid'|'out'|'idle',pending:unknown[]|null,pendAll:unknown[]|null;
declare const VD:[string,string][],ICON:Record<string,string>,rpSections:Record<string,string>,rpSelection:string;
declare const RPR:{off?:boolean;searchData?:(q:string,a:ReportSearchArgs)=>{query:string;rows:ReportSearchRow[]}};
interface Window{RPR?:typeof RPR}
declare function list<K extends keyof ReportSearchTable>(t:K):ReportSearchTable[K][];
declare function list(t:'rentals'):ReportRent[];
declare function ops():ReportOp[];
declare function sum(o:{amount:number}[]):number;
declare function isIn(o:ReportOp):boolean;
declare function day(n:number):string;
declare function calAdd(d:string,n:number):string;
declare function calMon(m:string,n:number):string;
declare function rtotal(r:ReportRent):number;
declare function rentalPayments(id:string):ReportOp[];
declare function state(c:ReportContract):{next:string;left:number;debt:number;days:number;since?:string};
declare function cents(n:number):number;
declare function offSet(r:ReportRent):Set<string>|null;
declare function offD(r:ReportRent):number;
declare function rdaily(r:ReportRent,d?:string):number;
declare function num(v:number):string;
declare function usdT(v:number):string;
declare function debtT(a:number,b:number):string;
declare function carEcon(v:ReportVehicle):ReportEcon;
declare function assignedNow(r:ReportRent):boolean;
declare function carKind(v:ReportVehicle,R:ReportRent[]):string;
declare function dleft(d:string):number;
declare function vname(id:string):string;
declare function esc(s:unknown):string;
declare function vdv(v:ReportVehicle,k:string,id:string):string;
declare function active(c:ReportContract):boolean;
declare function pname(id:string):string;
declare function nhCarData():unknown;
declare function nhTodayRows(h:unknown):{r:ReportRent;debt:number;due:number}[];
declare function fdt(d:string):string;
declare function ownerPart(k:string,d:unknown,h:string):string;
declare function opInvL(o:ReportOp):string;
declare function aptIn(o:ReportOp):boolean;
declare function aptAmt(o:ReportOp):string;
declare function money(v:number,r:number):string;
declare function rate(d?:string):number;
declare function carLineData(v:ReportVehicle,R:ReportRent[]):unknown;
declare function repKey():string;
declare function iso(d:Date):string;
declare function homeData():{oR:ReportRent[];aC:ReportContract[];occ:number;tot:number;busy:number;debt:number};
declare function drvBal(d:ReportDriver):{bal:number};
declare function usd(v:number,r:number):string;
declare function rDue(r:ReportRent):boolean;
declare function rdebt(r:ReportRent):number;
declare function dPicI(d:ReportDriver):{src:string;stk?:boolean|number;zoom?:string}|null;
declare function fileList(s:string):{kind:string;asset:string}[];
declare function isImg(f:{kind:string;asset:string}):boolean;
declare function dIni(d:ReportDriver):string;
declare function hit(s:string):boolean;
// BEGIN PART owner-forecast
function ncForecast(days:number){
 const until=day(days);
 let cars=0,homes=0;
 for(const r of list('rentals')){
  if(!(+r.daily>0)||!r.from||r.from>today||r.end&&r.end<=day(1)||!D.vehicles[r.vehicle]||D.vehicles[r.vehicle].void)continue;
  const last=[until,r.contractUntil,r.end&&calAdd(r.end,-1)].filter(Boolean).sort()[0];
  if(last!<r.from||last!<=today)continue;
  const charge=(end:string)=>rtotal({...r,end}),paid=sum(rentalPayments(r.id));
  const accrued=r.from>today?0:charge(day(1));
  cars+=Math.max(0,charge(calAdd(last!,1))-Math.max(accrued,paid))
 }
 for(const c of list('contracts')){
  if(!c.start||c.start>until||!(c.rent>0)||c.end&&c.end<=today)continue;
  const x=state(c);if(!x.next)continue;
  for(let i=1;i<=days;i++){
   const d=day(i);if(d<x.next||d<c.start||c.end&&d>c.end)continue;
   const [y,m,k]=d.split('-').map(Number);
   if(k===Math.min(+c.day,new Date(Date.UTC(y,m,0)).getUTCDate()))homes+=cents(d===x.next?x.left:c.rent)/100
  }
 }
 return {cars,homes}
}
function ncIdle(){
 const leases=list('rentals'),cars=list('vehicles');
 let pause=0,free=0,unknown=0;
 for(const v of cars){
  const R=leases.filter(r=>r.vehicle===v.id&&r.from&&r.from<=today).sort((a,b)=>b.from.localeCompare(a.from));
  const start=v.buyDate||R[R.length-1]?.from;
  if(!start){unknown++;continue}
  for(let i=0;i<30;i++){
   const d=day(-i);if(d<start)break;
   const r=R.find(x=>x.from<=d&&(x.daily?!x.end||x.end>d:x.to>=d));
   if(r){
    if(!r.daily||!Array.isArray(r.pauses)||!r.pauses.some(p=>p?.from&&p.from<=d&&(!p.to||p.to>=d)))continue;
    const off=offSet(r);
    if(off?off.has(d):Math.round((Date.parse(d)-Date.parse(r.from))/86400000)%30>=30-offD(r))continue;
    pause+=rdaily(r,d)
   }else{
    const last=R.find(x=>x.daily>0&&x.from<=d);
    if(last)free+=rdaily(last,d);else unknown++
   }
  }
 }
 return {pause,free,unknown}
}
function ncReportState(){
 const flow=(filter:(o:ReportOp)=>boolean)=>{const rows=ops().filter(filter),inc=sum(rows.filter(isIn)),out=sum(rows.filter(o=>o.kind==='out'));return [inc,out,inc-out]};
 const now=flow(o=>o.date===today),prev=calMon(ym,-1),a=flow(o=>o.date?.startsWith(ym)),b=flow(o=>o.date?.startsWith(prev));
 const values=['Кирим','Харажат','Соф оқим'];
 const estimates=[7,30].map(d=>{const f=ncForecast(d);return [d+' кун','Авто '+num(f.cars)+' сўм · Уй '+usdT(f.homes),debtT(f.cars,f.homes)]});
 const lost=ncIdle();return {now,a,b,values,estimates,lost};
}
// END PART owner-forecast
// BEGIN PART owner-ranking
function ownerRankState(){
 const a=list('vehicles').map(v=>({v,...carEcon(v)}));
 const keys={net:'Соф тушум',paid:'Тушум',out:'Харажат',idle:'Бўш кун'};
 const val=(x:ReportEcon)=>ownerSort==='net'?x.paid-x.out:x[ownerSort];
 a.sort((x,y)=>val(y)-val(x));
 return {a,keys,val};
}
// END PART owner-ranking
// BEGIN PART owner-fleet
function rpFleet(){
 const rentals=list('rentals').filter(r=>!r.void&&assignedNow(r));
 return list('vehicles').filter(v=>!v.void).map(v=>{
  const r=rentals.find(a=>a.vehicle===v.id),k=carKind(v,rentals);
  const pause=r?.pauses?.find?.(p=>p?.from<=today&&(!p.to||p.to>=today));
  const passive=!!pause||k==='off'||k==='fix';
  return {v,r,pause,passive,free:!passive&&!r};
 });
}
function rpDates(F:ReportFleetRow[]){
 const a:ReportDue[]=[],push=(label:string,date:string|undefined,name:string,attr:string)=>{if(date&&Number.isFinite(dleft(date)))a.push({label,date,name,attr,n:dleft(date)})};
 for(const {v,r,pause} of F){
  const name=vname(v.id),go='data-vopen="'+esc(v.id)+'"';
  for(const [k,l] of VD)push(l,vdv(v,k,v.id),name,go);
  push('Диагностика',v.diagnosticUntil,name,go);
  push('Шартнома',r?.to||r?.contractUntil,name,go);
  push('Пассив',pause?.to||v.passiveUntil,name,go);
 }
 for(const c of list('contracts').filter(active))push('Шартнома',c.end,pname(c.property),'data-hopen="'+esc(c.id)+'"');
 return a.sort((x,y)=>x.n-y.n);
}
function rpRing(x:ReportDue){
 const c=x.n<=7?'red':x.n<=30?'amber':'green';
 return `<button type="button" class="rp-due" ${x.attr}><span class="rp-wheel ${c}" data-urgency="${x.n<0?0:x.n<=3?1:x.n<=7?2:x.n<=14?3:x.n<=30?4:5}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="20" pathLength="100" stroke-dasharray="${Math.min(100,Math.max(3,x.n*100/90))} 100"/></svg><b>${x.n<0?'!':x.n}</b></span><strong>${esc(x.label)}</strong><small>${x.n<0?-x.n+' кун ўтди':x.n?'кун қолди':'Бугун'} · ${esc(x.name)}</small></button>`;
}
// END PART owner-fleet
// BEGIN PART owner-expected
function rpExpected(){
 return nhTodayRows(nhCarData()).filter(c=>c.r.from<=today&&c.debt>0&&c.due>0).map(c=>({...c,left:Math.min(c.due,c.debt)}));
}
function rpInGroup(o:ReportFleetRow,k:string){return k==='idle'?o.passive:k==='live'?!o.passive:k==='rent'?!!o.r&&!o.passive:o.free}
const rpDueD=(x:ReportDue)=>{const m=/^data-(vopen|hopen)="(.*)"$/.exec(x.attr)||[];return{at:m[1]||'vopen',id:(m[2]||'').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n)),c:x.n<=7?'red':x.n<=30?'amber':'green',u:String(x.n<0?0:x.n<=3?1:x.n<=7?2:x.n<=14?3:x.n<=30?4:5),dash:Math.min(100,Math.max(3,x.n*100/90))+' 100',b:String(x.n<0?'!':x.n),label:x.label,sm:(x.n<0?-x.n+' кун ўтди':x.n?'кун қолди':'Бугун')+' · '+x.name}};
function rpOverview(inc:number,out:number,debt:number,debtU=0){
 const seenDates=new Set();
 const F=rpFleet(),due=rpDates(F),pending=rpExpected().reduce((n,c)=>n+c.left,0);
 const tile=(k:string,n:number,label=rpSections[k],unit='')=>`<button type="button" ${k==='debt'?'data-p="debts"':'data-rp-view="'+k+'"'}><span>${label}</span><b data-rp-number>${num(n)}${unit}</b>${k==='debt'&&debtU?`<small>🏢 + ${usdT(debtU)}</small>`:''}</button>`;
 const symbols:Record<string,string>={drivers:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21a8 7 0 0 1 16 0',calendar:'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',reports:'M4 20h16M6 16v-4m6 4V4m6 12V8'};
 const links=[['vehicles','Машиналар'],['drivers','Ҳайдовчилар'],['money','Тўловлар'],['calendar','Календар'],['reports','Ҳисобот'],['menu','Созламалар']];
 const tileD=(k:string,n:number,label=rpSections[k],unit='')=>({a:k==='debt'?{'data-p':'debts'}:{'data-rp-view':k},label,amount:num(n)+unit,extra:k==='debt'&&debtU?'🏢 + '+usdT(debtU):''});
 const shown=due.filter(x=>{if(seenDates.has(x.label))return false;seenDates.add(x.label);return true});
 const D0={date:fdt(today),net:tileD('net',inc-out,'Шу ой · соф пул оқими',' сўм'),grid:[tileD('received',inc,'Ойлик кирим'),tileD('spent',out,'Ойлик харажат'),tileD('expected',pending,'Бугун · авто қолдиғи'),tileD('debt',debt,'Жами қарз')],fleet:['live','idle','rent','free'].map(k=>tileD(k,F.filter(o=>rpInGroup(o,k)).length)),links:links.map(([p,title])=>({p,title,path:symbols[p]||ICON[p]})),dueTotal:due.length,dates:shown.map(rpDueD)};
 return ownerPart('homeOverview',D0,`<section class="rp-summary"><div class="rp-heading"><strong>Rental Pro</strong><small>${esc(fdt(today))} · UZS</small></div><div class="rp-total">${tile('net',inc-out,'Шу ой · соф пул оқими',' сўм')}</div><div class="rp-grid">${tile('received',inc,'Ойлик кирим')}${tile('spent',out,'Ойлик харажат')}${tile('expected',pending,'Бугун · авто қолдиғи')}${tile('debt',debt,'Жами қарз')}</div><div class="rp-counts">${['live','idle','rent','free'].map(k=>tile(k,F.filter(o=>rpInGroup(o,k)).length)).join('')}</div><div class="rp-links">${links.map(([p,l])=>`<button type="button" data-p="${p}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[p]||ICON[p]}"/></svg>${l}</button>`).join('')}</div><button type="button" class="rp-more" data-rp-view="dates">Муддатлар · ${due.length} ›</button><div class="rp-dates">${shown.map(rpRing).join('')}</div></section>`);
}
// END PART owner-expected
// BEGIN PART owner-detail
function opRowD(o:ReportOp){return{id:String(o.id),type:String(o.type),info:[o.date,D.contracts[o.contract]?.tenant,opInvL(o),o.method,o.note].filter(Boolean).join(', '),inc:o.kind==='in',...((m:string)=>{const r=/^(.*?) <small class="usd">(.*)<\/small>$/.exec(m);return r?{amt:(o.kind==='in'?'+':'−')+r[1]+' ',sub:r[2]}:{amt:(o.kind==='in'?'+':'−')+m,sub:''}})(aptIn(o)?aptAmt(o):money(o.amount,+o.usdRate!||rate(o.date)))}}
function rpDetData(){
 const k=rpSelection,F=rpFleet(),d:{t:string;kind:string;ops:ReturnType<typeof opRowD>[];dates:ReturnType<typeof rpDueD>[];exp:{id:string;t:string;b:string}[];cars:unknown[]}={t:rpSections[k],kind:k==='dates'?'dates':k==='expected'?'exp':['live','idle','rent','free'].includes(k)?'cars':'ops',ops:[],dates:[],exp:[],cars:[]};
 if(['received','spent','net'].includes(k))d.ops=ops().filter(o=>o.date?.startsWith(ym)&&((k!=='spent'&&isIn(o))||(k!=='received'&&o.kind==='out'))).sort((x,y)=>y.date.localeCompare(x.date)).map(opRowD);
 else if(k==='dates')d.dates=rpDates(F).map(rpDueD);
 else if(k==='expected')d.exp=rpExpected().map(c=>({id:String(c.r.vehicle),t:vname(c.r.vehicle)+' · '+c.r.tenant,b:num(c.left)+' сўм'}));
 else if(d.kind==='cars'){const R=list('rentals');d.cars=F.filter(o=>rpInGroup(o,k)).map(o=>carLineData(o.v,R))}
 return d;
}
// END PART owner-detail
// BEGIN PART report-scope
function inScope(o:ReportOp,sc:string){const[k,i]=sc.split(':');return !k||(k==='p'?(o.property===i||D.contracts[o.contract]?.property===i):k==='c'?o.contract===i:o.vehicle===i)}
function repOps(){return ops().filter(o=>(!rf||o.date>=rf)&&(!rt||o.date<=rt)&&inScope(o,scope)).sort((a,b)=>b.date.localeCompare(a.date))}
// END PART report-scope
// BEGIN PART report-chart
function repHeroState(){
 const [k0,i0]=scope.split(':'),inScope=(o:ReportOp)=>!k0||(k0==='p'?(o.property===i0||D.contracts[o.contract]?.property===i0):k0==='c'?o.contract===i0:o.vehicle===i0);
 const O=repOps(),inc=sum(O.filter(isIn)),out=sum(O.filter(o=>o.kind==='out')),pr=inc-out,key=repKey();
 const all=ops().map(o=>o.date).sort(),from=rf||all[0]||today,to=rt||today,len=Math.max(1,Math.round((Date.parse(to)-Date.parse(from))/864e5)+1);
 const sh=(d:string,n:number)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return iso(x)};
 const pf=sh(from,-len),pt=sh(from,-1),PO=(rf?ops().filter(o=>o.date>=pf&&o.date<=pt&&inScope(o)):[]),pp=sum(PO.filter(isIn))-sum(PO.filter(o=>o.kind==='out'));
 const pct=rf&&PO.length&&pp?Math.round((pr-pp)/Math.abs(pp)*100):null,marg=inc?Math.max(0,Math.min(100,Math.round(pr/inc*100))):0;
 const NM:Record<string,string>={a:'Бутун даврдаги',0:'Бугунги',6:'Шу ҳафтадаги',m:'Шу ойдаги',q:'Шу чоракдаги',y:'Шу йилдаги',c:'Танланган даврдаги'};
 const B:[string,string,string][]=[];
 if(len<=10){for(let d=from;d<=to;d=sh(d,1))B.push([d,d,d.slice(8,10)+'.'+d.slice(5,7)])}
 else if(len<=62){for(let d=from;d<=to;d=sh(d,7)){const e=sh(d,6)<to?sh(d,6):to;B.push([d,e,d.slice(8,10)+'–'+e.slice(8,10)])}}
 else{const MN=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];let y=+from.slice(0,4),m=+from.slice(5,7);while(true){const a=y+'-'+String(m).padStart(2,'0'),st=a+'-01'<from?from:a+'-01',en=sh(iso(new Date(y,m,1)),-1);B.push([st,en>to?to:en,MN[m-1]+(len>370?' '+String(y).slice(2):'')]);if(en>=to)break;m++;if(m>12){m=1;y++}}
  if(B.length>24){const Y:Record<string,[string,string,string]>={};B.forEach(b=>{const k=b[0].slice(0,4);Y[k]=Y[k]?[Y[k][0],b[1],k]:[b[0],b[1],k]});B.length=0;B.push(...Object.values(Y))}}
 const S=B.map(([a,b,l])=>{const X=O.filter(o=>o.date>=a&&o.date<=b);return{l,i:sum(X.filter(isIn)),o:sum(X.filter(o=>o.kind==='out'))}});
 const mx=Math.max(1,...S.flatMap(z=>[z.i,z.o])),W=600,H=170,L=44,R=14,T=12,Bt=28,cw=W-L-R,ch=H-T-Bt,xs=(j:number)=>L+(S.length<2?cw/2:j*cw/(S.length-1)),ys=(v:number)=>T+ch-v/mx*ch;
 const fmt=(v:number)=>v>=1e9?(v/1e9).toFixed(1).replace('.0','')+'B':v>=1e6?(v/1e6).toFixed(v>=1e7?0:1).replace('.0','')+'M':v>=1e3?Math.round(v/1e3)+'K':String(Math.round(v));
 const vOf=(o:ReportOp)=>o.vehicle||D.rentals[o.rental]?.vehicle||'',pOf=(o:ReportOp)=>o.property||D.contracts[o.contract]?.property||'';
 const IN=O.filter(isIn),cI=IN.filter(o=>vOf(o)),aI=IN.filter(o=>!vOf(o)&&pOf(o)),cs=sum(cI),as=sum(aI),tot=Math.max(1,cs+as);
 const top=(a:ReportOp[],f:(o:ReportOp)=>string)=>{const g:Record<string,number>={};a.forEach(o=>{const k=f(o);g[k]=(g[k]||0)+o.amount});const e=Object.entries(g).sort((x,y)=>y[1]-x[1])[0];return e};
 const tc=top(cI,vOf),ta=top(aI,pOf),nV=list('vehicles').filter(v=>!v.void).length,nP=list('properties').filter(v=>!v.void).length;
 const h=homeData(),oRd=h.oR.filter(r=>+r.daily),avgD=oRd.length?Math.round(sum(oRd.map(r=>({amount:rdaily(r,today)})))/oRd.length):0,aCr=h.aC.filter(c=>+c.rent),avgM=aCr.length?Math.round(aCr.reduce((n,c)=>n+cents(c.rent),0)/aCr.length)/100:0;
 return {O,inc,out,pr,key,pct,marg,NM,S,mx,W,H,L,R,T,ch,xs,ys,fmt,cs,as,tot,tc,ta,nV,nP,h,avgD,avgM};
}
function repHeroData(){
 const {O,inc,out,pr,key,pct,marg,NM,S,mx,W,H,L,R,T,ch,xs,ys,fmt,cs,as,tot,tc,ta,nV,nP,h,avgD,avgM}=repHeroState();
 const step=Math.max(1,Math.ceil(S.length/6)),f1=(n:number)=>n.toFixed(1),points=(k:"i"|"o")=>S.map((z,j)=>({x:f1(xs(j)),y:f1(ys(z[k]))}));
 return {key,title:NM[key]+' соф фойда',profit:(pr<0?'−':'')+num(Math.abs(pr))+' сўм',negative:pr<0,pct,marg,inc:num(inc)+' сўм',out:num(out)+' сўм',count:nV+' авто ва '+nP+' уй',has:!!O.length,incShort:fmt(inc),outShort:fmt(out),graph:{w:W,h:H,l:L,r:W-R,grid:[0,.5,1].map(f=>({y:f1(T+ch-f*ch),ty:f1(T+ch-f*ch+4),label:fmt(mx*f)})),incoming:points('i'),outgoing:points('o'),labels:S.flatMap((z,j)=>j%step?[]:[{x:f1(xs(j)),label:z.l}])},
 bars:[{title:'🚗 Автомобиллар ижараси ('+nV+' та)',value:num(cs)+' сўм',pct:Math.round(cs/tot*100),color:'#3b82f6',sub:tc?'Энг сердаромад: '+vname(tc[0])+' ('+num(tc[1])+' сўм)':'Бу даврда тушум йўқ'},{title:'🏠 Квартиралар ижараси ('+nP+' та)',value:num(as)+' сўм',pct:Math.round(as/tot*100),color:'#8b5cf6',sub:ta?'Энг сердаромад: '+pname(ta[0])+' ('+num(ta[1])+' сўм)':'Бу даврда тушум йўқ'}],
 occupancy:h.occ+'%',busy:h.tot+' та объектдан '+(h.oR.length+h.busy)+' таси банд',avg:num(avgD)+' сўм/кун',homeAvg:'Квартира: '+usdT(avgM)+'/ой'};
}
// END PART report-chart
// BEGIN PART report-detail
const REP_EXG:[string,RegExp][]=[['⛽ Ёқилғи',/ёқилғи|бензин|газ|заряд|метан|пропан/i],['🔧 Таъмир',/таъмир|уста|эҳтиёт|шина|балон|кузов|ремонт/i],['🛢 Хизмат кўрсатиш',/мой|техкўрик|техосмотр|фильтр|хизмат/i],['🛡 Суғурта',/суғурта|осаго|каско/i],['📑 Ҳужжатлар',/нотариус|ишончнома|рўйхатдан|расмийлаштир|рухсатнома|тонировка/i]];
function repExGroups(O:ReportOp[]){const G:Record<string,number>={};for(const o of O.filter(o=>o.kind==='out')){const g=(REP_EXG.find(([,re])=>re.test(String(o.type||'')+' '+String(o.note||'')))||['📦 Бошқа'])[0];G[g]=(G[g]||0)+(+o.amount||0)}return Object.entries(G).sort((a,b)=>b[1]-a[1])}
function repCarProfit(O:ReportOp[]){const M:Record<string,{i:number;o:number}>={},vOf=(o:ReportOp)=>o.vehicle||(o.rental&&D.rentals[o.rental]?D.rentals[o.rental].vehicle:'');for(const o of O){const v=vOf(o);if(!v||!D.vehicles[v])continue;const x=M[v]=M[v]||{i:0,o:0};if(isIn(o))x.i+=+o.amount||0;else if(o.kind==='out')x.o+=+o.amount||0}return Object.entries(M).map(([v,x])=>({v,...x,p:x.i-x.o})).sort((a,b)=>b.p-a.p)}
function repDrvPay(O:ReportOp[]){const M:Record<string,{k:string;n:number;s:number;name:string|undefined}>={};for(const o of O){if(!isIn(o)||!o.rental)continue;const r=D.rentals[o.rental];if(!r)continue;const k=r.driver&&D.drivers[r.driver]?'d:'+r.driver:'t:'+(r.tenant||'—');const x=M[k]=M[k]||{k,n:0,s:0,name:r.driver&&D.drivers[r.driver]?D.drivers[r.driver].name:(r.tenant||'—')};x.n++;x.s+=+o.amount||0}
 return Object.values(M).map(x=>{let debt=0;if(x.k.startsWith('d:')){const d=D.drivers[x.k.slice(2)];if(d){const b=drvBal({...d,id:x.k.slice(2)});debt=b.bal<0?-b.bal:0}}return{...x,debt}}).sort((a,b)=>b.s-a.s)}
function reportOwnerData(){
 const {a,keys,val}=ownerRankState(),n=ncReportState();
 return {open:!!OPEN.rank,sort:ownerSort,tabs:Object.entries(keys),rank:a.map((x,i)=>({id:x.v.id,title:(i+1)+'. '+vname(x.v.id),value:num(val(x))})),rankInfo:ownerSort==='idle'?'Охирги 90 кунгача':'Барча давр · капитал харажатсиз, сўм',
 day:n.values.map((t,i)=>[t+' · бугун','Шу ой '+num(n.a[i])+' · Ўтган ой '+num(n.b[i]),num(n.now[i])+' сўм']),estimates:n.estimates,lost:[['Бўш кунлар','Охирги маълум кунлик нархда',num(n.lost.free)+' сўм'],['Пассив кунлар','Дам олиш кунларисиз',num(n.lost.pause)+' сўм']]};
}
function reportDetailData(){
 const O=repOps(),i=sum(O.filter(isIn)),x=sum(O.filter(o=>o.kind==='out'));
 const EG=repExGroups(O),exT=EG.reduce((a,[,v])=>a+v,0),hd=homeData();
 const amt=(n:number)=>{const r=rate();return{s:num(n)+' сўм',u:r?'$ '+usd(n,r):''}},plain=(s:unknown)=>({s:String(s),u:''});
 const item=(name:string|undefined,info:string,value:{s:string;u:string},extra:Record<string,boolean|string>={})=>({name,info,value,...extra});
 return{rf,rt,scope,period:(rf||'бошидан')+' / '+(rt||today),opts:[['','Ҳаммаси'],...list('properties').map(p=>['p:'+p.id,'Объект: '+p.name]),...list('contracts').map(c=>['c:'+c.id,'Ижарачи: '+c.tenant]),...list('vehicles').map(v=>['v:'+v.id,'Авто: '+vname(v.id)])],pending:pending?pending.length:null,
 fleet:list('vehicles').filter(v=>!v.void).map(v=>{const e=carEcon(v);return item(vname(v.id),'бандлик '+e.occ+'% · бўш '+e.idle+' кун'+(e.debt?' · қарз '+num(e.debt):''),plain(e.cost?(e.left<=0?'✅ оқлади':e.pct+'%'):''),{bold:true,...(!e.cost?{noteOnly:true,note:'нарх йўқ'}:e.left<=0?{sign:'g'}:{plain:true,note:e.eta?'~'+e.eta+' кун':'—'})})}),
 result:[item('Тушум','',amt(i)),item('Харажат','',amt(x)),item('Соф фойда','',amt(i-x),{sign:i-x<0?'r':'g'}),item('Умумий қарз','бугунги ҳолат, даврга боғлиқ эмас',amt(hd.debt),{sign:'r'})],
 expenses:EG.map(([g,v])=>item(g,exT?Math.round(v/exT*100)+'%':'',amt(v))),
 profit:repCarProfit(O).map(x=>item(vname(x.v),'тушум '+num(x.i)+' · харажат '+num(x.o),plain(num(x.p)),{bold:true,sign:x.p<0?'r':'g'})),
 drivers:repDrvPay(O).map(x=>item(x.name,x.n+' та тўлов'+(x.debt?' · қарзи '+num(x.debt):''),amt(x.s)))};
}
// END PART report-detail
// BEGIN PART debt-view
function debtsData(){
 const smsH=(p:string|undefined,t:string)=>p?'sms:'+String(p).replace(/[^\d+]/g,'')+'?&body='+encodeURIComponent(t):'',av=(d:ReportDriver|null)=>{if(!d)return null;const i=dPicI(d);if(i&&i.stk)return{src:String(i.src),stk:true,zoom:String(i.zoom)};const ph=!i?null:fileList('d:'+d.id).filter(x=>x.kind==='Фото'&&isImg(x))[0];return i?{src:String(i.src),stk:false,zoom:ph?String(ph.asset):''}:{ini:String(dIni(d))}};
 const a=list('contracts').map(c=>({c,...state(c)})).filter(x=>x.debt).sort((a,b)=>b.days-a.days);
 const r=list('rentals').filter(r=>rDue(r)&&rdebt(r)),rt=rate();
 return{cons:a.map(x=>{const last=ops().filter(o=>o.contract===x.c.id&&o.type==='Ижара').map(o=>o.date).sort().pop();return{id:String(x.c.id),tenant:String(x.c.tenant),info:`${x.c.phone}, қарз санаси ${x.since}, ${x.days} кун, охирги тўлов ${last||'йўқ'}, кейинги ${x.next||'йўқ'}`,debt:usdT(x.debt),sms:smsH(x.c.phone,`Ассалому алайкум, ${x.c.tenant}. ${pname(x.c.property)} ижараси бўйича қарзингиз ${usdT(x.debt)}. Илтимос, тўловни амалга оширинг.`)}}),
  rents:r.map(r=>{const dv=r.driver&&D.drivers[r.driver]?{...D.drivers[r.driver],id:r.driver}:null,n=rdebt(r);return{did:dv?String(dv.id):'',av:av(dv),tenant:String(r.tenant),vid:String(r.vehicle),vname:String(vname(r.vehicle)),from:String(r.from),som:num(n)+' сўм',usd:rt?'$ '+usd(n,rt):'',sms:smsH(r.phone,`Ассалому алайкум, ${r.tenant}. ${vname(r.vehicle)} автомобиль ижараси бўйича қарзингиз ${num(n)} сўм. Илтимос, тўловни амалга оширинг.`)}})}}
// END PART debt-view
// BEGIN PART search-view
function findData(){
 if(window.RPR&&!RPR.off&&typeof RPR.searchData==='function')return RPR.searchData(q,{
  contracts:()=>list('contracts'),properties:()=>list('properties'),
  vehicles:()=>list('vehicles'),drivers:()=>list('drivers'),operations:()=>ops(),
  propertyName:id=>pname(id),tenant:id=>D.contracts[id]?.tenant,investor:o=>opInvL(o),
  formatAmount:o=>aptIn(o)?aptAmt(o):money(o.amount,+o.usdRate!||rate(o.date))
 });
 const rows:ReportSearchRow[]=[],str=(x:unknown)=>String(x??''),add=<K extends keyof ReportSearchTable>(kind:string,t:K,f:(x:ReportSearchTable[K])=>unknown[],title:(x:ReportSearchTable[K])=>unknown,info:(x:ReportSearchTable[K])=>unknown)=>list(t).filter(x=>!x.void&&hit(f(x).join(' '))).forEach(x=>rows.push({kind,id:str(x.id),title:str(title(x)),info:str(info(x))}));
 if(q){
  add('contract','contracts',c=>[c.tenant,c.phone,pname(c.property)],c=>c.tenant,c=>c.phone);
  add('property','properties',p=>[p.name,p.address],p=>p.name,p=>p.address);
  add('vehicle','vehicles',v=>[v.name,v.plate],v=>v.name,v=>v.plate);
  add('driver','drivers',d=>[d.name,d.phone,d.passport,d.license],d=>d.name,d=>[d.phone,d.passport].filter(Boolean).join(', '));
  for(const o of ops().filter(o=>hit([o.type,o.date,o.amount,o.note,D.contracts[o.contract]?.tenant].join(' ')))){
   const inc=o.kind==='in',m=aptIn(o)?aptAmt(o):money(o.amount,+o.usdRate!||rate(o.date)),r=/^(.*?) <small class="usd">(.*)<\/small>$/.exec(m);
   rows.push({kind:'operation',id:str(o.id),title:str(o.type),info:[o.date,D.contracts[o.contract]?.tenant,opInvL(o),o.method,o.note].filter(Boolean).join(', '),inc,amt:(inc?'+':'−')+(r?r[1]+' ':m),sub:r?r[2]:''});
  }
 }
 return{query:q,rows}
}
// END PART search-view
// BEGIN PART backup-view
function backupPageData(){
 const total=Object.values(D).reduce((n,o)=>n+Object.keys(o).length,0),names:Record<string,string>={ops:'Кирим-чиқим',contracts:'Шартномалар',properties:'Квартиралар',vehicles:'Автолар',drivers:'Ҳайдовчилар',rentals:'Авто ижара'};
 return{server:!!(!classic&&PROF?.owner),total,csv:['ops','contracts','properties','vehicles','drivers','rentals'].filter(t=>D[t as keyof typeof D]).map(id=>({id,label:names[id]||id})),pending:pending&&pendAll?{added:pending.length,changed:pendAll.length-pending.length,all:pendAll.length}:null}
}
// END PART backup-view
