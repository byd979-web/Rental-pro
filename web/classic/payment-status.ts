// Canonical TypeScript source for the classic browser/Node payment-status bridge.
// Existing fallback formulas and runtime dispatch are unchanged.
type FallbackRental={id:string;vehicle:string;from:string;end?:string;daily?:number|string;driver?:string;tenant?:string;void?:boolean};
type FallbackVehicle={id:string;void?:boolean};
type FallbackPayment={rental?:string;date:string;amount?:number|string;type?:string;kind?:string;void?:boolean};
type FallbackContext={today:string;vehicles:ReadonlyArray<FallbackVehicle>;rentals:ReadonlyArray<FallbackRental>;ops:ReadonlyArray<FallbackPayment>;rentDays(r:FallbackRental):{st?:Record<string,string>}|null;rdebt(r:FallbackRental):number};
type FallbackCarState={vehicle:string;paidToday:number}&({rental?:string;need:false;state:'free';why:'no-rental'|'off'|'repair'|'pause'}|{rental:string;need:true;state:'paid'|'part'|'due';prevDebt:number});
type FallbackSummary={today:string;required:number;paid:number;part:number;due:number;income:number;allPaid:boolean;cars:Record<string,FallbackCarState>};
interface FallbackAPI {carState(ctx:FallbackContext,vid:string):FallbackCarState;daySummary(ctx:FallbackContext):FallbackSummary;openRental(ctx:FallbackContext,vid:string):FallbackRental|null}
interface PayWindow {RPR?:{off?:boolean;paymentStatus?:FallbackAPI};RPPay?:FallbackAPI}
declare const module:{exports:unknown};
// Master update A1 (28.12, эга «Ха»): машина БУГУН учун тўладими. Фақат ҳисоб, экранга тегмайди.
// Эга қоидалари (28.12, «1 ха, 2 ха, 3 ха, 4 ха»):
//  1) «Тўланган» = шу ижаранинг бугунги кунигача ҳамма ҳақи ёпилган (тўлов энг эски қарзни ёпади, иловадаги rentDays билан бир хил).
//     Бугун тўлаган, лекин қарз қолган бўлса — «part» (🟠), тўлиқ деб кўрсатилмайди.
//  2) Тўлаши шарт: фаол кунлик ижарадаги машина, бугун дам олиш, таъмир ёки танаффус кунида эмас.
//  3) Иловага киритилган тўлов (ops, бекор қилинмаган) дарҳол ҳисобланади. Бот чеки фақат тасдиқлангач ops га тушади.
// Пул формулалари бу ерда ЁЗИЛМАЙДИ: rentDays ва rdebt иловадан (index.html) берилади, шунинг учун ҳисоб иловадагидан фарқ қилмайди.
//
// ctx = { today:'YYYY-MM-DD' (Asia/Tashkent), vehicles:[{id,...}], rentals:[{id,...}], ops:[{id,...}],
//         rentDays:(r)=>({st}), rdebt:(r)=>number }
(function (root:PayWindow|null) {
  'use strict';
  const rentPayment = (o:FallbackPayment) => !!o && !o.void && o.type !== 'Депозит' && o.kind !== 'out';
  const norm = (s:unknown) => String(s || '').replace(/\s/g, '').toUpperCase();
  const who = (r:FallbackRental) => r.driver || norm(r.tenant);

  // Шу машинанинг бугун очиқ турган кунлик ижараси (топширилган куни ҳисобланмайди: end — биринчи бўш кун)
  function openRental(ctx:FallbackContext, vid:string):FallbackRental|null {
    const t = ctx.today;
    const R = (ctx.rentals || []).filter(
      (r) => r && !r.void && r.vehicle === vid && +r.daily! > 0 && r.from && r.from <= t && (!r.end || r.end > t),
    );
    R.sort((a, b) => String(b.from).localeCompare(String(a.from)));
    return R[0] || null;
  }

  // Битта машина. state: 'paid' (🟢 конфетти) | 'part' (🟠) | 'due' (тўланмаган) | 'free' (бугун тўлаши шарт эмас)
  function carState(ctx:FallbackContext, vid:string):FallbackCarState {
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
      .filter((o) => rentPayment(o) && ids.has(o.rental!) && o.date === t)
      .reduce((a, o) => a + (+o.amount! || 0), 0);
    let state:'paid'|'part'|'due';
    if (s === 'paid' && prevDebt <= 0) state = 'paid';
    else if (s === 'part' || paidToday > 0) state = 'part';
    else state = 'due';
    return { vehicle: vid, rental: r.id, need: true, state, prevDebt, paidToday };
  }

  // Бутун кун: ҳамма машиналар. allPaid — катта байрам шарти (тўлаши шарт машиналар 0 та бўлса — false).
  function daySummary(ctx:FallbackContext):FallbackSummary {
    const cars:Record<string,FallbackCarState> = {};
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
    const live = new Set((ctx.vehicles || []).filter((v) => v && !v.void).map((v) => v.id));
    const rentVeh = new Map((ctx.rentals || []).filter((r) => r && !r.void).map((r) => [r.id, r.vehicle]));
    const income = (ctx.ops || [])
      .filter((o) => rentPayment(o) && o.date === ctx.today && o.rental && live.has(rentVeh.get(o.rental)!))
      .reduce((a, o) => a + (+o.amount! || 0), 0);
    return { today: ctx.today, required, paid, part, due, income, allPaid: required > 0 && paid === required, cars };
  }

  const api:FallbackAPI = { carState, daySummary, openRental };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    const current = () => root.RPR && !root.RPR.off && root.RPR.paymentStatus || api;
    root.RPPay = {
      carState: (ctx, vid) => current().carState(ctx, vid),
      openRental: (ctx, vid) => current().openRental(ctx, vid),
      daySummary: (ctx) => current().daySummary(ctx),
    };
  }
})(typeof window !== 'undefined' ? window as unknown as PayWindow : null);
