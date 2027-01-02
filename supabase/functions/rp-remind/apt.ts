// Strict source for existing apartment, rental and reminder calculations.
type Num=number|string;
type Op={id?:string;amount:Num;usd?:Num;usdRate?:Num;date?:string;contract?:string;rental?:string;kind?:string;type?:string;void?:boolean};
type Contract={id?:string;start:string;end?:string;rent:Num;day:Num;tenant?:string;property:string;phone?:string;void?:boolean};
type Pause={from?:string;to?:string};
type Price={from:string;daily:Num};
export type ReminderRental={id:string;vehicle:string;driver:string;tenant?:string;from:string;to:string;end?:string;daily:Num;daily2?:Num;daily2From?:string;total?:Num;offDays?:Num|null;offDates?:string[];bonusDates?:string[];pauses?:Pause[];prices?:Price[];void?:boolean;closed?:boolean};
type Fine={id?:string;amount:Num;date?:string;sysAt?:string;vehicle:string;driverName?:string;needsCheck?:boolean;void?:boolean;paid?:boolean};
type Vehicle={id?:string;name?:string;plate?:string;oilKm:Num;mileage:Num;void?:boolean;[k:string]:unknown};
type Person={id?:string;name?:string;licenseUntil?:string;passportUntil?:string;void?:boolean};
type Permit={id?:string;kind:string;vehicle:string;driver:string;until?:string;void?:boolean};
type Task={id?:string;title?:string;type?:string;date?:string;void?:boolean};
type Settings=Record<string,{rate?:Num;digest?:boolean}|undefined>&{bot?:{digest?:boolean;rate?:Num}};
type Collections={ops:Op;contracts:Contract;rentals:ReminderRental;vehicles:Vehicle;drivers:Person;properties:{name?:string;void?:boolean};permits:Permit;fines:Fine;tasks:Task};
type Data={ [K in keyof Collections]?: Record<string,Collections[K]> }&{settings?:Settings};
type Chain={k:string;R:ReminderRental[];from:string;e:string;open:boolean;last?:ReminderRental};
type DueDoc={name:string;what:string;date:string};
// rp-remind ҳисоби (Deno ва Node тестлари учун оддий JS). Иловадаги state(c) билан бир хил.
const addDays = (d:string, n:number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export const sum = (a:Op[]) => a.reduce((s, o) => s + (+o.amount || 0), 0);
const f = (n:number) => Math.round(n).toLocaleString("ru-RU");
const fd = (d:string) => d.slice(8, 10) + "." + d.slice(5, 7) + "." + d.slice(0, 4);
const esc = (s:unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// v300: квартиралар долларда. Тўлов ёзувдаги usd ёки ўша кунги курс билан, центда. Иловадаги aptC ва state билан бир хил.
const cents = (n:Num) => Math.round((+(n) || 0) * 100);
export const rateOn = (st:Settings|undefined, d:string) => { const m:Record<string,number> = { "2026-12-08": 12101.96 }; for (const [k, v] of Object.entries(st || {})) if (k.startsWith("rate-") && +v?.rate! > 0) m[k.slice(5)] = +v!.rate!; const ks = Object.keys(m).sort(); return m[ks.filter((x) => x <= d).pop() || ks[0]]; };
export const aptC = (o:Op, st:Settings|undefined) => { if (+o.usd! > 0) return cents(o.usd!); const r = +o.usdRate! || rateOn(st, o.date || ""); return r > 0 ? Math.round((+o.amount || 0) * 100 / r) : 0; };
export const aptPaid = (ops:Op[], id:string, st:Settings|undefined) => ops.filter((o) => o.contract === id && o.type === "Ижара").reduce((n, o) => n + aptC(o, st), 0) / 100;
const usdT = (n:number) => "$ " + n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
export function contractState(c:Contract, paidUsd:Num, T:string) {
  const paid = cents(paidUsd), R = cents(c.rent);
  let [y, m] = String(c.start).split("-").map(Number);
  const due = [];
  let next;
  for (let i = 0; i < 600; i++, m++) {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = new Date(Date.UTC(y, m - 1, Math.min(+c.day || 1, last))).toISOString().slice(0, 10);
    if (d < c.start) continue;
    if (c.end && d > c.end) break;
    if (d < T) due.push(d);
    const covered = paid >= R * (due.length + (d >= T ? 1 : 0));
    if (d >= T) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < T);
  const debt = Math.max(0, past.length * R - paid);
  const since = debt ? past[Math.floor(paid / R)] : null;
  const days = since ? Math.round((Date.parse(T) - Date.parse(since)) / 864e5) : 0;
  const left = next ? Math.min(R, R * (due.length + 1) - paid) / 100 : 0;
  return { paid: paid / 100, debt: debt / 100, since, next, days, left };
}

// Квартиралар бўйича эслатма матни (бўш бўлса ""). v323: тўловга 3 кун қолганда бошланади, иловадаги APT_SOON билан бир хил.
const APT_SOON = 3;
export function aptText(D:Data, T:string) {
  const live = <K extends keyof Collections>(t:K) => Object.entries((D[t] || {}) as Record<string,Collections[K]>).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id }));
  const ops = live("ops"), lim = addDays(T, APT_SOON);
  const rows = live("contracts").filter((c) => c.start <= T && (!c.end || c.end >= T) && +c.rent > 0)
    .map((c) => ({ c, s: contractState(c, aptPaid(ops, c.id, D.settings), T) }))
    .filter((x) => x.s.debt > 0 || (x.s.next && x.s.next <= lim))
    .sort((a, b) => b.s.debt - a.s.debt || String(a.s.next).localeCompare(String(b.s.next)));
  if (!rows.length) return "";
  const pn = (id:string) => D.properties?.[id]?.name || "—";
  const L = rows.map(({ c, s }) => {
    const head = `🏠 <b>${esc(c.tenant || "—")}</b> · ${esc(pn(c.property))}`;
    if (s.debt > 0) return `${head}\n🔴 Кечикди ${s.days} кун · қарз <b>${usdT(s.debt)}</b>`;
    const n = Math.round((Date.parse(s.next!) - Date.parse(T)) / 864e5);
    return `${head}\n📅 ${n === 0 ? "Бугун тўлов куни" : n === 1 ? "Эртага тўлов куни" : fd(s.next!) + " тўлов куни · " + n + " кун қолди"} · <b>${usdT(s.left)}</b>`;
  });
  return `🔔 <b>Квартира тўловлари · ${fd(T)}</b>\n\n${L.join("\n\n")}`;
}


// 2-босқич: ҳайдовчилар қарзи. Иловадаги rtotal, rdebt, rchains, rdaily билан бир хил.
const monAdd = (d:string) => { const [y, m, dd] = String(d).slice(0, 10).split("-").map(Number); const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(dd, last))).toISOString().slice(0, 10); };
const offSet = (r:ReminderRental) => Array.isArray(r.offDates) && r.offDates.length ? new Set(r.offDates) : null;
const autoOff = (n:number, days:number) => {
  const k = Math.min(30, Math.max(0, Math.floor(days)));
  return Math.floor(n / 30) * k + Math.max(0, n % 30 - (30 - k));
};
const offD = (r:ReminderRental) => (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
const d2From = (r:ReminderRental) => +r.daily2! > 0 && r.from ? (/^\d{4}-\d\d-\d\d$/.test(r.daily2From || "") ? r.daily2From! : monAdd(r.from)) : "";
// v333: кунлик нарх рўйхати (r.prices: [{from,daily,by,ts}]). Ходим «шу кундан шунча» деб киритади. Рўйхат бўлмаса эски daily2 қоидаси ўқилади.
const rpPrices = (r:ReminderRental) => { const P = (Array.isArray(r.prices) ? r.prices : []).filter((p) => p && /^\d{4}-\d\d-\d\d$/.test(p.from || "") && +p.daily > 0).map((p) => ({ from: String(p.from), daily: +p.daily })).sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0); if (P.length) return P; const s = d2From(r); return s ? [{ from: s, daily: +r.daily2! }] : []; };
const rpPriceAt = (r:ReminderRental, d:string) => { let v = +r.daily || 0; for (const p of rpPrices(r)) { if (p.from > d) break; v = p.daily; } return v; };
const norm = (s:unknown) => String(s || "").replace(/\s/g, "").toUpperCase();
// v266: тўхтатилган кунлар (r.pauses) ҳайдовчига ҳисобланмайди. Иловадаги pauseCost билан бир хил: дам олиш куни билан устма-уст келса айрилмайди.
function pauseLess(r:ReminderRental, last:string) {
  const P = Array.isArray(r.pauses) ? r.pauses : [];
  if (!r.daily || !P.length) return 0;
  const add = (d:string, n:number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const L = Array.isArray(r.offDates) && r.offDates.length ? new Set(r.offDates) : null, oD = (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
  const mA = (d:string) => { const [y, m, dd] = String(d).slice(0, 10).split("-").map(Number); const ld = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(dd, ld))).toISOString().slice(0, 10); };
  const seen = new Set();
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
      c += rpPriceAt(r, d);
    }
  }
  return c;
}
export function rtotal(r:ReminderRental, T:string) { const t = rtotal0(r, T); return !r.daily || r.from > T ? t : Math.max(0, t - pauseLess(r, r.end ? addDays(r.end, -1) : T)); }
function rtotal0(r:ReminderRental, T:string) {
  if (!r.daily) return +r.total! || 0; if (r.from > T) return 0;
  const n = Math.round((Date.parse(r.end || T) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1);
  const L = offSet(r), last = r.end ? addDays(r.end, -1) : T, off = L ? [...L].filter((d) => d >= r.from && d <= last).length : autoOff(n, offD(r));
  let t = Math.max(0, n - off) * (r.daily as number), prev = +r.daily || 0;
  for (const p of rpPrices(r)) { if (p.from > last) break; const s2 = p.from < r.from ? r.from : p.from, n2 = Math.round((Date.parse(r.end || T) - Date.parse(s2)) / 864e5) + (r.end ? 0 : 1), off2 = L ? [...L].filter((d) => d >= s2 && d <= last).length : off - autoOff(n - n2, offD(r)); t += Math.max(0, n2 - off2) * (p.daily - prev); prev = p.daily; }
  return t;
}
export const rdaily = (r:ReminderRental, d:string) => rpPriceAt(r, d);
export const ropen = (r:ReminderRental, T:string) => r.daily ? !r.end : r.to >= T;
export function rchains(R:ReminderRental[], T:string) {
  const A = [...R].filter((r) => !r.void && r.from).sort((a, b) => a.from.localeCompare(b.from) || String(a.end || a.to || "").localeCompare(String(b.end || b.to || ""))), C:Chain[] = [];
  for (const r of A) { const k = (r.driver || norm(r.tenant || "")) + "|" + r.vehicle, o = ropen(r, T), re = r.end || r.to || ""; const c = C.find((c) => c.k === k && !c.open && c.e && r.from <= addDays(c.e, 1)); if (c) { c.R.push(r); if (o) { c.open = true; c.e = ""; } else if (re > c.e) c.e = re; } else C.push({ k, R: [r], from: r.from, e: o ? "" : re, open: o }); }
  for (const c of C) c.last = c.R[c.R.length - 1];
  return C;
}
// 2 кунлик ва ундан кўп қарзи бор ҳайдовчилар (иловадаги катта ойна билан бир хил рўйхат).
export function drvList(D:Data, T:string) {
  const live = <K extends keyof Collections>(t:K) => Object.entries((D[t] || {}) as Record<string,Collections[K]>).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id }));
  const ops = live("ops");
  const rdebt = (r:ReminderRental) => Math.max(0, rtotal(r, T) - sum(ops.filter((o) => o.rental === r.id && o.kind !== "out" && o.type !== "Депозит")));
  return rchains(live("rentals"), T).filter((c) => c.open).map((c) => { const r = c.last!, dd = rdaily(r, T), debt = c.R.reduce((a, x) => a + rdebt(x), 0); return { r, dd, debt }; })
    .filter((x) => x.dd > 0 && x.debt >= 2 * x.dd).sort((a, b) => b.debt - a.debt)
    .map(({ r, dd, debt }) => { const v = D.vehicles?.[r.vehicle]; return { name: String(D.drivers?.[r.driver]?.name || r.tenant || "—"), car: v ? `${v.name || ""} ${v.plate || ""}`.trim() : "—", debt, days: Math.floor(debt / dd) }; });
}
export function drvText(D:Data, T:string) {
  const L = drvList(D, T); if (!L.length) return "";
  return `🚗 <b>Ҳайдовчилар: 2 кун ва ундан кўп тўламаган (${L.length})</b>\n\n` + L.map((x) => `👤 <b>${esc(x.name)}</b> · ${esc(x.car)}\n🔴 ${x.days} кунлик қарз · <b>${f(x.debt)}</b> сўм`).join("\n\n");
}

// v265: тўланмаган жарималар: ҳозир қанча тўланади (жарима санасидан 1–15 кун 50%, 16–30 кун 70%, кейин 100%) ва чегирмага неча кун қолди. Иловадаги fineNow билан бир хил.
// v332 (эга 29.12): PDF'даги «тизимга келиб тушган вақти» (sysAt) + 15 сутка 50%, + 30 сутка 70%; sysAt йўқ бўлса қарор санаси + 15/30 кун.
export function fineNow(x:Fine, T:string) {
  const D = 864e5, base = Math.round(+x.amount || 0), d0 = Date.parse((x.date || T) + "T00:00:00+05:00"), s = x.sysAt ? Date.parse(x.sysAt) : NaN;
  const an = !isNaN(s) ? s : isNaN(d0) ? NaN : d0 + D - 1000, tk = (ms:number) => new Date(ms + 5 * 36e5).toISOString().slice(0, 10);
  const now = !isNaN(s) && T === tk(Date.now()) ? Date.now() : Date.parse(T + "T00:00:00+05:00");
  if (isNaN(an)) return { base, pct: 50, pay: Math.round(base / 2), last: "", left: 0, endAt: 0 };
  const e50 = an + 15 * D, e70 = an + 30 * D, pct = now < e50 ? 50 : now < e70 ? 70 : 100, endAt = pct === 50 ? e50 : pct === 70 ? e70 : 0, last = endAt ? tk(endAt) : "";
  return { base, pct, pay: Math.round(base * pct / 100), last, left: last ? Math.round((Date.parse(last) - Date.parse(T)) / D) + 1 : 0, endAt }; // бугунни ҳам қўшиб, иловадагидек
}
export function fineText(D:Data, T:string) {
  const L = Object.entries(D.fines || {}).filter(([, v]) => !v.void && !v.paid && D.vehicles?.[v.vehicle]).map(([id, x]) => ({ x, q: fineNow(x, T) })).sort((a, b) => (a.q.pct === 100 ? 1e9 : a.q.left) - (b.q.pct === 100 ? 1e9 : b.q.left));
  if (!L.length) return "";
  return `🚓 <b>Тўланмаган жарималар (${L.length})</b>\n\n` + L.map(({ x, q }) => { const v = D.vehicles![x.vehicle]; const car = `${v.name || ""} ${v.plate || ""}`.trim();
    return `👤 <b>${esc(x.needsCheck ? "ҳайдовчи аниқланмаган" : x.driverName || "—")}</b> · ${esc(car)}\n💸 Ҳозир <b>${f(q.pay)}</b> сўм (${q.pct}%)${q.pct < 100 ? " · " + (q.left <= 1 ? "бугун охирги кун" : fd(q.last) + " гача, " + q.left + " кун қолди") : " · чегирма тугаган"}`; }).join("\n\n");
}

// v319: эрталабки ягона хабар учун: мой ва ҳужжат муддатлари, шартнома тугаши, эслатмалар (олдин 09:00 ва 09:05 даги алоҳида хабарларда эди).
const CAR_DOCS = [["insuranceUntil", "Суғурта"], ["liabilityUntil", "Жавобгарлик"], ["proxyUntil", "Ишончнома"], ["inspectionUntil", "Техкўрик"], ["licenseUntil", "Лицензия"]];
const PERMIT:Record<string,string> = { proxy: "proxyUntil", liab: "liabilityUntil" };
export function docList(D:Data, T:string) {
  const live = <K extends keyof Collections>(t:K) => Object.entries((D[t] || {}) as Record<string,Collections[K]>).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id }));
  const lim = addDays(T, 15), out:DueDoc[] = [], add = (name:string, what:string, date:string|undefined, last = lim) => { if (/^\d{4}-\d\d-\d\d/.test(date || "") && date! <= last) out.push({ name, what, date: date!.slice(0, 10) }); };
  const car = (id:string) => { const v = D.vehicles?.[id]; return v ? `${v.name || ""} ${v.plate || ""}`.trim() : ""; };
  const open = live("rentals").filter((r) => r.from <= T && ropen(r, T)), busy = (vid:string, did?:string) => open.some((r) => r.vehicle === vid && (!did || r.driver === did));
  const permits = live("permits").filter((p) => PERMIT[p.kind] && busy(p.vehicle, p.driver));
  // Ишончнома ва жавобгарлик ҳайдовчиники: машина бўш бўлса ёки алоҳида рухсатномаси бўлса, машинадаги санаси айтилмайди
  for (const v of live("vehicles")) for (const [k, l] of CAR_DOCS) {
    if ((k === "proxyUntil" || k === "liabilityUntil") && (!busy(v.id) || permits.some((p) => p.vehicle === v.id && PERMIT[p.kind] === k))) continue;
    add(car(v.id), l, v[k] as string|undefined);
  }
  for (const p of permits) add([D.drivers?.[p.driver]?.name, car(p.vehicle)].filter(Boolean).join(" · ") || "—", p.kind === "proxy" ? "Ишончнома" : "Жавобгарлик", p.until);
  for (const d of live("drivers")) if (open.some((r) => r.driver === d.id)) { add(d.name || "—", "Гувоҳнома", d.licenseUntil); add(d.name || "—", "Паспорт", d.passportUntil); }
  for (const c of live("contracts")) if (c.end! >= T) add(c.tenant || "—", "Шартнома тугайди", c.end, addDays(T, 7));
  for (const t of live("tasks")) add(t.title || "—", t.type || "Эслатма", t.date, addDays(T, 2));
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
export function docText(D:Data, T:string) {
  const L = docList(D, T); if (!L.length) return "";
  const left = (d:string) => { const n = Math.round((Date.parse(d) - Date.parse(T)) / 864e5); return n < 0 ? `🔴 <b>${-n} кун ўтди</b>` : n === 0 ? "🔴 <b>бугун</b>" : `${n <= 7 ? "🟠" : "🟡"} ${n} кун қолди`; };
  return `📋 <b>Муддатлар (${L.length})</b>\n\n` + L.slice(0, 25).map((x) => `${left(x.date)} · ${esc(x.name)} · ${esc(x.what)} · ${fd(x.date)}`).join("\n") + (L.length > 25 ? `\nЯна ${L.length - 25} та, иловадаги «Ҳужжат муддатлари»да` : "");
}
export function oilText(D:Data) {
  const L = Object.values(D.vehicles || {}).filter((v) => !v.void && +v.oilKm && +v.mileage && (v.oilKm as number) - (v.mileage as number) <= 500).sort((a, b) => ((a.oilKm as number) - (a.mileage as number)) - ((b.oilKm as number) - (b.mileage as number)));
  if (!L.length) return "";
  return `🛢 <b>Мой алмаштириш (${L.length})</b>\n\n` + L.map((v) => { const k = (v.oilKm as number) - (v.mileage as number); return `${k <= 0 ? "🔴" : "🟡"} ${esc(`${v.name || ""} ${v.plate || ""}`.trim())} · ${k <= 0 ? `<b>${f(-k)} км</b> ўтиб кетди` : `${f(k)} км қолди`}`; }).join("\n");
}
const SEP = "\n\n━━━━━━━━━━\n\n";
// Ҳамма бўлим битта хабарда. Telegram чегарасидан (4096) ошсагина бўлимлар орасидан бўлинади, матн ўртасидан кесилмайди.
export function morning(D:Data, T:string, extra = "") {
  if (D.settings?.bot?.digest === false) return []; // Созламаларда «эрталаб ҳисобот» ўчирилган
  const P = [aptText(D, T), drvText(D, T), fineText(D, T), oilText(D), docText(D, T), extra].filter(Boolean);
  if (!P.length) return [];
  const out = [`☀️ <b>Эрталабки хабар · ${fd(T)}</b>`];
  for (const b of P.flatMap((x) => x.length <= 3800 ? [x] : split(x))) { const k = out.length - 1; if ((out[k] + SEP + b).length <= 4000) out[k] += SEP + b; else out.push(b); }
  return out;
}
const split = (x:string) => { const R = [""]; for (const l of x.split("\n")) { if ((R[R.length - 1] + "\n" + l).length > 3800) R.push(l); else R[R.length - 1] += (R[R.length - 1] ? "\n" : "") + l; } return R; };
// Квартира қарздорлари учун тугмалар (олдин 09:00 даги хабарда эди): Telegram'да ёзиш ва эслатма юбориш.
export function aptButtons(D:Data, T:string) {
  const live = <K extends keyof Collections>(t:K) => Object.entries((D[t] || {}) as Record<string,Collections[K]>).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id })), ops = live("ops");
  return live("contracts").filter((c) => c.start <= T && +c.rent > 0 && contractState(c, aptPaid(ops, c.id, D.settings), T).debt > 0).slice(0, 6).map((c) => {
    const p = String(c.phone || "").replace(/\D/g, ""), row = [];
    if (p.length >= 9) row.push({ text: `✉ ${String(c.tenant || "").slice(0, 18)}`, url: "https://t.me/+" + (p.length === 9 ? "998" + p : p) });
    row.push({ text: `🔔 Эслатма${p.length >= 9 ? "" : ": " + String(c.tenant || "").slice(0, 18)}`, callback_data: "remind:" + String(c.id).slice(0, 50) });
    return row;
  });
}
