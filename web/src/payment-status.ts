// Payment display only. The calendar and debt calculators own the financial rules.
type Vehicle = { id: string; void?: boolean };
type Rental = {
  id: string; vehicle: string; from: string; end?: string; daily?: number | string;
  driver?: string; tenant?: string; void?: boolean;
};
type Payment = {
  rental?: string; date: string; amount?: number | string; kind?: string; type?: string; void?: boolean;
};
type Context = {
  today: string; vehicles: readonly Vehicle[]; rentals: readonly Rental[]; ops: readonly Payment[];
  rentDays: (r: Rental) => {st?: Record<string, string>} | null;
  rdebt: (r: Rental) => number;
};
type CarState = { vehicle: string; paidToday: number } & (
  | { rental?: string; need: false; state: 'free'; why: 'no-rental' | 'off' | 'repair' | 'pause' }
  | { rental: string; need: true; state: 'paid' | 'part' | 'due'; prevDebt: number }
);

const rentPayment = (o: Payment) => !!o && !o.void && o.type !== 'Депозит' && o.kind !== 'out';
const norm = (s?: string) => String(s || '').replace(/\s/g, '').toUpperCase();
const who = (r: Rental) => r.driver || norm(r.tenant);

// Шу машинанинг бугун очиқ турган кунлик ижараси (топширилган куни ҳисобланмайди: end — биринчи бўш кун)
export function openRental(ctx: Context, vid: string): Rental | null {
  const t = ctx.today;
  const R = (ctx.rentals || []).filter(
    (r) => r && !r.void && r.vehicle === vid && Number(r.daily) > 0 && r.from && r.from <= t && (!r.end || r.end > t),
  );
  R.sort((a, b) => String(b.from).localeCompare(String(a.from)));
  return R[0] || null;
}

// Битта машина. state: 'paid' (🟢 конфетти) | 'part' (🟠) | 'due' (тўланмаган) | 'free' (бугун тўлаши шарт эмас)
export function carState(ctx: Context, vid: string): CarState {
  const t = ctx.today;
  const r = openRental(ctx, vid);
  if (!r) return { vehicle: vid, need: false, state: 'free', why: 'no-rental', paidToday: 0 };
  const st = (ctx.rentDays(r) || {}).st || {};
  const s = String(st[t] || '');
  if (s.startsWith('off')) return { vehicle: vid, rental: r.id, need: false, state: 'free', why: 'off', paidToday: 0 };
  if (s.startsWith('pause'))
    return { vehicle: vid, rental: r.id, need: false, state: 'free', why: s.includes('rep') ? 'repair' : 'pause', paidToday: 0 };
  // Шу ҳайдовчининг шу машинадаги аввалги ижаралари (занжир): уларда қарз қолса, бугун «тўланган» эмас
  const prev = (ctx.rentals || []).filter(
    (x) => x && !x.void && x.id !== r.id && x.vehicle === vid && who(x) === who(r) && x.from && x.from < r.from,
  );
  const ids = new Set([r.id, ...prev.map((x) => x.id)]);
  const prevDebt = prev.reduce((a, x) => a + (+ctx.rdebt(x) || 0), 0);
  const paidToday = (ctx.ops || [])
    .filter((o) => rentPayment(o) && o.rental !== undefined && ids.has(o.rental) && o.date === t)
    .reduce((a, o) => a + (Number(o.amount) || 0), 0);
  let state: 'paid' | 'part' | 'due';
  if (s === 'paid' && prevDebt <= 0) state = 'paid';
  else if (s === 'part' || paidToday > 0) state = 'part';
  else state = 'due';
  return { vehicle: vid, rental: r.id, need: true, state, prevDebt, paidToday };
}

// Бутун кун: ҳамма машиналар. allPaid — катта байрам шарти (тўлаши шарт машиналар 0 та бўлса — false).
export function daySummary(ctx: Context) {
  const cars: Record<string, CarState> = {};
  let required = 0, paid = 0, part = 0, due = 0;
  for (const v of ctx.vehicles || []) {
    if (!v || v.void) continue;
    const c = carState(ctx, v.id);
    cars[v.id] = c;
    if (!c.need) continue;
    required++;
    if (c.state === 'paid') paid++;
    else if (c.state === 'part') part++;
    else due++;
  }
  // Жами тушум: бугунги ҳамма машина ижара тўловлари (депозит ва харажат кирмайди, уй ижараси кирмайди)
  const live = new Set<string | undefined>((ctx.vehicles || []).filter((v) => v && !v.void).map((v) => v.id));
  const rentVeh = new Map((ctx.rentals || []).filter((r) => r && !r.void).map((r) => [r.id, r.vehicle]));
  const income = (ctx.ops || [])
    .filter((o) => rentPayment(o) && o.date === ctx.today && o.rental && live.has(rentVeh.get(o.rental)))
    .reduce((a, o) => a + (Number(o.amount) || 0), 0);
  return { today: ctx.today, required, paid, part, due, income, allPaid: required > 0 && paid === required, cars };
}

