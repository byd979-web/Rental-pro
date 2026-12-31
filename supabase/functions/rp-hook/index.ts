// Telegram webhook олдинги қатлам: бош админ юборган расм ва PDF дан (1) штраф скриншоти, (2) суғурта/ОСАГО/техкўрик ҳужжати, (3) «Signal» дастури скриншоти («244 кун»), (4) автомобиль техпаспортини (олд ва орқа томони) ўзи ёзади.
// Ҳар бир ҳужжат (Signal скриншотидан ташқари) автонинг карточкасига (Ҳужжатлар) ҳам сақланади. Бошқа ҳамма нарса ўзгармасдан rp-bot га узатилади.
// v15: ҳамма суғурта полислари (ОСАГО, КАСКО) → «Суғурта» (insuranceUntil). Техпаспорт орқа томони VIN бўйича уланади.
// v16: орқа томонда қийин ўқилса ўнг ярмини кесиб қайта ўқийди; VIN ўқилмаса яқинда юборилган олд томон автосига сақлайди.
// v17: техпаспортдан ТўЛИҚ маълумот: эгасининг Ф.И.Ш. (owner), ранги, манзили, ПИНФЛ, берилган/тугаш санаси, двигател, ёқилғи, қувват, вазн, ўринлар; авто аввал бор бўлса бўш майдонларни тўлдиради.
// v18: олд томондаги сўз (масалан «AVTOMOTOTRANSPORT») VIN деб олинмайди; номда марка икки марта ёзилмайди («Byd Byd E2» → «Byd E2»);
//      карточкадаги нотўғри VIN орқа томон уланишига халақит бермайди; олд томонни қайта юборса орқа томон унга уланади.
// v19: штрафда чегирма ҳисоби (1–15 кун 50%, 16–30 кун 70%, кейин 100%, қарор санасидан) хабарда кўрсатилади;
//      ҳайдовчи аниқ топилмаса (шу санада ижара йўқ ёки бир нечта) штраф needsCheck:true билан сақланади, ҳайдовчини иловада эгаси танлайди.
// v20: рухсат берилган ходимлар (can_approve) юборган ҳужжат ҳам худди бош админникидек ишланади ва бош ҳисобга ёзилади.
// {job:"setup"} (x-cron-secret) вебхукни шу функцияга қаратади.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { ACTOR, actorFetch, wrapServe } from "../_shared/actor.js";
import { AsyncLocalStorage } from "node:async_hooks";
import { docType, docUntil, isPaper } from "../_shared/doctype.js";
import { pdfJpeg, pdfText } from "../_shared/pdf.js";
import { split as chgSplit, askChange, answerChange } from "../_shared/change.js";
import { PK, applyPermit } from "../_shared/permit.js";
import { article, fineType, saveBotDocument, privateDocSource, noticeStoredDocument } from "../_shared/docname.js";

const BASE = Deno.env.get("SUPABASE_URL")!;
const BOT_FN = `${BASE}/functions/v1/rp-bot`, HOOK_FN = `${BASE}/functions/v1/rp-hook`;
const admin = createClient(BASE, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { global: { fetch: actorFetch() }, auth: { persistSession: false, autoRefreshToken: false } });
wrapServe(); // 🕓 ким ўзгартирди
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const money = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const plusDays = (n: number) => new Date(Date.parse(today() + "T00:00:00Z") + n * 86400e3).toISOString().slice(0, 10);
async function cfg(key: string) { const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle(); return data?.value || ""; }
let tok = "";
async function token() { if (tok) return tok; tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || ""; return tok; }
async function tgRaw(method: string, body: Doc) {
  const r = await fetch(`https://api.telegram.org/bot${await token()}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({}));
}
type QCtx = { from: string; group: string; thread: number; msgs: { method: string; body: Doc }[]; saved: boolean; byName: string; noticeSource?: {actor:string;mid:number}|null };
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
// Мавзу → машина: гуруҳ мавзусига техпаспорт ташланса, шу мавзу ўша машинаники деб эслаб қолинади
async function topicRemember(uid: string, plate: string) {
  const c = SENDER.getStore();
  if (!c?.group || !c.thread) return;
  const v = (await userDocs(uid, ["vehicles"]))("vehicles").find((x) => normPlate(x.plate) === normPlate(plate));
  if (v) await admin.from("rp_config").upsert({ key: `topic:${c.group}:${c.thread}`, value: v.id });
}
// Гуруҳ: изоҳдаги давлат рақами ёки мавзу бўйича машинани топиб, файлни ўша машина карточкасига сақлайди
async function groupAttach(uid: string, chat: number, caption: string, orig: Uint8Array, mime: string, kind = "Ҳужжат", till = "", text = ""): Promise<boolean> {
  const c = SENDER.getStore();
  if (!c?.group && !isPaper(kind)) return false; // ботнинг ўзига юборилган ишончнома, лицензия ва жавобгарликда ҳам изоҳдаги рақам ишлайди
  const cars = (await userDocs(uid, ["vehicles"]))("vehicles").filter((x) => !x.void);
  const digs = [...caption.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]);
  let car: Doc | undefined;
  if (digs.length) { const hit = cars.filter((x) => (normPlate(x.plate).match(/\d{3}/g) || []).some((d: string) => digs.includes(d))); if (hit.length === 1) car = hit[0]; }
  if (!car && c?.group && c.thread) { const { data } = await admin.from("rp_config").select("value").eq("key", `topic:${c.group}:${c.thread}`).maybeSingle(); if (data?.value) car = cars.find((x) => x.id === String(data.value)); }
  if (!car) return false;
  return !!(await attachToCar(uid, chat, String(car.plate || ""), "", kind, orig, mime, till, isPaper(kind) ? text : ""));
}

const RU_M: Record<string, string> = { января: "01", февраля: "02", марта: "03", апреля: "04", мая: "05", июня: "06", июля: "07", августа: "08", сентября: "09", октября: "10", ноября: "11", декабря: "12" };
const CYR2LAT: Record<string, string> = { "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "У": "Y", "Х": "X" };
// Ўзбекча E-jarima иловаси: «220 000 UZS», «9 dekabr 2026», рақам «A 332 QC» (вилоят кодисиз ўқилиши мумкин)
const UZ_M: Record<string, string> = { yanvar: "01", fevral: "02", mart: "03", aprel: "04", may: "05", iyun: "06", iyul: "07", avgust: "08", sentabr: "09", sentyabr: "09", oktabr: "10", oktyabr: "10", noyabr: "11", dekabr: "12" };
// Расм аниқ жарима саҳифаси: маълумоти тўлиқ ўқилмаса ҳам тўлов чеки деб олинмайди
const looksFine = (raw: string) => /Qoidabuzarlik\s+(sanasi|tavsifi|manzili)|Описание\s+нарушения/i.test(String(raw || "")) || isDecision(raw) || fuzzyFine(raw);
// Road24 / my.gov.uz: «Jarima solish to'g'risidagi qaror» (ЙҲХХ қарори). Ичида машина рақами ва «transport vositasi» бор: техпаспорт деб олинмайди (26.12, 285).
function isDecision(raw: string): boolean {
  const t = String(raw || "").replace(/\s+/g, " ");
  return [/jarima\s+solish\s+to.?g.?ri?sidagi\s+qaror/i, /jarima\s+belgilansin/i, /QAROR\s+QILAMAN/i, /постановлени[ея]\s+о\s+наложении\s+штрафа/i, /штраф\s+в\s+размере/i].filter((x) => x.test(t)).length >= 1 && /jarima|штраф/i.test(t);
}
// Telegram сиққан узун скриншотда сўзлар бузилиб ўқилади («Galdabuzorlii», «Cheginna», «Shiknyat gilish»): камида 2 та жарима белгиси керак.
// Тўлов чекида (муваффақиятли, успешно) бу қоида ишламайди.
const PAID_RE = /muvaffaq|муваффақ|успешно|amalga oshirildi/i;
function fuzzyFine(raw: string): boolean {
  const t = String(raw || "");
  if (PAID_RE.test(t)) return false;
  const strong = [/dabuz[ao][rn]/i, /\bSB ?\d{11}\b/, /воситалари|айдо[вз]чи|катталикда|чорраха/i, /Shi[kc]\w{0,2}[yn]?[ao]t\s+[gq]i?lish/i].filter((x) => x.test(t)).length;
  const weak = [/\bche[gn]\w*m[ae]\b/i, /[bt]afa[il]l?|atafsil/i, /YHXX/i].filter((x) => x.test(t)).length;
  return strong >= 2 || (strong === 1 && weak >= 1);
}
// 17-иш: MIB иловасининг русча экрани («Стоимость штрафа … К оплате»). Унда машина рақами ва сана йўқ: ёзиб бўлмайди, лекин чек ҳам эмас.
function mibFine(raw: string): { amount: number; pay: number; ref: string } | null {
  const t = String(raw || "").replace(/\s+/g, " "), S = "(\\d{1,3}(?: \\d{3})+|\\d{4,8}) ?(?:сум|сўм|so'm|som|uzs)";
  const a = t.match(new RegExp("Стоимость штрафа:? ?" + S, "i")), b = t.match(new RegExp("К оплате:? ?" + S, "i"));
  if (!a || !b || PAID_RE.test(t)) return null;
  return { amount: +a[1].replace(/ /g, ""), pay: +b[1].replace(/ /g, ""), ref: (t.match(/\b[A-Z]{2}\d{11,12}\b/) || [""])[0] };
}
const normPlate = (s: unknown) => String(s || "").toUpperCase().replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]).replace(/[^A-Z0-9]/g, "");
function parseFine(raw: string) {
  const t = String(raw || "").replace(/\s+/g, " ");
  if (!/Сумма штрафа|Постановлени|Номер инвойса|Госномер|жарима|jarima|Qoidabuzarlik/i.test(t) && !fuzzyFine(t)) return null;
  const dec = isDecision(t);
  const uz = !dec && !PAID_RE.test(t) && (/Qoidabuzarlik/i.test(t) || fuzzyFine(t));
  const tl = (uz ? t.replace(/\bUZS\b/gi, " ; ") : t).toUpperCase().replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]);
  // ўзбекча саҳифада Q/O/D ҳарфи «0» бўлиб ўқилиши мумкин (332 0C): fullPlate рўйхатдаги рақам билан тўғрилайди
  const pm = tl.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/) || (uz && (tl.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z0]{2})\b/) || tl.match(/\b([A-Z]) ?(\d{3}) ?([A-Z0]{2})\b/))) || tl.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/);
  if (!pm) return null;
  const plate = pm.slice(1).join("");
  if (dec) return decisionFine(t, plate);
  const am = [...t.matchAll(/(?<!\d)(\d{1,3}(?: \d{3})+|\d{4,8}) ?(?:сум|сўм|so'm|som)/gi)].map((x) => +x[1].replace(/ /g, "")).filter((n) => n >= 1000);
  let uzHalf = 0, pair = false;
  if (uz) for (const x of t.matchAll(/(?<!\d)(\d{1,3}(?: \d{3})+|\d{4,8}) ?UZS(?: (\d{1,3}(?: \d{3})+)(?!\d))?/gi)) {
    const a = +x[1].replace(/ /g, ""), b = +(x[2] || "").replace(/ /g, "");
    if (a >= 1000) am.push(a);
    if (b > a && b <= a * 2) { am.push(b); pair = true; if (b === a * 2) uzHalf = a; } // чегирмали нарх ёнидаги чизилган тўлиқ сумма
  }
  if (!am.length) return null;
  let date = "";
  const d1 = t.match(/(\d{1,2}) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря) (\d{4})/i);
  if (d1) date = `${d1[3]}-${RU_M[d1[2].toLowerCase()]}-${d1[1].padStart(2, "0")}`;
  else { const d2 = t.match(/(\d{2})\.(\d{2})\.(\d{4})/); if (d2) date = `${d2[3]}-${d2[2]}-${d2[1]}`; }
  const d3 = uz && !d1 ? t.match(new RegExp("(\\d{1,2})[ -](" + Object.keys(UZ_M).join("|") + ") (\\d{4})", "i")) : null;
  if (d3) date = `${d3[3]}-${UZ_M[d3[2].toLowerCase()]}-${d3[1].padStart(2, "0")}`;
  const paid = uz ? /to.?langan/i.test(t) && !/to.?lanmagan/i.test(t) : /оплачено/i.test(t) && !/не оплачено|неоплачено/i.test(t);
  const ref = (t.match(/\b\d{14}\b/) || (uz && t.match(/\b[A-Z]{2}\d{11,12}\b/)) || [""])[0];
  const art = (t.match(/(\d{3,4}, часть \d+)/) || ["", ""])[1];
  const desc = ((t.match(/Описание нарушения (.*?)(?: Подробнее|$)/i) || (uz && t.match(/Qoidabuzarlik tavsifi (.*?)(?: Batafsil| Qoidabuzarlik|$)/i)) || [])[1] || "").slice(0, 90);
  // v265: чекда «50%» бўлса, ундаги сумма — чегирмали (ҳозир тўланадиган) сумма. Тўлиқ жарима = 2 баравари (эгасининг қоидаси, 20.12).
  // Чекда тўлиқ сумма ҳам бўлса (иккаласи), каттаси тўлиқ жарима деб олинади.
  const mx = Math.max(...am), half = /(?<!\d)50 ?(%|foiz|фоиз)/i.test(t) && !am.some((a) => a * 2 === mx);
  // 30% чегирмали нархнинг ўзи ўқилса, тўлиқ сумма = нарх / 0,7
  const third = uz && !half && !uzHalf && new Set(am).size === 1 && /(?<!\d)30 ?%/.test(t);
  // sure: ўзбекча саҳифада чегирма белгиси ёки иккала сумма ўқилган, яъни тўлиқ сумма аниқ
  return { plate, uz, sure: half || third || pair, amount: half ? mx * 2 : third ? Math.round(mx / 0.7) : mx, shown: half ? mx : uzHalf, date, paid, ref, place: [art ? "ст. " + art : "", desc].filter(Boolean).join(": "), sysAt: "", dec: false, vtype: fineType(desc), vdate: "" };
}
// Қарорда сумма «440.000 ( to'rt yuz qirq ming so'm )» ва «Pul miqdori 440,000» бўлиб ёзилади. Энг кўп учраган сумма олинади (OCR битта нусхада адашиши мумкин).
// Сана: «2026-yil 26-dekabr» (ҳодиса куни), бўлмаса тепадаги «26.12.2026». Туғилган сана (19xx) олинмайди.
// v332 (эга 29.12): «(hodisa tizimga kelib tushgan vaqti: 2026-12-16 02:23:53)» — чегирма шу пайтдан 15/30 сутка. Тошкент вақти.
// Қарор санасидан 30 кун олдин ёки 1 кундан кейин бўлса (OCR хатоси), олинмайди.
function sysAtOf(t: string, date: string): string {
  const m = String(t || "").replace(/\s+/g, " ").match(/kelib\s*tushgan\s*vaqti\s*[:;.]?\s*(20\d{2})[-.](\d{2})[-.](\d{2})\s*[T ]?\s*(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/i);
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31 || +m[4] > 23 || +m[5] > 59) return "";
  const v = `${m[1]}-${m[2]}-${m[3]}T${m[4].padStart(2, "0")}:${m[5]}:${m[6] || "00"}+05:00`, ms = Date.parse(v);
  if (isNaN(ms)) return "";
  if (date) { const d = Date.parse(date + "T00:00:00+05:00"); if (!isNaN(d) && (ms < d - 30 * 864e5 || ms > d + 2 * 864e5)) return ""; }
  return v;
}
function decisionFine(t: string, plate: string) {
  const cand: number[] = [];
  for (const x of t.matchAll(/(?<![\d.,])(\d{1,3}(?:[ .,]\d{3})+)(?![\d])(?=\s*\()/g)) cand.push(+x[1].replace(/[ .,]/g, ""));
  for (const x of t.matchAll(/(?:miqdor|migdo|miqdo)\w*\s*:?\s*(\d{1,3}(?:[ .,]\d{3})+)(?![\d])/gi)) cand.push(+x[1].replace(/[ .,]/g, ""));
  for (const x of t.matchAll(/(?<![\d.,])(\d{1,3}(?:[ .,]\d{3})+)(?![\d])\s*(?:сум|сўм|so.?m|som)\b/gi)) cand.push(+x[1].replace(/[ .,]/g, ""));
  const ok = cand.filter((n) => n >= 1000 && n <= 100000000), cnt = new Map<number, number>();
  for (const n of ok) cnt.set(n, (cnt.get(n) || 0) + 1);
  const best = [...cnt.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
  if (!best) return null;
  // Қарор санаси (эга: кунлар қарор санасидан): тепадаги «26.12.2026», ўқилмаса ҳодиса куни «2026-yil 26-dekabr»
  let date = "";
  const d5 = t.match(/(\d{2})[.,](\d{2})[.,](20\d{2})/), d4 = t.match(new RegExp("(20\\d{2})-yil (\\d{1,2})-(" + Object.keys(UZ_M).join("|") + ")", "i"));
  // Ҳодиса (қоидабузарлик) куни: ўша куни ҳайдаган ҳайдовчига ёзилади (эга, 29.12: «O'sha kuni kim mingan bo'lsa, shunga yozilishi kerak»)
  const vdate = d4 ? `${d4[1]}-${UZ_M[d4[3].toLowerCase()]}-${d4[2].padStart(2, "0")}` : "";
  if (d5 && +d5[2] >= 1 && +d5[2] <= 12) date = `${d5[3]}-${d5[2]}-${d5[1]}`;
  else if (vdate) date = vdate;
  const ref = (t.match(/\b[A-Z]{2}\d{11,12}\b/) || t.match(/\b\d{14}\b/) || [""])[0];
  // «1284 moddasi» = 128⁴-модда (юқори индекс оддий рақам бўлиб ўқилади): аввал «284» деб ёзиларди (29.12)
  const art = (t.match(/(?<!\d)(\d{2,4})\W{0,3}\s*moddas\w*\s*(\d)\s*-\s*qism/i) || []) as string[];
  const paid = /to.?langan/i.test(t) && !/to.?lanmagan/i.test(t);
  return { plate, uz: false, sure: true, amount: best[0], shown: 0, date, paid, ref, place: art[1] ? `MJtK ${article(art[1])}-модда ${art[2]}-қисм` : "", sysAt: sysAtOf(t, date), dec: true, vtype: fineType(t), vdate: vdate && vdate <= date ? vdate : "" };
}

// Техпаспорт расмидан маълумот (иловадаги vdoc.js нинг нусхаси)
const BR = ["CHEVROLET", "DAEWOO", "RAVON", "KIA", "HYUNDAI", "TOYOTA", "LADA", "VAZ", "ISUZU", "BYD", "CHERY", "HAVAL", "JETOUR", "GEELY", "CHANGAN", "FORD", "HONDA", "NISSAN", "MERCEDES", "BMW", "AUDI", "VOLKSWAGEN", "LEXUS", "MAZDA", "MITSUBISHI", "RENAULT", "SKODA", "SUZUKI", "PEUGEOT", "OPEL", "TESLA", "JAC", "FAW", "GAZ", "UAZ", "LIFAN", "DONGFENG", "FOTON", "HOWO", "MAN", "SCANIA", "VOLVO", "HONGQI"];
const MODELS = ["NEXIA", "LACETTI", "GENTRA", "COBALT", "SPARK", "MATIZ", "DAMAS", "LABO", "TRACKER", "ONIX", "MALIBU", "EQUINOX", "TAHOE", "TRAVERSE", "CAPTIVA", "EPICA", "ORLANDO", "TRAILBLAZER", "MONZA", "ACCENT", "ELANTRA", "SONATA", "TUCSON", "CERATO", "RIO", "SPORTAGE", "CAMRY", "COROLLA", "GRANTA", "VESTA", "NIVA"];
const cap = (s: string) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_a, b, c) => b + c.toUpperCase());
// VIN: 17 белги (I, O, Q йўқ). OCR кўпинча O→0, I→1 хато қилади — тузатиб текширамиз
// v21: VIN назорат рақами (9-белги). Хитой (L...) ва Америка (1–5...) автоларида у шарт: мос келмаса VIN хато ўқилган ҳисобланади ва ёзилмайди.
const VIN_W = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const VIN_V = (c: string) => /\d/.test(c) ? +c : "12345678_12345_7_923456789"["ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(c)];
function vinCD(v: string) { let t = 0; for (let i = 0; i < 17; i++) t += +VIN_V(v[i]) * VIN_W[i]; const r = t % 11; return r === 10 ? "X" : String(r); }
const vinCDok = (v: string) => /^[A-HJ-NPR-Z0-9]{17}$/.test(v) && v[8] === vinCD(v);
const vinStrict = (v: string) => /^[L1-5]/.test(v);
function vinCands(upperFlat: string): string[] {
  const noSp = upperFlat.replace(/[^A-Z0-9 ]/g, " ");
  const digits = (x: string) => (x.match(/\d/g) || []).length;
  const out: string[] = [];
  for (const x of noSp.match(/[A-HJ-NPR-Z0-9]{17}/g) || []) if (/[A-Z]/.test(x) && digits(x) >= 4) out.push(x);
  for (const tk of noSp.match(/[A-Z0-9]{17}/g) || []) {
    if (digits(tk) < 4) continue; // оддий сўз (масалан «AVTOMOTOTRANSPORT») VIN эмас
    const f = tk.replace(/[OQ]/g, "0").replace(/I/g, "1");
    if (/[A-Z]/.test(f) && /\d/.test(f) && /^[A-HJ-NPR-Z0-9]{17}$/.test(f)) out.push(f);
  }
  return [...new Set(out)];
}
// Аввал назорат рақами тўғри келганини олади; қатъий (L, 1–5) VIN тўғри келмаса — ҳеч нарса қайтармайди
function findVin(upperFlat: string): string {
  const c = vinCands(upperFlat);
  return c.find(vinCDok) || c.find((x) => !vinStrict(x)) || "";
}
// VIN бор эди-ю, ишончли ўқилмадими
const vinUnclear = (upperFlat: string) => !findVin(upperFlat) && vinCands(upperFlat).length > 0;
// Карточкадаги VIN ҳақиқийми (17 белги ва камида 6 та рақам); эски хато ўқилган сўзлар ҳисобга олинмайди
// Шакли VIN га ўхшайдими (эски хато ўқилган сўзларни тозалаш учун; назорат рақамисиз)
const vinShape = (v: unknown) => { const x = String(v || "").toUpperCase(); return /^[A-HJ-NPR-Z0-9]{17}$/.test(x) && (x.match(/\d/g) || []).length >= 6; };
const vinOk = (v: unknown) => { const x = String(v || "").toUpperCase(); return /^[A-HJ-NPR-Z0-9]{17}$/.test(x) && (x.match(/\d/g) || []).length >= 6 && vinCDok(x); };
// «Byd Byd E2» → «Byd E2»
const dedupName = (n: unknown) => String(n || "").replace(/^(\S+)(\s+\1)+(?=\s|$)/i, "$1");
// Рақамланган қатор («4. …») ни матндан олади
function numLine(raw: string, n: number): string {
  const U = String(raw || "").toUpperCase().replace(/[‘’`´]/g, "'");
  const re = new RegExp("(?:^|\\n)[ \\t]*" + n + "[ \\t]?\\.[ \\t]*[-–]?[ \\t]*([^\\n]+)", "g");
  const out: string[] = [];
  for (const m of U.matchAll(re)) out.push(m[1].trim());
  return out.join("\u0001");
}
const cleanTxt = (s: string) => s.replace(/[^A-Z0-9' .\-"«»,]/g, " ").replace(/\s+/g, " ").trim();
const LABEL_RE = /MANZIL|ADDRESS|АДРЕС|RANGI|COLOUR|EGASI|OWNER|MODEL|DAVLAT|BERILGAN|STIR|JSH/;
function firstGood(raw: string, n: number, ok: (s: string) => boolean): string {
  for (const c of numLine(raw, n).split("\u0001")) { const s = cleanTxt(c); if (s && ok(s)) return s; }
  return "";
}
function parseVehicle(text: string) {
  const flat = String(text || "").toUpperCase().replace(/[‘’`´]/g, "'").replace(/\s+/g, " ");
  const out: Doc = {};
  let m = flat.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/);
  if (m) out.plate = `${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
  else { m = flat.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/); if (m) out.plate = `${m[1]} ${m[2]} ${m[3]}`; }
  const vn = findVin(flat); if (vn) { out.vin = vn; if (!vinCDok(vn)) out.vinWarn = true; } else if (vinUnclear(flat)) out.vinUnclear = true;
  const dated = flat.replace(/\d{1,2}[./-]\d{1,2}[./-]\d{4}/g, " ");
  const cy = new Date().getFullYear() + 1;
  const lab = dated.match(/(?:YILI|YIL|ГОД|ВЫПУСК\w*|ISHLAB\s*CHIQ\w*)\D{0,25}((?:19|20)\d{2})\b/);
  const any = [...dated.matchAll(/\b((?:19[89]\d|20[0-3]\d))\b/g)].map((x) => +x[1]).filter((y) => y <= cy);
  if (lab && +lab[1] <= cy) out.year = +lab[1]; else if (any.length) out.year = any[0];
  const toks = flat.replace(/[^A-Z0-9' -]/g, " ").split(/\s+/).filter(Boolean);
  const bi = toks.findIndex((t) => BR.includes(t));
  if (bi >= 0) {
    const rest: string[] = [];
    for (let j = bi + 1; j < toks.length && rest.length < 2; j++) { const t = toks[j]; if (t === toks[bi] && !rest.length) continue; if ((/^[A-Z][A-Z0-9-]{1,}$/.test(t) || /^\d{1,2}$/.test(t)) && !/^(DAVLAT|RAQAMI|MODEL|MARKA|RANGI|YILI)$/.test(t)) rest.push(t); else break; }
    out.name = cap([toks[bi], ...rest].join(" "));
  } else {
    const mi = toks.findIndex((t) => MODELS.includes(t));
    if (mi >= 0) out.name = cap(toks.slice(mi, mi + 2).filter((t, k) => k === 0 || /^[A-Z0-9-]{1,4}$/.test(t)).join(" "));
  }
  const rest2 = flat.replace(out.plate || "§", "").replace(out.vin || "§", "");
  const tp = rest2.match(/\b([A-Z]{3}) ?(\d{7})\b/) || rest2.match(/\b([A-Z]{2}) ?(\d{7})\b/); if (tp) out.techpass = tp[1] + " " + tp[2];
  const isDoc = /TEXPASPORT|TECHPASSPORT|ТЕХПАСПОРТ|ТЕХНИЧЕСКИЙ ПАСПОРТ|VIN|КУЗОВ|KUZOV|TRANSPORT VOSITASI/.test(flat) || /AVTOMOTOTRANSPORT|TRANSPORT VOSITAS|VEHICLE LICEN/.test(flat);
  // Тўлиқ маълумот: 2-модел, 3-ранги, 4-эгаси (Ф.И.Ш.), 5-манзил, 6-берилган/муддат, 8-ПИНФЛ/СТИР
  const mf = firstGood(text, 2, (s) => s.length >= 4 && !LABEL_RE.test(s) && !/^\d/.test(s)); if (mf) out.modelFull = mf;
  // Ном 2-қатордан (модель) олинади: марка такрорланмайди, бошқа қатордаги сўз (масалан вилоят номи) қўшилмайди
  if (mf) { const mt = mf.split(" "); const b2 = mt.findIndex((t) => BR.includes(t)); if (b2 >= 0) { const r2: string[] = []; for (const t of mt.slice(b2 + 1)) { if (r2.length >= 2) break; if (t === mt[b2] || t === "EV") continue; if (/^[A-Z][A-Z0-9-]{1,}$/.test(t) || /^\d{1,2}$/.test(t)) r2.push(t); else break; } out.name = cap([mt[b2], ...r2].join(" ")); } }
  const col = firstGood(text, 3, (s) => /^[A-Z' ]{3,30}$/.test(s) && !LABEL_RE.test(s)); if (col) out.color = cap(col);
  const own = firstGood(text, 4, (s) => s.length >= 5 && !LABEL_RE.test(s) && !/\d{2}\.\d{2}\.\d{4}/.test(s) && /[A-Z]{3}/.test(s)); if (own) out.owner = cap(own);
  const U5 = String(text || "").toUpperCase().replace(/[‘’`´]/g, "'");
  const a5 = U5.match(/(?:^|\n)[ \t]*5[ \t]?\.[ \t]*([\s\S]*?)(?=\n[ \t]*6[ \t]?\.|$)/);
  if (a5) { const ad = cleanTxt(a5[1].replace(/\n/g, " ")); if (ad.length >= 8 && !/MANZILI|ADDRESS|АДРЕС/.test(ad.slice(0, 12))) out.ownerAddress = cap(ad.slice(0, 160)); }
  const d6 = U5.match(/(?:^|\n)[ \t]*6[ \t]?\.[ \t]*(\d{2})[.,](\d{2})[.,](\d{4})[\s\S]{0,40}?(\d{2})[.,](\d{2})[.,](\d{4})/);
  if (d6) { out.techIssued = `${d6[3]}-${d6[2]}-${d6[1]}`; out.techUntil = `${d6[6]}-${d6[5]}-${d6[4]}`; }
  const pf = U5.match(/(?:^|\n)[ \t]*8[ \t]?\.[ \t]*(\d{9,14})/) || U5.match(/\b(\d{14})\b/); if (pf) out.ownerPinfl = pf[1];
  return out.plate && (out.vin || out.techpass || isDoc) && !/\d ?(СУМ|СЎМ|SO'M)\b/.test(flat) ? out : null;
}
// Техпаспортнинг орқа томони: рақам йўқ, лекин VIN / кузов / двигател матнлари бор
const BACK_RE = /KUZOV|SHASSI|DVIGATEL|НОМЕР КУЗОВА|НОМЕР ДВИГАТЕЛЯ|ISHLAB CH|ГОД ВЫПУСКА|ALOHIDA BELGILAR|YUKSIZ VAZNI|TO'LA VAZNI|MASS OF THE VEHICLE|ENGINE NUMBER/;
const backFlat = (raw: string) => String(raw || "").toUpperCase().replace(/[‘’`´]/g, "'").replace(/\s+/g, " ");
function looksBack(raw: string) { const f = backFlat(raw); return BACK_RE.test(f) && !/\d ?(СУМ|СЎМ|SO'M)\b/.test(f); }
function parseTechBack(raw: string) {
  const flat = backFlat(raw);
  if (!BACK_RE.test(flat)) return null;
  if (/\d ?(СУМ|СЎМ|SO'M)\b/.test(flat)) return null;
  const vin = findVin(flat); const vinBad = !vin && vinUnclear(flat);
  // техпаспорт рақами: 3 ҳарф + 7 рақам (масалан AAF 1234567); бошқа шаклдагиси олинмайди
  const tps = [...flat.matchAll(/\b([A-Z]{3}) ?(\d{7})\b/g)].filter((x) => x[0].replace(/ /g, "") !== vin && !vin.includes(x[1] + x[2]));
  const tp = tps[0];
  const techpass = tp ? tp[1] + " " + tp[2] : "";
  const dated = flat.replace(/\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4}/g, " ");
  const cy = new Date().getFullYear() + 1;
  const ym = dated.match(/(?:^|\D)((?:19[89]\d|20[0-3]\d))(?=\D)/);
  if (!vin && !techpass) return null;
  const kg = (s: string) => { const x = s.match(/(\d[\d ]{2,6})[.,]\d{2}/) || s.match(/\b(\d{3,5})\b/); return x ? +x[1].replace(/ /g, "") : 0; };
  const typ = firstGood(raw, 10, (s) => /^[A-Z' ]{3,30}$/.test(s) && !LABEL_RE.test(s));
  const eng = firstGood(raw, 14, (s) => /^[A-Z0-9]{6,20}$/.test(s.replace(/ /g, "")) && /\d/.test(s)).replace(/ /g, "");
  const pow = firstGood(raw, 15, (s) => /^\d{2,4}$/.test(s));
  const fuel = firstGood(raw, 16, (s) => /^[A-Z' ]{3,20}$/.test(s));
  const seats = firstGood(raw, 17, (s) => /^\d{1,2}$/.test(s));
  const m12 = firstGood(raw, 12, (s) => kg(s) >= 500), m13 = firstGood(raw, 13, (s) => kg(s) >= 300);
  const yr9 = firstGood(raw, 9, (s) => /^(19[89]\d|20[0-3]\d)$/.test(s));
  const year = yr9 ? +yr9 : (ym && +ym[1] <= cy ? +ym[1] : 0);
  return { vin, vinBad, techpass, year, bodyType: typ ? cap(typ) : "", engine: eng, power: pow, fuel: fuel ? cap(fuel) : "", seats, massFull: m12 ? kg(m12) : 0, massEmpty: m13 ? kg(m13) : 0 };
}

// «Signal» дастури скриншоти: «244 кун Суғурта», «2216 кун Техкўрик», «Тонировка муддати ўтган» → кунни бугунга қўшиб санани ҳисоблайди
function parseSignal(raw: string) {
  const flat = String(raw || "").toUpperCase().replace(/[‘’`´ʻʼ]/g, "'").replace(/\s+/g, " ");
  const LB: [string, RegExp][] = [["insuranceUntil", /SUG'?URTA|SUG'?U?RTA/], ["inspectionUntil", /TEXKO'?RIK|TEXKORIK|TEXOSMOTR/], ["tintUntil", /TONIROVKA|TONIROVK|TONIROV/]];
  const found = LB.map(([k, re]) => ({ k, i: flat.search(re), re })).filter((x) => x.i >= 0);
  if (found.length < 2 || !/KUN|MUDDATI/.test(flat)) return null;
  const tl = flat.replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]);
  const pm = tl.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/) || tl.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/);
  if (!pm) return null;
  const plate = pm.slice(1).join("");
  const res: Record<string, number | "exp"> = {};
  for (const f of found) {
    const a = flat.match(new RegExp("(\\d{1,5}) ?KUN\\s*" + f.re.source));
    if (a) { res[f.k] = +a[1]; continue; }
    if (new RegExp(f.re.source + "\\s*(?:MUDDATI|\\d{1,5} ?KUN)").test(flat)) { const b = flat.match(new RegExp(f.re.source + "\\s*(\\d{1,5}) ?KUN")); res[f.k] = b ? +b[1] : "exp"; }
  }
  const missing = found.filter((f) => !(f.k in res));
  if (missing.length) {
    const toks = [...flat.matchAll(/(\d{1,5}) ?KUN|MUDDATI O'?T?GAN/g)].map((x) => (x[1] ? +x[1] : "exp") as number | "exp");
    const ordered = [...found].sort((a, b) => a.i - b.i);
    if (toks.length === ordered.length) ordered.forEach((f, n) => { if (!(f.k in res)) res[f.k] = toks[n]; });
  }
  if (!Object.keys(res).length) return null;
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(res)) fields[k] = v === "exp" ? plusDays(-1) : plusDays(v);
  const veh = parseVehicle(raw) || {};
  const tp = tl.match(/\b([A-Z]{3}) ?(\d{7})\b/);
  return { plate, fields, expired: Object.entries(res).filter(([, v]) => v === "exp").map(([k]) => k), name: veh.name || "", techpass: tp ? tp[1] + " " + tp[2] : veh.techpass || "", year: veh.year };
}

// Суғурта / ОСАГО / техкўрик ҳужжати: тури, санаси ва муддатидан тугашини ўзи ҳисоблайди
const addMonths = (d: string, n: number) => { const x = new Date(d + "T00:00:00Z"); x.setUTCMonth(x.getUTCMonth() + n); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
const MN = (s: string) => { const p = s.slice(0, 3); const m: Record<string, number> = { ЯНВ: 1, YAN: 1, ФЕВ: 2, FEV: 2, МАР: 3, MAR: 3, АПР: 4, APR: 4, МАЙ: 5, МАЯ: 5, MAY: 5, АВГ: 8, AVG: 8, СЕН: 9, SEN: 9, ОКТ: 10, OKT: 10, НОЯ: 11, NOY: 11, ДЕК: 12, DEK: 12 }; if (p === "ИЮН" || /^[IL]YUN/.test(s)) return 6; if (p === "ИЮЛ" || /^[IL]YUL/.test(s)) return 7; return m[p] || 0; };
// 30.12: русча ва кирилл ойлар ҳам («Августа», «Декабр»): \w кирилл ҳарфни билмайди. Қўштирноқ «<11>» бўлиб, «Iyul» эса «lyul» бўлиб ўқилиши мумкин
const MONTH_RE = /[«"“<]?\s*(\d{1,2})\s*[»"”>]?\s*((?:ЯНВ|ФЕВ|МАР|АПР|МАЙ|МАЯ|ИЮН|ИЮЛ|АВГ|СЕН|ОКТ|НОЯ|ДЕК)[А-ЯЁ]*|(?:YAN|FEV|MART|APR|MAY|[IL]YUN|[IL]YUL|AVG|SEN|OKT|NOY|DEK)\w*)[^\p{L}\d]{0,3}(\d{4})/gu;
function parsePolicy(raw: string) {
  const flat0 = String(raw || "").toUpperCase().replace(/[‘’`´ʻʼ]/g, "'").replace(/\s+/g, " ");
  if (/ТЕХНИЧЕСКИЙ ПАСПОРТ|TEXNIK PASPORT|TECHPASSPORT|TEXPASPORT|ТЕХПАСПОРТ|DAVLAT RAQAM BELGISI/.test(flat0) && !/SUG'URTA POLISI|СТРАХОВОЙ ПОЛИС|OSAGO/.test(flat0)) return null;
  const flat = flat0.replace(/(?<=\d[./-]?)[OО](?=[./-]?\d)|(?<=\d)[OО](?=\d)/g, "0").replace(/(?<=\d)[IL](?=[./-]?\d)/g, "1");
  const kind = /ТЕХНИЧЕСК\w* ОСМОТР|ТЕХОСМОТР|ДИАГНОСТИЧЕСК\w* КАРТ|ТЕХНИК\w* К[ЎУ]РИК|ТЕХКЎРИК|КЎРИК|TEXNIK K[O'Ő]*RIK|KO'RIK|TEXOSMOTR/.test(flat) ? "inspectionUntil"
    : /ОСАГО|OSAGO|ГРАЖДАНСК\w+ ОТВЕТСТВЕНН|FUQAROLIK|ЖАВОБГАРЛИК|МАЖБУРИЙ|MAJBURIY|СТРАХОВ|STRAXOV|SUG'URTA|СУҒУРТА|СУГУРТА|КАСКО|KASKO|ПОЛИС|POLIS|ПОЛИСИ|E-OSGO|OSGO/.test(flat) ? "insuranceUntil" : null;
  if (!kind) return null;
  const tl = flat.replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]);
  const pm = tl.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/) || tl.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/);
  const plate = pm ? pm.slice(1).join("") : "";
  const dts: string[] = [];
  for (const x of flat.matchAll(/(\d{2})[./-](\d{2})[./-](\d{4})/g)) { const y = +x[3]; if (y >= 2020 && y <= 2045 && +x[2] >= 1 && +x[2] <= 12 && +x[1] >= 1 && +x[1] <= 31) dts.push(`${x[3]}-${x[2]}-${x[1]}`); }
  for (const x of flat.matchAll(/(\d{4})-(\d{2})-(\d{2})/g)) { const y = +x[1]; if (y >= 2020 && y <= 2045) dts.push(x[0]); }
  for (const x of flat.matchAll(MONTH_RE)) { const mo = MN(x[2]); const y = +x[3]; if (mo && y >= 2020 && y <= 2045 && +x[1] >= 1 && +x[1] <= 31) dts.push(`${x[3]}-${String(mo).padStart(2, "0")}-${x[1].padStart(2, "0")}`); }
  const dates = [...new Set(dts)].sort();
  const lab = flat.match(/(?:\bПО\b|\bДО\b|GACHA|ГАЧА|ГАЧ|ДЕЙСТВУЕТ ДО|СРОК ДЕЙСТВИЯ[^0-9]{0,30}ПО)\W{0,6}(\d{2})[./-](\d{2})[./-](\d{4})/);
  const tm = flat.match(/(\d{1,2}) ?(МЕСЯЦ\w*|МЕС\b|OY\b|ОЙ\b|OYLIK|ГОД\w*|ЛЕТ\b|YIL\w*|ЙИЛ\w*)/);
  let months = 0;
  if (tm) { months = +tm[1]; if (/ГОД|ЛЕТ|YIL|ЙИЛ/.test(tm[2])) months *= 12; if (months < 1 || months > 60) months = 0; }
  else if (/\b1 ?ГОД|ГОДОВ|BIR YIL|1 ?ЙИЛ/.test(flat)) months = 12;
  let until = "", note = "", guess = false;
  if (lab) until = `${lab[3]}-${lab[2]}-${lab[1]}`;
  else if (dates.length >= 2) until = dates[dates.length - 1];
  else if (dates.length === 1) {
    const d = dates[0];
    if (months) { until = addMonths(d, months); note = `бошланиш ${dmy(d)} + ${months} ой`; }
    else if (d <= today()) { until = addMonths(d, 12); note = `бошланиш ${dmy(d)} + 12 ой (тахминий)`; guess = true; }
    else until = d;
  }
  return { kind, plate, until, note, guess, flat: tl };
}

async function ocrText(bytes: Uint8Array, mime: string, engine = "2"): Promise<string> {
  const key = Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld";
  const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
  const fd = new FormData();
  fd.append("apikey", key); fd.append("OCREngine", engine); fd.append("scale", "true"); fd.append("isOverlayRequired", "false"); fd.append("filetype", ext);
  fd.append("file", new Blob([bytes], { type: ext === "pdf" ? "application/pdf" : (mime || "image/jpeg") }), `check.${ext}`);
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 40000);
  try {
    const r = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (j.IsErroredOnProcessing || !j.ParsedResults) return "";
    return (j.ParsedResults as { ParsedText: string }[]).map((x) => x.ParsedText).join("\n");
  } catch { return ""; } finally { clearTimeout(to); }
}
// PNG скриншот (OCR лимитидан катта) → 16 тусли кулранг PNG: матн ўткирлиги сақланади, ҳажми бир неча баравар кичраяди.
// Сиқиш ва ёйиш сервернинг ўз воситаси билан, ташқи кутубхонасиз. Таниш бўлмаган PNG бўлса null.
type Gray = { rows: Uint8Array; W: number; H: number };
async function pngGray(b: Uint8Array): Promise<Gray | null> {
  if (b.length < 33 || b[0] !== 0x89 || b[1] !== 0x50) return null;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), W = dv.getUint32(16), H = dv.getUint32(20), depth = b[24], ct = b[25];
  const ch = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[ct];
  if (!ch || b[28] || !(depth === 8 || (depth === 16 && ct !== 3)) || !W || !H || W * H > 12e6) return null;
  const idat: Uint8Array[] = []; let pal: Uint8Array | null = null;
  for (let o = 8; o + 12 <= b.length;) {
    const n = dv.getUint32(o), ty = String.fromCharCode(b[o + 4], b[o + 5], b[o + 6], b[o + 7]), d = b.subarray(o + 8, o + 8 + n);
    if (ty === "IDAT") idat.push(d); else if (ty === "PLTE") pal = d; else if (ty === "IEND") break;
    o += 12 + n;
  }
  if (ct === 3 && !pal) return null;
  const raw = await zlib(idat, new DecompressionStream("deflate")), by = depth >> 3, bpp = ch * by, L = W * bpp;
  if (raw.length < (L + 1) * H) return null;
  const OL = (W + 1) >> 1, out = new Uint8Array((OL + 1) * H);
  for (let y = 0; y < H; y++) {
    const s = y * (L + 1) + 1, f = raw[s - 1], up = s - L - 1;
    if (f === 1) for (let i = bpp; i < L; i++) raw[s + i] += raw[s + i - bpp];
    else if (f === 2) { if (y) for (let i = 0; i < L; i++) raw[s + i] += raw[up + i]; }
    else if (f === 3) for (let i = 0; i < L; i++) raw[s + i] += ((i >= bpp ? raw[s + i - bpp] : 0) + (y ? raw[up + i] : 0)) >> 1;
    else if (f === 4) for (let i = 0; i < L; i++) {
      const a = i >= bpp ? raw[s + i - bpp] : 0, u = y ? raw[up + i] : 0, c = i >= bpp && y ? raw[up + i - bpp] : 0;
      const pa = Math.abs(u - c), pb = Math.abs(a - c), pc = Math.abs(a + u - 2 * c);
      raw[s + i] += pa <= pb && pa <= pc ? a : pb <= pc ? u : c;
    }
    const q = y * (OL + 1) + 1;
    for (let x = 0; x < W; x++) {
      const i = s + x * bpp; let g: number;
      if (ct === 3) { const k = raw[i] * 3; g = (pal![k] * 77 + pal![k + 1] * 150 + pal![k + 2] * 29) >> 8; }
      else g = ch < 3 ? raw[i] : (raw[i] * 77 + raw[i + by] * 150 + raw[i + 2 * by] * 29) >> 8;
      out[q + (x >> 1)] |= x & 1 ? g >> 4 : g & 0xf0;
    }
  }
  return { rows: out, W, H };
}
const zlib = async (parts: Uint8Array[], tr: ReadableWritablePair<Uint8Array, BufferSource>) => new Uint8Array(await new Response(new Blob(parts as BlobPart[]).stream().pipeThrough(tr)).arrayBuffer());
// Тайёр қаторлардан (ҳар қатор: 0 + 4 битли пикселлар) PNG файл йиғади
async function grayPng(rows: Uint8Array, W: number, H: number): Promise<Uint8Array> {
  const crcOf = (d: Uint8Array) => { let c = -1; for (let i = 0; i < d.length; i++) c = CRC_T[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (ty: string, d: Uint8Array) => {
    const r = new Uint8Array(d.length + 12), v = new DataView(r.buffer); v.setUint32(0, d.length);
    for (let i = 0; i < 4; i++) r[4 + i] = ty.charCodeAt(i);
    r.set(d, 8); v.setUint32(8 + d.length, crcOf(r.subarray(4, 8 + d.length))); return r;
  };
  const hd = new Uint8Array(13), hv = new DataView(hd.buffer); hv.setUint32(0, W); hv.setUint32(4, H); hd[8] = 4;
  return new Uint8Array(await new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", hd), chunk("IDAT", await zlib([rows], new CompressionStream("deflate"))), chunk("IEND", new Uint8Array(0))] as BlobPart[]).arrayBuffer());
}
// Катта JPEG (12 МП гача) ҳам шу кўринишга келтирилади. Каттароғи серверга оғир: null
async function jpgGray(b: Uint8Array): Promise<Gray | null> {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const jpeg = (await import("npm:jpeg-js@0.4.4")).default;
  const { width: W, height: H, data: D } = jpeg.decode(b, { useTArray: true, formatAsRGBA: false, maxResolutionInMP: 12, maxMemoryUsageInMB: 200 });
  const OL = (W + 1) >> 1, out = new Uint8Array((OL + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0, i = y * W * 3, q = y * (OL + 1) + 1; x < W; x++, i += 3) { const g = (D[i] * 77 + D[i + 1] * 150 + D[i + 2] * 29) >> 8; out[q + (x >> 1)] |= x & 1 ? g >> 4 : g & 0xf0; }
  return { rows: out, W, H };
}
const CRC_T = Int32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1; return n; });
// Расм катта бўлса (OCR лимити 1 МБ) — кичрайтириб JPEG қиламиз (кутубхона фақат керак бўлганда юкланади)
async function prepForOcr(bytes: Uint8Array, mime: string): Promise<{ bytes: Uint8Array; mime: string; gray?: Gray }> {
  if (bytes.length <= 900000 || /pdf/.test(mime)) return { bytes, mime };
  try {
    const gray = (await pngGray(bytes)) || (await jpgGray(bytes)), g = gray && await grayPng(gray.rows, gray.W, gray.H);
    if (gray && g && g.length < Math.min(bytes.length, 1000000)) return { bytes: g, mime: "image/png", gray };
  } catch (e) { console.error("pngGray", e); }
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
// Орқа томон учун: қийматлар ўнг томонда, фонида нақш бор. Ўнг ~64% ни кесиб, 2 хил кўринишда (оддий ва қора-оқ контрастли) қайтарамиз
type Bmp = { width: number; height: number; data: Uint8Array };
// Расмнинг y дан бошланган h баландликдаги бўлагини k баробар катталаштиради (силлиқ, билинеар)
function cropScale(img: Bmp, y0: number, h: number, k: number): Bmp {
  const W = Math.round(img.width * k), H = Math.round(h * k), out = new Uint8Array(W * H * 4), D = img.data, w = img.width;
  for (let y = 0; y < H; y++) {
    const sy = Math.max(0, Math.min(h - 1, (y + 0.5) / k - 0.5)), a = Math.floor(sy), b = Math.min(h - 1, a + 1), fy = sy - a, ra = (y0 + a) * w, rb = (y0 + b) * w;
    for (let x = 0; x < W; x++) {
      const sx = Math.max(0, Math.min(w - 1, (x + 0.5) / k - 0.5)), c = Math.floor(sx), d = Math.min(w - 1, c + 1), fx = sx - c, o = (y * W + x) * 4;
      for (let q = 0; q < 3; q++) {
        const t = D[(ra + c) * 4 + q] * (1 - fx) + D[(ra + d) * 4 + q] * fx, u = D[(rb + c) * 4 + q] * (1 - fx) + D[(rb + d) * 4 + q] * fx;
        out[o + q] = Math.round(t * (1 - fy) + u * fy);
      }
      out[o + 3] = 255;
    }
  }
  return { width: W, height: H, data: out };
}
// Узун расмни бир-бирини қисман қоплайдиган бўлакларга бўлади: жуда узун расмда OCR ўнг томондаги рақам ва санани тушириб қолдиради
async function grayParts(g: Gray): Promise<Uint8Array[]> {
  const L = ((g.W + 1) >> 1) + 1, h = Math.max(Math.round(g.W * 1.8), Math.ceil(g.H / 5)), step = Math.round(h * 0.85), out: Uint8Array[] = [];
  for (let y = 0; y < g.H; y += step) {
    const n = Math.min(h, g.H - y);
    out.push(await grayPng(g.rows.subarray(y * L, (y + n) * L), g.W, n));
    if (y + h >= g.H) break;
  }
  return out;
}
// Узун скриншотни бўлакларга бўлиб, ҳар бирини катталаштириб ўқийди. Ишончли ўқилмаса null.
async function fineTiles(bytes: Uint8Array, gray?: Gray, whole = "", log?: unknown[]): Promise<{ fine: NonNullable<ReturnType<typeof parseFine>>; text: string } | null> {
  try {
    const parts: Uint8Array[] = gray ? await grayParts(gray) : [];
    if (!gray) {
      // imagescript Supabase серверида ишламайди, шунинг учун соф JS кутубхона (фақат JPEG; Telegram расмлари доим JPEG)
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
      const jpeg = (await import("npm:jpeg-js@0.4.4")).default;
      const img = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true, maxResolutionInMP: 12, maxMemoryUsageInMB: 160 });
      if (img.width * img.height > 3e6) return null; // катта расм аллақачон аниқ, сервер вақтини сарфламаймиз
      const h = Math.max(Math.round(img.width * 0.9), Math.ceil(img.height / 5)), step = Math.round(h * 0.85);
      for (let y = 0; y < img.height && parts.length < 6; y += step) {
        parts.push(new Uint8Array(jpeg.encode(cropScale(img, y, Math.min(h, img.height - y), Math.min(3, Math.max(1, 1000 / img.width))), 85).data));
        if (y + h >= img.height) break;
      }
    }
    const mt = gray ? "image/png" : "image/jpeg";
    // OCR хизмати бир вақтда кўп сўров келса баъзисига бўш жавоб қайтаради: бўш чиққан бўлак қайта сўралади
    const read = async (e: string) => {
      const out = await Promise.all(parts.map((p) => ocrText(p, mt, e)));
      for (let i = 0; i < parts.length; i++) for (let k = 0; k < 2 && !out[i].trim(); k++) out[i] = await ocrText(parts[i], mt, e);
      return out.join("\n");
    };
    const t2 = await read("2"); log?.push(parts.map((p) => p.length), t2);
    const pick = (list: string[]) => { for (const text of list) { const fine = parseFine(text); if (fine && fineSure(fine, today())) return { fine, text }; } return null; };
    // whole — расмнинг бутун ҳолидаги матни: бўлакда тушиб қолган сумма ёки рақам ундан олинади
    const hit = pick([t2, t2 + "\n" + whole]);
    if (hit) return hit;
    const t1 = await read("1"); log?.push(t1);
    return pick([t1, t2 + "\n" + t1, t2 + "\n" + t1 + "\n" + whole]);
  } catch (e) { console.error("fineTiles", e); log?.push(String(e)); }
  return null;
}
async function enhanceVariants(bytes: Uint8Array): Promise<{ bytes: Uint8Array; mime: string }[]> {
  const out: { bytes: Uint8Array; mime: string }[] = [];
  try {
    const { Image } = await import("npm:imagescript@1.3.0");
    const img = await Image.decode(bytes);
    const x0 = Math.floor(img.width * 0.36);
    for (const strong of [true, false]) {
      let c = img.clone().crop(x0, 0, img.width - x0, img.height);
      if (c.width > 1500) c = c.resize(1500, Image.RESIZE_AUTO); else if (c.width < 900) c = c.resize(1200, Image.RESIZE_AUTO);
      if (strong) {
        const d = c.bitmap; const n = d.length / 4; const g = new Float32Array(n);
        for (let i = 0; i < n; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
        const s = Array.from(g).sort((a, b) => a - b);
        const lo = s[Math.floor(n * 0.02)], hi = s[Math.floor(n * 0.9)];
        for (let i = 0; i < n; i++) {
          let v = (g[i] - lo) / ((hi - lo) || 1); v = Math.max(0, Math.min(1, v));
          v = v < 0.45 ? 0 : v > 0.75 ? 1 : (v - 0.45) / 0.3;
          const o = Math.round(v * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = o; d[i * 4 + 3] = 255;
        }
      }
      let enc = await c.encodeJPEG(85);
      if (enc.length > 900000) { c = c.resize(1100, Image.RESIZE_AUTO); enc = await c.encodeJPEG(80); }
      if (enc.length <= 1000000) out.push({ bytes: enc, mime: "image/jpeg" });
    }
  } catch (e) { console.error("enhance", e); }
  return out;
}
// Ким юборгани: хабарни юборган одам (гуруҳда ҳам). Профил бўлмаса ҳеч нарса қўшилмайди.
async function whoTail(chat: number | string): Promise<string> {
  const who = SENDER.getStore()?.from || String(chat);
  try { const { data } = await admin.from("rp_profiles").select("name").eq("tg_id", who).maybeSingle(); const n = String(data?.name || "").trim(); return n ? "\n📨 Юборган: " + esc(n) : ""; } catch { return ""; }
}
async function uidOf(tgId: string): Promise<string | null> {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const x of data?.users || []) if (x.email === `tg${tgId}@users.rentalpro.app`) return x.id;
  return null;
}
async function userDocs(uid: string, colls: string[]) {
  const { data: docs } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", colls);
  const all = (docs || []) as { coll: string; id: string; data: Doc }[];
  return (c: string) => all.filter((r) => r.coll === c && !r.data?.void).map((r) => ({ ...r.data, id: r.id }));
}
// Штраф чегирмаси (иловадаги fineNow билан бир хил): қарор санасидан кейин 15 кун ичида 50%, 30 кун ичида 70%, кейин 100% (v332, эга 29.12: жарима иловасидагидек, 16.12 → 31.12).
function fineCalc(date: string, amount: number, on: string, sysAt = "") {
  const D = 864e5, base = Math.round(+amount || 0), r = Math.round((Date.parse(on) - Date.parse(date || on)) / D), day = r > 0 ? r : 0;
  const d0 = Date.parse((date || on) + "T00:00:00+05:00"), s = sysAt ? Date.parse(sysAt) : NaN, an = !isNaN(s) ? s : isNaN(d0) ? NaN : d0 + D - 1000;
  const tk = (ms: number) => new Date(ms + 5 * 36e5).toISOString().slice(0, 10), now = !isNaN(s) && on === tk(Date.now()) ? Date.now() : Date.parse(on + "T00:00:00+05:00");
  if (isNaN(an)) return { base, day, pct: 50, pay: Math.round(base / 2), last: "", left: 0, endAt: 0 };
  const e50 = an + 15 * D, e70 = an + 30 * D, pct = now < e50 ? 50 : now < e70 ? 70 : 100, endAt = pct === 50 ? e50 : pct === 70 ? e70 : 0, last = endAt ? tk(endAt) : "";
  return { base, day, pct, pay: Math.round(base * pct / 100), last, left: endAt ? Math.round((Date.parse(last) - Date.parse(on)) / D) + 1 : 0, endAt };
}
const sysTxt = (v: string) => { const m = String(v || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : ""; };
function fineLine(date: string, amount: number, on: string, sysAt = "") {
  const c = fineCalc(date, amount, on, sysAt);
  const hm = sysAt && c.endAt ? " " + new Date(c.endAt + 5 * 36e5).toISOString().slice(11, 16) : ""; // v332: келиб тушган вақт маълум бўлса соати ҳам
  if (c.pct === 50) return `💡 Ҳозир 50% тўланса: <b>${money(c.pay)} сўм</b> (${dmy(c.last)}${hm} гача, ${c.left} кун қолди)`;
  if (c.pct === 70) return `💡 50% чегирма муддати ўтган. Ҳозир 70% тўланса: <b>${money(c.pay)} сўм</b> (${dmy(c.last)}${hm} гача, ${c.left} кун қолди)`;
  return `⚠️ Чегирма муддати ўтган, тўлиқ сумма тўланади: <b>${money(c.base)} сўм</b>`;
}
// Вилоят кодисиз ўқилган рақам («A332QC») → автолар рўйхатидаги тўлиқ рақам; фақат битта машина мос келса
function fullPlate(cars: Doc[], plate: string): string {
  const p = normPlate(plate), live = cars.filter((x) => !x.void);
  if (!/^(\d{2})?[A-Z]\d{3}[A-Z0]{2}$/.test(p) || live.some((x) => normPlate(x.plate) === p)) return plate;
  const o = /0/.test(p.slice(-2)), k = (x: string) => o ? x.replace(/[OQD]/g, "0") : x;
  const hit = live.filter((x) => k(normPlate(x.plate)).endsWith(k(p)));
  return hit.length === 1 ? String(hit[0].plate) : plate;
}
// OCR ўхшаш белгиларни алмаштириб ўқийди (358 → 350, ED → CD). Рўйхатда бундай рақам бўлмаса ва фақат БИТТА машина
// шу белгилар билангина фарқ қилса, ўша машина олинади. miss — нечта белги фарқ қилгани.
const LOOK = ["08B6", "0OQDC", "CEG6", "6G", "1I7LT", "38B", "5S6", "2Z", "4A", "UV", "KX", "PR", "9G"];
function nearPlate(cars: Doc[], plate: string): { plate: string; miss: number } | null {
  const p = normPlate(plate), hits: { plate: string; miss: number }[] = [];
  if (!/^(\d{2})?[A-Z]\d{3}[A-Z0]{2}$/.test(p)) return null;
  for (const c of cars) {
    if (c.void) continue;
    const full = normPlate(c.plate), x = full.slice(-p.length);
    if (x.length !== p.length || full.length < 8) continue;
    let miss = 0;
    for (let i = 0; i < p.length && miss < 9; i++) if (x[i] !== p[i]) miss += LOOK.some((g) => g.includes(x[i]) && g.includes(p[i])) ? 1 : 9;
    if (miss <= 2) hits.push({ plate: String(c.plate), miss });
  }
  return hits.length === 1 ? hits[0] : null;
}
// Ўзбекча жарима ишончли ўқилдими: сана бор ва мантиқли, тўлиқ сумма аниқ (30 кундан ўтганда чегирма бўлмайди)
function fineSure(f: NonNullable<ReturnType<typeof parseFine>>, T: string): boolean {
  if (!f.uz) return true;
  // Қарор рақами йил билан бошланади (SB26…). Йили санага тўғри келмаса, расм хира: сана ва рақам ҳам хато бўлиши мумкин
  const yy = +(f.ref.match(/^SB(\d{2})/)?.[1] || NaN), y = +f.date.slice(2, 4);
  if (!isNaN(yy) && yy !== y && yy !== y + 1) return false;
  const age = Math.round((Date.parse(T) - Date.parse(f.date || "")) / 864e5);
  return age >= 0 && age <= 400 && (f.sure || f.paid || age > 29);
}
// Ўша куни машинани ким минган: ижара бошланган ва ҳали тугамаган. Эски ёзувларда кунлик нарх 0, шунинг учун тугаш санаси ҳар доим биринчи қаралади.
function rentersOn(rentals: Doc[], vehicle: string, date: string): Doc[] {
  return rentals.filter((r) => !r.void && r.vehicle === vehicle && r.from <= date && String(r.end || (r.daily ? "9" : r.to || "9")) >= date);
}
// v317 (эга, 24.12): «Qaror to'langan» расми келса, иловадаги жарима ҳам тўланган бўлади. Расмда ким тўлагани йўқ, шунинг учун битта босишда сўралади.
// Ёзувлари иловадаги «Ҳайдовчи тўлади» ва «Мен тўладим» (fineWrite) билан бир хил. Тўланган кун расмда йўқ: «Мен тўладим» фақат 50% муддатида
// (сумма аниқ бўлганда) ботда чиқади, акс ҳолда суммани одам иловада ёзади.
const FP_ASK = "\n\n<b>Жаримани ким тўлади?</b>";
function finePaidKb(f: Doc, T: string) {
  const id = String(f.id), c = fineCalc(f.date, f.amount, T, f.sysAt || "");
  if (f.payer || f.needsCheck || !f.driverName || id.length > 55) return null;
  return { inline_keyboard: [[{ text: "👤 Ҳайдовчи тўлади", callback_data: "fp:d:" + id }], ...(c.pct === 50 ? [[{ text: `💳 Мен тўладим · ${money(c.pay)} сўм`, callback_data: "fp:o:" + id }]] : [])] };
}
// База бир сўровга 1000 тагача ёзув беради, пул ёзувлари саҳифалаб ўқилади. Хато чиқса, ҳеч нарса ёзилмайди.
async function moneyDocs(uid: string) {
  const all: { coll: string; id: string; data: Doc }[] = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["ops", "payouts", "fines"]).order("coll").order("id").range(i, i + 999);
    if (error) throw new Error(error.message);
    all.push(...(data || []) as typeof all);
    if ((data || []).length < 1000) return all;
  }
}
async function finePayer(cq: Doc) {
  const [, act, ...rest] = String(cq.data).split(":"), id = rest.join(":"), from = String(cq.from?.id || ""), chat = cq.message?.chat?.id;
  const ans = (text: string, show_alert = false) => tg("answerCallbackQuery", { callback_query_id: cq.id, text, show_alert });
  const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", from).maybeSingle();
  if (!al || !(al.role === "owner" || al.can_approve)) return ans("Фақат тасдиқлаш ҳуқуқи борлар", true);
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || from));
  if (!uid) return ans("Аввал иловани очинг", true);
  const done = (text: string) => tg("editMessageText", { chat_id: chat, message_id: cq.message?.message_id, text, parse_mode: "HTML" });
  try {
    const all = await moneyDocs(uid), T = today(), f = all.find((x) => x.coll === "fines" && x.id === id)?.data;
    if (!f || f.void) return ans("Жарима иловада топилмади", true);
    if (f.payer) return ans(f.payer === "owner" ? "Аввал белгиланган: «Мен тўладим». Ўзгартириш иловада, «Хато» тугмаси билан." : "Аввал белгиланган: «Ҳайдовчи тўлади». Ўзгартириш иловада, «Хато» тугмаси билан.", true);
    if (f.needsCheck || !f.driverName) return ans("Аввал иловада, «Жарималар»да ҳайдовчини танланг.", true);
    const d = f.paid && f.paidDate ? f.paidDate : T, c = fineCalc(f.date, f.amount, d, f.sysAt || ""), mine = all.filter((x) => x.coll === "ops" && x.data.kind === "out" && !x.data.void && x.id.startsWith("finex_" + id + "_"));
    let payOp = "";
    if (act === "o") {
      if (c.pct !== 50) return ans("Қанча тўланганини иловада, «Жарималар»да ёзинг.", true);
      const near = (x: string) => !!x && Math.abs(Date.parse(x) - Date.parse(d)) <= 45 * 864e5;
      const twin = !mine.length && all.find((x) => !x.data.void && +x.data.amount === c.pay && near(x.data.date) && (x.coll === "payouts" || (x.coll === "ops" && x.data.kind === "out" && !x.data.fine && (x.data.vehicle === f.vehicle || /жарима|штраф|jarima/i.test(`${x.data.type || ""} ${x.data.note || ""}`)))));
      if (twin) return ans(`Шу сумма ${dmy(twin.data.date)} да ${twin.coll === "payouts" ? "инвесторга берилган" : "харажат"} деб ёзилган. Икки марта ёзилмаслиги учун иловада, «Жарималар»да белгиланг.`, true);
      let n = 0; while (all.find((x) => x.coll === "ops" && x.id === `finex_${id}_${n}`)?.data.void) n++;
      payOp = mine[0]?.id || `finex_${id}_${n}`;
      if (!mine.length) {
        const ins = await admin.from("rp_docs").insert({ user_id: uid, coll: "ops", id: payOp, data: { kind: "out", type: "Жарима", capex: false, vehicle: f.vehicle, fine: id, amount: c.pay, date: d, method: "Банк картаси", note: `Жарима тўланди: ${f.driverName}, ${dmy(f.date)} (бот)`, usdRate: 0, ts: Date.now(), by: from } });
        if (ins.error && !/23505|duplicate/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`)) throw new Error(ins.error.message);
      }
    } else if (mine.length) return ans("Бу жарима учун харажат ёзилган. Иловада, «Жарималар»да белгиланг.", true);
    const paid = act === "o" && mine.length ? Math.round(+mine[0].data.amount) : c.pay;
    const up = await admin.from("rp_docs").update({ data: { ...f, paid: true, payer: act === "o" ? "owner" : "driver", payBy: from, paidDate: d, paidAmount: paid, paidPct: paid === c.pay ? c.pct : Math.round(paid / c.base * 100), payOp, ...(f.paid ? { wasPaid: true } : {}) } }).eq("user_id", uid).eq("coll", "fines").eq("id", id);
    if (up.error) throw new Error(up.error.message);
    await ans("Ёзилди");
    const head = `✅ <b>Жарима тўланган</b>\nСана: ${dmy(f.date)}, тўлиқ сумма ${money(c.base)} сўм\nҲайдовчи: <b>${esc(f.driverName)}</b>\n\n`;
    return done(head + (act === "o" ? `Ижара пулидан <b>${money(paid)} сўм</b> айрилди ва ҳайдовчига шу сумма қарз ёзилди.` : "Ҳайдовчи ўзи тўлаган: унга қарз ҳам, харажат ҳам ёзилмади.") + "\nХато бўлса, иловада шу жариманинг «Хато» тугмасини босинг.");
  } catch (e) { console.error("fine payer", e); return ans("⚠️ Охиригача сақланмади. Шу тугмани яна босинг, икки марта ёзилмайди.", true); }
}
// Экрандаги рақам билан иловадаги жаримани топади. Ҳеч нарса ёзмайди, фақат жавоб беради.
async function mibReply(uid: string, chat: number, f: NonNullable<ReturnType<typeof mibFine>>) {
  const live = await userDocs(uid, ["vehicles", "fines"]), T = today();
  const x = f.ref ? live("fines").find((r) => r.ref === f.ref || r.id === "f_" + f.ref) : null, v = x ? live("vehicles").find((c) => c.id === x.vehicle) : null;
  const head = `🚨 <b>Жарима</b>${f.ref ? " · <code>" + esc(f.ref) + "</code>" : ""}\nСумма: <b>${money(f.amount)} сўм</b>${f.pay !== f.amount ? ", ҳозир тўланса " + money(f.pay) + " сўм" : ""}`;
  const text = x ? head + `\n\n✅ <b>Бу жарима иловада аввал ёзилган.</b> Янги ёзув қўшилмади.${v ? `\nАвто: ${esc(v.name)} ${esc(v.plate)}` : ""}${x.driverName && !x.needsCheck ? `\nҲайдовчи: <b>${esc(x.driverName)}</b>` : ""}\nСана: ${dmy(x.date)}\n${x.paid ? "Ҳолати: тўланган" : fineLine(x.date, x.amount, T, x.sysAt)}`
    : head + "\n\n⚠️ <b>Бу экранда машина рақами ва сана йўқ</b>, шунинг учун иловага ёзилмади.\nШу жариманинг қарорини PDF қилиб ёки машина рақами кўринган саҳифасини юборинг, ўзим ёзаман.";
  await tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text });
}
async function saveFine(uid: string, chat: number, f: NonNullable<ReturnType<typeof parseFine>>, near?: { read: string; miss: number }) {
  const say = async (text: string, kb: Doc | null = null) => tg("sendMessage", { chat_id: chat, text: text + await whoTail(chat), parse_mode: "HTML", ...(kb ? { reply_markup: kb } : {}) });
  const live = await userDocs(uid, ["vehicles", "rentals", "fines"]);
  const T = today();
  const date = f.date && f.date <= T ? f.date : T;
  const v = live("vehicles").find((x) => normPlate(x.plate) === normPlate(f.plate));
  const head = `🚨 <b>Штраф</b> · ${esc(f.plate)}\nСумма: <b>${money(f.amount)} сўм</b>${f.shown ? " (чекда 50%: " + money(f.shown) + " сўм)" : ""}\nСана: ${dmy(date)}${f.paid ? "\nҲолати: тўланган" : ""}${f.ref ? "\nРақам: <code>" + esc(f.ref) + "</code>" : ""}`;
  if (!v) return say(head + "\n\n⚠️ Бу давлат рақами автоларингиз рўйхатида йўқ, шунинг учун иловага ёзилмади.");
  const dup = live("fines").find((r) => f.ref && (r.ref === f.ref || r.id === "f_" + f.ref)) || live("fines").find((r) => (r.vehicle === v.id && r.date === date && +r.amount === f.amount));
  // Шу машина, сана ва сумма, лекин қарор рақами бошқа: иккита алоҳида жарима бўлиши мумкин, ўзи ёпмайди
  const otherRef = !!dup && !!f.ref && !!dup.ref && dup.ref !== f.ref;
  if (dup && f.paid && otherRef && !dup.paid) return say(head + `\n\n⚠️ <b>Иловада худди шундай жарима бор, лекин қарор рақами бошқа:</b> <code>${esc(dup.ref)}</code>. Тўланган деб белгиланмади.\nЎша жарима бўлса, иловада «Жарималар»да белгиланг.`);
  if (dup && f.paid) {
    const { id: did, ...dd } = dup, was = !!dup.paid, now: Doc = { ...dd, paid: true, paidDate: dd.paidDate || T, ...(f.ref && !dd.ref ? { ref: f.ref } : {}) };
    if (!was) {
      const { error } = await admin.from("rp_docs").update({ data: { ...now, paidSeen: T } }).eq("user_id", uid).eq("coll", "fines").eq("id", did);
      if (error) { console.error("fine paid", error); return say(head + "\n\n⚠️ Тўлангани сақланмади. Расмни яна бир марта юборинг."); }
    }
    const kb = finePaidKb({ ...now, id: did }, now.paidDate);
    const st = was ? "✅ <b>Бу жарима иловада аввалдан тўланган деб турибди.</b>" : "✅ <b>Тўланган деб ўқилди, иловада жарима ёпилди.</b>\nТўланган куни расмда йўқ, бугунги сана қўйилди.";
    return say(head + "\n\n" + st + (dup.driverName && !dup.needsCheck ? `\nҲайдовчи: <b>${esc(dup.driverName)}</b>` : "") + (dup.payer ? (dup.payer === "owner" ? "\nКим тўлаган: биз" : "\nКим тўлаган: ҳайдовчи") : kb ? FP_ASK : "\nКим тўлаганини иловада, «Жарималар»да белгиланг."), kb);
  }
  if (dup) {
    // v332 (эга 29.12: «Ha yo yo'q deb so'rash shart emas. Faqat to'g'ri o'qib kiritish kerak»): қарор PDF'и келса, тўланмаган жариманинг санаси (қарор санаси)
    // ва тизимга келиб тушган вақти PDF бўйича ўзи тузатилади, сўралмайди. Тўланганига тегилмайди (пул ҳисоби ўзгармасин).
    const fixDate = f.dec && date && dup.date !== date && !dup.paid, fixSys = !!f.sysAt && dup.sysAt !== f.sysAt && !dup.paid;
    // Жарима тури аввал ёзилмаган бўлса, индамай қўшилади (тўланган жаримада ҳам: бу пулга тегмайди)
    if (f.vtype && !dup.vtype && !fixDate && !fixSys) { const { id: vid, ...vd } = dup; await admin.from("rp_docs").update({ data: { ...vd, vtype: f.vtype } }).eq("user_id", uid).eq("coll", "fines").eq("id", vid); }
    if (fixDate || fixSys) {
      const { id: did, ...dd } = dup, note = `${dmy(T)}: PDF бўйича ${fixDate ? "сана " + dmy(dup.date) + " → " + dmy(date) : ""}${fixDate && fixSys ? ", " : ""}${fixSys ? "келиб тушган вақт " + sysTxt(f.sysAt) : ""} (бот)`;
      const { error } = await admin.from("rp_docs").update({ data: { ...dd, ...(fixDate ? { date, dateWas: dup.date } : {}), ...(fixSys ? { sysAt: f.sysAt } : {}), ...(f.vtype && !dd.vtype ? { vtype: f.vtype } : {}), fixNote: [dd.fixNote, note].filter(Boolean).join("; ") } }).eq("user_id", uid).eq("coll", "fines").eq("id", did);
      if (error) { console.error("fine fix", error); return say(head + "\n\n⚠️ Бу штраф аввал ёзилган, лекин санасини янгилаб бўлмади. PDF'ни яна бир марта юборинг."); }
      return say(head + `\n\n✅ <b>Бу штраф аввал ёзилган.</b> PDF бўйича янгиланди: ${fixDate ? "сана " + dmy(dup.date) + " → <b>" + dmy(date) + "</b>" : ""}${fixDate && fixSys ? ", " : ""}${fixSys ? "тизимга келиб тушган вақти <b>" + sysTxt(f.sysAt) + "</b>" : ""}.\n\n` + fineLine(date, f.amount, T, f.sysAt));
    }
    return say(head + "\n\n🔴 <b>Бу штраф аввал ёзилган.</b> Янги ёзув қўшилмади.");
  }
  const rs = rentersOn(live("rentals"), v.id, f.vdate || date); // ҳодиса куни ҳайдаган ҳайдовчи
  const names = [...new Set(rs.map((r) => String(r.tenant || "").trim()).filter(Boolean))];
  const driverName = names.length === 1 ? names[0] : "";
  const driver = driverName ? String(rs.find((r) => r.driver)?.driver || "") : "";
  // рақамда 2 та белги фарқ қилса, машина тахмин: эгаси тасдиқлайди
  const needsCheck = !driverName || (near?.miss || 0) > 1;
  const id = "f_" + (f.ref || crypto.randomUUID().slice(0, 8));
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "fines", id, data: { vehicle: v.id, date, amount: f.amount, place: f.place.slice(0, 120), note: f.ref ? "Safe Road №" + f.ref : "Бот орқали", driverName, ...(driver ? { driver } : {}), ...(needsCheck ? { needsCheck: true } : {}), paid: f.paid, ...(f.paid ? { paidDate: T } : {}), ...(f.paid ? { paidSeen: T } : {}), created: T, ref: f.ref, ...(f.sysAt ? { sysAt: f.sysAt } : {}), ...(f.vtype ? { vtype: f.vtype } : {}), ...(f.vdate ? { vdate: f.vdate } : {}), src: "bot" } });
  const paidKb = f.paid ? finePaidKb({ id, date, amount: f.amount, driverName, needsCheck }, T) : null;
  const nearMsg = near ? `\n🔎 Расмда рақам «${esc(near.read)}» деб ўқилди, рўйхатингиздаги энг ўхшаш машина олинди.${near.miss > 1 ? " Иловада Авто → Штрафлар бўлимида тасдиқланг." : ""}` : "";
  const who = driverName ? `Ҳайдовчи: <b>${esc(driverName)}</b>` : `Ҳайдовчи: ⚠️ <b>аниқ эмас</b> (${names.length > 1 ? "шу санада " + names.length + " та ижара бор: " + names.map(esc).join(", ") : "шу санада ижара йўқ"}).\nИловада Авто → Штрафлар бўлимида «⚠️ Текшириш керак» белгиси бор, ҳайдовчини ўзингиз танланг.`;
  return say(head + `\n\n✅ <b>Иловага ёзилди</b> (Авто → Штрафлар)\nАвто: ${esc(v.name)} ${esc(v.plate)}${nearMsg}\n${who}${f.paid ? (paidKb ? FP_ASK : "") : "\n\n" + fineLine(date, f.amount, T, f.sysAt)}`, paidKb);
}
const vidFor = (plate: string) => "v_" + normPlate(plate).toLowerCase();
// Техпаспорт олд томонидан олинган майдонлар
const FRONT_KEYS = ["owner", "color", "modelFull", "ownerAddress", "techIssued", "techUntil", "ownerPinfl"];
function frontLines(p: Doc): string {
  const L: string[] = [];
  L.push(`Егаси (кимнинг номида): <b>${p.owner ? esc(p.owner) : "⚠️ ўқилмади"}</b>`);
  if (p.ownerPinfl) L.push(`ПИНФЛ/СТИР: <code>${esc(p.ownerPinfl)}</code>`);
  if (p.ownerAddress) L.push(`Манзил: ${esc(p.ownerAddress)}`);
  if (p.color) L.push(`Ранги: ${esc(p.color)}`);
  if (p.modelFull) L.push(`Модель: ${esc(p.modelFull)}`);
  if (p.techIssued) L.push(`Техпаспорт берилган: ${dmy(p.techIssued)}${p.techUntil ? ", муддати " + dmy(p.techUntil) : ""}`);
  return L.join("\n");
}
async function saveVehicle(uid: string, chat: number, p: Doc) {
  const say = async (text: string) => tg("sendMessage", { chat_id: chat, text: text + await whoTail(chat), parse_mode: "HTML" });
  const live = await userDocs(uid, ["vehicles"]);
  const head = `🚗 <b>Техпаспорт ўқилди</b>\nНоми: <b>${esc(p.name || "ўқилмади")}</b>\nРақами: <b>${esc(p.plate)}</b>${p.year ? "\nЙили: " + p.year : ""}${p.vin ? "\nVIN: <code>" + esc(p.vin) + "</code>" + (p.vinWarn ? " ⚠️ техпаспортдан бир солиштириб кўринг" : "") : p.vinUnclear ? "\n⚠️ VIN аниқ ўқилмади, ёзилмади. Аниқроқ расм юборинг ёки иловада қўлда киритинг." : ""}${p.techpass ? "\nТехпаспорт: " + esc(p.techpass) : ""}\n${frontLines(p)}`;
  const extra: Doc = {}; for (const k of FRONT_KEYS) if (p[k]) extra[k] = p[k];
  const dup = live("vehicles").find((x) => normPlate(x.plate) === normPlate(p.plate) || (p.vin && x.vin === p.vin));
  if (dup) {
    const { id: did, ...dd } = dup;
    // 27.12 (эга: «Сўрасин»): бўш жой ўзи тўлади, бор қиймат бошқача бўлса юборган одамдан сўралади
    const want: Doc = {};
    for (const k of FRONT_KEYS) if (p[k]) want[k] = p[k];
    if (p.vin && !vinOk(dd.vin)) want.vin = p.vin;
    if (p.techpass && !dd.techpass) want.techpass = p.techpass;
    if (p.year && !dd.year) want.year = String(p.year);
    if (p.name && (!dd.name || /Номи киритилмаган/.test(String(dd.name)))) want.name = p.name;
    else if (dd.name && dedupName(dd.name) !== dd.name) want.name = dedupName(dd.name);
    const { fill, ask } = chgSplit(dd, want);
    if (want.name && /Номи киритилмаган/.test(String(dd.name))) { fill.name = want.name; delete ask.name; } // «Номи киритилмаган» бўш деб олинади
    if (Object.keys(fill).length) await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id: did, data: { ...dd, ...fill } });
    const asked = await askChange(admin, tgAsk, { uid, coll: "vehicles", id: did, title: `${dup.name} ${dup.plate}`, chat, by: chat, cur: dd, ask });
    return say(head + `\n\n✅ Бу авто аввал бор эди (${esc(dup.name)} ${esc(dup.plate)}). ${Object.keys(fill).length ? "Бўш жойлари тўлдирилди." : "Бўш жой йўқ эди."}${asked ? " Бошқача ўқилганлари алмаштирилмади, пастда сўралди." : ""} Янги авто қўшилмади.`);
  }
  const id = vidFor(p.plate);
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id, data: { name: p.name || "Номи киритилмаган", plate: p.plate, year: p.year ? String(p.year) : "", vin: p.vin || "", techpass: p.techpass || "", status: "Бўш", created: Date.now(), src: "bot", ...extra } }, { ignoreDuplicates: true });
  return say(head + "\n\n✅ <b>Иловага қўшилди</b> (Авто). VIN, йил, двигател каби маълумотлар орқа томонидан тўлади, уни ҳам юборинг. Нархи ва пробегини иловада тўлдиринг.");
}
const KIND_UZ: Record<string, string> = { insuranceUntil: "Суғурта", inspectionUntil: "Техкўрик", tintUntil: "Тонировка" };
async function saveSignal(uid: string, chat: number, s: NonNullable<ReturnType<typeof parseSignal>>) {
  const say = async (text: string) => tg("sendMessage", { chat_id: chat, text: text + await whoTail(chat), parse_mode: "HTML" });
  const live = await userDocs(uid, ["vehicles"]);
  const v = live("vehicles").find((x) => normPlate(x.plate) === normPlate(s.plate));
  const lines = Object.entries(s.fields).map(([k, d]) => `• ${KIND_UZ[k]}: <b>${dmy(d)}</b>${s.expired.includes(k) ? " (муддати ўтган)" : ""}`).join("\n");
  const plate = s.plate.replace(/^(\d{2})([A-Z])(\d{3})([A-Z]{2})$/, "$1 $2 $3 $4");
  if (v) {
    const { id: vid, ...data } = v;
    const { fill, ask } = chgSplit(data, { ...s.fields, ...(!data.techpass && s.techpass ? { techpass: s.techpass } : {}) });
    if (Object.keys(fill).length) await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id: vid, data: { ...data, ...fill } });
    await askChange(admin, tgAsk, { uid, coll: "vehicles", id: vid, title: `${v.name} ${v.plate}`, chat, by: chat, cur: data, ask });
    if (Object.keys(ask).length && !Object.keys(fill).length) return say(`📋 <b>Дастур скриншоти ўқилди</b>\n${esc(v.name)} ${esc(v.plate)}\n${lines}\n\nИловада бошқа сана ёзилган. Алмаштирилмади, пастда сўралди.`);
    return say(`📋 <b>Дастур скриншоти ўқилди</b>\n${esc(v.name)} ${esc(v.plate)}\n${lines}\n\n✅ Иловага ёзилди. Саналар «кун қолди» дан ҳисобланди (бугун + кун), шундан бир кунга фарқ бўлиши мумкин.`);
  }
  const id = vidFor(plate);
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id, data: { name: s.name || "Номи киритилмаган", plate, year: s.year ? String(s.year) : "", techpass: s.techpass || "", status: "Бўш", created: Date.now(), src: "bot", ...s.fields } });
  return say(`🚗 <b>Янги авто қўшилди</b>\n${esc(s.name || "номи ўқилмади")} ${esc(plate)}${s.techpass ? "\nТехпаспорт: " + esc(s.techpass) : ""}\n${lines}\n\n✅ Иловага ёзилди (Авто). Саналар «кун қолди» дан ҳисобланди.`);
}
const lev1 = (a: string, b: string) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i + 1), y = b.slice(i + 1); return a.length === b.length ? x === y : a.length > b.length ? x === b.slice(i) : a.slice(i) === y; };
async function savePolicy(uid: string, chat: number, p: NonNullable<ReturnType<typeof parsePolicy>>, rawText: string) {
  const say = async (text: string) => tg("sendMessage", { chat_id: chat, text: text + await whoTail(chat), parse_mode: "HTML" });
  const live = await userDocs(uid, ["vehicles"]);
  const cars = live("vehicles");
  const compact = p.flat.replace(/[^A-Z0-9]/g, "");
  let v = cars.find((x) => normPlate(x.plate).length >= 6 && compact.includes(normPlate(x.plate)));
  if (!v && p.plate) { const np = normPlate(p.plate); const near = cars.filter((x) => lev1(normPlate(x.plate), np)); if (near.length === 1) v = near[0]; }
  const plateShown = v ? v.plate : p.plate;
  const head = `📋 <b>${KIND_UZ[p.kind]}</b> ҳужжати ўқилди${p.until ? "\nТугаш санаси: <b>" + dmy(p.until) + "</b>" + (p.note ? " (" + esc(p.note) + ")" : "") : ""}${plateShown ? "\nРақами: " + esc(plateShown) : ""}`;
  const snip = esc(String(rawText || "").replace(/\s+/g, " ").slice(0, 350));
  if (!p.until) return say(head + `\n\n⚠️ Санани ўқий олмадим, иловага ёзилмади. Расмни «Файл» сифатида (сиқилмаган ҳолда) юборинг, ёруғ, ҳужжат тўлиқ кўринсин.\n\nЎқилган матн:\n<i>${snip || "бўш"}</i>`);
  if (!v) return say(head + `\n\n⚠️ Автоларингиз орасидан мос рақам топилмади${p.plate ? "" : " (ҳужжатда рақам ўқилмади)"}. Расмни яқинроқдан қайта юборинг ёки аввал техпаспортни юборинг.`);
  const { id: vid, ...data } = v;
  // Эски (муддати ўтган) полис янгисини алмаштиришга таклиф қилинмайди
  const have = String(data[p.kind] || "");
  if (p.until < today() && have > p.until) return say(head + `\n\n⚠️ Бу ҳужжатнинг муддати ўтган. Иловада <b>${esc(v.name)} ${esc(v.plate)}</b> учун ${dmy(have)} ёзилган, ўзгартирилмади.`);
  const { fill, ask } = chgSplit(data, { [p.kind]: p.until });
  // Тугаш санаси ҳужжатдан ўқилмай, бошланишига 12 ой қўшиб топилган бўлса: ўзи ёзилмайди, сўралади
  if (p.guess) for (const k of Object.keys(fill)) { ask[k] = fill[k]; delete fill[k]; }
  if (Object.keys(fill).length) await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id: vid, data: { ...data, ...fill } });
  if (await askChange(admin, tgAsk, { uid, coll: "vehicles", id: vid, title: `${v.name} ${v.plate}`, chat, by: chat, cur: data, ask })) return say(head + `\n\nИловада <b>${esc(v.name)} ${esc(v.plate)}</b> ${have ? "учун бошқа сана ёзилган. Алмаштирилмади" : "учун сана аниқ ўқилмади. Ёзилмади"}, пастда сўралди.`);
  return say(head + `\n\n✅ <b>${esc(v.name)} ${esc(v.plate)}</b> учун иловага ёзилди. Тугашидан 14 кун олдин иловада сариқ, ўтса қизил кўрсатилади. Санани текширинг.`);
}

// Яқин вақтда (90 дақиқа) юборилган техпаспорт ОЛД томони қайси автога сақланган бўлса, ўшани қайтаради
async function lastFrontCar(uid: string, cars: Doc[]): Promise<Doc | undefined> {
  const { data } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "documents");
  const lim = Date.now() - 90 * 60e3;
  const c = ((data || []) as { data: Doc }[]).map((r) => r.data).filter((d) => d && !d.void && d.src === "bot" && d.kind === "Техпаспорт" && +d.ts > lim && String(d.link || "").startsWith("v:")).sort((a, b) => +b.ts - +a.ts)[0];
  if (!c) return undefined;
  return cars.find((x) => "v:" + x.id === c.link);
}

// Техпаспортнинг орқа томонини VIN / техпаспорт рақами бўйича автога улаймиз; топилмаса — яқинда юборилган олд томон автосига
async function saveTechBack(uid: string, chat: number, tb: NonNullable<ReturnType<typeof parseTechBack>>, compact: string, orig: Uint8Array, mime: string) {
  const say = async (text: string) => tg("sendMessage", { chat_id: chat, text: text + await whoTail(chat), parse_mode: "HTML" });
  const cars = (await userDocs(uid, ["vehicles"]))("vehicles");
  const tpc = normPlate(tb.techpass);
  let v = cars.find((x) => (tb.vin && vinOk(x.vin) && String(x.vin).toUpperCase() === tb.vin) || (tpc && x.techpass && normPlate(x.techpass) === tpc) || (vinOk(x.vin) && compact.includes(String(x.vin).toUpperCase())) || (tpc && tpc.length >= 8 && x.techpass && compact.includes(normPlate(x.techpass))));
  let guessed = false;
  if (!v) {
    let g = await lastFrontCar(uid, cars);
    if (!g) { await new Promise((r) => setTimeout(r, 6000)); g = await lastFrontCar(uid, (await userDocs(uid, ["vehicles"]))("vehicles")); }
    if (g && !(vinOk(g.vin) && tb.vin && String(g.vin).toUpperCase() !== tb.vin)) { v = g; guessed = true; }
  }
  const info = [
    tb.vin ? "VIN: <code>" + esc(tb.vin) + "</code>" : "VIN: ⚠️ ўқилмади",
    tb.techpass ? "Техпаспорт рақами: " + esc(tb.techpass) : "",
    tb.year ? "Йили: " + tb.year : "",
    tb.bodyType ? "Тури: " + esc(tb.bodyType) : "",
    tb.engine ? "Двигател №: <code>" + esc(tb.engine) + "</code>" : "",
    tb.power ? "Қуввати: " + esc(tb.power) : "",
    tb.fuel ? "Ёқилғи: " + esc(tb.fuel) : "",
    tb.massFull ? "Тўла вазни: " + tb.massFull + " кг" : "",
    tb.massEmpty ? "Юксиз вазни: " + tb.massEmpty + " кг" : "",
    tb.seats ? "Ўринлар: " + esc(tb.seats) : "",
  ].filter(Boolean).join("\n");
  if (!v) { await say(`📄 <b>Техпаспортнинг орқа томони</b>\n${info}\n\n⚠️ Бу VIN/рақамда авто топилмади. Аввал техпаспортнинг олд томонини (давлат рақами билан) юборинг, кейин орқа томонини.`); return; }
  const { id: vid, ...data } = v;
  const want: Doc = {};
  if (!vinOk(data.vin) && tb.vin) want.vin = tb.vin;
  if (!data.techpass && tb.techpass) want.techpass = tb.techpass;
  if (data.name && dedupName(data.name) !== data.name) want.name = dedupName(data.name);
  if (!data.year && tb.year) want.year = String(tb.year);
  for (const k of ["bodyType", "engine", "power", "fuel", "seats", "massFull", "massEmpty"] as const) if (tb[k] && !data[k]) want[k] = tb[k];
  const { fill, ask } = chgSplit(data, want); // 27.12: бор VIN ёки номни ўзи алмаштирмайди, сўрайди
  if (Object.keys(fill).length) await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id: vid, data: { ...data, ...fill } });
  await askChange(admin, tgAsk, { uid, coll: "vehicles", id: vid, title: `${v.name} ${v.plate}`, chat, by: chat, cur: data, ask });
  await say(`📄 <b>Техпаспортнинг орқа томони</b> — ${esc(v.name)} ${esc(v.plate)}\n${info}\n\n✅ Авто карточкасига уланди${guessed ? " (яқинда юборилган олд томон бўйича)" : ""}.${tb.vin ? "" : "\n⚠️ VIN ўқилмади, иловада қўлда киритинг."}`);
  await attachToCar(uid, chat, String(v.plate), compact, "Техпаспорт (орқа)", orig, mime);
}
// Орқа томондан ҳеч нарса ўқилмаса: расмни яқинда юборилган олд томон автосига сақлаймиз
async function saveBackNoData(uid: string, chat: number, orig: Uint8Array, mime: string) {
  const say = async (text: string) => tg("sendMessage", { chat_id: chat, text: text + await whoTail(chat), parse_mode: "HTML" });
  let cars = (await userDocs(uid, ["vehicles"]))("vehicles");
  let v = await lastFrontCar(uid, cars);
  if (!v) { await new Promise((r) => setTimeout(r, 7000)); cars = (await userDocs(uid, ["vehicles"]))("vehicles"); v = await lastFrontCar(uid, cars); }
  if (!v) { await say("📄 Техпаспортнинг орқа томонидан VIN ўқилмади ва қайси автога тегишли эканини аниқлаб бўлмади. Аввал олд томонини (давлат рақами кўринадиган), кейин орқасини юборинг."); return; }
  await say(`📄 <b>Орқа томон:</b> VIN ўқилмади (расм аниқ эмас). Яқинда юборилган олд томон бўйича <b>${esc(v.name)} ${esc(v.plate)}</b> карточкасига сақлайман.\n⚠️ VIN ни иловада қўлда киритинг ёки орқа томонини ёруғроқ жойда «Файл» сифатида қайта юборинг.`);
  await attachToCar(uid, chat, String(v.plate), "", "Техпаспорт (орқа)", orig, mime);
}

// Расмни/PDF ни автонинг карточкасига (Ҳужжатлар) сақлаш: Storage rp-files/<uid>/<id> + rp_docs documents {link:'v:<авто>'}
// Ишончнома ва жавобгарлик санаси машина карточкасига (ҳозирги ҳайдовчига) ёзилади: _shared/permit.js. Хатоси файл сақланишига таъсир қилмайди
async function permit(uid: string, chat: number, v: Doc, kind: string, till: string, text: string, doc: string) {
  if (!PK[kind as keyof typeof PK]) return;
  try { await applyPermit(admin, tg, { uid, vehicle: v.id, car: `${v.name || ""} ${v.plate || ""}`.trim(), kind, till, text, chat, by: SENDER.getStore()?.byName || "", doc }); }
  catch (e) { console.error("permit", e); }
}
async function attachToCar(uid: string, chat: number, plate: string, compactText: string, kind: string, bytes: Uint8Array, mime: string, till = "", text = "", extra: Doc = {}) {
  try {
    const cars = (await userDocs(uid, ["vehicles"]))("vehicles");
    const np = normPlate(plate), strict=await cfg("bot_docstore_draft")==="draft";
    const exact=np?cars.filter(x=>normPlate(x.plate)===np):[], textHits=compactText?cars.filter(x=>normPlate(x.plate).length>=6&&compactText.includes(normPlate(x.plate))):[];
    let v = strict ? (exact.length===1 ? exact[0] : exact.length===0&&textHits.length===1?textHits[0]:undefined) : (exact[0]||textHits[0]);
    if (!strict&&!v&&np) { const near = cars.filter((x) => lev1(normPlate(x.plate), np)); if (near.length === 1) v = near[0]; }
    if (!v) return false;
    if(strict){
    const r=await saveBotDocument(admin,{uid,link:"v:"+v.id,kind,bytes,mime,date:today(),extra:{...(till?{until:till}:{}),...extra}});
    if(r.status==='error')return false;
    if(await cfg("bot_docnotice_draft")==="draft")await noticeStoredDocument(admin,uid,r,SENDER.getStore()?.noticeSource,async()=>{const key=await cfg("cron_secret");if(key)(globalThis as any).EdgeRuntime?.waitUntil?.(fetch(BOT_FN,{method:"POST",headers:{"content-type":"application/json","x-cron-secret":key},body:'{"job":"receipt-notices"}'}).then(x=>x.body?.cancel()).catch(()=>{}));});
    if(r.status==='dup'){
      const same=r.data||{}, add=Object.fromEntries(Object.entries({...extra,...(till?{until:till}:{})}).filter(([k,x])=>x&&!same[k]));
      if(kind==="Техпаспорт"||Object.keys(add).length){
        const wr=await admin.from("rp_docs").update({data:{...same,...add,...(kind==="Техпаспорт"?{ts:Date.now()}:{})}}).eq("user_id",uid).eq("coll","documents").eq("id",r.id);
        if(wr.error)return false;
      }
      await tg("sendMessage",{chat_id:chat,text:`📎 Бу файл ${esc(v.name)} ${esc(v.plate)} карточкасида аввал сақланган.`,parse_mode:"HTML"});
      await permit(uid,chat,v,kind,till||same.until||"",text,r.id);return true;
    }
    await tg("sendMessage",{chat_id:chat,text:`📎 Файл <b>${esc(v.name)} ${esc(v.plate)}</b> карточкасига сақланди (Авто → ҳужжатлар, «${esc(kind)}»).`,parse_mode:"HTML"});
    await permit(uid,chat,v,kind,till,text,r.id);
    return true;
    }
    const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
    const name = `${kind}_${bytes.length}.${ext}`;
    const { data: ex } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "documents");
    const same = (ex || []).find((r: Doc) => !r.data?.void && r.data?.link === "v:" + v.id && r.data?.name === name);
    if (same) {
      // 29.12: аввал сақланган жарима PDF'ига қарор санаси, рақами ва тури йўқ бўлса қўшилади (каналда номи шулардан тузилади)
      const add = Object.fromEntries(Object.entries({ ...extra, ...(till ? { until: till } : {}) }).filter(([k, x]) => x && !same.data?.[k]));
      if (kind === "Техпаспорт" || Object.keys(add).length) await admin.from("rp_docs").update({ data: { ...same.data, ...add, ...(kind === "Техпаспорт" ? { ts: Date.now() } : {}) } }).eq("user_id", uid).eq("coll", "documents").eq("id", same.id); await tg("sendMessage", { chat_id: chat, text: `📎 Бу файл ${esc(v.name)} ${esc(v.plate)} карточкасида аввал сақланган.`, parse_mode: "HTML" }); await permit(uid, chat, v, kind, till || same.data?.until || "", text, same.id); return true; }
    const aid = crypto.randomUUID();
    const up = await admin.storage.from("rp-files").upload(`${uid}/${aid}`, bytes, { contentType: mime || "image/jpeg", upsert: false });
    if (up.error) return false;
    await admin.from("rp_docs").upsert({ user_id: uid, coll: "documents", id: aid, data: { link: "v:" + v.id, kind, name, asset: aid, date: today(), ts: Date.now(), src: "bot", ...(till ? { until: till } : {}), ...extra } });
    await tg("sendMessage", { chat_id: chat, text: `📎 Файл <b>${esc(v.name)} ${esc(v.plate)}</b> карточкасига сақланди (Авто → ҳужжатлар, «${esc(kind)}»).`, parse_mode: "HTML" });
    await permit(uid, chat, v, kind, till, text, aid);
    return true;
  } catch (e) { console.error("attach", e); return false; }
}

// v21 (16.12): олдин ташланган техпаспорт матнларидан (rp_ocrlog) фақат БЎШ майдонларни тўлдириш.
// Стандарт ҳолатда фақат рўйхат (қайси авто, қайси майдон), ҳеч нарса ёзмайди. apply:true — бўш майдонлар ёзилади;
// fix:true — назорат рақами хато VIN тўғри ўқилгани билан алмаштирилади (эга алоҳида рухсат берса).
const RV_LBL: Record<string, string> = { vin: "VIN", techpass: "техпаспорт рақами", year: "йили", engine: "двигател рақами", bodyType: "тури", power: "қуввати", fuel: "ёқилғи", seats: "ўринлар", massFull: "тўла вазни", massEmpty: "юксиз вазни", owner: "эгаси", color: "ранги", modelFull: "модели", ownerAddress: "эгасининг манзили", techIssued: "техпаспорт берилган сана", techUntil: "техпаспорт муддати", ownerPinfl: "эгасининг ПИНФЛ/СТИР" };
async function refillCars(apply: boolean, fix: boolean) {
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || "")); if (!uid) return { error: "uid" };
  const cars = (await userDocs(uid, ["vehicles"]))("vehicles");
  const { data: logs } = await admin.from("rp_ocrlog").select("id,ts,tg_id,kind,t2,t1").order("ts", { ascending: true }).limit(2000);
  const W = new Map<string, { name: string; fill: Set<string>; fix: Set<string>; data: Doc }>();
  const lastFront = new Map<string, { plate: string; ts: number }>();
  let docs = 0, unmatched = 0;
  const put = (v: Doc, vals: Doc) => {
    const w = W.get(v.id) || { name: `${v.name || ""} ${v.plate || ""}`.trim(), fill: new Set<string>(), fix: new Set<string>(), data: (({ id: _i, ...x }) => ({ ...x }))(v) };
    for (const [k, x] of Object.entries(vals)) {
      if (!x) continue;
      if (k === "vin") { if (!vinCDok(String(x))) continue; if (!w.data.vin) { w.data.vin = x; w.fill.add(k); } else if (!vinCDok(String(w.data.vin).toUpperCase()) && String(w.data.vin).toUpperCase() !== x) { w.fix.add(k); if (fix) w.data.vin = x; } continue; }
      if (!w.data[k]) { w.data[k] = k === "year" ? String(x) : x; w.fill.add(k); }
    }
    W.set(v.id, w);
  };
  for (const r of (logs || []) as Doc[]) {
    const kind = String(r.kind).replace(/^pdf:/, "");
    if (kind === "techpass") {
      docs++;
      const p = parseVehicle(String(r.t2 || "")) || parseVehicle(String(r.t1 || "")) || parseVehicle(String(r.t2 || "") + "\n" + String(r.t1 || ""));
      const v = p && cars.find((x) => normPlate(x.plate) === normPlate(p.plate));
      if (!p || !v) { unmatched++; continue; }
      lastFront.set(String(r.tg_id), { plate: String(v.plate), ts: Date.parse(r.ts) });
      const vals: Doc = { vin: p.vin, techpass: p.techpass, year: p.year }; for (const k of FRONT_KEYS) vals[k] = p[k];
      put(v, vals);
    } else if (kind === "techback") {
      docs++;
      const tb = parseTechBack(String(r.t2 || "") + "\n" + String(r.t1 || ""));
      if (!tb) { unmatched++; continue; }
      const tpc = normPlate(tb.techpass);
      let v = cars.find((x) => (tb.vin && String(x.vin || "").toUpperCase() === tb.vin) || (tpc && x.techpass && normPlate(x.techpass) === tpc));
      if (!v) { const lf = lastFront.get(String(r.tg_id)); if (lf && Date.parse(r.ts) - lf.ts < 90 * 60e3) v = cars.find((x) => x.plate === lf.plate); }
      if (!v) { unmatched++; continue; }
      put(v, { vin: tb.vin, techpass: tb.techpass, year: tb.year, bodyType: tb.bodyType, engine: tb.engine, power: tb.power, fuel: tb.fuel, seats: tb.seats, massFull: tb.massFull, massEmpty: tb.massEmpty });
    }
  }
  const out = [...W.entries()].filter(([, w]) => w.fill.size || w.fix.size);
  if (apply) for (const [id, w] of out) await admin.from("rp_docs").upsert({ user_id: uid, coll: "vehicles", id, data: w.data });
  return { apply, fix, docs, unmatched, cars: out.map(([, w]) => ({ name: w.name, fill: [...w.fill].map((k) => RV_LBL[k] || k), fix: [...w.fix].map((k) => RV_LBL[k] || k) })) };
}
// Машинаси аниқланмаган ҳужжат йўқолмайди: Transport гуруҳи уланган бўлса, «Аниқланмаган» мавзусида машина тугмалари билан сўралади (rp-group, gra:)
async function askCar(m: Doc, fid: string, mime: string, kind: string, till: string): Promise<boolean> {
  let g: Doc | null = null; try { g = JSON.parse(await cfg("grp")); } catch { /* уланмаган */ }
  if (!g?.topics?.unk || g.hold) return false;
  await admin.from("rp_config").upsert({ key: "gra:" + crypto.randomUUID().slice(0, 8), value: JSON.stringify({ t: m.photo ? "photo" : "document", fid, mime, ts: Date.now(), arch: false, kind, till, cap: String(m.caption || "").slice(0, 200) }) });
  await tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: `📎 ${kind === "Ҳужжат" ? "Ҳужжатни" : `«${esc(kind)}»ни`} олдим, лекин қайси машинаники эканини билмадим.\nГуруҳдаги «Аниқланмаган» мавзусида машинасини танланг, ўз жойига тушади.` });
  return true;
}
async function forward(raw: string, secret: string) {
  return await fetch(BOT_FN, { method: "POST", headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret }, body: raw });
}
function parseAll(t: string) {
  const fine = parseFine(t);
  const sig = fine ? null : parseSignal(t);
  const pol = fine || sig || looksPay(t) || isDecision(t) ? null : parsePolicy(t);
  const veh = fine || pol || sig || isDecision(t) ? null : parseVehicle(t);
  return { fine, sig, pol, veh };
}

// Фақат тўлов чеки: жарима, полис, техпаспорт ёки ишончнома белгиси бўлса, тўлиқ текширув ишлайди
const payOnly = (t: string) => { if (!looksPay(t) || looksFine(t) || mibFine(t) || looksBack(t) || isPaper(docType(t) || "")) return false; const p = parseAll(t); return !(p.fine || p.sig || p.pol || p.veh); };
// Тўлов чеки (PDF, файл ёки расм): ҳужжат деб сақланмайди, пул ботига ўтади. У ерда тўлиқ текширилади (isPayDoc).
function looksPay(t: string): boolean {
  // v316: суғурта ёки нотариус пули тўлангани (Click, Payme чеки): полиснинг ўзи эмас. Пул ботига ўтади, у «янги машина ҳужжатигами?» деб сўрайди.
  if (/успешн|muvaffaqiyat|муваффақ/i.test(t) && /\d[\d\s.,]*\s?(сум|сўм|so['’‘ʻ`]?m|uzs)/i.test(t) && /транзакц|tranzaksiya|квитанц|kvitan|чек об оплат|to['’‘ʻ`]?lov cheki|тўлов чеки/i.test(t)
    && /страхов|осаго|osago|каско|kasko|sug['’‘ʻ`]?urta|су[ғг]урта|нотариус|нотариал|notarius|ишончнома|ishonchnoma|доверенност/i.test(t) && !/<<<|паспорт|pasport|passport|гувоҳнома|guvohnoma|(?:полис\S*|polis\S*)\s*(?:№|n[o°]|серия|seriya|рақами|raqami)|не ?оплачен|to['’‘ʻ`]?lanmagan|тўланмаган/i.test(t)) return true;
  // v314: тўланган хизмат чеки (давлат хизмати, жарима тўлови, қурилиш): пул ботига ўтади. Ҳали тўланмаган жарима экрани чек эмас.
  if (/штраф|жарима|jarima|госуслуг|госпошлин|my\.?gov|davlat\s+(?:xizmat|boji)|давлат\s+(?:хизмат|божи)|налог|soliq|солиқ|бюджет|byudjet|munis|қурилиш|qurilish|строй|stroy|строител|цемент|sement|коммунал|kommunal|электр|elektr|[ҳх]удуд\s?газ|hududgaz|газ\s?таъминот|gaz\s?ta['’‘ʻ`]?minot|газоснабж|водоснабж|водоканал|сув\s?таъминот|suv\s?ta['’‘ʻ`]?minot|сув\s?о[қк]ова|suv\s?oqova|иссиқлик|issiqlik|теплоснабж|чиқинди|chiqindi|мусор|тоза\s?ҳудуд|toza\s?hudud|домофон|мол[\s-]*мулк|mol[\s-]*mulk|кадастр|kadastr|лицев|(?:шахсий|shaxsiy)\s+(?:[ҳх]исоб|hisob)/i.test(t)
    && /\d[\d\s.,]*\s?(сум|сўм|so['’‘ʻ`]?m|uzs)/i.test(t) && /успешн|muvaffaqiyat|муваффақ|выполнен|(?<!не )(?<!не)оплачен|исполнен|(?<!не )проведен(?!и)|т[ўу]ланди|т[ўу]ланган|to['’‘ʻ`]?lan(?:di|gan)|o['’‘ʻ`]?tkazildi/i.test(t) && /квитанц|kvitan|чек|chek|оплат|оплач|плат[её]ж|т[ўу]лов|т[ўу]лан|to['’‘ʻ`]?l[oa][vn]/i.test(t)
    && !/<<<|паспорт|pasport|passport|гувоҳнома|guvohnoma|полис|polis|to['’‘ʻ`]?lanmagan|тўланмаган|не ?оплачен|сформировано постановление|скидка\s*50|50\s?%\s*(?:chegirma|чегирма)/i.test(t)) return true;
  if (/<<<|паспорт|pasport|passport|гувоҳнома|guvohnoma|полис|polis|постановлени|jarima|жарима/i.test(t)) return false;
  return /\d[\d\s.,]*\s?(сум|сўм|so['’‘ʻ`]?m|uzs)/i.test(t) && /успешн|muvaffaqiyat|выполнен|оплачен|исполнен|тўланди|to['’‘ʻ`]?landi|o['’‘ʻ`]?tkazildi/i.test(t)
    && /перевод|perevod|плат[её]ж|тўлов|to['’‘ʻ`]?lov|o['’‘ʻ`]?tkazma|квитанц|транзакц|tranzaksiya|получател|qabul qiluvchi/i.test(t);
}

Deno.serve((req) => SENDER.run(qNew(), async () => { const r = await handle(req); await qFlush(); return r; }));
async function handle(req: Request): Promise<Response> {
  let queued = false; // 44-иш: rp-hook2 навбатидан келган хабар
  try {
    if (req.headers.get("x-cron-secret")) {
      if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
      const b = await req.json().catch(() => ({}));
      if (b.job === "setup") {
        const secret = await cfg("webhook_secret");
        const info = await tg("getWebhookInfo", {});
        const url = b.target === "bot" ? BOT_FN : HOOK_FN;
        const a = await tg("setWebhook", { url, secret_token: secret, allowed_updates: info?.result?.allowed_updates?.length ? info.result.allowed_updates : ["message", "callback_query"] });
        return Response.json({ ok: a.ok, url });
      }
      // Синов: сақланган расмни ўқиб, натижасини қайтаради, ҳеч нарса ёзмайди
      if (b.job === "finetest") {
        const { data } = await admin.storage.from("rp-files").download(String(b.path || ""));
        if (!data) return Response.json({ error: "file" }, { status: 404 });
        const by = new Uint8Array(await data.arrayBuffer()), pr = await prepForOcr(by, by[0] === 0x89 ? "image/png" : "image/jpeg"), t = await ocrText(pr.bytes, pr.mime, "2"), f = parseFine(t);
        const raw: unknown[] = [], r2 = await fineTiles(by, pr.gray, pr.gray ? t : "", raw);
        return Response.json({ size: [by.length, pr.bytes.length], looks: looksFine(t), first: f, firstSure: !!f && fineSure(f, today()), tiles: r2?.fine || null, text: b.text ? { t, tiles: r2?.text, raw } : undefined });
      }
      if (b.job === "refill") return Response.json(await refillCars(!!b.apply, !!b.fix));
      return Response.json({ error: "job" }, { status: 400 });
    }
    const secret = await cfg("webhook_secret");
    if (req.headers.get("x-telegram-bot-api-secret-token") !== secret) return new Response("forbidden", { status: 403 });
    let raw = await req.text(), upd: Doc = {};
    try { upd = JSON.parse(raw); } catch { /* */ }
    queued = !!upd.rp;
    await qWho(upd.message?.from || upd.callback_query?.from);
    {const ctx=SENDER.getStore();if(ctx)ctx.noticeSource=privateDocSource(upd.message||upd.callback_query?.message,upd.message?.from||upd.callback_query?.from);}
    if (/^chg:[yn]:/.test(String(upd.callback_query?.data || ""))) { await answerChange(admin, tg, upd.callback_query); return new Response("ok"); } // одатда rp-hook2 жавоб беради
    if (/^fp:[do]:/.test(String(upd.callback_query?.data || ""))) { await finePayer(upd.callback_query); return new Response("ok"); }
    const m = upd.message;
    if (await qGate(m)) return new Response("ok");
    { const st = SENDER.getStore(); if (st && m?.from?.id) st.from = String(m.from.id); }
    const isPdf = !!m?.document && (m.document.mime_type === "application/pdf" || /\.pdf$/i.test(m.document.file_name || ""));
    const isImg = !!m && (m.photo || isPdf || (m.document && /^image\//.test(m.document.mime_type || "")));
    if (isImg && m.from?.id) {
      const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(m.from.id)).maybeSingle();
      // v20: рухсат берилган ходим (can_approve) юборса ҳам худди эгадагидек ишлайди, маълумот эганинг ҳисобига тушади
      if (al && (al.role === "owner" || al.can_approve)) {
        let fid = "", mime = "image/jpeg";
        if (m.photo) { const ps = [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)); fid = ps[ps.length - 1].file_id; }
        else { fid = m.document.file_id; mime = isPdf ? "application/pdf" : (m.document.mime_type || mime); }
        // 44-иш: навбатда файл бир марта ўқилган. Аниқ тўлов чеки бўлса, бу ерда қайта юкланмайди ва қайта ўқилмайди
        const rp = typeof upd.rp?.t2 === "string" ? upd.rp : null;
        if (rp && !rp.big && payOnly(rp.t2)) {
          await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: 0, kind: (isPdf ? "pdf:" : "") + "pay", t2: rp.t2.slice(0, 4000), t1: "" });
          const r = await forward(raw, secret);
          return new Response(await r.text(), { status: r.status });
        }
        const gf = await tg("getFile", { file_id: fid });
        const path = gf?.result?.file_path as string | undefined;
        if (path) {
          const orig = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
          const prep = await prepForOcr(orig, mime);
          const tooBig = isPdf && orig.length > 1000000;
          let [t2, t1] = rp ? [rp.t2 as string, typeof rp.t1 === "string" ? rp.t1 as string : tooBig ? "" : await ocrText(prep.bytes, prep.mime, "1")] : tooBig ? ["", ""] : await Promise.all([ocrText(prep.bytes, prep.mime, "2"), ocrText(prep.bytes, prep.mime, "1")]);
          if (rp) raw = JSON.stringify({ ...upd, rp: { ...rp, t1 } });
          // Катта ёки OCR ўқий олмаган PDF: ичидаги матн, у ҳам бўлмаса ичидаги расм
          let extra = "", locked = false;
          if (isPdf && (t2 + t1).trim().length < 40) {
            const p = typeof rp?.nt === "string" ? { text: rp.nt as string, locked: !!rp.locked } : await pdfText(orig, secret); extra = p.text; locked = p.locked;
            const j = !locked && extra.trim().length < 40 ? pdfJpeg(orig) : null;
            if (j) { const pj = await prepForOcr(j, "image/jpeg"); if (pj.bytes.length <= 1000000) extra = await ocrText(pj.bytes, pj.mime, "2"); }
            t2 = extra;
          }
          // Ишончнома, жавобгарлик, лицензия: техпаспорт ёки полис деб олинмайди, машина маълумоти ўзгармайди, файлнинг ўзи сақланади
          const paper = [t2, t1].map(docType).find(isPaper) || "";
          if (paper && !looksPay(t2 + "\n" + t1)) {
            const all = t2 + "\n" + t1, till = docUntil(t2) || docUntil(t1), cz = normPlate(all.toUpperCase().replace(/[^\p{L}\p{N}]/gu, ""));
            const { data: ow } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle(), who = await uidOf(String(ow?.tg_id || m.from.id));
            await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: orig.length, kind: (isPdf ? "pdf:" : "") + "paper", t2: paper, t1: "" }); // матни сақланмайди: ичида ЖШШИР бор
            if (who && (await attachToCar(who, m.chat.id, "", cz, paper, orig, mime, till, all) || await groupAttach(who, m.chat.id, String(m.caption || ""), orig, mime, paper, till, all) || await askCar(m, fid, mime, paper, till))) return new Response("ok");
            await tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: `⚠️ Бу «${esc(paper)}», лекин ичидаги рақамли машина рўйхатингизда топилмади. Сақланмади.\nИзоҳга машина рақамини (масалан, 188) ёзиб қайта юборинг.` });
            return new Response("ok");
          }
          let text = t2, res = parseAll(t2);
          if (!(res.fine || res.sig || res.pol || res.veh)) { text = t1; res = parseAll(t1); }
          if (!(res.fine || res.sig || res.pol || res.veh)) { text = t2 + "\n" + t1; res = parseAll(text); }
          if (res.pol && !res.pol.until) { const mt = t2 + "\n" + t1; const p2 = parsePolicy(mt); if (p2 && p2.until) { res.pol = p2; text = mt; } }
          // Техпаспорт олд томони: егаси ўқилмаса иккала OCR матнини бирлаштириб қайта очамиз
          if (res.veh && !res.veh.owner) { const v2 = parseVehicle(t2 + "\n" + t1); if (v2) { res.veh = { ...res.veh, ...Object.fromEntries(Object.entries(v2).filter(([, x]) => x)) }; text = t2 + "\n" + t1; } }
          // Ўзбекча жарима хира ёки сиқилган бўлса: расм бўлакларга бўлиниб, катталаштирилиб қайта ўқилади
          let fineBad = false;
          if (!isPdf && (res.fine ? !fineSure(res.fine, today()) : !(res.sig || res.pol || res.veh) && looksFine(t2 + "\n" + t1))) {
            const f2 = await fineTiles(orig, prep.gray, prep.gray ? t2 : "");
            if (f2) { res = { fine: f2.fine, sig: null, pol: null, veh: null }; text = f2.text; } else { res = { ...res, fine: null }; fineBad = true; }
          }
          const anyRes = !!(res.fine || res.sig || res.pol || res.veh);
          const both = t2 + "\n" + t1;
          let tb = anyRes ? null : parseTechBack(both);
          let bothText = both;
          const backLike = !anyRes && !isPdf && looksBack(both);
          if (!anyRes && !tb && backLike) {
            const vars = await enhanceVariants(orig);
            const outs = await Promise.all(vars.flatMap((v, i) => i === 0 ? [ocrText(v.bytes, v.mime, "2"), ocrText(v.bytes, v.mime, "1")] : [ocrText(v.bytes, v.mime, "2")]));
            bothText = both + "\n" + outs.join("\n");
            tb = parseTechBack(bothText);
          } else if (tb && (!tb.engine || !tb.fuel) && !isPdf) {
            const vars = await enhanceVariants(orig);
            const outs = await Promise.all(vars.slice(0, 1).flatMap((v) => [ocrText(v.bytes, v.mime, "2")]));
            bothText = both + "\n" + outs.join("\n");
            const tb2 = parseTechBack(bothText);
            if (tb2) tb = { ...tb, ...Object.fromEntries(Object.entries(tb2).filter(([, x]) => x)) } as typeof tb;
          }
          const kindLog = res.fine ? "fine" : res.sig ? "signal" : res.pol ? "policy" : res.veh ? "techpass" : tb ? "techback" : backLike ? "techback0" : "none";
          await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: orig.length, kind: (isPdf ? "pdf:" : "") + kindLog, t2: (bothText !== both ? t2.slice(0, 1500) + "\n--2nd pass--\n" + bothText.slice(both.length) : t2).slice(0, 4000), t1: t1.slice(0, 4000) });
          const compact = normPlate((text || "").toUpperCase().replace(/[^\p{L}\p{N}]/gu, ""));
          const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
          const uid = await uidOf(String(own?.tg_id || m.from.id));
          const { fine, sig, pol, veh } = res;
          if (uid && (fine || sig || pol || veh)) {
            if (fine) {
              const cars = (await userDocs(uid, ["vehicles"]))("vehicles"), read = fine.plate;
              fine.plate = fullPlate(cars, read);
              const known = cars.some((x) => normPlate(x.plate) === normPlate(fine.plate)), nr = known ? null : nearPlate(cars, read);
              if (nr) fine.plate = nr.plate;
              await saveFine(uid, m.chat.id, fine, nr ? { read, miss: nr.miss } : undefined); await attachToCar(uid, m.chat.id, fine.plate, compact, "Штраф", orig, mime, "", "", { ...(fine.date ? { on: fine.date } : {}), ...(fine.ref ? { ref: fine.ref } : {}), ...(fine.vtype ? { vt: fine.vtype } : {}) }); }
            else if (sig) { await saveSignal(uid, m.chat.id, sig); }
            else if (pol) { await savePolicy(uid, m.chat.id, pol, text); await attachToCar(uid, m.chat.id, pol.plate, compact, KIND_UZ[pol.kind], orig, mime, pol.guess ? "" : pol.until); }
            else { await saveVehicle(uid, m.chat.id, veh!); await attachToCar(uid, m.chat.id, String(veh!.plate), compact, "Техпаспорт", orig, mime); await topicRemember(uid, String(veh!.plate)); }
            return new Response("ok");
          }
          const mib = !fineBad && mibFine(both);
          if (uid && mib) { await mibReply(uid, m.chat.id, mib); return new Response("ok"); }
          if (uid && (tb || backLike)) {
            if (tb) {
              const cb = normPlate(bothText.toUpperCase().replace(/[^\p{L}\p{N}]/gu, ""));
              await saveTechBack(uid, m.chat.id, tb, cb, orig, mime);
            } else await saveBackNoData(uid, m.chat.id, orig, mime);
            return new Response("ok");
          }
          if (uid && fineBad) {
            // ўқилмаган асл файл сақланади: сабабини қайта юбормасдан текшириш учун (ёзув қўшилмайди)
            if (m.document) await admin.storage.from("rp-files").upload(`${uid}/unread/${crypto.randomUUID()}`, orig, { contentType: mime, upsert: false }).catch(() => null);
            if (m.document) { await tg("sendMessage", { chat_id: m.chat.id, text: "⚠️ Бу жарима расми, лекин машина рақами, санаси ёки суммаси аниқ ўқилмади. Иловага ёзилмади.\nИловада Авто → Штрафлар бўлимида қўлда киритинг." }); return new Response("ok"); }
            await tg("sendMessage", { chat_id: m.chat.id, text: "⚠️ Бу жарима расми, лекин Telegram уни сиқиб хира қилган, аниқ ўқиб бўлмади. Иловага ёзилмади.\nШу скриншотни «Файл» қилиб юборинг, шунда аниқ ўқилади." });
            return new Response("ok");
          }
          const pay = !SENDER.getStore()?.group && looksPay(both);
          if (uid && !pay && !m.caption && await attachToCar(uid, m.chat.id, "", compact, "Ҳужжат", orig, mime)) return new Response("ok");
          if (uid && SENDER.getStore()?.group) {
            if (await groupAttach(uid, m.chat.id, String(m.caption || ""), orig, mime)) return new Response("ok");
            await tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: "⚠️ Ҳужжат сақланмади: қайси машинага тегишли эканини билмадим.\nИзоҳга давлат рақамини (масалан, 188) ёзиб қайта ташланг ёки машинанинг мавзусига ташланг." });
            return new Response("ok");
          }
          if (uid && isPdf && !pay) {
            if (!SENDER.getStore()?.group && await askCar(m, fid, mime, "Ҳужжат", "")) return new Response("ok");
            await tg("sendMessage", { chat_id: m.chat.id, text: locked ? "🔒 PDF парол билан ёпилган, ўқий олмадим. Паролсиз файлини ёки скриншотини юборинг." : tooBig && !extra ? "⚠️ PDF 1 МБ дан катта, ўқиб бўлмади. Ҳужжатни скриншот қилиб расм сифатида юборинг." : "⚠️ PDF дан ҳужжат тури ва авто рақамини аниқлаб бўлмади. Ҳужжатни скриншот қилиб расм сифатида юборинг.\n\nЎқилган матн: " + (String(text || "").replace(/\s+/g, " ").slice(0, 300) || "бўш") });
            return new Response("ok");
          }
        }
      }
    }
    // гуруҳдан келган ҳужжат пул ботига ўтмайди (чек гуруҳдан ёзилмайди)
    if (SENDER.getStore()?.group) { await tg("sendMessage", { chat_id: m!.chat.id, parse_mode: "HTML", text: "⚠️ Ҳужжат сақланмади: файлни ўқиб бўлмади. Қайта ташланг." }); return new Response("ok"); }
    const r = await forward(raw, secret);
    return new Response(await r.text(), { status: r.status });
  } catch (e) {
    console.error("hook", e);
    return queued ? new Response("error", { status: 500 }) : new Response("ok"); // навбатдаги хабар қайта ишланади
  }
}
