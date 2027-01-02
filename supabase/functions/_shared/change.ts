// Typed source; change.js is the generated compatibility artifact.
type Fields = Record<string, unknown>;
type QueryRow = { data?: Fields; value?: string; name?: string; tg_id?: string };
type QueryResult = { data?: QueryRow | null; error?: unknown };
interface Query {
  select(columns: string): Query;
  eq(column: string, value: unknown): Query;
  maybeSingle(): PromiseLike<QueryResult>;
  upsert(value: Fields): PromiseLike<QueryResult>;
}
interface Admin { from(table: string): Query }
type Telegram = (method: string, payload: Fields) => unknown;
interface ChangeRequest { uid: string; coll: string; id: string; title: string; chat: string | number; by?: unknown; cur?: Fields; ask: Fields }
interface SavedChange { uid: string; coll: string; doc: string; title: string; set: Fields; old?: Fields; chat: string | number; done?: string }
interface Callback { id: string; data?: unknown; from?: { id?: string | number; first_name?: string }; message?: { chat?: { id?: string | number }; message_id?: number } }
// Бот бор маълумотни ўзи алмаштирмайди (эга, 27.12: «Сўрасин»).
// Бўш жой аввалгидек ўзи тўлади. Бор қиймат бошқача ўқилса, ҳужжатни юборган одамдан «✅ Ҳа / ❌ Йўқ» билан сўралади.
// «Ҳа»: янги қиймат ёзилади, эскиси ёзувнинг history сида қолади. «Йўқ»: ҳеч нарса ўзгармайди. Савол rp_config «chg:<id>» да, ўчирилмайди.
// rp-hook (машина) ва rp-hook2 (ҳайдовчи, тугма жавоби) иккаласи ишлатади: бирга ўзгартирилади.
export const LBL: Record<string, string> = {
  owner: "Эгаси", color: "Ранги", modelFull: "Модели", ownerAddress: "Эгасининг манзили", techIssued: "Техпаспорт берилган сана", techUntil: "Техпаспорт муддати",
  ownerPinfl: "Эгасининг ЖШШИР", vin: "VIN", name: "Номи", insuranceUntil: "Суғурта", inspectionUntil: "Техкўрик", tintUntil: "Тонировка", liabilityUntil: "Жавобгарлик",
  licenseUntil: "Гувоҳнома муддати", passportUntil: "Паспорт муддати", cat: "Гувоҳнома тоифаси", until: "Муддати", passport: "Паспорт рақами", license: "Гувоҳнома рақами", issued: "Паспорт берилган сана",
};
// Рақами кўрсатилмайдиган майдонлар (шахсий рақам): «янгиси ўқилди» деб ёзилади
const HIDE = new Set(["ownerPinfl", "pinfl", "passport", "license"]);
const same = (a: unknown, b: unknown) => String(a ?? "").replace(/\s+/g, " ").trim().toUpperCase() === String(b ?? "").replace(/\s+/g, " ").trim().toUpperCase();
const empty = (v: unknown) => v === undefined || v === null || String(v).trim() === "";
// want ичидан: бўш жойга тушадиганлари (fill) ва бор қийматни алмаштирадиганлари (ask)
export function split(cur: Fields, want: Fields) {
  const fill: Fields = {}, ask: Fields = {};
  for (const [k, v] of Object.entries(want || {})) {
    if (empty(v)) continue;
    if (empty(cur?.[k])) fill[k] = v;
    else if (!same(cur[k], v)) ask[k] = v;
  }
  return { fill, ask };
}
const dmy = (v: unknown) => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v).split("-").reverse().join(".") : String(v);
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Паспорт ва гувоҳнома рақамининг фақат охирги 3 таси кўринади: қайси бири тўғри эканини солиштиришга етади
const tail3 = (v: unknown) => "…" + esc(String(v ?? "").replace(/\s/g, "").slice(-3));
export const line = (k: string, from: unknown, to: unknown) => `• ${LBL[k] || k}: ${k === "passport" || k === "license" ? `${tail3(from)} → <b>${tail3(to)}</b>` : HIDE.has(k) ? "янгиси ўқилди" : `${empty(from) ? "ёзилмаган" : esc(dmy(from))} → <b>${esc(dmy(to))}</b>`}`;
export const kb = (id: string) => ({ inline_keyboard: [[{ text: "✅ Ҳа", callback_data: "chg:y:" + id }, { text: "❌ Йўқ", callback_data: "chg:n:" + id }]] });
export const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
// Савол юборади. o: { uid, coll, id, title, chat, by, cur, ask }
export async function askChange(admin: Admin, tg: Telegram, o: ChangeRequest) {
  const keys = Object.keys(o.ask || {});
  if (!keys.length) return false;
  const rid = crypto.randomUUID().replace(/-/g, "").slice(0, 10), old = Object.fromEntries(keys.map((k) => [k, o.cur?.[k] ?? ""]));
  const { error } = await admin.from("rp_config").upsert({ key: "chg:" + rid, value: JSON.stringify({ uid: o.uid, coll: o.coll, doc: o.id, title: o.title, set: o.ask, old, chat: o.chat, by: String(o.by || ""), at: Date.now() }) });
  if (error) throw error;
  const text = `✏️ <b>${esc(o.title)}</b>\nҲужжатдан бошқача ўқилди:\n${keys.map((k) => line(k, old[k], o.ask[k])).join("\n")}\n\nАлмаштирайми? Эскиси тарихда сақланиб қолади.`;
  await tg("sendMessage", { chat_id: o.chat, parse_mode: "HTML", text, reply_markup: kb(rid) });
  return true;
}
// «chg:y:<id>» / «chg:n:<id>» тугмаси
export async function answerChange(admin: Admin, tg: Telegram, cq: Callback) {
  const m = /^chg:([yn]):([a-z0-9]{6,16})$/.exec(String(cq.data || ""));
  const done = (text: string, alert = false) => tg("answerCallbackQuery", { callback_query_id: cq.id, text, show_alert: alert });
  if (!m) return done("Тушунмадим");
  const { data: st } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(cq.from?.id)).maybeSingle();
  if (!st) return done("Бу тугма фақат ходимлар учун", true);
  const key = "chg:" + m[2], { data: row } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  let c: SavedChange | null = null; try { c = row ? JSON.parse(row.value as string) as SavedChange : null; } catch { c = null; }
  if (!c) return done("Савол топилмади", true);
  if (c.done) return done(c.done === "y" ? "Аввал алмаштирилган" : "Аввал «Йўқ» деб жавоб берилган");
  const { data: pr } = await admin.from("rp_profiles").select("name").eq("tg_id", String(cq.from?.id)).maybeSingle();
  const who = String(pr?.name || cq.from?.first_name || "ходим");
  let tail = "❌ Ўзгармади, аввалги қиймат қолди.";
  if (m[1] === "y") {
    const { data: d } = await admin.from("rp_docs").select("data").eq("user_id", c.uid).eq("coll", c.coll).eq("id", c.doc).maybeSingle();
    if (!d?.data || d.data.void) return done("Ёзув топилмади", true);
    const cur = { ...d.data }, before: Fields = {}, skip: string[] = [];
    for (const [k, v] of Object.entries(c.set || {})) {
      if (same(cur[k], c.old?.[k])) { before[k] = cur[k] ?? ""; cur[k] = v; } else if (!same(cur[k], v)) skip.push(k); // орада бошқа одам ўзгартирган бўлса, тегмайди
    }
    if (Object.keys(before).length) {
      cur.history = [...(Array.isArray(cur.history) ? cur.history : []), { by: who, before, changed: today(), at: new Date().toISOString(), src: "bot" }];
      const { error } = await admin.from("rp_docs").upsert({ user_id: c.uid, coll: c.coll, id: c.doc, data: cur });
      if (error) return done("Сақланмади, яна босинг", true);
    }
    tail = (Object.keys(before).length ? "✅ Алмаштирилди, эскиси тарихда." : "✅ Ўзгариш керак эмас эди.") + (skip.length ? `\n⚠️ ${skip.map((k) => LBL[k] || k).join(", ")}: орада бошқа қиймат ёзилган, тегилмади.` : "");
  }
  await admin.from("rp_config").upsert({ key, value: JSON.stringify({ ...c, done: m[1], doneBy: who, doneAt: Date.now() }) });
  const keys = Object.keys(c.set || {});
  const text = `✏️ <b>${esc(c.title)}</b>\n${keys.map((k) => line(k, c.old?.[k], c.set[k])).join("\n")}\n\n${tail} (${esc(who)})`;
  if (cq.message?.chat?.id) await tg("editMessageText", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: "HTML", text });
  return done(m[1] === "y" ? "Алмаштирилди" : "Ўзгармади");
}
