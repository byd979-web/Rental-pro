// v5 (17.12): 2-ойдан нарх, ОСАГО→Жавобгарлик, топширилган машинада ишончнома/жавобгарлик кўринмайди.
// PDF ҳисобот: кунига 2 марта (11:00 ва 23:00 Тошкент, охирги 7 кун) ва ҳар ойнинг 1-куни ўтган ой учун ({period:"month"}). Фақат rp_allowed.report=true бўлганларга.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { buildPdf, fetchFonts } from "./pdfs.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const sum = (a: Doc[]) => a.reduce((s, o) => s + (+o.amount || 0), 0);
const COLLS = ["properties", "contracts", "ops", "settings", "vehicles", "rentals", "drivers", "fines", "permits"];
const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
// v5: иловадаги каби 2-ойдан нарх (янги ҳайдовчилар: daily2, бошланган кундан 1 ой ўтгач)
const calAdd = (s: string, n: number) => new Date(Date.parse(s + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
// v266: тўхтатилган кунлар (r.pauses) ҳайдовчига ҳисобланмайди. Иловадаги pauseCost билан бир хил: дам олиш куни билан устма-уст келса айрилмайди.
// deno-lint-ignore no-explicit-any
function pauseLess(r: any, last: string): number {
  const P = Array.isArray(r.pauses) ? r.pauses : [];
  if (!r.daily || !P.length) return 0;
  const add = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const L = Array.isArray(r.offDates) && r.offDates.length ? new Set<string>(r.offDates) : null, oD = (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
  const mA = (d: string) => { const [y, m, dd] = String(d).slice(0, 10).split("-").map(Number); const ld = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(dd, ld))).toISOString().slice(0, 10); };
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
      c += rpPriceAt(r, d);
    }
  }
  return c;
}
const monAdd = (d: string) => { const [y, m, dd] = String(d).slice(0, 10).split("-").map(Number); const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(dd, last))).toISOString().slice(0, 10); };
const d2From = (r: Doc) => +r.daily2 > 0 && r.from ? (/^\d{4}-\d\d-\d\d$/.test(r.daily2From || "") ? r.daily2From : monAdd(r.from)) : "";
// v333: кунлик нарх рўйхати (r.prices: [{from,daily,by,ts}]). Ходим «шу кундан шунча» деб киритади. Рўйхат бўлмаса эски daily2 қоидаси ўқилади.
const rpPrices = (r: Doc): { from: string; daily: number }[] => { const P = (Array.isArray(r.prices) ? r.prices : []).filter((p: Doc) => p && /^\d{4}-\d\d-\d\d$/.test(p.from || "") && +p.daily > 0).map((p: Doc) => ({ from: String(p.from), daily: +p.daily })).sort((a: Doc, b: Doc) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0); if (P.length) return P; const s = d2From(r); return s ? [{ from: s, daily: +r.daily2 }] : []; };
const rpPriceAt = (r: Doc, d: string) => { let v = +r.daily || 0; for (const p of rpPrices(r)) { if (p.from > d) break; v = p.daily; } return v; };
const PKF: Record<string, string> = { proxy: "proxyUntil", liab: "liabilityUntil" };
let fonts: { r: Uint8Array; b: Uint8Array } | null = null;

async function cfg(key: string) {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}
async function sendFile(token: string, chat: string, name: string, bytes: Uint8Array, caption: string) {
  const fd = new FormData();
  fd.append("chat_id", chat); fd.append("caption", caption);
  fd.append("document", new Blob([bytes], { type: "application/pdf" }), name);
  const r = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) console.error("send", chat, JSON.stringify(j).slice(0, 200));
  return !!j.ok;
}
// v300: квартиралар долларда. Тўлов ёзувдаги usd ёки ўша кунги курс билан, центда. Иловадаги aptC ва state билан бир хил.
const cents = (n: unknown) => Math.round((+(n as number) || 0) * 100);
const rateOn = (st: Doc, d: string) => { const m: Record<string, number> = { "2026-12-08": 12101.96 }; for (const [k, v] of Object.entries(st || {})) if (k.startsWith("rate-") && +v?.rate > 0) m[k.slice(5)] = +v.rate; const ks = Object.keys(m).sort(); return m[ks.filter((x) => x <= d).pop() || ks[0]]; };
const aptC = (o: Doc, st: Doc) => { if (+o.usd > 0) return cents(o.usd); const r = +o.usdRate || rateOn(st, o.date || ""); return r > 0 ? Math.round((+o.amount || 0) * 100 / r) : 0; };
const aptPaid = (ops: Doc[], id: string, st: Doc) => ops.filter((o) => o.contract === id && o.type === "Ижара").reduce((n, o) => n + aptC(o, st), 0) / 100;
const usdT = (n: number) => "$ " + n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
function contractState(c: Doc, paidUsd: number, T: string) {
  const paid = cents(paidUsd), R = cents(c.rent);
  let [y, m] = String(c.start).split("-").map(Number);
  const due: string[] = [];
  let next: string | undefined;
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
  return { paid: paid / 100, debt: debt / 100, since, next, days };
}

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  const body = await req.json().catch(() => ({}));
  const monthly = body.period === "month";
  let q = admin.from("rp_allowed").select("tg_id").eq("report", true);
  if (Array.isArray(body.only) && body.only.length) q = q.in("tg_id", body.only.map(String));
  const { data: to } = await q;
  if (!to?.length) return Response.json({ sent: 0, note: "no recipients" });
  const { data: tok } = await admin.rpc("rp_get_bot_token");
  const token = Deno.env.get("RP_BOT_TOKEN") || tok || "";
  const { data: uids } = await admin.rpc("rp_user_ids");
  const T = today();
  let from: string, P: string;
  if (monthly) {
    const [yy, mm] = T.split("-").map(Number);
    from = new Date(Date.UTC(yy, mm - 2, 1)).toISOString().slice(0, 10);
    P = new Date(Date.UTC(yy, mm - 1, 0)).toISOString().slice(0, 10);
  } else { from = new Date(Date.parse(T) - 6 * 864e5).toISOString().slice(0, 10); P = T; }
  const days: string[] = []; for (let t = Date.parse(from); t <= Date.parse(P); t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));
  const mName = `${MONTHS[+from.slice(5, 7) - 1]} ${from.slice(0, 4)}`;
  let sent = 0;
  try { fonts = fonts || await fetchFonts(); } catch (e) { console.error("font", e); return Response.json({ sent: 0, error: "font" }); }
  for (const uid of (uids || []) as string[]) {
    const all: { coll: string; id: string; data: Doc }[] = [];
    for (let f = 0; ; f += 1000) {
      const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", COLLS).order("coll").order("id").range(f, f + 999);
      if (error) throw error; // чала маълумот билан ҳисобот юборилмайди
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    const D: Record<string, Record<string, Doc>> = Object.fromEntries(COLLS.map((c) => [c, {}]));
    for (const r of all) D[r.coll][r.id] = r.data;
    const live = (c: string) => Object.entries(D[c]).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id }));
    const ops = live("ops"), vehicles = live("vehicles"), rentals = live("rentals");
    if (!vehicles.length && !live("properties").length) continue;
    const rates: Record<string, number> = { "2026-12-08": 12101.96 };
    for (const [id, v] of Object.entries(D.settings)) if (id.startsWith("rate-")) rates[id.slice(5)] = +v.rate;
    const ks = Object.keys(rates).filter((x) => rates[x] > 0).sort(); const k = ks.filter((x) => x <= P).pop();
    const rate = k ? rates[k] : 0;
    const isIn = (o: Doc) => o.kind === "in" && o.type !== "Депозит";
    const ropen = (r: Doc) => (r.daily ? !r.end : (r.to || r.end || "9") >= T);
    // Иловадаги rtotal билан бир хил (v137): дам олиш кунлари (offDates) бўлса ўшалар, бўлмаса ҳар 30 кунга offDays (бўш бўлса 2).
    const autoOff = (n: number, days: number) => {
      const k = Math.min(30, Math.max(0, Math.floor(days)));
      return Math.floor(n / 30) * k + Math.max(0, n % 30 - (30 - k));
    };
    const offD = (r: Doc) => (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
    const rtotal = (r: Doc) => { const t = rtotal0(r); return !r.daily || r.from > T ? t : Math.max(0, t - pauseLess(r, r.end ? calAdd(r.end, -1) : T)); };
    const rtotal0 = (r: Doc) => {
      if (!r.daily) return +r.total || 0; if (r.from > T) return 0;
      const n = Math.round((Date.parse(r.end || T) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1);
      const L: Set<string> | null = Array.isArray(r.offDates) && r.offDates.length ? new Set(r.offDates as string[]) : null;
      const last = r.end ? calAdd(r.end, -1) : T;
      const off = L ? [...L].filter((d) => d >= r.from && d <= last).length : autoOff(n, offD(r));
      let t = Math.max(0, n - off) * r.daily, prev = +r.daily || 0;
      for (const p of rpPrices(r)) {
        if (p.from > last) break;
        const s2 = p.from < r.from ? r.from : p.from, n2 = Math.round((Date.parse(r.end || T) - Date.parse(s2)) / 864e5) + (r.end ? 0 : 1);
        const off2 = L ? [...L].filter((d) => d >= s2 && d <= last).length : off - autoOff(n - n2, offD(r));
        t += Math.max(0, n2 - off2) * (p.daily - prev); prev = p.daily;
      }
      return t;
    };
    // v5: ишончнома ва жавобгарлик ҳайдовчиники: фақат ижара очиқ бўлса кўринади (илова ва кундалик бот каби)
    const openR = (vid: string, did?: string) => rentals.some((r) => r.vehicle === vid && (!did || r.driver === did) && r.from <= T && ropen(r));
    const permits = live("permits").filter((p) => PKF[p.kind] && openR(p.vehicle, p.driver));
    const pmUntil = (vid: string, did: string | undefined, kind: string) => did ? permits.filter((p) => p.vehicle === vid && p.driver === did && p.kind === kind && p.until).map((p) => p.until as string).sort().pop() || "" : "";
    const vn = (id: string) => { const v = D.vehicles[id]; return v ? `${v.name || [v.brand, v.model].filter(Boolean).join(" ")} ${v.plate || ""}`.trim() : "—"; };
    const vs = vehicles.map((v) => {
      const o = ops.filter((x) => x.vehicle === v.id), op = o.filter((x) => x.date >= from && x.date <= P).sort((a, b) => b.date.localeCompare(a.date));
      const capx = sum(o.filter((x) => x.kind === "out" && x.capex)), incAll = sum(o.filter(isIn)), outAll = sum(o.filter((x) => x.kind === "out" && !x.capex)), buy = +v.buyPrice || 0, cost = buy + capx;
      const rr = rentals.find((r) => r.vehicle === v.id && r.from <= T && ropen(r));
      return { name: v.name || [v.brand, v.model].filter(Boolean).join(" ") || "", plate: v.plate || "", busy: !!rr, driver: rr?.tenant || "", kmLog: v.kmLog || {}, odo: +v.mileage || 0, oilKm: +v.oilKm || 0, oilDate: v.oilDate, ins: v.insuranceUntil, lia: rr ? pmUntil(v.id, rr.driver, "liab") || v.liabilityUntil || "" : "", proxy: rr ? pmUntil(v.id, rr.driver, "proxy") || v.proxyUntil || "" : "",
        inc: sum(op.filter(isIn)), out: sum(op.filter((x) => x.kind === "out" && !x.capex)), ops: op, buy, capex: capx, cost, incAll, outAll, roi: cost ? (incAll - outAll) / cost : null };
    });
    const debts: Doc[] = [];
    for (const c of live("contracts")) { const s = contractState(c, aptPaid(ops, String(c.id), D.settings), T); if (s.debt > 0) debts.push({ who: c.tenant, phone: c.phone, what: D.properties[c.property]?.name || "", amt: s.debt, u: true, days: s.days }); }
    for (const r of rentals) { const x = Math.max(0, rtotal(r) - sum(ops.filter((o) => o.rental === r.id && o.kind !== "out" && o.type !== "Депозит"))); if (x > 0) debts.push({ who: r.tenant, phone: r.phone, what: vn(r.vehicle), amt: x, days: Math.max(0, Math.round((Date.parse(T) - Date.parse(r.from)) / 864e5)) }); }
    debts.sort((a, b) => +!!a.u - +!!b.u || b.amt - a.amt);
    const alerts: Doc[] = [];
    for (const v of vehicles) for (const [kk, l] of [["insuranceUntil", "Суғурта"], ["liabilityUntil", "Жавобгарлик"], ["inspectionUntil", "Техкўрик"], ["licenseUntil", "Лицензия"], ["proxyUntil", "Ишончнома"], ["oilDate", "Мой алмаштириш"]]) {
      if (!v[kk]) continue;
      if ((kk === "proxyUntil" || kk === "liabilityUntil") && (!openR(v.id) || permits.some((p) => p.vehicle === v.id && PKF[p.kind] === kk))) continue;
      alerts.push({ what: l, who: vn(v.id), d: v[kk] });
    }
    for (const p of permits) if (p.until) alerts.push({ what: p.kind === "proxy" ? "Ишончнома" : "Жавобгарлик", who: `${D.drivers[p.driver]?.name || "—"} · ${vn(p.vehicle)}`, d: p.until });
    for (const d of live("drivers")) if (d.licenseUntil) alerts.push({ what: "Ҳайдовчилик гувоҳномаси", who: d.name, d: d.licenseUntil });
    alerts.sort((a, b) => a.d.localeCompare(b.d));
    let buf: Uint8Array;
    try { buf = await buildPdf({ from, to: P, days, today: T, rate, props: live("properties").length, vehicles: vs, debts, fines: live("fines").filter((x) => !x.paid).map((x) => ({ veh: vn(x.vehicle), date: x.date, who: x.driverName || "", amt: +x.amount || 0, place: x.place || x.note || "" })).sort((p, q) => q.date.localeCompare(p.date)), alerts: alerts.slice(0, 20) }, fonts); } catch (e) { console.error("pdf", e); continue; }
    const f = (n: number) => Math.round(n).toLocaleString("ru");
    const inc = vs.reduce((s, v) => s + v.inc, 0), out = vs.reduce((s, v) => s + v.out, 0);
    const cap = monthly
      ? `📊 Rent Manzul · ОЙЛИК ҲИСОБОТ: ${mName}\nКирим ${f(inc)}, чиқим ${f(out)}, соф ${f(inc - out)} сўм${rate ? ` (~$${f((inc - out) / rate)})` : ""}\n🚗 ${vs.length} та авто, ижарада ${vs.filter((v) => v.busy).length} та\nҚарздорлик: авто ${f(debts.filter((x) => !x.u).reduce((s, x) => s + x.amt, 0))} сўм, квартира ${usdT(debts.filter((x) => x.u).reduce((s, x) => s + cents(x.amt), 0) / 100)}`
      : `📄 Rent Manzul · PDF ҳисобот ${T}\nДавр: ${from} — ${T}\nКирим ${f(inc)}, чиқим ${f(out)} сўм\n🚗 ${vs.length} та авто`;
    const fname = monthly ? `rent-manzul-oylik-${from.slice(0, 7)}.pdf` : `rent-manzul-${T}.pdf`;
    for (const r of to) if (await sendFile(token, String(r.tg_id), fname, buf, cap)) sent++;
  }
  return Response.json({ sent, from, to: P });
});
