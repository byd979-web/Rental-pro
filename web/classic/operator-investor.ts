// Strict original cash-in-hand, investor share and car economics calculations.
type LedgerNumeric=number|string;
type LedgerRow={id:string;date:string;amount:number;kind?:string;type?:string;time?:string;ts?:LedgerNumeric;inCash?:string;notCash?:string;capex?:boolean|number;payer?:string;note?:string;void?:boolean;what?:string;reason?:string;receipt?:string;vehicle?:string;rental?:string;investor?:string};
type LedgerCount={id:string;date:string;time:string;amount:LedgerNumeric;ts?:LedgerNumeric;void?:boolean};
type LedgerInvestor={id:string;since:string;basis?:string;share?:LedgerNumeric};
type LedgerRent={id:string;vehicle:string;from:string;daily?:LedgerNumeric;end?:string;to?:string;total?:LedgerNumeric;void?:boolean};
type LedgerVehicle={id:string;buyPrice?:LedgerNumeric;buyDate?:string};
declare const D:{settings:Record<string,Omit<LedgerCount,'id'>>},today:string;
declare function ops():LedgerRow[];
declare function list(t:'payouts'):LedgerRow[];
declare function list(t:'rentals'):LedgerRent[];
declare function sum(a:LedgerRow[]):number;
declare function SX(label:string,name:string,choices:string[][]):unknown;
declare function isIn(o:LedgerRow):boolean;
declare function rtotal(r:LedgerRent):number;
declare function rDue(r:LedgerRent):boolean;
declare function rdebt(r:LedgerRent):number;
declare function ropen(r:LedgerRent):boolean;
declare function offA(r:LedgerRent):number;
declare function calAdd(d:string,n:number):string;
// BEGIN PART hold-core
const HOLDER='Мухаммадали';
const holdKey=(c:LedgerCount)=>c.date+' '+c.time;
function holdCounts(){return Object.entries(D.settings).filter(([id,c])=>id.startsWith('cash-')&&c&&!c.void&&c.date).map(([id,c])=>({...c,id})).sort((a,b)=>holdKey(b).localeCompare(holdKey(a))||(+b.ts!||0)-(+a.ts!||0))}
// Санашдан кейинги ёзувми: сана, шу кунда бўлса вақти, вақти ёзилмаган бўлса киритилган пайти.
// v316: санаш куни вақтсиз киритилган пул санашда бормиди ёки йўқми, одам айтади (holdAsk): inCash = санашнинг ичида эди, notCash = кейин тушди.
const holdAfter=(o:LedgerRow,c:LedgerCount)=>{if(o.date!==c.date)return o.date>c.date;if(c.id&&o.inCash===c.id)return false;const t=String(o.time||'').slice(0,5);return t&&t!==c.time?t>c.time:(+o.ts!||0)>(+c.ts!||0)};
const holdDoubt=(o:LedgerRow,c:LedgerCount)=>o.date===c.date&&!o.time&&(+o.ts!||0)>(+c.ts!||0)&&o.inCash!==c.id&&o.notCash!==c.id;
// v316 (эга, 24.12): машинани инвестор ўз пулига олади, Мухаммадалидан айрилмайди. Рўйхатдан ўтказиш, суғурта ва бошқа харажатлар айрилади.
const HOLD_BUY=/(машина|авто(мобиль)?|mashina|avto(mobil)?)(ни|ni)?\s+(сотиб\s+ол|sotib\s+ol|харид|xarid)|(покупка|купля)\s+(авто|машин)/i;
const holdBuy=(o:LedgerRow)=>o.kind==='out'&&!!o.capex&&HOLD_BUY.test((o.type||'')+' · '+(o.note||''));
// v317 (эга, 24.12): катта таъмирни инвестор ўзи тўлайди (payer:'investor'). Қўлдаги пулдан ва инвесторга бериладиган пулдан айрилмайди, машина фойдасида эса харажат.
const opInv=(o:LedgerRow)=>o.kind==='out'&&(o.payer==='investor'||holdBuy(o));
const opInvL=(o:LedgerRow)=>o.payer==='investor'?'💼 Инвестор тўлаган':'';
const payerX=(v:boolean)=>SX('Ким тўлади','payer',(v?(a:string[][])=>a.reverse():(a:string[][])=>a)([['',HOLDER+' (ижара пулидан)'],['investor','Инвестор (катта таъмир)']]));
function holdCalc(c:LedgerCount|undefined=holdCounts()[0]){
 if(!c)return null;
 const ok=(o:LedgerRow)=>+o.amount>0&&o.date<=today&&holdAfter(o,c!),O=ops().filter(o=>o.type!=='Депозит'&&!opInv(o)&&ok(o));
 const inc=O.filter(o=>o.kind==='in'),out=O.filter(o=>o.kind==='out'),pay=list('payouts').filter(p=>!p.void&&ok(p));
 return{c,inc,out,pay,ask:[...O.map(o=>({...o,t:'ops'})),...pay.map(o=>({...o,t:'payouts',type:o.what||'Инвесторга пул'}))].filter(o=>holdDoubt(o,c!)),own:ops().filter(o=>o.payer==='investor'&&o.type!=='Депозит'&&ok(o)),sum:(+c.amount||0)+sum(inc)-sum(out)-sum(pay)}
}
// fine: жарима учун изланса, «Жарима» тури билан ёзилгани 45 кунгача текширилади (чек санаси билан босилган кун фарқ қилади)
const paidTwin=(a:LedgerNumeric,d:string,fine?:boolean)=>list('payouts').find(p=>!p.void&&+p.amount===+a&&Math.abs(Date.parse(p.date)-Date.parse(d))<=864e5*(fine&&p.what==='Жарима'?45:1));
const holdSaid=(p:LedgerRow)=>String(p.reason||(p.receipt||/^po_/.test(p.id)?'':p.note)||'').trim();
const holdNow=()=>new Date(Date.now()+5*36e5).toISOString().slice(11,16);
// END PART hold-core
// BEGIN PART investor-core
function invCalc(i:LedgerInvestor){
 const O=ops().filter(o=>o.date>=i.since&&!opInv(o)),inc=sum(O.filter(isIn)),exp=i.basis==='gross'?0:sum(O.filter(o=>o.kind==='out'));
 const earned=Math.max(0,Math.round((inc-exp)*(+i.share!||100)/100));
 const P=list('payouts').filter(p=>!p.void&&p.investor===i.id),paid=sum(P);
 return{inc,exp,earned,paid,kept:earned-paid,P,O};
}
const invPaid=(c:ReturnType<typeof invCalc>,a:string,b:string)=>sum(c.P.filter(p=>p.date>=a&&p.date<=b));
// END PART investor-core
// BEGIN PART car-economy
function carEcon(v:LedgerVehicle){
 const vid=v.id,R=list('rentals').filter(r=>r.vehicle===vid&&r.from<=today),o=ops().filter(x=>x.vehicle===vid);
 const paid=sum(o.filter(isIn)),out=sum(o.filter(x=>x.kind==='out'&&!x.capex)),capx=sum(o.filter(x=>x.kind==='out'&&x.capex)),buy=+v.buyPrice!||0,cost=buy?buy+capx:0;
 // даромад: нархи ёзилган ижаралар бўйича ҳисобланган ҳақ + ижарага боғланмаган кирим (нархи ёзилмаган эски ижаралар, жарима қайтими)
 const acc=R.reduce((a,r)=>a+(r.daily?rtotal(r):(+r.total!||0)),0),priced=new Set(R.filter(r=>r.daily||+r.total!).map(r=>r.id)),earned=acc+sum(o.filter(x=>isIn(x)&&!priced.has(x.rental!)));
 const debt=R.filter(rDue).reduce((a,r)=>a+rdebt(r),0); // қарз ҳар ижара бўйича, бош саҳифадаги билан бир хил
 const D0=new Date(today),win=90,ws=new Date((D0 as unknown as number)-((win-1)*864e5)),start=v.buyDate&&new Date(v.buyDate)>ws?new Date(v.buyDate):ws,days=Math.max(1,Math.round(((D0 as unknown as number)-(start as unknown as number))/864e5)+1);
 let busy=0;for(let t=start.getTime();t<=D0.getTime();t+=864e5){const d=new Date(t).toISOString().slice(0,10);if(R.some(r=>r.from<=d&&(r.daily?(!r.end||r.end>d):(r.to!>=d))))busy++}
 const occ=Math.round(busy/days*100),idle=days-busy;
 const cur=R.find(r=>ropen(r)),perDay=cur&&cur.daily?(cur.daily as number)*(30-offA(cur))/30:(busy?acc/Math.max(1,busy)*busy/days:0);
 const owned=v.buyDate?Math.max(1,Math.round(((D0 as unknown as number)-(new Date(v.buyDate) as unknown as number))/864e5)):days,opexDay=out/owned,netDay=perDay-opexDay;
 const left=cost?cost-(earned-out):0,eta=cost&&left>0&&netDay>0?Math.ceil(left/netDay):null;
 return{paid,earned,debt,out,capx,cost,occ,idle,days,netDay,left,eta,pct:cost?Math.round((earned-out)/cost*100):null};
}
// v246: машина соф фойдаси: нархи неча ойда қопланади ва неча кун бекор турди (бутун давр бўйича)
function carIdle(v:LedgerVehicle){const R=list('rentals').filter(r=>!r.void&&r.vehicle===v.id&&r.from<=today);const f0=R.map(r=>r.from).sort()[0]||'',st=v.buyDate&&v.buyDate<=today?(f0&&f0<v.buyDate?f0:v.buyDate):f0;if(!st)return{days:0,idle:0,from:''};
 let busy=0,days=0;for(let d=st;d<=today;d=calAdd(d,1)){days++;if(R.some(r=>r.from<=d&&(r.daily?(!r.end||r.end>d):((r.to||r.end||'')>=d))))busy++}return{days,idle:days-busy,from:st}}
function carProfData(v:LedgerVehicle){const e=carEcon(v),I=carIdle(v),mon=e.netDay>0?Math.round(e.netDay*30):0;
 return{e,I,mon,net:e.earned-e.out,total:e.cost&&mon>0?Math.round(e.cost/mon*10)/10:null,leftM:e.cost&&e.left>0&&e.eta?Math.round(e.eta/30*10)/10:null}}
// END PART car-economy
