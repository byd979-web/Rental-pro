// Telegram webhook (1-қатлам): админ ёки ходим юборган ҳайдовчи ҳужжатлари (паспорт / ID карта / ҳайдовчилик гувоҳномасининг олди ва орқаси) расмини таниб, ҳайдовчи карточкасини ўзи яратади ёки тўлдиради.
// Бу ҳужжатлар ҳеч қачон чек/тўлов сифатида ёзилмайди. Ҳужжат ҳайдовчиники бўлмаса — аслидек rp-hook га узатилади. Ҳар қандай хатода ҳам узатилади.
// {job:"setup"} (x-cron-secret) вебхукни шу функцияга қаратади ({target:"hook"} — олдингисига қайтаради).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { parseDriverDoc, CAP_HINT } from "./parse.js";
import { answer as qaAnswer, alerts as qaAlerts } from "./qa.js";

const BASE = Deno.env.get("SUPABASE_URL")!;
const HOOK_FN = `${BASE}/functions/v1/rp-hook`, SELF_FN = `${BASE}/functions/v1/rp-hook2`;
const admin = createClient(BASE, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
async function cfg(key: string) { const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle(); return data?.value || ""; }
let tok = "";
async function token() { if (tok) return tok; tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || ""; return tok; }
async function tg(method: string, body: Doc) {
  const r = await fetch(`https://api.telegram.org/bot${await token()}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({}));
}
const forward = (raw: string, secret: string) => fetch(HOOK_FN, { method: "POST", headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret }, body: raw });

async function ocrText(bytes: Uint8Array, mime: string, engine = "2"): Promise<string> {
  const key = Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld";
  const ext = /png/.test(mime) ? "png" : "jpg";
  const fd = new FormData();
  fd.append("apikey", key); fd.append("OCREngine", engine); fd.append("scale", "true"); fd.append("isOverlayRequired", "false"); fd.append("filetype", ext);
  fd.append("file", new Blob([bytes], { type: mime || "image/jpeg" }), `doc.${ext}`);
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 35000);
  try {
    const r = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (j.IsErroredOnProcessing || !j.ParsedResults) return "";
    return (j.ParsedResults as { ParsedText: string }[]).map((x) => x.ParsedText).join("\n");
  } catch { return ""; } finally { clearTimeout(to); }
}
async function prepForOcr(bytes: Uint8Array, mime: string): Promise<{ bytes: Uint8Array; mime: string }> {
  if (bytes.length <= 900000) return { bytes, mime };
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
async function attach(uid: string, link: string, kind: string, bytes: Uint8Array, mime: string) {
  try {
    const ext = /png/.test(mime) ? "png" : "jpg", name = `${kind}_${bytes.length}.${ext}`;
    const { data: ex } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "documents");
    if ((ex || []).some((r: Doc) => !r.data?.void && r.data?.link === link && r.data?.name === name)) return true;
    const aid = crypto.randomUUID();
    const up = await admin.storage.from("rp-files").upload(`${uid}/${aid}`, bytes, { contentType: mime || "image/jpeg", upsert: false });
    if (up.error) return false;
    await admin.from("rp_docs").upsert({ user_id: uid, coll: "documents", id: aid, data: { link, kind, name, asset: aid, date: today(), ts: Date.now(), src: "bot" } });
    return true;
  } catch (e) { console.error("att", e); return false; }
}
async function drivers(uid: string) {
  const { data: rows } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "drivers");
  return ((rows || []) as { id: string; data: Doc }[]).filter((r) => !r.data?.void);
}
async function saveBack(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string) {
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const lim = Date.now() - 3 * 3600e3;
  const d = (await drivers(uid)).filter((r) => +r.data.botTs > lim).sort((a, b) => +b.data.botTs - +a.data.botTs)[0];
  if (!d) { await say("🪪 Бу ҳайдовчилик гувоҳномасининг <b>орқа томони</b>. Чек ёки тўлов эмас, ҳисобга ёзилмади.\nАввал гувоҳноманинг олд томонини (исм ва рақам бор томонини) юборинг, кейин орқасини — шунда ўша ҳайдовчига бириктираман."); return; }
  const data: Doc = { ...d.data, botTs: Date.now() };
  if (p.cat && String(p.cat).length > String(data.cat || "").length) data.cat = p.cat;
  if (p.until && !data.licenseUntil) data.licenseUntil = p.until;
  if (p.serial && !String(data.note || "").includes(p.serial)) data.note = [data.note, `Гувоҳнома картаси серияси ${p.serial}`].filter(Boolean).join(". ");
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id: d.id, data });
  const saved = await attach(uid, "d:" + d.id, "Гувоҳнома (орқа)", bytes, mime);
  await say(`🪪 Ҳайдовчилик гувоҳномасининг <b>орқа томони</b> — <b>${esc(data.name)}</b> карточкасига қўшилди${p.cat ? `\nТоифалар: ${esc(data.cat)}` : ""}${saved ? "\nРасм карточкага сақланди." : ""}\nБу чек ёки тўлов эмас, ҳисобга ёзилмади.\n⚠️ Бошқа ҳайдовчиники бўлса, иловада тўғрилаб қўйинг.`);
}
async function saveDriver(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string) {
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const list = await drivers(uid);
  const nm = norm(p.name);
  const toks = p.name ? String(p.name).toUpperCase().split(/\s+/).filter((t: string) => t.length >= 3) : [];
  let d = list.find((r) => (p.pinfl && r.data.pinfl === p.pinfl) || (p.passport && norm(r.data.passport) === norm(p.passport)) || (p.license && norm(r.data.license) === norm(p.license)) || (nm && norm(r.data.name) === nm));
  if (!d && toks.length >= 2) d = list.find((r) => { const n2 = String(r.data.name || "").toUpperCase(); return toks.filter((t: string) => n2.includes(t)).length >= 2; });
  if (!d && toks.length === 1) d = list.find((r) => String(r.data.name || "").toUpperCase().startsWith(toks[0]));
  if (!d) {
    const lim = Date.now() - 2 * 3600e3;
    d = list.filter((r) => r.data.src === "bot" && +r.data.botTs > lim && (p.kind === "lic" ? !r.data.license : !r.data.passport)).sort((a, b) => +b.data.botTs - +a.data.botTs)[0];
    if (d && p.name && d.data.name && d.data.name !== "Номи ўқилмади") d = undefined;
  }
  const isNew = !d;
  const id = d ? d.id : "d_" + (slug(p.name || "") || (norm(p.passport || p.license || p.pinfl) || crypto.randomUUID().slice(0, 8)).toLowerCase());
  const data: Doc = d ? { ...d.data } : { name: p.name || "Номи ўқилмади", phone: "", created: today(), src: "bot" };
  data.botTs = Date.now();
  const set = (k: string, v: unknown) => { if (v && !data[k]) data[k] = v; };
  if (p.name && (!data.name || data.name === "Номи ўқилмади" || (String(p.name).length > String(data.name).length && String(p.name).toUpperCase().startsWith(String(data.name).toUpperCase())))) data.name = p.name;
  set("birth", p.birth); set("pinfl", p.pinfl);
  if (p.kind === "lic") { set("license", p.license); if (p.until) data.licenseUntil = p.until; set("cat", p.cat); }
  else { set("passport", p.passport); set("issued", p.issued); if (p.until) data.passportUntil = p.until; }
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id, data });
  const saved = await attach(uid, "d:" + id, p.kind === "lic" ? "Гувоҳнома" : "Паспорт", bytes, mime);
  const L = [
    `Ф.И.Ш.: <b>${data.name && data.name !== "Номи ўқилмади" ? esc(data.name) : "⚠️ ўқилмади"}</b>`,
    data.birth ? `Туғилган: ${dmy(data.birth)}` : "",
    data.passport ? `Паспорт/ID: ${esc(data.passport)}${data.passportUntil ? " (" + dmy(data.passportUntil) + " гача)" : ""}` : "",
    data.pinfl ? `ПИНФЛ: <code>${esc(data.pinfl)}</code>` : "",
    data.license ? `Гувоҳнома: ${esc(data.license)}${data.licenseUntil ? " (" + dmy(data.licenseUntil) + " гача)" : ""}${data.cat ? ", тоифа " + esc(data.cat) : ""}` : "",
  ].filter(Boolean).join("\n");
  await say(`👤 <b>Ҳайдовчи ҳужжати ўқилди</b> (${p.kind === "lic" ? "ҳайдовчилик гувоҳномаси" : "паспорт / ID карта"})\n${L}\n\n✅ ${isNew ? "Янги ҳайдовчи қўшилди" : "Ҳайдовчи карточкаси тўлдирилди"} (Ҳайдовчилар)${saved ? ", расм карточкага сақланди" : ""}. Бу чек ёки тўлов эмас, ҳисобга ёзилмади.${data.name === "Номи ўқилмади" || !data.name ? "\n⚠️ Исмни ўқий олмадим, иловада тўғрилаб қўйинг." : ""}${data.phone ? "" : "\nТелефон рақамини иловада киритинг."}`);
}


const num = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ");
const nrm = (t: unknown) => String(t ?? "").toLowerCase().replace(/[^a-zа-яёўқғҳ0-9]/gi, "");
function rtotal(r: Doc, td: string) {
  if (!r.daily) return +r.total || 0;
  if (r.from > td) return 0;
  const n = Math.round((new Date(r.end || td).getTime() - new Date(r.from).getTime()) / 864e5) + (r.end ? 0 : 1);
  const off = Math.floor(n / 30) * (+r.offDays || 0);
  return Math.max(1, n - off) * r.daily;
}
// Ижарачи/ҳайдовчи ботга /balans ёзса: телефон орқали топиб, ўз балансини юборади.
async function balance(chat: number, dry?: Doc): Promise<string> {
  const say = async (text: string, html = false) => { if (!dry) await tg("sendMessage", { chat_id: chat, text, ...(html ? { parse_mode: "HTML" } : {}) }); return text; };
  const tc = dry || (await admin.from("rp_tenant_chats").select("user_id,phone9").eq("chat_id", String(chat)).limit(1).maybeSingle()).data;
  if (!tc) return await say("Аввал телефон рақамингизни юборинг (пастдаги «📱 Рақамни юбориш» тугмаси), шундан кейин балансингизни кўра оласиз.");
  const p9 = String(tc.phone9 || "").slice(-9), uid = tc.user_id, td = today();
  const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["drivers", "rentals", "ops", "fines", "vehicles"]);
  const by = (c: string) => (rows || []).filter((x: Doc) => x.coll === c && !x.data?.void).map((x: Doc) => ({ ...x.data, id: x.id }));
  const ph = (t: unknown) => String(t ?? "").replace(/\D/g, "").slice(-9);
  const D = by("drivers").filter((d: Doc) => p9 && ph(d.phone) === p9);
  const dIds = new Set(D.map((d: Doc) => d.id)), names = new Set(D.map((d: Doc) => nrm(d.name)));
  const R = by("rentals").filter((r: Doc) => dIds.has(r.driver) || (p9 && ph(r.phone) === p9) || (!r.driver && names.has(nrm(r.tenant))));
  if (!R.length) return await say("Сизнинг номингизга ижара топилмади. Саволингиз бўлса, Админга ёзинг.");
  const ids = new Set(R.map((r: Doc) => r.id));
  const acc = R.reduce((a: number, r: Doc) => a + rtotal(r, td), 0);
  const paid = by("ops").filter((o: Doc) => ids.has(o.rental) && o.kind !== "out").reduce((a: number, o: Doc) => a + (+o.amount || 0), 0);
  const V: Doc = Object.fromEntries(by("vehicles").map((v: Doc) => [v.id, v]));
  const tn = new Set(R.map((r: Doc) => nrm(r.tenant)));
  const fineOwner = (f: Doc) => { const r = by("rentals").find((r: Doc) => r.vehicle === f.vehicle && r.from <= f.date && (!r.end || r.end >= f.date)); return r ? nrm(r.tenant) : ""; };
  const Fi = by("fines").filter((f: Doc) => !f.paid && (dIds.has(f.driver) || tn.has(nrm(f.driverName || fineOwner(f)))));
  const fu = Fi.reduce((a: number, f: Doc) => a + (+f.amount || 0), 0);
  const open = R.filter((r: Doc) => !r.end && r.daily);
  const bal = paid - acc - fu;
  const L = [`💰 <b>Балансингиз</b> (${dmy(td)})`, ""];
  for (const r of open) L.push(`🚗 ${esc(V[r.vehicle]?.plate || "")} · ${dmy(r.from)} дан · ${num(r.daily)} сўм/кун`);
  L.push(`Ижара ҳисобланди: ${num(acc)} сўм`, `Тўладингиз: ${num(paid)} сўм`);
  if (Fi.length) L.push(`Тўланмаган штрафлар: ${Fi.length} та, ${num(fu)} сўм`);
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
  const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["rentals", "drivers", "vehicles", "documents"]);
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
  if (path) { const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer()); saved = await attach(uid, "c:" + c.id, "Ҳисоблагич", bytes, mime); }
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
  const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["vehicles", "rentals", "ops", "fines"]);
  const by = (c: string) => (rows || []).filter((x: Doc) => x.coll === c && !x.data?.void).map((x: Doc) => ({ ...x.data, id: x.id }));
  return qaAnswer(text, { vehicles: by("vehicles"), rentals: by("rentals"), ops: by("ops"), fines: by("fines") }, today());
}
async function staffQA(m: Doc): Promise<boolean> {
  const txt = await qaText(String(m.text || ""));
  if (!txt) return false;
  await tg("sendMessage", { chat_id: m.chat.id, text: txt.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true });
  return true;
}

async function ownerData(colls: string[]) {
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await uidOf(String(own?.tg_id || ""));
  if (!uid) return null;
  const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", colls);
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
  [/мой|moy|масл|maslo|oil/i, "Мой алмаштириш"], [/шина|shina|балон|ballon|баллон|покрышк|резин/i, "Шина"],
  [/ёқилғи|ёкилги|yoqilg|бензин|benzin|газ|gaz|пропан|метан|metan|заправ|zapravk|зарядк|zaryad/i, "Ёқилғи"],
  [/ювиш|yuvish|мойка|moyka/i, "Ювиш"], [/запчаст|zapchast|эҳтиёт|ehtiyot|колодк|kolodk|фильтр|filtr|аккумулятор|akkumulyator/i, "Эҳтиёт қисмлар"],
  [/таъмир|ta'mir|tamir|ремонт|remont|уста|usta|кузов|kuzov|покраск|bo'yoq/i, "Таъмирлаш"],
  [/харажат|xarajat|расход|rasxod|чек|chek/i, "Бошқа"],
];
const expType = (t: string) => EXP_TYPES.find(([re]) => re.test(t))?.[1] || null;
function capAmount(t: string): number {
  const s = t.toLowerCase().replace(/(\d)[  .,](?=\d{3}(\D|$))/g, "$1");
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(млн|mln|million|миллион)/); if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1e6);
  const k = s.match(/(\d+(?:[.,]\d+)?)\s*(минг|ming|тыс|k\b)/); if (k) return Math.round(parseFloat(k[1].replace(",", ".")) * 1e3);
  const n = [...s.matchAll(/(?<![\d])(\d{4,9})(?![\d])/g)].map((x) => +x[1]).filter((x) => x >= 1000);
  return n.length ? Math.max(...n) : 0;
}
function ocrAmount(t: string): number {
  const U = t.replace(/ /g, " ");
  const lines = U.split(/\n/);
  const pick = (l: string) => [...l.replace(/(\d)[ .,](?=\d{3}(\D|$))/g, "$1").matchAll(/(?<![\d])(\d{3,9})(?:[.,]\d{1,2})?(?![\d])/g)].map((x) => +x[1]).filter((x) => x >= 1000 && x <= 99999999);
  for (const re of [/итого|jami|жами|всего|к оплате|summa|сумма|total|to'lov|тўлов/i, /сум|so'm|sum|uzs/i]) {
    const c = lines.filter((l) => re.test(l)).flatMap(pick); if (c.length) return Math.max(...c);
  }
  return 0;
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
    ? `🧾 <b>Харажат</b>\n🚗 ${esc(vn)}\n📂 ${type}\n💰 <b>${num(amount)} сўм</b> (${src})\n📅 ${dmy(today())}\n📝 ${esc(note)}\n\nТўғри бўлса «✅ Ёзиш» ни босинг. Сумма нотўғри бўлса, «❌» ни босиб, суммани изоҳга ёзиб қайта юборинг.`
    : `🧾 ${esc(vn)} · ${type}\n⚠️ Суммани топа олмадим. Расмни изоҳда сумма билан қайта юборинг, масалан: «${String(v.plate || "").replace(/\D/g, "").slice(-3) || "821"} мой 350000».`;
  await tg("sendMessage", { chat_id: m.chat.id, text: txt, parse_mode: "HTML", ...(amount ? { reply_markup: { inline_keyboard: [[{ text: "✅ Ёзиш", callback_data: "ex:ok:" + id }, { text: "❌ Бекор", callback_data: "ex:no:" + id }]] } } : {}) });
  return true;
}
async function expenseAnswer(cq: Doc) {
  const [, ans, id] = String(cq.data).split(":");
  const { data: row } = await admin.from("rp_docs").select("user_id,data").eq("coll", "pending").eq("id", id).limit(1).maybeSingle();
  const p: Doc | undefined = row?.data;
  const done = (t: string) => tg("answerCallbackQuery", { callback_query_id: cq.id, text: t });
  await tg("editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
  if (!row || !p || p.done) { await done("Аллақачон кўриб чиқилган"); return; }
  await admin.from("rp_docs").update({ data: { ...p, done: ans } }).eq("user_id", row.user_id).eq("coll", "pending").eq("id", id);
  if (ans !== "ok") { await done("Бекор қилинди"); await tg("sendMessage", { chat_id: cq.message.chat.id, text: "❌ Харажат ёзилмади." }); return; }
  const { data: vr } = await admin.from("rp_docs").select("data").eq("user_id", row.user_id).eq("coll", "vehicles").eq("id", p.vehicle).maybeSingle();
  const b = vr?.data?.buyDate, g = b ? (Date.parse(p.date) - Date.parse(b)) / 864e5 : 99;
  const capex = g >= -5 && g <= 5;
  const opId = "bx_" + id.slice(3);
  const { data: dup } = await admin.from("rp_docs").select("id").eq("user_id", row.user_id).eq("coll", "ops").eq("id", opId).maybeSingle();
  if (!dup) await admin.from("rp_docs").insert({ user_id: row.user_id, coll: "ops", id: opId, data: { kind: "out", type: p.type, amount: p.amount, vehicle: p.vehicle, date: p.date, ts: Date.now(), note: p.note || p.type, capex, src: "bot", by: String(cq.from?.id || "") } });
  if (p.asset) await admin.from("rp_docs").upsert({ user_id: row.user_id, coll: "documents", id: p.asset, data: { link: "v:" + p.vehicle, kind: "Чек: " + p.type, name: `chek_${p.date}.${p.ext || "jpg"}`, asset: p.asset, date: p.date, ts: Date.now(), src: "bot" } });
  await done("Ёзилди");
  await tg("sendMessage", { chat_id: cq.message.chat.id, text: `✅ Харажат ёзилди: ${p.type}, ${num(+p.amount)} сўм${capex ? " (машина таннархига қўшилди, сотиб олинганидан 5 кун ичида)" : ""}. Чек расми машина ҳужжатларига сақланди.` });
}

// Ижара шартномаси: иловадан PDF ҳайдовчига юборилади, у «Розиман» деб тасдиқлайди.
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
  const L = [`📄 <b>Ижара шартномаси</b>`, `🚗 ${esc(v.plate || "")} ${esc([v.brand, v.model].filter(Boolean).join(" ") || v.name || "")}`, `📅 ${dmy(r.from)} дан`, r.daily ? `💰 Кунлик тўлов: ${num(+r.daily)} сўм` : "", +r.deposit ? `🔒 Депозит: ${num(+r.deposit)} сўм` : "", "", "Шартнома билан танишиб чиқинг. Шартларга рози бўлсангиз «✅ Розиман» тугмасини босинг."].filter((x) => x !== "");
  const s = await tg("sendMessage", { chat_id: chat, text: L.join("\n"), parse_mode: "HTML", reply_markup: { inline_keyboard: [[{ text: "✅ Розиман", callback_data: "rent:ok:" + id }, { text: "❌ Рози эмасман", callback_data: "rent:no:" + id }]] } });
  if (!s.ok) return { error: "Telegram юбормади: " + (s.description || "") };
  await admin.from("rp_docs").update({ data: { ...r, signSentAt: new Date().toISOString(), signChat: chat, signOk: null } }).eq("user_id", uid).eq("coll", "rentals").eq("id", id);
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

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let raw = "", secret = "";
  try {
    if (req.headers.get("x-cron-secret")) {
      if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
      const b = await req.json().catch(() => ({}));
      if (b.job === "setup") {
        const ws = await cfg("webhook_secret");
        const info = await tg("getWebhookInfo", {});
        const url = b.target === "hook" ? HOOK_FN : SELF_FN;
        const a = await tg("setWebhook", { url, secret_token: ws, allowed_updates: info?.result?.allowed_updates?.length ? info.result.allowed_updates : ["message", "callback_query"] });
        return Response.json({ ok: a.ok, url });
      }
      if (b.job === "balance") return Response.json({ text: await balance(0, { user_id: b.user_id, phone9: b.phone9 }) });
      if (b.job === "alerts") return Response.json(await morningAlerts(!!b.dry));
      if (b.job === "qa") return Response.json({ text: await qaText(String(b.text || "")) });
      if (b.job === "parse") return Response.json(parseDriverDoc(String(b.text || ""), !!b.hint));
      return Response.json({ error: "job" }, { status: 400 });
    }
    if (!req.headers.get("x-telegram-bot-api-secret-token") && /^Bearer /i.test(req.headers.get("authorization") || "")) {
      const b = await req.json().catch(() => ({}));
      if (b.job === "actsend") return Response.json(await actSend(req, String(b.id || "")), { headers: CORS });
      if (b.job === "rentsend") return Response.json(await rentSend(req, String(b.id || ""), String(b.asset || "")), { headers: CORS });
      return Response.json({ error: "job" }, { status: 400, headers: CORS });
    }
    secret = await cfg("webhook_secret");
    if (req.headers.get("x-telegram-bot-api-secret-token") !== secret) return new Response("forbidden", { status: 403 });
    raw = await req.text();
    let upd: Doc = {};
    try { upd = JSON.parse(raw); } catch { /* */ }
    if (upd.callback_query && /^act:(ok|no):/.test(String(upd.callback_query.data || ""))) { await actAnswer(upd.callback_query); return new Response("ok"); }
    if (upd.callback_query && /^rent:(ok|no):/.test(String(upd.callback_query.data || ""))) { await rentAnswer(upd.callback_query); return new Response("ok"); }
    if (upd.callback_query && /^ex:(ok|no):/.test(String(upd.callback_query.data || ""))) { await expenseAnswer(upd.callback_query); return new Response("ok"); }
    const m = upd.message;
    if (m?.text && m.chat?.type === "private" && /^\/?(ҳисоблагич|хисоблагич|hisoblagich|счетчик|счётчик)$/i.test(String(m.text).trim())) {
      await tg("sendMessage", { chat_id: m.chat.id, text: "📷 Ҳисоблагич (свет, газ, сув) расмини олинг ва изоҳга «ҳисоблагич» ёки «свет» / «газ» / «сув» деб ёзиб юборинг. Рақамлар аниқ кўринсин." });
      return new Response("ok");
    }
    if (m?.text && /^\/?(balans|баланс|balance|qarzim|қарзим)(@\w+)?(\s|$)/i.test(String(m.text).trim()) && m.chat?.type === "private") {
      const { data: st } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(m.from?.id)).maybeSingle();
      if (!st) { await balance(m.chat.id); return new Response("ok"); }
    }
    if (m?.text && m.chat?.type === "private" && !String(m.text).trim().startsWith("/") && !m.reply_to_message) {
      const { data: st1 } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", String(m.from?.id)).maybeSingle();
      if (st1 && await staffQA(m)) return new Response("ok");
    }
    const isImg = !!m && (m.photo || (m.document && /^image\//.test(m.document.mime_type || "")));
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
    if (isImg && m.from?.id) {
      const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(m.from.id)).maybeSingle();
      if (al && (al.role === "owner" || al.can_approve)) {
        const hint = CAP_HINT.test(String(m.caption || ""));
        let fid = "", mime = "image/jpeg";
        if (m.photo) { const ps = [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)); fid = ps[ps.length - 1].file_id; }
        else { fid = m.document.file_id; mime = m.document.mime_type || mime; }
        const gf = await tg("getFile", { file_id: fid });
        const path = gf?.result?.file_path as string | undefined;
        if (path) {
          const orig = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
          const prep = await prepForOcr(orig, mime);
          let t2 = await ocrText(prep.bytes, prep.mime, "2");
          let p = parseDriverDoc(t2, hint);
          if (!p && (hint || !t2.trim())) { const t1 = await ocrText(prep.bytes, prep.mime, "1"); if (t1.trim()) { const p1 = parseDriverDoc(t1, hint); if (p1) { p = p1; t2 = t1; } else if (!t2.trim()) t2 = t1; } }
          if (p || hint) {
            const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
            const uid = await uidOf(String(own?.tg_id || m.from.id));
            if (uid) {
              await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: orig.length, kind: "driverdoc:" + (p ? p.kind : "hint-unread"), t2: t2.slice(0, 4000), t1: "" });
              if (p?.kind === "licback") await saveBack(uid, m.chat.id, p, orig, mime);
              else if (p) await saveDriver(uid, m.chat.id, p, orig, mime);
              else await tg("sendMessage", { chat_id: m.chat.id, text: "🪪 Изоҳга кўра бу шахсий ҳужжат, лекин матнини ўқий олмадим. Чек ёки тўлов сифатида ёзилмади.\nЁруғроқ жойда, ҳужжат бутун кўринадиган қилиб қайта суратга олиб юборинг." });
              return new Response("ok");
            }
          }
        }
      }
    }
  } catch (e) { console.error("hook2", e); }
  try { const r = await forward(raw, secret); return new Response(await r.text(), { status: r.status }); } catch (e) { console.error("fwd", e); return new Response("ok"); }
});
