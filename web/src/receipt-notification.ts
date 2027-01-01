// Receipt notification classification and presentation data only.
// No database requests, authorization decisions or payment writes.
export interface ReceiptNotice {
 id:string;contract_id?:string|null;status:string;decided_by?:string|number|null;decided_at?:string|null;
 [key:string]:unknown;
}
interface NoticeRent {vehicle:string;driver?:string;tenant?:string}
interface NoticeOp {void?:unknown;kind?:string;type?:string;amount?:number|string;date?:string;rental?:string}
interface NoticeData {
 rentals?:Record<string,NoticeRent>;vehicles?:Record<string,{name?:string;plate?:string}>;drivers?:Record<string,{name?:string}>;
 investors?:Record<string,{name?:string}>;properties?:Record<string,{name?:string}>;contracts?:Record<string,{tenant?:string}>;
 ops?:Record<string,NoticeOp>;
}
export interface NoticeHost {
 data:NoticeData;profiles?:{list?:{tg_id?:string|number|null;name?:string}[]};today:string;
 homeLabel?:(id:string)=>string;carState?:(vehicle:string)=>{rental?:string;state:string};
}
const statuses:Record<string,string>={pending:'🟡 Муҳаммадали тасдиғини кутмоқда',error:'⚠️ Сақланмаган, қайта уриниш керак',approved:'🟢 Тўлов тасдиқланди',rejected:'🔴 Чек рад этилди'};
export const isPay=(r:ReceiptNotice)=>String(r.contract_id||'').startsWith('payout:');
export const isApt=(r:ReceiptNotice)=>String(r.contract_id||'').startsWith('apt:');
export const waits=(r:ReceiptNotice)=>r.status==='pending'||r.status==='error';
export function who(r:ReceiptNotice,h:NoticeHost){
 const k=String(r.contract_id||''),d=h.data;
 if(isPay(r))return d.investors?.[k.slice(7)]?.name||'Инвестор (танланмаган)';
 if(isApt(r))return d.properties?.[k.slice(4)]?(h.homeLabel?h.homeLabel(k.slice(4)):d.properties[k.slice(4)].name):'Уй танланмаган';
 return (k.startsWith('r:')?d.rentals?.[k.slice(2)]:d.contracts?.[k])?.tenant||'Ижарачи';
}
export function receiptInfo(r:ReceiptNotice,h:NoticeHost){
 const id=String(r.contract_id||'').startsWith('r:')?r.contract_id!.slice(2):'';
 const rent=id?h.data.rentals?.[id]:undefined;
 const car=rent&&h.data.vehicles?.[rent.vehicle];
 const name=rent&&h.data.drivers?.[String(rent.driver)]?.name||who(r,h);
 const title=[name,car?.name,car?.plate].filter(Boolean).join(' · ');
 let detail='';
 if(r.status==='approved'||r.status==='rejected'){
  const profile=r.decided_by!=null?h.profiles?.list?.find(x=>x.tg_id!=null&&String(x.tg_id)===String(r.decided_by)):undefined;
  const dt=r.decided_at&&new Date(r.decided_at);
  const time=dt&&Number.isFinite(dt.getTime())?dt.toLocaleString('ru-RU',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
  detail=[profile?.name||'Ходим кўрсатилмаган',time].filter(Boolean).join(' · ');
 }
 let part=false;
 if(r.status==='approved'&&car&&rent&&h.carState){
  const op=h.data.ops?.['rc_'+r.id];
  if(op&&!op.void&&op.kind==='in'&&op.type!=='Депозит'&&Number(op.amount)>0&&op.date===h.today&&op.rental===id){
   const state=h.carState(rent.vehicle);part=state.rental===id&&state.state==='part';
  }
 }
 const status=part?'🟠 Қисман тўланди · Чек тасдиқланди':Object.prototype.hasOwnProperty.call(statuses,r.status)?statuses[r.status]:'Ҳолат номаълум';
 return {title,detail,status};
}
export function mergeNotices<T extends ReceiptNotice>(pending:T[],recent:T[]){
 const unique=new Map(pending.map(r=>[r.id,r]));const waiting=[...unique.values()];
 return {waiting,rows:waiting.concat(recent.filter(r=>!waits(r)&&!unique.has(r.id)))};
}
