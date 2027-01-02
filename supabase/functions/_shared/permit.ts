// Typed source; permit.js generated for existing callers.
type PKKind = "proxy" | "liab";
type BaseRow = { void?: boolean; [key: string]: unknown };
type Rental = BaseRow & { driver: string; vehicle: string; from: string; daily?: number | boolean; end?: string; to?: string };
type Driver = BaseRow & { name?: string };
type Permit = BaseRow & { kind: PKKind; driver: string; vehicle: string; until?: string; doc?: string; history?: unknown[] };
type Vehicle = BaseRow & { name?: string; plate?: string };
type Data = { rentals: Record<string, Rental>; drivers: Record<string, Driver>; permits: Record<string, Permit>; vehicles: Record<string, Vehicle> };
type Plan = { act: "skip" | "nodate" | "free" | "unclear"; pk?: PKKind; vehicle?: string; names?: string[]; moved?: never } | { act: "expired" | "same" | "fill" | "new" | "later" | "older"; pk: PKKind; vehicle: string; driver: string; row: (Permit & { id: string }) | null; old: string; moved: boolean };
type Doc = BaseRow & { link?: string; kind?: string; until?: string; asset?: string };
type DataRow = { coll: keyof Data; id: string; data: Rental | Driver | Permit | Vehicle };
type SingleRow = { id: string; data: Doc };
type Result<T> = { data?: T | null; error?: unknown };
interface Query extends PromiseLike<Result<DataRow[]>> { select(columns: string): Query; eq(column: string, value: unknown): Query; in(column: string, values: string[]): Query; limit(n: number): Query; maybeSingle(): PromiseLike<Result<SingleRow>>; upsert(data: Record<string, unknown>): PromiseLike<Result<unknown>> }
interface Admin { from(table: string): Query }
type Telegram = (method: string, payload: Record<string, unknown>) => unknown;
type Request = { uid: string; vehicle: string; car: string; kind: string; till: string; text?: string; chat?: string | number; by?: string; doc?: string };
// Ишончнома ва жавобгарлик (эга, 27.12: «Bot ochish kerak PDF faylni. Keyin o'zi avtomatik ravishda datasini kiritish kerak»).
// Бот ўқиган тугаш санаси машина карточкасига ёзилади: rp_docs coll='permits' (ҳайдовчи + машина, kind proxy|liab, until).
// Эга (27.12, «Сўрамасдан ёзсин», «подтверждение qilishim shart bo'lishi kerak emas»): ҳеч қачон сўралмайди.
// - ёзуви йўқ ёки янги сана кейинги: ўзи ёзади, эскиси prevUntil ва history да қолади;
// - муддати ўтган ёки карточкадагидан эски ҳужжат: ёзилмайди, юборганга «сиз эски ишончнома ташладингиз»;
// - ичида бошқа ижарадаги ҳайдовчининг исми бўлса (эга: «o'sha haydovchini topib, o'sha haydovchiga qo'yish kerak»):
//   файл ва санаси ўша ҳайдовчига ва унинг машинасига ўтади, юборганга айтилади. Бир нечта исм бўлса, тахмин қилинмайди.
// rp-hook (ботга шахсий) ва rp-group (гуруҳ) иккаласи ишлатади. Тест: node tests/permit.mjs
import { lat } from "./doctype.js";

export const PK: Record<string, PKKind> = { "Ишончнома": "proxy", "Жавобгарлик": "liab" };
const isD = (s: unknown): s is string => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const dmy = (s: unknown) => isD(s) ? String(s).split("-").reverse().join(".") : String(s || "");
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const live = <V extends BaseRow>(M: Record<string, V>) => Object.entries(M || {}).filter(([, v]) => v && !v.void).map(([id, v]) => ({ ...v, id }));
// rp-remind/apt.js ropen билан бир хил: кунлик ижара тугатилмаган, бошқаси муддати ўтмаган
const ropen = (r: Rental, T: string) => r.daily ? !r.end : String(r.to || "") >= T;
const on = (r: Rental, T: string) => r.from && r.from <= T && ropen(r, T) && r.driver;
// Ҳайдовчининг исми матнда борми: фамилия (5 ҳарфдан узун) ва исми, иккаласи ҳам
const toks = (name: unknown) => lat(name).replace(/\b(o g li|qizi|ogli)\b/g, " ").split(" ").filter((w) => w.length >= 4);
export function named(text: unknown, name: unknown) {
  const s = " " + lat(text) + " ", t = toks(name);
  if (!t.length || t[0].length < 5) return false;
  return s.includes(" " + t[0]) && (t.length < 2 || s.includes(" " + t[1]));
}
// Нима қилиш кераклигини ҳисоблайди, ҳеч нарса ёзмайди. D: { rentals, drivers, permits } (id → data)
// Қайтаради: { act, pk, vehicle, driver, row, old, moved, names }
export function permitPlan(D: Pick<Data, "rentals" | "drivers" | "permits">, vehicle: string, kind: string, till: string, text: string, T = today()): Plan {
  const pk = PK[kind];
  if (!pk) return { act: "skip" };
  if (!isD(till)) return { act: "nodate", pk, vehicle };
  const R = live(D.rentals).filter((r) => on(r, T) && D.drivers?.[r.driver] && !D.drivers[r.driver].void).sort((a, b) => String(b.from).localeCompare(String(a.from)));
  const mine = R.filter((r) => r.vehicle === vehicle), nm = (d: string) => !!text && named(text, D.drivers[d].name);
  // Ҳужжатда номи ёзилган ҳайдовчи: аввал шу машинадагилар, бўлмаса бошқа машинадаги ижарачилар
  let cur = mine.find((r) => nm(r.driver)), moved = false;
  if (!cur) {
    const others = [...new Set(R.filter((r) => r.vehicle !== vehicle && nm(r.driver)).map((r) => r.driver))];
    if (others.length > 1) return { act: "unclear", pk, vehicle, names: others };
    if (others.length === 1) { cur = R.find((r) => r.driver === others[0]); moved = true; }
    else cur = mine[0];
  }
  if (!cur) return { act: "free", pk, vehicle };
  const v = cur.vehicle, d = cur.driver;
  const rows = live(D.permits).filter((p) => p.kind === pk && p.vehicle === v && p.driver === d).sort((a, b) => String(b.until || "").localeCompare(String(a.until || "")));
  const row = rows[0] || null, old = row && isD(row.until) ? row.until : "";
  const base = { pk, vehicle: v, driver: d, row, old, moved };
  if (till < T) return { ...base, act: "expired" };
  if (old === till) return { ...base, act: "same" };
  if (!old) return { ...base, act: row ? "fill" : "new" };
  return { ...base, act: till > old ? "later" : "older" };
}
const KL: Record<string, string> = { "Ишончнома": "ишончнома", "Жавобгарлик": "жавобгарлик" };
// Ёзади ва юборган одамга хабар беради. o: { uid, vehicle, car, kind, till, text, chat, by, doc }. Қайтаради: plan.act
export async function applyPermit(admin: Admin, tg: Telegram, o: Request) {
  if (!PK[o.kind]) return "skip";
  const D: Data = { rentals: {}, drivers: {}, permits: {}, vehicles: {} };
  const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", o.uid).in("coll", ["rentals", "drivers", "permits", "vehicles"]).limit(5000);
  if (error) throw error;
  for (const r of data || []) D[r.coll][r.id] = r.data as Rental & Driver & Permit & Vehicle;
  const T = today(), p = permitPlan(D, o.vehicle, o.kind, o.till, o.text || "", T), dn = (id: string) => esc(D.drivers[id]?.name || "—");
  const carOf = (id: string) => id === o.vehicle ? o.car : `${D.vehicles[id]?.name || ""} ${D.vehicles[id]?.plate || ""}`.trim();
  const head = `<b>${esc(carOf(p.vehicle || o.vehicle))}</b> · ${esc(o.kind)}`, kl = KL[o.kind];
  const say = (text: string) => o.chat ? tg("sendMessage", { chat_id: o.chat, parse_mode: "HTML", text }) : null;
  const by = String(o.by || "бот");
  // Бошқа ҳайдовчиники бўлса: файл ўша ҳайдовчининг машинасига ўтади (аввалги жойи linkOld да)
  let pre = "";
  if (p.moved) {
    if (o.doc) {
      const { data: dr } = await admin.from("rp_docs").select("id,data").eq("user_id", o.uid).eq("coll", "documents").eq("id", o.doc).maybeSingle();
      if (dr?.data && dr.data.link === "v:" + o.vehicle) { const { error: e1 } = await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "documents", id: o.doc, data: { ...dr.data, link: "v:" + p.vehicle, linkOld: dr.data.link, movedBy: "Бот (" + by + ")" } }); if (e1) throw e1; }
    }
    pre = `↪️ Бу ${kl} <b>${esc(o.car)}</b> ники эмас, <b>${dn(p.driver!)}</b> (<b>${esc(carOf(p.vehicle!))}</b>) ники экан. Файли ўшанга қўйилди.\n`;
  }
  if (p.act === "nodate") await say(`⚠️ <b>${esc(o.car)}</b> · ${esc(o.kind)}: файл сақланди, лекин тугаш санасини ўқий олмадим. Санани иловада қўлда киритинг.`);
  else if (p.act === "free") await say(`ℹ️ <b>${esc(o.car)}</b> · ${esc(o.kind)}: машина ҳозир ижарада эмас. Сана (${dmy(o.till)}) файл ёнида сақланди, карточкага ёзилмади.`);
  else if (p.act === "unclear") await say(`⚠️ <b>${esc(o.car)}</b> · ${esc(o.kind)}: ичида бир нечта ҳайдовчининг исми бор (${p.names!.map(dn).join(", ")}). Кимники эканини аниқлай олмадим, карточкага ёзилмади.`);
  else if (p.act === "expired") await say(`${pre}⚠️ ${head}: сиз эски ${kl} ташладингиз. Муддати ${dmy(o.till)} да тугаган. Карточкага ёзилмади.`);
  else if (p.act === "older") await say(`${pre}⚠️ ${head}: сиз эски ${kl} ташладингиз. Бу ҳужжат ${dmy(o.till)} гача, карточкада янгиси турибди: ${dmy(p.old)} гача. Карточка ўзгармади.`);
  else if (p.act === "same") {
    // Муддат ўзгармайди. Аниқ мос келган PDF учун аввал бўш бўлган файл боғланишини тўлдирамиз.
    if (o.doc && p.row && !p.row.doc && named(o.text, D.drivers[p.driver!]?.name)) {
      const { data: dr, error: de } = await admin.from("rp_docs").select("id,data").eq("user_id",o.uid).eq("coll","documents").eq("id",o.doc).maybeSingle();
      const f = dr?.data;
      if (!de && f && !f.void && f.kind === o.kind && f.link === "v:" + p.vehicle && f.until === o.till && /^[\w-]+$/.test(f.asset || "")) {
        const { id, ...next } = p.row;
        const { error } = await admin.from("rp_docs").upsert({user_id:o.uid,coll:"permits",id,data:{...next,doc:o.doc}});
        if (error) { await say(`${pre}⚠️ ${head}: файлни карточкага боғлаб бўлмади.`); throw error; }
      }
    }
    await say(`${pre}✅ ${head}: карточкада ҳам шу сана турибди, ${dmy(o.till)} гача (${dn(p.driver!)}).`);
  }
  else if (p.act === "new" || p.act === "fill" || p.act === "later") {
    const at = new Date().toISOString(), src = { by: "Бот (" + by + ")", set: T, src: "bot", ...(o.doc ? { doc: o.doc } : {}) };
    const id = p.row ? p.row.id : `pm_${p.pk}_${p.vehicle}_${Date.now().toString(36)}`;
    const cur = p.row ? (({ id: _i, ...x }) => x)(p.row) : { kind: p.pk, driver: p.driver, vehicle: p.vehicle, created: Date.now() };
    const next = { ...cur, ...src, until: o.till, ...(p.old ? { prevUntil: p.old, history: [...(Array.isArray((cur as Permit).history) ? (cur as Permit).history! : []), { by: src.by, before: { until: p.old }, changed: T, at, src: "bot" }] } : {}) };
    const { error: e2 } = await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "permits", id, data: next });
    if (e2) { await say(`${pre}⚠️ ${head}: санани карточкага ёза олмадим, иловада қўлда киритинг.`); throw e2; }
    await say(`${pre}✅ ${head}: ${p.old ? `${dmy(p.old)} → ` : ""}<b>${dmy(o.till)}</b> гача карточкага ёзилди (${dn(p.driver!)}).${p.old ? " Эски сана тарихда." : ""}`);
  }
  return p.act;
}
