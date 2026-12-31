// Transport гуруҳи (эга, 24.12): ҳар машина ва ҳар уйга мавзу, қадалган расмли карточка ва олтита тугма, чеклар нусхаси, «Бугунги ҳолат».
// Бу функция ҳисобга ҲЕЧ НАРСА ёзмайди: пул, жарима ва муддатларни фақат ўқийди. Ёзадигани: rp_config даги ўз ҳолати ва архивга ташланган файл (documents).
// Кириш: 1) rp-hook2 дан гуруҳ хабари ва «gp:» тугмалари (webhook калити билан), 2) {ping:true} — янги чек тушди, 3) cron {job:"sync"}.
// Эга гуруҳга «улаш» деб ёзиб, ботдаги «Шу гуруҳга улаш»ни босмагунча функция гуруҳга ҳеч нарса ёзмайди.
// rp_config: grp (гуруҳ ва мавзулар), grc:<чек> (нусха қаерда), grv:<хабар> (очиқ бўлим), gra:<id> (аниқланмаган файл), grf:<хабар> (ўқилиш навбатидаги файл), gfi:<файл> (Telegram'даги нусхаси, дарров очилади), grt:<гуруҳ>:<мавзу> (гуруҳда олдиндан бор мавзу кимники), grq:<мавзу> (юбориладиган ҳайдовчи ҳужжатлари навбати), grz:<хабар> (юборилган ҳужжат, «Орқага»да ёки 10 дақиқада олинади).
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { ACTOR, actorFetch, wrapServe } from "../_shared/actor.js";
import { docType, docUntil, isPaper } from "../_shared/doctype.js";
import { pdfJpeg, pdfText } from "../_shared/pdf.js";
import { PK, applyPermit } from "../_shared/permit.js";
import { docName, extOf, renameKind } from "../_shared/docname.js";
import { SHELF, UNK, sendPlan, dmy, plateNum, until, carMain, carView, esc, expText, fineCopy, homeMain, homeView, idBackOf, NEED, invText, isIdBack, isPerson, freshIn, freshOf, kbMain, newestIn, keyFrom, kindFrom, noteHead, nowText, rcptKey, rcptText, topicKey, topicsOf } from "./view.js";

const SITE = "https://byd979-web.github.io/Rental-pro/", BOT_URL = "https://t.me/manzul_rentbot", REGION = "ap-south-1"; // база Мумбайда
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { global: { fetch: actorFetch() }, auth: { persistSession: false, autoRefreshToken: false } });
wrapServe(); // 🕓 ким ўзгартирди
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
type Topic = { key: string; kind: string; id?: string; rooms?: string[]; name: string; icon: string[] };
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const must = <X extends { error: unknown }>(r: X): X => { if (r.error) throw r.error; return r; };
async function cfg(key: string): Promise<string> { return must(await admin.from("rp_config").select("value").eq("key", key).maybeSingle()).data?.value || ""; }
const put = async (key: string, v: unknown) => { must(await admin.from("rp_config").upsert({ key, value: typeof v === "string" ? v : JSON.stringify(v) })); };
const drop = async (key: string) => { must(await admin.from("rp_config").delete().eq("key", key)); };
const parse = (s: string): Doc | null => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
async function many(prefix: string): Promise<Doc[]> { const { data } = must(await admin.from("rp_config").select("key,value").like("key", prefix + "%").limit(500)); return (data || []).map((r: Doc) => ({ ...parse(r.value), key: r.key })); }
const hash = (s: string) => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 33) ^ (c + 7); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };

// ---- Telegram ----
let tok = "";
async function token() { if (!tok) tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || ""; return tok; }
async function tg(method: string, body: Doc | FormData): Promise<Doc> {
  const f = body instanceof FormData;
  const r = await fetch(`https://api.telegram.org/bot${await token()}/${method}`, { method: "POST", ...(f ? {} : { headers: { "content-type": "application/json" } }), body: f ? body : JSON.stringify(body) });
  return await r.json().catch(() => ({ ok: false, description: "json" }));
}
const HTML = { parse_mode: "HTML" }, NOPREV = { link_preview_options: { is_disabled: true } };
const SAME = /not modified/i, NO_TOPIC = /thread not found|TOPIC_DELETED|TOPIC_ID_INVALID/i, NO_MSG = /message (to edit|can't be edited|to delete)? ?not found|MESSAGE_ID_INVALID|message to edit not found/i, NO_CHAT = /chat not found|bot was kicked|not a forum|not enough rights|CHAT_ADMIN_REQUIRED|have no rights|not a member/i;
// Telegram гуруҳга дақиқасига 20 тагача хабар қабул қилади. Ҳар айланишда озгина ёзилади, қолгани кейингисида давом этади.
const MAX = 14, MAX_MS = 45000;
class Stop extends Error {}

// ---- маълумот ----
const COLLS = ["contracts", "ops", "properties", "rentals", "drivers", "vehicles", "fines", "settings", "permits", "tasks", "documents", "investors", "payouts", "pending", "gnotes"];
async function load(uid: string, colls = COLLS): Promise<Doc> {
  const D: Doc = Object.fromEntries(COLLS.map((c) => [c, {}]));
  // Саҳифалар бирданига сўралади: база бир сўровга 1000 тадан кўп бермайди
  for (let from = 0, k = colls.includes("ops") ? 3 : 1; ; from += k * 1000) {
    const P = await Promise.all(Array.from({ length: k }, (_, i) => admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", colls).order("coll").order("id").range(from + i * 1000, from + i * 1000 + 999)));
    for (const p of P) for (const r of must(p).data || []) D[r.coll][r.id] = r.data;
    if ((P[k - 1].data || []).length < 1000) return D;
  }
}
// Сўнгги ўзгариш белгиси: ҳеч нарса ўзгармаган бўлса, ҳамма маълумот қайта юкланмайди. vehicles GPS туфайли доим ўзгаради, у соатига бир марта ўқилади.
async function signature(uid: string): Promise<string> {
  const C = COLLS.filter((c) => c !== "vehicles");
  const a = must(await admin.from("rp_docs").select("updated_at", { count: "exact" }).eq("user_id", uid).in("coll", C).order("updated_at", { ascending: false }).limit(1));
  return `${a.count}|${a.data?.[0]?.updated_at || ""}`;
}
const RCOLS = "id,contract_id,chat_id,tg_file_id,status,amount,paid_date,paid_time,flags,created_at";
async function receipts(uid: string, first: boolean): Promise<Doc[]> {
  const lim = new Date(Date.now() - 14 * 864e5).toISOString();
  const [a, b, c, d] = await Promise.all([
    admin.from("rp_receipts").select(RCOLS).eq("user_id", uid).gte("created_at", lim).order("created_at", { ascending: true }).limit(1000),
    admin.from("rp_receipts").select(RCOLS).eq("user_id", uid).in("status", ["pending", "error"]).limit(200),
    first ? admin.from("rp_receipts").select(RCOLS).eq("user_id", uid).eq("status", "approved").order("created_at", { ascending: true }).limit(1000) : Promise.resolve({ data: [], error: null }),
    admin.from("rp_receipts").select(RCOLS).eq("user_id", uid).gte("decided_at", lim).limit(1000), // эски чек кеч тасдиқланса ҳам нусхаси ўзгарсин
  ]);
  const M = new Map<string, Doc>(); for (const q of [c, a, b, d]) for (const r of must(q as { data: Doc[]; error: unknown }).data || []) if (!/^(fwd|choice):/.test(String(r.contract_id))) M.set(String(r.id), r); // 43-иш: ҳайдовчиси ҳали танланмаган чек гуруҳга чиқмайди
  return [...M.values()];
}
// ---- Тез тугмалар (эга, 25.12): ҳар карточканинг бўлимлари олдиндан тайёрлаб қўйилади (grw:<карточка>) ----
// Босилганда маълумот қайта юкланмайди. Тайёрлангандан кейин бирор нарса ўзгарган бўлса (ҳужжат, тўлов, чек ёки кун), аввалгидек янгидан ўқилади.
const VIEWS: Record<string, number[]> = { car: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], home: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
async function rsigOf(uid: string): Promise<string> {
  const [a, b] = await Promise.all([
    admin.from("rp_receipts").select("created_at", { count: "exact" }).eq("user_id", uid).order("created_at", { ascending: false }).limit(1),
    admin.from("rp_receipts").select("decided_at").eq("user_id", uid).not("decided_at", "is", null).order("decided_at", { ascending: false }).limit(1),
  ]);
  return `${must(a).count}|${a.data?.[0]?.created_at || ""}|${must(b).data?.[0]?.decided_at || ""}`;
}
// Машинанинг GPS'дан бошқа маълумоти (рақам, суғурта ва ҳоказо) ўзгарса ҳам бўлимлар қайта тайёрланади
async function vsigOf(uid: string): Promise<string> {
  const { data } = must(await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "vehicles").order("id"));
  return hash(JSON.stringify((data || []).map((r: Doc) => [r.id, Object.entries(r.data || {}).filter(([k]) => !/^gps|^lastAt$/.test(k))])));
}
// Telegram'га аввал юкланган нусхалар (gfi:<файл>)
async function gfis(A: string[]): Promise<Map<string, Doc>> {
  const M = new Map<string, Doc>();
  for (let i = 0; i < A.length; i += 100) for (const r of must(await admin.from("rp_config").select("key,value").in("key", A.slice(i, i + 100).map((a) => "gfi:" + a))).data || []) { const x = parse(r.value); if (x?.fid) M.set(r.key.slice(4), x); }
  return M;
}
const SLIM = ["id", "asset", "name", "kind", "date", "until", "on", "vt", "pl", "drv", "note", "who", "text", "fid", "path", "cap", "kb"];
const slim = (f: Doc, gf?: Doc) => { const o: Doc = {}; for (const k of SLIM) if (f[k] !== undefined && f[k] !== null && f[k] !== "") o[k] = f[k]; if (gf) o.gf = gf; return o; };
async function prep(g: Doc, D: Doc, T: string, sig: string, W: Record<string, string>): Promise<number> {
  const [RC, rs] = await Promise.all([admin.from("rp_receipts").select(RCOLS).eq("user_id", g.uid).order("created_at", { ascending: false }).limit(1000), rsigOf(g.uid)]);
  const E: Doc = { ...D, receipts: must(RC as { data: Doc[]; error: unknown }).data || [], who: W }, A = new Set<string>(), X = new Map<string, Doc>();
  const TP = (topicsOf(E) as Topic[]).filter((t) => (t.kind === "car" || t.kind === "home") && g.topics[t.key]?.card);
  for (const t of TP) { const V: Doc = {}; for (const n of VIEWS[t.kind]) { const v = t.kind === "car" ? carView(E, t.id, n, T) : homeView(E, t, n, T); V[n] = v; for (const f of v.files) if (f.asset) A.add(f.asset); } X.set(t.key, V); }
  const F = await gfis([...A]), rows: Doc[] = [];
  for (const t of TP) {
    const V = X.get(t.key)!, O: Doc = {}, N: Doc = newestIn(E, t, T);
    for (const n of Object.keys(V)) { const v = V[n]; O[n] = { nt: N[n] || 0, text: v.text, files: v.files.map((f: Doc) => slim(f, F.get(f.asset))), ...(v.more?.length ? { more: v.more } : {}), ...(v.play?.length ? { play: v.play } : {}), ...(v.rows ? { rows: v.rows } : {}) }; }
    rows.push({ key: "grw:" + g.topics[t.key].card, value: JSON.stringify({ k: t.key, sig, rs, T, at: Date.now(), V: O }) });
  }
  for (let i = 0; i < rows.length; i += 10) must(await admin.from("rp_config").upsert(rows.slice(i, i + 10)));
  return rows.length;
}
// Ҳали Telegram'га юкланмаган расм ва PDF'лар эганинг бот чатига овозсиз юборилиб, дарров ўчирилади: кейин карточкада бир зумда очилади.
// Гуруҳга файл ташланаётган пайтда ишламайди. Бир айланишда 6 тагача.
async function preload(): Promise<Doc> {
  const g = parse(await cfg("grp")); if (!g?.owner || g.hold) return { off: true };
  if (+g.wait > Date.now()) return { wait: true }; // Telegram «кутинг» деган бўлса, юкламайди
  const q = await admin.from("rp_config").select("key", { count: "exact", head: true }).like("key", "grf:%");
  if (q.count) return { busy: q.count };
  const need = new Map<string, Doc>();
  // PDF'нинг аввалги нусхаси эски ном билан («hujjat.pdf») бўлса ҳам қайта юкланади (n:1 = янги ном)
  const oldPdf = (f: Doc) => /\.pdf$/i.test(f.name || "") && f.gf && !f.gf.n;
  for (const r of must(await admin.from("rp_config").select("value").like("key", "grw:%")).data || []) { const x = parse(r.value); for (const v of Object.values(x?.V || {}) as Doc[]) for (const f of v.files || []) if (f.asset && ((!f.gf && !f.fid) || oldPdf(f))) need.set(f.asset, f); }
  const have = await gfis([...need.keys()]), t0 = Date.now(), out: Doc[] = []; let n = 0, done = 0;
  for (const [a, f] of need) {
    if (have.has(a) && (!/\.pdf$/i.test(f.name || "") || have.get(a)?.n)) continue;
    if (n++ >= 6 || Date.now() - t0 > 20000) break;
    const t1 = Date.now(), b = await fileOf(`${g.uid}/${a}`, niceName(f)); if (!b) { out.push({ a: a.slice(0, 8), no: "file" }); continue; }
    let r: Doc = { ok: false };
    for (const [m, field] of /\.pdf$/i.test(f.name || "") || b.name.endsWith("pdf") ? [["sendDocument", "document"]] : [["sendPhoto", "photo"], ["sendDocument", "document"]]) { r = await upload(m, { chat_id: g.owner, disable_notification: true }, field, b, (x, y) => tg(x, y)); if (r.ok || r.error_code === 429) break; }
    out.push({ a: a.slice(0, 8), kb: Math.round(b.blob.size / 1024), ms: Date.now() - t1, ...(r.ok ? {} : { e: String(r.description || r.error_code).slice(0, 80) }) });
    if (r.error_code === 429) break;
    if (!r.ok) continue;
    await tg("deleteMessage", { chat_id: g.owner, message_id: r.result.message_id });
    const p = r.result.photo, fid = p ? p[p.length - 1].file_id : r.result.document?.file_id;
    if (fid) { await put("gfi:" + a, { t: p ? "photo" : "document", fid, ...(p ? {} : { n: 1 }) }); done++; }
  }
  return { need: need.size - have.size, done, out };
}
async function names(): Promise<Record<string, string>> {
  const { data: A } = await admin.from("rp_allowed").select("tg_id,note"), { data: P } = await admin.from("rp_profiles").select("tg_id,name");
  // «Manzul» профили ҳам Мухаммадали (эга, 24.12), rp-bot даги myName билан бир хил
  const nm = (s: unknown) => /^\s*(manzul|манзул)\s*$/i.test(String(s || "")) ? "Мухаммадали" : String(s || "").trim();
  return Object.fromEntries((A || []).map((a: Doc) => [String(a.tg_id), nm((P || []).find((p: Doc) => String(p.tg_id) === String(a.tg_id))?.name || a.note)]));
}
async function staff(id: unknown): Promise<Doc | null> {
  if (!id) return null;
  const { data } = await admin.from("rp_allowed").select("tg_id,role,can_approve").eq("tg_id", String(id)).maybeSingle();
  return data && (data.role === "owner" || data.can_approve) ? data : null;
}
const FILES = () => admin.storage.from("rp-files");
// nm: файлнинг номи (29.12, эга: «PDF'ни очмай туриб, қанақа ҳужжатлиги билиниши керак»). Бўлмаса аввалгидек
async function fileOf(path: string, nm = ""): Promise<{ blob: Blob; name: string } | null> { const { data } = await FILES().download(path); return data ? { blob: data, name: nm || (data.type === "application/pdf" ? "hujjat.pdf" : "rasm.jpg") } : null; }
// Гуруҳга юбориладиган файлнинг номи: «Жарима_332_16.12.2026_қизил чироқ.pdf»
const niceName = (f: Doc, pdf = /\.pdf$/i.test(f.name || "")) => docName({ kind: f.kind, place: f.pl, date: f.date, until: f.until, on: f.on, vt: f.vt, who: f.drv, ext: pdf ? "pdf" : extOf(f.name) });

// ---- гуруҳни улаш ----
const STEPS = "1. Гуруҳ номини босинг, кейин «Изменить» (қаламча).\n2. «Темы»ни ёқинг.\n3. «Администраторы» → бот → «Управление темами» ва «Закрепление сообщений»ни ёқинг.";
// Эга гуруҳга «улаш» деб ёзса (бошқа сўзга жавоб йўқ: гуруҳ тасодифан уланиб қолмасин). Бошқа гуруҳ уланган бўлса, ўтиши айтилади.
const LINK = /^\s*\/?(улаш|ulash)[\s.!]*$/i;
async function offer(m: Doc, to: string, now: Doc | null) {
  await tg("sendMessage", { chat_id: to, ...HTML, text: `🗂 <b>${esc(m.chat.title)}</b> гуруҳини тартиблашга тайёрман.\n\nАввал гуруҳда буларни ёқинг:\n${STEPS}\n\nКейин пастдаги тугмани босинг. Эски ёзишмалар ўчмайди.${now ? `\n\n⚠️ Ҳозир <b>${esc(now.title || "бошқа гуруҳ")}</b> уланган. Босилса, бот янги гуруҳга ўтади: у ердагилар ўчмайди, лекин энди янгиланмайди.` : ""}`, reply_markup: { inline_keyboard: [[{ text: "🔗 Шу гуруҳга улаш", callback_data: "gp:reg:" + m.chat.id }]] } });
}
async function register(cq: Doc, say: (t: string, alert?: boolean) => Promise<unknown>) {
  const s = await staff(cq.from.id), chat = String(cq.data).slice(7);
  if (s?.role !== "owner") return await say("Буни фақат админ улай олади", true);
  const old = parse(await cfg("grp"));
  if (old && String(old.chat) === chat) return await say("Бу гуруҳ аллақачон уланган", true);
  const c = await tg("getChat", { chat_id: chat }), me = await tg("getMe", {}), a = await tg("getChatMember", { chat_id: chat, user_id: me.result?.id });
  const miss = [...(c.result?.is_forum ? [] : ["«Темы»"]), ...(a.result?.can_manage_topics ? [] : ["бот учун «Управление темами»"]), ...(a.result?.can_pin_messages ? [] : ["бот учун «Закрепление сообщений»"])];
  if (!c.ok || miss.length) { await say("Ҳали тайёр эмас"); await tg("sendMessage", { chat_id: cq.message.chat.id, ...HTML, text: c.ok ? `⚠️ Гуруҳда ҳали ёқилмаган: <b>${miss.join(", ")}</b>.\n\n${STEPS}\n\nЁққанингиздан кейин юқоридаги тугмани яна босинг.` : "⚠️ Гуруҳ топилмади. «Темы» ёқилгандан кейин гуруҳга яна «улаш» деб ёзинг, янги тугма юбораман." }); return; }
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const uid = data?.users?.find((u: Doc) => u.email === `tg${cq.from.id}@users.rentalpro.app`)?.id;
  if (!uid) return await say("Ҳисобингиз топилмади", true);
  // Бошқа гуруҳдан ўтиш: нусха ва карточкаларнинг жойи эски гуруҳники, шунинг учун тозаланади ва янгисида қайтадан чиқади. Ҳужжат ва ҳисоб ёзувларига тегмайди.
  if (old) {
    await put("grp:old:" + old.chat, old);
    for (const p of ["grc:", "grv:", "grf:", "grm:", "grt-dm", "grp:dirty", "grp:nodel"]) must(await admin.from("rp_config").delete().like("key", p + "%"));
    for (const u of await many("gra:")) if (u.pm) { const { key, pm: _pm, ...rest } = u; await put(key, rest); }
  }
  await put("grp", { chat, title: String(c.result.title || ""), uid, owner: String(cq.from.id), topics: {}, first: true, at: 0, hold: true });
  await say("Уланди");
  await tg("editMessageText", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, ...HTML, text: `✅ <b>${esc(c.result.title)}</b> уланди.` });
  await tg("sendMessage", { chat_id: cq.from.id, ...HTML, text: "🗂 <b>Гуруҳда машина ёки уйларнинг мавзуси аллақачон борми?</b>\n\nБор бўлса, янгисини очмайман, ўшаларни ишлатаман.", reply_markup: { inline_keyboard: [[{ text: "Ҳа, бор", callback_data: "gp:t:yes" }], [{ text: "Йўқ, ҳаммасини янги оч", callback_data: "gp:t:go" }]] } });
}

// ---- гуруҳда олдиндан бор мавзулар. Telegram ботга мавзулар рўйхатини бермайди: мавзу номи фақат ўша мавзуга хабар ёзилганда билинади ----
const TH = (m: Doc) => m.is_topic_message || m.forum_topic_created || m.forum_topic_edited ? +m.message_thread_id || 0 : 0;
async function learn(m: Doc, g: Doc | null): Promise<void> {
  const th = TH(m); if (!th || m.from?.is_bot && !anon(m) || (g && !g.hold)) return;
  const id = `grt:${m.chat.id}:${th}`, was = parse(await cfg(id)), now = m.forum_topic_edited?.name;
  const name = String(now || was?.name || m.forum_topic_created?.name || m.reply_to_message?.forum_topic_created?.name || "").slice(0, 120);
  if (!name && !g || was && (!now || was.name === now)) return;
  await put(id, { th, name, k: was?.k && !was.auto ? was.k : "", ...(was?.k && !was.auto ? {} : { auto: true }) });
  if (g) await topicsDm(g);
}
// Мавзу кимники: одам танлагани ўзгармайди, қолгани номидан топилади. Битта машинага икки мавзу тўғри келса, иккаласи ҳам сўралади
async function known(g: Doc): Promise<{ TP: Topic[]; L: Doc[] }> {
  const D = await load(g.uid, ["vehicles", "properties"]), TP = topicsOf(D) as Topic[], ok = new Set(TP.map((t) => t.key));
  const L = (await many(`grt:${g.chat}:`)).map((x) => ({ ...x, k: x.auto ? topicKey(D, x.name || "") : x.k === "no" || ok.has(x.k) ? x.k : "" })) as Doc[];
  const mine = new Set(L.filter((x) => !x.auto).map((x) => x.k)), n = (k: string) => L.filter((x) => x.auto && x.k === k).length;
  const dup = new Set(L.filter((x) => x.auto && x.k && (mine.has(x.k) || n(x.k) > 1)).map((x) => x.th));
  return { TP, L: L.map((x) => dup.has(x.th) ? { ...x, k: "" } : x).sort((a, b) => a.th - b.th) };
}
const thName = (x: Doc) => x.name || `Мавзу №${x.th}`;
async function topicsDm(g: Doc, fresh = false): Promise<void> {
  const { TP, L } = await known(g), nm = (k: string) => TP.find((t) => t.key === k)?.name || "", A = TP.filter((t) => t.kind === "car" || t.kind === "home");
  const on = L.filter((x) => x.k && x.k !== "no"), ask = L.filter((x) => !x.k), miss = A.filter((t) => !on.some((x) => x.k === t.key));
  const text = ["🗂 <b>Бор мавзуларни улаш</b>", "", "Гуруҳдаги ҳар бир машина ва уй мавзусига битта «+» ёзинг. Ёзганингиз шу рўйхатда чиқади.",
    ...(on.length ? ["", `✅ <b>Топилди: ${on.length} та</b>`, ...on.map((x) => `«${esc(thName(x))}» → ${esc(nm(x.k))}`)] : []),
    ...(ask.length ? ["", "❓ <b>Кимники экани номаълум</b> (пастдан танланг)", ...ask.map((x) => `«${esc(thName(x))}»`)] : []),
    ...(miss.length ? ["", `🆕 <b>Мавзуси ҳали кўринмади: ${miss.length} та</b>`, ...miss.map((t) => esc(t.name)), "Бор бўлса, унга ҳам «+» ёзинг. Йўқ бўлса, янгисини ўзим очаман."] : []),
    "", "Рўйхат тўғри бўлса, «Тайёр»ни босинг. Нотўғриси бўлса, номини босиб тузатинг."].join("\n").slice(0, 4000);
  const B = [...ask, ...on].slice(0, 40).map((x) => ({ text: `${x.k ? "✏️" : "❓"} ${thName(x)}`.slice(0, 40), callback_data: `gp:t:f:${x.th}` })), rows = []; for (let i = 0; i < B.length; i += 2) rows.push(B.slice(i, i + 2));
  const body = { chat_id: g.owner, ...HTML, text, reply_markup: { inline_keyboard: [...rows, [{ text: "✅ Тайёр", callback_data: "gp:t:go" }]] } };
  const mid = fresh ? "" : await cfg("grt-dm");
  if (mid) { const r = await tg("editMessageText", { ...body, message_id: +mid }); if (r.ok || SAME.test(String(r.description))) return; }
  const r = await tg("sendMessage", body); if (r.ok) await put("grt-dm", String(r.result.message_id));
}
async function topicsButton(cq: Doc, say: (t?: string, a?: boolean) => Promise<unknown>): Promise<void> {
  const g = parse(await cfg("grp")), [, , a, th, ...rest] = String(cq.data).split(":"), key = rest.join(":");
  if ((await staff(cq.from?.id))?.role !== "owner") { await say("Буни фақат админ қила олади", true); return; }
  if (!g?.hold) { await say("Бу аллақачон тугаган"); return; }
  const id = `grt:${g.chat}:${th}`, chat = cq.message.chat.id, mid = cq.message.message_id;
  if (a === "yes") { await say(); await topicsDm(g, true); return; }
  if (a === "f") {
    const x = parse(await cfg(id)); if (!x) { await say("Топилмади"); return; }
    const { TP } = await known(g), B = TP.filter((t) => t.kind === "car" || t.kind === "home").map((t) => ({ text: t.name, callback_data: `gp:t:k:${th}:${t.key}` })).filter((b) => b.callback_data.length <= 64), rows = []; for (let i = 0; i < B.length; i += 2) rows.push(B.slice(i, i + 2));
    await say(); await tg("sendMessage", { chat_id: chat, ...HTML, text: `«${esc(thName(x))}» мавзуси қайси машина ёки уйники?`, reply_markup: { inline_keyboard: [...rows, [{ text: "Ҳеч қайсиники, тегма", callback_data: `gp:t:k:${th}:no` }]] } }); return;
  }
  if (a === "k") {
    const x = parse(await cfg(id)); if (!x) { await say("Топилмади"); return; }
    // Шу машинага аввал бошқа мавзу танланган бўлса, ўша яна сўраладиган бўлади
    if (key !== "no") for (const y of await many(`grt:${g.chat}:`)) if (y.th !== x.th && !y.auto && y.k === key) await put(y.key, { th: y.th, name: y.name, k: "" });
    await put(id, { th: x.th, name: x.name, k: key }); await say("Сақланди"); await tg("deleteMessage", { chat_id: chat, message_id: mid }); await topicsDm(g); return;
  }
  if (a !== "go") { await say(); return; }
  const { TP, L } = await known(g), ask = L.filter((x) => !x.k);
  if (ask.length) { await say(`Аввал танланг: «${thName(ask[0]).slice(0, 60)}» кимники?`, true); return; }
  for (const x of L) { const t = TP.find((t) => t.key === x.k); if (!t) continue; g.topics[t.key] = { th: x.th, name: t.name, own: true, ...(t.rooms ? { rooms: t.rooms } : {}) }; if (t.kind === "car") await put(`topic:${g.chat}:${x.th}`, t.id!); }
  const n = Object.keys(g.topics).length; delete g.hold; await put("grp", g); await say("Бошладим");
  await tg("editMessageText", { chat_id: chat, message_id: mid, ...HTML, text: `✅ Тайёр.${n ? ` Бор мавзулардан ${n} таси уланди, номи ва ёзишмалари ўзгармайди.` : ""}\n\nКарточкалар 10-15 дақиқа ичида бирин-кетин чиқади: Telegram бирдан кўп хабар ёзишга рухсат бермайди.` });
  bg(sync(true));
}

// ---- синхронлаш ----
const bg = (p: Promise<unknown>) => { const q = p.catch((e) => console.error("rp-group bg", e)); const R = (globalThis as Doc).EdgeRuntime; if (R?.waitUntil) R.waitUntil(q); else return q; };
async function lock(key = "grp:lock", ttl = 120000): Promise<string> {
  const v = String(Date.now()) + "-" + crypto.randomUUID().slice(0, 8);
  const ins = await admin.from("rp_config").insert({ key, value: v });
  if (!ins.error) return v;
  const old = await cfg(key);
  if (old && Date.now() - parseInt(old) < ttl) return "";
  const { data } = await admin.from("rp_config").update({ value: v }).eq("key", key).eq("value", old).select("key");
  return data?.length ? v : "";
}
async function sync(force = false): Promise<Doc> {
  if (!(await cfg("grp"))) return { off: true };
  const L = await lock();
  if (!L) { if (force) await put("grp:dirty", "1"); return { busy: true }; } // ўзгариш йўқолмайди: кейинги айланиш ҳаммасини қайта ўқийди
  try { if (await cfg("grp:dirty")) { force = true; await drop("grp:dirty"); } return await run(force); }
  finally { await admin.from("rp_config").delete().eq("key", "grp:lock").eq("value", L); }
}
const kbNow = { inline_keyboard: [[{ text: "📱 Иловани очиш", url: BOT_URL }]] };
async function run(force: boolean): Promise<Doc> {
  const g = parse(await cfg("grp"))!, T = today(), t0 = Date.now();
  if (g.hold) return { hold: true }; // эга бор мавзуларни улаб бўлмагунча гуруҳга ҳеч нарса ёзилмайди
  if (g.wait > t0) return { wait: true };
  const V = await many("grv:"), stale = V.filter((v) => t0 - (+v.at || 0) > 600000);
  const [sig, R, U, vs] = await Promise.all([signature(g.uid), receipts(g.uid, !!g.first || !g.slim), many("gra:"), vsigOf(g.uid)]);
  const rsig = hash(JSON.stringify(R.map((r) => [r.id, r.status, r.contract_id, r.amount, r.paid_date, r.flags?.kind, r.flags?.util])));
  if (!force && !g.more && !stale.length && U.every((u) => u.pm) && g.sig === sig && g.rsig === rsig && g.vsig === vs && g.day === T && t0 - (+g.at || 0) < 3600000) return { same: true };
  const D = await load(g.uid), W = await names(), TP = topicsOf(D) as Topic[];
  // 🆕 белгиси: биринчи марта ишлаганда ҳозиргача бор ҳужжатлар «кўрилган» ҳисобланади
  const SN = new Map((await many("gns:")).map((x) => [x.key.slice(4), x])); let base = +(await cfg("gns0")); if (!base) { base = t0; await put("gns0", String(base)); }
  const RD: Doc = { ...D, receipts: R, who: W }, news = (t: Topic) => /^[ch]:/.test(t.key) ? freshIn(newestIn(RD, t, T), SN.get(t.key), base) : [];
  let n = 0, more = false;
  const save = () => put("grp", g);
  // Гуруҳга ёзадиган ҳар бир чақирув шу ердан ўтади: чегара, 429 ва йўқолган мавзу шу ерда ушланади
  const call = async (method: string, body: Doc | FormData): Promise<Doc> => {
    if (n >= MAX || Date.now() - t0 > MAX_MS) { more = true; throw new Stop(); }
    n++;
    const r = await tg(method, body);
    if (r.error_code === 429) { g.wait = Date.now() + ((+r.parameters?.retry_after || 30) + 2) * 1000; more = true; throw new Stop(); }
    if (!r.ok && NO_CHAT.test(String(r.description))) { g.wait = Date.now() + 1800000; more = true;
      // Гуруҳда ёзиш ҳуқуқи йўқолган: эгага бир марта айтилади, ярим соатдан кейин ўзи қайта уринади
      if (!g.err && g.owner) await tg("sendMessage", { chat_id: g.owner, ...HTML, text: `⚠️ Бот гуруҳга ёза олмаяпти. «Темы» ёқилганини ва ботда ҳуқуқлари борини текширинг:\n${STEPS}` });
      g.err = String(r.description).slice(0, 120); throw new Stop(); }
    if (!r.ok && !SAME.test(String(r.description))) console.error("rp-group", method, String(r.description).slice(0, 160));
    return r;
  };
  const gone = async (key: string) => { delete g.topics[key]; await save(); more = true; };
  const lost = (r: Doc) => !r.ok && NO_TOPIC.test(String(r.description));
  try {
    // 1) уйнинг биринчи хонаси алмашса ҳам мавзуси ўша қолади
    for (const t of TP) if (t.rooms && !g.topics[t.key]) { const k = Object.keys(g.topics).find((k) => k.startsWith("h:") && (g.topics[k].rooms || []).some((x: string) => t.rooms!.includes(x))); if (k) { g.topics[t.key] = g.topics[k]; delete g.topics[k]; } }
    const want = new Map(TP.map((t) => [t.key, t]));
    // 2) чеклар, харажатлар ва жарималар нусхаси (мавзуси очилганлари)
    await copies(D, R, W, g, call, gone, lost);
    // 3) мавзулар ва карточкалар. Охиргиси биринчи очилади: Telegram янги мавзуни рўйхатда тепага қўяди
    const order = [...TP].reverse();
    for (const t of order) {
      let s = g.topics[t.key];
      if (!s) {
        if (!g.icons) { const q = await tg("getForumTopicIconStickers", {}); g.icons = Object.fromEntries((q.result || []).map((x: Doc) => [x.emoji, x.custom_emoji_id])); }
        const ic = t.icon.map((e) => g.icons[e]).find(Boolean);
        const r = await call("createForumTopic", { chat_id: g.chat, name: t.name.slice(0, 120), ...(ic ? { icon_custom_emoji_id: ic } : {}) });
        if (!r.ok) continue;
        s = g.topics[t.key] = { th: r.result.message_thread_id, name: t.name, ...(t.rooms ? { rooms: t.rooms } : {}) };
        await save();
        if (t.kind === "car") await put(`topic:${g.chat}:${s.th}`, t.id!); // rp-hook шу мавзуга ташланган ҳужжатни шу машинага ёзади
      }
      if (s.closed) { await call("reopenForumTopic", { chat_id: g.chat, message_thread_id: s.th }); delete s.closed; await save(); }
      if (!s.own && s.name !== t.name) { const r = await call("editForumTopic", { chat_id: g.chat, message_thread_id: s.th, name: t.name.slice(0, 120) }); if (lost(r)) { await gone(t.key); continue; } s.name = t.name; await save(); }
      if (t.rooms) s.rooms = t.rooms;
      const c = card(D, t, T, R, news(t)), sn = SN.get(t.key); if (sn) c.h = hash(c.h + JSON.stringify(sn)); // бўлим очилиб, яна янги файл тушса ҳам карточка янгиланади
      const open = s.card && V.find((v) => v.key === "grv:" + s.card), old = open && stale.includes(open);
      if (!s.card) {
        const r = await sendCard(g, s, c, call);
        if (lost(r)) { await gone(t.key); continue; }
        if (!r.ok) continue;
        s.card = r.result.message_id; s.h = c.h; s.pi = c.pi; delete s.pin; const p = r.result.photo; if (p) s.ph = p[p.length - 1].file_id;
        await save();
      } else if (old || (!open && s.h !== c.h)) {
        const r = await editCard(g, s, c, call, !!old || s.pi !== c.pi);
        if (!r.ok && NO_MSG.test(String(r.description))) { delete s.card; more = true; }
        else if (r.ok || SAME.test(String(r.description))) { s.h = c.h; s.pi = c.pi; const p = r.result?.photo; if (p) s.ph = p[p.length - 1].file_id; if (old) await drop(open!.key); }
        await save();
      }
      if (s.card && !s.pin) { const r = await call("pinChatMessage", { chat_id: g.chat, message_id: s.card, disable_notification: true }); if (r.ok) { s.pin = 1; await save(); } }
    }
    for (const k of Object.keys(g.topics)) if (!want.has(k) && !g.topics[k].closed && !g.topics[k].own) { await call("closeForumTopic", { chat_id: g.chat, message_thread_id: g.topics[k].th }); g.topics[k].closed = 1; await save(); }
    // 4) аниқланмаган файллар
    for (const u of U.filter((u) => !u.pm)) {
      const s = g.topics.unk; if (!s) break; const id = u.key.slice(4);
      const B = TP.filter((t) => t.kind === "car" || t.kind === "home").map((t) => ({ text: t.name, callback_data: `gp:a:${id}:${t.key}` })).filter((b) => b.callback_data.length <= 64), rows = []; for (let i = 0; i < B.length; i += 2) rows.push(B.slice(i, i + 2));
      const r = await call(u.t === "photo" ? "sendPhoto" : "sendDocument", { chat_id: g.chat, message_thread_id: s.th, [u.t]: u.fid, caption: `❓ <b>Бу қайси машина ёки уйники?</b>\nҲужжат, ҳисобга ёзилмайди.${u.cap ? "\nИзоҳ: " + esc(u.cap.slice(0, 300)) : ""}`, disable_notification: true, ...HTML, reply_markup: { inline_keyboard: rows } });
      if (lost(r)) { await gone("unk"); break; }
      const { key, ...rest } = u; if (r.ok) await put(key, { ...rest, pm: r.result.message_id });
    }
  } catch (e) { if (!(e instanceof Stop)) { more = true; g.more = true; await save(); throw e; } }
  for (const a of await many("grm:")) if (Date.now() - (+a.at || 0) > 864e5) await drop(a.key);
  // Бўлимларни олдиндан тайёрлаш. Хато бўлса ҳам гуруҳ ишлайверади: тугма аввалгидек янгидан ўқийди
  let prepped = 0; try { prepped = await prep(g, D, T, sig, W); } catch (e) { console.error("rp-group prep", e); }
  // Ҳаммаси ёзиб бўлинди: кейинги айланиш фақат ўзгариш бўлса ишлайди
  g.more = more; if (!more) { g.first = false; g.slim = 1; delete g.err; } g.sig = sig; g.rsig = rsig; g.vsig = vs; g.day = T; g.at = t0; await save();
  return { ok: true, calls: n, more, prepped };
}
type Card = { text: string; kb: Doc; h: string; pi: string; photo?: { url?: string; asset?: string } };
function card(D: Doc, t: Topic, T: string, R: Doc[], fresh: number[] = []): Card {
  const text = t.kind === "car" ? carMain(D, t.id, T) : t.kind === "home" ? homeMain(D, t, T) : t.kind === "now" ? nowText(D, T, R.filter((r) => r.status === "pending").length) : t.kind === "inv" ? invText(D, T) : UNK;
  const box = t.kind === "car" || t.kind === "home", kb = box ? kbMain(t.kind, fresh) : t.kind === "now" ? kbNow : { inline_keyboard: [] };
  let photo: Card["photo"];
  if (box) {
    // Уйга «расм» изоҳи билан ташланган расм бўлса, карточкада ўша туради
    const own = t.kind === "home" && Object.values(D.documents as Record<string, Doc>).filter((d) => !d.void && d.asset && d.kind === "Расм" && t.rooms!.some((r) => d.link === "p:" + r)).sort((a, b) => (+b.ts || 0) - (+a.ts || 0))[0];
    photo = own ? { asset: own.asset } : { url: t.kind === "home" ? SITE + "cars/uy.jpg" : `${SITE}cars/${String(D.vehicles[t.id!].plate || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase()}.jpg` };
  }
  const pi = photo?.asset || photo?.url || "";
  return { text, kb, h: hash(text + JSON.stringify(kb) + pi), pi, photo };
}
type Call = (method: string, body: Doc | FormData) => Promise<Doc>;
async function photoUrl(g: Doc, p: NonNullable<Card["photo"]>): Promise<string> { return p.url || (await FILES().createSignedUrl(`${g.uid}/${p.asset}`, 600)).data?.signedUrl || SITE + "cars/uy.jpg"; }
async function sendCard(g: Doc, s: Doc, c: Card, call: Call): Promise<Doc> {
  const base = { chat_id: g.chat, message_thread_id: s.th, disable_notification: true, ...HTML, reply_markup: c.kb };
  if (!c.photo) return await call("sendMessage", { ...base, ...NOPREV, text: c.text });
  const r = await call("sendPhoto", { ...base, photo: await photoUrl(g, c.photo), caption: c.text });
  // Янги машинанинг расми сайтда ҳали йўқ бўлса, логотип билан чиқади
  return r.ok || NO_TOPIC.test(String(r.description)) ? r : await call("sendPhoto", { ...base, photo: SITE + "rent-manzil-emblem.png", caption: c.text });
}
async function editCard(g: Doc, s: Doc, c: Card, call: Call, media: boolean): Promise<Doc> {
  const base = { chat_id: g.chat, message_id: s.card, reply_markup: c.kb };
  if (!c.photo) return await call("editMessageText", { ...base, ...HTML, ...NOPREV, text: c.text });
  if (!media) return await call("editMessageCaption", { ...base, ...HTML, caption: c.text });
  const M = (m: string) => call("editMessageMedia", { ...base, media: { type: "photo", media: m, caption: c.text, ...HTML } });
  const r = await M(s.ph && s.pi === c.pi ? s.ph : await photoUrl(g, c.photo));
  return r.ok || SAME.test(String(r.description)) || NO_MSG.test(String(r.description)) || !s.ph ? r : await M(s.ph);
}
// Тугмаларнинг жавобини rp-hook2 беради (ex:), бот чатидаги карточканики билан бир хил
const kbExp = (id: string) => ({ inline_keyboard: [[{ text: "✅ Ёзиш", callback_data: "ex:ok:" + id }, { text: "❌ Бекор", callback_data: "ex:no:" + id }], [{ text: "💼 Инвестор тўлаган", callback_data: "ex:iv:" + id }]] });
// Чек, харажат ва жарима нусхалари: ҳар бирига битта хабар, ҳолати ўзгарса шу хабарнинг ўзи ўзгаради
async function copies(D: Doc, R: Doc[], W: Record<string, string>, g: Doc, call: Call, gone: (k: string) => Promise<void>, lost: (r: Doc) => boolean) {
  // Машина ва уй мавзусида фақат карточка туради: чек тасдиқ кутаётганда кўринади, қарор чиққач «Квитанциялар»да қолади, хабари олинади (эга, 25.12)
  type C = { id: string; k: string; text: string; fid?: string; path?: string; skip?: boolean; done?: boolean; kb?: Doc };
  const box = (k: string) => /^[ch]:/.test(k);
  const lim = Date.now() - 14 * 864e5, L: C[] = R.map((r) => ({ id: String(r.id), k: rcptKey(D, r), text: rcptText(D, r, W[String(r.chat_id)] || ""), fid: r.tg_file_id || "", path: `${g.uid}/receipts/${r.id}.${r.flags?.ext || "jpg"}`, skip: r.status === "rejected", done: !["pending", "error"].includes(r.status) }));
  // 29.12 (эга): ботга чексиз, матн билан ёзилган харажат ҳам машинасининг мавзусига тушади (расми йўқ: оддий хабар бўлиб)
  for (const [id, x] of Object.entries(D.pending as Record<string, Doc>)) if (x.kind === "expense" && (x.asset || x.src === "text") && +x.amount > 0 && D.vehicles[x.vehicle] && (g.first ? x.done !== "no" : +x.ts > lim)) L.push({ id, k: "c:" + x.vehicle, text: x.done === "no" ? "🔴 <b>Рад этилди</b>\nҲисобга ёзилмади" : expText(D, { ...x, id }, W[String(x.by)] || ""), ...(x.asset ? { path: `${g.uid}/${x.asset}` } : {}), skip: x.done === "no", done: !!x.done, kb: x.done ? undefined : kbExp(id) });
  for (const [id, f] of Object.entries(D.fines as Record<string, Doc>)) if (D.vehicles[f.vehicle]) L.push({ id: "f_" + id, k: "c:" + f.vehicle, text: f.void ? "⚪ <b>Жарима бекор қилинган</b>" : fineCopy(D, f), skip: true, done: true }); // жарима карточканинг ўзида турибди
  const S = new Map<string, Doc>(), keys = L.map((x) => "grc:" + x.id);
  for (let i = 0; i < keys.length; i += 80) for (const r of must(await admin.from("rp_config").select("key,value").in("key", keys.slice(i, i + 80))).data || []) S.set(r.key.slice(4), parse(r.value) || {});
  for (const x of L) {
    const t = g.topics[x.k], h = hash(x.text), s = S.get(x.id), was = s && g.topics[s.k]?.th === s.th ? s : null;
    const hide = x.done && box(x.k);
    if (!t || t.closed || (!was && (x.skip || hide)) || (was && was.k === x.k && was.h === h && !hide)) continue;
    if (hide && was) {
      if (was.del) continue;
      // Расми сақланганига ишонч бўлгандан кейингина хабар олинади
      if (!x.path || (await FILES().createSignedUrl(x.path, 60)).data?.signedUrl) { const d = await call("deleteMessage", { chat_id: g.chat, message_id: was.mid }); if (d.ok || NO_MSG.test(String(d.description))) { await put("grc:" + x.id, { k: x.k, th: t.th, mid: was.mid, h, del: 1 }); continue; } }
      if (was.h === h) continue;
    }
    if (was && was.k === x.k && !was.del) {
      const r = await call(was.t ? "editMessageText" : "editMessageCaption", { chat_id: g.chat, message_id: was.mid, ...HTML, [was.t ? "text" : "caption"]: x.text, ...(x.kb ? { reply_markup: x.kb } : {}) });
      if (r.ok || SAME.test(String(r.description)) || NO_MSG.test(String(r.description))) await put("grc:" + x.id, { ...was, h }); // одам ўчирган нусха қайта ёзилмайди
      continue;
    }
    const base = { chat_id: g.chat, message_thread_id: t.th, disable_notification: true, ...HTML, ...(x.kb ? { reply_markup: x.kb } : {}) };
    let r: Doc = { ok: false }, txt = 0;
    if (!x.fid && !x.path) { r = await call("sendMessage", { ...base, text: x.text }); txt = 1; }
    else {
      if (x.fid) { r = await call("sendPhoto", { ...base, photo: x.fid, caption: x.text }); if (!r.ok && !lost(r)) r = await call("sendDocument", { ...base, document: x.fid, caption: x.text }); }
      if (!r.ok && !lost(r)) { const f = await fileOf(x.path!); if (f) r = await upload(f.name.endsWith("pdf") ? "sendDocument" : "sendPhoto", { ...base, caption: x.text }, f.name.endsWith("pdf") ? "document" : "photo", f, call); }
      if (!r.ok && !lost(r)) { r = await call("sendMessage", { ...base, text: x.text + "\n\n📎 Расмини очиб бўлмади, иловада кўринг." }); txt = 1; }
    }
    if (lost(r)) { await gone(x.k); continue; }
    if (!r.ok) continue;
    await put("grc:" + x.id, { k: x.k, th: t.th, mid: r.result.message_id, h, ...(txt ? { t: 1 } : {}) });
    if (was && !was.del) { const d = await call("deleteMessage", { chat_id: g.chat, message_id: was.mid }); if (!d.ok) await call(was.t ? "editMessageText" : "editMessageCaption", { chat_id: g.chat, message_id: was.mid, [was.t ? "text" : "caption"]: "↪️ Ўз мавзусига ўтди" }); }
  }
}
async function upload(method: string, body: Doc, field: string, f: { blob: Blob; name: string }, call: Call): Promise<Doc> {
  const fd = new FormData();
  for (const [k, v] of Object.entries(body)) fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
  fd.append(field, f.blob, f.name);
  return await call(method, fd);
}

// ---- карточкадаги тугмалар ----
async function button(cq: Doc): Promise<void> {
  const d = String(cq.data), say = (text = "", show_alert = false) => tg("answerCallbackQuery", { callback_query_id: cq.id, ...(text ? { text, show_alert } : {}) });
  if (d.startsWith("gp:reg:")) { await register(cq, say); return; }
  if (d.startsWith("gp:t:")) { await topicsButton(cq, say); return; }
  // Гуруҳ, очиқ бўлим ва тайёр бўлим битта сўровда; ўзгариш белгиси ҳам шу пайтда текширилади
  const mid = cq.message?.message_id, num = /^gp:v:\d+:/.test(d), [C, who, S0] = await Promise.all([admin.from("rp_config").select("key,value").in("key", ["grp", "grv:" + mid, ...(num ? ["grw:" + mid] : [])]), staff(cq.from?.id), num && UID ? fresh(UID) : null]);
  const M = new Map<string, Doc | null>((must(C).data || []).map((r: Doc) => [r.key, parse(r.value)])), g = M.get("grp") || null, was = M.get("grv:" + mid) || null, w = M.get("grw:" + mid) || null;
  if (g?.uid) UID = g.uid;
  if (!g || String(cq.message?.chat?.id) !== String(g.chat)) { await say("Эскирган тугма"); return; }
  if (!who) { await say("Рухсат йўқ", true); return; }
  if (d.startsWith("gp:a:")) { await assign(g, cq, d.slice(5, 13), d.slice(14), say); return; }
  if (d.startsWith("gp:p:")) { await play(g, cq, d.slice(5), say); return; }
  if (d.startsWith("gp:k:")) { await shelve(g, cq, d.split(":"), say); return; }
  if (d.startsWith("gp:x:")) { await closeDocs(g, +d.slice(5), say); return; }
  if (d === "gp:no") { await say(); return; }
  const [, , n, i] = d.split(":"), key = Object.keys(g.topics).find((k) => g.topics[k].card === mid);
  if (d === "gp:no" || !key) { await say(key ? "" : "Эскирган карточка"); return; }
  if (d.startsWith("gp:s:")) { await sendDocs(g, key, d.slice(5), say); return; }
  let pre: Doc | null = null;
  if (num && w?.k === key && w.T === today() && w.V?.[n]) { const S = S0 || await fresh(g.uid); if (w.sig === S.sig && w.rs === S.rs) pre = w.V[n]; }
  // Телефондаги «кутиш» белгиси узоқ турмасин: 1,5 сонияда тугамаса, жавоб олдинроқ берилади
  let said = false; const answer = async (t = "") => { if (!said) { said = true; await say(t); } }, timer = setTimeout(() => bg(answer()), 1500);
  try { await answer(await openView(g, key, mid, n, +i || 0, was, cq.message, pre)); } finally { clearTimeout(timer); }
}
let UID = "";
const fresh = async (uid: string) => { const [sig, rs] = await Promise.all([signature(uid), rsigOf(uid)]); return { sig, rs }; };
// Карточкада бўлим очади ёки бошига қайтаради. Жавоби: хато матни ёки ""
async function openView(g: Doc, key: string, mid: number, n: string, i: number, was: Doc | null, m: Doc, pre: Doc | null = null): Promise<string> {
  const s = g.topics[key], kind = key.startsWith("c:") ? "car" : "home", edit = (method: string, x: Doc) => tg(method, { chat_id: g.chat, message_id: mid, ...x }), good = (r: Doc) => r.ok || SAME.test(String(r.description));
  const fail = (r: Doc) => r.error_code === 429 ? `Telegram бироз кутишни сўради: ${+r.parameters?.retry_after || 30} сониядан кейин босинг` : "Очилмади, бироздан кейин қайта босинг";
  if (n === "m") { bg(unplay(s.th)); bg(unsend(s.th)); } // эшитилган овозли хабар ва тугма юборган ҳужжатлар мавзуда қолмайди
  if (n === "m" && was?.b) { // карточканинг боши очилган пайтда эслаб қолинган, ҳеч нарса юкланмайди. Орада ўзгарган бўлса, синхронлаш янгилайди
    const x = { caption: was.b.caption, caption_entities: was.b.entities }, kb = kbMain(kind, was.nw || []);
    const r = was.m && s.ph ? await edit("editMessageMedia", { media: { type: "photo", media: s.ph, ...x }, reply_markup: kb }) : was.m ? { ok: false } : await edit("editMessageCaption", { ...x, reply_markup: kb });
    if (good(r)) { await drop("grv:" + mid); return ""; }
    if (r.error_code === 429) return fail(r);
  }
  // Аввал белгилаб қўйилади: шу пайтда синхронлаш карточкани бошига қайтариб юбормайди
  const b = was ? was.b : m.caption ? { caption: m.caption, entities: m.caption_entities || [] } : undefined, nw = (was ? (was.nw || []) as number[] : freshOf(m.reply_markup)).filter((x) => x !== +n), mark = (media: boolean) => put("grv:" + mid, { at: Date.now(), m: media, ...(b ? { b } : {}), ...(nw.length ? { nw } : {}) });
  const T = today();
  let v: Doc;
  if (pre && n !== "m") v = pre; // олдиндан тайёр: база қайта ўқилмайди (белги файл билан бирга, пастда)
  else {
    const need: string[] = n === "m" ? COLLS : ["vehicles", "properties", ...(NEED[kind][+n] || [])], rc = need.includes("receipts");
    const [D, RC, W] = await Promise.all([load(g.uid, need.filter((x) => x !== "receipts")), rc ? admin.from("rp_receipts").select(RCOLS).eq("user_id", g.uid).order("created_at", { ascending: false }).limit(1000) : null, rc ? names() : {}, n === "m" ? null : mark(!!was?.m)]);
    if (RC) { D.receipts = must(RC as { data: Doc[]; error: unknown }).data || []; D.who = W; }
    const t = (topicsOf(D) as Topic[]).find((t) => t.key === key);
    if (!t) return "Топилмади";
    if (n === "m") { const r = await editCard(g, s, card(D, t, T, [], nw), (x, y) => tg(x, y), !!was?.m); if (good(r)) await drop("grv:" + mid); return good(r) ? "" : fail(r); }
    v = kind === "car" ? carView(D, t.id, +n, T) : homeView(D, t, +n, T); v.nt = newestIn(D, t, T)[+n] || 0;
  }
  // Стрелкалар йўқ (эга, 29.12: «bitta bossa hammasi chiqsin»): карточкада рўйхат, файллар ва сиғмаган рўйхат мавзуга бирданига юборилади.
  // Фақат «🪪 Ҳайдовчи ҳужжатлари» (v.rows) тепасида битта расм туради, қолгани ўз тугмалари билан
  const own = !!v.rows, f = own ? v.files[0] : undefined, B: Doc[] = v.play || [], P: Doc[][] = []; for (let k = 0; k < B.length; k += 2) P.push(B.slice(k, k + 2));
  const kb = { inline_keyboard: [...(own ? v.rows : P), [{ text: "← Орқага", callback_data: "gp:v:m:0" }]] };
  let r: Doc = { ok: false };
  if (f) {
    const text = v.text + (f.text ? "\n\n" + f.text : f.date ? `\n\n${f.who ? esc(f.who) + "\n" : ""}📎 ${esc(f.kind)}, ${dmy(f.date)}${f.until ? `\nҲужжатда муддати: ${until(f.until, T)}` : ""}` : "") + (f.note ? `\n📝 <b>${esc([...String(f.note)].slice(0, 400).join(""))}</b>` : ""), pdf = /\.pdf$/i.test(f.name || ""), path = `${g.uid}/${f.asset}`;
    const media = (x: string, type: string) => ({ media: { type, media: x, caption: text, ...HTML }, reply_markup: kb });
    // Telegram'да бор нусхаси бўлса (олдиндан юкланган), файл қайта юкланмайди ва базадан ҳеч нарса сўралмайди
    const gf = f.gf || null, [seen, url] = await Promise.all([gf || cfg("gfi:" + f.asset).then((x) => parse(x) || (f.fid ? { t: "photo", fid: f.fid } : null)), gf ? null : FILES().createSignedUrl(path, 600).then((q: Doc) => q.data?.signedUrl), mark(true)]);
    let via = false; if (seen) { r = await edit("editMessageMedia", media(seen.fid, seen.t)); via = good(r); }
    if (!good(r) && r.error_code !== 429) { const u = url || (await FILES().createSignedUrl(path, 600)).data?.signedUrl; if (u) r = await edit("editMessageMedia", media(u, pdf ? "document" : "photo")); }
    if (!good(r) && r.error_code !== 429) { const b = await fileOf(path); if (b) for (const type of pdf || b.name.endsWith("pdf") ? ["document"] : ["photo", "document"]) { r = await upload("editMessageMedia", { chat_id: g.chat, message_id: mid, ...media("attach://f", type) }, "f", b, (x, y) => tg(x, y)); if (r.ok) break; } }
    const p = r.result?.photo, fid = p ? p[p.length - 1].file_id : r.result?.document?.file_id;
    if (fid && !via) await put("gfi:" + f.asset, { t: p ? "photo" : "document", fid }); // бор нусха ишлаган бўлса, қайта ёзилмайди
    if (r.error_code === 429) { await mark(!!was?.m); return fail(r); }
  }
  if (!f || !good(r)) {
    const text = v.text + (f ? "\n\n📎 Файлни очиб бўлмади, иловада кўринг." : "");
    r = was?.m && s.ph ? await edit("editMessageMedia", { media: { type: "photo", media: s.ph, caption: text, ...HTML }, reply_markup: kb }) : await edit("editMessageCaption", { caption: text, ...HTML, reply_markup: kb });
    if (r.ok) await mark(false);
  }
  if (good(r) && !own) { if (v.files.length || v.more?.length) await queueView(g, s, v); else bg(unsend(s.th)); } // бошқа бўлимдан қолган нусхалар олинади
  if (good(r) && v.nt) bg(seenAt(key, n, +v.nt));
  return good(r) ? "" : fail(r);
}
// 🆕: бўлим очилди, ундаги энг янги файлгача бўлгани кўрилган. Ҳамма ходимга битта
async function seenAt(key: string, n: string, ts: number): Promise<void> { const x = parse(await cfg("gns:" + key)) || {}; if (!(+x[n] >= ts)) await put("gns:" + key, { ...x, [n]: ts }); }
// Бўлимнинг ҳамма файли ва карточкага сиғмаган рўйхат мавзуга бирданига (ҳайдовчи ҳужжатларидек): биринчи ва охирги хабарда «← Орқага».
// Бу фақат нусха: «Орқага» босилганда ёки 10 дақиқадан кейин мавзудан олинади, файлнинг ўзи базада ва архив каналида қолади
async function queueView(g: Doc, s: Doc, v: Doc): Promise<void> {
  const steps: Doc[] = [], title = String(v.text).split("\n")[0];
  for (const m of v.more || []) { const R: Doc[][] = []; for (let k = 0; k < (m.play || []).length; k += 2) R.push(m.play.slice(k, k + 2)); steps.push({ text: m.text, ...(R.length ? { kb: { inline_keyboard: R } } : {}) }); }
  const F = v.files.length ? await gfis(v.files.map((f: Doc) => f.asset)) : new Map();
  const L = v.files.map((f: Doc) => { const gf = f.gf || F.get(f.asset) || (f.fid ? { t: "photo", fid: f.fid, n: 1 } : null); return { ...slim(f), gf, pdf: /\.pdf$/i.test(f.name || "") || gf?.t === "document" }; });
  const rest = L.filter((f: Doc) => !f.kb);
  for (const part of [rest.filter((f: Doc) => !f.pdf), rest.filter((f: Doc) => f.pdf)]) for (let i = 0; i < part.length; i += 10) steps.push({ files: part.slice(i, i + 10) });
  for (const f of L.filter((f: Doc) => f.kb)) steps.push({ files: [f] }); // «Бошқа ҳужжатлар»: ҳар файл тагида ўз тури тугмалари
  if (!steps.length) return;
  const back = [{ text: "← Орқага", callback_data: "gp:x:" + s.th }];
  if (steps[0].text) steps[0].kb = { inline_keyboard: [...(steps[0].kb?.inline_keyboard || []), back] };
  else steps.unshift({ text: `${title}\n📎 ${L.length} та файл`, kb: { inline_keyboard: [back] } });
  if (steps.length > 1) steps.push({ text: `✅ ${title}${L.length ? `: ${L.length} та файл` : ""}. «← Орқага» босилса, мавзудан олинади (бўлмаса 10 дақиқадан кейин ўзи олинади). Асли базада ва архивда сақланади.`, kb: { inline_keyboard: [back] } });
  const id = crypto.randomUUID().slice(0, 8);
  await unsend(s.th);
  await put("grq:" + s.th, { id, chat: g.chat, th: s.th, uid: g.uid, at: Date.now(), i: 0, steps });
  bg(pump(s.th));
}
// Тугма карточкадами ёки мавзуга юборилган хабардами: мавзу калити
const keyAt = (g: Doc, msg: Doc) => Object.keys(g.topics).find((k) => g.topics[k].card === msg?.message_id) || Object.keys(g.topics).find((k) => msg?.message_thread_id && g.topics[k].th === msg.message_thread_id) || "";

// «Бошқа ҳужжатлар»даги файлни одам ўз тугмасига ўтказади. Файлнинг ўзи ўзгармайди, аввалги тури ёзиб қўйилади
async function shelve(g: Doc, cq: Doc, a: string[], say: (t?: string, x?: boolean) => Promise<unknown>) {
  const mid = cq.message?.message_id, card = Object.keys(g.topics).some((k) => g.topics[k].card === mid), key = keyAt(g, cq.message), kind = SHELF[key.startsWith("c:") ? "car" : "home"][+a[2]];
  const D = await load(g.uid, ["documents"]), links = key.startsWith("c:") ? [linkOf(key)] : (g.topics[key]?.rooms || []).map((x: string) => "p:" + x);
  const L = Object.entries(D.documents as Record<string, Doc>).filter(([id, x]) => a[3]?.length >= 8 && id.startsWith(a[3]) && !x.void && links.includes(x.link));
  if (!kind || L.length !== 1) { await say("Топилмади, «Орқага» босиб қайта очинг", true); return; }
  await rekind(g.uid, L[0][0], L[0][1], kind);
  await say(`«${kind}» тугмасига ўтди`);
  if (card) await openView(g, key, mid, "6", 0, parse(await cfg("grv:" + mid)), cq.message);
  else await tg("editMessageReplyMarkup", { chat_id: g.chat, message_id: mid, reply_markup: { inline_keyboard: [[{ text: `✅ «${kind}» тугмасига ўтди`, callback_data: "gp:no" }]] } });
}
async function rekind(uid: string, id: string, x: Doc, kind: string, till = "") {
  // 29.12: тур ўзгарса, иловадаги номи ҳам («Ҳужжат_75922.pdf» → «Жавобгарлик_75922.pdf»), ҳажми ва кенгайтмаси қолади
  must(await admin.from("rp_docs").update({ data: { ...x, kind, ...(x.kind !== kind ? { kindOld: x.kindOld || x.kind, name: renameKind(x.name, kind) } : {}), ...(till ? { until: till } : {}) } }).eq("user_id", uid).eq("coll", "documents").eq("id", id));
}

// ---- архив: эски файллар. Тўлов, харажат, жарима ёки муддат ҲЕЧ ҚАЧОН ёзилмайди, фақат расм сақланади ----
const FILE = (m: Doc): Doc | null => m.photo ? { t: "photo", fid: [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id, mime: "image/jpeg" } : m.document ? { t: "document", fid: m.document.file_id, mime: m.document.mime_type || "application/octet-stream" } : null;
async function bytesOf(fid: string): Promise<Uint8Array | null> {
  const q = await tg("getFile", { file_id: fid }); if (!q.result?.file_path) return null;
  const r = await fetch(`https://api.telegram.org/file/bot${await token()}/${q.result.file_path}`); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
}
// Файл сақланганми: ҳажми эмас, ичи солиштирилади. Хабар фақат шундан кейин мавзудан олинади
async function stored(uid: string, b: Uint8Array, link = ""): Promise<{ id: string; x: Doc } | null> {
  const D = await load(uid, ["documents"]);
  for (const [id, x] of Object.entries(D.documents as Record<string, Doc>)) {
    if (x.void || !x.asset || (link && x.link !== link) || !String(x.name || "").includes(`_${b.length}.`)) continue;
    const { data } = await FILES().download(`${uid}/${x.asset}`); if (!data) continue;
    const a = new Uint8Array(await data.arrayBuffer()); if (a.length === b.length && a.every((v, i) => v === b[i])) return { id, x };
  }
  return null;
}
async function keep(uid: string, link: string, kind: string, b: Uint8Array, mime: string, ts: number, arch: boolean, tgf?: Doc, till = "", note = ""): Promise<"new" | "dup" | ""> {
  const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : /^image/.test(mime) ? "jpg" : "bin", name = `${kind}_${b.length}.${ext}`;
  // Файл аввал изоҳсиз сақланган бўлса, қайта ташланганда изоҳи ҳам ёзиб қўйилади
  const was = await stored(uid, b, link); if (was) { await annotate(uid, was, note, kind); return "dup"; }
  const id = crypto.randomUUID();
  if ((await FILES().upload(`${uid}/${id}`, b, { contentType: mime, upsert: false })).error) return "";
  must(await admin.from("rp_docs").insert({ user_id: uid, coll: "documents", id, data: { link, kind, name, asset: id, date: new Date(ts + 5 * 3600e3).toISOString().slice(0, 10), ts, src: "bot", ...(arch ? { arch: true } : {}), ...(till ? { until: till } : {}), ...(note ? { note } : {}) } }));
  if (tgf && (tgf.t === "photo" || ext === "pdf")) await put("gfi:" + id, { t: tgf.t, fid: tgf.fid }); // тугмада дарров очилсин
  return "new";
}
async function annotate(uid: string, d: { id: string; x: Doc }, note: string, kind = ""): Promise<void> {
  const up = kind === "Чек" && d.x.kind === "Ҳужжат", add = !!note && !String(d.x.note || "").includes(note);
  if (add || up) must(await admin.from("rp_docs").update({ data: { ...d.x, ...(add ? { note: [d.x.note, note].filter(Boolean).join("\n").slice(0, 1000) } : {}), ...(up ? { kind, kindOld: d.x.kindOld || d.x.kind, name: renameKind(d.x.name, kind) } : {}) } }).eq("user_id", uid).eq("coll", "documents").eq("id", d.id));
}
// PDF: аввал ичидаги матн, бўлмаса OCR, у ҳам бўлмаса ичидаги расм (сканер қилинган катта файл)
async function readDoc(b: Uint8Array, mime: string): Promise<{ text: string; locked: boolean }> {
  if (!/pdf/.test(mime)) return { text: await ocr(b, mime), locked: false };
  const p = await pdfText(b, await cfg("webhook_secret"));
  if (p.locked || p.text.trim().length >= 40) return p;
  let text = await ocr(b, mime);
  if (text.trim().length < 40) { const j = pdfJpeg(b); if (j) text = await ocr(j, "image/jpeg"); }
  return { text, locked: false };
}
async function ocr(b: Uint8Array, mime: string): Promise<string> {
  let x = b, mt = mime;
  if (b.length > 900000) {
    if (/pdf/.test(mime)) return "";
    try { const { Image } = await import("npm:imagescript@1.3.0"); let img = await Image.decode(b); if (img.width > 1600) img = img.resize(1600, Image.RESIZE_AUTO); x = await img.encodeJPEG(78); mt = "image/jpeg"; } catch { return ""; }
  }
  const fd = new FormData(), ext = /pdf/.test(mt) ? "pdf" : /png/.test(mt) ? "png" : "jpg", ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 25000);
  fd.append("apikey", Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld"); fd.append("OCREngine", "2"); fd.append("scale", "true"); fd.append("filetype", ext); fd.append("file", new Blob([x as BlobPart], { type: mt }), "doc." + ext);
  try { const j = await (await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal })).json(); return (j.ParsedResults || []).map((r: Doc) => r.ParsedText).join("\n"); } catch { return ""; } finally { clearTimeout(to); }
}
const linkOf = (key: string) => (key.startsWith("c:") ? "v:" : "p:") + key.slice(2);
const MONEY = /(?<![\p{L}])(чек|chek|check|тўлов|тулов|tolov|to['‘’`]?lov|оплат|oplat|квитанц|kvitan)/iu;
// «-1 885 000 2 balon orqa»: изоҳида сумма бор, ҳужжат номи йўқ. Бу ҳам чек, машина рақами деб ўқилмасин
const EXPENSE = /мой|moy|масл|maslo|балон|баллон|ballon|balon|шина|shina|запчаст|zapchast|таъмир|ta'?mir|ремонт|remont|харажат|xarajat|расход|rasxod|бензин|benzin|ювиш|yuvish|мойка|moyka/i;
const SUM = /(?<![\p{L}\d])[-−–+]?\s?\d{1,3}(?:[ .,]\d{3})+(?!\d)|(?<!\d)[-−–+]\s?\d{4,}|\d\s?(?:млн|mln|минг|ming)(?!\p{L})/iu;
// Гуруҳ номидан («анонимно») ёзган админ: Telegram уни бот деб кўрсатади. Гуруҳда фақат ходимлар, номидан фақат админ ёза олади
const anon = (m: Doc) => !!m.sender_chat && String(m.sender_chat.id) === String(m.chat.id);
const mine = async (m: Doc) => anon(m) || (!m.from?.is_bot && !!(await staff(m.from?.id)));
const react = (m: Doc, emoji: string) => tg("setMessageReaction", { chat_id: m.chat.id, message_id: m.message_id, reaction: [{ type: "emoji", emoji }] });
// true = шу ерда ҳал бўлди; false = аввалги йўл (rp-hook2 → rp-hook) ўқийди
async function groupMessage(m: Doc): Promise<boolean> {
  const g = parse(await cfg("grp"));
  if (!g || String(g.chat) !== String(m.chat.id)) {
    if (TH(m) && await mine(m)) await learn(m, null);
    if (LINK.test(String(m.text || ""))) {
      // Гуруҳ номидан ёзилса, таклиф барибир эганинг шахсий чатига боради: улашни фақат у боса олади
      const to = anon(m) ? must(await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle()).data?.tg_id : !m.from?.is_bot && (await staff(m.from?.id))?.role === "owner" ? m.from.id : "";
      if (to) await offer(m, String(to), g);
    }
    return false;
  }
  if (g.hold && await mine(m)) await learn(m, g);
  if (!(FILE(m) || !g.hold && isNote(m) && boxOf(m, g)) || !(await mine(m))) return true;
  // Файл навбатга ёзилади ва Telegram'га дарров жавоб берилади. Акс ҳолда гуруҳдаги тугмалар файллар ўқилиб бўлгунча кутади.
  await put(`grf:${String(m.message_id).padStart(12, "0")}`, { m });
  bg(drain());
  return true;
}
const HOOK2 = `${Deno.env.get("SUPABASE_URL")}/functions/v1/rp-hook2`;
// Навбатдаги файллар биттадан, ташланган тартибда ўқилади. Узилиб қолса, cron давом эттиради.
async function drain(): Promise<void> {
  const t0 = Date.now(), next = async () => must(await admin.from("rp_config").select("key,value").like("key", "grf:%").order("key").limit(1)).data?.[0];
  let did = false;
  while (Date.now() - t0 < 80000 && await next()) {
    const L = await lock("grp:flock", 240000); if (!L) return;
    try {
      for (let q; Date.now() - t0 < 80000 && (q = await next());) {
        const x = parse(q.value), g = parse(await cfg("grp"));
        if (!x || !g || String(g.chat) !== String(x.m.chat.id)) { await drop(q.key); continue; }
        const tries = (+x.tries || 0) + 1; await put(q.key, { ...x, tries }); // сервер ўртада тўхтаб қолса ҳам уриниш саналган бўлади
        let res = "bad"; try { if (tries > 3) throw new Error("tries"); res = await (FILE(x.m) ? file(x.m, g) : saveNote(x.m, g)); did = true; } catch (e) {
          console.error("rp-group file", e);
          if (tries < 3) continue;
          await tg("sendMessage", { chat_id: anon(x.m) ? g.owner : x.m.from.id, ...HTML, text: "⚠️ Гуруҳга ташланган хабар сақланмади, қайта ташланг." });
        }
        await tally(x.m, g, res);
        await drop(q.key);
      }
    } finally { await admin.from("rp_config").delete().eq("key", "grp:flock").eq("value", L); }
  }
  // Кўп хабар ташланган: қолганини кутмасдан янги айланиш давом эттиради (битта айланиш вақти чекланган)
  if (await next()) { const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/rp-group`, { method: "POST", headers: { "content-type": "application/json", "x-region": REGION, "x-cron-secret": await cfg("cron_secret") }, body: '{"drain":true}' }); await r.body?.cancel(); return; }
  if (did) await sync(true);
}
// Бирданига ташланган хабарлар ҳисоби: навбат тугагач ташлаган одамга битта қатор боради. new файл, dup аввал бор эди, note изоҳ, ask сўралади, bot ботнинг ўзига ташлаш керак, bad сақланмади
type Res = "new" | "dup" | "note" | "ask" | "bot" | "bad";
async function tally(m: Doc, g: Doc, res: string): Promise<void> {
  const to = String(anon(m) ? g.owner : m.from.id), key = "grs:" + to, x = parse(await cfg(key)) || { n: {}, k: {} }, k = boxOf(m, g) || "unk";
  x.n[res] = (x.n[res] || 0) + 1; x.k[k] = (x.k[k] || 0) + 1; x.at = Date.now(); await put(key, x);
}
async function report(g: Doc): Promise<void> {
  const S = (await many("grs:")).filter((x) => Date.now() - (+x.at || 0) > 45000); if (!S.length) return;
  if (must(await admin.from("rp_config").select("key").like("key", "grf:%").limit(1)).data?.length) return; // навбат тугамаган
  for (const x of S) {
    await drop(x.key);
    const n = x.n as Record<string, number>, all = Object.values(n).reduce((a, b) => a + b, 0); if (all < 2) continue; // битта файлда хабар керак эмас
    const T: [string, string][] = [["new", "📎 Янги файл сақланди"], ["note", "💬 Изоҳ ва овозли хабар сақланди"], ["dup", "♻️ Аввал сақланган, такрор ёзилмади"], ["ask", "❓ «Аниқланмаган»да сўрайман"], ["bot", "🧾 Сақланмади, ботнинг ўзига ташланг"], ["bad", "⚠️ Сақланмади, қайта ташланг"]];
    const names = Object.keys(x.k).map((k) => k === "unk" ? "Мавзусиз" : g.topics[k]?.name || "").filter(Boolean).slice(0, 5).join(", ");
    await tg("sendMessage", { chat_id: x.key.slice(4), ...HTML, text: `${n.bad || n.bot ? "⚠️" : "✅"} <b>${esc(names)}</b>: ${all} та хабар келди\n${T.filter(([k]) => n[k]).map(([k, t]) => `${t}: <b>${n[k]}</b>`).join("\n")}` });
  }
}
// {recover:{key, from, to}}: мавзуда туриб қолган хабарларни қайта ўқийди. Бот эски хабарни ўқий олмайди, лекин эганинг чатига узатса, ичи кўринади: нусхаси дарров ўчирилади.
// apply бўлмаса фақат рўйхат қайтади. Навбатга ёзилгач, оддий йўл билан сақланади (такрори ёзилмайди, изоҳи қўшилади).
async function recover(b: Doc): Promise<Doc> {
  const g = parse(await cfg("grp")), s = g?.topics[b.key], out: Doc[] = []; if (!g?.owner || !s || !/^[ch]:/.test(b.key)) return { error: "key" };
  const own = new Set<number>([...Object.values(g.topics as Record<string, Doc>).map((t) => +t.card), ...(await many("grc:")).map((x) => +x.mid)]);
  for (let id = +b.from; id <= Math.min(+b.to, +b.from + 39); id++) {
    if (own.has(id)) continue;
    const r = await tg("forwardMessage", { chat_id: g.owner, from_chat_id: g.chat, message_id: id, disable_notification: true });
    if (r.error_code === 429) { out.push({ id, wait: r.parameters?.retry_after }); break; }
    if (!r.ok) { out.push({ id, no: String(r.description).slice(0, 60) }); continue; }
    const c = r.result as Doc; await tg("deleteMessage", { chat_id: g.owner, message_id: c.message_id });
    if (c.forward_origin?.sender_user?.is_bot) { out.push({ id, bot: true }); continue; }
    const m = { ...c, message_id: id, chat: { id: +g.chat, type: "supergroup" }, from: { id: +g.owner }, is_topic_message: true, message_thread_id: s.th }, t = FILE(m) ? "file" : MEDIA.find((t) => c[t]) || (isNote(m) ? "text" : "");
    out.push({ id, t, date: c.forward_origin?.date, cap: !!c.caption, size: FILE(m) ? (c.document || [...c.photo].pop()).file_size : 0 });
    if (b.apply && t) await put(`grf:${String(id).padStart(12, "0")}`, { m });
  }
  if (b.apply) bg(drain());
  return { out };
}
// Файл карточкага сақланган бўлса, хабари мавзудан олинади: мавзуда фақат карточка туради
async function tidy(m: Doc, g: Doc): Promise<void> {
  if (g.hold) { await react(m, "👍"); return; } // «Тайёр» босилмагунча гуруҳда ҳеч нарса ўзгармайди
  const r = await tg("deleteMessage", { chat_id: m.chat.id, message_id: m.message_id });
  if (r.ok || NO_MSG.test(String(r.description))) return;
  // Рухсат берилгач (ёки Telegram чегараси ўтгач) cron шу хабарни ўзи ўчиради
  await put("grd:" + m.message_id, { chat: m.chat.id });
  if (r.error_code === 429) return;
  await react(m, "👍");
  if (g.owner && Date.now() - (+(await cfg("grp:nodel")) || 0) > 864e5) { await put("grp:nodel", String(Date.now())); await tg("sendMessage", { chat_id: g.owner, ...HTML, text: "⚠️ Файл сақланди, лекин хабарини мавзудан ололмадим.\nГуруҳда «Администраторы» → бот → «Удаление сообщений»ни ёқинг. Ёқсангиз, сақланганларини ўзим ўчираман." }); }
}
// Сақланган, лекин ҳуқуқ йўқлигидан мавзуда қолган хабарлар ва эшитилган овозли хабарлар (cron)
async function sweep(): Promise<void> {
  const g = parse(await cfg("grp")); if (!g) return;
  await unplay(0);
  await unsend(0);
  await pump();
  await report(g);
  for (const x of (await many("grd:")).slice(0, 25)) {
    if (String(x.chat) !== String(g.chat)) { await drop(x.key); continue; }
    const r = await tg("deleteMessage", { chat_id: g.chat, message_id: +x.key.slice(4) });
    if (!r.ok && !NO_MSG.test(String(r.description))) return; // ҳали рухсат йўқ: кейинги айланишда
    await drop(x.key);
  }
}

// ---- «Изоҳлар»: мавзуга ёзилган матн ва овозли хабар. Ҳисобга ҳеч нарса ёзилмайди ----
const MEDIA = ["voice", "audio", "video_note", "video"], SEND: Record<string, string> = { voice: "sendVoice", audio: "sendAudio", video_note: "sendVideoNote", video: "sendVideo" };
const isNote = (m: Doc) => MEDIA.some((t) => m[t]) || (String(m.text || "").trim().length > 1 && !/^\//.test(m.text) && !LINK.test(m.text));
const boxOf = (m: Doc, g: Doc) => m.is_topic_message ? Object.keys(g.topics).find((k) => /^[ch]:/.test(k) && g.topics[k].th === m.message_thread_id) || "" : "";
async function saveNote(m: Doc, g: Doc): Promise<Res> {
  const key = boxOf(m, g); if (!key) return "bad";
  const t = MEDIA.find((t) => m[t]) || "", v = t ? m[t] : null, link = linkOf(key), text = String(m.text || m.caption || "").trim(), ts = +(m.forward_origin?.date || m.forward_date || m.date || Date.now() / 1000) * 1000;
  const id = `n_${String(m.chat.id).replace(/\D/g, "")}_${m.message_id}`, D = await load(g.uid, ["gnotes"]);
  const same = Object.entries(D.gnotes as Record<string, Doc>).some(([k, x]) => k === id || (!x.void && x.link === link && (t ? x.uq === v.file_unique_id : !x.t && x.text === text && x.ts === ts)));
  if (!same) {
    let asset = "";
    if (t) {
      const b = await bytesOf(v.file_id); if (!b) { await tg("sendMessage", { chat_id: anon(m) ? g.owner : m.from.id, ...HTML, text: "⚠️ Гуруҳдаги овозли хабар ёки видеони ололмадим (20 МБ дан катта), мавзуда қолди." }); return "bad"; }
      asset = crypto.randomUUID(); if ((await FILES().upload(`${g.uid}/${asset}`, b, { contentType: v.mime_type || (t === "voice" ? "audio/ogg" : t === "audio" ? "audio/mpeg" : "video/mp4"), upsert: false })).error) throw new Error("note upload");
    }
    const o = m.forward_origin, W = await names(), who = o ? W[String(o.sender_user?.id)] || o.sender_user?.first_name || o.sender_user_name || "" : anon(m) ? "" : W[String(m.from?.id)] || m.from?.first_name || "";
    // Жавоб бўлса (масалан «бу қанақа ҳужжат?»), нимага жавоб экани ҳам сақланади (эга, 29.12: «o'sha tema bilan, tashagan narsasi bilan»)
    const rt = m.reply_to_message, re = rt && rt.message_id !== m.message_thread_id ? String(rt.caption || rt.text || (rt.photo ? "Расм" : rt.document ? rt.document.file_name || "Файл" : rt.voice ? "Овозли хабар" : "")).split("\n").find((x: string) => x.trim()) || "" : "";
    must(await admin.from("rp_docs").insert({ user_id: g.uid, coll: "gnotes", id, data: { link, text, ...(t ? { t, asset, fid: v.file_id, uq: v.file_unique_id, dur: +v.duration || 0 } : {}), ...(re ? { re: [...String(re)].slice(0, 150).join(""), reMid: rt.message_id } : {}), by: String(who).slice(0, 60), ts, date: new Date(ts + 5 * 3600e3).toISOString().slice(0, 10), mid: m.message_id, src: "group" } }));
  }
  // Эга, 29.12 14:47: «Gaplar shu yerda ko'rilsin, atak mavzu toza tursin» — сақлангач мавзудан олинади, «💬 Умумий суҳбат» тугмасида туради
  await tidy(m, g); return same ? "dup" : "note";
}
// Карточка ичида овоз эшитилмайди: мавзуга вақтинча юборилади, «Орқага» босилганда ёки 10 дақиқадан кейин ўзи олинади
async function play(g: Doc, cq: Doc, id: string, say: (t?: string, a?: boolean) => Promise<unknown>): Promise<void> {
  const key = keyAt(g, cq.message), s = g.topics[key], x = key ? (await load(g.uid, ["gnotes"])).gnotes[id] : null;
  if (!x?.asset || x.void || !SEND[x.t] || x.link !== linkOf(key)) { await say("Топилмади, «Орқага» босиб қайта очинг", true); return; }
  await say();
  await unplay(s.th);
  const base = { chat_id: g.chat, message_thread_id: s.th, disable_notification: true, ...(x.t === "video_note" ? {} : { caption: `💬 ${noteHead(x)}`, ...HTML }) };
  let r = await tg(SEND[x.t], { ...base, [x.t]: x.fid });
  if (!r.ok && r.error_code !== 429) { const { data } = await FILES().download(`${g.uid}/${x.asset}`); if (data) r = await upload(SEND[x.t], base, x.t, { blob: data, name: x.t === "voice" ? "voice.ogg" : x.t === "audio" ? "audio.mp3" : "video.mp4" }, (a, b) => tg(a, b)); }
  if (r.ok) await put("grx:" + r.result.message_id, { at: Date.now(), th: s.th, chat: g.chat }); else console.error("rp-group play", String(r.description).slice(0, 160));
}
async function unplay(th: number): Promise<void> {
  for (const x of await many("grx:")) if (th ? x.th === th : Date.now() - (+x.at || 0) > 600000) { const r = await tg("deleteMessage", { chat_id: x.chat, message_id: +x.key.slice(4) }); if (r.ok || r.error_code !== 429) await drop(x.key); }
}
// ---- «🪪 Ҳайдовчи ҳужжатлари»даги учта тугма (эга, 26.12) ----
// Ҳужжатлар мавзуга вақтинча юборилади: «Орқага» босилганда дарров, бўлмаса 10 дақиқадан кейин (cron) олинади. Файлнинг ўзи базада қолади, ҳеч нарса ўчмайди.
// Ҳар ҳайдовчи: аввал исми, кейин фақат унинг ҳужжатлари (расмлар альбом бўлиб, PDF'лар алоҳида альбом). Telegram дақиқасига 20 тагача хабар олади: кўп бўлса секин, тартиби бузилмай боради.
const TTL = 600000;
async function sendDocs(g: Doc, key: string, mode: string, say: (t?: string, a?: boolean) => Promise<unknown>): Promise<void> {
  if (!key.startsWith("c:") || !/^[afo]$/.test(mode)) { await say(); return; }
  const s = g.topics[key], D = await load(g.uid, ["documents", "drivers", "rentals", "vehicles", "ops", "fines"]), T = today(), plan = sendPlan(D, key.slice(2), mode, T) as Doc[];
  const n = plan.filter((x) => x.files).reduce((a, x) => a + x.files.length, 0);
  if (!n) { await say(mode === "a" ? "Бу ҳайдовчининг ҳужжати ҳали йўқ" : "Ҳужжати бор ҳайдовчи йўқ", true); return; }
  const steps: Doc[] = []; // альбомлар: расм ва PDF алоҳида, 10 тадан
  for (const x of plan) {
    if (!x.files) { steps.push({ text: x.text }); continue; }
    const F = await gfis(x.files.map((f: Doc) => f.asset)), L = x.files.map((f: Doc) => ({ ...f, gf: F.get(f.asset) || null, pdf: /\.pdf$/i.test(f.name || "") || F.get(f.asset)?.t === "document" }));
    for (const part of [L.filter((f: Doc) => !f.pdf), L.filter((f: Doc) => f.pdf)]) for (let i = 0; i < part.length; i += 10) steps.push({ files: part.slice(i, i + 10) });
  }
  // «← Орқага» юборилган ҳужжатларнинг ўзида ҳам туради (эга, 26.12): биринчи хабарда ва энг охирида. Карточка тепада қолиб кетади, телефоннинг «орқага»си эса гуруҳдан чиқаради
  const back = { inline_keyboard: [[{ text: "← Орқага", callback_data: "gp:x:" + s.th }]] };
  const at = steps.findIndex((x) => x.text); if (at >= 0) steps[at].kb = back;
  steps.push({ text: `✅ Шу ҳужжатлар: ${n} та. «← Орқага» босилса, ҳаммаси мавзудан олинади (бўлмаса 10 дақиқадан кейин ўзи олинади).`, kb: back });
  const id = crypto.randomUUID().slice(0, 8);
  await unsend(s.th); // шу мавзуда олдинги юбориш тўхтайди, юборилганлари олинади
  await put("grq:" + s.th, { id, chat: g.chat, th: s.th, uid: g.uid, at: Date.now(), i: 0, steps });
  await say(`Юборилмоқда: ${n} та ҳужжат. «Орқага» босилса, олинади`);
  bg(pump(s.th));
}
const qget = async (th: number) => parse(await cfg("grq:" + th));
// Навбатдаги қадамлар биттадан. Орада «Орқага» босилса (навбат йўқолса ёки янгиси келса), юборилган хабар дарров олинади ва тўхтайди
async function pump(only = 0): Promise<void> {
  const t0 = Date.now(), Q = only ? [{ key: "grq:" + only }] : await many("grq:");
  let more = false;
  for (const { key } of Q) {
    const th = +key.slice(4), L = await lock("grs:" + th, 120000); if (!L) continue;
    try {
      for (let q = await qget(th); q && q.i < q.steps.length; q = await qget(th)) {
        if (Date.now() - (+q.at || 0) > TTL) { await drop(key); break; } // 10 дақиқадан эски навбат давом этмайди
        if (Date.now() - t0 > 80000) { more = true; break; }
        const id = q.id, st = q.steps[q.i], base = { chat_id: q.chat, message_thread_id: th, disable_notification: true };
        const r = st.files ? await album(q, st.files, base) : await tg("sendMessage", { ...base, ...HTML, text: st.text, ...(st.kb ? { reply_markup: st.kb } : {}) });
        if (r.error_code === 429) { const w = (+r.parameters?.retry_after || 5) * 1000; if (Date.now() - t0 + w > 80000) { more = true; break; } await new Promise((z) => setTimeout(z, w)); continue; }
        const ids: number[] = r.ok ? ([] as Doc[]).concat(r.result).map((m: Doc) => m.message_id) : [];
        for (const m of ids) await put("grz:" + m, { at: Date.now(), th, chat: q.chat });
        const now = await qget(th);
        if (!now || now.id !== id) { for (const m of ids) { await tg("deleteMessage", { chat_id: q.chat, message_id: m }); await drop("grz:" + m); } continue; } // янги тугма босилган бўлса, ўшаниси давом этади
        if (!r.ok) console.error("rp-group send", String(r.description).slice(0, 160));
        if (r.rest?.length) { // Telegram кутишни сўради: қолган файллар шу ҳайдовчида давом этади
          now.steps[now.i] = { files: r.rest }; await put(key, now);
          const w = (+r.parameters?.retry_after || 5) * 1000; if (Date.now() - t0 + w > 80000) { more = true; break; } await new Promise((z) => setTimeout(z, w)); continue;
        }
        await put(key, { ...now, i: now.i + 1 });
      }
      const q = await qget(th); if (q && q.i >= q.steps.length) await drop(key);
    } finally { await admin.from("rp_config").delete().eq("key", "grs:" + th).eq("value", L); }
  }
  if (more) { const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/rp-group`, { method: "POST", headers: { "content-type": "application/json", "x-region": REGION, "x-cron-secret": await cfg("cron_secret") }, body: '{"pump":true}' }); await r.body?.cancel(); }
}
// Битта альбом (2–10 та) ёки битта файл. Альбом ўтмаса, файллар биттадан: аввал Telegram'даги нусхаси, кейин ҳавола, кейин файлнинг ўзи
async function album(q: Doc, files: Doc[], base: Doc): Promise<Doc> {
  const src = async (f: Doc) => f.gf?.fid || (await FILES().createSignedUrl(`${q.uid}/${f.asset}`, 600)).data?.signedUrl || "";
  // PDF номи (29.12): аввалги нусхаси «hujjat.pdf» бўлса, файлнинг ўзи янги ном билан юкланади, кейингиси учун сақланади
  const fresh = (f: Doc) => !f.pdf || !!f.gf?.n;
  if (files.length > 1 && files.every(fresh)) {
    const M = []; for (const f of files) { const m = await src(f); if (m) M.push({ type: f.pdf ? "document" : "photo", media: m, caption: f.cap, ...HTML }); }
    const r = M.length > 1 ? await tg("sendMediaGroup", { ...base, media: M }) : { ok: false };
    if (r.ok || r.error_code === 429) return r;
  }
  const out: Doc[] = [];
  for (const f of files) {
    const [m, field] = f.pdf ? ["sendDocument", "document"] : ["sendPhoto", "photo"], x = { ...base, caption: f.cap, ...HTML, ...(f.kb ? { reply_markup: f.kb } : {}) };
    let r: Doc = { ok: false };
    if (f.gf?.fid && fresh(f)) r = await tg(f.gf.t === "document" ? "sendDocument" : m, { ...x, [f.gf.t === "document" ? "document" : field]: f.gf.fid });
    if (!r.ok && r.error_code !== 429 && !f.pdf) { const u = (await FILES().createSignedUrl(`${q.uid}/${f.asset}`, 600)).data?.signedUrl; if (u) r = await tg(m, { ...x, [field]: u }); }
    if (!r.ok && r.error_code !== 429) { const b = await fileOf(`${q.uid}/${f.asset}`, niceName(f, !!f.pdf)); if (b) for (const [mm, ff] of f.pdf || b.name.endsWith("pdf") ? [["sendDocument", "document"]] : [["sendPhoto", "photo"], ["sendDocument", "document"]]) { r = await upload(mm, x, ff, b, (a, c) => tg(a, c)); if (r.ok || r.error_code === 429) break; } }
    if (r.error_code === 429) return out.length ? { ok: true, result: out, rest: files.slice(files.indexOf(f)), parameters: r.parameters } : r; // қолгани кейин, тартиби бузилмайди
    if (r.ok) { out.push(r.result); if (f.pdf && !fresh(f) && r.result?.document?.file_id) await put("gfi:" + f.asset, { t: "document", fid: r.result.document.file_id, n: 1 }); }
  }
  return out.length ? { ok: true, result: out } : { ok: false, description: "файл юборилмади" };
}
// Ҳужжатлар тагидаги «← Орқага»: юборилганлар дарров олинади, карточка бошига қайтади
async function closeDocs(g: Doc, th: number, say: (t?: string, a?: boolean) => Promise<unknown>): Promise<void> {
  const key = Object.keys(g.topics).find((k) => /^[ch]:/.test(k) && g.topics[k].th === th);
  if (!key) { await say("Эскирган тугма"); return; }
  await say();
  const mid = g.topics[key].card, was = mid ? parse(await cfg("grv:" + mid)) : null;
  await unsend(th);
  if (mid && was) await openView(g, key, mid, "m", 0, was, {});
}
// Юборилган ҳужжатларни олиш: th — шу мавзуники дарров (навбат ҳам тўхтайди), 0 — 10 дақиқадан эскилари
async function unsend(th: number): Promise<void> {
  if (th) await drop("grq:" + th);
  for (const x of await many("grz:")) if (th ? x.th === th : Date.now() - (+x.at || 0) > TTL) { const r = await tg("deleteMessage", { chat_id: x.chat, message_id: +x.key.slice(4) }); if (r.ok || r.error_code !== 429) await drop(x.key); }
}
// «-600 000 мой»: чек, «Квитанциялар»да туради
const asRcpt = (kind: string, note: string) => kind === "Ҳужжат" && (/^\s*[-−–]\s?\d/.test(note) || SUM.test(note) && EXPENSE.test(note)) ? "Чек" : kind;
async function file(m: Doc, g: Doc): Promise<Res> {
  const f = FILE(m)!, cap = String(m.caption || ""), sent = +(m.forward_origin?.date || m.forward_date || 0) * 1000, old = sent > 0 && Date.now() - sent > 3 * 864e5;
  const th = m.is_topic_message ? m.message_thread_id : 0, here = Object.keys(g.topics).find((k) => th && g.topics[k].th === th && /^[ch]:/.test(k)) || (g.hold && th ? (await known(g)).L.find((x) => x.th === th && /^[ch]:/.test(x.k))?.k : "") || "";
  const dm = (text: string) => tg("sendMessage", { chat_id: anon(m) ? g.owner : m.from.id, ...HTML, text });
  if (!old && (MONEY.test(cap) || SUM.test(cap) && kindFrom(cap) === "Ҳужжат" || EXPENSE.test(cap) && /\d{4}|\d[ .,]\d{3}|минг|ming|млн|mln/i.test(cap))) {
    // Харажат чеки: мавзуда «✅ Ёзиш» тугмаси билан кутади (rp-hook2 groupExpense). Бошқа чеклар аввалгидек ботнинг ўзига
    const C = await load(g.uid, ["vehicles", "properties"]), k = here || keyFrom(C, cap), car = k.startsWith("c:") ? k.slice(2) : "";
    if (car && !g.hold) {
      const r = await fetch(HOOK2, { method: "POST", headers: { "content-type": "application/json", "x-region": REGION, "x-telegram-bot-api-secret-token": await cfg("webhook_secret"), "x-group-done": "1" }, body: JSON.stringify({ message: m, expense: { uid: g.uid, car, num: plateNum(C.vehicles[car].plate), fid: f.fid, mime: f.mime, by: String(anon(m) ? g.owner : m.from.id), date: new Date((sent || Date.now()) + 5 * 3600e3).toISOString().slice(0, 10) } }) });
      const j = await r.json().catch(() => null); if (!r.ok || !j) throw new Error("expense " + r.status);
      if (j.expense === "ok") { await tidy(m, g); return "new"; }
    }
    await dm("🧾 Гуруҳга ташланган чек ҳисобга ёзилмади.\nЧекни шу ерга, ботнинг ўзига ташланг: ўқиб ҳисобга ёзаман, нусхасини гуруҳда ўз мавзусига қўяман."); return "bot";
  }
  const b = await bytesOf(f.fid), album = m.media_group_id ? "grm:" + m.media_group_id : "";
  // Чек тагидаги ёзув (нима учун тўлангани) файл билан бирга сақланади. Бирга юборилган расмларда у фақат биттасида бўлади
  const note = (cap.trim() || (album && parse(await cfg(album))?.cap) || "").slice(0, 1000);
  if (!b) { await dm("⚠️ Гуруҳга ташланган файлни ололмадим, сақланмади. 20 МБ дан кичик қилиб қайта ташланг."); return "bad"; }
  // Узатилган файл шу мавзу учун аввал сақланган бўлса (ҳайдовчисига ёки бошқа тугмага ўтказилган бўлса ҳам), қайта ёзилмайди: фақат изоҳи қўшилади
  const was = sent ? await stored(g.uid, b) : null, L = here ? linkOf(here) : "";
  if (was && L && (was.x.link === L || was.x.linkOld === L || String(was.x.link).startsWith("d:"))) {
    if (album && note) await put(album, { k: here, at: Date.now(), cap: note });
    await annotate(g.uid, was, note, asRcpt("Ҳужжат", note)); await tidy(m, g); return "dup";
  }
  // Аввалги йўл (rp-hook2 → rp-hook) ўқийди: янги ҳужжат, паспорт, гувоҳнома
  const hook = async (): Promise<Res> => {
    const had = await stored(g.uid, b);
    const r = await fetch(HOOK2, { method: "POST", headers: { "content-type": "application/json", "x-region": REGION, "x-telegram-bot-api-secret-token": await cfg("webhook_secret"), "x-group-done": "1" }, body: JSON.stringify({ message: m }) });
    await r.body?.cancel(); if (!r.ok) throw new Error("rp-hook2 " + r.status);
    const s = await stored(g.uid, b); if (s) await annotate(g.uid, s, note);
    if (here && s) await tidy(m, g);
    return s ? had ? "dup" : "new" : "bot";
  };
  const D = await load(g.uid, ["vehicles", "properties", "drivers"]), pdf = /pdf/.test(f.mime);
  let key = here || keyFrom(D, cap), kind = kindFrom(cap, "", key.startsWith("h:")), t = "", till = "";
  // PDF доим очиб ўқилади. Ишончнома, жавобгарлик ва лицензия шу ерда сақланади, қолган янги ҳужжатни аввалги йўл ўқийди
  const p = pdf ? await readDoc(b, f.mime) : null; if (p) t = p.text;
  const paper = isPaper(docType(t)) || isPaper(kind) || (pdf && t.trim().length < 40);
  if (!old && !here.startsWith("h:") && !anon(m) && !paper) return await hook(); // гуруҳ номидан ташланган файлни аввалги йўл ўқимайди, у шу ерда сақланади
  // Ишончнома ёки жавобгарлик расми ҳам ўқилади: санаси карточкага тушсин (эга, 27.12: «har xil usullar bilan o'qish kerak»)
  if (pdf || (/^image/.test(f.mime) && ((old && (!key || kind === "Ҳужжат")) || (!old && PK[kind as keyof typeof PK])))) {
    if (!pdf) t = await ocr(b, f.mime);
    if (!docType(t) && isPerson(t, cap)) { if (!anon(m)) return await hook(); await dm("🪪 Паспорт ёки гувоҳнома гуруҳ номидан ташланди, сақланмади. Уни ботнинг ўзига ташланг."); return "bot"; }
    // ID картанинг орқа томони ўша ҳайдовчиникига сақланади (номи аниқ мос келсагина)
    const back = !docType(t) && isIdBack(t) ? idBackOf(D, t) : "";
    if (back) { const k = await keep(g.uid, back, "Паспорт (орқа)", b, f.mime, old ? sent : Date.now(), old, f, "", note); if (!k) await dm("⚠️ Гуруҳга ташланган файл сақланмади, қайта ташланг."); else if (here) await tidy(m, g); else await react(m, "👍"); return k || "bad"; }
    key ||= keyFrom(D, cap, t); kind = kindFrom(cap, t, key.startsWith("h:")); if (docType(t) === kind) till = docUntil(t);
    // Ҳужжатнинг ичида бошқа машинамизнинг рақами аниқ ёзилган бўлса, ўша машинага сақланади
    const real = docType(t) ? keyFrom(D, "", t) : "";
    if (real && key.startsWith("c:") && real !== key) { const nm = (k: string) => esc((topicsOf(D) as Topic[]).find((x) => x.key === k)?.name || ""); await dm(`↪️ «${esc(kind)}» <b>${nm(key)}</b> мавзусига ташланди, лекин ичида <b>${nm(real)}</b> рақами ёзилган. Ўша машинага сақладим.`); key = real; }
    if (p?.locked) await dm("🔒 PDF парол билан ёпилган, ичини ўқий олмадим. Файлнинг ўзи сақланди, «Бошқа ҳужжатлар»да турини танланг.");
  }
  // Бирга юборилган расмларда изоҳ фақат биттасида бўлади: қолганлари ҳам ўша машина ёки уйга тегишли
  if (key && album) await put(album, { k: key, at: Date.now(), cap: note }); else if (album) key = parse(await cfg(album))?.k || "";
  kind = asRcpt(kind, note);
  if (!key) { await put("gra:" + crypto.randomUUID().slice(0, 8), { t: f.t, fid: f.fid, mime: f.mime, ts: sent || Date.now(), arch: old, kind, till, cap: note }); await react(m, "🤔"); return "ask"; }
  const done = await keep(g.uid, linkOf(key), kind, b, f.mime, old ? sent : Date.now(), old, f, till, note); if (!done) { await dm("⚠️ Гуруҳга ташланган файл сақланмади, қайта ташланг."); return "bad"; }
  if (!old && key.startsWith("c:")) await permit(g.uid, key.slice(2), kind, till, t, anon(m) ? g.owner : m.from.id, anon(m) ? "гуруҳ" : [m.from?.first_name, m.from?.last_name].filter(Boolean).join(" "), b);
  if (here) await tidy(m, g); else await react(m, "👍");
  return done;
}
// Ишончнома ва жавобгарлик санаси машина карточкасига (ҳозирги ҳайдовчига) ёзилади, юборган одамга шахсий хабар: _shared/permit.js.
// Хатоси файл сақланишига таъсир қилмайди. Эски (архив) файлларда ёзилмайди
// b: файлнинг ўзи; бошқа ҳайдовчиники чиқса, сақланган ёзуви ўша машинага ўтади
async function permit(uid: string, car: string, kind: string, till: string, text: string, chat: number, by: string, b?: Uint8Array): Promise<void> {
  if (!PK[kind as keyof typeof PK]) return;
  try { const v = (await load(uid, ["vehicles"])).vehicles[car] || {}, doc = b ? (await stored(uid, b, "v:" + car))?.id || "" : ""; await applyPermit(admin, tg, { uid, vehicle: car, car: `${v.name || ""} ${v.plate || ""}`.trim(), kind, till, text, chat, by, doc }); }
  catch (e) { console.error("permit", e); }
}
async function assign(g: Doc, cq: Doc, id: string, key: string, say: (t?: string, a?: boolean) => Promise<unknown>) {
  const u = parse(await cfg("gra:" + id));
  if (!u) { await say("Аллақачон жойланган"); return; }
  const D = await load(g.uid, ["vehicles", "properties"]), t = (topicsOf(D) as Topic[]).find((t) => t.key === key), b = t && await bytesOf(u.fid);
  if (!t || !b || !(await keep(g.uid, linkOf(key), u.kind || "Ҳужжат", b, u.mime, u.ts, u.arch !== false, u, u.till || "", u.cap || ""))) { await say("Сақланмади, қайта босинг", true); return; }
  await drop("gra:" + id);
  await tidy(cq.message, g);
  await say(`${t.name}: сақланди`);
  if (u.arch === false && key.startsWith("c:")) await permit(g.uid, key.slice(2), u.kind || "", u.till || "", "", cq.from?.id, [cq.from?.first_name, cq.from?.last_name].filter(Boolean).join(" "), b || undefined);
  bg(sync(true));
}

// {resort:true, n, from, apply}: аввал сақланган PDF ва тури номаълум расмларни қайта ўқиб, ўз тугмасига қўяди. apply бўлмаса фақат рўйхат.
// Фақат номи аниқ ўқилган ҳужжатнинг тури ўзгаради, аввалгиси kindOld да қолади.
async function resort(b: Doc): Promise<Doc> {
  const g = parse(await cfg("grp")), uid = String(b.uid || g?.uid || ""), D = await load(uid, ["documents", "vehicles", "drivers"]), out: Doc[] = [];
  const L = Object.entries(D.documents as Record<string, Doc>).filter(([, x]) => !x.void && x.asset && String(x.link).startsWith("v:") && (/\.pdf$/i.test(x.name || "") || /^(Ҳужжат|Техпаспорт)$/.test(x.kind))).sort((x, y) => x[0].localeCompare(y[0]));
  for (const [id, x] of L.slice(+b.from || 0, (+b.from || 0) + (+b.n || 4))) {
    const q = await fileOf(`${uid}/${x.asset}`), t = q ? (await readDoc(new Uint8Array(await q.blob.arrayBuffer()), /\.pdf$/i.test(x.name || "") ? "application/pdf" : "image/jpeg")).text : "", by = x.kind === "Ҳужжат" ? kindFrom("", t) : "", back = x.kind === "Ҳужжат" && !docType(t) && isIdBack(t) ? idBackOf(D, t) : "", k = docType(t) || (back ? "Паспорт (орқа)" : /^(Тилхат|Сервис)/.test(by) ? by : ""), till = docType(t) ? docUntil(t) : "", car = plateNum(D.vehicles[String(x.link).slice(2)]?.plate);
    const real = keyFrom({ ...D, properties: {} }, "", t), odd = !!real && real !== "c:" + String(x.link).slice(2);
    if (b.apply && k && !odd && (k !== x.kind || (till && till !== x.until))) await rekind(uid, id, back ? { ...x, link: back, linkOld: x.link } : x, k, till);
    out.push({ id: id.slice(0, 8), car, was: x.kind, now: k, till, read: t.length, ...(back ? { back } : {}), ...(odd ? { odd: real } : {}) });
  }
  return { total: L.length, out };
}
// {dry:true, uid}: Telegram'га ҳеч нарса юбормай, ҳамма карточка матнини қайтаради (чиқаришдан олдин текшириш учун)
async function dry(uid: string): Promise<Doc> {
  const D = await load(uid || parse(await cfg("grp"))?.uid || ""), T = today(), R = await receipts(uid, true);
  return { cards: (topicsOf(D) as Topic[]).map((t) => { const V = t.kind === "car" ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => carView(D, t.id, n, T)) : t.kind === "home" ? [0, 1, 2, 3, 4, 5, 6, 7].map((n) => homeView(D, t, n, T)) : []; return { name: t.name, text: card(D, t, T, R).text, views: V.map((v: Doc) => [v.text.length, v.files.length]) }; }), receipts: R.map((r) => [r.status, rcptKey(D, r)]) };
}

let sec = "";
Deno.serve(async (req: Request) => {
  const cron = req.headers.get("x-cron-secret");
  if (cron) { if (cron !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 }); const b = await req.json().catch(() => ({})); if (b.dry) return Response.json(await dry(String(b.uid || ""))); if (b.recover) return Response.json(await recover(b.recover)); if (b.drain) { bg(drain()); return Response.json({ ok: true }); } if (b.pump) { bg(pump()); return Response.json({ ok: true }); } if (b.resort) return Response.json(await resort(b)); if (b.preload) return Response.json(await preload()); bg(sweep()); bg(drain()); const out = await sync(!!b.force); bg(preload()); return Response.json(out); }
  const got = req.headers.get("x-telegram-bot-api-secret-token"); // калит хотирада туради: ҳар босишда базадан сўралмайди
  if (!sec || got !== sec) sec = await cfg("webhook_secret");
  if (!sec || got !== sec) return new Response("forbidden", { status: 403 });
  const u = await req.json().catch(() => ({}));
  if (u.ping) { bg(sync(true)); return Response.json({ ok: true }); }
  if (u.callback_query) { await button(u.callback_query); return Response.json({ handled: true }); }
  if (u.message && u.message.chat?.type !== "private") return Response.json({ handled: await groupMessage(u.message) });
  return Response.json({ handled: false });
});
