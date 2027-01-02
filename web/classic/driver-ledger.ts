// Driver balance, rating, price and blacklist: exact legacy behaviour with typed host boundaries.
type DriverRow={id:string;name?:string;passport?:string;void?:boolean;black?:{on?:boolean;reason?:string;date?:string}};
type DriverRent={id:string;from:string;end?:string;to?:string;driver?:string;passport?:string;tenant?:string;void?:boolean};
type DriverFine={driver?:string;void?:boolean;paid?:boolean};
type DriverOp={rental?:string;amount:number};
type DriverAct={rental?:string;void?:boolean;type:string;damageSum?:number|string};
type DriverBalance={R:DriverRent[];acc:number;paid:number;Fi:DriverFine[];fu:number;fo:number;dep:number;bal:number};
type DriverRating={sc:number;dd:number;debt:number;days:number;fines:number;unpaid:number;dmg:number;pPay:number;pFine:number;pDmg:number;stars:number};
type DriverInputs={rentals:(d:DriverRow)=>DriverRent[];total:(r:DriverRent)=>number;operations:()=>DriverOp[];payment:(o:DriverOp)=>boolean;normalize:(s?:string)=>string;fines:()=>DriverFine[];fineWho:(f:DriverFine)=>string;owed:(f:DriverFine)=>number;due:(f:DriverFine)=>number;open:(r:DriverRent)=>boolean;deposit:(r:DriverRent,date:string)=>number};
type DriverAPI={balance(d:DriverRow,t:string,i:DriverInputs):DriverBalance;price(b:DriverBalance,t:string,o:(r:DriverRent)=>boolean,d:(r:DriverRent,date?:string)=>number,c:(d:string,n:number)=>string):number;debtDays(b:DriverBalance|null,p:(b:DriverBalance)=>number):string;rating(b:DriverBalance,t:string,p:(b:DriverBalance)=>number,a:()=>DriverAct[]):DriverRating|null};
declare const RPR:{off:boolean;driverMetrics:DriverAPI};
interface Window{RPR?:typeof RPR}
declare const today:string;
declare function list(k:'rentals'):DriverRent[];
declare function list(k:'drivers'):DriverRow[];
declare function list(k:'fines'):DriverFine[];
declare function list(k:'acts'):DriverAct[];
declare function norm(s?:string):string;
declare function ops():DriverOp[];
declare function rtotal(r:DriverRent):number;
declare function rentPayment(o:DriverOp):boolean;
declare function sum(o:DriverOp[]):number;
declare function fineWho(f:DriverFine):string;
declare function fineOwe(f:DriverFine):number;
declare function fineDue(f:DriverFine):number;
declare function ropen(r:DriverRent):boolean;
declare function depSom(r:DriverRent,d:string):number;
declare function assignedNow(r:DriverRent):boolean;
declare function rdaily(r:DriverRent,d?:string):number;
declare function calAdd(d:string,n:number):string;
// BEGIN PART driver-score
function drvScore(d:DriverRow){const b=drvBal(d),api=typedDriverMetrics();
 if(api)return api.rating(b,today,dPrice,()=>list('acts'));
 if(!b.R.length)return null;
 const avg=dPrice(b),debt=Math.max(0,-(b.paid-b.acc)),dd=avg?debt/avg:0;
 const days=b.R.reduce((a,r)=>a+Math.max(1,Math.round((Date.parse(r.end||today)-Date.parse(r.from))/864e5)),0);
 const fines=b.Fi.length,unpaid=b.Fi.filter(x=>!x.paid).length,dmg=list('acts').filter(a=>!a.void&&a.type==='in'&&b.R.some(r=>r.id===a.rental)&&(+a.damageSum!||0)>0).length;
 const pPay=Math.min(50,Math.round(dd*5)),pFine=Math.min(25,fines*4+unpaid*3),pDmg=Math.min(20,dmg*10);
 const sc=Math.max(0,100-pPay-pFine-pDmg);return{sc,dd,debt,days,fines,unpaid,dmg,pPay,pFine,pDmg,stars:sc>=90?5:sc>=75?4:sc>=55?3:sc>=35?2:1}}
// END PART driver-score
// BEGIN PART driver-balance
function drvRents(d:DriverRow){return list('rentals').filter(r=>!r.void&&(r.driver===d.id||(!r.driver&&((d.passport&&norm(r.passport)===norm(d.passport))||norm(r.tenant)===norm(d.name)))))}
function typedDriverMetrics(){return window.RPR&&!RPR.off&&RPR.driverMetrics}
function drvBal(d:DriverRow){
 const api=typedDriverMetrics();
 if(api)return api.balance(d,today,{rentals:drvRents,total:rtotal,operations:ops,payment:rentPayment,normalize:norm,
  fines:()=>list('fines'),fineWho,owed:fineOwe,due:fineDue,open:ropen,deposit:depSom});
 const R=drvRents(d),ids=new Set(R.map(r=>r.id)),acc=R.reduce((a,r)=>a+(+rtotal(r)||0),0),paid=sum(ops().filter(o=>ids.has(o.rental!)&&rentPayment(o))),nm=norm(d.name),
 Fi=list('fines').filter(x=>!x.void&&(x.driver===d.id||norm(fineWho(x))===nm)),fo=Fi.reduce((a,x)=>a+fineOwe(x),0),fu=Fi.reduce((a,x)=>a+fineDue(x),0),
 dep=R.filter(ropen).reduce((a,r)=>a+depSom(r,today),0),bal=paid-acc-fu;return{R,acc,paid,Fi,fu,fo,dep,bal}}
// END PART driver-balance
// BEGIN PART driver-black
function drvBlack(d:DriverRow){if(!d||d.void)return null;const P=norm(d.passport||''),N=norm(d.name||''),L=list('drivers').filter(x=>!x.void&&(x.id===d.id||(P&&norm(x.passport||'')===P)||(N&&norm(x.name||'')===N)));
 for(const x of L)if(x.black&&x.black.on)return{man:true,id:x.id,reason:String(x.black.reason||''),date:String(x.black.date||''),debt:0};
 for(const x of L){const b=drvBal({...x}),on=b.R.some(assignedNow);if(!on&&b.R.length&&b.bal<0)return{man:false,id:x.id,reason:'Қарзини бермасдан кетган',date:'',debt:-b.bal}}
 return null}
// END PART driver-black
// BEGIN PART driver-price
const dPrice=(b:DriverBalance)=>{const api=typedDriverMetrics();if(api)return api.price(b,today,ropen,rdaily,calAdd);const r=[...b.R].sort((x,y)=>((ropen(y) as unknown as number)-(ropen(x) as unknown as number))||String(y.from).localeCompare(String(x.from)))[0];return r?+(ropen(r)?rdaily(r):rdaily(r,calAdd(r.end||r.to||today,-1)))||0:0};
function dDays(b:DriverBalance|null){const api=typedDriverMetrics();if(api)return api.debtDays(b,dPrice);if(!b||b.bal>=0)return '';const pr=dPrice(b);if(!(pr>0))return '';return String(Math.round(-b.bal/pr*10)/10).replace('.',',')}
// END PART driver-price
