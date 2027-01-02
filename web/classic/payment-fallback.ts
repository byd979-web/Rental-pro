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

declare function dPicI(d:PayViewDriver):{src:string;stk?:boolean;zoom?:string}|null;
declare function dIni(d:PayViewDriver):string;
type PvContract={id:string;tenant:string;property:string};
type PvHome={dR:PayViewRent[];depUsd:number;depZ:number;[key:string]:unknown};
declare let PCOV:Record<string,string>,CHN:Record<string,{d:unknown;h:string}>,chnN:number;
declare const today:string,PAYF:string,PAYD1:string,PAYD2:string,PAYQ:string,PAYN:number,PAYSC:string,DEBTF:string,DEBTS:string,HM_EMB:string,fix:string,methods:string[];
declare const RPR:{has(name:string):boolean};interface Window{RPR?:typeof RPR}
declare function nhTodayRows(a:unknown):{r:PayViewRent;st:string[]}[];declare function nhCarData():unknown;
declare function rdebt(r:PayViewRent):number;declare function ropen(r:PayViewRent):boolean;declare function rDue(r:PayViewRent):boolean;declare function homeData():PvHome;
declare function ops():PayViewOp[];declare function sum(o:PayViewOp[]):number;declare function isIn(o:PayViewOp):boolean;declare function cents(n:number):number;
declare function list(k:'contracts'):PvContract[];declare function list(k:'rentals'):PayViewRent[];declare function list(k:'properties'):{id:string;name:string}[];
declare function state(c:PvContract):{debt:number;days:number;since:string};declare function depLbl(r:PayViewRent):string;declare function depU(r:PayViewRent):number;declare function fusd(n:number):string;declare function debtT(a:number,b:number):string;
declare function payIni(t:string|undefined):string;declare function payDd(t:string|undefined):string;declare function payIniT(t:string|undefined):string;declare function payDrv(o:PayViewOp):PayViewDriver|null;declare function payWho(o:PayViewOp):string|undefined;declare function payObj(o:PayViewOp):string;declare function payBadge(o:PayViewOp):string;declare function payCov(o:PayViewOp):string;declare function payCovMap(o:PayViewOp[]):Record<string,string>;declare function payRcpt(o:PayViewOp):string;declare function payOpData(o:PayViewOp):unknown;
declare function dImg(d:PayViewDriver,cls:string):string;declare function money(amount:number,rate?:number):string;declare function usdT(a:number):string;declare function mny(a:number,r?:number):unknown;declare function act(k:string,id:string,t:string):string;
declare function hmTiles(a:unknown,b:unknown):string;declare function payTilesData(a:number,b:number,h:PvHome):unknown;declare function payChips(a:string[][]):string;declare function inScope(o:PayViewOp,s:string):boolean;
declare function formR(k:string,title:string,a:unknown[]):string;declare function FX(a:string,b:string,c?:string,e?:string):unknown;declare function SX(a:string,b:string,c:(string|string[])[]):unknown;declare function payerX():unknown;declare function cats(k:string):string[];declare function fixForm():string;declare function empty(s:string):string;declare function hsBack(s:string):string;declare function card(a:string,b:string):string;declare function row(a:string,b:string,c:string):string;
// BEGIN PART debt-payment-rows
function debtCarRows(dR:PayViewRent[]){let TM:Record<string,string>={};try{for(const c of nhTodayRows(nhCarData()))TM[c.r.id]=c.st[0]}catch(e){}
 return dR.map(r=>{const debt=rdebt(r),daily=rdaily(r,today),days=daily?Math.round(debt/daily*10)/10:0,last=rentalPayments(r.id).map(o=>o.date).sort().pop()||'',st=!ropen(r)?'left':TM[r.id]==='y'?'y':TM[r.id]==='r'?'r':'o';return{r,debt,daily,days,last,st}})}
// END PART debt-payment-rows
// BEGIN PART payment-classic-row
const payPr=(av:string,sgn:string,t:string,sub:string,amt:string,cls:string,bd:string,btns:string,txt:string,sh?:string)=>`<details class="pay-row" data-txt="${esc(String(txt||'').toLowerCase())}"><summary class="pay-sum"><span class="pay-av">${av}<i class="${sgn==='+'?'gr':sgn==='−'?'re':'go'}">${sgn}</i></span><span class="pay-m"><b>${t}</b><small>${sh||sub}</small></span><span class="pay-r"><b class="${cls}">${amt}</b><i class="pay-ch">›</i></span></summary><div class="pay-det">${bd||''}<small>${sub}</small>${btns?`<span class="pay-btns">${btns}</span>`:''}</div></details>`;
// END PART payment-classic-row
// BEGIN PART payment-operation-row
const payOpR=(o:PayViewOp)=>{const w=payWho(o),ob=payObj(o),dv=payDrv(o),t=[w,ob].filter(Boolean).join(' • ')||esc(o.type);return payPr(dv?dImg(dv,'pay-dimg'):w?payIni(w):o.kind==='out'?'🔧':'💵',o.kind==='in'?'+':'−',esc(t),esc([o.type,o.method,payDd(o.date),o.note,payCov(o)].filter(Boolean).join(' • ')),`${o.kind==='in'?'+':'−'}${money(o.amount,+o.usdRate!||rate(o.date))}`,o.kind==='in'?'g':'r',payBadge(o),(payRcpt(o)?`<button type="button" data-rcpt="${esc(payRcpt(o))}">Чекни кўриш</button> `:'')+(o.kind==='in'?act('doc','r:'+o.id,'Чек')+' ':'')+act('fix',o.id,'Таҳрирлаш')+' '+`<button data-void="${esc(o.id)}">${armed===o.id?'Тасдиқлайсизми?':'Бекор қилиш'}</button>`,[w,ob,o.type,o.method,o.note,o.date,o.amount].join(' '),esc([payDd(o.date),o.type].filter(Boolean).join(' • ')))};
// END PART payment-operation-row
// BEGIN PART payment-list-render
const payRowsBox=(L:PayViewOp[])=>{PCOV=payCovMap(L);const h=L.map(payOpR).join('');if(!L.length||!(window.RPR&&RPR.has('payrows')))return h;const k='q'+(++chnN);CHN[k]={d:L.map(payOpData),h};return `<div data-rpr="payrows" data-k="${k}" style="display:contents"></div>`};
function ledgerPart(name:string,d:unknown,h:string){if(!window.RPR?.has(name))return h;const k='led'+(++chnN);CHN[k]={d,h};return `<div data-rpr="${name}" data-k="${k}" style="display:contents"></div>`}
function payPage(){
 const ini=payIni,dd=payDd;
 const h=homeData(),O=ops().slice().sort((a,b)=>(b.date+(b.id||'')).localeCompare(a.date+(a.id||''))),T=O.filter(o=>o.date===today);
 const tin=sum(T.filter(isIn)),tout=sum(T.filter(o=>o.kind==='out')),net=tin-tout;
 const dOps=O.filter(o=>o.type==='Депозит');
 const dC=list('contracts').map(c=>({c,...state(c)})).filter(x=>x.debt),dR=list('rentals').filter(r=>rDue(r)&&rdebt(r));
 const nIn=O.filter(isIn).length,nOut=O.filter(o=>o.kind==='out').length,nDep=h.dR.length+dOps.length,nDebt=dC.length+dR.length;
 const chip=(k:string,t:string)=>`<button type="button" class="pay-chip${PAYF===k?' on':''}" data-payf="${k}">${t}</button>`;
 const drv=payDrv,who=payWho,obj=payObj,badge=payBadge,pr=payPr,opR=payOpR;
 let rows='',more=0,dbar='',tot='',debtData:unknown=null,totalData:unknown=null;
 if(PAYF==='dep'){
  rows=h.dR.map(r=>pr(ini(r.tenant),'🔒',esc(r.tenant||'—')+' • '+esc(vname(r.vehicle)),'Залог · кассадан алоҳида, қайтариладиган','<b>'+esc(depLbl(r))+'</b>','','<em class="pay-bd go">Залог ҳисоби</em>','',[r.tenant,vname(r.vehicle)].join(' '))).join('')+dOps.map(opR).join('');
  if(rows&&window.RPR&&RPR.has('paygen')){const k='q'+(++chnN);CHN[k]={d:[...h.dR.map(r=>({g:{av:{ini:payIniT(r.tenant)},sg:'🔒',t:(r.tenant||'—')+' • '+vname(r.vehicle),sub:'Залог · кассадан алоҳида, қайтариладиган',amt:null,amtB:depLbl(r),cls:'',bd:{c:'go',t:'Залог ҳисоби'},btns:[],txt:String([r.tenant,vname(r.vehicle)].join(' ')).toLowerCase()}})),...dOps.map(o=>({op:payOpData(o)}))],h:rows};rows=`<div data-rpr="paygen" data-k="${k}" style="display:contents"></div>`}
 }else if(PAYF==='debt'){
  const DX=debtCarRows(dR).filter(x=>DEBTF==='all'||x.st===DEBTF).sort((a,b)=>DEBTS==='days'?b.days-a.days:DEBTS==='last'?String(a.last).localeCompare(String(b.last)):b.debt-a.debt),dCx=DEBTF==='all'||DEBTF==='apt'?dC:[],dRx=DX.map(x=>x.r),XI=Object.fromEntries(DX.map(x=>[x.r.id,x])),dsub=(r:PayViewRent)=>{const x=XI[r.id];return dd(r.from)+' дан · кунлик '+num(x.daily)+' · '+x.days+' кунлик · охирги тўлов '+(x.last?dd(x.last):'йўқ')};
  dbar=(()=>{const A=debtCarRows(dR),c=(k:string)=>A.filter(x=>x.st===k).length,tot=A.reduce((a,x)=>a+x.debt,0),totU=dC.reduce((a,x)=>a+cents(x.debt),0)/100,ch=(k:string,t:string,n:number)=>`<button type="button" class="pay-chip${DEBTF===k?' on':''}" data-debtf="${k}">${t} <b>${n}</b></button>`,so=(k:string,t:string)=>`<button type="button" class="pay-chip${DEBTS===k?' on':''}" data-debts="${k}">${t}</button>`;debtData={sum:debtT(tot,totU),count:A.length+dC.length,filters:[['all','Барчаси',A.length+dC.length],['r','⏰ Кечиккан',c('r')],['y','◐ Қисман',c('y')],['o','○ Бугун тўланмаган',c('o')],['left','🚪 Машинани қайтарган',c('left')],['apt','🏢 Квартира',dC.length]].map(([k,t,n])=>({k,t,n,on:DEBTF===k})),sort:[['sum','Суммаси'],['days','Кунлари'],['last','Охирги тўлов']].map(([k,t])=>({k,t,on:DEBTS===k}))};return `<p class="debt-tot">Жами қарз: <b class="r">${debtT(tot,totU)}</b> · ${A.length+dC.length} та қарздор</p><div class="pay-chips lf-bar">${ch('all','Барчаси',A.length+dC.length)}${ch('r','⏰ Кечиккан',c('r'))}${ch('y','◐ Қисман',c('y'))}${ch('o','○ Бугун тўланмаган',c('o'))}${ch('left','🚪 Машинани қайтарган',c('left'))}${ch('apt','🏢 Квартира',dC.length)}</div><div class="pay-chips lf-bar debt-sort"><span class="m">Тартиб:</span>${so('sum','Суммаси')}${so('days','Кунлари')}${so('last','Охирги тўлов')}</div>`})();
  rows=dCx.sort((a,b)=>b.days-a.days).map(x=>pr(ini(x.c.tenant),'!',esc(x.c.tenant)+' • '+esc(pname(x.c.property)),esc(`${x.days} кун · қарз санаси ${x.since||''}`),usdT(x.debt),'r','<em class="pay-bd re">Қарздор</em>',act('open',x.c.id,'Очиш'),[x.c.tenant,pname(x.c.property)].join(' '))).join('')+dRx.map(r=>{const dv=r.driver&&D.drivers[r.driver]?{...D.drivers[r.driver],id:r.driver}:null;return pr(dv?`<button type="button" class="av-go" data-dopen="${esc(dv.id)}">${dImg(dv,'pay-dimg')}</button>`:ini(r.tenant),'!',esc(r.tenant)+' • '+esc(vname(r.vehicle)),esc(dsub(r)),money(rdebt(r)),'r','<em class="pay-bd re">Қарз</em>',(dv?`<button type="button" data-dopen="${esc(dv.id)}">👤 Ҳайдовчи</button>`:'')+`<button type="button" data-vopen="${esc(r.vehicle)}">🚗 Машина</button><button type="button" data-goform="vehicles:carpay:${esc(r.id)}">Пул қабул қилиш</button>`,[r.tenant,vname(r.vehicle)].join(' '))}).join('');
  if(rows&&window.RPR&&RPR.has('paygen')){const k='q'+(++chnN),bt=(pre:string,a:Record<string,string>,t:string)=>({pre,a,t});CHN[k]={d:[...dCx.map(x=>({g:{av:{ini:payIniT(x.c.tenant)},sg:'!',t:x.c.tenant+' • '+pname(x.c.property),sub:`${x.days} кун · қарз санаси ${x.since||''}`,amt:{s:usdT(x.debt),u:''},amtB:'',cls:'r',bd:{c:'re',t:'Қарздор'},btns:[bt('',{type:'button','data-open':String(x.c.id)},'Очиш')],txt:String([x.c.tenant,pname(x.c.property)].join(' ')).toLowerCase()}})),...dRx.map(r=>{const dv=r.driver&&D.drivers[r.driver]?{...D.drivers[r.driver],id:r.driver}:null,i=dv?dPicI(dv):null;return{g:{av:dv?{go:dv.id,m:i?{src:i.src,stk:!!i.stk,zoom:i.stk?String(i.zoom):undefined}:{ini:dIni(dv)}}:{ini:payIniT(r.tenant)},sg:'!',t:r.tenant+' • '+vname(r.vehicle),sub:dsub(r),amt:mny(rdebt(r)),amtB:'',cls:'r',bd:{c:'re',t:'Қарз'},btns:[...(dv?[bt('',{type:'button','data-dopen':dv.id},'👤 Ҳайдовчи')]:[]),bt('',{type:'button','data-vopen':String(r.vehicle)},'🚗 Машина'),bt('',{type:'button','data-goform':'vehicles:carpay:'+r.id},'Пул қабул қилиш')],txt:String([r.tenant,vname(r.vehicle)].join(' ')).toLowerCase()}}})],h:rows};rows=`<div data-rpr="paygen" data-k="${k}" style="display:contents"></div>`}
 }else{
  const L=O.filter(o=>PAYF==='in'?isIn(o):PAYF==='out'?o.kind==='out':PAYF==='today'?o.date===today:true).filter(o=>(!PAYD1||o.date>=PAYD1)&&(!PAYD2||o.date<=PAYD2)).filter(o=>inScope(o,PAYSC)).filter(o=>!PAYQ||[who(o),obj(o),o.type,o.method,o.note,o.date,o.amount].join(' ').toLowerCase().includes(PAYQ.toLowerCase()));
  more=Math.max(0,L.length-PAYN);rows=payRowsBox(L.slice(0,PAYN));if(PAYD1||PAYD2||PAYF==='in'||PAYF==='out'){const i=sum(L.filter(isIn)),x=sum(L.filter(o=>o.kind==='out'));totalData={n:L.length,inc:PAYF==='out'?null:num(i),out:PAYF==='in'?null:num(x)};tot=`<p class="pay-tot">${L.length} та операция${PAYF==='out'?'':` · кирим <b class="g">${num(i)}</b> сўм`}${PAYF==='in'?'':` · чиқим <b class="r">${num(x)}</b> сўм`}</p>`}
 }
 const title=PAYF==='dep'?'🔒 Залоглар':PAYF==='debt'?'⚠️ Қарздорлар':PAYF==='today'?'📅 Бугунги тўловлар':PAYF==='in'?'💵 Кирим':PAYF==='out'?'🪙 Чиқим':'🧾 Тўловлар тарихи',emptyText=rows?'':PAYF==='debt'?'Қарздор йўқ.':PAYF==='dep'?'Залог йўқ.':PAYQ?'Ҳеч нарса топилмади.':'Ҳали операция йўқ.';
 const filters=ledgerPart('ledgerFilters',{title,debt:debtData,dates:PAYF==='dep'||PAYF==='debt'?null:{from:PAYD1,to:PAYD2},total:totalData},`<h2>${title}</h2>${PAYF==='debt'?dbar:PAYF==='dep'?'':`<div class="pay-dr"><label>Санадан<input type="date" data-f="pf" value="${esc(PAYD1)}"></label><label>Санагача<input type="date" data-f="pt" value="${esc(PAYD2)}"></label>${PAYD1||PAYD2?'<button type="button" class="pay-drx" data-paydr="1">✕ Тозалаш</button>':''}</div>`+tot}`);
 return `<section class="hm-head pay-head">${ledgerPart('ledgerHead',{negative:net<0,net:(net<0?'−':'+')+num(Math.abs(net))},`<div class="hm-row"><div class="hm-logo">${HM_EMB}<div class="hm-lt"><h1 class="pay-h1">Тўловлар ва касса</h1><span class="pay-today">Бугун: <b class="${net<0?'r':'g'}">${net<0?'−':'+'}${num(Math.abs(net))} сўм</b></span></div></div></div>`)}
 ${hmTiles(null,payTilesData(tin,tout,h))}
 ${ledgerPart('ledgerActions',null,'<div class="pay-acts"><button type="button" class="pay-in" data-openf="in">＋ Тўлов қабул қилиш</button><button type="button" class="pay-out" data-openf="out">− Чиқим қўшиш</button></div>')}</section>
 ${ledgerPart('ledgerSearch',PAYQ,`<input id="paysearch" class="pay-q" placeholder="Тўловчи, машина ёки изоҳ бўйича қидириш..." value="${esc(PAYQ)}">`)}
 ${payChips([['all','',`Барчаси (${O.length})`],['today','',`📅 Бугун (${T.length})`],['in','gr',`Кирим (${nIn})`],['out','re',`Чиқим (${nOut})`],['dep','go',`Залоглар (${nDep})`],['debt','go',`Қарздорлар (${nDebt})`]])}
 <section class="c pay-list${PAYF==='debt'?' debt-list':''}">${filters}${rows}${emptyText||more?ledgerPart('ledgerFooter',{empty:emptyText,more},(emptyText?empty(emptyText):'')+(more?`<button type="button" class="pay-more" data-paymore="1">Яна кўрсатиш (${more} та)</button>`:'')):''}</section>
 <div class="two pay-forms">${fix?fixForm():''}${formR('in','Кирим',[SX('Тури','type',['Ижара','Депозит','Қўшимча тўлов','Коммунал тўлов','Кечикиш жаримаси','Бошқа кирим',...cats('in')]),SX('Шартнома','contract',[['','—'],...list('contracts').map(c=>[c.id,c.tenant+', '+pname(c.property)])]),FX('Сумма (сўм)','amount','number'),FX('Сана','date','date',`required value="${today}"`),SX('Усули','method',methods),FX('Изоҳ','note','text','')])}${formR('out','Харажат',[SX('Тури','type',['Таъмирлаш','Коммунал','Солиқ','Суғурта','Бошқа',...cats('out')]),SX('Объект','property',[['','—'],...list('properties').map(p=>[p.id,p.name])]),FX('Сумма (сўм)','amount','number'),FX('Сана','date','date',`required value="${today}"`),SX('Усули','method',methods),payerX(),FX('Изоҳ','note','text','')])}</div>`;
}
// 8-босқич 5-қадам (29.12): «Залог баланси» React'да чизилади (web/src/screens/zalog.tsx); ҳисоб шу ерда, эски zalogPage() захирада
function zalogData(){const h=homeData(),R=h.dR.slice().sort((a,b)=>depU(b)-depU(a));return{title:`Жами: ${fusd(h.depUsd)}${h.depZ?' + '+num(h.depZ)+' сўм':''} · ${R.length} та машина`,rows:R.map(r=>({name:String(r.tenant||'—'),dep:String(depLbl(r))}))}}
function zalogScreen(){return window.RPR&&RPR.has('zalog')?'<div data-rpr="zalog" style="display:contents"></div>':zalogPage()}
function zalogPage(){
 const h=homeData(),R=h.dR.slice().sort((a,b)=>depU(b)-depU(a));
 return hsBack('🔒 Залог баланси')+card(`Жами: ${fusd(h.depUsd)}${h.depZ?' + '+num(h.depZ)+' сўм':''} · ${R.length} та машина`,R.map(r=>row(esc(r.tenant||'—'),'',`<b>${esc(depLbl(r))}</b>`)).join('')||empty('Ижарадаги машиналарда залог йўқ.'));
}
// END PART payment-list-render
