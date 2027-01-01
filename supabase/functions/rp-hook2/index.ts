// Telegram webhook (1-қатлам): админ ёки ходим юборган ҳайдовчи ҳужжатлари (паспорт / ID карта / ҳайдовчилик гувоҳномасининг олди ва орқаси) расмини таниб, ҳайдовчи карточкасини ўзи яратади ёки тўлдиради.
// Бу ҳужжатлар ҳеч қачон чек/тўлов сифатида ёзилмайди. Ҳужжат ҳайдовчиники бўлмаса — аслидек rp-hook га узатилади. Ҳар қандай хатода ҳам узатилади.
// Шунингдек: ижарачи «баланс», топшириш акти ва ижара шартномаси («Розиман»), ҳисоблагич расми, ходимлар саволига жавоб ва «ҳисобот» (qa.js), харажат чеки расмдан, эрталабки огоҳлантириш.
// v17 (15.12): ҳайдовчига пастда доим турадиган тугмалар: «💰 Баланс», «🚗 Машинани қабул қилдим», «↩️ Машинани қайтараман» (4 томондан расм ходимларга боради, иловага ўзи ёзилмайди).
//   Баланс хабари чек тасдиқлангач ўчади (rp_config «tidy:<чат>»). Ижара шартномасида «Розиман» тугмаси йўқ.
// v14: паспорт / ID келганда «🚗 Ҳайдовчи ёки 🏠 Квартира ижарачиси?» деб сўрайди; квартира бўлса шартномага ёзади.
// {job:"setup"} (x-cron-secret) вебхукни шу функцияга қаратади ({target:"hook"} — олдингисига қайтаради).
import { errText } from "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { ACTOR, actorFetch, wrapServe } from "../_shared/actor.js";
import { AsyncLocalStorage } from "node:async_hooks";
import { parseDriverDoc, CAP_HINT, pinflOk } from "./parse.js";
import { docType } from "../_shared/doctype.js";
import { saveBotDocument, privateDocSource, noticeStoredDocument } from "../_shared/docname.js";
import { pdfText } from "../_shared/pdf.js";
import { split as chgSplit, askChange, answerChange } from "../_shared/change.js";
import { type InBox, InRetry, makeInbox } from "./inbox.ts";
import { answer as qaAnswer, alerts as qaAlerts } from "./qa.js";

const BASE = Deno.env.get("SUPABASE_URL")!;
const HOOK_FN = `${BASE}/functions/v1/rp-hook`, SELF_FN = `${BASE}/functions/v1/rp-hook2`, GROUP_FN = `${BASE}/functions/v1/rp-group`, BOT_FN = `${BASE}/functions/v1/rp-bot`, REGION = "ap-south-1";
const admin = createClient(BASE, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { global: { fetch: actorFetch() }, auth: { persistSession: false, autoRefreshToken: false } });
wrapServe(); // 🕓 ким ўзгартирди
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
async function cfg(key: string) { const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle(); return data?.value || ""; }
let tok = "";
async function token() { if (tok) return tok; tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || ""; return tok; }
async function tgRaw(method: string, body: Doc) {
  const r = await fetch(`https://api.telegram.org/bot${await token()}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({}));
}
type QCtx = { from: string; group: string; thread: number; msgs: { method: string; body: Doc }[]; saved: boolean; byName: string; noticeSource?: {actor:string;mid:number}|null; ping?: string; box?: InBox };
const SENDER = new AsyncLocalStorage<QCtx>();
const qNew = (): QCtx => ({ from: "", group: "", thread: 0, msgs: [], saved: false, byName: "" });
// «Ким ўзгартирди» сатри: ходим ташлаган ҳужжат машина ёки ҳайдовчи карточкасига ёзилса, исми ва вақти қўшилади.
function qStamp(a: unknown[]) {
  const c = SENDER.getStore();
  if (!c?.byName) return;
  const rows = (Array.isArray(a[0]) ? a[0] : [a[0]]) as Doc[];
  for (const r of rows) if (r && (r.coll === "vehicles" || r.coll === "drivers") && r.data && typeof r.data === "object") r.data = { ...r.data, lastBy: c.byName, lastAt: Date.now() };
}
async function qWho(u: Doc | undefined) {
  const c = SENDER.getStore();
  if (!c || !u?.id || u.is_bot) return;
  try {
    const id = String(u.id);
    const { data: al } = await admin.from("rp_allowed").select("note").eq("tg_id", id).maybeSingle();
    if (!al) return;
    const { data: p } = await admin.from("rp_profiles").select("name").eq("tg_id", id).maybeSingle();
    c.byName = String(p?.name || al.note || u.first_name || "").trim().slice(0, 40);
  } catch { /* */ }
}
// v182 (16.12): гуруҳда бот жимжит. Гуруҳга ёзмоқчи бўлган хабарлар йиғилади; ҳужжат сақланмаса ёки бирор жойи
// ноаниқ бўлса, ўша хабарлар ҳужжатни ташлаган одамга шахсий чатда юборилади. Гуруҳга ҳеч нарса ёзилмайди.
{ const f0 = admin.from.bind(admin); (admin as Doc).from = (t: string) => { const b: Doc = f0(t); if (t === "rp_docs") for (const k of ["upsert", "insert", "update"]) { const o = b[k].bind(b); b[k] = (...a: unknown[]) => { const c = SENDER.getStore(); if (c) c.saved = true; if (k !== "update") qStamp(a); return o(...a); }; } return b; }; }
async function tg(method: string, body: Doc) {
  const c = SENDER.getStore();
  if (c?.group && body && String(body.chat_id) === c.group) { c.msgs.push({ method, body }); return { ok: true, result: { message_id: 0 } }; }
  return await tgRaw(method, body);
}
// «Алмаштирайми?» саволи тугма билан боради: гуруҳдан келган ҳужжат бўлса, ташлаган одамга шахсий чатда (гуруҳда бот жим)
async function tgAsk(method: string, body: Doc) {
  const c = SENDER.getStore();
  if (c?.group && c.from && body && String(body.chat_id) === c.group) return await tgRaw(method, { ...body, chat_id: c.from });
  return await tg(method, body);
}
const Q_PROBLEM = /Аниқ ўқилмади|ўқий олмадим|ўқиб бўлмади|топилмади|билмадим|Ҳужжат сақланмади|⚠️|❗/;
async function qFlush() {
  const c = SENDER.getStore();
  if (!c?.group || !c.from) return;
  const txt = c.msgs.filter((x) => x.method === "sendMessage").map((x) => String(x.body.text || "").trim()).filter((t) => t && !t.startsWith("⏳"));
  c.msgs = [];
  if (!txt.length || (c.saved && !txt.some((t) => Q_PROBLEM.test(t)))) return;
  await tgRaw("sendMessage", { chat_id: c.from, parse_mode: "HTML", text: "👥 <b>Гуруҳга ташланган ҳужжат</b>\n\n" + txt.join("\n\n").slice(0, 3800) });
}
// Гуруҳ: фақат рухсати бор ходим ташлаган расм ва файл ўқилади, бошқа ҳамма нарсага жавоб берилмайди. true = ўтказиб юбориш
async function qGate(m: Doc | undefined): Promise<boolean> {
  if (!m || !m.chat?.type || m.chat.type === "private") return false;
  if (!(m.photo || m.document) || !m.from?.id || m.from.is_bot) return true;
  const { data: ga } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(m.from.id)).maybeSingle();
  if (!(ga && (ga.role === "owner" || ga.can_approve))) return true;
  const c = SENDER.getStore();
  if (c) { c.from = String(m.from.id); c.group = String(m.chat.id); c.thread = m.is_topic_message ? Number(m.message_thread_id) || 0 : 0; }
  return false;
}
// 48A: explicit caption hints only; do not read/transmit the raw caption or infer from a file name.
function fileNoticeHint(cap: string): { kind: string; plate: string } {
  const rules: [string,RegExp][] = [
    ["techpassport", /тех\s*паспорт|техпасспорт|tex\s*pasport/i],
    ["driver_license", /ҳайдовчилик\s+гувоҳнома|гувоҳнома|гувохнома|guvohnoma|права|prava|voditel/i],
    ["license", /лицензия|litsenziya|licenziya/i], ["warrant", /ишончнома|ishonchnoma|доверенност/i],
    ["liability", /жавобгарлик|javobgarlik|ответственност/i], ["insurance", /суғурта|sug['’ʻ]?urta|полис|осаго|osago/i],
    ["contract", /шартнома|shartnoma|договор/i], ["tilxat", /тилхат|tilxat|расписк/i],
    ["passport", /паспорт|pasport|passport/i], ["receipt", /чек|chek|квитанц|kvitans/i]
  ];
  let kinds=rules.filter(([,re])=>re.test(cap)).map(([k])=>k);
  if(kinds.includes("techpassport")) kinds=kinds.filter(k=>k!=="passport");
  const plate=[...new Set([...cap.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map(x=>x[1]))];
  return {kind:kinds.length===1?kinds[0]:"file",plate:plate.length===1?plate[0]:""};
}
async function noticeFileIngress(m: Doc|undefined) {
  if(!m || m.chat?.type!=="private" || !m.from?.id || m.from.is_bot || String(m.chat.id)!==String(m.from.id) || !Number.isSafeInteger(m.message_id) || m.message_id<=0 || !(m.photo?.length || (m.document && /^(image\/|application\/pdf)/i.test(m.document.mime_type||"")))) return;
  try {
    if(await cfg("bot_notice_ingress_draft")!=="draft")return;
    const h=fileNoticeHint(String(m.caption||""));
    // SQL checks explicit staff role and independently resolves the plate, no raw caption or media.
    const r=await admin.rpc("rp_notice_ingress",{p_actor:String(m.from.id),p_mid:m.message_id,p_kind:h.kind,p_plate_hint:h.plate});
    if(r.error || !(Number(r.data)>0)) return;
    // Wake same bot's durable text outbox immediately; cron retries remain available if wake fails.
    const key=await cfg("cron_secret");
    if(key) (globalThis as any).EdgeRuntime?.waitUntil?.(fetch(BOT_FN,{method:"POST",headers:{"content-type":"application/json","x-cron-secret":key},body:'{"job":"receipt-notices"}'}).then(r=>r.body?.cancel()).catch(()=>{}));
  } catch { /* notification problem must never block the existing receipt/document route */ }
}
const forward = (raw: string, secret: string) => fetch(HOOK_FN, { method: "POST", headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret }, body: raw });

const ocrText = async (bytes: Uint8Array, mime: string, engine = "2"): Promise<string> => (await ocrRead(bytes, mime, engine)).text;
// err: ўқиш хизматининг ўзи ишламади (расмда ёзув йўқлиги хато эмас)
async function ocrRead(bytes: Uint8Array, mime: string, engine: string): Promise<{ text: string; err: string }> {
  const key = Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld";
  const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
  const fd = new FormData();
  fd.append("apikey", key); fd.append("OCREngine", engine); fd.append("scale", "true"); fd.append("isOverlayRequired", "false"); fd.append("filetype", ext);
  fd.append("file", new Blob([bytes], { type: mime || "image/jpeg" }), `doc.${ext}`);
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 35000);
  try {
    const r = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (j.IsErroredOnProcessing || !j.ParsedResults) return { text: "", err: "ocr " + r.status };
    return { text: (j.ParsedResults as { ParsedText: string }[]).map((x) => x.ParsedText).join("\n"), err: "" };
  } catch { return { text: "", err: "ocr" }; } finally { clearTimeout(to); }
}
async function prepForOcr(bytes: Uint8Array, mime: string): Promise<{ bytes: Uint8Array; mime: string }> {
  if (bytes.length <= 900000 || /pdf/.test(mime)) return { bytes, mime };
  try {
    const { Image } = await import("npm:imagescript@1.3.0");
    let img = await Image.decode(bytes);
    for (const w of [1800, 1400, 1100]) {
      if (img.width > w) img = img.resize(w, Image.RESIZE_AUTO);
      const out = await img.encodeJPEG(82);
      if (out.length <= 900000) return { bytes: out, mime: "image/jpeg" };
    }
  } catch (e) { console.error("resize", e); }
  return { bytes, mime };
}

const norm = (s: unknown) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function uidOf(tgId: string): Promise<string | null> {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const x of data?.users || []) if (x.email === `tg${tgId}@users.rentalpro.app`) return x.id;
  return null;
}
const slug = (s: string) => norm(s).toLowerCase().slice(0, 24);
// Қайтаради: "new" — сақланди, "dup" — карточкада шу ҳужжат бор, қайта сақланмади, false — хато
async function attach(uid: string, link: string, kind: string, bytes: Uint8Array, mime: string, side = ""): Promise<"new" | "dup" | false> {
  if(await cfg("bot_docstore_draft")==="draft"){
  const r=await saveBotDocument(admin,{uid,link,kind,bytes,mime,date:today(),side});
  if(await cfg("bot_docnotice_draft")==="draft")await noticeStoredDocument(admin,uid,r,SENDER.getStore()?.noticeSource,async()=>{const key=await cfg("cron_secret");if(key)(globalThis as any).EdgeRuntime?.waitUntil?.(fetch(BOT_FN,{method:"POST",headers:{"content-type":"application/json","x-cron-secret":key},body:'{"job":"receipt-notices"}'}).then(x=>x.body?.cancel()).catch(()=>{}));});
  return r.status==='new'||r.status==='dup'?r.status:false;
  }
  try {
    const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg", name = `${kind}_${bytes.length}.${ext}`;
    const { data: ex } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "documents");
    const mine = ((ex || []) as Doc[]).map((r) => r.data || {}).filter((d) => !d.void && d.link === link);
    if (mine.some((d) => d.name === name)) return "dup";
    const fam = /^Гувоҳнома/.test(kind) ? "Гувоҳнома" : /^Паспорт/.test(kind) ? "Паспорт" : "";
    if (fam) {
      const same = mine.filter((d) => String(d.kind || "").startsWith(fam));
      // бир томони аллақачон бор бўлса ёки бу ҳужжатнинг 2 та расми (олди ва орқаси) турган бўлса — қайта юкламаймиз
      if (same.length >= 2 || same.some((d) => d.kind === kind && (!side || !d.side || d.side === side))) return "dup";
    }
    const aid = crypto.randomUUID();
    const up = await admin.storage.from("rp-files").upload(`${uid}/${aid}`, bytes, { contentType: mime || "image/jpeg", upsert: false });
    if (up.error) return false;
    await admin.from("rp_docs").upsert({ user_id: uid, coll: "documents", id: aid, data: { link, kind, name, asset: aid, date: today(), ts: Date.now(), src: "bot", ...(side ? { side } : {}) } });
    return "new";
  } catch (e) { console.error("att", e); return false; }
}
// v181: ким юборгани (ходимлар бир вақтда юборса ҳужжатлар аралашиб кетмаслиги учун) ва ўқилмаган майдонлар
async function senderName(tgId: string) {
  if (!tgId) return "";
  const { data } = await admin.from("rp_profiles").select("name").eq("tg_id", tgId).maybeSingle();
  return String(data?.name || "").trim();
}
const UNCLEAR: Record<string, string> = { pinfl: "ЖШШИР (ПИНФЛ)", passport: "паспорт рақами", birth: "туғилган сана" };
const unclearTxt = (p: Doc) => Array.isArray(p.unclear) && p.unclear.length ? `\n⚠️ Аниқ ўқилмади, ёзилмади: ${p.unclear.map((k: string) => UNCLEAR[k] || k).join(", ")}. Аниқроқ расм юборинг ёки иловада қўлда киритинг.` : "";
async function drivers(uid: string) {
  const { data: rows } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "drivers");
  return ((rows || []) as { id: string; data: Doc }[]).filter((r) => !r.data?.void);
}
// Изоҳдаги исм бўйича ҳайдовчини топиш (кирилл/лотин фарқ қилмайди). Битта мос келса — ўшани қайтаради.
const TRL: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "k", ғ: "g", ҳ: "h" };
const lat = (s: unknown) => String(s || "").toLowerCase().replace(/[а-яёўқғҳ]/g, (c) => TRL[c] ?? "").replace(/x/g, "h").replace(/q/g, "k").replace(/[^a-z ]/g, " ");
// исм калити: кирилл/лотин, «Мирзоев» = «Mirzoyev», апостроф ҳисобга олинмайди
const nameKey = (s: unknown) => lat(String(s || "").replace(/['‘’`ʻʼ]/g, "")).replace(/([aeiou])y(?=[aeiou])/g, "$1").replace(/ii/g, "i").split(/\s+/).filter((t) => t.length >= 2);
const sameName = (a: unknown, b: unknown) => { const x = nameKey(a), y = nameKey(b); return x.length >= 2 && y.length >= 2 && ((x[0] === y[0] && x[1] === y[1]) || (x[0] === y[1] && x[1] === y[0])); };
const CAP_STOP = /^(pasport|passport|paspor|gubohnoma|guvohnoma|guvohnama|prava|prav|voditel|haydovchi|haydovchining|hujjat|hujjati|hujat|id|idkarta|karta|kart|old|oldi|orka|orkasi|tomoni|fayl|file|texpasport|tehpasport|yangi|eski)$/;
async function driverByCaption(uid: string, cap: string) {
  const toks = lat(cap).split(/\s+/).filter((t) => t.length >= 3 && !CAP_STOP.test(t));
  if (!toks.length) return { d: undefined, many: [] as Doc[] };
  const list = await drivers(uid);
  const scored = list.map((r) => { const w = lat(r.data.name).split(/\s+/).filter(Boolean); return { r, n: toks.reduce((a, t) => a + (w.includes(t) ? 2 : w.some((x) => x.startsWith(t)) ? 1 : 0), 0) }; }).filter((x) => x.n > 0);
  const top = Math.max(0, ...scored.map((x) => x.n)), best = scored.filter((x) => x.n === top).map((x) => x.r);
  return { d: best.length === 1 ? best[0] : undefined, many: best.length > 1 ? best : [] };
}
const capKind = (cap: string) => /гувоҳнома|гувохнома|guvohnoma|prava|права|водител|haydovchilik/i.test(cap) ? (/орқа|орка|orqa|orka|оборот/i.test(cap) ? "Гувоҳнома (орқа)" : "Гувоҳнома") : /паспорт|pasport|passport|id ?карт|id ?kart/i.test(cap) ? "Паспорт" : "Ҳужжат";
const VEH_CAP = /техпаспорт|техпасспорт|texpasport|tex ?pasport|techpass/i;
// Ҳайдовчи расми (юз расми): изоҳда «фото», «расм» ёки «сурат» сўзи ва ҳайдовчи исми бўлади
const PHOTO_RE = /(?<![\p{L}\p{N}])(фотосурат|fotosurat|фото|foto|photo|расм|rasm|сурат|surat|портрет|portret)(и|i)?(?![\p{L}\p{N}])/iu;
const isPhotoCap = (cap: string) => PHOTO_RE.test(cap) && capKind(cap) === "Ҳужжат" && !VEH_CAP.test(cap) && !METER_RE.test(cap) && !expType(cap) && !/тўлов|тулов|to'lov|tolov|оплат|oplat|перевод|perevod|сўм|сум|so'm|som\b/i.test(cap);
async function driverByPlate(uid: string, cap: string) {
  const digs = [...cap.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]);
  if (!digs.length) return undefined;
  const { data: vs } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "vehicles");
  const cars = ((vs || []) as { id: string; data: Doc }[]).filter((v) => !v.data?.void && (String(v.data?.plate || "").replace(/\s/g, "").match(/\d{3}/g) || []).some((d: string) => digs.includes(d)));
  if (cars.length !== 1) return undefined;
  const { data: rs } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "rentals");
  const td = today();
  const open = ((rs || []) as { data: Doc }[]).map((r) => r.data || {}).filter((r) => !r.void && r.vehicle === cars[0].id && r.driver && !r.end && String(r.from || "") <= td);
  if (open.length !== 1) return undefined;
  return (await drivers(uid)).find((d) => d.id === open[0].driver);
}
async function driverPhoto(m: Doc) {
  const chat = m.chat.id, cap = String(m.caption || "").replace(PHOTO_RE, " ");
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || m.from.id));
  if (!uid) return;
  const { d: byName, many } = await driverByCaption(uid, cap);
  const d = byName || (!many.length ? await driverByPlate(uid, cap) : undefined);
  if (!d) {
    await tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: many.length
      ? `👤 Исм бир нечта ҳайдовчига мос келди: ${many.slice(0, 5).map((r: Doc) => esc(r.data.name)).join(", ")}. Тўлиқроқ исм ёзиб, расмни қайта юборинг.`
      : `👤 Расм қайси ҳайдовчиники эканини топа олмадим. Изоҳга «фото» ва ҳайдовчи исмини ёки машина рақамининг 3 та сонини ёзиб қайта юборинг, масалан: <i>фото Каримов</i>.\nҲайдовчи рўйхатда бўлмаса, аввал паспортини юборинг.` });
    return;
  }
  let fid = "", mime = "image/jpeg";
  if (m.photo) fid = [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id;
  else { fid = m.document.file_id; mime = m.document.mime_type || mime; }
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!path) { await tg("sendMessage", { chat_id: chat, text: "⚠️ Расмни ололмадим, қайта юборинг." }); return; }
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
  const at = await attach(uid, "d:" + d.id, "Фото", bytes, mime);
  await tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: at === "dup" ? `👤 Бу расм <b>${esc(d.data.name)}</b> карточкасида аллақачон бор.` : at ? `👤 Расм <b>${esc(d.data.name)}</b> карточкасининг тепасига қўйилди.\nЧек ёки ҳужжат сифатида ёзилмади.` : "⚠️ Расмни сақлай олмадим, қайта юборинг." });
}
async function saveBack(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string, by = "") {
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const lim = Date.now() - 3 * 3600e3;
  const d = (await drivers(uid)).filter((r) => +r.data.botTs > lim && (!by || !r.data.botBy || String(r.data.botBy) === by)).sort((a, b) => +b.data.botTs - +a.data.botTs)[0];
  if (!d) { await say("🪪 Бу ҳайдовчилик гувоҳномасининг <b>орқа томони</b>. Чек ёки тўлов эмас, ҳисобга ёзилмади.\nАввал гувоҳноманинг олд томонини (исм ва рақам бор томонини) юборинг, кейин орқасини — шунда ўша ҳайдовчига бириктираман."); return; }
  const data: Doc = { ...d.data, botTs: Date.now(), ...(by ? { botBy: by } : {}) };
  if (p.until && !data.licenseUntil) data.licenseUntil = p.until;
  if (p.serial && !String(data.note || "").includes(p.serial)) data.note = [data.note, `Гувоҳнома картаси серияси ${p.serial}`].filter(Boolean).join(". ");
  const wr=await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id: d.id, data });
  if(wr.error){await say("⚠️ Ҳайдовчи карточкаси сақланмади. Қайта урининг.");return;}
  const saved = await attach(uid, "d:" + d.id, "Гувоҳнома (орқа)", bytes, mime, "back");
  if(!saved){await say("⚠️ Ҳужжат расми карточкага сақланмади. Қайта урининг.");return;}
  const who = by ? await senderName(by) : "";
  await say(`🪪 Ҳайдовчилик гувоҳномасининг <b>орқа томони</b> — <b>${esc(data.name)}</b> карточкасига қўшилди${saved === "new" ? "\nРасм карточкага сақланди." : saved === "dup" ? "\nБу ҳужжат расми карточкада аллақачон бор, қайта сақланмади." : ""}\nБу чек ёки тўлов эмас, ҳисобга ёзилмади.\n⚠️ Бошқа ҳайдовчиники бўлса, иловада тўғрилаб қўйинг.${who ? "\n📨 Юборган: " + esc(who) : ""}`);
}
async function saveDriver(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string, by = "") {
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const list = await drivers(uid);
  const nm = norm(p.name);
  const toks = p.name ? String(p.name).toUpperCase().split(/\s+/).filter((t: string) => t.length >= 3) : [];
  let d = list.find((r) => (p.pinfl && r.data.pinfl === p.pinfl) || (p.passport && norm(r.data.passport) === norm(p.passport)) || (p.license && norm(r.data.license) === norm(p.license)) || (nm && norm(r.data.name) === nm));
  if (!d && p.name) d = list.find((r) => sameName(r.data.name, p.name));
  if (!d && toks.length >= 2) d = list.find((r) => { const n2 = String(r.data.name || "").toUpperCase(); return toks.filter((t: string) => n2.includes(t)).length >= 2; });
  if (!d && toks.length === 1) d = list.find((r) => String(r.data.name || "").toUpperCase().startsWith(toks[0]));
  if (!d) {
    const lim = Date.now() - 2 * 3600e3;
    d = list.filter((r) => r.data.src === "bot" && +r.data.botTs > lim && (!by || !r.data.botBy || String(r.data.botBy) === by) && (p.kind === "lic" ? !r.data.license : !r.data.passport)).sort((a, b) => +b.data.botTs - +a.data.botTs)[0];
    if (d && p.name && d.data.name && d.data.name !== "Номи ўқилмади") d = undefined;
  }
  const strict=await cfg("bot_docstore_draft")==="draft";
  if(strict){
    const ids=list.filter(r=>(p.pinfl&&r.data.pinfl===p.pinfl)||(p.passport&&norm(r.data.passport)===norm(p.passport))||(p.license&&norm(r.data.license)===norm(p.license)));
    const names=nm?list.filter(r=>norm(r.data.name)===nm||(toks.length>=2&&sameName(r.data.name,p.name))):[];
    if(ids.length>1 || (ids.length===1&&names.length>0&&!names.some(r=>r.id===ids[0].id)) || (!ids.length&&names.length>1)){
      await say("⚠️ Ҳужжат бир нечта ҳайдовчига мос. Қайси ҳайдовчиники эканини аниқланг. Автоматик боғланмади.");return;
    }
    d=ids[0]||names[0];
    if(!d&&(!p.name||toks.length<2||!(p.pinfl||p.passport||p.license))){await say("⚠️ Ҳайдовчини ишончли аниқлаб бўлмади. Аниқроқ ҳужжат юборинг ёки карточкани танланг.");return;}
  }
  const isNew = !d;
  const id = d ? d.id : "d_" + (slug(p.name || "") || (norm(p.passport || p.license || p.pinfl) || crypto.randomUUID().slice(0, 8)).toLowerCase());
  const data: Doc = d ? { ...d.data } : { name: p.name || "Номи ўқилмади", phone: "", created: today(), src: "bot" };
  data.botTs = Date.now(); if (by) data.botBy = by;
  const set = (k: string, v: unknown) => { if (v && !data[k]) data[k] = v; };
  // 27.12 (эга: «Сўрасин»): бор қийматни ўзи алмаштирмайди. Бўш жой ўзи тўлади, бошқачаси юборган одамдан сўралади (want → ask)
  const want: Doc = {}, old: Doc = d ? { ...d.data } : {};
  // 30.12 (эга: «Ҳа, тузат»): муддат иловадагидан олдинроқ ёки рақам бошқача бўлса ҳам индамай қолмайди, юборган одамдан сўрайди.
  // Туғилган сана ёки ЖШШИР бошқа бўлса — ҳужжат бошқа одамники бўлиши мумкин: алмаштириш таклиф қилинмайди, огоҳлантирилади.
  // Муддати ўтган (эски) ҳужжат ҳам таклиф қилинмайди. Олдинроқ сана фақат муддат аниқ ўқилганда (берилган санаси ёки MRZ бор) сўралади.
  const alien = !!d && !!((p.birth && old.birth && p.birth !== old.birth) || (p.pinfl && old.pinfl && p.pinfl !== old.pinfl));
  const clear = !!(p.issued || p.side === "mrz"), expired = !!p.until && p.until < today() && clear, sure = !alien && !expired;
  const askTill = (cur: unknown) => !!p.until && (!cur || (!alien && (p.until > String(cur) || (p.until < String(cur) && clear && !expired))));
  if (p.name && (!data.name || data.name === "Номи ўқилмади")) data.name = p.name;
  else if (p.name && String(p.name).length > String(data.name).length && String(p.name).toUpperCase().startsWith(String(data.name).toUpperCase())) want.name = p.name;
  set("birth", p.birth); set("pinfl", p.pinfl);
  if (p.kind === "lic") {
    set("license", p.license); if (askTill(data.licenseUntil)) want.licenseUntil = p.until;
    if (sure && p.license && data.license && norm(p.license) !== norm(data.license)) want.license = p.license;
    if (p.cat && (!alien || !data.cat)) want.cat = p.cat; // олд томондаги 9-майдон — фақат берилган тоифалар
    set("home", p.home);
    if (p.licIssuer && !String(data.note || "").includes(p.licIssuer)) data.note = [data.note, `Гувоҳномани берган: ${p.licIssuer}`].filter(Boolean).join(". ");
  } else { set("passport", p.passport); set("issued", p.issued); set("issuedBy", p.issuedBy); 
    if (askTill(data.passportUntil)) want.passportUntil = p.until;
    if (sure && p.mrzNo && data.passport && norm(p.mrzNo) !== norm(data.passport)) want.passport = p.mrzNo; // фақат назорат рақами тўғри чиққан рақам
    if (p.issued && (want.passport || (want.passportUntil && old.passportUntil))) want.issued = p.issued; }
  const { fill, ask } = chgSplit(data, want);
  Object.assign(data, fill);
  // Калит ўчиқ бўлса жонлидагидек: ҳужжат сақланади, пастда огоҳлантирилади (warn). Фақат янги қатъий йўлда боғланмайди.
  if(strict&&alien){await say("⚠️ Туғилган сана ёки ЖШШИР карточкадагидан бошқа. Ҳужжат бошқа одамники бўлиши мумкин, текшириб кўринг. Ҳужжат боғланмади.");return;}
  const source=SENDER.getStore()?.noticeSource;
  const draft=isNew&&source?.actor===by&&String(chat)===by&&await cfg("bot_driver_notice_draft")==="draft"&&(await cfg("receipt_approvers")).split(/[,\s]+/).includes(by);
  if(draft&&source){
    // INSERT and notice are atomic; never replace a driver created by another message.
    const wr=await admin.rpc("rp_driver_create_notice",{p_uid:uid,p_id:id,p_actor:by,p_mid:source.mid,p_data:data});
    if(wr.error||wr.data?.ok!==true){await say(wr.data?.code==="exists"?"⚠️ Бу ҳайдовчи карточкаси аллақачон бор. Қайта текширинг.":"⚠️ Ҳайдовчи карточкаси сақланмади. Қайта урининг.");return;}
    if(Number(wr.data.notices)>0){ const key=await cfg("cron_secret"); if(key)(globalThis as any).EdgeRuntime?.waitUntil?.(fetch(BOT_FN,{method:"POST",headers:{"content-type":"application/json","x-cron-secret":key},body:'{"job":"receipt-notices"}'}).then(x=>x.body?.cancel()).catch(()=>{})); }
  }else{
    const wr=await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id, data });
    if(wr.error){await say("⚠️ Ҳайдовчи карточкаси сақланмади. Қайта урининг.");return;}
  }
  if (!isNew) await askChange(admin, tgAsk, { uid, coll: "drivers", id, title: String(data.name || "Ҳайдовчи"), chat, by, cur: { ...old, ...data }, ask });
  const saved = await attach(uid, "d:" + id, p.kind === "lic" ? "Гувоҳнома" : "Паспорт", bytes, mime, p.kind === "lic" ? "front" : String(p.side || ""));
  if(!saved){await say("⚠️ Ҳайдовчи маълумотлари сақланди, лекин ҳужжат файли сақланмади. Қайта урининг.");return;}
  const L = [
    `Ф.И.Ш.: <b>${data.name && data.name !== "Номи ўқилмади" ? esc(data.name) : "⚠️ ўқилмади"}</b>`,
    data.birth ? `Туғилган: ${dmy(data.birth)}` : "",
    data.passport ? `Паспорт/ID: ${esc(data.passport)}${data.passportUntil ? " (" + dmy(data.passportUntil) + " гача)" : ""}` : "",
    data.pinfl ? `ПИНФЛ: <code>${esc(data.pinfl)}</code>` : "",
    data.license ? `Гувоҳнома: ${esc(data.license)}${data.licenseUntil ? " (" + dmy(data.licenseUntil) + " гача)" : ""}${data.cat ? ", тоифа " + esc(data.cat) : ""}` : "",
    data.issuedBy && p.kind !== "lic" ? `Ким берган: ${esc(data.issuedBy)}` : "",
    p.licIssuer ? `Гувоҳномани берган: ${esc(p.licIssuer)}` : "",
    data.home ? `Яшаш манзили: ${esc(data.home)}` : "",
  ].filter(Boolean).join("\n");
  const warn = alien ? "\n⚠️ Туғилган сана ёки ЖШШИР карточкадагидан бошқа. Ҳужжат бошқа одамники бўлиши мумкин, текшириб кўринг." : expired ? `\n⚠️ Бу ҳужжатнинг муддати ўтган (${dmy(p.until)}).` : "";
  const who = by ? await senderName(by) : "";
  await say(`👤 <b>Ҳайдовчи ҳужжати ўқилди</b> (${p.kind === "lic" ? "ҳайдовчилик гувоҳномаси" : "паспорт / ID карта"})\n${L}\n\n✅ ${isNew ? "Янги ҳайдовчи қўшилди" : "Ҳайдовчи карточкаси тўлдирилди"} (Ҳайдовчилар)${saved === "new" ? ", расм карточкага сақланди" : saved === "dup" ? ", бу ҳужжат расми карточкада аллақачон бор, қайта сақланмади" : ""}. Бу чек ёки тўлов эмас, ҳисобга ёзилмади.${warn}${data.name === "Номи ўқилмади" || !data.name ? "\n⚠️ Исмни ўқий олмадим, иловада тўғрилаб қўйинг." : ""}${p.kind === "lic" && !p.license ? "\n⚠️ Гувоҳнома рақамини ўқий олмадим. Ёруғроқ жойда, ялтирамасдан қайта суратга олиб юборинг ёки иловада қўлда киритинг." : ""}${p.kind === "id" && !p.passport ? "\n⚠️ Паспорт рақамини ўқий олмадим. Ёруғроқ жойда қайта суратга олиб юборинг ёки иловада қўлда киритинг." : ""}${data.phone ? "" : "\nТелефон рақамини иловада киритинг."}${unclearTxt(p)}${who ? "\n📨 Юборган: " + esc(who) : ""}`);
}

// v18 (16.12): олдин ташланган ҳужжат матнларидан (rp_ocrlog) фақат БЎШ майдонларни тўлдириш.
// Стандарт ҳолатда фақат рўйхат қайтаради (ким, қайси майдон), ҳеч нарса ёзмайди ва рақамларни қайтармайди.
// apply:true — бўш майдонлар ёзилади; fix:true — хато ЖШШИР тўғриси билан алмаштирилади (эга алоҳида рухсат берса).
const RF_LBL: Record<string, string> = { home: "прописка", license: "гувоҳнома рақами", licenseUntil: "гувоҳнома муддати", cat: "тоифа", pinfl: "ЖШШИР", birth: "туғилган сана", passport: "паспорт рақами", passportUntil: "паспорт муддати", issued: "паспорт берилган сана", issuedBy: "паспортни ким берган" };
async function refillDrivers(apply: boolean, fix: boolean) {
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || "")); if (!uid) return { error: "uid" };
  const list = await drivers(uid);
  const { data: logs } = await admin.from("rp_ocrlog").select("id,ts,kind,t2,t1").order("ts", { ascending: true }).limit(2000);
  const W = new Map<string, { name: string; fill: Set<string>; fix: Set<string>; data: Doc }>();
  let docs = 0, unmatched = 0, conflict = 0;
  for (const r of (logs || []) as Doc[]) {
    if (!/^driverdoc:(lic|id)$/.test(String(r.kind))) continue;
    docs++;
    const a = parseDriverDoc(String(r.t2 || "")), b = parseDriverDoc(String(r.t1 || ""));
    const p: Doc | null = a || b; if (!p) { unmatched++; continue; }
    if (a && b && a.kind === b.kind) for (const [k, v] of Object.entries(b)) if (v && !p[k] && k !== "unclear") p[k] = v;
    if (p.pinfl && !pinflOk(p.pinfl, p.birth)) delete p.pinfl;
    const nm = norm(p.name);
    const d = list.find((x) => (p.pinfl && x.data.pinfl === p.pinfl) || (p.passport && norm(x.data.passport) === norm(p.passport)) || (p.license && norm(x.data.license) === norm(p.license)) || (nm && norm(x.data.name) === nm)) || (p.name ? list.find((x) => sameName(x.data.name, p.name)) : undefined);
    if (!d) { unmatched++; continue; }
    const w = W.get(d.id) || { name: String(d.data.name || ""), fill: new Set<string>(), fix: new Set<string>(), data: { ...d.data } };
    const cur = w.data;
    // Бошқа одамнинг ҳужжати бўлса (ЖШШИР ёки туғилган сана бошқа) — ҳеч нарса олинмайди
    if ((p.birth && cur.birth && p.birth !== cur.birth) || (p.pinfl && cur.pinfl && pinflOk(cur.pinfl, cur.birth) && p.pinfl !== cur.pinfl)) { conflict++; continue; }
    const val: Doc = p.kind === "lic" ? { license: p.license, licenseUntil: p.until, cat: p.cat, home: p.home, pinfl: p.pinfl, birth: p.birth } : { passport: p.passport, passportUntil: p.until, issued: p.issued, issuedBy: p.issuedBy, pinfl: p.pinfl, birth: p.birth };
    for (const [k, v] of Object.entries(val)) {
      if (!v) continue;
      if (!cur[k]) { cur[k] = v; w.fill.add(k); }
      else if (k === "pinfl" && !pinflOk(cur.pinfl, cur.birth) && pinflOk(v, cur.birth || p.birth) && !w.fix.has(k)) { w.fix.add(k); if (fix) cur[k] = v; }
    }
    W.set(d.id, w);
  }
  const out = [...W.entries()].filter(([, w]) => w.fill.size || w.fix.size);
  if (apply) for (const [id, w] of out) await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id, data: w.data });
  return { apply, fix, docs, unmatched, conflict, drivers: out.map(([, w]) => ({ name: w.name, fill: [...w.fill].map((k) => RF_LBL[k] || k), fix: [...w.fix].map((k) => RF_LBL[k] || k) })) };
}
// v14: паспорт / ID карта келганда «ҳайдовчи ёки квартира ижарачиси?» деб сўрайди. Жавоб келгунча ҳужжат rp_config да («pend:...») туради.
const APT_CAP = /квартира|kvartira|ижарачи|ijarachi|арендатор|uy ijara|уй ижара/i;
const DRV_CAP = /haydovchi|ҳайдовчи|хайдовчи|водител|prava|права|гувоҳнома|гувохнома|guvohnoma/i;
async function askWho(chat: number, from: string, p: Doc, fid: string, mime: string) {
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  await admin.from("rp_config").upsert({ key: "pend:" + id, value: JSON.stringify({ p, fid, mime, chat, from, ts: Date.now() }) });
  await tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: `🪪 Паспорт / ID карта ўқилди${p.name ? ": <b>" + esc(p.name) + "</b>" : ""}.\nБу кимнинг ҳужжати?`, reply_markup: { inline_keyboard: [[{ text: "🚗 Ҳайдовчи", callback_data: "who:d:" + id }, { text: "🏠 Квартира ижарачиси", callback_data: "who:c:" + id }]] } });
}
async function contracts(uid: string) {
  const { data: rows } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "contracts");
  return ((rows || []) as { id: string; data: Doc }[]).filter((r) => !r.data?.void);
}
// Квартира ижарачисининг паспорти: шартномадаги бўш майдонларни тўлдиради (бор маълумот ўзгармайди) ва файлни шартнома карточкасига сақлайди
async function saveTenantDoc(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string, cid = "") {
  const say = (text: string, kb?: Doc) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", ...(kb ? { reply_markup: kb } : {}) });
  const list = await contracts(uid);
  let c = cid ? list.find((r) => r.id === cid) : undefined;
  if (!c) {
    const hits = list.filter((r) => (p.pinfl && r.data.pinfl === p.pinfl) || (p.passport && norm(r.data.passport) === norm(p.passport)) || (p.name && sameName(r.data.tenant, p.name)));
    if (hits.length === 1) c = hits[0];
  }
  if (!c) return null;
  const data: Doc = { ...c.data };
  const set = (k: string, v: unknown) => { if (v && !data[k]) data[k] = v; };
  set("tenant", p.name); set("passport", p.passport); set("pinfl", p.pinfl); set("birth", p.birth); set("issued", p.issued); set("issuedBy", p.issuedBy); set("passportUntil", p.until);
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "contracts", id: c.id, data });
  const at = await attach(uid, "c:" + c.id, "Паспорт", bytes, mime);
  const L = [
    `Ф.И.Ш.: <b>${esc(p.name || data.tenant || "ўқилмади")}</b>`,
    data.passport ? `Паспорт/ID: ${esc(data.passport)}${data.passportUntil ? " (" + dmy(data.passportUntil) + " гача)" : ""}` : "",
    data.pinfl ? `ПИНФЛ: <code>${esc(data.pinfl)}</code>` : "",
  ].filter(Boolean).join("\n");
  await say(`🏠 <b>Квартира ижарачисининг ҳужжати</b>\n${L}\n\n✅ «${esc(data.tenant || "")}» шартномасига ёзилди (бўш майдонлар тўлдирилди, бор маълумот ўзгармади).${at === "dup" ? "\n📎 Бу файл шартномада аввал бор эди." : at ? "\n📎 Файл шартнома карточкасига сақланди." : ""}`);
  return c;
}
async function tenantOrPick(uid: string, chat: number, id: string, p: Doc, bytes: Uint8Array, mime: string) {
  if (await saveTenantDoc(uid, chat, p, bytes, mime)) return true;
  const td = today();
  const open = (await contracts(uid)).filter((r) => !r.data.end || r.data.end >= td).slice(0, 8);
  if (!open.length) { await tg("sendMessage", { chat_id: chat, text: "🏠 Очиқ квартира шартномаси топилмади. Аввал иловада шартнома очинг, кейин паспортни қайта юборинг." }); return false; }
  await tg("sendMessage", { chat_id: chat, text: "🏠 Бу ижарачи қайси шартномага тегишли?", reply_markup: { inline_keyboard: open.map((r) => [{ text: String(r.data.tenant || "Шартнома").slice(0, 40), callback_data: `who:k:${id}:${r.id}` }]) } });
  return false;
}
async function whoAnswer(cq: Doc) {
  const [, act, id, cid] = String(cq.data || "").split(":");
  const done = (t: string) => tg("answerCallbackQuery", { callback_query_id: cq.id, text: t });
  const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(cq.from?.id)).maybeSingle();
  if (!al || !(al.role === "owner" || al.can_approve)) { await done("Рухсат йўқ"); return; }
  const { data: row } = await admin.from("rp_config").select("value").eq("key", "pend:" + id).maybeSingle();
  if (!row) { await done("Бу ҳужжат аллақачон сақланган ёки муддати ўтган"); return; }
  const pd = JSON.parse(row.value);
  await done(act === "d" ? "Ҳайдовчига сақланмоқда" : "Квартирага сақланмоқда");
  await tg("editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || cq.from.id));
  const gf = await tg("getFile", { file_id: pd.fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!uid || !path) { await tg("sendMessage", { chat_id: cq.message.chat.id, text: "⚠️ Файлни қайта олиб бўлмади. Ҳужжатни қайта юборинг." }); return; }
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
  const chat = cq.message.chat.id;
  if (act === "d") { await saveDriver(uid, chat, pd.p, bytes, pd.mime, String(pd.from || cq.from.id)); await admin.from("rp_config").delete().eq("key", "pend:" + id); return; }
  if (act === "k") { if (await saveTenantDoc(uid, chat, pd.p, bytes, pd.mime, cid)) await admin.from("rp_config").delete().eq("key", "pend:" + id); return; }
  if (await tenantOrPick(uid, chat, id, pd.p, bytes, pd.mime)) await admin.from("rp_config").delete().eq("key", "pend:" + id);
}


const num = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ");
const nrm = (t: unknown) => String(t ?? "").toLowerCase().replace(/[^a-zа-яёўқғҳ0-9]/gi, "");
// Иловадаги rtotal билан бир хил (v137): дам олиш кунлари (offDates) бўлса ўшалар, бўлмаса ҳар 30 кунга offDays (бўш бўлса 2).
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
// Ҳайдовчининг пастки тугмалари (доим туради)
const DKB = { keyboard: [[{ text: "💰 Баланс" }], [{ text: "🚗 Машинани қабул қилдим" }, { text: "↩️ Машинани қайтараман" }]], resize_keyboard: true, is_persistent: true };
// Чек тасдиқлангач ўчириладиган хабарлар (баланс ва унинг сўрови). rp-bot ҳам шу калитга ёзади ва ўчиради.
async function tidyAdd(chat: number, ids: unknown[]) {
  const k = "tidy:" + chat; let a: number[] = [];
  try { a = JSON.parse((await cfg(k)) || "[]"); } catch { a = []; }
  a.push(...ids.map(Number).filter((x) => x > 0));
  await admin.from("rp_config").upsert({ key: k, value: JSON.stringify(a.slice(-40)) });
}
// Эга танлади (23.12): тўланмаган жарима қарзда ҳозир тўланадиган чегирмали сумма билан туради (иловадаги fineNow билан бир хил): 1–15 кун 50%, 16–30 кун 70%, кейин 100%
// v332 (эга 29.12): иловадаги fineNow билан бир хил: sysAt (PDF'даги «тизимга келиб тушган вақти») + 15/30 сутка, бўлмаса қарор санаси + 15/30 кун
const finePay = (f: Doc, T: string) => {
  const D = 864e5, base = Math.round(+f.amount || 0), d0 = Date.parse((f.date || T) + "T00:00:00+05:00"), s = f.sysAt ? Date.parse(f.sysAt) : NaN, an = !isNaN(s) ? s : isNaN(d0) ? NaN : d0 + D - 1000;
  const now = !isNaN(s) && T === new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10) ? Date.now() : Date.parse(T + "T00:00:00+05:00");
  return Math.round(base * (isNaN(an) || now < an + 15 * D ? 50 : now < an + 30 * D ? 70 : 100) / 100);
};
const fineOwe = (f: Doc, ops: Doc[]) => !f.paid || f.payer !== "owner" ? 0 : Math.max(0, (+f.paidAmount || 0) - ops.filter((o) => !o.void && o.fine === f.id && o.kind === "in" && o.type !== "Депозит").reduce((a, o) => a + (+o.amount || 0), 0));
// База бир сўровга энг кўпи 1000 та ёзув беради: ҳаммаси саҳифалаб ўқилади, хато чиқса чала рақам ўрнига хато қайтади.
async function docsOf(uid: string, colls: string[]): Promise<Doc[]> {
  const all: Doc[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", colls).order("coll").order("id").range(from, from + 999);
    if (error || !data) throw new Error("rp_docs: " + (error?.message || "жавоб йўқ"));
    all.push(...data);
    if (data.length < 1000) return all;
  }
}
// Ижарачи/ҳайдовчи ботга /balans ёзса ёки «💰 Баланс»ни босса: телефон орқали топиб, ўз балансини юборади.
async function balance(chat: number, dry?: Doc, reqMid = 0): Promise<string> {
  const say = async (text: string, html = false) => { if (!dry) { const s = await tg("sendMessage", { chat_id: chat, text, reply_markup: DKB, ...(html ? { parse_mode: "HTML" } : {}) }); if (html) await tidyAdd(chat, [reqMid, s?.result?.message_id]); } return text; };
  const tc = dry || (await admin.from("rp_tenant_chats").select("user_id,phone9").eq("chat_id", String(chat)).limit(1).maybeSingle()).data;
  if (!tc) return await say("Аввал телефон рақамингизни юборинг (пастдаги «📱 Рақамни юбориш» тугмаси), шундан кейин балансингизни кўра оласиз.");
  const p9 = String(tc.phone9 || "").slice(-9), uid = tc.user_id, td = today();
  let rows: Doc[];
  try { rows = await docsOf(uid, ["drivers", "rentals", "ops", "fines", "vehicles"]); }
  catch (e) { console.error("balance", errText(e)); return await say("Ҳозир балансни ҳисоблаб бўлмади. Бир оздан кейин қайта босинг."); }
  const by = (c: string) => (rows || []).filter((x: Doc) => x.coll === c && !x.data?.void).map((x: Doc) => ({ ...x.data, id: x.id }));
  const ph = (t: unknown) => String(t ?? "").replace(/\D/g, "").slice(-9);
  const D = by("drivers").filter((d: Doc) => p9 && ph(d.phone) === p9);
  const dIds = new Set(D.map((d: Doc) => d.id)), names = new Set(D.map((d: Doc) => nrm(d.name)));
  const R = by("rentals").filter((r: Doc) => dIds.has(r.driver) || (p9 && ph(r.phone) === p9) || (!r.driver && names.has(nrm(r.tenant))));
  if (!R.length) return await say("Сизнинг номингизга ижара топилмади. Саволингиз бўлса, Админга ёзинг.");
  const ids = new Set(R.map((r: Doc) => r.id));
  const acc = R.reduce((a: number, r: Doc) => a + rtotal(r, td), 0);
  const paid = by("ops").filter((o: Doc) => ids.has(o.rental) && rentPayment(o)).reduce((a: number, o: Doc) => a + (+o.amount || 0), 0);
  const V: Doc = Object.fromEntries(by("vehicles").map((v: Doc) => [v.id, v]));
  const tn = new Set(R.map((r: Doc) => nrm(r.tenant)));
  const fineOwner = (f: Doc) => { const r = by("rentals").find((r: Doc) => r.vehicle === f.vehicle && r.from <= f.date && (!r.end || r.end >= f.date)); return r ? nrm(r.tenant) : ""; };
  // v303: биз тўлаб берган жарима (payer «owner») қайтарилгунча қарз; ҳайдовчи ўзи тўлагани қарз эмас
  const mine = by("fines").filter((f: Doc) => (dIds.has(f.driver) || tn.has(nrm(f.driverName || fineOwner(f)))));
  const Fi = mine.filter((f: Doc) => !f.paid);
  const fu = Fi.reduce((a: number, f: Doc) => a + finePay(f, td), 0);
  const O = by("ops"), fo = mine.reduce((a: number, f: Doc) => a + fineOwe(f, O), 0);
  const open = R.filter((r: Doc) => !r.end && r.daily);
  const bal = paid - acc - fu - fo;
  const L = [`💰 <b>Балансингиз</b> (${dmy(td)})`, ""];
  for (const r of open) L.push(`🚗 ${esc(V[r.vehicle]?.plate || "")} · ${dmy(r.from)} дан · ${num(rdailyNow(r, today()))} сўм/кун`);
  L.push(`Ижара ҳисобланди: ${num(acc)} сўм`, `Тўладингиз: ${num(paid)} сўм`);
  if (Fi.length) L.push(`Тўланмаган штрафлар: ${Fi.length} та, ҳозир ${num(fu)} сўм`);
  if (fo) L.push(`Сиз учун тўланган жарима: ${num(fo)} сўм`);
  L.push("", bal < 0 ? `❗ <b>Қарзингиз: ${num(-bal)} сўм</b>` : `✅ <b>Қарзингиз йўқ</b>${bal > 0 ? ` (олдиндан тўланган: ${num(bal)} сўм)` : ""}`);
  L.push("", "Тўлов чекини шу ботга юборсангиз, текширилиб ҳисобга олинади.");
  return await say(L.join("\n"), true);
}

// Топшириш/қабул акти: иловадан ҳайдовчига юбориш ва «Розиман» жавобини қабул қилиш.
const ATN: Doc = { out: "Машинани топшириш акти", in: "Машинани қайтариш акти" };
async function actFind(id: string) { const { data } = await admin.from("rp_docs").select("user_id,data").eq("coll", "acts").eq("id", id).limit(1).maybeSingle(); return data; }
async function actSend(req: Request, id: string) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(jwt);
  const tgId = (u?.user?.email || "").match(/^tg(\d+)@/)?.[1];
  if (!tgId) return { error: "Кириш текширилмади, иловани қайта очинг." };
  const { data: al } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", tgId).maybeSingle();
  if (!al) return { error: "Рухсат йўқ." };
  const row = await actFind(id);
  if (!row || row.data?.void) return { error: "Акт топилмади." };
  const uid = row.user_id, a: Doc = row.data;
  const rows = await docsOf(uid, ["rentals", "drivers", "vehicles", "documents"]);
  const get = (c: string, i: string) => (rows || []).find((x: Doc) => x.coll === c && x.id === i)?.data || {};
  const r = get("rentals", a.rental), d = r.driver ? get("drivers", r.driver) : {}, v = get("vehicles", a.vehicle);
  const p9 = String(d.phone || r.phone || "").replace(/\D/g, "").slice(-9);
  if (!p9) return { error: "Ҳайдовчининг телефон рақами киритилмаган. Ҳайдовчи карточкасига телефон ёзинг." };
  const { data: tc } = await admin.from("rp_tenant_chats").select("chat_id").eq("phone9", p9).limit(1).maybeSingle();
  if (!tc) return { error: "Ҳайдовчи ҳали ботга уланмаган. Унга t.me/manzul_rentbot?start=ijarachi ҳаволасини юборинг, телефон рақамини юборсин." };
  const chat = Number(tc.chat_id);
  const docs = (rows || []).filter((x: Doc) => x.coll === "documents" && !x.data?.void && x.data?.link === "a:" + id && x.data?.asset).slice(0, 10);
  const media: Doc[] = [];
  for (const x of docs) { const { data: su } = await admin.storage.from("rp-files").createSignedUrl(`${uid}/${x.data.asset}`, 3600); if (su?.signedUrl) media.push({ type: "photo", media: su.signedUrl, caption: x.data.kind || "" }); }
  if (media.length) await tg("sendMediaGroup", { chat_id: chat, media });
  const L = [`📋 <b>${ATN[a.type] || "Акт"}</b>`, `🚗 ${esc(v.plate || "")} ${esc([v.brand, v.model].filter(Boolean).join(" "))}`, `Сана: ${dmy(a.date)}`];
  if (+a.km) L.push(`Пробег: ${num(+a.km)} км`);
  if (a.battery !== "" && a.battery != null) L.push(`Батарея / ёқилғи: ${a.battery}%`);
  L.push(`Шикастлар: ${esc(a.damage || "йўқ")}`);
  if (a.kit) L.push(`Комплект: ${esc(a.kit)}`);
  if (a.note) L.push(`Изоҳ: ${esc(a.note)}`);
  if (media.length) L.push(`Расмлар: ${media.length} та (юқорида)`);
  L.push("", "Маълумотлар тўғри бўлса «✅ Розиман» тугмасини босинг.");
  const s = await tg("sendMessage", { chat_id: chat, text: L.join("\n"), parse_mode: "HTML", reply_markup: { inline_keyboard: [[{ text: "✅ Розиман", callback_data: "act:ok:" + id }, { text: "❌ Рози эмасман", callback_data: "act:no:" + id }]] } });
  if (!s.ok) return { error: "Telegram юбормади: " + (s.description || "") };
  await admin.from("rp_docs").update({ data: { ...a, sentAt: new Date().toISOString(), sentChat: chat, ok: null } }).eq("user_id", uid).eq("coll", "acts").eq("id", id);
  return { ok: true };
}
async function actAnswer(cq: Doc) {
  const [, ans, id] = String(cq.data).split(":");
  const row = await actFind(id);
  const a: Doc | undefined = row?.data;
  if (!row || !a || Number(a.sentChat) !== Number(cq.message?.chat?.id)) { await tg("answerCallbackQuery", { callback_query_id: cq.id, text: "Акт топилмади" }); return; }
  const ok = ans === "ok";
  await admin.from("rp_docs").update({ data: { ...a, ok, okAt: new Date(Date.now() + 5 * 3600e3).toISOString() } }).eq("user_id", row.user_id).eq("coll", "acts").eq("id", id);
  await tg("answerCallbackQuery", { callback_query_id: cq.id, text: ok ? "Раҳмат, тасдиқланди" : "Админга хабар берилди" });
  await tg("editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
  await tg("sendMessage", { chat_id: cq.message.chat.id, text: ok ? "✅ Акт тасдиқланди. Раҳмат!" : "❌ Рози эмаслигингиз Админга етказилди. Сиз билан боғланишади." });
  const { data: st } = await admin.from("rp_allowed").select("tg_id,role,can_approve");
  const who = [cq.from?.first_name, cq.from?.last_name].filter(Boolean).join(" ");
  for (const x of (st || []).filter((x: Doc) => x.role === "owner" || x.can_approve)) await tg("sendMessage", { chat_id: Number(x.tg_id), text: `📋 ${ATN[a.type] || "Акт"} (${dmy(a.date)}): ҳайдовчи ${esc(who)} ${ok ? "✅ РОЗИ (Розиман)" : "❌ РОЗИ ЭМАС"}` });
}

// Квартира ижарачиси ҳисоблагич расмини изоҳ билан юборса — шартномага сақлаб, ходимларга юборади.
const METER_RE = /ҳисоблагич|хисоблагич|hisoblagich|счетчик|счётчик|schetchik|schyotchik|показани|pokazan|^\s*(свет|svet|газ|gaz|сув|suv|вода|voda|электр\S*|elektr\S*)\s*$/i;
async function meterPhoto(m: Doc, fid: string, mime: string) {
  const chat = m.chat.id;
  const { data: tc } = await admin.from("rp_tenant_chats").select("user_id,phone9").eq("chat_id", String(chat)).limit(1).maybeSingle();
  if (!tc) { await tg("sendMessage", { chat_id: chat, text: "Аввал телефон рақамингизни юборинг, кейин ҳисоблагич расмини қайта юборинг." }); return true; }
  const p9 = String(tc.phone9 || "").slice(-9), uid = tc.user_id;
  const { data: rows } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "contracts");
  const ph = (t: unknown) => String(t ?? "").replace(/\D/g, "").slice(-9);
  const C = (rows || []).filter((x: Doc) => !x.data?.void && [x.data?.phone, x.data?.phone2, x.data?.phone3, x.data?.phone4].some((t) => p9 && ph(t) === p9));
  if (!C.length) return false;
  const c = C.sort((a: Doc, b: Doc) => String(b.data.start).localeCompare(String(a.data.start)))[0];
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  let saved = false;
  if (path) { const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer()); saved = !!(await attach(uid, "c:" + c.id, "Ҳисоблагич", bytes, mime)); }
  await tg("sendMessage", { chat_id: chat, text: "📷 Ҳисоблагич расми қабул қилинди. Раҳмат! Админ кўрсаткични текшириб киритади." });
  const { data: st } = await admin.from("rp_allowed").select("tg_id,role,can_approve");
  const cap = `📷 Ҳисоблагич расми\n👤 ${esc(c.data.tenant || "")}\n${esc(String(m.caption || "").slice(0, 200))}${saved ? "\nШартнома карточкасига сақланди. Кўрсаткични иловада «Коммунал» бўлимига киритинг." : ""}`;
  for (const x of (st || []).filter((x: Doc) => x.role === "owner" || x.can_approve)) await tg("sendPhoto", { chat_id: Number(x.tg_id), photo: fid, caption: cap });
  return true;
}

// Ҳодим ботга оддий савол ёзса (машина, пул, км, ким минаяпти, ҳисобот...) — маълумотдан жавоб беради.
async function qaText(text: string): Promise<string | null> {
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || ""));
  if (!uid) return null;
  const rows = await docsOf(uid, ["vehicles", "rentals", "ops", "fines"]);
  const by = (c: string) => (rows || []).filter((x: Doc) => x.coll === c && !x.data?.void).map((x: Doc) => ({ ...x.data, id: x.id }));
  return qaAnswer(text, { vehicles: by("vehicles"), rentals: by("rentals"), ops: by("ops"), fines: by("fines"), calc: { rtotal, rentPayment } }, today());
}
async function staffQA(m: Doc): Promise<boolean> {
  let txt: string | null;
  try { txt = await qaText(String(m.text || "")); }
  catch (e) { console.error("qa", errText(e)); txt = "Ҳозир ҳисоблаб бўлмади. Бир оздан кейин қайта ёзинг."; }
  if (!txt) return false;
  await tg("sendMessage", { chat_id: m.chat.id, text: txt.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true });
  return true;
}
async function ownerData(colls: string[]) {
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || ""));
  if (!uid) return null;
  const rows = await docsOf(uid, colls);
  const by = (c: string) => (rows || []).filter((x: Doc) => x.coll === c && !x.data?.void).map((x: Doc) => ({ ...x.data, id: x.id }));
  return { uid, by };
}
// Эрталабки огоҳлантириш (cron): мой, ҳужжатлар, эҳтиёт қисмлар, штрафлар — ҳисобот олувчи ходимларга.
async function morningAlerts(dry: boolean) {
  const o = await ownerData(["vehicles", "fines"]);
  if (!o) return { error: "owner" };
  const text = qaAlerts({ vehicles: o.by("vehicles"), fines: o.by("fines") }, today());
  if (!text || dry) return { text, sent: 0 };
  const { data: st } = await admin.from("rp_allowed").select("tg_id").eq("report", true);
  let sent = 0;
  for (const x of st || []) { const r = await tg("sendMessage", { chat_id: Number(x.tg_id), text, parse_mode: "HTML" }); if (r.ok) sent++; }
  return { text, sent };
}

// Харажат чеки: ходим расмни изоҳи билан юборади («821 мой 350000»). Бот суммани топади ва «Ёзиш» тугмаси билан сўрайди.
const EXP_TYPES: [RegExp, string][] = [
  [/мой|moy|масл|maslo|oil/i, "Мой алмаштириш"], [/шина|shina|балон|balon|ballon|баллон|покрышк|резин/i, "Шина"],
  [/ёқилғи|ёкилги|yoqilg|бензин|benzin|газ|gaz|пропан|метан|metan|заправ|zapravk|зарядк|zaryad/i, "Ёқилғи"],
  [/ювиш|yuvish|мойка|moyka/i, "Ювиш"], [/запчаст|zapchast|эҳтиёт|ehtiyot|колодк|kolodk|фильтр|filtr|аккумулятор|akkumulyator/i, "Эҳтиёт қисмлар"],
  [/таъмир|ta'mir|tamir|ремонт|remont|уста|usta|кузов|kuzov|покраск|bo'yoq/i, "Таъмирлаш"],
  [/харажат|xarajat|расход|rasxod|чек|chek/i, "Бошқа"],
];
const expType = (t: string) => EXP_TYPES.find(([re]) => re.test(t))?.[1] || null;
function capAmount(t: string): number {
  const s = t.toLowerCase().replace(/(\d)[ \u00a0.,](?=\d{3}(\D|$))/g, "$1");
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(млн|mln|million|миллион)/); if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1e6);
  const k = s.match(/(\d+(?:[.,]\d+)?)\s*(минг|ming|тыс|k\b)/); if (k) return Math.round(parseFloat(k[1].replace(",", ".")) * 1e3);
  const n = [...s.matchAll(/(?<![\d])(\d{4,9})(?![\d])/g)].map((x) => +x[1]).filter((x) => x >= 1000);
  return n.length ? Math.max(...n) : 0;
}
function ocrAmount(t: string): number {
  const U = t.replace(/\u00a0/g, " ");
  const lines = U.split(/\n/);
  const pick = (l: string) => [...l.replace(/(\d)[ .,](?=\d{3}(\D|$))/g, "$1").matchAll(/(?<![\d])(\d{3,9})(?:[.,]\d{1,2})?(?![\d])/g)].map((x) => +x[1]).filter((x) => x >= 1000 && x <= 99999999);
  for (const re of [/итого|jami|жами|всего|к оплате|summa|сумма|total|to'lov|тўлов/i, /сум|so'm|sum|uzs/i]) {
    const c = lines.filter((l) => re.test(l)).flatMap(pick); if (c.length) return Math.max(...c);
  }
  return 0;
}
// Катта таъмирни инвестор ўзи тўлаган бўлса: изоҳда «инвестор» сўзи ёки карточкадаги тугма. Мухаммадали қўлидаги пулдан айрилмайди.
const INV_RE = /инвестор|investor/i;
const expKb = (id: string, inv: boolean) => ({ inline_keyboard: [[{ text: inv ? "✅ Ёзиш: инвестор тўлаган" : "✅ Ёзиш", callback_data: `ex:${inv ? "iv" : "ok"}:${id}` }, { text: "❌ Бекор", callback_data: "ex:no:" + id }], [inv ? { text: "Мухаммадали тўлаган", callback_data: "ex:ok:" + id } : { text: "💼 Инвестор тўлаган (катта таъмир)", callback_data: "ex:iv:" + id }]] });
const expPayer = (inv: boolean) => inv ? "💼 Тўлади: <b>Инвестор</b> (қўлдаги пулдан айрилмайди)" : "👤 Тўлади: Мухаммадали, ижара пулидан";
// Чексиз, матн билан: «332 таъмир 5 000 000, мотор очилди» (эга, 29.12: «tekstda yozsa ham shuni yozib saqlash kerak o'sha rasxodiga»).
// Битта машина рақами, 10 000 дан катта сумма ва харажат сўзи бўлсагина; саволлар, ижара, қарз ва жарима ўз йўлида қолади.
// Ҳисобга фақат «✅ Ёзиш» босилгач ёзилади. Ёзилган матннинг ҳаммаси изоҳида сақланади; гуруҳдаги мавзуга ва архив каналига ҳам тушади.
const TEXT_TYPES: [RegExp, string][] = [[/нотариус|notarius|ишончнома|ishonchnoma|доверен/i, "Нотариус / ишончнома"], [/суғурта|sug'?urta|осаго|osago|страхов/i, "Суғурта (ОСАГО)"], [/техкўрик|texko'?rik|техосмотр/i, "Техкўрик"], [/рўйхатдан|ro'?yxatdan|регистрац|расмийлаш|rasmiylash/i, "Рўйхатдан ўтказиш"], ...EXP_TYPES];
const SPENT = /харажат|xarajat|расход|rasxod|сарфлан|sarflan|кетди|ketdi|тўладим|to'?ladim/i, TO_INV = /инвесторга|investorga/i;
async function expenseText(m: Doc): Promise<boolean> {
  const cap = String(m.text || "").trim(), type = TEXT_TYPES.find(([re]) => re.test(cap))?.[1] || null;
  if (!(INV_RE.test(cap) || type || SPENT.test(cap)) || EXP_IN.test(cap) || TO_INV.test(cap) || /\?|қанча|канча|qancha|неча|necha|сколько/i.test(cap)) return false;
  const digs = [...new Set([...cap.matchAll(/(?<![\d ])(\d{3})(?![\d])|(?<!\d)(\d{3})(?! ?\d)/g)].map((x) => x[1] || x[2]).filter((d) => d && d !== "000"))];
  if (!digs.length) return false;
  const o = await ownerData(["vehicles"]);
  const cars = (o?.by("vehicles") || []).filter((v: Doc) => !v.void && (String(v.plate || "").replace(/\s/g, "").match(/\d{3}/g) || []).some((d: string) => digs.includes(d)));
  if (!o || cars.length !== 1) return false;
  const v = cars[0], dig = digs.find((d) => (String(v.plate || "").replace(/\s/g, "").match(/\d{3}/g) || []).includes(d))!;
  const amount = capAmount(cap.replace(new RegExp(`(?<!\\d)${dig}(?! ?\\d{3})(?!\\d)`), " "));
  if (amount < 10000) return false;
  const inv = INV_RE.test(cap), id = "px_" + crypto.randomUUID().slice(0, 8), note = cap.replace(/[ \t]+/g, " ").slice(0, 1500);
  const up = await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "pending", id, data: { kind: "expense", vehicle: v.id, type: type || "Бошқа", amount, note, date: today(), asset: "", by: String(m.from.id), chat: m.chat.id, ts: Date.now(), src: "text" } });
  if (up.error) { await tg("sendMessage", { chat_id: m.chat.id, text: "⚠️ Сақланмади. Бироздан кейин қайта ёзинг." }); return true; }
  await tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", reply_markup: expKb(id, inv), text: `🧾 <b>Харажат</b> (чексиз)\n🚗 ${esc(`${v.plate || ""} ${[v.brand, v.model].filter(Boolean).join(" ") || v.name || ""}`.trim())}\n📂 ${type || "Бошқа"}\n💰 <b>${num(amount)} сўм</b>\n📅 ${dmy(today())}\n${expPayer(inv)}\n📝 ${esc(note.slice(0, 600))}\n\nТўғри бўлса «✅ Ёзиш» ни босинг. Ёзилгач, иловада шу машинанинг харажатида, гуруҳда ва архив каналида туради.` });
  return true;
}
async function expensePhoto(m: Doc, fid: string, mime: string): Promise<boolean> {
  const cap = String(m.caption || "");
  const o = await ownerData(["vehicles"]);
  if (!o) return false;
  const V = o.by("vehicles");
  const digs = [...cap.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]);
  const cars = V.filter((v: Doc) => (String(v.plate || "").replace(/\s/g, "").match(/\d{3}/g) || []).some((d: string) => digs.includes(d)));
  const type = expType(cap);
  if (cars.length !== 1 || !type) return false;
  const v = cars[0];
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!path) return false;
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
  const capNoPlate = cap.replace(/(?<!\d)\d{3}(?!\d)/, " ");
  let amount = capAmount(capNoPlate), src = "изоҳдан";
  if (!amount) { const prep = await prepForOcr(bytes, mime); const t = await ocrText(prep.bytes, prep.mime, "2"); amount = ocrAmount(t); src = "чекдан"; await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: bytes.length, kind: "expense", t2: t.slice(0, 4000), t1: "" }); }
  const ext = /png/.test(mime) ? "png" : "jpg", aid = crypto.randomUUID();
  const up = await admin.storage.from("rp-files").upload(`${o.uid}/${aid}`, bytes, { contentType: mime || "image/jpeg", upsert: false });
  const id = "px_" + crypto.randomUUID().slice(0, 8);
  const note = cap.replace(/\s+/g, " ").trim().slice(0, 200);
  await admin.from("rp_docs").upsert({ user_id: o.uid, coll: "pending", id, data: { kind: "expense", vehicle: v.id, type, amount, note, date: today(), asset: up.error ? "" : aid, ext, by: String(m.from.id), chat: m.chat.id, ts: Date.now() } });
  const vn = `${v.plate || ""} ${[v.brand, v.model].filter(Boolean).join(" ") || v.name || ""}`.trim();
  const txt = amount
    ? `🧾 <b>Харажат</b>\n🚗 ${esc(vn)}\n📂 ${type}\n💰 <b>${num(amount)} сўм</b> (${src})\n📅 ${dmy(today())}\n${expPayer(INV_RE.test(cap))}\n📝 ${esc(note)}\n\nТўғри бўлса «✅ Ёзиш» ни босинг. Сумма нотўғри бўлса, «❌» ни босиб, суммани изоҳга ёзиб қайта юборинг.`
    : `🧾 ${esc(vn)} · ${type}\n⚠️ Суммани топа олмадим. Расмни изоҳда сумма билан қайта юборинг, масалан: «${String(v.plate || "").replace(/\D/g, "").slice(-3) || "821"} мой 350000».`;
  await tg("sendMessage", { chat_id: m.chat.id, text: txt, parse_mode: "HTML", ...(amount ? { reply_markup: expKb(id, INV_RE.test(cap)) } : {}) });
  return true;
}
// Transport гуруҳига ташланган харажат чеки («-1 885 000 2 balon orqa»): rp-group беради, машинаси мавзусидан маълум.
// Бу ерда ҳисобга ёзилмайди: «кутилмоқда» бўлади, гуруҳда «✅ Ёзиш» босилгач expenseAnswer ёзади. Сумма фақат изоҳдан олинади, чекдан тахмин қилинмайди.
const EXP_IN = /ижара|ijara|аренд|arenda|кунлик|kunlik|депозит|depozit|залог|zalog|қарз|qarz|жарима|jarima|штраф|shtraf/i;
async function groupExpense(m: Doc, x: Doc): Promise<string> {
  const pid = `px_g${String(m.chat.id).replace(/\D/g, "")}_${m.message_id}`; // бошқа гуруҳда хабар рақами такрорланади
  const cap = String(m.caption || "").replace(/\s+/g, " ").trim().slice(0, 200), plain = x.num ? cap.replace(new RegExp(`(?<![\\d ])\\s*${x.num}(?!\\d)(?! \\d{3}(?! ?\\d))`), " ") : cap;
  const type = expType(cap), amount = capAmount(plain.replace(/[−–]/g, "-"));
  if (!amount || EXP_IN.test(cap) || INV_RE.test(cap) && (!type || type === "Бошқа") || !(type && type !== "Бошқа" || /^\s*[-−–]\s?\d/.test(plain) || /харажат|xarajat|расход|rasxod/i.test(cap))) return "no";
  const { data: v } = await admin.from("rp_docs").select("id").eq("user_id", x.uid).eq("coll", "vehicles").eq("id", x.car).maybeSingle();
  if (!v) return "no";
  const { data: old } = await admin.from("rp_docs").select("data").eq("user_id", x.uid).eq("coll", "pending").eq("id", pid).maybeSingle();
  if (old) return "ok"; // қайта уриниш: иккинчи марта сўралмайди
  // Шу машинага шу сумма 5 кун ичида ёзилган ёки тасдиқ кутаётган бўлса, огоҳлантирилади
  const near = (d: string) => Math.abs(Date.parse(d) - Date.parse(x.date)) <= 5 * 864e5;
  const [a, b] = await Promise.all([admin.from("rp_docs").select("data").eq("user_id", x.uid).eq("coll", "ops").eq("data->>vehicle", x.car).eq("data->>amount", String(amount)).limit(50), admin.from("rp_docs").select("data").eq("user_id", x.uid).eq("coll", "pending").eq("data->>vehicle", x.car).eq("data->>amount", String(amount)).limit(50)]);
  if (a.error || b.error) throw a.error || b.error;
  const twin = (a.data || []).map((r: Doc) => r.data).find((o: Doc) => !o.void && o.kind === "out" && near(o.date))?.date || (b.data || []).map((r: Doc) => r.data).find((o: Doc) => o.kind === "expense" && !o.done && near(o.date))?.date || "";
  const gf = await tg("getFile", { file_id: x.fid }), path = gf?.result?.file_path as string | undefined; if (!path) throw new Error("file");
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer()), ext = /pdf/.test(x.mime) ? "pdf" : /png/.test(x.mime) ? "png" : "jpg", aid = crypto.randomUUID();
  if ((await admin.storage.from("rp-files").upload(`${x.uid}/${aid}`, bytes, { contentType: x.mime || "image/jpeg", upsert: false })).error) throw new Error("upload");
  const { error } = await admin.from("rp_docs").insert({ user_id: x.uid, coll: "pending", id: pid, data: { kind: "expense", vehicle: x.car, type: type || "Бошқа", amount, note: cap, date: x.date, asset: aid, ext, by: x.by, chat: m.chat.id, ts: Date.now(), ...(twin ? { twin } : {}) } });
  if (error) throw error;
  return "ok";
}
async function expenseAnswer(cq: Doc) {
  const [, ans, id] = String(cq.data).split(":"), grp = Number(cq.message?.chat?.id) < 0; // гуруҳда натижа хабар бўлиб ёзилмайди: чек нусхаси ўзи олинади
  if (grp) { const { data: st } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(cq.from?.id)).maybeSingle(); if (!st) { await tg("answerCallbackQuery", { callback_query_id: cq.id, text: "Рухсат йўқ", show_alert: true }); return; } }
  const { data: row } = await admin.from("rp_docs").select("user_id,data").eq("coll", "pending").eq("id", id).limit(1).maybeSingle();
  const p: Doc | undefined = row?.data;
  const done = (t: string) => tg("answerCallbackQuery", { callback_query_id: cq.id, text: t });
  await tg("editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
  if (!row || !p || p.done) { await done("Аллақачон кўриб чиқилган"); return; }
  await admin.from("rp_docs").update({ data: { ...p, done: ans } }).eq("user_id", row.user_id).eq("coll", "pending").eq("id", id);
  const inv = ans === "iv";
  if (ans !== "ok" && !inv) { await done("Бекор қилинди"); if (!grp) await tg("sendMessage", { chat_id: cq.message.chat.id, text: "❌ Харажат ёзилмади." }); return; }
  const { data: vr } = await admin.from("rp_docs").select("data").eq("user_id", row.user_id).eq("coll", "vehicles").eq("id", p.vehicle).maybeSingle();
  const b = vr?.data?.buyDate, g = b ? (Date.parse(p.date) - Date.parse(b)) / 864e5 : 99;
  const capex = g >= -5 && g <= 5;
  const opId = "bx_" + id.slice(3);
  const { data: dup } = await admin.from("rp_docs").select("id").eq("user_id", row.user_id).eq("coll", "ops").eq("id", opId).maybeSingle();
  if (!dup) await admin.from("rp_docs").insert({ user_id: row.user_id, coll: "ops", id: opId, data: { kind: "out", type: p.type, amount: p.amount, vehicle: p.vehicle, date: p.date, ts: Date.now(), note: p.note || p.type, capex, ...(inv ? { payer: "investor" } : {}), src: "bot", by: String(cq.from?.id || "") } });
  if (p.asset) await admin.from("rp_docs").upsert({ user_id: row.user_id, coll: "documents", id: p.asset, data: { link: "v:" + p.vehicle, kind: "Чек: " + p.type, name: `chek_${p.date}.${p.ext || "jpg"}`, asset: p.asset, date: p.date, ts: Date.now(), src: "bot" } });
  await done("Ёзилди");
  if (!grp) await tg("sendMessage", { chat_id: cq.message.chat.id, text: `✅ Харажат ёзилди: ${p.type}, ${num(+p.amount)} сўм${capex ? " (машина таннархига қўшилди, сотиб олинганидан 5 кун ичида)" : ""}.${inv ? " Инвестор тўлаган, қўлдаги пулдан айрилмади." : ""}${p.asset ? " Чек расми машина ҳужжатларига сақланди." : ""}` });
}

// Ижара шартномаси: иловадан PDF ҳайдовчига юборилади. Ҳайдовчи ботда тасдиқламайди (15.12), шартнома қоғозда имзоланади.
// rentAnswer фақат аввал юборилган эски хабарлардаги тугмалар учун қолди.
async function rentSend(req: Request, id: string, asset: string) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(jwt);
  const tgId = (u?.user?.email || "").match(/^tg(\d+)@/)?.[1];
  if (!tgId) return { error: "Кириш текширилмади, иловани қайта очинг." };
  const { data: al } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", tgId).maybeSingle();
  if (!al) return { error: "Рухсат йўқ." };
  const { data: row } = await admin.from("rp_docs").select("user_id,data").eq("coll", "rentals").eq("id", id).limit(1).maybeSingle();
  if (!row || row.data?.void) return { error: "Ижара топилмади." };
  const uid = row.user_id, r: Doc = row.data;
  const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["drivers", "vehicles"]);
  const get = (c: string, i: string) => (rows || []).find((x: Doc) => x.coll === c && x.id === i)?.data || {};
  const d = r.driver ? get("drivers", r.driver) : {}, v = get("vehicles", r.vehicle);
  const p9 = String(d.phone || r.phone || "").replace(/\D/g, "").slice(-9);
  if (!p9) return { error: "Ҳайдовчининг телефон рақами киритилмаган. Ҳайдовчи карточкасига телефон ёзинг." };
  const { data: tc } = await admin.from("rp_tenant_chats").select("chat_id").eq("phone9", p9).limit(1).maybeSingle();
  if (!tc) return { error: "Ҳайдовчи ҳали ботга уланмаган. Унга t.me/manzul_rentbot?start=ijarachi ҳаволасини юборинг, телефон рақамини юборсин." };
  const chat = Number(tc.chat_id);
  const { data: file } = await admin.storage.from("rp-files").download(`${uid}/${asset}`);
  if (!file) return { error: "PDF топилмади." };
  const fd = new FormData();
  fd.append("chat_id", String(chat));
  fd.append("caption", `📄 Автомобиль ижара шартномаси · ${v.plate || ""}`);
  fd.append("document", new Blob([await file.arrayBuffer()], { type: "application/pdf" }), `shartnoma_${String(v.plate || "").replace(/\s/g, "")}.pdf`);
  const sd = await (await fetch(`https://api.telegram.org/bot${await token()}/sendDocument`, { method: "POST", body: fd })).json().catch(() => ({}));
  if (!sd.ok) return { error: "Telegram юбормади: " + (sd.description || "") };
  const L = [`📄 <b>Ижара шартномаси</b>`, `🚗 ${esc(v.plate || "")} ${esc([v.brand, v.model].filter(Boolean).join(" ") || v.name || "")}`, `📅 ${dmy(r.from)} дан`, r.daily ? `💰 Кунлик тўлов: ${num(+r.daily)} сўм` : "", (+r.depositUsd || +r.deposit) ? `🔒 Залог: ${[+r.depositUsd ? "$ " + (+r.depositUsd).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "", +r.deposit ? num(+r.deposit) + " сўм" : ""].filter(Boolean).join(" + ")}` : "", "", "Шартнома билан танишиб чиқинг."].filter((x) => x !== "");
  const s = await tg("sendMessage", { chat_id: chat, text: L.join("\n"), parse_mode: "HTML", reply_markup: DKB });
  if (!s.ok) return { error: "Telegram юбормади: " + (s.description || "") };
  await admin.from("rp_docs").update({ data: { ...r, signSentAt: new Date().toISOString(), signChat: chat } }).eq("user_id", uid).eq("coll", "rentals").eq("id", id);
  return { ok: true };
}
async function rentAnswer(cq: Doc) {
  const [, ans, id] = String(cq.data).split(":");
  const { data: row } = await admin.from("rp_docs").select("user_id,data").eq("coll", "rentals").eq("id", id).limit(1).maybeSingle();
  const r: Doc | undefined = row?.data;
  if (!row || !r || Number(r.signChat) !== Number(cq.message?.chat?.id)) { await tg("answerCallbackQuery", { callback_query_id: cq.id, text: "Шартнома топилмади" }); return; }
  const ok = ans === "ok";
  await admin.from("rp_docs").update({ data: { ...r, signOk: ok, signAt: new Date(Date.now() + 5 * 3600e3).toISOString() } }).eq("user_id", row.user_id).eq("coll", "rentals").eq("id", id);
  await tg("answerCallbackQuery", { callback_query_id: cq.id, text: ok ? "Раҳмат, тасдиқланди" : "Админга хабар берилди" });
  await tg("editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
  await tg("sendMessage", { chat_id: cq.message.chat.id, text: ok ? "✅ Шартнома тасдиқланди. Раҳмат!" : "❌ Рози эмаслигингиз Админга етказилди. Сиз билан боғланишади." });
  const { data: st } = await admin.from("rp_allowed").select("tg_id,role,can_approve");
  const who = [cq.from?.first_name, cq.from?.last_name].filter(Boolean).join(" ");
  for (const x of (st || []).filter((x: Doc) => x.role === "owner" || x.can_approve)) await tg("sendMessage", { chat_id: Number(x.tg_id), text: `📄 Ижара шартномаси (${esc(r.tenant || "")}, ${dmy(r.from)} дан): ҳайдовчи ${esc(who)} ${ok ? "✅ РОЗИ (Розиман)" : "❌ РОЗИ ЭМАС"}` });
}

// Ҳайдовчи машинани қабул қилганда ёки қайтарганда 4 томондан расм юборади. Расмлар эга ва тасдиқлаш ҳуқуқи бор ходимларга боради, иловага ўзи ёзилмайди.
const CAR_IN = /^(🚗\s*)?машинани\s+қабул\s+қилдим$/i, CAR_OUT = /^(↩️?\s*)?машинани\s+қайтараман$/i, CAR_CANCEL = /^(❌\s*)?бекор\s+қилиш$/i;
const SIDES = ["олд томонини", "орқа томонини", "чап томонини", "ўнг томонини"];
const CAR_TTL = 3 * 3600e3;
async function carState(chat: number): Promise<Doc | null> {
  try { const v = JSON.parse((await cfg("car:" + chat)) || "null"); return v && Date.now() - (+v.ts || 0) < CAR_TTL ? v : null; } catch { return null; }
}
const carSave = (chat: number, v: Doc | null) => admin.from("rp_config").upsert({ key: "car:" + chat, value: v ? JSON.stringify(v) : "" });
async function carWho(chat: number): Promise<{ name: string; car: string } | null> {
  const { data: tc } = await admin.from("rp_tenant_chats").select("user_id,phone9").eq("chat_id", String(chat)).limit(1).maybeSingle();
  if (!tc) return null;
  const p9 = String(tc.phone9 || "").slice(-9), td = today();
  const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", tc.user_id).in("coll", ["drivers", "rentals", "vehicles"]);
  const by = (c: string) => (rows || []).filter((x: Doc) => x.coll === c && !x.data?.void).map((x: Doc) => ({ ...x.data, id: x.id }));
  const ph = (t: unknown) => String(t ?? "").replace(/\D/g, "").slice(-9);
  const D = by("drivers").filter((d: Doc) => p9 && ph(d.phone) === p9);
  const dIds = new Set(D.map((d: Doc) => d.id));
  const R = by("rentals").filter((r: Doc) => dIds.has(r.driver) || (p9 && ph(r.phone) === p9));
  const V: Doc = Object.fromEntries(by("vehicles").map((v: Doc) => [v.id, v]));
  const open = R.filter((r: Doc) => !r.end || r.end >= td).sort((a: Doc, b: Doc) => String(b.from).localeCompare(String(a.from)));
  const car = [...new Set((open.length ? open : R.sort((a: Doc, b: Doc) => String(b.from).localeCompare(String(a.from))).slice(0, 1)).map((r: Doc) => { const v = V[r.vehicle] || {}; return [v.plate, [v.brand, v.model].filter(Boolean).join(" ") || v.name].filter(Boolean).join(" "); }).filter(Boolean))].join(", ");
  return { name: D[0]?.name || open[0]?.tenant || R[0]?.tenant || "", car };
}
async function carStart(m: Doc, type: "in" | "out") {
  const chat = m.chat.id;
  const who = await carWho(chat);
  if (!who) { await tg("sendMessage", { chat_id: chat, text: "Аввал телефон рақамингизни юборинг: /start босинг." }); return; }
  await carSave(chat, { type, files: [], ts: Date.now() });
  await tg("sendMessage", { chat_id: chat, reply_markup: { keyboard: [[{ text: "❌ Бекор қилиш" }]], resize_keyboard: true, is_persistent: true },
    text: `📷 ${type === "in" ? "Машинани қабул қилиш" : "Машинани қайтариш"}: машинани 4 томондан расмга олиб юборинг (олди, орқаси, чап ва ўнг томони).\n\n1/4: машинанинг ${SIDES[0]} расмга олиб юборинг.` });
}
async function carPhoto(m: Doc, st: Doc) {
  const chat = m.chat.id;
  const f = m.photo ? { t: "photo", id: [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id } : { t: "document", id: m.document.file_id };
  const files: Doc[] = [...(st.files || []), f];
  if (files.length < 4) {
    await carSave(chat, { ...st, files, ts: Date.now() });
    await tg("sendMessage", { chat_id: chat, text: `✅ ${files.length}/4 қабул қилинди.\n${files.length + 1}/4: машинанинг ${SIDES[files.length]} расмга олиб юборинг.` });
    return;
  }
  await carSave(chat, null);
  const who = await carWho(chat) || { name: "", car: "" };
  const tgName = [m.from?.first_name, m.from?.last_name].filter(Boolean).join(" ");
  const now = new Date(Date.now() + 5 * 3600e3).toISOString();
  const cap = [st.type === "in" ? "🚗 <b>Ҳайдовчи машинани қабул қилди</b>" : "↩️ <b>Ҳайдовчи машинани қайтарди</b>",
    `👤 ${esc(who.name || tgName || "—")}${who.name && tgName ? ` (Telegram: ${esc(tgName)})` : ""}`,
    who.car ? `🚘 ${esc(who.car)}` : "", `🕒 ${dmy(now.slice(0, 10))} ${now.slice(11, 16)}`,
    "📷 4 томондан расм: олди, орқаси, чап ва ўнг томони.", "Иловага ўзингиз киритасиз."].filter(Boolean).join("\n");
  const same = files.every((x) => x.t === files[0].t);
  const { data: stf } = await admin.from("rp_allowed").select("tg_id,role,can_approve");
  let n = 0;
  for (const x of (stf || []).filter((x: Doc) => x.role === "owner" || x.can_approve)) {
    const to = Number(x.tg_id);
    if (same) { const r = await tg("sendMediaGroup", { chat_id: to, media: files.map((y, i) => ({ type: y.t, media: y.id, ...(i === 0 ? { caption: cap, parse_mode: "HTML" } : {}) })) }); if (r?.ok) n++; }
    else { const r = await tg("sendMessage", { chat_id: to, text: cap, parse_mode: "HTML" }); for (const y of files) await tg(y.t === "photo" ? "sendPhoto" : "sendDocument", { chat_id: to, [y.t]: y.id }); if (r?.ok) n++; }
  }
  await tg("sendMessage", { chat_id: chat, reply_markup: DKB, text: n ? "✅ 4 та расм юборилди. Раҳмат!" : "Расмларни юбориб бўлмади. Бироздан кейин қайта уриниб кўринг." });
}

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
// Архив каналини улаш: rp_config "arch_chan" = {id, title, by, at}. Синов хабари каналга ёзилади.
async function archChannel(m: Doc): Promise<void> {
  const ch = m.forward_origin?.chat || m.forward_from_chat || {}, id = Number(ch.id) || 0, title = String(ch.title || "").slice(0, 120);
  const say = (text: string) => tgRaw("sendMessage", { chat_id: m.chat.id, text });
  if (!id) { await say("Канал рақамини ўқиб бўлмади. Каналдаги бирор хабарни қайта forward қилинг."); return; }
  const me = await tgRaw("getMe", {}), cm = me.ok ? await tgRaw("getChatMember", { chat_id: id, user_id: me.result.id }) : { ok: false };
  if (!cm.ok || cm.result?.status !== "administrator" || !cm.result?.can_post_messages) {
    await say(`«${title}» каналида бот хабар ёза оладиган админ эмас. Каналда ботни админ қилиб, «Отправка публикаций»ни ёқинг ва яна forward қилинг.`); return;
  }
  const t = await tgRaw("sendMessage", { chat_id: id, text: "✅ Rental Pro архиви шу каналга уланди. Чек ва файллар нусхаси шу ерга тушади.", disable_notification: true });
  if (!t.ok) { await say(`«${title}» каналига синов хабарини ёзиб бўлмади. Бот админлигини текширинг.`); return; }
  await admin.from("rp_config").upsert({ key: "arch_chan", value: JSON.stringify({ id, title, by: String(m.from.id), at: new Date().toISOString(), test: t.result?.message_id || 0, del: !!cm.result?.can_delete_messages }) });
  await say(`✅ «${title}» канали архив сифатида уланди. Каналга синов хабари ёзилди.`);
}
const scoped = <T>(fn: () => Promise<T>): Promise<T> => SENDER.run(qNew(), async () => { const r = await fn(); await qFlush(); groupPing(); return r; });
Deno.serve((req) => scoped(() => handle(req)));
// 44-иш: ходим ташлаган файллар навбати. Калити rp_config «bot_inbox», ўчиқ бўлса ҳеч нарса ўзгармайди.
const inbox = makeInbox({
  admin, tg: tgRaw, token, uid: async (from: string) => { const { data: ow } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle(); return await uidOf(String(ow?.tg_id || from)); },
  pdfText, prep: prepForOcr, ocr: ocrRead, self: SELF_FN, region: REGION, scope: scoped,
  bot: (raw: string, secret: string) => fetch(BOT_FN, { method: "POST", headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret }, body: raw }),
  route: (upd: Doc, box: InBox, secret: string) => { const c = SENDER.getStore(); if (c) c.box = box; return route(upd, JSON.stringify(upd), secret, false); },
});
// Transport гуруҳи (rp-group): чек, харажат ёки ҳужжат келгач, гуруҳдаги нусхаси дарров чиқсин. Жавоби кутилмайди, хатоси ботга таъсир қилмайди.
function groupPing() {
  const c = SENDER.getStore(); if (!c?.ping) return;
  const p = fetch(GROUP_FN, { method: "POST", headers: { "content-type": "application/json", "x-region": REGION, "x-telegram-bot-api-secret-token": c.ping }, body: '{"ping":true}' }).then((r) => r.body?.cancel()).catch(() => {});
  // deno-lint-ignore no-explicit-any
  (globalThis as any).EdgeRuntime?.waitUntil?.(p);
}
// Гуруҳ хабари ва «gp:» тугмаси. true = rp-group ҳал қилди; хато бўлса ёки у ҳали ўрнатилмаган бўлса, аввалги йўл ишлайди
// Бирданига юзлаб хабар ташланганда битта узилиш хабарни йўқотмасин: яна бир марта уринилади. null = rp-group жавоб бермади
async function groupTry(raw: string, secret: string): Promise<boolean | null> {
  for (let i = 0; i < 2; i++) {
    try { const r = await fetch(GROUP_FN, { method: "POST", headers: { "content-type": "application/json", "x-region": REGION, "x-telegram-bot-api-secret-token": secret }, body: raw }); if (r.ok) return (await r.json().catch(() => ({}))).handled === true; await r.body?.cancel(); } catch { /* */ }
    if (!i) await new Promise((r) => setTimeout(r, 700));
  }
  return null;
}
let SEC = "";
async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let raw = "", secret = "";
  try {
    if (req.headers.get("x-cron-secret")) {
      if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
      const b = await req.json().catch(() => ({}));
      if (b.job === "setup") {
        const ws = await cfg("webhook_secret");
        const info = await tg("getWebhookInfo", {});
        // База Мумбайда (ap-south-1): Telegram шу ердан чақирсин, ҳар сўров қитъадан ошиб юрмасин (25.12)
        const url = (b.target === "hook" ? HOOK_FN : SELF_FN) + "?forceFunctionRegion=" + REGION;
        const a = await tg("setWebhook", { url, secret_token: ws, allowed_updates: info?.result?.allowed_updates?.length ? info.result.allowed_updates : ["message", "callback_query"] });
        return Response.json({ ok: a.ok, url });
      }
      if (b.job === "balance") return Response.json({ text: await balance(0, { user_id: b.user_id, phone9: b.phone9 }) });
      if (b.job === "inbox") return Response.json(await inbox.due(await cfg("webhook_secret")));
      if (b.job === "alerts") return Response.json(await morningAlerts(!!b.dry));
      if (b.job === "qa") return Response.json({ text: await qaText(String(b.text || "")) });
      if (b.job === "refill") return Response.json(await refillDrivers(!!b.apply, !!b.fix));
      if (b.job === "parse") return Response.json(parseDriverDoc(String(b.text || ""), !!b.hint));
      if (b.job === "photocap") return Response.json({ photo: isPhotoCap(String(b.text || "")) });
      return Response.json({ error: "job" }, { status: 400 });
    }
    if (!req.headers.get("x-telegram-bot-api-secret-token") && /^Bearer /i.test(req.headers.get("authorization") || "")) {
      const b = await req.json().catch(() => ({}));
      if (b.job === "actsend") return Response.json(await actSend(req, String(b.id || "")), { headers: CORS });
      if (b.job === "rentsend") return Response.json(await rentSend(req, String(b.id || ""), String(b.asset || "")), { headers: CORS });
      return Response.json({ error: "job" }, { status: 400, headers: CORS });
    }
    // Калит хотирада туради: ҳар хабарда базадан сўралмайди. Мос келмаса, янгидан ўқилади
    const got = req.headers.get("x-telegram-bot-api-secret-token");
    if (!SEC || got !== SEC) SEC = await cfg("webhook_secret");
    secret = SEC;
    if (!secret || got !== secret) return new Response("forbidden", { status: 403 });
    const iid = req.headers.get("x-inbox");
    if (iid) return await inbox.accept(iid, secret);
    raw = await req.text();
    let upd: Doc = {};
    try { upd = JSON.parse(raw); } catch { /* */ }
    delete upd.rp; // фақат навбатнинг ўзи қўяди
    // Гуруҳ карточкасидаги тугма: бошқа ҳеч нарса текширилмасдан rp-group га берилади, тез очилсин
    if (/^gp:/.test(String(upd.callback_query?.data || ""))) { await groupTry(raw, secret); return new Response("ok"); }
    const inGroup = !!upd.message?.chat?.type && upd.message.chat.type !== "private", back = !!req.headers.get("x-group-done"); // back: файлни rp-group ўқиб, шу ерга қайтарган
    if (inGroup && back && upd.expense) return Response.json({ expense: await groupExpense(upd.message, upd.expense) });
    if (inGroup && !back) {
      const h = await groupTry(raw, secret); if (h) return new Response("ok");
      if (h === null && Date.now() / 1000 - (+upd.message.date || 0) < 600) return new Response("retry", { status: 503 }); // Telegram шу хабарни ўзи қайта юборади
    }
    if (!inGroup) await noticeFileIngress(upd.message); // before queue/OCR, authenticated webhook only
    if (!inGroup && await inbox.take(upd, secret)) return new Response("ok");
    return await route(upd, raw, secret, back);
  } catch (e) { console.error("hook2", e); }
  return await pass(raw, secret);
}
async function pass(raw: string, secret: string): Promise<Response> {
  const box = !!SENDER.getStore()?.box;
  try { const r = await forward(raw, secret); return new Response(await r.text(), { status: r.status }); } catch (e) { console.error("fwd", e); return new Response(box ? "error" : "ok", { status: box ? 502 : 200 }); }
}
async function route(upd: Doc, raw: string, secret: string, back: boolean): Promise<Response> {
  const box = SENDER.getStore()?.box;
  try {
    await qWho(upd.message?.from || upd.callback_query?.from);
    {const ctx=SENDER.getStore();if(ctx)ctx.noticeSource=privateDocSource(upd.message||upd.callback_query?.message,upd.message?.from||upd.callback_query?.from);}
    if (!back && (upd.message?.photo || upd.message?.document) || /^(rc|ex|fp):/.test(String(upd.callback_query?.data || ""))) { const c = SENDER.getStore(); if (c) c.ping = secret; }
    if (upd.callback_query && /^chg:[yn]:/.test(String(upd.callback_query.data || ""))) { await answerChange(admin, tg, upd.callback_query); return new Response("ok"); } // бор маълумотни алмаштириш саволи (_shared/change.js)
    if (upd.callback_query && /^act:(ok|no):/.test(String(upd.callback_query.data || ""))) { await actAnswer(upd.callback_query); return new Response("ok"); }
    if (upd.callback_query && /^rent:(ok|no):/.test(String(upd.callback_query.data || ""))) { await rentAnswer(upd.callback_query); return new Response("ok"); }
    if (upd.callback_query && /^ex:(ok|iv|no):/.test(String(upd.callback_query.data || ""))) { await expenseAnswer(upd.callback_query); return new Response("ok"); }
    if (upd.callback_query && /^who:(d|c|k):/.test(String(upd.callback_query.data || ""))) { await whoAnswer(upd.callback_query); return new Response("ok"); }
    const m = upd.message;
    if (await qGate(m)) return new Response("ok");
    // Архив канали (25.12): эга каналдаги бирор хабарни ботга forward қилса, бот шу канални архив сифатида эслаб қолади.
    // Фақат эга, фақат шахсий чатда, фақат бот каналда хабар ёза оладиган админ бўлса. Бошқа ҳеч нарсага тегмайди.
    if (m?.chat?.type === "private" && m.from?.id && (m.forward_origin?.type === "channel" || m.forward_from_chat?.type === "channel")) {
      const { data: al } = await admin.from("rp_allowed").select("role").eq("tg_id", String(m.from.id)).maybeSingle();
      if (al?.role === "owner") { await archChannel(m); return new Response("ok"); }
    }
    if (m?.text && m.chat?.type === "private" && /^\/?(ҳисоблагич|хисоблагич|hisoblagich|счетчик|счётчик)$/i.test(String(m.text).trim())) {
      await tg("sendMessage", { chat_id: m.chat.id, text: "📷 Ҳисоблагич (свет, газ, сув) расмини олинг ва изоҳга «ҳисоблагич» ёки «свет» / «газ» / «сув» деб ёзиб юборинг. Рақамлар аниқ кўринсин." });
      return new Response("ok");
    }
    if (m?.text && /^(💰\s*)?\/?(balans|баланс|balance|qarzim|қарзим)(@\w+)?(\s|$)/i.test(String(m.text).trim()) && m.chat?.type === "private") {
      const { data: st } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(m.from?.id)).maybeSingle();
      if (!st) { await balance(m.chat.id, undefined, m.message_id); return new Response("ok"); }
    }
    // Ҳайдовчи: машинани қабул қилиш / қайтариш (4 томондан расм)
    if (m?.chat?.type === "private" && m.from?.id) {
      const tx = String(m.text || "").trim();
      if (CAR_IN.test(tx) || CAR_OUT.test(tx)) { await carStart(m, CAR_IN.test(tx) ? "in" : "out"); return new Response("ok"); }
      const carImg = !!(m.photo || (m.document && /^image\//.test(m.document.mime_type || "")));
      if (CAR_CANCEL.test(tx) || carImg) {
        const st = await carState(m.chat.id);
        if (st && CAR_CANCEL.test(tx)) { await carSave(m.chat.id, null); await tg("sendMessage", { chat_id: m.chat.id, reply_markup: DKB, text: "Бекор қилинди." }); return new Response("ok"); }
        if (st && carImg) { await carPhoto(m, st); return new Response("ok"); }
      }
    }
    // Ходимларнинг яширин тугмалари (26.12): матни ботга (rp-bot) ўтади, харажат ёки савол деб ўқилмайди
    const STAFF_BTN = /^(📊 Excel ҳозир|📋 Бугунги ҳисобот|⚠️ Қарздорлар|💾 Захира нусха|🔗 Ижарачи ҳаволаси|🕓 Ким ўзгартирди|✖️ Ёпиш)$/;
    if (m?.text && m.chat?.type === "private" && !String(m.text).trim().startsWith("/") && !m.reply_to_message && !STAFF_BTN.test(String(m.text).trim())) {
      const { data: st1 } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(m.from?.id)).maybeSingle();
      if (st1 && await expenseText(m)) return new Response("ok");
      if (st1 && await staffQA(m)) return new Response("ok");
    }
    const isImg = !!m && (m.photo || (m.document && /^image\//.test(m.document.mime_type || "")));
    // ҳайдовчининг юз расми: «фото Исм» — карточка тепасига
    if (isImg && m.from?.id && m.chat?.type === "private" && isPhotoCap(String(m.caption || ""))) {
      const { data: alp } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(m.from.id)).maybeSingle();
      if (alp && (alp.role === "owner" || alp.can_approve)) { await driverPhoto(m).catch((e) => console.error("photo", e)); return new Response("ok"); }
    }
    if (isImg && m.from?.id && m.chat?.type === "private" && METER_RE.test(String(m.caption || ""))) {
      const { data: st0 } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(m.from.id)).maybeSingle();
      if (!st0) {
        const fid = m.photo ? [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id : m.document.file_id;
        if (await meterPhoto(m, fid, m.photo ? "image/jpeg" : (m.document.mime_type || "image/jpeg"))) return new Response("ok");
      }
    }
    if (isImg && m.from?.id && m.chat?.type === "private" && expType(String(m.caption || "")) && /(?<!\d)\d{3}(?!\d)/.test(String(m.caption || "")) && !CAP_HINT.test(String(m.caption || ""))) {
      const { data: sx } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(m.from.id)).maybeSingle();
      if (sx) {
        const fid = m.photo ? [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id : m.document.file_id;
        if (await expensePhoto(m, fid, m.photo ? "image/jpeg" : (m.document.mime_type || "image/jpeg"))) return new Response("ok");
      }
    }
    // PDF ҳам ҳайдовчи ҳужжати бўлиши мумкин (паспорт, гувоҳнома)
    const isPdf = !!m?.document && (m.document.mime_type === "application/pdf" || /\.pdf$/i.test(m.document.file_name || ""));
    if ((isImg || isPdf) && m.from?.id && !VEH_CAP.test(String(m.caption || ""))) {
      const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(m.from.id)).maybeSingle();
      if (al && (al.role === "owner" || al.can_approve)) {
        const hint = CAP_HINT.test(String(m.caption || ""));
        let fid = "", mime = "image/jpeg";
        if (m.photo) { const ps = [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)); fid = ps[ps.length - 1].file_id; }
        else { fid = m.document.file_id; mime = isPdf ? "application/pdf" : (m.document.mime_type || mime); }
        const rd = box ? await box.read(fid, mime) : null; // навбатда: файл бир марта ўқилади, ўқилмаса қайта уринилади
        const gf = rd ? null : await tg("getFile", { file_id: fid });
        const path = gf?.result?.file_path as string | undefined;
        if (rd || path) {
          const orig = rd ? rd.orig : new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
          const prep = rd ? { bytes: orig, mime } : await prepForOcr(orig, mime);
          const ocr1 = () => rd ? rd.one() : ocrText(prep.bytes, prep.mime, "1");
          const big = isPdf && orig.length > 1000000; // OCR лимити 1 МБ
          let t2 = rd ? rd.t2 : big ? (await pdfText(orig, await cfg("webhook_secret"))).text : await ocrText(prep.bytes, prep.mime, "2");
          const paper = !hint && !!docType(t2); // ишончнома, лицензия, жавобгарлик, полис: ичида одам исми ва ЖШШИР бор, лекин ҳайдовчининг ҳужжати эмас
          let p = paper ? null : parseDriverDoc(t2, hint);
          if (!p && !paper && !big && (hint || !t2.trim())) { const t1 = await ocr1(); if (t1.trim()) { const p1 = parseDriverDoc(t1, hint); if (p1) { p = p1; t2 = t1; } else if (!t2.trim()) t2 = t1; } }
          // гувоҳнома ёки паспорт рақами ўқилмаган бўлса, иккинчи усул билан яна ўқиб, етишмаганини тўлдирамиз
          let t1x = "";
          if (p && !big && ((p.kind === "lic" && !p.license) || (p.kind === "id" && !p.passport))) {
            t1x = await ocr1();
            const p1 = t1x.trim() ? parseDriverDoc(t1x, hint) : null;
            if (p1 && p1.kind === p.kind) for (const k of Object.keys(p1)) if (!p[k] && p1[k]) p[k] = p1[k];
          }
          if (p || hint) {
            const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
            const uid = await uidOf(String(own?.tg_id || m.from.id));
            if (uid) {
              await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: orig.length, kind: "driverdoc:" + (p ? p.kind : "hint-unread"), t2: t2.slice(0, 4000), t1: t1x.slice(0, 4000) });
              if (p?.kind === "licback") await saveBack(uid, m.chat.id, p, orig, mime, String(m.from.id));
              else if (p && p.kind === "id" && !DRV_CAP.test(String(m.caption || ""))) {
                // паспорт / ID: изоҳда «квартира» бўлса тўғри шартномага, акс ҳолда «ҳайдовчи ёки квартира?» деб сўрайди
                if (APT_CAP.test(String(m.caption || ""))) { const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10); if (!(await saveTenantDoc(uid, m.chat.id, p, orig, mime))) { await admin.from("rp_config").upsert({ key: "pend:" + id, value: JSON.stringify({ p, fid, mime, chat: m.chat.id, from: String(m.from.id), ts: Date.now() }) }); await tenantOrPick(uid, m.chat.id, id, p, orig, mime); } }
                else if (SENDER.getStore()?.group) await saveDriver(uid, m.chat.id, p, orig, mime, String(m.from.id)); // гуруҳда сўралмайди: ҳайдовчи
                else await askWho(m.chat.id, String(m.from.id), p, fid, mime);
              }
              else if (p) await saveDriver(uid, m.chat.id, p, orig, mime, String(m.from.id));
              else {
                // матн ўқилмади: изоҳдаги исм бўйича ҳайдовчи карточкасига сақлаймиз
                const cap = String(m.caption || ""), kind = capKind(cap);
                const { d, many } = await driverByCaption(uid, cap);
                const at = d ? await attach(uid, "d:" + d.id, kind, orig, mime) : false;
                if (d && at) await tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: at === "dup" ? `📎 <b>${esc(d.data.name)}</b> карточкасида бу ҳужжат («${esc(kind)}») аллақачон бор, қайта сақланмади.\nЧек ёки тўлов сифатида ёзилмади.` : `📎 Ҳужжат матнини ўқий олмадим, лекин изоҳдаги исм бўйича <b>${esc(d.data.name)}</b> карточкасига сақладим («${esc(kind)}»).\nЧек ёки тўлов сифатида ёзилмади.` });
                else await tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: `🪪 Изоҳга кўра бу шахсий ҳужжат, лекин матнини ўқий олмадим. Чек ёки тўлов сифатида ёзилмади.\n${many.length ? "Изоҳдаги исм бир нечта ҳайдовчига мос келди: " + many.slice(0, 5).map((r: Doc) => esc(r.data.name)).join(", ") + ". Тўлиқроқ исм ёзиб қайта юборинг." : big ? "PDF 1 МБ дан катта. Изоҳга ҳайдовчининг исмини ёзиб (масалан «Дамир паспорт») қайта юборинг, карточкасига сақлайман." : "Изоҳга ҳайдовчининг исмини ёзиб (масалан «Дамир паспорт») қайта юборинг, карточкасига сақлайман. Ёки ёруғроқ жойда қайта суратга олинг."}` });
              }
              return new Response("ok");
            }
          }
        }
      }
    }
  } catch (e) { if (e instanceof InRetry) throw e; console.error("hook2", e); }
  return await pass(box ? box.wrap(upd) : raw, secret);
}
