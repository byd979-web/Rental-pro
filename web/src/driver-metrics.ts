// Read-only calculations. The host supplies scoped records and existing pricing rules.
type Driver = { id: string; name?: string };
type Rental = { id: string; from: string; end?: string; to?: string };
type Fine = { driver?: string; void?: boolean; paid?: boolean };
type Operation = { rental?: string; amount: number };
type Act = { rental?: string; void?: boolean; type: string; damageSum?: number | string };
type Inputs = {
  rentals: (d: Driver) => Rental[];
  total: (r: Rental) => number;
  operations: () => Operation[];
  payment: (o: Operation) => boolean;
  normalize: (name?: string) => string;
  fines: () => Fine[];
  fineWho: (f: Fine) => string;
  owed: (f: Fine) => number;
  due: (f: Fine) => number;
  open: (r: Rental) => boolean;
  deposit: (r: Rental, date: string) => number;
};

export function balance(d: Driver, today: string, source: Inputs) {
  const R = source.rentals(d);
  const ids = new Set(R.map(r => r.id));
  const acc = R.reduce((a,r) => a + (+source.total(r) || 0), 0);
  const paid = source.operations().filter(o => o.rental !== undefined && ids.has(o.rental) && source.payment(o))
    .reduce((a,o) => a + o.amount, 0);
  const name = source.normalize(d.name);
  const Fi = source.fines().filter(f => !f.void &&
    (f.driver === d.id || source.normalize(source.fineWho(f)) === name));
  const fo = Fi.reduce((a,f) => a + source.owed(f), 0);
  const fu = Fi.reduce((a,f) => a + source.due(f), 0);
  const dep = R.filter(source.open).reduce((a,r) => a + source.deposit(r,today), 0);
  return {R,acc,paid,Fi,fu,fo,dep,bal:paid-acc-fu};
}

type Balance = ReturnType<typeof balance>;
export function price(b: Pick<Balance,'R'>, today: string, open: Inputs['open'],
  daily: (r: Rental, date?: string) => number, shift: (date: string, days: number) => string) {
  const r = [...b.R].sort((a,z) => Number(open(z))-Number(open(a)) ||
    String(z.from).localeCompare(String(a.from)))[0];
  if (!r) return 0;
  return +(open(r) ? daily(r) : daily(r,shift(r.end || r.to || today,-1))) || 0;
}

export function debtDays(b: Balance | null, getPrice: (b: Balance) => number) {
  if (!b || b.bal >= 0) return '';
  const rate = getPrice(b);
  return rate > 0 ? String(Math.round(-b.bal/rate*10)/10).replace('.',',') : '';
}

export function rating(b: Balance, today: string, getPrice: (b: Balance) => number, acts: () => Act[]) {
  if (!b.R.length) return null;
  // Fines are scored separately. Only unpaid rent contributes to the payment penalty.
  const avg = getPrice(b), debt = Math.max(0,-(b.paid-b.acc)), dd = avg ? debt/avg : 0;
  const days = b.R.reduce((n,r) => n+Math.max(1,Math.round((Date.parse(r.end || today)-Date.parse(r.from))/864e5)),0);
  const fines = b.Fi.length, unpaid = b.Fi.filter(f => !f.paid).length;
  const ids = new Set(b.R.map(r => r.id));
  const dmg = acts().filter(a => !a.void && a.type==='in' && a.rental !== undefined &&
    ids.has(a.rental) && Number(a.damageSum)>0).length;
  const pPay = Math.min(50,Math.round(dd*5)), pFine = Math.min(25,fines*4+unpaid*3), pDmg = Math.min(20,dmg*10);
  const sc = Math.max(0,100-pPay-pFine-pDmg);
  return {sc,dd,debt,days,fines,unpaid,dmg,pPay,pFine,pDmg,stars:sc>=90?5:sc>=75?4:sc>=55?3:sc>=35?2:1};
}
