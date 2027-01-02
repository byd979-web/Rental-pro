// Canonical strict TypeScript for the inline finance core. Existing coercion,
// historical exchange rates, render-local cache and apartment debt formulas unchanged.
type FinanceNumber=number|string;
type FinanceOp={amount:number;kind:string;type:string;date:string;void?:boolean;contract?:string;usd?:FinanceNumber;usdRate?:FinanceNumber;[key:string]:unknown};
type FinanceContract={id:string;rent:FinanceNumber;start:string;end?:string;day:number;penPct?:FinanceNumber;penGrace?:FinanceNumber};
type FinanceFrame={active?:FinanceOp[];[key:string]:FinanceOp[]|Map<unknown,FinanceOp[]>|undefined};
declare const D:{settings:Record<string,{rate?:FinanceNumber}>},today:string;
declare function list(t:'ops'):FinanceOp[];
declare function iso(d:Date):string;
const num=(n:number)=>Math.round(n).toLocaleString('ru-RU');
const RATES=()=>{const m:Record<string,number>={'2026-12-08':12101.96};for(const[id,v]of Object.entries(D.settings))if(id.startsWith('rate-'))m[id.slice(5)]=+v.rate!;return m};
const rate=(d=today)=>{const m=RATES(),ks=Object.keys(m).filter(x=>m[x]>0).sort(),k=ks.filter(x=>x<=d).pop();return k?m[k]:+(D.settings.main?.rate!)||(ks[0]?m[ks[0]]:0)};
const usd=(n:number,r:number)=>(n/r).toLocaleString('ru-RU',{maximumFractionDigits:2});
const money=(n:number,r=rate())=>num(n)+' сўм'+(r?` <small class="usd">$ ${usd(n,r)}</small>`:'');
// A frame is scoped to one synchronous HTML build. Never cache data between renders.
let rpFrame:FinanceFrame|null=null;
function rpBuild<T>(draw:()=>T){
 const previous=rpFrame;
 rpFrame={};
 try{return draw()}finally{rpFrame=previous}
}
function ops(){
 if(!rpFrame)return list('ops').filter(o=>!o.void);
 if(!rpFrame.active)rpFrame.active=list('ops').filter(o=>!o.void);
 return rpFrame.active.slice();
}
function rpRelated(key:string,id:unknown){
 if(!rpFrame)return ops().filter(row=>row[key]===id);
 if(!rpFrame[key]){
  const byId=new Map<unknown,FinanceOp[]>();
  for(const row of ops()){
   const value=row[key];
   if(!byId.has(value))byId.set(value,[]);
   byId.get(value)!.push(row);
  }
  rpFrame[key]=byId;
 }
 return (rpFrame[key] as Map<unknown,FinanceOp[]>).get(id)||[];
}
const sum=(a:FinanceOp[])=>a.reduce((s,o)=>s+o.amount,0);
const isIn=(o:FinanceOp)=>o.kind==='in'&&o.type!=='Депозит';
// v300: квартиралар фақат долларда. Шартнома нархи (rent) $, тўлов ўша кунги (ёки қўлда ёзилган) курс билан $ га ўтади. Ҳисоб центда, бутун сонда.
const cents=(n:FinanceNumber|undefined)=>Math.round((+n!||0)*100);
const aptC=(o:FinanceOp)=>{if(+o.usd!>0)return cents(o.usd);const r=+o.usdRate!||rate(o.date);return r>0?Math.round((+o.amount||0)*100/r):0};
const usdT=(n:FinanceNumber|undefined)=>'$ '+(+n!||0).toLocaleString('ru-RU',{maximumFractionDigits:2});
const debtT=(som:number,u:number)=>[som||!u?num(som)+' сўм':'',u?usdT(u):''].filter(Boolean).join(' + ');
const aptIn=(o:FinanceOp)=>!!o.contract&&o.kind==='in';
const aptAmt=(o:FinanceOp)=>usdT(aptC(o)/100)+' <small class="usd">'+num(o.amount)+' сўм · курс '+(+o.usdRate!||rate(o.date)).toLocaleString('ru-RU')+'</small>';
function state(c:FinanceContract){
 const R=cents(c.rent),paid=rpRelated('contract',c.id).filter(o=>o.type==='Ижара').reduce((n,o)=>n+aptC(o),0);
 let [y,m]=c.start.split('-').map(Number),due:string[]=[],next:string|undefined;
 for(let i=0;i<600;i++,m++){
  const last=new Date(y,m,0).getDate(),d=iso(new Date(y,m-1,Math.min(c.day,last)));
  if(d<c.start)continue; if(c.end&&d>c.end)break;
  if(d<today)due.push(d);
  const covered=paid>=R*(due.length+(d>=today?1:0));
  if(d>=today){if(!covered){next=d;break}due.push(d)}
 }
 const past=due.filter(d=>d<today),debt=Math.max(0,past.length*R-paid);
 const since=debt?past[Math.floor(paid/R)]:null;
 return{paid:paid/100,debt:debt/100,since,next,left:next?Math.min(R,R*(due.length+1)-paid)/100:0,days:since?Math.round(((new Date(today) as unknown as number)-(new Date(since) as unknown as number))/864e5):0};
}
function penalty(c:FinanceContract){const pct=+c.penPct!||0;if(!pct||!(+c.rent>0))return{pen:0,paid:0,left:0,n:0};const g=+c.penGrace!||0,rent=cents(c.rent);
 const P=rpRelated('contract',c.id).filter(o=>o.type==='Ижара').sort((a,b)=>a.date.localeCompare(b.date));let [y,m]=c.start.split('-').map(Number),pen=0,n=0;
 for(let i=0,k=0;i<600;m++){const last=new Date(y,m,0).getDate(),d=iso(new Date(y,m-1,Math.min(c.day,last)));if(d<c.start)continue;if(c.end&&d>c.end||d>=today)break;k++;i++;
  let cum=0,pd=today;for(const o of P){cum+=aptC(o);if(cum>=rent*k){pd=o.date;break}}const late=Math.round(((new Date(pd) as unknown as number)-(new Date(d) as unknown as number))/864e5)-g;if(late>0){pen+=late*rent*pct/100;n++}}
 const paid=rpRelated('contract',c.id).filter(o=>o.type==='Кечикиш жаримаси').reduce((a,o)=>a+aptC(o),0);pen=Math.round(pen);return{pen:pen/100,paid:paid/100,left:Math.max(0,pen-paid)/100,n}}
const active=(c:FinanceContract)=>c.start<=today&&(!c.end||c.end>=today);
