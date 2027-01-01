// Pure view helpers. The application supplies scoped records, assignment rules and balances.
type RecordName = { name?: string; void?: boolean };
type Driver = RecordName & { phone?: string; phone2?: string; passport?: string; license?: string };
type Vehicle = RecordName & { plate?: string; vin?: string };
type DriverKind = 'on' | 'off' | 'black';
type CarKind = 'rent' | 'free' | 'fix' | 'off';
type Chip = {id: string; text: string; n: number; on: boolean};

function group<T, K extends string>(items: readonly T[], selected: string, kind: (x:T) => K,
  labels: readonly [K,string][]) {
  const counts = new Map<K,number>();
  const visible: T[] = [];
  for (const item of items) {
    const key = kind(item);
    counts.set(key,(counts.get(key) ?? 0)+1);
    if (selected === 'all' || selected === key) visible.push(item);
  }
  const chips: Chip[] = [{id:'all',text:'Барчаси',n:items.length,on:selected==='all'}];
  for (const [id,text] of labels) chips.push({id,text,n:counts.get(id) ?? 0,on:selected===id});
  return {visible,chips,total:items.length};
}

export function fleet<T extends Vehicle>(vehicles: readonly T[], query: string, selected: string,
  kind: (v:T) => CarKind) {
  const needle = query.toLowerCase();
  const found = vehicles.filter(v => !v.void && [v.name,v.plate,v.vin].join(' ').toLowerCase().includes(needle));
  return group(found,selected,kind,[['rent','Ижарада'],['free','Бўш'],['fix','Таъмирда'],['off','Фаол эмас']]);
}

export function drivers<T extends Driver>(items: readonly T[], query: string) {
  const needle = query.toLowerCase();
  return items.filter(d => !d.void && [d.name,d.phone,d.phone2,d.passport,d.license].join(' ').toLowerCase().includes(needle))
    .sort((a,b) => String(a.name).localeCompare(String(b.name)));
}

export function driverGroups<T extends Driver>(items: readonly T[], selected: string, classic: boolean,
  kind: (d:T) => DriverKind) {
  return group(items,selected,kind,[['on','Фаол'],['off',classic?'Фаол эмас':'Пассив'],['black','⛔ Қора рўйхат']]);
}

export function sortDrivers<T extends Driver, R, B extends {R: readonly R[]; bal: number}>(
  items: readonly T[], balance: (driver:T) => B, assigned: (r:R) => boolean) {
  return items.map(d => {
    const b = balance({...d});
    const on = b.R.some(assigned);
    const left = !on && b.R.length > 0;
    return {d,b,on,left,g:on ? 0 : left && b.bal < 0 ? 1 : 2};
  }).sort((a,b) => a.g-b.g || String(a.d.name).localeCompare(String(b.d.name)));
}
