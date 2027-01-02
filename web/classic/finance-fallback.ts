type FvNum=number|string;
type FvRent={id:string;vehicle:string;from:string;daily:number;driver:string;tenant?:string;pauses?:{from:string;to?:string}[];end?:string};
type FvVehicle={id:string;name?:string;plate?:string;void?:boolean};
type FvInvestor={id:string;name:string;since:string;basis?:string;share:FvNum;void?:boolean};
type FvOp={id:string;date:string;amount:number;kind:string;type?:string;time?:string;ts:FvNum;method?:string;note?:string;receipt?:string;vehicle?:string;rental:string;usdRate:FvNum;capex?:boolean;void?:boolean};
type FvPayout=FvOp&{investor:string;what?:string;for?:string;provider?:string;reason?:string};
type FvCount={date:string;time:string;amount:number;by?:string;was?:number;ts:FvNum};
type FvPack={ops:FvOp[];sum:number;n:number;cars:number};
type FvCash={car:FvPack;apt:FvPack;other:FvPack;all:FvPack;[key:string]:FvPack};
type FvCashView={from:string;to:string;X:FvCash;g:FvPack;span:string;N:unknown[];L:unknown[];one:unknown;byCar:boolean};
type FvHold={sum:number;c:FvCount;ask:(FvOp&{t:string})[];inc:FvOp[];out:FvOp[];pay:FvPayout[];own:FvOp[]};
type FvMonthCar={v:string;inc:number;out:number;net:number;own:number;cap:number;ex:[string,number][]};
type FvMonth={cars:FvMonthCar[];inc:number;out:number;pay:number;left:number;own:number;incBy:[string,number][];outBy:[string,number][];payBy:[string,number][];ownBy:[string,number][]};
type FvInvCalc={O:FvOp[];P:FvPayout[];earned:number;paid:number;kept:number;inc:number;exp:number};
type FvDayData={inc:FvOp[];out:FvOp[];si:number;so:number;spd:number;kept:number};
type FvEcon={cost:number;earned:number;paid:number;out:number;debt:number;pct:number|null;left:number;eta:number|null;occ:number};
type FvDayItem=unknown;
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

declare const CASHD:string,CASH1:string,CASH2:string;declare function esc(x:unknown):string;declare function oBtn(attr:string,t:string):string;declare function holdAskH(h:FvHold):string;declare function ownerDay():FvOwnerDay;declare function cashRowsH(G:FvCashView):string;declare function oHead(t:string):string;
// BEGIN PART hold-classic-view
function holdPageH(){
 const h=holdCalc(),L=holdCounts(),A=list('payouts').filter(p=>!p.void),by=(a:FvOp,b:FvOp)=>b.date.localeCompare(a.date)||(+b.ts||0)-(+a.ts||0);
 const many=list('investors').filter(i=>!i.void).length>1,q=(a:string,s:string,b:string,c='')=>'<div class="q"><span>'+a+(s?'<small>'+s+'</small>':'')+'</span><b class="'+c+'">'+b+'</b></div>';
 const op=(o:FvOp)=>q(esc(o.type||''),esc([fdt(o.date),o.time,opWho(o),o.method,o.note].filter(Boolean).join(' · ')),(o.kind==='in'?'+':'−')+num(o.amount),o.kind==='in'?'g':'r');
 const fold=(t:string,X:FvOp[],sg:string,c:string)=>X.length?'<details><summary>'+q(t,X.length+' та ёзув ›',sg+num(sum(X)),c)+'</summary>'+[...X].sort(by).map(op).join('')+'</details>':q(t,'ёзув йўқ','0');
 const fold2=(X:FvOp[])=>X.length?'<details><summary>'+q('💼 Инвестор ўзи тўлаган',X.length+' та катта таъмир, қўлдаги пулдан айрилмади ›',num(sum(X)))+'</summary>'+[...X].sort(by).map(op).join('')+'</details>':'';
 const hd=homeData();
 const paid=A.sort(by).slice(0,100).map(p=>{const w=holdSaid(p),ck=p.receipt||/^po_[0-9a-f]{8}$/.test(p.id);
  return '<div class="q"><span>'+fdt(p.date)+(p.time?' '+esc(p.time):'')+'<small>'+esc([many&&D.investors[p.investor]?.name,p.what||'Инвесторга пул',p.for,p.provider||p.method].filter(Boolean).join(' · '))+'</small>'+(w?'<span class="say">«'+esc(w)+'»</span>':(p.what||'Инвесторга пул')==='Инвесторга пул'?'<small>Сабаби айтилмаган</small>':'')+(ck?'<button type="button" data-rcpt="'+esc(p.receipt||p.id.slice(3))+'">Чекни очиш</button>':'')+'</span><b class="r">−'+num(p.amount)+'</b></div>'}).join('');
 return '<div class="ow bh bh-d kpp">'+oBtn('data-p="home"','‹ Бош саҳифа')+'<h1>'+HOLDER+'даги пул</h1>'+
 (h?'<div class="big"><small>Ҳозир картасида ва қўлида</small><b>'+num(h.sum)+' сўм</b><small>Охирги санаш: '+fdt(h.c.date)+' '+esc(h.c.time)+'</small></div>'+(h.sum<0?'<p class="r">Минус чиқди: кирим ёзилмаган ёки санаш нотўғри. Текширинг.</p>':'')+holdAskH(h)+
  '<div class="bx">'+q('Санаб ёзилган пул',fdt(h.c.date)+' '+esc(h.c.time)+(h.c.by?' · '+esc(h.c.by):''),num(h.c.amount))+fold('Тушди',h.inc,'+','g')+fold('Харажат',h.out,'−','r')+q('Инвесторга берилди',h.pay.length+' та тўлов',(h.pay.length?'−':'')+num(sum(h.pay)),'r')+fold2(h.own)+(ops().some(holdBuy)?'<p><small>Машина сотиб олиш пули бу ердан айрилмайди: уни инвестор ўзи тўлайди.</small></p>':'')+'</div>':
  '<div class="big"><small>Ҳозир картасида ва қўлида</small><b>Ҳали киритилмаган</b><small>Сверкадан кейин суммани пастда ёзинг. Шундан бошлаб ҳисоб ўзи юради.</small></div>')+
 '<div class="bx">'+q('🔒 Қайтариладиган пул (депозит)','Ҳайдовчиларники, '+hd.dR.length+' та машина. Юқоридаги суммага кирмайди',esc(fusd(hd.depUsd))+(hd.depZ?' + '+num(hd.depZ)+' сўм':''))+'<button type="button" class="kp-m" data-p="zalog">Кимники, рўйхати ›</button></div>'+
 '<button type="button" class="kp-m" data-p="hs_month">📅 Ойлик ҳисобот: инвестор ва машиналар фойдаси ›</button>'+
 '<h2 class="kpf-h">'+(h?'Пулни қайта санаш':'Санаб чиқилган пул')+'</h2><form data-k="cashcount" class="bx kpf"><label>Карта ва нақдда жами (сўм)<input name="amount" type="number" inputmode="numeric" min="0" step="1" required></label><div class="kp2"><label>Сана<input name="date" type="date" required max="'+today+'" value="'+today+'"></label><label>Соат<input name="time" type="time" required value="'+holdNow()+'"></label></div><small>Шу вақтгача бўлган кирим ва харажат сумманинг ичида деб ҳисобланади. Залог бу ерга кирмайди.</small><button class="p">Сақлаш</button></form>'+
 '<h2>Инвесторга берилган пуллар</h2>'+(paid?'<div class="bx">'+paid+'</div>':'<p class="bh-no">Ҳали берилган пул ёзилмаган</p>')+'<p><small>Чекни ботга юборинг: бот нима учунлигини чекдан ўзи ўқийди, тасдиқлангандан кейин бу ерга ёзилади.</small></p>'+
 (L.length?'<details class="bx"><summary>'+q('Аввалги санашлар','',L.length+' ›')+'</summary>'+L.map(c=>q(fdt(c.date)+' '+esc(c.time),esc([c.by,c.was==null?'':'ҳисобда '+num(c.was)+(c.amount===c.was?', тўғри чиқди':', фарқ '+(c.amount>c.was?'+':'−')+num(Math.abs(c.amount-c.was)))].filter(Boolean).join(' · ')),num(c.amount))).join('')+'</details>':'')+'</div>'
}
// END PART hold-classic-view
// BEGIN PART monthly-classic-view
function monPage(){
 const M=MONP&&MONP<=ym?MONP:ym,x=monCalc(M),h=holdCalc(),mn=(m:string)=>MONN[+m.slice(5)-1]+' '+m.slice(0,4),sg=(n:number)=>(n<0?'−':'')+num(Math.abs(n));
 const q=(a:string,s:string,b:string,c='')=>'<div class="q"><span>'+a+(s?'<small>'+s+'</small>':'')+'</span><b class="'+c+'">'+b+'</b></div>';
 const fold=(t:string,s:string,L:[string,number][],b:string,c?:string)=>L.length?'<details><summary>'+q(t,s+' ›',b,c)+'</summary>'+L.map(([k,v])=>q(esc(k),'',num(v))).join('')+'</details>':q(t,'ёзув йўқ','0');
 const T=x.cars.reduce((a,c)=>(a.i+=c.inc,a.o+=c.out,a),{i:0,o:0});
 const car=(c:FvMonthCar)=>{const v=D.vehicles[c.v]||{},s='Кирим '+num(c.inc)+' − харажат '+num(c.out),L=[...c.ex.map(([k,n])=>q(esc(k),'','−'+num(n),'r')),c.own?q('💼 Шундан инвестор тўлагани','',num(c.own)):'',c.cap?q('🏷 Таннархга қўшилган','сотиб олиш ва расмийлаштириш, фойдадан айрилмайди',num(c.cap)):''].join('');
  const head=q(esc(vname(c.v)||v.plate||'Машина'),s+(L?' ›':''),sg(c.net),c.net<0?'r':c.net>0?'g':'');return L?'<details><summary>'+head+'</summary>'+L+'</details>':head};
 return '<div class="ow bh bh-d kpp">'+oBtn('data-p="hs_cash"','‹ '+HOLDER+'даги пул')+'<h1>Ойлик ҳисобот</h1>'+
 '<div class="kp-mn"><button type="button" data-monp="'+monShift(M,-1)+'" aria-label="Олдинги ой">‹</button><b>'+mn(M)+'</b><button type="button" data-monp="'+monShift(M,1)+'" aria-label="Кейинги ой"'+(M>=ym?' disabled':'')+'>›</button></div>'+
 '<h2>🤝 Инвестор ҳисоботи</h2><div class="bx">'+fold('Тушди','нимадан',x.incBy,'+'+num(x.inc),'g')+fold('Харажат','нимага кетди',x.outBy,'−'+num(x.out),'r')+fold('Инвесторга берилди','нимага',x.payBy,'−'+num(x.pay),'r')+q('<b>Шу ойдан қолди</b>','тушди − харажат − инвесторга берилди',sg(x.left),x.left<0?'r':'g')+(x.own?fold('💼 Инвестор ўзи тўлаган','қолган пулдан айрилмади',x.ownBy,num(x.own)):'')+'</div>'+
 '<p><small>'+(h?HOLDER+'да ҳозир жами: <b>'+sg(h.sum)+' сўм</b> (аввалги ойлардан қолгани билан).':HOLDER+'даги жами пул ҳали санаб ёзилмаган.')+' Депозит кирмайди.</small></p>'+
 '<h2>🚗 Машиналар фойдаси</h2><div class="bx">'+q('<b>Жами соф фойда</b>','Кирим '+num(T.i)+' − харажат '+num(T.o),sg(T.i-T.o),T.i<T.o?'r':'g')+x.cars.map(car).join('')+'</div><p><small>Соф фойда = шу ойда тушган пул − шу машинанинг ишлаш харажати (мой, таъмир, шина ва бошқа). Инвестор тўлаган таъмир ҳам харажатга киради.</small></p></div>'
}
// END PART monthly-classic-view
// BEGIN PART cash-date-range
function cashRange(){
 if(CASHP==='yesterday'){const d=calAdd(today,-1);return[d,d]}
 if(CASHP==='week')return[calAdd(today,-6),today];
 if(CASHP==='month')return[ym+'-01',today];
 if(CASHP==='date'){const d=CASHD||today;return[d,d]}
 if(CASHP==='range'){const a=CASH1||ym+'-01',b=CASH2||today;return a<=b?[a,b]:[b,a]}
 return[today,today]
}
// END PART cash-date-range
// BEGIN PART cash-classic-view
function cashPageH(){
 const G=cashG(),{from,to,X,g,one,span}=G;
 const chip=(a:string,k:string,t:string,on:boolean)=>'<button type="button" data-'+a+'="'+k+'" aria-pressed="'+on+'">'+t+'</button>';
 const cap=CASHP==='today'?'Бугун тушди':CASHP==='yesterday'?'Кеча тушди':'Тушди';
 const {byCar,N,L}=G;
 let due='';
 if(CASHG==='car'){const k=cashDays(from,to),a=CASHP==='today'?ownerDay():null;
  due='<section class="cs-info"><h2>Ижара ҳақи қандай қопланган</h2><p>Бу тушум эмас: олдинроқ тўланган пул ҳам бугунги кунни ёпади.</p><div class="cs-kv">'+(a?'<span>Кутилган<b>'+num(a.due)+'</b></span><span>Қопланган<b class="g">'+num(a.covered)+'</b></span><span>Бугунги қолдиқ<b class="'+(a.left?'r':'g')+'">'+num(a.left)+'</b></span><span>Аввалги қарз<b class="'+(a.oldAll?'r':'g')+'">'+num(a.oldAll)+'</b></span><span>Аввалги тўловлардан қопланди<b>'+num(a.pre)+'</b></span><span>Кейинги кунларга аванс<b>'+num(a.prepaid)+'</b></span>':'')+'<span>Тўлиқ тўланган кун<b class="g">'+k.paid+'</b></span><span>Қисман тўланган кун<b class="y">'+k.part+'</b></span><span>Тўланмаган кун<b class="r">'+k.due+'</b></span></div></section>'}
 return '<div class="ow cs">'+(classic?'<h1>Тушум</h1>':oHead('Тушум'))+
 '<div class="cs-chips">'+Object.entries(CASHPS).map(([k,t])=>chip('cashp',k,t,k===CASHP)).join('')+'</div>'+
 (CASHP==='date'?'<div class="cs-dates"><label>Сана<input type="date" data-f="cashd" max="'+today+'" value="'+esc(from)+'"></label></div>':CASHP==='range'?'<div class="cs-dates"><label>Санадан<input type="date" data-f="cash1" max="'+today+'" value="'+esc(from)+'"></label><label>Санагача<input type="date" data-f="cash2" max="'+today+'" value="'+esc(to)+'"></label></div>':'')+
 '<section class="cs-hero"><small>'+cap+' · '+(CASHG==='all'?'барчаси':CASHGS[CASHG].replace(/^\S+ /,'').toLowerCase())+'</small><b data-rp-number>'+num(g.sum)+' сўм</b><small>'+(CASHG==='apt'?usdT(g.ops.reduce((n,o)=>n+aptC(o),0)/100)+' · ':'')+(CASHG==='car'?cashLine(g):g.n+' та тўлов')+' · '+esc(span)+'</small></section>'+
 '<div class="cs-groups">'+Object.entries(CASHGS).map(([k,t])=>chip('cashg',k,t+'<b>'+num(X[k].sum)+'</b>',k===CASHG)).join('')+'</div>'+
 (CASHG==='car'?'<div class="cs-chips cs-two">'+chip('cashv','cars','Машиналар бўйича',CASHV==='cars')+chip('cashv','ops','Операциялар бўйича',CASHV==='ops')+'</div>':'')+
 cashRowsH(G)+(N.length>L.length?'<button type="button" class="pay-more" data-paymore="1">Яна кўрсатиш ('+(N.length-L.length)+' та)</button>':'')+due+'</div>'
}
// END PART cash-classic-view
