import type { ReminderRental } from '../rp-remind/apt.js';
type LedgerOp={rental?:string;void?:boolean;kind?:string;type?:string;amount:number|string};
// Same tariff history, monthly rest days and pauses as the morning digest.
import {rdaily,rtotal} from '../rp-remind/apt.js';
export const tashkentDay = (ms=Date.now()) => new Date(ms+5*3600000).toISOString().slice(0,10);
export function rentalBalance(r:ReminderRental,ops:LedgerOp[],t:string){
  const paid=ops.reduce((n,o)=>o.rental===r.id&&!o.void&&o.kind!=='out'&&o.type!=='Депозит'?n+(+o.amount||0):n,0);
  return Math.max(0,rtotal(r,t)-paid);
}
export function reminderDue(r:ReminderRental,ops:LedgerOp[],t:string){
  if(r.void||r.closed||!r.from||r.from>t||r.end||!(+r.daily>0)||!(rdaily(r,t)>0))return 0;
  const age=Math.round((Date.parse(t)-Date.parse(r.from))/86400000);
  if(!Number.isFinite(age))return 0;
  const off=r.offDays==null||r.offDays===''?2:+r.offDays||0;
  if(Array.isArray(r.offDates)&&r.offDates.length?r.offDates.includes(t):age%30>=30-off)return 0;
  if(r.bonusDates?.includes(t)||r.pauses?.some(p=>p?.from&&p.from<=t&&(!p.to||p.to>=t)))return 0;
  return rentalBalance(r,ops,t);
}
