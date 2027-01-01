// Read-only fleet status rules. The existing save/return workflow remains unchanged.
type Rental = {vehicle?: string; from?: string; to?: string; end?: string; driver?: string|null; tenant?: string|null; daily?: number|string|boolean; void?: boolean; pauses?: readonly ({from?:string;to?:string}|null)[]};
type Vehicle = {id?: string; status?: string; void?: boolean};
export const hasDriver = (r:Rental):boolean => !!(String(r.driver||'').trim()||String(r.tenant||'').trim());
export function pausedNow(r:Rental|boolean|null|undefined,today:string):boolean {
  return typeof r==='object' && r!==null && Array.isArray(r.pauses) &&
    r.pauses.some(p=>p?.from&&p.from<=today&&(!p.to||p.to>=today));
}
export function assignedNow(r:Rental|null|undefined,today:string):boolean {
  if(!r||r.void||!r.from||r.from>today||r.end&&r.end<=today)return false;
  if(!hasDriver(r))return false;
  return r.daily?true:r.to!==undefined&&r.to>=today;
}
export function vehicleLabel(v:Vehicle,r:Rental|boolean|null|undefined,today:string):string {
  if(r)return pausedNow(r,today)?'Пассив':'Ижарада';
  return !v.status||v.status==='Ижарада'?'Бўш':v.status;
}
export function activeCars<V extends Vehicle,R extends Rental>(vehicles:readonly V[],rentals:readonly R[],today:string):R[] {
  const byCar=new Map<string|undefined,R>();
  for(const r of rentals)if(assignedNow(r,today)){
    const older=byCar.get(r.vehicle);
    if(!older||older.from!<r.from!)byCar.set(r.vehicle,r);
  }
  return vehicles.map(v=>byCar.get(v.id)).filter((r):r is R=>!!r&&!pausedNow(r,today));
}
export function carKind(v:Vehicle,rentals:readonly Rental[],today:string):''|'off'|'fix'|'rent'|'free' {
  if(v.void)return '';
  const current=rentals.find(r=>r.vehicle===v.id&&assignedNow(r,today));
  if(current)return pausedNow(current,today)?'off':'rent';
  const st=String(v.status||'');
  return st==='Таъмирда'?'fix':st==='Фойдаланишда эмас'||st==='Фаол эмас'?'off':'free';
}
