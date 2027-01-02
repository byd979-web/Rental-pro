// Existing investor dashboard and presentation fallbacks. No money-writing logic.
type InvestorView={id:string;name:string;share:number|string;basis?:string;since:string;void?:boolean};
type InvestorVehicle={id:string;name?:string;plate?:string;void?:boolean;[k:string]:unknown};
type InvestorOperation={id:string;date:string;kind:string;amount:number;usdRate:number|string;type:string;void?:boolean;capex?:boolean;vehicle?:string;rental:string;method?:string;note?:string;receipt?:string};
type InvestorEcon={cost:number;earned:number;paid:number;out:number;debt:number;pct:number|null;left:number;eta?:number;occ:number};
type InvestorCalc={O:InvestorOperation[];P:InvestorOperation[];inc:number;exp:number;earned:number;paid:number;kept:number};
type InvestorDay={inc:InvestorOperation[];out:InvestorOperation[];si:number;so:number;spd:number;kept:number};
type InvestorReceipt={id:string;status:string;amount?:number|null;paid_date?:string;paid_time?:string;provider?:string;txn?:string;_maybe?:boolean;flags?:{toCard?:string;toName?:string;note?:string;state?:string}};
type InvestorGroup='car'|'home'|'other';
declare const D:{rentals:Record<string,unknown>;payouts:Record<string,InvestorOperation>}, today:string,ym:string,armed:string,GN:Record<string,string>,INVR:InvestorReceipt[],INVTS:Record<string,string>,INVT:string,INVRS:string,INVB:string,INVBOT:boolean,INVAUTO:{on?:boolean;owner?:boolean}|null;
interface Window{RPR?:{has(n:string):boolean}}declare const RPR:{has(n:string):boolean};
declare function list(t:'vehicles'):InvestorVehicle[];declare function list(t:'investors'):InvestorView[];declare function list(t:'payouts'):InvestorOperation[];declare function ops():InvestorOperation[];declare function carEcon(v:InvestorVehicle):InvestorEcon;declare function isIn(o:InvestorOperation):boolean;declare function sum(a:InvestorOperation[]):number;declare function swatch(v:InvestorVehicle):string;declare function vname(id:string):string;declare function num(n:number|string):string;declare function money(n:number,r?:number):string;declare function rate(d?:string):number;declare function usd(n:number,r:number):string;declare function esc(x:unknown):string;declare function fdt(d:string):string;declare function card(t:string,s:string):string;declare function empty(t:string):string;declare function row(t:string,s:string,v:string,a?:string):string;declare function act(k:string,v:string,t:string):string;declare function calAdd(d:string,n:number):string;declare function invPaid(c:InvestorCalc,a:string,b:string):number;declare function invCalc(i:InvestorView):InvestorCalc;declare function groupSum(O:InvestorOperation[]):Record<string,{inc:number;out:number}>;declare function dayData(i:InvestorView,d:string):InvestorDay;declare function opWho(o:InvestorOperation):string;declare function opGroup(o:InvestorOperation):InvestorGroup;declare function invText(i:InvestorView,d:string):string;declare function invOf(r:InvestorReceipt):InvestorView|null;declare function invLoad():Promise<void>;declare function invArchive():string;declare function formR(k:string,t:string,f:unknown[]):string;declare function SX(l:string,n:string,v:(string|string[])[]):unknown;declare function FX(l:string,n:string,t:string,extra?:string):unknown;
// BEGIN PART fallback-invest-aggregate-link
function invAll(){return investScreen()+investorsPage()}
// END PART fallback-invest-aggregate-link
// BEGIN PART fallback-invest-overview-page
function investScreen(){return window.RPR&&RPR.has('invest')?'<div data-rpr="invest" style="display:contents"></div>':investPage()}
function investPage(){
 const V=list('vehicles').filter(v=>!v.void),E=V.map(v=>({v,e:carEcon({...v})}));
 const T=E.reduce((a,{e})=>(a.cost+=e.cost||0,a.earned+=e.earned,a.paid+=e.paid,a.out+=e.out,a.debt+=e.debt,a),{cost:0,earned:0,paid:0,out:0,debt:0});
 const net=T.paid-T.out,K=E.filter(({e})=>e.cost),pct=T.cost?Math.round(K.reduce((a,{e})=>a+e.earned-e.out,0)/T.cost*100):null; // фақат нархи ёзилган машиналар: акс ҳолда бошқаларининг даромади фоизни оширади
 const I=list('investors').filter(i=>!i.void),PO=sum(list('payouts').filter(p=>!p.void));
 const months=[];for(let k=5;k>=0;k--){const d=new Date(Date.UTC(+today.slice(0,4),+today.slice(5,7)-1-k,1)),m=d.toISOString().slice(0,7);const O=ops().filter(o=>o.date.slice(0,7)===m&&(o.vehicle||D.rentals[o.rental]));const inc=sum(O.filter(isIn)),out=sum(O.filter(o=>o.kind==='out'&&!o.capex));months.push({m,inc,out,net:inc-out})}
 const mx=Math.max(1,...months.map(x=>Math.abs(x.net)));
 const bars=months.map(x=>`<div class="ibar"><small>${x.m.slice(5)}.${x.m.slice(2,4)}</small><div class="ibt"><div class="ibf ${x.net<0?'r':''}" style="width:${Math.round(Math.abs(x.net)/mx*100)}%"></div></div><b class="${x.net<0?'r':'g'}">${x.net<0?'−':''}${num(Math.abs(x.net))}</b></div>`).join('');
 const rows=E.sort((a,b)=>(b.e.pct??-1)-(a.e.pct??-1)).map(({v,e})=>`<button type="button" class="rowb" data-vopen="${esc(v.id)}"><div class="invr"><b>${swatch(v)}${esc(vname(v.id))}</b><span>${e.pct==null?'<small>нархи йўқ</small>':`<b class="${e.pct>=100?'g':e.pct>=40?'y':'r'}">${e.pct}%</b>`}</span></div>${e.pct!=null?`<div class="ibt"><div class="ibf" style="width:${Math.min(100,Math.max(0,e.pct))}%"></div></div>`:''}<small>таннарх ${e.cost?num(e.cost):'—'} · даромад ${num(e.earned)} · харажат ${num(e.out)}${e.left>0?' · қолди '+num(e.left):''}${e.eta?' · ~'+e.eta+' кунда оқлайди':''} · бандлик ${e.occ}%</small></button>`).join('');
 const big=(l:string,v:string,c='')=>`<div class="ikpi"><small>${l}</small><b class="${c}">${v}</b></div>`;
 return `<h1>📈 Инвестор панели</h1><small>Машиналар бўйича умумий ҳолат. Пул сўмда, ${fdt(today)} ҳолатига.</small><div class="ikpis">${big('Машиналарга тикилган',num(T.cost))}${big('Ҳисобланган даромад',num(T.earned))}${big('Тушган пул',num(T.paid),'g')}${big('Ишлаш харажатлари',num(T.out),'r')}${big('Соф фойда (тушган − харажат)',num(net),net>=0?'g':'r')}${big('Таннарх қопланди'+(K.length<V.length?' (нархи ёзилган '+K.length+' та машина)':''),pct==null?'—':pct+'%')}${big('Ҳайдовчилар қарзи',num(T.debt),T.debt?'r':'')}${I.length>1?big('Инвесторларга берилган',num(PO)):''}</div><div class="two">${card('🚗 Ҳар бир машина ўзини оқлаши',rows||empty('Машина йўқ.'))}${card('📊 Ойлик соф фойда (авто)',bars+'<small>Тушган ижара пули минус ишлаш харажатлари (таннархга қўшилганлар ҳисобга кирмайди).</small>')}</div>`}
// END PART fallback-invest-overview-page
// BEGIN PART fallback-invest-kpis
function invKpis(i:InvestorView,c:InvestorCalc){
 const y=calAdd(today,-1),k=(l:string,v:string,x='')=>`<div class="ikpi"><small>${l}</small><b class="${x}">${v}</b></div>`;
 return `<div class="ikpis inv-k">${k('Улуши',(+i.share||100)+'%')}${k('Ҳисобланган маблағ ('+(i.basis!=='gross'?'соф фойдадан':'киримдан')+')',num(c.earned))}${k('Жами берилган',num(c.paid))}${k('Бугун берилган',num(invPaid(c,today,today)))}${k('Кеча берилган',num(invPaid(c,y,y)))}${k('Шу ой берилган',num(invPaid(c,ym+'-01',today)))}${k('Қолдиқ (берилиши керак)',num(Math.max(0,c.kept)),c.kept>0?'y':'g')}${k('Ортиқча берилган',num(Math.max(0,-c.kept)),c.kept<0?'r':'')}</div>`
}
// END PART fallback-invest-kpis
// BEGIN PART fallback-invest-detail-card
function invCard(i:InvestorView){
 const c=invCalc(i),net=i.basis!=='gross';
 const months:Record<string,{inc:number;exp:number;paid:number}>={};
 for(const o of c.O){const m=o.date.slice(0,7),x=months[m]||(months[m]={inc:0,exp:0,paid:0});if(isIn(o))x.inc+=o.amount;else if(o.kind==='out'&&net)x.exp+=o.amount}
 for(const p of c.P){const m=p.date.slice(0,7),x=months[m]||(months[m]={inc:0,exp:0,paid:0});x.paid+=p.amount}
 const mrows=Object.keys(months).sort().reverse().slice(0,12).map(m=>{const x=months[m],sh=Math.max(0,Math.round((x.inc-x.exp)*(+i.share||100)/100));return row(esc(m),'кирим '+num(x.inc)+(net?', харажат '+num(x.exp):''),'улуш '+money(sh),'берилган '+num(x.paid))}).join('');
 const prow=[...c.P].sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id))).map(p=>row(esc(p.date),esc([p.method,p.note].filter(Boolean).join(', ')),`<b class="r">−${money(p.amount)}</b>`,`${p.receipt||/^po_[0-9a-f]{8}$/.test(p.id)?`<button type="button" data-rcpt="${esc(p.receipt||p.id.slice(3))}">Асл чек</button> `:''}<button type="button" data-t="payouts" data-void="${esc(p.id)}">${armed===p.id?'Тасдиқлайсизми?':'Бекор қилиш'}</button>`)).join('');
 return card('👤 '+esc(i.name),invKpis(i,c)+
  row('Тушган пул (кирим)',esc('«'+i.since+'» дан бери'),'<b class="g">+'+money(c.inc)+'</b>')
  +(net?row('Харажатлар','',`<b class="r">−${money(c.exp)}</b>`):'')
  +['car','home','other'].map(g=>{const x=groupSum(c.O)[g];return x.inc||x.out?row(GN[g],'кирим '+num(x.inc)+(net?', харажат '+num(x.out):''),`<b>${money(x.inc-(net?x.out:0))}</b>`):''}).join('')
  +(mrows?'<details><summary>Ойлар бўйича</summary>'+mrows+'</details>':'')
  +'<h3>Берилган пуллар</h3>'+(prow||empty('Ҳали инвесторга пул берилмаган.'))
  +`<p>${act('edit','investors:'+i.id,'Таҳрирлаш')} <button type="button" data-t="investors" data-void="${esc(i.id)}">${armed===i.id?'Тасдиқлайсизми?':'Ўчириш'}</button></p>`);
}
// END PART fallback-invest-detail-card
// BEGIN PART fallback-invest-day-view
let invDay='';
// END PART fallback-invest-day-view
// BEGIN PART fallback-invest-day-archive
function dayCard(i:InvestorView){
 const d=invDay||today,x=dayData(i,d);
 const r=(o:InvestorOperation,s:string)=>row(`<b>${esc(o.type)}</b>${opWho(o)?' · '+esc(opWho(o)):''}`,esc([o.method,o.note].filter(Boolean).join(' · '))||(s==='-'?'<span class="r">изоҳсиз</span>':''),`<b class="${s==='+'?'g':'r'}">${s==='+'?'+':'−'}${money(o.amount,+o.usdRate||rate(o.date))}</b>`);
 return card('📋 Кунлик ҳисобот ('+esc(i.name)+')',`<label>Сана<input type="date" data-f="invday" value="${esc(d)}" max="${today}"></label>`
  +`<h3>Кирим: ${money(x.si)} · Харажат: ${money(x.so)}</h3>`
  +(['car','home','other'].map(g=>{const A=x.inc.filter(o=>opGroup(o)===g),B=x.out.filter(o=>opGroup(o)===g);return A.length||B.length?`<h3>${GN[g]}</h3><small>кирим ${money(sum(A))}, харажат ${money(sum(B))}, соф ${money(sum(A)-sum(B))}</small>`+A.map(o=>r(o,'+')).join('')+B.map(o=>r(o,'-')).join(''):''}).join('')||empty('Бу кун кирим ва харажат йўқ.'))
  +row('Соф қолган','',`<b>${money(x.si-x.so)}</b>`)+row('Шу куни инвесторга берилган','',`<b class="r">${money(x.spd)}</b>`)+row('Инвесторга берилиши керак (шу кунгача)','',`<b class="y">${money(x.kept)}</b>`)
  +`<p><button type="button" class="p" data-invcopy="${esc(i.id)}">📋 Матнни нусхалаш</button> <a class="btn" target="_blank" rel="noopener" href="https://t.me/share/url?url=%20&text=${encodeURIComponent(invText(i,d))}">✈ Telegram'га юбориш</a></p>`);
}
const invMoney=(n:number,r=rate())=>({sum:num(n)+' сўм',usd:r?'$ '+usd(n,r):''});
function invArchiveD(){
 const rows=INVR.filter(r=>INVT==='all'||r.status===INVT).map(r=>{
 const i=invOf(r),f=r.flags||{},open=r.status==='pending'||r.status==='error',half=!!(open&&D.payouts['po_'+r.id]&&!D.payouts['po_'+r.id].void),action=open&&!INVBOT,busy=INVB===r.id,bad=f.state==='bad';
 return{id:String(r.id),name:String(i?.name||'Кимга экани танланмаган'),info:[r.paid_date?fdt(r.paid_date):'санаси ўқилмаган',r.paid_time,r.provider,f.toCard?'карта …'+f.toCard:'',f.toName].filter(Boolean).join(' · '),amount:r.amount==null?'—':num(r.amount)+' сўм',status:({pending:'⏳ Кутилмоқда',error:'🔴 Сақланмаган',approved:'✅ Тасдиқланган',rejected:'❌ Рад этилган'} as Record<string,string>)[r.status]||'',txn:r.txn?String(r.txn):'',note:f.note?String(f.note):'',open,half,error:r.status==='error',bot:open&&!half&&INVBOT,bad,action,busy,approve:busy?'Ёзилмоқда…':r.status==='error'?'Қайта уриниш':r._maybe?'Бу бошқа тўлов, ёзилсин':i?i.name+'га ёзиш':'Ёзиш',reject:armed==='rj:'+r.id?'Рад этилсинми?':'Рад этиш',choose:action&&!i&&!bad,choices:list('investors').filter(x=>!x.void).map(x=>({id:String(x.id),name:String(x.name)}))}});
 return{chips:Object.entries(INVTS).map(([id,t])=>({id,text:t+' · '+(id==='all'?INVR.length:INVR.filter(r=>r.status===id).length),pressed:id===INVT})),error:INVRS==='error',rows,empty:INVRS==='ok'?'Бу турда чек йўқ.':INVRS==='error'?'':'Юкланмоқда…',auto:INVAUTO?{on:!!INVAUTO.on,owner:!!INVAUTO.owner}:null}
}
// END PART fallback-invest-day-archive
// BEGIN PART fallback-invest-links
const invHeadH=()=>'<h2 class="inv-h">🤝 Инвесторга ҳисоб ва пул топшириш</h2><small>Ҳамма тушган пул инвестор улуши бўйича ҳисобланади. Берилган пул «Бекор қилиш» билан тузатилади, ўчирилмайди.</small>';
const invEmptyH=()=>card('Инвестор',empty('Аввал инвесторни қўшинг (исмини ёзиб).'));
function invMount(n:string,h:(i:InvestorView)=>string,i?:InvestorView){return window.RPR&&RPR.has(n)?`<div data-rpr="${n}"${i?' data-iid="'+esc(i.id)+'"':''} style="display:contents"></div>`:h(i!)}
function invArchiveScreen(){if(window.RPR&&RPR.has('invArchive')&&!INVRS)setTimeout(invLoad,0);return invMount('invArchive',invArchive)}
function investorsPage(){
 const L=list('investors').filter(i=>!i.void),first=ops().map(o=>o.date).sort()[0]||today;
 const pf=L.length?formR('payouts','Инвесторга пул бериш',[SX('Кимга','investor',L.map(i=>[i.id,i.name])),FX('Сумма (сўм)','amount','number'),FX('Сана','date','date',`required value="${today}"`),SX('Усули','method',['Банк картаси','Ўтказма','Нақд']),FX('Нимага берилди (ихтиёрий)','note','text','maxlength="120"')]):'';
 return `${invMount('invHead',invHeadH)}${invArchiveScreen()}<div class="two">${L.map(i=>invMount('invCard',invCard,i)+invMount('invDay',dayCard,i)).join('')||invMount('invEmpty',invEmptyH)}${pf}${formR('investors','Янги инвестор',[FX('Исми','name','text','required maxlength="60"'),FX('Телефон','phone','tel','maxlength="30"'),FX('Фойда улуши (%)','share','number','required min="1" max="100" value="100"'),FX('Қабул қилувчи карталар (фақат охирги 4 рақам, вергул билан)','payCards','text','maxlength="60" inputmode="numeric" pattern="[0-9 ,]*"'),FX('Чекда ёзиладиган исми (банкдагидек)','payNames','text','maxlength="120"'),SX('Ҳисоблаш усули','basis',[['net','Соф фойдадан (кирим − харажат)'],['gross','Киримдан (харажатсиз)']]),FX('Ҳисоблаш бошланган сана','since','date',`required value="${first}"`)])}</div>`;
}
// END PART fallback-invest-links
