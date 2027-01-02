// 49A draft: read-only statement rendering, reuses existing cashHold/ownOut.
// Does not calculate or write a new balance; separate counted from book values.
type CashRow={id?: unknown;date?: unknown;amount?: unknown;kind?: unknown;type?: unknown;void?: unknown;byTg?: unknown;time?: string;[key:string]:unknown};
type CashDoc={coll?: unknown;id?:unknown;data?:CashRow|null};
type CashData={ops?: (CashRow|null|undefined)[];all?: (CashDoc|null|undefined)[];settings?:Record<string,CashRow|null|undefined>;[key:string]:unknown};
interface CashContext extends CashData {ops:CashRow[];all:(CashDoc&{data:CashRow})[]}
type CashDeps={cashHold:(u:CashData,at:string)=>unknown;ownOut:(o:CashRow)=>boolean;eligibleActors?:ReadonlySet<string>;confirmedActor?:string};
type CashResult={day:string;opening:number|null;income:number|null;expense:number|null;payout:number|null;investorPaid:number|null;deposit:number|null;depositIn:number|null;depositOut:number|null;net:number|null;closing:number|null;counted:number|null;countedAt:string|null;adjustment:number|null};
const dayOK = (d:unknown):d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(Date.parse(d)).toISOString().slice(0,10)===d;
const amountOK = (a:unknown) => (typeof a==='number'||(typeof a==='string'&&/^\d+(\.\d+)?$/.test(a)))&&Number.isFinite(Number(a))&&Number(a)>=0&&Number(a)<=Number.MAX_SAFE_INTEGER;
const allValid = (rows:CashRow[]) => rows.every(r=>r&&dayOK(r.date)&&amountOK(r.amount)&&typeof r.id==='string'&&r.id.length>0)
  && new Set(rows.map(r=>r.id)).size===rows.length;
const add = (rows:CashRow[]):number|null => {
  if(!allValid(rows)) return null;
  const n=rows.reduce((a,r)=>a+Number(r.amount),0);
  return Number.isFinite(n)&&n<=Number.MAX_SAFE_INTEGER?n:null;
};
const bookValue=(u:CashContext,at:string,deps:CashDeps):number|null=>{
  const relevant=u.ops.filter(o=>o.type!=='Депозит'&&!deps.ownOut(o)&&(!dayOK(o.date)||o.date<=at));
  const payouts=u.all.filter(x=>x.coll==='payouts'&&!x.data?.void&&(!dayOK(x.data?.date)||(x.data.date as string)<=at)).map(x=>({...x.data,id:x.id}));
  if(!allValid(relevant)||!allValid(payouts))return null;
  // cashHold picks latest count without cutoff, so pass only counts through this date.
  const settings=Object.fromEntries(Object.entries(u.settings||{}).filter(([k,x])=>!k.startsWith('cash-')||x?.void||!dayOK(x?.date)||(x.date as string)<=at));
  const counts=Object.entries(settings).filter((entry):entry is [string,CashRow]=>entry[0].startsWith('cash-')&&!!entry[1]&&!entry[1].void);
  if(counts.some(([,x])=>!dayOK(x.date)||!amountOK(x.amount)))return null;
  try{const b=deps.cashHold({...u,settings},at);return typeof b==='number'&&Number.isFinite(b)&&Math.abs(b)<=Number.MAX_SAFE_INTEGER?b:null;}catch{return null;}
};
export function dailyCash(u:CashData,day:string,deps:CashDeps):CashResult{
  if(!dayOK(day))throw Error('invalid report date');
  const yesterday=new Date(Date.parse(day)-864e5).toISOString().slice(0,10);
  const ops=(u.ops||[]).filter((o):o is CashRow=>!!o&&!o.void&&(o.kind==='in'||o.kind==='out'));
  const all=(u.all||[]).filter((x):x is CashDoc&{data:CashRow}=>!!x&&!!x.data&&!x.data.void);
  const current=ops.filter(o=>o.date===day);
  const p=all.filter(x=>x.coll==='payouts'&&x.data.date===day).map(x=>({...x.data,id:x.id}));
  const ctx:CashContext={...u,ops,all};
  const general=current.filter(o=>o.type!=='Депозит'&&!deps.ownOut(o));
  const income=add(general.filter(o=>o.kind==='in')), expense=add(general.filter(o=>o.kind==='out')),
    payout=add(p), investorPaid=add(current.filter(o=>o.type!=='Депозит'&&deps.ownOut(o))), deposit=add(current.filter(o=>o.type==='Депозит')), depositIn=add(current.filter(o=>o.type==='Депозит'&&o.kind==='in')),depositOut=add(current.filter(o=>o.type==='Депозит'&&o.kind==='out'));
  const opening=bookValue(ctx,yesterday,deps), closing=bookValue(ctx,day,deps);
  const net=income!==null&&expense!==null&&payout!==null?income-expense-payout:null;
  const c=u.settings?.['cash-day-'+day];
  const confirmed=c&&!c.void&&c.date===day&&amountOK(c.amount)&&deps.eligibleActors?.has(deps.confirmedActor as string)&&String(c.byTg)===String(deps.confirmedActor);
  const counted=confirmed?Number(c.amount):null,countedAt=confirmed&&/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time||'')?c.time||null:null;
  const adjustment=opening!==null&&closing!==null&&net!==null?closing-opening-net:null;
  return {day,opening,income,expense,payout,investorPaid,deposit,depositIn,depositOut,net,closing,counted,countedAt,adjustment};
}
const money = (n:number|null)=>n===null?'аниқланмаган':Math.round(n).toLocaleString('ru-RU').replace(/\s/g,' ')+' сўм';
export function cashText(q:CashResult){
  const L=[`📊 Кунлик ҳисобот · ${q.day}`,
    'Кун бошида ҳисобда: '+money(q.opening),
    'Кирим: '+money(q.income),'Харажат: '+money(q.expense),'Инвесторга берилди: '+money(q.payout),
    'Кунлик пул ҳаракати: '+money(q.net),'Муҳаммадалида ҳисоб бўйича (карта + нақд): '+money(q.closing),
    'Бугун Муҳаммадали тасдиқлаган саноқ: '+money(q.counted)+(q.countedAt?' · '+q.countedAt:''),
    'Фарқ/қайта саноқ: '+money(q.adjustment)];
  if(q.investorPaid===null||q.investorPaid>0)L.push('Инвестор ўзи тўлаган (қолдиқдан айрилмайди): '+money(q.investorPaid));
  if(q.deposit===null||q.deposit>0)L.push('Депозит (қолдиқдан алоҳида): кирим '+money(q.depositIn)+' · чиқим '+money(q.depositOut));
  return L.join('\n');
}
