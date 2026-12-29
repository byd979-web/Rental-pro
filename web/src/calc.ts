// Rental Pro: пул ҳисоблари (2-босқич). index.html даги эски формулаларнинг айнан нусхаси,
// фақат маълумот (D) ва бугунги сана (today) ташқаридан берилади. Иловада ҳали ишлатилмайди:
// тестлар эски ва янги натижа бир хил эканини текширади, кейинги босқичларда экранлар шу ердан олади.

export type Doc = Record<string, any>;
export type Data = Record<string, Record<string, Doc>>;

const NOT_VOID_COLLS = ['vehicles', 'contracts', 'rentals'];

export function makeCalc(D: Data, today: string) {
  const ym = today.slice(0, 7);
  const list = (t: string): Doc[] =>
    Object.entries(D[t] || {})
      .map(([id, v]): Doc => ({ ...v, id }))
      .filter((x) => !(NOT_VOID_COLLS.includes(t) && x.void));
  const ops = () => list('ops').filter((o) => !o.void);
  const sum = (a: Doc[]) => a.reduce((s, o) => s + o.amount, 0);
  const isIn = (o: Doc) => o.kind === 'in' && o.type !== 'Депозит';
  const iso = (d: Date) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const norm = (s: unknown) => String(s || '').replace(/\s/g, '').toUpperCase();
  const calAdd = (s: string, n: number) =>
    new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

  // Доллар курси
  const RATES = () => {
    const m: Record<string, number> = { '2026-12-08': 12101.96 };
    for (const [id, v] of Object.entries(D.settings || {})) if (id.startsWith('rate-')) m[id.slice(5)] = +v.rate;
    return m;
  };
  const rate = (d: string = today): number => {
    const m = RATES(),
      ks = Object.keys(m).filter((x) => m[x] > 0).sort(),
      k = ks.filter((x) => x <= d).pop();
    return k ? m[k] : +((D.settings || {}).main?.rate) || (ks[0] ? m[ks[0]] : 0);
  };
  const depSom = (r: Doc, d?: string) => (+r.deposit || 0) + Math.round((+r.depositUsd || 0) * (rate(d) || 0));

  // Дам олиш кунлари
  const offD = (r: Doc) => (r.offDays === '' || r.offDays == null ? 2 : +r.offDays || 0);
  const offSet = (r: Doc): Set<string> | null =>
    Array.isArray(r.offDates) && r.offDates.length ? new Set<string>(r.offDates) : null;
  const offA = (r: Doc) => (r.offAllow != null && r.offAllow !== '' ? +r.offAllow || 0 : offD(r));

  // 2-ойдан нарх
  const monAdd = (d: string) => {
    const [y, m, dd] = String(d).slice(0, 10).split('-').map(Number);
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(dd, last))).toISOString().slice(0, 10);
  };
  const d2From = (r: Doc): string =>
    +r.daily2 > 0 && r.from ? (/^\d{4}-\d\d-\d\d$/.test(r.daily2From || '') ? r.daily2From : monAdd(r.from)) : '';
  // v333: кунлик нарх рўйхати (r.prices). Рўйхат бўлмаса эски daily2 қоидаси.
  const plist = (r: Doc): { from: string; daily: number }[] => {
    const P = (Array.isArray(r.prices) ? r.prices : [])
      .filter((p: Doc) => p && /^\d{4}-\d\d-\d\d$/.test(p.from || '') && +p.daily > 0)
      .map((p: Doc) => ({ from: String(p.from), daily: +p.daily }))
      .sort((a: Doc, b: Doc) => a.from.localeCompare(b.from));
    if (P.length) return P;
    const s = d2From(r);
    return s ? [{ from: s, daily: +r.daily2 }] : [];
  };
  const rdaily = (r: Doc, d: string = today): number => {
    let v = +r.daily || 0;
    for (const p of plist(r)) {
      if (p.from > d) break;
      v = p.daily;
    }
    return v;
  };

  // Ижара
// v266: тўхтатилган кунлар (r.pauses) ҳайдовчига ҳисобланмайди. Иловадаги pauseCost билан бир хил: дам олиш куни билан устма-уст келса айрилмайди.
  const pauseLess = (r: Doc, last: string): number => {
  const P = Array.isArray(r.pauses) ? r.pauses : [];
  if (!r.daily || !P.length) return 0;
  const add = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const L = Array.isArray(r.offDates) && r.offDates.length ? new Set<string>(r.offDates) : null, oD = (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
  const seen = new Set<string>();
  let c = 0;
  for (const p of P) {
    if (!p || !p.from) continue;
    let d = p.from < r.from ? r.from : p.from;
    const e = p.to && p.to < last ? p.to : last;
    for (let k = 0; d <= e && k < 3000; k++, d = add(d, 1)) {
      if (seen.has(d)) continue;
      seen.add(d);
      const i = Math.round((Date.parse(d) - Date.parse(r.from)) / 864e5);
      if (L ? L.has(d) : (oD && i % 30 >= 30 - oD)) continue;
      c += rdaily(r, d);
    }
  }
  return c;
  };
  const rtotal = (r: Doc): number => {
    const t = rtotal0(r);
    return !r.daily || r.from > today ? t : Math.max(0, t - pauseLess(r, r.end ? calAdd(r.end, -1) : today));
  };
  const autoOff = (n: number, days: number) => {
    const k = Math.min(30, Math.max(0, Math.floor(days)));
    return Math.floor(n / 30) * k + Math.max(0, n % 30 - (30 - k));
  };
  const rtotal0 = (r: Doc): number => {
    if (!r.daily) return +r.total || 0;
    if (r.from > today) return 0;
    const n = Math.round((+new Date(r.end || today) - +new Date(r.from)) / 864e5) + (r.end ? 0 : 1);
    const L = offSet(r),
      last = r.end ? calAdd(r.end, -1) : today,
      off = L ? [...L].filter((d) => d >= r.from && d <= last).length : autoOff(n, offD(r));
    let t = Math.max(0, n - off) * r.daily,
      prev = +r.daily || 0;
    for (const p of plist(r)) {
      if (p.from > last) break;
      const s2 = p.from < r.from ? r.from : p.from,
        n2 = Math.round((+new Date(r.end || today) - +new Date(s2)) / 864e5) + (r.end ? 0 : 1),
        off2 = L ? [...L].filter((d) => d >= s2 && d <= last).length : off - autoOff(n - n2, offD(r));
      t += Math.max(0, n2 - off2) * (p.daily - prev);
      prev = p.daily;
    }
    return t;
  };
  const ropen = (r: Doc): boolean => (r.daily ? !r.end : r.to >= today);
  const rdebt = (r: Doc) => Math.max(0, rtotal(r) - sum(ops().filter((o) => o.rental === r.id && o.type !== 'Депозит' && o.kind !== 'out')));

  type Chain = { k: string; R: Doc[]; from: string; e: string; open: boolean; last?: Doc; days?: number };
  const rchains = (R: Doc[]): Chain[] => {
    const A = [...R]
        .filter((r) => !r.void && r.from)
        .sort(
          (a, b) =>
            a.from.localeCompare(b.from) || String(a.end || a.to || '').localeCompare(String(b.end || b.to || '')),
        ),
      C: Chain[] = [];
    for (const r of A) {
      const k = (r.driver || norm(r.tenant || '')) + '|' + r.vehicle,
        o = ropen(r),
        re = r.end || r.to || '';
      const c = C.find((c) => c.k === k && !c.open && c.e && r.from <= calAdd(c.e, 1));
      if (c) {
        c.R.push(r);
        if (o) {
          c.open = true;
          c.e = '';
        } else if (re > c.e) c.e = re;
      } else C.push({ k, R: [r], from: r.from, e: o ? '' : re, open: o });
    }
    for (const c of C) {
      c.last = c.R[c.R.length - 1];
      const e = c.open ? today : c.e > today ? today : c.e;
      c.days = Math.max(0, Math.round((+new Date(e) - +new Date(c.from)) / 864e5) + (c.open ? 1 : 0));
    }
    return C.sort((a, b) => b.from.localeCompare(a.from));
  };

  // Квартира шартномаси
  // v300: квартира долларда. Тўлов ёзувдаги usd ёки ўша кунги курс билан, центда (index.html aptC билан бир хил)
  const cents = (n: unknown) => Math.round((+(n as number) || 0) * 100);
  const aptC = (o: Doc) => {
    if (+o.usd > 0) return cents(o.usd);
    const r = +o.usdRate || rate(o.date);
    return r > 0 ? Math.round(((+o.amount || 0) * 100) / r) : 0;
  };
  const state = (c: Doc) => {
    const R = cents(c.rent),
      paid = ops().filter((o) => o.contract === c.id && o.type === 'Ижара').reduce((n, o) => n + aptC(o), 0);
    let [y, m] = c.start.split('-').map(Number);
    const due: string[] = [];
    let next: string | undefined;
    for (let i = 0; i < 600; i++, m++) {
      const last = new Date(y, m, 0).getDate(),
        d = iso(new Date(y, m - 1, Math.min(c.day, last)));
      if (d < c.start) continue;
      if (c.end && d > c.end) break;
      if (d < today) due.push(d);
      const covered = paid >= R * (due.length + (d >= today ? 1 : 0));
      if (d >= today) {
        if (!covered) {
          next = d;
          break;
        }
        due.push(d);
      }
    }
    const past = due.filter((d) => d < today),
      debt = Math.max(0, past.length * R - paid);
    const since = debt ? past[Math.floor(paid / R)] : null;
    return {
      paid: paid / 100,
      debt: debt / 100,
      since,
      next,
      left: next ? Math.min(R, R * (due.length + 1) - paid) / 100 : 0,
      days: since ? Math.round((+new Date(today) - +new Date(since)) / 864e5) : 0,
    };
  };
  // v265: жариманинг ҳозир тўланадиган қисми (иловадаги fineNow билан бир хил): 1–15 кун 50%, 16–30 кун 70%, кейин 100%
  // v332 (эга 29.12): sysAt (PDF'даги «тизимга келиб тушган вақти») + 15/30 сутка, бўлмаса қарор санаси + 15/30 кун
  const fineNow = (x: Doc) => {
    const D = 864e5,
      base = Math.round(+x.amount || 0),
      d0 = Date.parse((x.date || today) + 'T00:00:00+05:00'),
      s = x.sysAt ? Date.parse(String(x.sysAt)) : NaN,
      an = !isNaN(s) ? s : isNaN(d0) ? NaN : d0 + D - 1000,
      now = !isNaN(s) && today === new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10) ? Date.now() : Date.parse(today + 'T00:00:00+05:00'),
      pct = isNaN(an) || now < an + 15 * D ? 50 : now < an + 30 * D ? 70 : 100;
    return { pay: Math.round((base * pct) / 100) };
  };
  // v303: биз тўлаб берган жарима учун ҳайдовчи қарзи (иловадаги fineOwe билан бир хил)
  const fineOwe = (x: Doc) =>
    x.void || !x.paid || x.payer !== 'owner'
      ? 0
      : Math.max(0, (+x.paidAmount || 0) - ops().filter((o) => o.fine === x.id && o.kind === 'in' && o.type !== 'Депозит').reduce((n, o) => n + (+o.amount || 0), 0));
  const active = (c: Doc) => c.start <= today && (!c.end || c.end >= today);

  // Депозит (залог) ҳисоби
  const depCalc = (r: Doc) => {
    const ch = rchains(list('rentals')).find((c) => c.R.some((x) => x.id === r.id)),
      CR = ch ? ch.R : [r],
      st = ch && ch.from < r.from ? ch.from : r.from;
    const debt = CR.reduce((a, x) => a + rdebt(x), 0),
      Fi = list('fines').filter(
        (x) => !x.void && (!x.paid || fineOwe(x) > 0) && x.vehicle === r.vehicle && x.date >= st && x.date <= (r.end || today),
      ),
      fu = Fi.reduce((a, x) => a + (x.paid ? fineOwe(x) : +fineNow(x).pay || 0), 0),
      dmg = list('acts')
        .filter((a) => !a.void && a.rental === r.id && a.type === 'in')
        .reduce((a, x) => a + (+x.damageSum || 0), 0);
    const ret0 = list('acts').find((a) => !a.void && a.rental === r.id && a.type === 'in'),
      endD: string = r.end || ret0?.date || today,
      days = Math.round((Date.parse(endD) - Date.parse(st)) / 864e5) + (r.end ? 0 : 1),
      early = r.daily && days < 30 ? 3 * rdaily(r, endD) : 0,
      d0 = depSom(r, endD),
      dr = d0 ? r : CR.find((x) => x !== r && depSom(x, endD)) || r,
      usd = +dr.depositUsd || 0,
      rt = usd ? rate(endD) || 0 : 0,
      dep = d0 || depSom(dr, endD);
    return { dep, usd, rt, debt, Fi, fu, dmg, days, early, endD, ret: dep - debt - fu - dmg - early };
  };

  // 6 та асосий ҳисоб (tests/calc6.js билан бир хил)
  const totals6 = () => {
    const P = list('properties'),
      C = list('contracts'),
      O = ops(),
      M = O.filter((o) => o.date.startsWith(ym));
    const inc = sum(M.filter(isIn)),
      out = sum(M.filter((o) => o.kind === 'out'));
    const busy = P.filter((p) => C.some((c) => c.property === p.id && active(c))).length;
    // қарз: машиналар сўмда; квартиралар алоҳида, долларда
    const debt = list('rentals')
        .filter((r) => r.daily || (r.to || r.end || '9') < today)
        .reduce((s, r) => s + rdebt(r), 0),
      debtUsd = C.map((c) => state(c)).reduce((s, x) => s + cents(x.debt), 0) / 100;
    const V = list('vehicles'),
      oR = list('rentals').filter((r) => r.from <= today && ropen(r)),
      dep = oR.reduce((a, r) => a + depSom(r, today), 0),
      tot = V.length + P.length,
      occ = tot ? Math.round(((oR.length + busy) / tot) * 100) : 0;
    return { daromad: inc, xarajat: out, sof_foyda: inc - out, zalog: dep, qarz: debt, qarz_usd: debtUsd, bandlik: occ };
  };

  return {
    today, list, ops, sum, isIn, rate, depSom, offD, offSet, offA, monAdd, d2From, plist, rdaily,
    rtotal, ropen, rdebt, rchains, state, active, depCalc, totals6, calAdd,
  };
}
export type Calc = ReturnType<typeof makeCalc>;
