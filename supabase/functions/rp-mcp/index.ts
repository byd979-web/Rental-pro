// Rental Pro MCP сервери (v5, 15.12): ҳар одамга алоҳида калит (rp_mcp_keys.tg_id).
// Уланиш: 1) OAuth (Claude, ChatGPT): манзил BASE, кириш саҳифасида одам ўз калитини киритади;
//         2) Authorization: Bearer <калит> ёки ?key=<калит> (Cursor, VS Code, Gemini CLI ва бошқалар).
// /admin: калитларни фақат эга (Дилмурод) яратади ва ўчиради.
// v5 (15.12): ҳар одамга битта ҳавола BASE/u/<калит> (кириш саҳифасиз, Ҳисобчи ва Фермадагидек).
//   Калит базада хеш ва шифрланган ҳолда (key_enc, AES-GCM, сервер калитидан ясалган) туради,
//   эга ҳаволани истаган пайт кўриши учун. Шифрнинг калити кодда ҳам, базада ҳам йўқ.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { ACTOR, actorFetch, wrapServe } from "../_shared/actor.js";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { global: { fetch: actorFetch() }, auth: { persistSession: false, autoRefreshToken: false } });
wrapServe(); // 🕓 ким ўзгартирди
const OWNER_TG = "41567975";
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type, mcp-session-id, mcp-protocol-version, apikey", "access-control-allow-methods": "POST, GET, OPTIONS", "access-control-expose-headers": "www-authenticate, mcp-session-id" };
const BASE = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "") + "/functions/v1/rp-mcp";
const APP_URL = "https://byd979-web.github.io/Rental-pro/";
const OWNER_EMAIL = `tg${OWNER_TG}@users.rentalpro.app`;
const KCOLS = "id,name,tg_id,can_write,can_edit,revoked";
const ACCESS_TTL = 24 * 3600e3, REFRESH_TTL = 90 * 864e5, CODE_TTL = 5 * 60e3;
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const LINK = (key: string) => BASE + "/u/" + key;
let encKey: Promise<CryptoKey> | null = null;
const ek = () => (encKey ||= (async () => {
  const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!svc) throw new Error("no server key");
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rp-mcp-link-v1:" + svc));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
})());
async function enc(plain: string): Promise<string | null> {
  try {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await ek(), new TextEncoder().encode(plain)));
    const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
    return "v1." + b64u(all);
  } catch { return null; }
}
async function dec(box: string | null | undefined): Promise<string | null> {
  try {
    if (!box || !box.startsWith("v1.")) return null;
    const b = Uint8Array.from(atob(box.slice(3).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, await ek(), b.slice(12)));
  } catch { return null; }
}
const rnd = (n = 24) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const s256 = async (v: string) => b64u(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))));
const cleanName = (note: string, tg: string) => String(note || "").replace(/\s*\(.*?\)/g, "").replace(/\s*@\S+/g, "").trim() || tg;
// Қайтиш манзили: https, ёки шу компьютердаги localhost, ёки дастурнинг ўз схемаси (cursor://, vscode://)
const okUri = (u: string) => { try { const x = new URL(u); if (x.protocol === "https:") return true; if (x.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(x.hostname); return /^[a-z][a-z0-9+.-]*:$/.test(x.protocol) && !["javascript:", "data:", "file:", "vbscript:", "blob:"].includes(x.protocol); } catch { return false; } };
const withQ = (u: string, q: Record<string, string | undefined>) => { const x = new URL(u); for (const [k, v] of Object.entries(q)) if (v != null && v !== "") x.searchParams.set(k, v); return x.toString(); };
const isIn = (o: Doc) => o.kind === "in" && o.type !== "Депозит";
const sum = (a: Doc[]) => a.reduce((s, o) => s + (+o.amount || 0), 0);
const grp = (o: Doc) => (o.vehicle || o.rental ? "авто" : o.property || o.contract ? "уй-жой" : "бошқа");
const autoOff = (n: number, days: number) => {
  const k = Math.min(30, Math.max(0, Math.floor(days)));
  return Math.floor(n / 30) * k + Math.max(0, n % 30 - (30 - k));
};
const rentPayment = (o: Doc) => !o.void && o.type !== "Депозит" && o.kind !== "out";
const offD = (r: Doc) => (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
// 2-ойдан нарх (иловадаги rtotal билан бир хил, v185): daily2 бўлса, бошланган кундан 1 ой ўтгач кунлик нарх daily2
const monAdd = (d: string) => { const [y, m, dd] = String(d).slice(0, 10).split("-").map(Number); const ld = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(dd, ld))).toISOString().slice(0, 10); };
const d2From = (r: Doc) => +r.daily2 > 0 && r.from ? (/^\d{4}-\d\d-\d\d$/.test(r.daily2From || "") ? r.daily2From : monAdd(r.from)) : "";
// v333: кунлик нарх рўйхати (r.prices: [{from,daily,by,ts}]). Ходим «шу кундан шунча» деб киритади. Рўйхат бўлмаса эски daily2 қоидаси ўқилади.
const rpPrices = (r: Doc): { from: string; daily: number }[] => { const P = (Array.isArray(r.prices) ? r.prices : []).filter((p: Doc) => p && /^\d{4}-\d\d-\d\d$/.test(p.from || "") && +p.daily > 0).map((p: Doc) => ({ from: String(p.from), daily: +p.daily })).sort((a: Doc, b: Doc) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0); if (P.length) return P; const s = d2From(r); return s ? [{ from: s, daily: +r.daily2 }] : []; };
const rpPriceAt = (r: Doc, d: string) => { let v = +r.daily || 0; for (const p of rpPrices(r)) { if (p.from > d) break; v = p.daily; } return v; };
const rdailyNow = (r: Doc, td: string) => rpPriceAt(r, td);
const d2Less = (r: Doc, td: string, n: number, off: number, L: string[] | null, last: string, oD: number) => { let less = 0, prev = +r.daily || 0; for (const p of rpPrices(r)) { if (p.from > last) break; const s2 = p.from < r.from ? r.from : p.from; const n2 = Math.round((Date.parse(r.end || td) - Date.parse(s2)) / 864e5) + (r.end ? 0 : 1); const off2 = L ? new Set(L.filter((d) => d >= s2 && d <= last)).size : off - autoOff(n - n2, oD); less += Math.max(0, n2 - off2) * (prev - p.daily); prev = p.daily; } return less; };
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
function rtotal(r: Doc, td: string) { const t = rtotal0(r, td); return !r.daily || r.from > td ? t : Math.max(0, t - pauseLess(r, r.end ? new Date(Date.parse(r.end + "T00:00:00Z") - 864e5).toISOString().slice(0, 10) : td)); }
function rtotal0(r: Doc, td: string) {
  if (!r.daily) return +r.total || 0;
  if (r.from > td) return 0;
  const n = Math.round((Date.parse(r.end || td) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1);
  const L: string[] | null = Array.isArray(r.offDates) && r.offDates.length ? r.offDates : null;
  const last = r.end ? new Date(Date.parse(r.end + "T00:00:00Z") - 864e5).toISOString().slice(0, 10) : td;
  const off = L ? new Set(L.filter((d) => d >= r.from && d <= last)).size : autoOff(n, offD(r));
  return Math.max(0, n - off) * r.daily - d2Less(r, td, n, off, L, last, offD(r));
}

// v300: квартиралар долларда. Тўлов ёзувдаги usd ёки ўша кунги курс билан, центда. Иловадаги aptC ва state билан бир хил.
const cents = (n: unknown) => Math.round((+(n as number) || 0) * 100);
const rateOn = (st: Doc, d: string) => { const m: Record<string, number> = { "2026-12-08": 12101.96 }; for (const [k, v] of Object.entries(st || {})) if (k.startsWith("rate-") && +v?.rate > 0) m[k.slice(5)] = +v.rate; const ks = Object.keys(m).sort(); return m[ks.filter((x) => x <= d).pop() || ks[0]]; };
const aptC = (o: Doc, st: Doc) => { if (+o.usd > 0) return cents(o.usd); const r = +o.usdRate || rateOn(st, o.date || ""); return r > 0 ? Math.round((+o.amount || 0) * 100 / r) : 0; };
const aptPaid = (ops: Doc[], id: string, st: Doc) => ops.filter((o) => o.contract === id && o.type === "Ижара").reduce((n, o) => n + aptC(o, st), 0) / 100;
const usdT = (n: number) => "$ " + n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
function contractState(c: Doc, paidUsd: number, t: string) {
  const paid = cents(paidUsd), R = cents(c.rent);
  // deno-lint-ignore prefer-const
  let [y, m] = String(c.start).split("-").map(Number);
  const due: string[] = []; let next: string | undefined;
  for (let i = 0; i < 600; i++, m++) {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = new Date(Date.UTC(y, m - 1, Math.min(+c.day || 1, last))).toISOString().slice(0, 10);
    if (d < c.start) continue;
    if (c.end && d > c.end) break;
    if (d < t) due.push(d);
    const covered = paid >= R * (due.length + (d >= t ? 1 : 0));
    if (d >= t) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < t);
  const debt = Math.max(0, past.length * R - paid);
  return { debt: debt / 100, next };
}

async function ownerUid(): Promise<string> {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const u = data?.users.find((x) => x.email === `tg${OWNER_TG}@users.rentalpro.app`);
  if (!u) throw new Error("owner not found");
  return u.id;
}
async function load(uid: string) {
  const all: { coll: string; id: string; data: Doc }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).order("coll").order("id").range(from, from + 999);
    if (error) throw error;
    all.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  const by = (c: string) => all.filter((r) => r.coll === c && !r.data?.void).map((r) => ({ ...r.data, id: r.id }));
  return { all, settings: Object.fromEntries(all.filter((r) => r.coll === "settings").map((r) => [r.id, r.data])) as Doc, ops: by("ops"), vehicles: by("vehicles"), rentals: by("rentals"), drivers: by("drivers"), contracts: by("contracts"), properties: by("properties"), investors: by("investors"), payouts: by("payouts") };
}

const COLLS = ["vehicles", "rentals", "drivers", "contracts", "properties"];
const PROTECTED = ["void", "voidBy", "voidReason", "voidAt", "history", "id"];
const T = (name: string, description: string, properties: Doc = {}, required: string[] = []) => ({ name, description, inputSchema: { type: "object", properties, required } });
const TOOLS = [
  T("get_summary", "Кирим, харажат ва соф фойда: авто / уй-жой / бошқа бўйича. Саналар ихтиёрий (YYYY-MM-DD), бўлмаса бугунги ой.", { from: { type: "string" }, to: { type: "string" } }),
  T("list_vehicles", "Ҳар автомобил: нархи, таннархга қўшилган харажат, даромад, ишлаш харажатлари, фойда."),
  T("list_debts", "Қарздорлар: уй ижараси шартномалари ва автомобиль ҳайдовчилари."),
  T("list_operations", "Кирим/чиқим ёзувлари (янгилари аввал). Фильтр: from, to, kind (in|out), vehicle (id), limit.", { from: { type: "string" }, to: { type: "string" }, kind: { type: "string", enum: ["in", "out"] }, vehicle: { type: "string" }, limit: { type: "number" } }),
  T("investor_balance", "Инвестор ҳисоби: топилган, берилган ва қўлда қолган пул."),
];
const T_ADD = T("add_operation", "Янги кирим ёки харажат ёзиш (фақат ёзиш ҳуқуқи бор калит). Изоҳ мажбурий.", { kind: { type: "string", enum: ["in", "out"] }, amount: { type: "number" }, type: { type: "string" }, note: { type: "string" }, date: { type: "string" }, vehicle: { type: "string" }, capex: { type: "boolean" } }, ["kind", "amount", "type", "note"]);
const T_EDIT = T("edit_operation", "Мавжуд кирим/харажат ёзувини ўзгартириш (id list_operations дан). Фақат берилган майдонлар ўзгаради, аввалги қиймат тарихга сақланади.", { id: { type: "string" }, amount: { type: "number" }, date: { type: "string" }, type: { type: "string" }, note: { type: "string" }, capex: { type: "boolean" } }, ["id"]);
const T_DEL = T("delete_operation", "Ёзувни ўчириш (бекор қилиш: ҳисобдан чиқади, лекин маблағ базада қолади). id ва сабаб керак.", { id: { type: "string" }, reason: { type: "string" } }, ["id", "reason"]);
const T_LREC = T("list_records", "Автомобиллар, автомобиль ижаралари (rentals), ҳайдовчилар (drivers), уй ижараси шартномалари (contracts) ёки объектлар (properties) рўйхати, барча майдонлари билан.", { coll: { type: "string", enum: COLLS } }, ["coll"]);
const T_EREC = T("edit_record", "Автомобиль, ижара, ҳайдовчи, шартнома ёки объект майдонларини ўзгартириш. fields: {майдон: янги қиймат}. Аввалги қийматлар тарихга сақланади. id — list_records дан.", { coll: { type: "string", enum: COLLS }, id: { type: "string" }, fields: { type: "object" } }, ["coll", "id", "fields"]);
const T_DREC = T("delete_record", "Автомобиль, ижара, ҳайдовчи, шартнома ёки объектни ўчириш (ҳисобдан чиқади, маълумот базада қолади; боғланган тўловлар ўчмайди). id ва сабаб керак.", { coll: { type: "string", enum: COLLS }, id: { type: "string" }, reason: { type: "string" } }, ["coll", "id", "reason"]);

// deno-lint-ignore no-explicit-any
async function call(name: string, a: Doc, who: Doc): Promise<any> {
  const uid = await ownerUid();
  const t = today();
  if (name === "add_operation") {
    if (!who.can_write) throw new Error("Бу калитга ёзиш ҳуқуқи берилмаган (фақат кўриш).");
    const amount = Math.round(+a.amount);
    if (!(amount > 0) || (a.kind !== "in" && a.kind !== "out") || !String(a.note || "").trim() || !String(a.type || "").trim()) throw new Error("kind, amount>0, type ва note керак.");
    const date = /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") ? a.date : t;
    const U = await load(uid);
    if (a.vehicle && !U.vehicles.some((v) => v.id === a.vehicle)) throw new Error("Бундай автомобил йўқ (list_vehicles дан id олинг).");
    const note = `${String(a.note).slice(0, 180)} (MCP: ${who.name})`;
    const dup = U.ops.find((o) => o.kind === a.kind && o.amount === amount && o.date === date && o.type === a.type && (o.vehicle || "") === (a.vehicle || "") && String(o.note || "").startsWith(String(a.note).slice(0, 180)));
    if (dup) throw new Error("Бундай ёзув аввал бор, қўшилмади.");
    const id = "mcp" + Date.now().toString(36) + crypto.randomUUID().slice(0, 4);
    const data: Doc = { kind: a.kind, amount, type: String(a.type).slice(0, 60), date, method: "Нақд", note, usdRate: 0, ts: Date.now() };
    if (a.vehicle) data.vehicle = a.vehicle;
    if (a.capex && a.kind === "out" && a.vehicle) data.capex = true;
    const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id, data });
    if (error) throw error;
    return { ok: true, id, ...data };
  }
  if (name === "edit_operation" || name === "delete_operation") {
    if (!who.can_edit) throw new Error("Бу калитга ўзгартириш/ўчириш ҳуқуқи берилмаган.");
    const { data: row } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "ops").eq("id", String(a.id || "")).maybeSingle();
    if (!row || row.data?.void) throw new Error("Бундай ёзув топилмади.");
    const o = row.data as Doc;
    const hist = [...(o.history || []), { amount: o.amount, date: o.date, note: o.note, type: o.type, capex: o.capex || false, changed: t, by: who.name }];
    if (name === "delete_operation") {
      if (!String(a.reason || "").trim()) throw new Error("Сабабини ёзинг (reason).");
      const data = { ...o, void: true, voidBy: who.name, voidReason: String(a.reason).slice(0, 200), voidAt: t, history: hist };
      const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id: a.id, data });
      if (error) throw error;
      return { ok: true, ўчирилди: a.id, summa: o.amount, izoh: o.note };
    }
    const data: Doc = { ...o, history: hist };
    if (a.amount != null) { const am = Math.round(+a.amount); if (!(am > 0)) throw new Error("amount > 0 бўлсин."); data.amount = am; delete data.usd; }
    if (a.date) { if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) throw new Error("date: YYYY-MM-DD"); data.date = a.date; }
    if (a.type) data.type = String(a.type).slice(0, 60);
    if (a.note != null) { if (!String(a.note).trim()) throw new Error("Изоҳ бўш бўлмасин."); data.note = `${String(a.note).slice(0, 180)} (MCP: ${who.name})`; }
    if (a.capex != null) { if (a.capex && o.kind === "out" && o.vehicle) data.capex = true; else delete data.capex; }
    const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id: a.id, data });
    if (error) throw error;
    return { ok: true, id: a.id, yangi: { summa: data.amount, sana: data.date, toifa: data.type, izoh: data.note, tannarxga: !!data.capex } };
  }
  if (name === "list_records" || name === "edit_record" || name === "delete_record") {
    if (!who.can_edit) throw new Error("Бу калитга ўзгартириш/ўчириш ҳуқуқи берилмаган.");
    if (!COLLS.includes(a.coll)) throw new Error("coll: " + COLLS.join(", "));
    if (name === "list_records") {
      const { data } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", a.coll).limit(500);
      return (data || []).filter((r) => !r.data?.void).map((r) => ({ id: r.id, ...Object.fromEntries(Object.entries(r.data).filter(([k]) => k !== "history")) }));
    }
    const { data: row } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", a.coll).eq("id", String(a.id || "")).maybeSingle();
    if (!row || row.data?.void) throw new Error("Бундай ёзув топилмади.");
    const o = row.data as Doc;
    if (name === "delete_record") {
      if (!String(a.reason || "").trim()) throw new Error("Сабабини ёзинг (reason).");
      const hist = [...(o.history || []), { before: Object.fromEntries(Object.entries(o).filter(([k]) => k !== "history")), deleted: t, by: who.name }];
      const data = { ...o, void: true, voidBy: who.name, voidReason: String(a.reason).slice(0, 200), voidAt: t, history: hist };
      const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: a.coll, id: a.id, data });
      if (error) throw error;
      return { ok: true, ўчирилди: a.id, coll: a.coll };
    }
    const f = a.fields;
    if (!f || typeof f !== "object" || Array.isArray(f) || !Object.keys(f).length) throw new Error("fields: ўзгартириладиган майдонлар керак.");
    const before: Doc = {}, data: Doc = { ...o };
    for (const [k, v] of Object.entries(f)) {
      if (PROTECTED.includes(k)) throw new Error("Бу майдонни ўзгартириб бўлмайди: " + k);
      if (!(v === null || ["string", "number", "boolean"].includes(typeof v))) throw new Error("Майдон қиймати оддий бўлсин: " + k);
      if (typeof v === "string" && v.length > 300) throw new Error("Қиймат жуда узун: " + k);
      before[k] = o[k] ?? null;
      if (v === null) delete data[k]; else data[k] = v;
    }
    data.history = [...(o.history || []), { before, changed: t, by: who.name }];
    const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: a.coll, id: a.id, data });
    if (error) throw error;
    return { ok: true, id: a.id, coll: a.coll, ozgargan: Object.keys(f) };
  }
  const U = await load(uid);
  const vname = (id: string) => { const v = U.vehicles.find((x) => x.id === id); return v ? `${v.name} ${v.plate || ""}`.trim() : ""; };
  if (name === "get_summary") {
    const ym = t.slice(0, 7);
    const from = a.from || ym + "-01", to = a.to || t;
    const O = U.ops.filter((o) => o.date >= from && o.date <= to);
    const g: Doc = {};
    for (const o of O) { const k = grp(o); g[k] ||= { kirim: 0, xarajat: 0 }; if (isIn(o)) g[k].kirim += +o.amount; else if (o.kind === "out") g[k].xarajat += +o.amount; }
    const kirim = sum(O.filter(isIn)), xarajat = sum(O.filter((o) => o.kind === "out"));
    return { davr: `${from} … ${to}`, kirim, xarajat, sof: kirim - xarajat, guruhlar: g, valyuta: "сўм" };
  }
  if (name === "list_vehicles") {
    return U.vehicles.map((v) => {
      const o = U.ops.filter((x) => x.vehicle === v.id);
      const capex = sum(o.filter((x) => x.kind === "out" && x.capex)), run = sum(o.filter((x) => x.kind === "out" && !x.capex)), inc = sum(o.filter(isIn));
      const buy = +v.buyPrice || 0;
      return { id: v.id, nom: v.name, raqam: v.plate, holat: v.status, kunlik_narx: v.price, sotib_olingan_narx: buy, buyUsd: v.buyUsd, tannarxga_qoshilgan_xarajat: capex, jami_tannarx: buy + capex, daromad: inc, ishlash_xarajati: run, foyda: inc - run, sana: v.buyDate };
    });
  }
  if (name === "list_debts") {
    const out: Doc[] = [];
    for (const c of U.contracts) {
      const paid = aptPaid(U.ops, String(c.id), U.settings);
      const s = contractState(c, paid, t);
      if (s.debt > 0) out.push({ tur: "уй", ijarachi: c.tenant, telefon: c.phone, qarz: s.debt, valyuta: "USD" });
    }
    for (const r of U.rentals) {
      if (r.from > t || (!r.daily && (r.to || r.end || "9") >= t)) continue; // тугаган ижарадан қолган қарз ҳам кўринади
      const paid = sum(U.ops.filter((o) => o.rental === r.id && rentPayment(o)));
      const debt = rtotal(r, t) - paid;
      if (debt > 0) { const d = U.drivers.find((x) => x.id === r.driver); out.push({ tur: "авто", haydovchi: d?.name || r.tenant, telefon: d?.phone || r.phone, avtomobil: vname(r.vehicle), qarz: debt }); }
    }
    return { jami: out.filter((x) => !x.valyuta).reduce((s, x) => s + x.qarz, 0), jami_uy_usd: out.filter((x) => x.valyuta).reduce((s, x) => s + cents(x.qarz), 0) / 100, royxat: out };
  }
  if (name === "list_operations") {
    const lim = Math.min(Math.max(+a.limit || 50, 1), 200);
    return U.ops.filter((o) => (!a.from || o.date >= a.from) && (!a.to || o.date <= a.to) && (!a.kind || o.kind === a.kind) && (!a.vehicle || o.vehicle === a.vehicle))
      .sort((x, y) => (y.date + (y.ts || 0)).toString().localeCompare((x.date + (x.ts || 0)).toString())).slice(0, lim)
      .map((o) => ({ id: o.id, sana: o.date, tur: o.kind === "in" ? "кирим" : "чиқим", toifa: o.type, summa: o.amount, avtomobil: o.vehicle ? vname(o.vehicle) : undefined, izoh: o.note, tannarxga: o.capex || undefined }));
  }
  if (name === "investor_balance") {
    return U.investors.map((inv) => {
      const O = U.ops.filter((o) => (o.date || "") >= (inv.since || "") && !(o.kind === "out" && o.payer === "investor")); // инвестор ўзи тўлагани айрилмайди (иловадаги invCalc каби)
      const inc = sum(O.filter(isIn)), exp = inv.basis === "gross" ? 0 : sum(O.filter((o) => o.kind === "out"));
      const earned = Math.max(0, Math.round((inc - exp) * (+inv.share || 100) / 100));
      const P = U.payouts.filter((p) => p.investor === inv.id);
      const paid = sum(P);
      return { ism: inv.name, ulush: inv.share, asos: inv.basis, kirim: inc, xarajat: exp, topilgan: earned, berilgan: paid, qolda_qolgan: earned - paid, songgi_tolovlar: P.sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 10).map((p) => ({ sana: p.date, summa: p.amount, izoh: p.note })) };
    });
  }
  throw new Error("Номаълум асбоб: " + name);
}

const rpc = (id: unknown, result: unknown) => ({ jsonrpc: "2.0", id, result });
const rerr = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
const J = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "content-type": "application/json" } });

// Калит (rpk_…, эски калитлар ҳам) ёки OAuth access token (rpa_…) бўйича одамни топиш
async function whoFrom(tok: string): Promise<Doc | null> {
  if (!tok) return null;
  const h = await sha(tok);
  if (tok.startsWith("rpa_")) {
    const { data: t } = await admin.from("rp_mcp_tokens").select("key_id,kind,expires_at").eq("token_hash", h).maybeSingle();
    if (!t || t.kind !== "access" || Date.parse(t.expires_at) < Date.now()) return null;
    const { data: k } = await admin.from("rp_mcp_keys").select(KCOLS).eq("id", t.key_id).maybeSingle();
    return k && !k.revoked ? k : null;
  }
  const { data: k } = await admin.from("rp_mcp_keys").select(KCOLS).eq("key_hash", h).maybeSingle();
  return k && !k.revoked ? k : null;
}
async function client(id: string) {
  if (!id) return null;
  const { data } = await admin.from("rp_mcp_clients").select("client_id,name,redirect_uris").eq("client_id", id).maybeSingle();
  return data;
}
async function issue(keyId: number, clientId: string) {
  const access = "rpa_" + rnd(32), refresh = "rpr_" + rnd(32), now = Date.now();
  const { error } = await admin.from("rp_mcp_tokens").insert([
    { token_hash: await sha(access), kind: "access", key_id: keyId, client_id: clientId, expires_at: new Date(now + ACCESS_TTL).toISOString() },
    { token_hash: await sha(refresh), kind: "refresh", key_id: keyId, client_id: clientId, expires_at: new Date(now + REFRESH_TTL).toISOString() },
  ]);
  if (error) throw error;
  admin.from("rp_mcp_tokens").delete().lt("expires_at", new Date().toISOString()).then(() => {});
  return { access_token: access, token_type: "Bearer", expires_in: ACCESS_TTL / 1000, refresh_token: refresh, scope: "rentalpro" };
}
const prm = () => ({ resource: BASE, authorization_servers: [BASE], bearer_methods_supported: ["header"], scopes_supported: ["rentalpro"], resource_name: "Rental Pro" });
const asm = () => ({
  issuer: BASE, authorization_endpoint: BASE + "/authorize", token_endpoint: BASE + "/token", registration_endpoint: BASE + "/register", jwks_uri: BASE + "/jwks",
  response_types_supported: ["code"], response_modes_supported: ["query"], grant_types_supported: ["authorization_code", "refresh_token"],
  code_challenge_methods_supported: ["S256"], token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
  scopes_supported: ["rentalpro"], subject_types_supported: ["public"], id_token_signing_alg_values_supported: ["RS256"],
});
const unauth = (text: string) => new Response(JSON.stringify({ error: "invalid_token", error_description: text }), { status: 401, headers: { ...CORS, "content-type": "application/json", "www-authenticate": `Bearer resource_metadata="${BASE}/.well-known/oauth-protected-resource", scope="rentalpro"` } });
const oerr = (error: string, desc = "", status = 400) => new Response(JSON.stringify({ error, error_description: desc }), { status, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });

// Эга экрани: калитлар рўйхати, янги калит, ўчириш
async function adminApi(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(jwt);
  if (!u?.user || u.user.email !== OWNER_EMAIL) return J({ error: "owner_only" }, 403);
  // deno-lint-ignore no-explicit-any
  let b: any = {};
  try { b = await req.json(); } catch { /* */ }
  const { data: ppl } = await admin.from("rp_allowed").select("tg_id,note,role");
  const people = (ppl || []).map((p) => ({ tg_id: String(p.tg_id), name: cleanName(p.note, String(p.tg_id)), owner: p.role === "owner" }))
    .sort((x, y) => Number(y.owner) - Number(x.owner) || x.name.localeCompare(y.name));
  if (b.create) {
    const p = people.find((x) => x.tg_id === String(b.create));
    if (!p) return J({ error: "Бу одам рухсатлар рўйхатида йўқ." }, 400);
    const { data: old } = await admin.from("rp_mcp_keys").select("id").eq("tg_id", p.tg_id).eq("revoked", false);
    for (const o of old || []) await admin.from("rp_mcp_keys").update({ revoked: true, revoked_at: new Date().toISOString() }).eq("id", o.id);
    const key = "rpk_" + rnd(24);
    const { error } = await admin.from("rp_mcp_keys").insert({ name: p.name, tg_id: p.tg_id, key_hash: await sha(key), key_enc: await enc(key), can_write: true, can_edit: true });
    if (error) return J({ error: "Сақлаб бўлмади: " + error.message }, 500);
    return J({ ok: true, name: p.name, link: LINK(key), key, url: BASE, url_key: BASE + "?key=" + key, replaced: (old || []).length });
  }
  if (b.revoke) {
    const { data: k } = await admin.from("rp_mcp_keys").select("id,name,revoked").eq("id", Number(b.revoke)).maybeSingle();
    if (!k) return J({ error: "Калит топилмади." }, 404);
    await admin.from("rp_mcp_keys").update({ revoked: true, revoked_at: new Date().toISOString() }).eq("id", k.id);
    await admin.from("rp_mcp_tokens").delete().eq("key_id", k.id);
    return J({ ok: true, name: k.name });
  }
  const { data: keys } = await admin.from("rp_mcp_keys").select("id,name,tg_id,created_at,last_used,key_enc").eq("revoked", false);
  const K = keys || [];
  const links = new Map<number, string | null>();
  for (const k of K) { const v = await dec(k.key_enc); links.set(k.id, v ? LINK(v) : null); }
  return J({
    url: BASE,
    people: people.map((p) => { const k = K.filter((x) => String(x.tg_id || "") === p.tg_id).sort((a, c) => String(c.created_at).localeCompare(String(a.created_at)))[0]; return { ...p, key: k ? { id: k.id, created_at: k.created_at, last_used: k.last_used, link: links.get(k.id) || null } : null }; }),
    old: K.filter((x) => !x.tg_id).map((x) => ({ id: x.id, name: x.name, last_used: x.last_used })),
  });
}

async function mcp(req: Request, url: URL, pathKey = "") {
  const auth = req.headers.get("authorization") || "";
  const tok = pathKey || (/^Bearer\s+/i.test(auth) ? auth.replace(/^Bearer\s+/i, "").trim() : "") || url.searchParams.get("key") || "";
  if (!tok) return unauth("Калит ёки кириш керак");
  const who = await whoFrom(tok);
  if (!who) return unauth("Калит нотўғри ёки ўчирилган");
  if (req.method === "GET") return J({ name: "rental-pro-mcp", user: who.name }, 405);
  if (req.method !== "POST") return J({ error: "method" }, 405);
  // deno-lint-ignore no-explicit-any
  let msg: any;
  try { msg = await req.json(); } catch { return J(rerr(null, -32700, "parse error"), 400); }
  if (Array.isArray(msg)) return J(rerr(null, -32600, "batch қўллланмайди"), 400);
  if (msg.id === undefined) return new Response(null, { status: 202, headers: CORS });
  admin.from("rp_mcp_keys").update({ last_used: new Date().toISOString() }).eq("id", who.id).then(() => {});
  try {
    switch (msg.method) {
      case "initialize": return J(rpc(msg.id, { protocolVersion: msg.params?.protocolVersion || "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "rental-pro", version: "1.4.0" }, instructions: `Rental Pro: ижара (авто ва уй) ҳисоби. Фойдаланувчи: ${who.name}${who.can_edit ? " (кўриш, ёзиш, ўзгартириш, ўчириш)" : who.can_write ? " (кўриш ва ёзиш)" : " (фақат кўриш)"}. Сўмларда.` }));
      case "ping": return J(rpc(msg.id, {}));
      case "tools/list": return J(rpc(msg.id, { tools: [...TOOLS, ...(who.can_write ? [T_ADD] : []), ...(who.can_edit ? [T_EDIT, T_DEL, T_LREC, T_EREC, T_DREC] : [])] }));
      case "tools/call": {
        try {
          const r = await ACTOR.run({ tg: /^\d{3,15}$/.test(String(who.tg_id || "")) ? String(who.tg_id) : "", by: String(who.name || ""), src: "mcp" }, () => call(msg.params?.name, msg.params?.arguments || {}, who));
          return J(rpc(msg.id, { content: [{ type: "text", text: JSON.stringify(r, null, 1) }] }));
        } catch (e) { return J(rpc(msg.id, { content: [{ type: "text", text: "Хато: " + (e instanceof Error ? e.message : String(e)) }], isError: true })); }
      }
      default: return J(rerr(msg.id, -32601, "method not found"));
    }
  } catch (e) { return J(rerr(msg.id, -32603, String(e))); }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url);
  const at = url.pathname.indexOf("/rp-mcp");
  const sub = (at >= 0 ? url.pathname.slice(at + 7) : url.pathname).replace(/\/+$/, "");
  try {
    if (sub.startsWith("/.well-known/oauth-protected-resource")) return J(prm());
    if (sub.startsWith("/.well-known/oauth-authorization-server") || sub.startsWith("/.well-known/openid-configuration")) return J(asm());
    if (sub === "/jwks") return J({ keys: [] });
    if (sub === "/register" && req.method === "POST") {
      // deno-lint-ignore no-explicit-any
      let b: any = {};
      try { b = await req.json(); } catch { /* */ }
      const uris = (Array.isArray(b.redirect_uris) ? b.redirect_uris : []).map(String).filter(okUri).slice(0, 10);
      if (!uris.length) return oerr("invalid_redirect_uri", "redirect_uris керак");
      const client_id = "rpc_" + rnd(12), name = String(b.client_name || "AI").slice(0, 80);
      const { error } = await admin.from("rp_mcp_clients").insert({ client_id, name, redirect_uris: uris });
      if (error) return oerr("server_error", error.message, 500);
      const method = ["client_secret_post", "client_secret_basic"].includes(b.token_endpoint_auth_method) ? b.token_endpoint_auth_method : "none";
      return J({ client_id, ...(method !== "none" ? { client_secret: rnd(24), client_secret_expires_at: 0 } : {}), client_id_issued_at: Math.floor(Date.now() / 1000), client_name: name, redirect_uris: uris, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: method }, 201);
    }
    if (sub === "/authorize" && req.method === "GET") {
      const q = url.searchParams, c = await client(q.get("client_id") || ""), ru = q.get("redirect_uri") || "";
      if (!c || !c.redirect_uris.includes(ru)) return new Response("Rental Pro: client_id ёки redirect_uri нотўғри.", { status: 400, headers: { ...CORS, "content-type": "text/plain; charset=utf-8" } });
      if (q.get("response_type") !== "code") return Response.redirect(withQ(ru, { error: "unsupported_response_type", state: q.get("state") || undefined }), 302);
      if (!q.get("code_challenge") || (q.get("code_challenge_method") || "S256") !== "S256") return Response.redirect(withQ(ru, { error: "invalid_request", error_description: "PKCE S256 керак", state: q.get("state") || undefined }), 302);
      return Response.redirect(withQ(APP_URL + "mcp-auth.html", { client_id: c.client_id, redirect_uri: ru, state: q.get("state") || undefined, code_challenge: q.get("code_challenge") || undefined, app: c.name }), 302);
    }
    if (sub === "/authorize/approve" && req.method === "POST") {
      // deno-lint-ignore no-explicit-any
      let b: any = {};
      try { b = await req.json(); } catch { /* */ }
      const c = await client(String(b.client_id || "")), ru = String(b.redirect_uri || "");
      if (!c || !c.redirect_uris.includes(ru)) return J({ error: "Сўров нотўғри (client)." }, 400);
      const state = b.state ? String(b.state) : undefined;
      if (b.deny) return J({ redirect: withQ(ru, { error: "access_denied", state }) });
      const key = String(b.key || "").trim();
      const who = key.startsWith("rpa_") || key.startsWith("rpr_") ? null : await whoFrom(key);
      if (!who) return J({ error: "Калит нотўғри ёки ўчирилган." }, 401);
      if (!b.code_challenge) return J({ error: "Сўров нотўғри (PKCE)." }, 400);
      const code = rnd(24);
      const { error } = await admin.from("rp_mcp_codes").insert({ code_hash: await sha(code), key_id: who.id, client_id: c.client_id, redirect_uri: ru, challenge: String(b.code_challenge), expires_at: new Date(Date.now() + CODE_TTL).toISOString() });
      if (error) return J({ error: "Сақлаб бўлмади." }, 500);
      return J({ redirect: withQ(ru, { code, state }), name: who.name });
    }
    if (sub === "/token" && req.method === "POST") {
      const ct = req.headers.get("content-type") || "";
      // deno-lint-ignore no-explicit-any
      let f: any = {};
      if (ct.includes("json")) { try { f = await req.json(); } catch { /* */ } } else f = Object.fromEntries(new URLSearchParams(await req.text()));
      const basic = (req.headers.get("authorization") || "").match(/^Basic\s+(.+)$/i);
      if (basic && !f.client_id) { try { f.client_id = decodeURIComponent(atob(basic[1]).split(":")[0]); } catch { /* */ } }
      if (f.grant_type === "authorization_code") {
        const h = await sha(String(f.code || ""));
        const { data: cd } = await admin.from("rp_mcp_codes").select("*").eq("code_hash", h).maybeSingle();
        if (!cd) return oerr("invalid_grant", "code нотўғри");
        await admin.from("rp_mcp_codes").delete().eq("code_hash", h);
        if (Date.parse(cd.expires_at) < Date.now()) return oerr("invalid_grant", "code эскирган");
        if (f.client_id && f.client_id !== cd.client_id) return oerr("invalid_grant", "client мос эмас");
        if (f.redirect_uri && f.redirect_uri !== cd.redirect_uri) return oerr("invalid_grant", "redirect_uri мос эмас");
        if (!f.code_verifier || (await s256(String(f.code_verifier))) !== cd.challenge) return oerr("invalid_grant", "PKCE мос эмас");
        const { data: k } = await admin.from("rp_mcp_keys").select("id,revoked").eq("id", cd.key_id).maybeSingle();
        if (!k || k.revoked) return oerr("invalid_grant", "калит ўчирилган");
        return J(await issue(k.id, cd.client_id));
      }
      if (f.grant_type === "refresh_token") {
        const h = await sha(String(f.refresh_token || ""));
        const { data: t } = await admin.from("rp_mcp_tokens").select("key_id,client_id,kind,expires_at").eq("token_hash", h).maybeSingle();
        if (!t || t.kind !== "refresh" || Date.parse(t.expires_at) < Date.now()) return oerr("invalid_grant", "refresh_token нотўғри");
        if (f.client_id && f.client_id !== t.client_id) return oerr("invalid_grant", "client мос эмас");
        const { data: k } = await admin.from("rp_mcp_keys").select("id,revoked").eq("id", t.key_id).maybeSingle();
        if (!k || k.revoked) return oerr("invalid_grant", "калит ўчирилган");
        await admin.from("rp_mcp_tokens").delete().eq("token_hash", h);
        return J(await issue(k.id, t.client_id));
      }
      return oerr("unsupported_grant_type");
    }
    if (sub === "/admin" && req.method === "POST") return await adminApi(req);
    if (sub === "" || sub === "/mcp") return await mcp(req, url);
    // Битта ҳавола: BASE/u/<калит> (ёки .../u/<калит>/mcp). Калит ҳаволанинг ўзида, кириш саҳифаси керак эмас.
    const um = sub.match(/^\/u\/(rpk_[A-Za-z0-9_-]{8,64})(\/mcp)?$/);
    if (um) return await mcp(req, url, um[1]);
    if (sub.startsWith("/u/")) return J({ error: "Ҳавола нотўғри ёки ўчирилган" }, 401);
    return J({ error: "not found" }, 404);
  } catch (e) { return J({ error: String(e) }, 500); }
});
