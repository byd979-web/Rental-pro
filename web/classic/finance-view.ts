type FvNum=number|string;
type FvRent={id:string;vehicle:string;from:string;daily:number;driver:string;tenant?:string;pauses?:{from:string;to?:string}[];end?:string};
type FvVehicle={id:string;name?:string;plate?:string;void?:boolean};
type FvInvestor={id:string;name:string;since:string;basis?:string;share:FvNum;void?:boolean};
type FvOp={id:string;date:string;amount:number;kind:string;type?:string;time?:string;ts:FvNum;method?:string;note?:string;receipt?:string;vehicle?:string;rental:string;usdRate:FvNum;capex?:boolean;void?:boolean};
type FvPayout=FvOp&{investor:string;what?:string;for?:string;provider?:string;reason?:string};
type FvCount={date:string;time:string;amount:number;by?:string;was?:number;ts:FvNum};
type FvPack={ops:FvOp[];sum:number;n:number;cars:number};
type FvCash={car:FvPack;apt:FvPack;other:FvPack;all:FvPack;[key:string]:FvPack};
type FvCashView={from:string;to:string;X:FvCash;g:FvPack;span:string;N:unknown[];L:unknown[]};
type FvHold={sum:number;c:FvCount;ask:(FvOp&{t:string})[];inc:FvOp[];out:FvOp[];pay:FvPayout[];own:FvOp[]};
type FvMonthCar={v:string;inc:number;out:number;net:number;own:number;cap:number;ex:[string,number][]};
type FvMonth={cars:FvMonthCar[];inc:number;out:number;pay:number;left:number;own:number;incBy:[string,number][];outBy:[string,number][];payBy:[string,number][];ownBy:[string,number][]};
type FvInvCalc={O:FvOp[];P:FvPayout[];earned:number;paid:number;kept:number;inc:number;exp:number};
type FvDayData={inc:FvOp[];out:FvOp[];si:number;so:number;spd:number;kept:number};
type FvEcon={cost:number;earned:number;paid:number;out:number;debt:number;pct:number|null;left:number;eta:number|null;occ:number};
type FvDayItem=ReturnType<typeof dayItem>;
type FvOwnerDay={rows:FvDayItem[];due:number;left:number;old:number;closed:FvRent[];oldClosed:number;oldAll:number;cash:FvPack;paid:number;rentPaid:number;covered:number;full:number;part:number;unpaid:number;prepaid:number;pre:number;pct:number};
declare const today:string,ym:string,classic:boolean,ownerFilter:string,HOLDER:string,MONP:string,MONN:string[],CASHP:string,CASHG:string,CASHV:string,CASHPS:Record<string,string>,CASHGS:Record<string,string>,armed:string,invDay:string,GN:Record<string,string>;
declare const D:{vehicles:Record<string,FvVehicle>;drivers:Record<string,{name?:string}>;investors:Record<string,FvInvestor>;rentals:Record<string,FvRent>};
declare let rpFrame:{ownerDay?:FvOwnerDay}|null;
declare function list(t:'rentals'):FvRent[];
declare function list(t:'vehicles'):FvVehicle[];
declare function list(t:'investors'):FvInvestor[];
declare function list(t:'payouts'):FvPayout[];
declare function ops():FvOp[];
declare function rdaily(r:FvRent):number;
declare function offSet(r:FvRent):Set<string>|null;
declare function offD(r:FvRent):number;
declare function rdebt(r:FvRent):number;
declare function ropen(r:FvRent):boolean;
declare function rDue(r:FvRent):boolean;
declare function rtotal(r:FvRent):number;
declare function rentalPayments(id:string):FvOp[];
declare function sum(o:{amount:number}[]):number;
declare function cashData(a:string,b:string):FvCash;
declare function cashG():FvCashView;
declare function cashListData(g:FvCashView):{rows:unknown[];msg:string};
declare function cashDays(a:string,b:string):{paid:number;part:number;due:number};
declare function cashLine(c:FvPack):string;
declare function cashWho(r:FvRent):{name:string};
declare function holdCalc():FvHold|null;
declare function holdCounts():FvCount[];
declare function holdBuy(o:FvOp):boolean;
declare function holdNow():string;
declare function holdSaid(o:FvPayout):string;
declare function homeData():{dR:unknown[];depUsd:number;depZ:number};
declare function fusd(n:number):string;
declare function opWho(o:FvOp):string;
declare function monCalc(m:string):FvMonth;
declare function monShift(m:string,n:number):string;
declare function num(n:FvNum):string;
declare function fdt(d:string):string;
declare function usdT(n:number):string;
declare function aptC(o:FvOp):number;
declare function vname(id:string):string;
declare function vPicI(id:string):{src:string;stk?:number|boolean;zoom?:string}|null;
declare function owPhone(r:FvRent):string;
declare function rate(d?:string):number;
declare function usd(n:number,r:number):string;
declare function quickPay(id:string):{arm:string;amount:number;had:number}|null;
declare function carEcon(v:FvVehicle):FvEcon;
declare function isIn(o:FvOp):boolean;
declare function invCalc(i:FvInvestor):FvInvCalc;
declare function invPaid(c:FvInvCalc,a:string,b:string):number;
declare function invMoney(n:number,r?:number):string;
declare function groupSum(o:FvOp[]):Record<string,{inc:number;out:number}>;
declare function calAdd(d:string,n:number):string;
declare function dayData(i:FvInvestor,d:string):FvDayData;
declare function opGroup(o:FvOp):string;
declare function invText(i:FvInvestor,d:string):string;
// BEGIN PART owner-day
function dayItem(r:FvRent){
 const rate=rdaily(r),off=offSet(r),age=Math.round((Date.parse(today)-Date.parse(r.from))/86400000);
 const paused=(Array.isArray(r.pauses)?r.pauses:[]).some(p=>p?.from&&p.from<=today&&(!p.to||p.to>=today));
 const rest=off?off.has(today):age%30>=30-offD(r);
 const due=paused||rest?0:rate,debt=rdebt(r),left=Math.min(due,debt),old=debt-left;
 const paid=sum(rentalPayments(r.id).filter(o=>o.date===today));
 const state=paused?'pause':rest?'off':!left?'paid':left<due?'part':'due';
 // pre — бугунги ҳақнинг олдинги тўловдан ёпилган қисми, adv — бугундан кейинги кунларга қолган пул. Фақат изоҳ учун.
 const all=sum(rentalPayments(r.id)),tot=rtotal(r),pre=Math.max(0,Math.min(due,all-paid-(tot-due))),adv=Math.max(0,all-tot);
 return {r,paid,due,left,old,pre,adv,state,label:{pause:'Пассив',off:'Дам олиш',paid:'Тўланган',part:'Қисман',due:'Тўланмаган'}[state]};
}
function ownerDay(){
 if(rpFrame?.ownerDay)return rpFrame.ownerDay;
 const rows=list('rentals').filter(r=>+r.daily>0&&r.from&&r.from<=today&&ropen(r)&&D.vehicles[r.vehicle]&&!D.vehicles[r.vehicle].void).map(dayItem);
 const total=(k:'due'|'left'|'paid'|'old'|'pre'|'adv')=>rows.reduce((a,b)=>a+b[k],0);
 const due=total('due'),left=total('left'),paid=total('paid'),old=total('old');
 const n=(k:string)=>rows.filter(x=>x.state===k).length,cash=cashData(today,today);
 // Ёпилган ижаралардан қолган қарз ҳам аввалги қарз: рўйхатдан тушиб қолмасин.
 const closed=list('rentals').filter(r=>r.from&&r.from<=today&&!(+r.daily>0&&ropen(r)&&D.vehicles[r.vehicle]&&!D.vehicles[r.vehicle].void)&&rDue(r)&&rdebt(r)>0);
 const oldClosed=closed.reduce((a,r)=>a+rdebt(r),0);
 // paid — кассага шу куни тушган пул (операциялардан). due−left — ҳақнинг қопланиши: олдинги тўловдан ҳам ёпилади.
 const data={rows,due,left,old,closed,oldClosed,oldAll:old+oldClosed,cash:cash.car,paid:cash.car.sum,rentPaid:paid,covered:due-left,full:n('paid'),part:n('part'),unpaid:n('due'),
  prepaid:total('adv'),pre:total('pre'),pct:due?Math.floor((due-left)*100/due):0};
 if(rpFrame)rpFrame.ownerDay=data;
 return data
}
// END PART owner-day

// BEGIN PART hold-view
function holdPageData(){
 const h=holdCalc(),L=holdCounts(),A=list('payouts').filter(p=>!p.void),by=(a:{date:string;ts:FvNum},b:{date:string;ts:FvNum})=>b.date.localeCompare(a.date)||(+b.ts||0)-(+a.ts||0),many=list('investors').filter(i=>!i.void).length>1;
 const Q=(a:unknown,s:unknown,b:unknown,c='')=>({a:String(a),s:String(s||''),b:String(b),c}),op=(o:FvOp)=>Q(o.type||'',[fdt(o.date),o.time,opWho(o),o.method,o.note].filter(Boolean).join(' · '),(o.kind==='in'?'+':'−')+num(o.amount),o.kind==='in'?'g':'r');
 const fold=(t:string,X:FvOp[],sg:string,c:string)=>({head:X.length?Q(t,X.length+' та ёзув ›',sg+num(sum(X)),c):Q(t,'ёзув йўқ','0'),rows:X.length?[...X].sort(by).map(op):null});
 const hd=homeData(),ro=document.documentElement.classList.contains('ro');
 return{holder:HOLDER,ro,date:today,time:holdNow(),summary:h?{amount:num(h.sum)+' сўм',last:fdt(h.c.date)+' '+h.c.time,neg:h.sum<0,when:h.c.time,
 ask:h.ask.map(o=>({key:o.t+':'+o.id,row:Q(o.type||'',[opWho(o),o.note].filter(Boolean).join(' · '),(o.kind==='in'?'+':'−')+num(o.amount),o.kind==='in'?'g':'r')})),
 items:[{head:Q('Санаб ёзилган пул',fdt(h.c.date)+' '+h.c.time+(h.c.by?' · '+h.c.by:''),num(h.c.amount)),rows:null},fold('Тушди',h.inc,'+','g'),fold('Харажат',h.out,'−','r'),{head:Q('Инвесторга берилди',h.pay.length+' та тўлов',(h.pay.length?'−':'')+num(sum(h.pay)),'r'),rows:null},...(h.own.length?[{head:Q('💼 Инвестор ўзи тўлаган',h.own.length+' та катта таъмир, қўлдаги пулдан айрилмади ›',num(sum(h.own))),rows:[...h.own].sort(by).map(op)}]:[])],buy:ops().some(holdBuy)}:null,
 deposit:Q('🔒 Қайтариладиган пул (депозит)','Ҳайдовчиларники, '+hd.dR.length+' та машина. Юқоридаги суммага кирмайди',fusd(hd.depUsd)+(hd.depZ?' + '+num(hd.depZ)+' сўм':'')),
 payouts:A.sort(by).slice(0,100).map(p=>({date:fdt(p.date)+(p.time?' '+p.time:''),note:[many&&D.investors[p.investor]?.name,p.what||'Инвесторга пул',p.for,p.provider||p.method].filter(Boolean).join(' · '),said:holdSaid(p),noReason:(p.what||'Инвесторга пул')==='Инвесторга пул',receipt:p.receipt||(/^po_[0-9a-f]{8}$/.test(p.id)?p.id.slice(3):''),amount:'−'+num(p.amount)})),
 counts:L.map(c=>Q(fdt(c.date)+' '+c.time,[c.by,c.was==null?'':'ҳисобда '+num(c.was)+(c.amount===c.was?', тўғри чиқди':', фарқ '+(c.amount>c.was?'+':'−')+num(Math.abs(c.amount-c.was)))].filter(Boolean).join(' · '),num(c.amount)))}
}
// END PART hold-view

// BEGIN PART month-view
function monData(){const M=MONP&&MONP<=ym?MONP:ym,x=monCalc(M),h=holdCalc(),mn=(m:string)=>MONN[+m.slice(5)-1]+' '+m.slice(0,4),sg=(n:number)=>(n<0?'−':'')+num(Math.abs(n));
 const Q=(a:unknown,s:unknown,b:unknown,c='',bold=false)=>({a:String(a),s:String(s||''),b:String(b),c,bold});
 const F=(t:string,s:string,L:[string,number][],b:string,c?:string)=>L.length?{head:Q(t,s+' ›',b,c),rows:L.map(([k,v])=>Q(k,'',num(v)))}:{head:Q(t,'ёзув йўқ','0'),rows:null};
 const T=x.cars.reduce((a,c)=>(a.i+=c.inc,a.o+=c.out,a),{i:0,o:0});
 const car=(c:FvMonthCar)=>{const v=D.vehicles[c.v]||{},L=[...c.ex.map(([k,n])=>Q(k,'','−'+num(n),'r')),...(c.own?[Q('💼 Шундан инвестор тўлагани','',num(c.own))]:[]),...(c.cap?[Q('🏷 Таннархга қўшилган','сотиб олиш ва расмийлаштириш, фойдадан айрилмайди',num(c.cap))]:[])];
  return{head:Q(vname(c.v)||v.plate||'Машина','Кирим '+num(c.inc)+' − харажат '+num(c.out)+(L.length?' ›':''),sg(c.net),c.net<0?'r':c.net>0?'g':''),rows:L.length?L:null}};
 return{holder:HOLDER,title:mn(M),prev:monShift(M,-1),next:monShift(M,1),last:M>=ym,
  inv:[F('Тушди','нимадан',x.incBy,'+'+num(x.inc),'g'),F('Харажат','нимага кетди',x.outBy,'−'+num(x.out),'r'),F('Инвесторга берилди','нимага',x.payBy,'−'+num(x.pay),'r'),{head:Q('Шу ойдан қолди','тушди − харажат − инвесторга берилди',sg(x.left),x.left<0?'r':'g',true),rows:null},...(x.own?[F('💼 Инвестор ўзи тўлаган','қолган пулдан айрилмади',x.ownBy,num(x.own))]:[])],
  hold:h?sg(h.sum):'',
  total:Q('Жами соф фойда','Кирим '+num(T.i)+' − харажат '+num(T.o),sg(T.i-T.o),T.i<T.o?'r':'g',true),cars:x.cars.map(car)}}
// END PART month-view

// BEGIN PART cash-page
function cashPageData(){
 const G=cashG(),{from,to,X,g,span,N,L}=G;
 const cap=CASHP==='today'?'Бугун тушди':CASHP==='yesterday'?'Кеча тушди':'Тушди',fmt=(label:string,amount:number,cls='')=>({label,amount:num(amount),cls});
 const k=CASHG==='car'?cashDays(from,to):null,a=k&&CASHP==='today'?ownerDay():null;
 return {...cashListData(G),classic,theme:document.documentElement.dataset.theme==='dark'?'☾':'☀',dateLabel:'📅 '+fdt(today),maxDate:today,
 periods:Object.entries(CASHPS).map(([key,label])=>({key,label,on:key===CASHP})),
 dates:CASHP==='date'?[{label:'Сана',key:'cashd',value:from}]:CASHP==='range'?[{label:'Санадан',key:'cash1',value:from},{label:'Санагача',key:'cash2',value:to}]:[],
 cap:cap+' · '+(CASHG==='all'?'барчаси':CASHGS[CASHG].replace(/^\S+ /,'').toLowerCase()),sum:num(g.sum)+' сўм',
 subtitle:(CASHG==='apt'?usdT(g.ops.reduce((n,o)=>n+aptC(o),0)/100)+' · ':'')+(CASHG==='car'?cashLine(g):g.n+' та тўлов')+' · '+span,
 groups:Object.entries(CASHGS).map(([key,label])=>({key,label,on:key===CASHG,amount:num(X[key].sum)})),
 views:CASHG==='car'?[{key:'cars',label:'Машиналар бўйича',on:CASHV==='cars'},{key:'ops',label:'Операциялар бўйича',on:CASHV==='ops'}]:[],
 more:N.length-L.length,
 due:k?[...(a?[fmt('Кутилган',a.due),fmt('Қопланган',a.covered,'g'),fmt('Бугунги қолдиқ',a.left,a.left?'r':'g'),fmt('Аввалги қарз',a.oldAll,a.oldAll?'r':'g'),fmt('Аввалги тўловлардан қопланди',a.pre),fmt('Кейинги кунларга аванс',a.prepaid)]:[]),{label:'Тўлиқ тўланган кун',amount:String(k.paid),cls:'g'},{label:'Қисман тўланган кун',amount:String(k.part),cls:'y'},{label:'Тўланмаган кун',amount:String(k.due),cls:'r'}]:[]}
}
// END PART cash-page

// BEGIN PART owner-payments
function ownerPaymentsData(){
 const a=ownerDay(),filters={all:'Барчаси',due:'Кутилган',left:'Қолдиқ бор',unpaid:'Тўламаган',part:'Қисман',paid:'Тўланган',old:'Эски қарз'};
 const rows=a.rows.filter(x=>ownerFilter==='due'?x.due:ownerFilter==='left'?x.left:ownerFilter==='unpaid'?x.state==='due':ownerFilter==='part'?x.state==='part':ownerFilter==='old'?x.old:ownerFilter==='paid'?x.state==='paid':true),ro=document.documentElement.classList.contains('ro');
 const car=(r:FvRent)=>{const v=D.vehicles[r.vehicle],i=vPicI(r.vehicle);return{vid:r.vehicle,name:v?.name||'Авто',plate:v?.plate||'',pic:i?{src:i.src,stk:!!i.stk,zoom:i.zoom}:null}};
 const call=(r:FvRent,on:number|boolean)=>({on:!!on,phone:on?owPhone(r):''});
 return{dark:document.documentElement.dataset.theme==='dark',date:'📅 '+fdt(today),paid:num(a.paid)+' сўм',line:cashLine(a.cash)+' ›',due:num(a.due),covered:num(a.covered),left:num(a.left),leftCls:a.left?'r':'g',pct:a.pct,
 cover:a.due?'Бугунги ижара ҳақининг '+a.pct+'% қопланган':'Бугун ижара ҳақи ҳисобланмади',pre:a.due&&a.pre?'Шундан аввалги тўловлардан: '+num(a.pre)+' сўм':'',adv:a.due&&a.prepaid?'Эртадан бошлаб кунларга аванс: '+num(a.prepaid)+' сўм':'',
 tabs:Object.entries(filters).map(([key,label])=>({key,label,on:key===ownerFilter})),title:ownerFilter==='old'?'Ҳозирги ижаралар · '+rows.length+' · '+num(a.old)+' сўм':'Кунлик ижара · '+rows.length,
 rows:rows.map(x=>{const r=x.r,rate=rdaily(r),days=rate>0?x.old/rate:0,tier=days>10?'critical':days>5?'high':days>2?'medium':'low';return{...car(r),rid:r.id,driver:D.drivers[r.driver]?.name||r.tenant||'—',state:x.state,label:x.label,cls:x.old?' risk-'+tier:'',go:ro?['data-vopen',r.vehicle]:['data-goform','vehicles:carpay:'+r.id],
 paid:'Тушди '+num(x.paid),left:'Қолдиқ '+num(x.left),pre:[x.pre?'Аввалги тўловдан қопланди '+num(x.pre)+' сўм':'',x.adv?'кейинги кунларга аванс '+num(x.adv)+' сўм':''].filter(Boolean).join(' · '),old:x.old?'Аввалги қарз '+num(x.old)+' сўм'+(days?' · ≈ '+(days<0.1?'<0,1':days.toFixed(1).replace('.',','))+' кунлик':''):'',call:call(r,x.left||x.old)}}),
 closedTitle:'Ижараси ёпилган, қарзи қолган · '+a.closed.length+' · '+num(a.oldClosed)+' сўм',closed:ownerFilter==='old'?a.closed.map(r=>({...car(r),rid:r.id,driver:cashWho(r).name,amount:num(rdebt(r))+' сўм',call:call(r,true)})):[]}
}
// END PART owner-payments

// BEGIN PART classic-day
function dayClassicData(){
 const a=list('rentals').filter(r=>r.daily&&r.from<=today&&(!r.end||rdebt(r))),R=rate(),m=(n:number)=>({text:num(n)+' сўм',usd:R?'$ '+usd(n,R):''});
 return{date:fdt(today),rows:a.map(r=>{const d=rdebt(r),p=d?quickPay(r.id):null,on=!!(p&&armed===p.arm);return{id:r.id,tenant:r.tenant||'',car:vname(r.vehicle),price:m(rdaily(r)),debt:d?m(d):null,quick:p?{on,amount:num(p.amount),had:p.had?num(p.had):'',who:cashWho(r).name}:null,ret:!r.end,retLabel:armed==='r'+r.id?'Тасдиқлайсизми?':'Қайтарди'}})}
}
// END PART classic-day

// BEGIN PART invest-view
function investData(){
 const V=list('vehicles').filter(v=>!v.void),E=V.map(v=>({v,e:carEcon({...v})}));
 const T=E.reduce((a,{e})=>(a.cost+=e.cost||0,a.earned+=e.earned,a.paid+=e.paid,a.out+=e.out,a.debt+=e.debt,a),{cost:0,earned:0,paid:0,out:0,debt:0});
 const net=T.paid-T.out,K=E.filter(({e})=>e.cost),pct=T.cost?Math.round(K.reduce((a,{e})=>a+e.earned-e.out,0)/T.cost*100):null;
 const I=list('investors').filter(i=>!i.void),PO=sum(list('payouts').filter(p=>!p.void));
 const months:{m:string;inc:number;out:number;net:number}[]=[];for(let k=5;k>=0;k--){const d=new Date(Date.UTC(+today.slice(0,4),+today.slice(5,7)-1-k,1)),m=d.toISOString().slice(0,7);const O=ops().filter(o=>o.date.slice(0,7)===m&&(o.vehicle||D.rentals[o.rental]));const inc=sum(O.filter(isIn)),out=sum(O.filter(o=>o.kind==='out'&&!o.capex));months.push({m,inc,out,net:inc-out})}
 const mx=Math.max(1,...months.map(x=>Math.abs(x.net)));
 const k=(l:string,v:unknown,c='')=>({l:String(l),v:String(v),c});
 const kpis=[k('Машиналарга тикилган',num(T.cost)),k('Ҳисобланган даромад',num(T.earned)),k('Тушган пул',num(T.paid),'g'),k('Ишлаш харажатлари',num(T.out),'r'),k('Соф фойда (тушган − харажат)',num(net),net>=0?'g':'r'),k('Таннарх қопланди'+(K.length<V.length?' (нархи ёзилган '+K.length+' та машина)':''),pct==null?'—':pct+'%'),k('Ҳайдовчилар қарзи',num(T.debt),T.debt?'r':''),...(I.length>1?[k('Инвесторларга берилган',num(PO))]:[])];
 const rows=E.sort((a,b)=>(b.e.pct??-1)-(a.e.pct??-1)).map(({v,e})=>({id:String(v.id),name:String(vname(v.id)),pct:e.pct==null?null:+e.pct,pc:e.pct!>=100?'g':e.pct!>=40?'y':'r',w:e.pct==null?0:Math.min(100,Math.max(0,e.pct)),info:'таннарх '+(e.cost?num(e.cost):'—')+' · даромад '+num(e.earned)+' · харажат '+num(e.out)+(e.left>0?' · қолди '+num(e.left):'')+(e.eta?' · ~'+e.eta+' кунда оқлайди':'')+' · бандлик '+e.occ+'%'}));
 const bars=months.map(x=>({lbl:x.m.slice(5)+'.'+x.m.slice(2,4),w:Math.round(Math.abs(x.net)/mx*100),neg:x.net<0,amt:(x.net<0?'−':'')+num(Math.abs(x.net))}));
 return{date:String(fdt(today)),kpis,rows,bars}}
// END PART invest-view

// BEGIN PART invest-cards
function invCardD(i:FvInvestor){
 const c=invCalc(i),net=i.basis!=='gross',y=calAdd(today,-1),k=(l:string,v:unknown,cls='')=>({l,v:String(v),cls}),months:Record<string,{inc:number;exp:number;paid:number}>={};
 for(const o of c.O){const m=o.date.slice(0,7),x=months[m]||(months[m]={inc:0,exp:0,paid:0});if(isIn(o))x.inc+=o.amount;else if(o.kind==='out'&&net)x.exp+=o.amount}
 for(const p of c.P){const m=p.date.slice(0,7),x=months[m]||(months[m]={inc:0,exp:0,paid:0});x.paid+=p.amount}
 const kpis=[k('Улуши',(+i.share||100)+'%'),k('Ҳисобланган маблағ ('+(net?'соф фойдадан':'киримдан')+')',num(c.earned)),k('Жами берилган',num(c.paid)),k('Бугун берилган',num(invPaid(c,today,today))),k('Кеча берилган',num(invPaid(c,y,y))),k('Шу ой берилган',num(invPaid(c,ym+'-01',today))),k('Қолдиқ (берилиши керак)',num(Math.max(0,c.kept)),c.kept>0?'y':'g'),k('Ортиқча берилган',num(Math.max(0,-c.kept)),c.kept<0?'r':'')];
 const totals=[{a:'Тушган пул (кирим)',b:'«'+i.since+'» дан бери',c:invMoney(c.inc),cls:'g',sign:'+'},...(net?[{a:'Харажатлар',b:'',c:invMoney(c.exp),cls:'r',sign:'−'}]:[])];
 const groups=groupSum(c.O);for(const g of ['car','home','other']){const x=groups[g];if(x.inc||x.out)totals.push({a:GN[g],b:'кирим '+num(x.inc)+(net?', харажат '+num(x.out):''),c:invMoney(x.inc-(net?x.out:0)),cls:'',sign:''})}
 const mrows=Object.keys(months).sort().reverse().slice(0,12).map(m=>{const x=months[m],sh=Math.max(0,Math.round((x.inc-x.exp)*(+i.share||100)/100));return{a:m,b:'кирим '+num(x.inc)+(net?', харажат '+num(x.exp):''),c:invMoney(sh),detail:'берилган '+num(x.paid)}});
 const payouts=[...c.P].sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id))).map(p=>({id:String(p.id),a:p.date,b:[p.method,p.note].filter(Boolean).join(', '),c:invMoney(p.amount),cls:'r',sign:'−',receipt:p.receipt||(/^po_[0-9a-f]{8}$/.test(p.id)?p.id.slice(3):''),armed:armed===p.id}));
 return{id:String(i.id),name:String(i.name),armed:armed===i.id,kpis,totals,months:mrows,payouts}
}
function invDayD(i:FvInvestor){
 const d=invDay||today,x=dayData(i,d),op=(o:FvOp,out:boolean)=>({type:String(o.type),who:opWho(o),note:[o.method,o.note].filter(Boolean).join(' · '),out,value:invMoney(o.amount,+o.usdRate||rate(o.date))});
 const groups=['car','home','other'].flatMap(g=>{const A=x.inc.filter(o=>opGroup(o)===g),B=x.out.filter(o=>opGroup(o)===g);return A.length||B.length?[{name:GN[g],inc:invMoney(sum(A)),out:invMoney(sum(B)),net:invMoney(sum(A)-sum(B)),rows:[...A.map(o=>op(o,false)),...B.map(o=>op(o,true))]}]:[]});
 return{id:String(i.id),name:String(i.name),date:d,max:today,inc:invMoney(x.si),out:invMoney(x.so),groups,net:invMoney(x.si-x.so),paid:invMoney(x.spd),kept:invMoney(x.kept),share:'https://t.me/share/url?url=%20&text='+encodeURIComponent(invText(i,d))}
}
// END PART invest-cards

