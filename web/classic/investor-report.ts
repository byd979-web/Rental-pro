type ReportGroup='car'|'home'|'other';
type ReportOp={id:string;date:string;amount:number;kind?:string;type?:string;contract?:string;property?:string;vehicle?:string;rental?:string;method?:string;note?:string;void?:boolean;investor?:string};
type ReportInvestor={id:string;since:string;basis?:string;share?:string|number};
declare const D:{contracts:Record<string,{tenant?:string}>,rentals:Record<string,{tenant?:string}>};
declare function ops():ReportOp[];
declare function list(t:'payouts'):ReportOp[];
declare function sum(a:ReportOp[]):number;
declare function isIn(o:ReportOp):boolean;
declare function pname(id:string):string;
declare function vname(id:string):string;
declare function num(n:number):string;
// BEGIN PART report-group
const opGroup=(o:ReportOp):ReportGroup=>(o.vehicle||o.rental||o.type==='Автомобиль ижараси')?'car':(o.contract||o.property)?'home':'other';
const GN={car:'🚗 Машиналар',home:'🏠 Квартиралар (ижара уйлар)',other:'Бошқа (умумий)'};
function groupSum(O:ReportOp[]){const g={car:{inc:0,out:0},home:{inc:0,out:0},other:{inc:0,out:0}};for(const o of O){const x=g[opGroup(o)];if(isIn(o))x.inc+=o.amount;else if(o.kind==='out')x.out+=o.amount}return g}
// END PART report-group
// BEGIN PART investor-day
const dayOps=(i:ReportInvestor,d:string)=>ops().filter(o=>o.date===d&&o.date>=i.since);
const opWho=(o:ReportOp)=>[o.contract&&D.contracts[o.contract]?.tenant,o.rental&&D.rentals[o.rental]?.tenant,o.property&&pname(o.property),o.vehicle&&vname(o.vehicle)].filter(Boolean).join(', ');
function dayData(i:ReportInvestor,d:string){
 const T=dayOps(i,d),inc=T.filter(isIn),out=T.filter(o=>o.kind==='out'),si=sum(inc),so=sum(out),pd=list('payouts').filter(p=>!p.void&&p.investor===i.id&&p.date===d);
 const upto=ops().filter(o=>o.date>=i.since&&o.date<=d),ui=sum(upto.filter(isIn)),uo=i.basis==='gross'?0:sum(upto.filter(o=>o.kind==='out'));
 const earned=Math.max(0,Math.round((ui-uo)*(+i.share!||100)/100)),paid=sum(list('payouts').filter(p=>!p.void&&p.investor===i.id&&p.date<=d));
 return{inc,out,si,so,pd,spd:sum(pd),kept:earned-paid};
}
function invText(i:ReportInvestor,d:string){
 const x=dayData(i,d),L=['📋 Кунлик ҳисобот · '+d,''];
 L.push('💰 КИРИМ: '+num(x.si)+' сўм · 🧾 ХАРАЖАТ: '+num(x.so)+' сўм');
 for(const g of ['car','home','other'] as ReportGroup[]){const A=x.inc.filter(o=>opGroup(o)===g),B=x.out.filter(o=>opGroup(o)===g);if(!A.length&&!B.length)continue;
  L.push('',GN[g]+': кирим '+num(sum(A))+', харажат '+num(sum(B))+', соф '+num(sum(A)-sum(B)));
  for(const o of A)L.push('  + '+num(o.amount)+' · '+[o.type,opWho(o),o.method,o.note].filter(Boolean).join(' · '));
  for(const o of B)L.push('  − '+num(o.amount)+' · '+[o.type,opWho(o),o.method,o.note||'(изоҳсиз!)'].filter(Boolean).join(' · '))}
 L.push('','Соф қолган: '+num(x.si-x.so)+' сўм','Инвесторга берилган: '+num(x.spd)+' сўм','Инвесторга берилиши керак (шу кунгача): '+num(x.kept)+' сўм');return L.join('\n');
}
// END PART investor-day
