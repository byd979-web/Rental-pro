// Pure read-only document selection. Stored documents and their history are never altered.
type DateText = string;
type Permit = {
  id?: string; vehicle?: string; driver?: string; kind?: string; until?: DateText;
  set?: DateText; lastAt?: number | string; ts?: number | string; void?: boolean;
  history?: readonly {at?: DateText; changed?: DateText}[];
};
type Rental = {vehicle?: string; driver?: string; end?: DateText; to?: DateText; void?: boolean};
type Scope = 'vehicle' | 'driver';

export function permitStamp(p: Permit): number {
  return (Array.isArray(p.history) ? p.history : []).reduce(
    (a,h) => Math.max(a,Date.parse(h.at || h.changed || '') || 0),
    Math.max(Date.parse(p.set || '') || 0, +(p.lastAt ?? 0) || 0, +(p.ts ?? 0) || 0));
}

// Retain a renewed permit even after a prior matching rental has ended, just as the legacy view does.
function gone<R extends Rental>(p: Permit, rentals: readonly R[], isOpen: (r:R)=>boolean): boolean {
  const matching = rentals.filter(r => !r.void && r.driver === p.driver && r.vehicle === p.vehicle);
  const lastEnd = matching.map(r => r.end || r.to || '').sort().pop();
  return matching.length > 0 && matching.every(r => !isOpen(r)) &&
    !(p.set !== undefined && lastEnd !== undefined && p.set > lastEnd);
}

export function currentPermits<P extends Permit, R extends Rental>(permits: readonly P[], rentals: readonly R[], isOpen: (r:R)=>boolean): P[] {
  const map = new Map<string,{permit:P; stamp:number}>();
  for (const p of permits) {
    if (p.void || gone(p,rentals,isOpen)) continue;
    const k = p.vehicle && p.driver && p.kind ? [p.vehicle,p.driver,p.kind].join('|') : 'id:'+p.id;
    const old = map.get(k), stamp = permitStamp(p);
    if (!old || stamp > old.stamp || (stamp === old.stamp && String(p.until || '') > String(old.permit.until || ''))) {
      map.set(k,{permit:p,stamp});
    }
  }
  return [...map.values()].map(x=>x.permit);
}

export function vehicleDeadline<P extends Permit, R extends Rental>(value: string | undefined, key: string, id: string | undefined,
  active: () => readonly R[], permits: () => readonly P[]): string {
  if (key !== 'proxyUntil' && key !== 'liabilityUntil') return value || '';
  if (!id) return '';
  const R = active().filter(r => r.vehicle === id);
  if (R.length !== 1) return '';
  const kind = key === 'proxyUntil' ? 'proxy' : 'liab';
  const P = permits().filter(p => p.vehicle === id && p.kind === kind);
  const exact = P.find(p => p.driver === R[0].driver && p.until);
  if (exact?.until) return exact.until;
  return P.length ? '' : value || '';
}

export function permitsFor<P extends Permit, R extends Rental>(scope: Scope, id: string, all: boolean,
  permits: readonly P[], active: () => readonly R[]): P[] {
  let P = permits.filter(p => (!all || !p.void) && p[scope] === id);
  if (!all && scope === 'vehicle') {
    const R = active().filter(r => r.vehicle === id);
    if (R.length === 1 && R[0].driver) P = P.filter(p => p.driver === R[0].driver);
  }
  return P.sort((a,b)=>String(a.until || '').localeCompare(String(b.until || '')));
}
