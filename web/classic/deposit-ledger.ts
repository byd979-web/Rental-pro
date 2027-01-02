// Original deposit deductions and contiguous rental history; calculations unchanged.
type DepositRent={id:string;from:string;end?:string;to?:string;vehicle?:string;driver?:string;tenant?:string;daily?:number|string;void?:boolean;depositUsd?:number|string;deposit?:number|string;depositNote?:string};
type DepositChain={k:string;R:DepositRent[];from:string;e:string;open:boolean;last?:DepositRent;days?:number};
type DepositFine={date:string;vehicle?:string;void?:boolean;paid?:boolean};
type DepositAct={date:string;rental?:string;type:string;void?:boolean;damageSum?:number|string};
declare const today:string;
declare function list(k:'rentals'):DepositRent[];
declare function list(k:'fines'):DepositFine[];
declare function list(k:'acts'):DepositAct[];
declare function num(n:number):string;
declare function rate(d?:string):number;
declare function rdebt(r:DepositRent):number;
declare function fineOwe(f:DepositFine):number;
declare function fineDue(f:DepositFine):number;
declare function rdaily(r:DepositRent,d?:string):number;
declare function ropen(r:DepositRent):boolean;
declare function calAdd(d:string,n:number):string;
declare function norm(v?:string):string;
declare function fdt(d:string):string;
declare function mny(n:number):{s:string;u:string};
// BEGIN PART deposit-core
const depTxt=(r:DepositRent)=>{const u=+r.depositUsd!||0,z=+r.deposit!||0;return [u?'$ '+u.toLocaleString('ru-RU'):'',z?num(z)+' сўм':''].filter(Boolean).join(' + ')};
const fusd=(n:number|string)=>'$ '+(+n||0).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}); const depU=(r:DepositRent)=>+r.depositUsd!||0; const depLbl=(r:DepositRent)=>{const u=depU(r),z=+r.deposit!||0;return [u?fusd(u):'',z?num(z)+' сўм':''].filter(Boolean).join(' + ')}; const depSom=(r:DepositRent,d?:string)=>(+r.deposit!||0)+Math.round((+r.depositUsd!||0)*(rate(d)||0));
function depCalc(r:DepositRent){const ch=rchains(list('rentals')).find(c=>c.R.some(x=>x.id===r.id)),CR=ch?ch.R:[r],st=ch&&ch.from<r.from?ch.from:r.from;const debt=CR.reduce((a,x)=>a+rdebt(x),0),Fi=list('fines').filter(x=>!x.void&&(!x.paid||fineOwe(x)>0)&&x.vehicle===r.vehicle&&x.date>=st&&x.date<=(r.end||today)),fu=Fi.reduce((a,x)=>a+fineDue(x),0),dmg=list('acts').filter(a=>!a.void&&a.rental===r.id&&a.type==='in').reduce((a,x)=>a+(+x.damageSum!||0),0);const ret0=list('acts').find(a=>!a.void&&a.rental===r.id&&a.type==='in'),endD=r.end||ret0?.date||today,days=Math.round((Date.parse(endD)-Date.parse(st))/864e5)+(r.end?0:1),early=r.daily&&days<30?3*rdaily(r,endD):0,d0=depSom(r,endD),dr=d0?r:(CR.find(x=>x!==r&&depSom(x,endD))||r),usd=+dr.depositUsd!||0,rt=usd?rate(endD)||0:0,dep=d0||depSom(dr,endD);return{dep,usd,rt,debt,Fi,fu,dmg,days,early,endD,ret:dep-debt-fu-dmg-early}}
// Депозит ҳисоби: React учун маълумот (depData, depcard экрани); эскиси depCard захирада
const depData=(r:DepositRent)=>{const c=depCalc(r),e=c.endD||today;return{sub:(c.usd?depTxt(r)+(c.rt?', $ курси '+num(c.rt):', курс киритилмаган'):'')+(r.depositNote?' · '+r.depositNote:''),dep:mny(c.dep),debt:c.debt?num(c.debt):'',fiN:c.Fi.length,fu:c.fu?num(c.fu):'',dmg:c.dmg?num(c.dmg):'',early:c.early?{days:c.days,amt:num(c.early)}:null,pos:c.ret>=0,ret:num(Math.abs(c.ret)),note:'Депозит қайтариш санаси: '+fdt(new Date(Date.parse(e)+30*864e5).toISOString().slice(0,10))+' (машина топширилгандан 30 кун ўтгач, штрафлар келиб улгуриши учун). Депозит қайтарилгач, ижарани «✏️ Ижара» орқали ёпинг (тугаган сана).'}};
// END PART deposit-core
// BEGIN PART rental-chain
const rchains=(R:DepositRent[])=>{const A=[...R].filter(r=>!r.void&&r.from).sort((a,b)=>a.from.localeCompare(b.from)||String(a.end||a.to||'').localeCompare(String(b.end||b.to||''))),C:DepositChain[]=[];for(const r of A){const k=(r.driver||norm(r.tenant||''))+'|'+r.vehicle,o=ropen(r),re=r.end||r.to||'';const c=C.find(c=>c.k===k&&!c.open&&c.e&&r.from<=calAdd(c.e,1));if(c){c.R.push(r);if(o){c.open=true;c.e=''}else if(re>c.e)c.e=re}else C.push({k,R:[r],from:r.from,e:o?'':re,open:o})}
 for(const c of C){c.last=c.R[c.R.length-1];const e=c.open?today:(c.e>today?today:c.e);c.days=Math.max(0,Math.round(((new Date(e) as unknown as number)-(new Date(c.from) as unknown as number))/864e5)+(c.open?1:0))}return C.sort((a,b)=>b.from.localeCompare(a.from))};
const rstart=(r:DepositRent)=>{const c=rchains(list('rentals')).find(c=>c.R.some(x=>x.id===r.id));return c?c.from:r.from};
// END PART rental-chain
