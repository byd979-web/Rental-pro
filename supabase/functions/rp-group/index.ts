// Transport гуруҳи (эга, 24.12): ҳар машина ва ҳар уйга мавзу, қадалган расмли карточка ва олтита тугма, чеклар нусхаси, «Бугунги ҳолат».
// Бу функция ҳисобга ҲЕЧ НАРСА ёзмайди: пул, жарима ва муддатларни фақат ўқийди. Ёзадигани: rp_config даги ўз ҳолати ва архивга ташланган файл (documents).
// Кириш: 1) rp-hook2 дан гуруҳ хабари ва «gp:» тугмалари (webhook калити билан), 2) {ping:true} — янги чек тушди, 3) cron {job:"sync"}.
// Эга гуруҳга «улаш» деб ёзиб, ботдаги «Шу гуруҳга улаш»ни босмагунча функция гуруҳга ҳеч нарса ёзмайди.
// rp_config: grp (гуруҳ ва мавзулар), grc:<чек> (нусха қаерда), grv:<хабар> (очиқ бўлим), gra:<id> (аниқланмаган файл), grq:<id> (мавзуга кўчириш навбати), grt:<гуруҳ>:<мавзу> (гуруҳда олдиндан бор мавзу кимники).
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { UNK, carMain, carView, esc, expText, fineCopy, homeMain, homeView, invText, isPerson, kbMain, kbView, keyFrom, kindFrom, nowText, rcptKey, rcptText, topicKey, topicsOf } from "./view.js";

const SITE = "https://byd979-web.github.io/Rental-pro/", BOT_URL = "https://t.me/manzul_rentbot";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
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
const COLLS = ["contracts", "ops", "properties", "rentals", "drivers", "vehicles", "fines", "settings", "permits", "tasks", "documents", "investors", "payouts", "pending"];
async function load(uid: string, colls = COLLS): Promise<Doc> {
  const D: Doc = Object.fromEntries(COLLS.map((c) => [c, {}]));
  for (let from = 0; ; from += 1000) {
    const { data } = must(await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", colls).order("coll").order("id").range(from, from + 999));
    for (const r of data || []) D[r.coll][r.id] = r.data;
    if (!data || data.length < 1000) return D;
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
  const M = new Map<string, Doc>(); for (const q of [c, a, b, d]) for (const r of must(q as { data: Doc[]; error: unknown }).data || []) M.set(String(r.id), r);
  return [...M.values()];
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
async function fileOf(path: string): Promise<{ blob: Blob; name: string } | null> { const { data } = await FILES().download(path); return data ? { blob: data, name: data.type === "application/pdf" ? "hujjat.pdf" : "rasm.jpg" } : null; }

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
    for (const p of ["grc:", "grv:", "grq:", "grm:", "grt-dm", "grp:dirty"]) must(await admin.from("rp_config").delete().like("key", p + "%"));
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
async function lock(): Promise<string> {
  const v = String(Date.now()) + "-" + crypto.randomUUID().slice(0, 8);
  const ins = await admin.from("rp_config").insert({ key: "grp:lock", value: v });
  if (!ins.error) return v;
  const old = await cfg("grp:lock");
  if (old && Date.now() - parseInt(old) < 120000) return "";
  const { data } = await admin.from("rp_config").update({ value: v }).eq("key", "grp:lock").eq("value", old).select("key");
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
  const [sig, R, Q, U] = await Promise.all([signature(g.uid), receipts(g.uid, !!g.first), many("grq:"), many("gra:")]);
  const rsig = hash(JSON.stringify(R.map((r) => [r.id, r.status, r.contract_id, r.amount, r.paid_date, r.flags?.kind, r.flags?.util])));
  if (!force && !g.more && !stale.length && !Q.length && U.every((u) => u.pm) && g.sig === sig && g.rsig === rsig && g.day === T && t0 - (+g.at || 0) < 3600000) return { same: true };
  const D = await load(g.uid), W = await names(), TP = topicsOf(D) as Topic[];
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
      const c = card(D, t, T, R), open = s.card && V.find((v) => v.key === "grv:" + s.card), old = open && stale.includes(open);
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
    // 4) архив: мавзусига кўчириш навбати ва аниқланмаганлар
    for (const q of Q) { const s = g.topics[q.k]; if (!s) continue; const r = await call("copyMessage", { chat_id: g.chat, from_chat_id: g.chat, message_id: q.mid, message_thread_id: s.th, caption: q.cap, disable_notification: true, ...HTML }); if (lost(r)) { await gone(q.k); continue; } if (r.ok && q.del) await call("deleteMessage", { chat_id: g.chat, message_id: q.mid }); await drop(q.key); }
    for (const u of U.filter((u) => !u.pm)) {
      const s = g.topics.unk; if (!s) break; const id = u.key.slice(4);
      const B = TP.filter((t) => t.kind === "car" || t.kind === "home").map((t) => ({ text: t.name, callback_data: `gp:a:${id}:${t.key}` })).filter((b) => b.callback_data.length <= 64), rows = []; for (let i = 0; i < B.length; i += 2) rows.push(B.slice(i, i + 2));
      const r = await call(u.t === "photo" ? "sendPhoto" : "sendDocument", { chat_id: g.chat, message_thread_id: s.th, [u.t]: u.fid, caption: `❓ <b>Бу қайси машина ёки уйники?</b>\nЭски ҳужжат, ҳисобга ёзилмайди.${u.cap ? "\nИзоҳ: " + esc(u.cap) : ""}`, disable_notification: true, ...HTML, reply_markup: { inline_keyboard: rows } });
      if (lost(r)) { await gone("unk"); break; }
      const { key, ...rest } = u; if (r.ok) await put(key, { ...rest, pm: r.result.message_id });
    }
  } catch (e) { if (!(e instanceof Stop)) { more = true; g.more = true; await save(); throw e; } }
  for (const a of await many("grm:")) if (Date.now() - (+a.at || 0) > 864e5) await drop(a.key);
  // Ҳаммаси ёзиб бўлинди: кейинги айланиш фақат ўзгариш бўлса ишлайди
  g.more = more; if (!more) { g.first = false; delete g.err; } g.sig = sig; g.rsig = rsig; g.day = T; g.at = t0; await save();
  return { ok: true, calls: n, more };
}
type Card = { text: string; kb: Doc; h: string; pi: string; photo?: { url?: string; asset?: string } };
function card(D: Doc, t: Topic, T: string, R: Doc[]): Card {
  const text = t.kind === "car" ? carMain(D, t.id, T) : t.kind === "home" ? homeMain(D, t, T) : t.kind === "now" ? nowText(D, T, R.filter((r) => r.status === "pending").length) : t.kind === "inv" ? invText(D, T) : UNK;
  const box = t.kind === "car" || t.kind === "home", kb = box ? kbMain(t.kind) : t.kind === "now" ? kbNow : { inline_keyboard: [] };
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
// Чек, харажат ва жарима нусхалари: ҳар бирига битта хабар, ҳолати ўзгарса шу хабарнинг ўзи ўзгаради
async function copies(D: Doc, R: Doc[], W: Record<string, string>, g: Doc, call: Call, gone: (k: string) => Promise<void>, lost: (r: Doc) => boolean) {
  type C = { id: string; k: string; text: string; fid?: string; path?: string; skip?: boolean };
  const lim = Date.now() - 14 * 864e5, L: C[] = R.map((r) => ({ id: String(r.id), k: rcptKey(D, r), text: rcptText(D, r, W[String(r.chat_id)] || ""), fid: r.tg_file_id || "", path: `${g.uid}/receipts/${r.id}.${r.flags?.ext || "jpg"}`, skip: r.status === "rejected" }));
  for (const [id, x] of Object.entries(D.pending as Record<string, Doc>)) if (x.kind === "expense" && x.asset && +x.amount > 0 && D.vehicles[x.vehicle] && (g.first ? x.done !== "no" : +x.ts > lim)) L.push({ id, k: "c:" + x.vehicle, text: x.done === "no" ? "🔴 <b>Рад этилди</b>\nҲисобга ёзилмади" : expText(D, { ...x, id }, W[String(x.by)] || ""), path: `${g.uid}/${x.asset}`, skip: x.done === "no" });
  for (const [id, f] of Object.entries(D.fines as Record<string, Doc>)) if (D.vehicles[f.vehicle]) L.push({ id: "f_" + id, k: "c:" + f.vehicle, text: f.void ? "⚪ <b>Жарима бекор қилинган</b>" : fineCopy(D, f), skip: !!(f.paid || f.void) });
  const S = new Map<string, Doc>(), keys = L.map((x) => "grc:" + x.id);
  for (let i = 0; i < keys.length; i += 80) for (const r of must(await admin.from("rp_config").select("key,value").in("key", keys.slice(i, i + 80))).data || []) S.set(r.key.slice(4), parse(r.value) || {});
  for (const x of L) {
    const t = g.topics[x.k], h = hash(x.text), s = S.get(x.id), was = s && g.topics[s.k]?.th === s.th ? s : null;
    if (!t || t.closed || (!was && x.skip) || (was && was.k === x.k && was.h === h)) continue;
    if (was && was.k === x.k) {
      const r = await call(was.t ? "editMessageText" : "editMessageCaption", { chat_id: g.chat, message_id: was.mid, ...HTML, [was.t ? "text" : "caption"]: x.text });
      if (r.ok || SAME.test(String(r.description)) || NO_MSG.test(String(r.description))) await put("grc:" + x.id, { ...was, h }); // одам ўчирган нусха қайта ёзилмайди
      continue;
    }
    const base = { chat_id: g.chat, message_thread_id: t.th, disable_notification: true, ...HTML };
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
    if (was) { const d = await call("deleteMessage", { chat_id: g.chat, message_id: was.mid }); if (!d.ok) await call(was.t ? "editMessageText" : "editMessageCaption", { chat_id: g.chat, message_id: was.mid, [was.t ? "text" : "caption"]: "↪️ Ўз мавзусига ўтди" }); }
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
  const g = parse(await cfg("grp")), mid = cq.message?.message_id;
  if (!g || String(cq.message?.chat?.id) !== String(g.chat)) { await say("Эскирган тугма"); return; }
  if (!(await staff(cq.from?.id))) { await say("Рухсат йўқ", true); return; }
  if (d.startsWith("gp:a:")) { await assign(g, cq, d.slice(5, 13), d.slice(14), say); return; }
  const [, , n, i] = d.split(":"), key = Object.keys(g.topics).find((k) => g.topics[k].card === mid);
  if (d === "gp:no" || !key) { await say(key ? "" : "Эскирган карточка"); return; }
  const D = await load(g.uid), t = (topicsOf(D) as Topic[]).find((t) => t.key === key), T = today(), s = g.topics[key];
  if (!t) { await say("Топилмади"); return; }
  const was = parse(await cfg("grv:" + mid)), plain: Call = (m, b) => tg(m, b);
  if (n === "m") { const r = await editCard(g, s, card(D, t, T, []), plain, !!was?.m); if (r.ok || SAME.test(String(r.description))) await drop("grv:" + mid); await say(); return; }
  const v: Doc = t.kind === "car" ? carView(D, t.id, +n, T) : homeView(D, t, +n, T), idx = Math.min(+i || 0, Math.max(0, v.files.length - 1)), f = v.files[idx], kb = kbView(+n, idx, v.files.length);
  // Аввал белгилаб қўйилади: шу пайтда синхронлаш карточкани бошига қайтариб юбормайди
  await put("grv:" + mid, { at: Date.now(), m: !!(f || was?.m) });
  let r: Doc = { ok: false };
  if (f) {
    const text = v.text + (f.date ? `\n\n📎 ${esc(f.kind)}, ${String(f.date).split("-").reverse().join(".")}` : ""), pdf = /\.pdf$/i.test(f.name || ""), path = `${g.uid}/${f.asset}`, url = (await FILES().createSignedUrl(path, 600)).data?.signedUrl;
    const media = (m: string, type: string) => ({ type, media: m, caption: text, ...HTML });
    if (url) r = await tg("editMessageMedia", { chat_id: g.chat, message_id: mid, media: media(url, pdf ? "document" : "photo"), reply_markup: kb });
    if (!r.ok && !SAME.test(String(r.description))) { const b = await fileOf(path); if (b) for (const type of pdf || b.name.endsWith("pdf") ? ["document"] : ["photo", "document"]) { r = await upload("editMessageMedia", { chat_id: g.chat, message_id: mid, media: media("attach://f", type), reply_markup: kb }, "f", b, plain); if (r.ok) break; } }
  }
  if (!f || (!r.ok && !SAME.test(String(r.description)))) {
    const text = v.text + (f ? "\n\n📎 Файлни очиб бўлмади, иловада кўринг." : "");
    r = was?.m && s.ph ? await tg("editMessageMedia", { chat_id: g.chat, message_id: mid, media: { type: "photo", media: s.ph, caption: text, ...HTML }, reply_markup: kb }) : await tg("editMessageCaption", { chat_id: g.chat, message_id: mid, caption: text, ...HTML, reply_markup: kb });
    if (r.ok) await put("grv:" + mid, { at: Date.now(), m: false });
  }
  await say(r.ok || SAME.test(String(r.description)) ? "" : "Очилмади, бироздан кейин қайта босинг");
}

// ---- архив: эски файллар. Тўлов, харажат, жарима ёки муддат ҲЕЧ ҚАЧОН ёзилмайди, фақат расм сақланади ----
const FILE = (m: Doc): Doc | null => m.photo ? { t: "photo", fid: [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id, mime: "image/jpeg" } : m.document ? { t: "document", fid: m.document.file_id, mime: m.document.mime_type || "application/octet-stream" } : null;
async function bytesOf(fid: string): Promise<Uint8Array | null> {
  const q = await tg("getFile", { file_id: fid }); if (!q.result?.file_path) return null;
  const r = await fetch(`https://api.telegram.org/file/bot${await token()}/${q.result.file_path}`); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
}
async function keep(uid: string, link: string, kind: string, b: Uint8Array, mime: string, ts: number, arch: boolean): Promise<"new" | "dup" | ""> {
  const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : /^image/.test(mime) ? "jpg" : "bin", name = `${kind}_${b.length}.${ext}`;
  const { data } = must(await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "documents").eq("data->>link", link));
  if ((data || []).some((r: Doc) => !r.data?.void && String(r.data?.name || "").endsWith(`_${b.length}.${ext}`))) return "dup";
  const id = crypto.randomUUID();
  if ((await FILES().upload(`${uid}/${id}`, b, { contentType: mime, upsert: false })).error) return "";
  must(await admin.from("rp_docs").insert({ user_id: uid, coll: "documents", id, data: { link, kind, name, asset: id, date: new Date(ts + 5 * 3600e3).toISOString().slice(0, 10), ts, src: "bot", ...(arch ? { arch: true } : {}) } }));
  return "new";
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
  const f = FILE(m);
  if (!f) return true;
  if (!(await mine(m))) return true;
  const cap = String(m.caption || ""), sent = +(m.forward_origin?.date || m.forward_date || 0) * 1000, old = sent > 0 && Date.now() - sent > 3 * 864e5;
  const th = m.is_topic_message ? m.message_thread_id : 0, here = Object.keys(g.topics).find((k) => th && g.topics[k].th === th && /^[ch]:/.test(k)) || (g.hold && th ? (await known(g)).L.find((x) => x.th === th && /^[ch]:/.test(x.k))?.k : "") || "";
  const dm = (text: string) => tg("sendMessage", { chat_id: anon(m) ? g.owner : m.from.id, ...HTML, text });
  if (!old && (MONEY.test(cap) || SUM.test(cap) && kindFrom(cap) === "Ҳужжат")) { await dm("🧾 Гуруҳга ташланган чек ҳисобга ёзилмади.\nЧекни шу ерга, ботнинг ўзига ташланг: ўқиб ҳисобга ёзаман, нусхасини гуруҳда ўз мавзусига қўяман."); return true; }
  if (!old && !here.startsWith("h:") && !anon(m)) return false; // гуруҳ номидан ташланган файлни аввалги йўл ўқимайди, у шу ерда сақланади
  const b = await bytesOf(f.fid);
  if (!b) { await dm("⚠️ Гуруҳга ташланган файлни ололмадим, сақланмади. 20 МБ дан кичик қилиб қайта ташланг."); return true; }
  const D = await load(g.uid, ["vehicles", "properties"]), album = m.media_group_id ? "grm:" + m.media_group_id : "";
  let key = here || keyFrom(D, cap), kind = kindFrom(cap, "", key.startsWith("h:"));
  if (old && (!key || kind === "Ҳужжат") && /^image|pdf/.test(f.mime)) {
    const t = await ocr(b, f.mime);
    if (isPerson(t, cap)) return false; // паспорт ва гувоҳнома ҳайдовчи карточкасига тегишли
    key ||= keyFrom(D, cap, t); kind = kindFrom(cap, t, key.startsWith("h:"));
  }
  // Бирга юборилган расмларда изоҳ фақат биттасида бўлади: қолганлари ҳам ўша машина ёки уйга тегишли
  if (key && album) await put(album, { k: key, at: Date.now() }); else if (album) key = parse(await cfg(album))?.k || "";
  if (!key) { await put("gra:" + crypto.randomUUID().slice(0, 8), { t: f.t, fid: f.fid, mime: f.mime, ts: sent, kind, cap: cap.slice(0, 200) }); await react(m, "🤔"); return true; }
  const r = await keep(g.uid, linkOf(key), kind, b, f.mime, old ? sent : Date.now(), old);
  if (!r) { await dm("⚠️ Гуруҳга ташланган файл сақланмади, қайта ташланг."); return true; }
  if (r === "new" && key !== here) await put(`grq:${m.message_id}`, { k: key, mid: m.message_id, cap: `📎 <b>${esc(kind)}</b>\nЭски ҳужжат, ҳисобга ёзилмаган` });
  await react(m, "👍"); // карточка ва мавзуга кўчириш cron билан, 2 дақиқагача
  return true;
}
async function assign(g: Doc, cq: Doc, id: string, key: string, say: (t?: string, a?: boolean) => Promise<unknown>) {
  const u = parse(await cfg("gra:" + id));
  if (!u) { await say("Аллақачон жойланган"); return; }
  const D = await load(g.uid, ["vehicles", "properties"]), t = (topicsOf(D) as Topic[]).find((t) => t.key === key), b = t && await bytesOf(u.fid);
  if (!t || !b || !(await keep(g.uid, linkOf(key), u.kind || "Ҳужжат", b, u.mime, u.ts, true))) { await say("Сақланмади, қайта босинг", true); return; }
  await drop("gra:" + id);
  await put(`grq:${cq.message.message_id}`, { k: key, mid: cq.message.message_id, del: true, cap: `📎 <b>${esc(u.kind)}</b>\nЭски ҳужжат, ҳисобга ёзилмаган` });
  await say(`${t.name}: сақланди`);
  bg(sync(true));
}

// {dry:true, uid}: Telegram'га ҳеч нарса юбормай, ҳамма карточка матнини қайтаради (чиқаришдан олдин текшириш учун)
async function dry(uid: string): Promise<Doc> {
  const D = await load(uid || parse(await cfg("grp"))?.uid || ""), T = today(), R = await receipts(uid, true);
  return { cards: (topicsOf(D) as Topic[]).map((t) => { const V = t.kind === "car" ? [0, 1, 2, 3, 4, 5].map((n) => carView(D, t.id, n, T)) : t.kind === "home" ? [0, 1, 2, 3, 4, 5].map((n) => homeView(D, t, n, T)) : []; return { name: t.name, text: card(D, t, T, R).text, views: V.map((v: Doc) => [v.text.length, v.files.length]) }; }), receipts: R.map((r) => [r.status, rcptKey(D, r)]) };
}

Deno.serve(async (req: Request) => {
  const cron = req.headers.get("x-cron-secret");
  if (cron) { if (cron !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 }); const b = await req.json().catch(() => ({})); return Response.json(b.dry ? await dry(String(b.uid || "")) : await sync(!!b.force)); }
  const sec = await cfg("webhook_secret");
  if (!sec || req.headers.get("x-telegram-bot-api-secret-token") !== sec) return new Response("forbidden", { status: 403 });
  const u = await req.json().catch(() => ({}));
  if (u.ping) { bg(sync(true)); return Response.json({ ok: true }); }
  if (u.callback_query) { await button(u.callback_query); return Response.json({ handled: true }); }
  if (u.message && u.message.chat?.type !== "private") return Response.json({ handled: await groupMessage(u.message) });
  return Response.json({ handled: false });
});
