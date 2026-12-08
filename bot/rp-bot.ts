// Rental Pro: Telegram бот (webhook) + кундалик хабар, қарздорга эслатма ва ҳар кунги захира.
// Чақирувлар: Telegram webhook (X-Telegram-Bot-Api-Secret-Token) ёки pg_cron (x-cron-secret).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const APP_URL = "https://byd979-web.github.io/Rental-pro/";
const BOT_USERNAME = "manzul_rentbot";
const FN_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/rp-bot`;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ---------- ёрдамчилар ----------
let botToken = "";
async function bot(): Promise<string> {
  const env = Deno.env.get("RP_BOT_TOKEN");
  if (env) return env;
  if (botToken) return botToken;
  const { data } = await admin.rpc("rp_get_bot_token");
  botToken = data || "";
  return botToken;
}
// deno-lint-ignore no-explicit-any
async function tg(method: string, body: Record<string, any>) {
  const r = await fetch(`https://api.telegram.org/bot${await bot()}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) console.error("tg", method, JSON.stringify(j).slice(0, 300));
  return j;
}
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const money = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const pad = (n: number) => String(n).padStart(2, "0");
const tashkentToday = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(new Date(d + "T00:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const niceDate = (d: string) => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]}`;
const last9 = (p: unknown) => String(p ?? "").replace(/\D/g, "").slice(-9);
const phoneLink = (p: string) => { const d = String(p).replace(/\D/g, ""); return d.length >= 9 ? "https://t.me/+" + (d.length === 9 ? "998" + d : d) : ""; };
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;

// Иловадаги state() билан бир хил ҳисоб
function contractState(c: Doc, paid: number, today: string) {
  // deno-lint-ignore prefer-const
  let [y, m] = String(c.start).split("-").map(Number);
  const due: string[] = [];
  let next: string | undefined;
  for (let i = 0; i < 600; i++, m++) {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = new Date(Date.UTC(y, m - 1, Math.min(+c.day || 1, last))).toISOString().slice(0, 10);
    if (d < c.start) continue;
    if (c.end && d > c.end) break;
    if (d < today) due.push(d);
    const covered = paid >= c.rent * (due.length + (d >= today ? 1 : 0));
    if (d >= today) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < today);
  const debt = Math.max(0, past.length * c.rent - paid);
  const since = debt ? past[Math.floor(paid / c.rent)] : null;
  const days = since ? Math.round((Date.parse(today) - Date.parse(since)) / 864e5) : 0;
  const left = next ? Math.min(c.rent, c.rent * (due.length + 1) - paid) : 0;
  return { paid, debt, since, next, left, days };
}

async function loadUser(uid: string) {
  const all: { coll: string; id: string; data: Doc }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).range(from, from + 999);
    if (error) throw error;
    all.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  const by = (c: string) => all.filter((r) => r.coll === c && !r.data?.void).map((r) => ({ ...r.data, id: r.id }));
  return { all, contracts: by("contracts"), ops: by("ops"), properties: by("properties"), vehicles: by("vehicles"), tasks: by("tasks"), drivers: by("drivers"), rentals: by("rentals"),
    settings: Object.fromEntries(all.filter((r) => r.coll === "settings").map((r) => [r.id, r.data])) };
}

type Brief = ReturnType<typeof brief>;
function brief(u: Awaited<ReturnType<typeof loadUser>>, today: string) {
  const pname = (id: string) => u.properties.find((p) => p.id === id)?.name || "—";
  const rows = u.contracts.map((c) => {
    const paid = u.ops.filter((o) => o.contract === c.id && o.type === "Ижара").reduce((s, o) => s + (+o.amount || 0), 0);
    return { c, s: contractState(c, paid, today), place: pname(c.property) };
  });
  const dueToday = rows.filter((r) => r.s.next === today && r.s.left > 0);
  const dueTomorrow = rows.filter((r) => r.s.next === addDays(today, 1) && r.s.left > 0);
  const debtors = rows.filter((r) => r.s.debt > 0).sort((a, b) => b.s.debt - a.s.debt);
  const VD: [string, string][] = [["insuranceUntil", "Суғурта"], ["liabilityUntil", "ОСАГО"], ["proxyUntil", "Ишончнома"], ["oilDate", "Мой алмаштириш"]];
  const horizon = addDays(today, 7);
  const expiries: { name: string; what: string; date: string }[] = [];
  for (const v of u.vehicles) for (const [k, l] of VD) if (v[k] && v[k] <= horizon) expiries.push({ name: `${v.name} ${v.plate || ""}`.trim(), what: l, date: v[k] });
  for (const d of u.drivers) if (d.licenseUntil && d.licenseUntil <= horizon) expiries.push({ name: d.name, what: "Ҳайдовчилик гувоҳномаси", date: d.licenseUntil });
  const endings = u.contracts.filter((c) => c.end && c.end >= today && c.end <= horizon).map((c) => ({ name: c.tenant, what: "Шартнома тугайди", date: c.end }));
  const tasks = u.tasks.filter((t) => t.date && t.date <= addDays(today, 2)).map((t) => ({ name: t.title, what: t.type || "Эслатма", date: t.date }));
  return { rows, dueToday, dueTomorrow, debtors, expiries: [...expiries, ...endings, ...tasks].sort((a, b) => a.date.localeCompare(b.date)) };
}

function briefText(b: Brief, today: string, extra: string[] = []) {
  const L: string[] = [`📋 <b>Бугунги ҳисобот · ${niceDate(today)}</b>`];
  if (b.dueToday.length) {
    L.push("", `💰 <b>Бугун тўлов куни (${b.dueToday.length}):</b>`);
    for (const r of b.dueToday.slice(0, 15)) L.push(`• ${esc(r.c.tenant)} · ${esc(r.place)} · ${money(r.s.left)} сўм`);
  }
  if (b.dueTomorrow.length) {
    L.push("", `🗓 <b>Эртага тўлов куни (${b.dueTomorrow.length}):</b>`);
    for (const r of b.dueTomorrow.slice(0, 10)) L.push(`• ${esc(r.c.tenant)} · ${money(r.s.left)} сўм`);
  }
  if (b.debtors.length) {
    const total = b.debtors.reduce((s, r) => s + r.s.debt, 0);
    L.push("", `⚠️ <b>Қарздорлар (${b.debtors.length}), жами ${money(total)} сўм:</b>`);
    for (const r of b.debtors.slice(0, 15)) L.push(`• ${esc(r.c.tenant)} · ${esc(r.place)} · <b>${money(r.s.debt)}</b> сўм · ${r.s.days} кун`);
  }
  if (b.expiries.length) {
    L.push("", `⏰ <b>Яқин муддатлар (7 кун):</b>`);
    for (const e of b.expiries.slice(0, 15)) L.push(`• ${esc(e.name)} · ${esc(e.what)} · ${e.date < today ? "❗" : ""}${niceDate(e.date)}`);
  }
  if (extra.length) L.push("", ...extra);
  if (L.length === 1) L.push("", "✅ Бугун тўлов куни ва қарздор йўқ. Ҳамма тинч.");
  return L.join("\n").slice(0, 3900);
}
function briefKeyboard(b: Brief) {
  const kb: unknown[][] = [];
  for (const r of b.debtors.slice(0, 6)) {
    const row: unknown[] = [];
    const url = phoneLink(r.c.phone);
    if (url) row.push({ text: `✉ ${String(r.c.tenant).slice(0, 18)}`, url });
    row.push({ text: `🔔 Эслатма`, callback_data: "remind:" + String(r.c.id).slice(0, 50) });
    kb.push(row);
  }
  kb.push([{ text: "📱 Иловани очиш", web_app: { url: APP_URL } }]);
  return { inline_keyboard: kb };
}

// ---------- қарздорга эслатма ----------
async function tenantChats(uid: string, phone: string) {
  const p9 = last9(phone);
  if (p9.length < 9) return [];
  const { data } = await admin.from("rp_tenant_chats").select("chat_id").eq("user_id", uid).eq("phone9", p9);
  return (data || []).map((r) => r.chat_id as number);
}
async function remindTenant(uid: string, r: Brief["rows"][number], kind: "debt" | "due", force = false) {
  const chats = await tenantChats(uid, r.c.phone);
  if (!chats.length) return "no_chat";
  if (!force) {
    const since = new Date(Date.now() - 3 * 864e5).toISOString();
    const { data } = await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("contract_id", r.c.id).gte("sent_at", since).limit(1);
    if (data && data.length) return "recent";
  }
  const text = kind === "debt"
    ? `Ассалому алайкум, <b>${esc(r.c.tenant)}</b>!\n${esc(r.place)} бўйича ижара қарзингиз: <b>${money(r.s.debt)} сўм</b> (${r.s.days} кун).\nИлтимос, тўловни амалга оширинг. Раҳмат!`
    : `Ассалому алайкум, <b>${esc(r.c.tenant)}</b>!\nЭртага ${esc(r.place)} бўйича ижара тўлови куни: <b>${money(r.s.left)} сўм</b>.\nИлтимос, ўз вақтида тўланг. Раҳмат!`;
  let ok = false;
  for (const ch of chats) { const j = await tg("sendMessage", { chat_id: ch, text, parse_mode: "HTML" }); ok = ok || !!j.ok; }
  if (ok) await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: r.c.id, kind });
  return ok ? "sent" : "failed";
}

// ---------- кундалик иш ----------
async function ownerChat(uid: string): Promise<string | null> {
  const { data } = await admin.auth.admin.getUserById(uid);
  const id = data?.user?.user_metadata?.tg_id;
  return id ? String(id) : null;
}
async function activeUserIds(): Promise<string[]> {
  const { data } = await admin.rpc("rp_user_ids");
  return (data || []) as string[];
}
async function runDigest() {
  const today = tashkentToday();
  let sent = 0;
  for (const uid of await activeUserIds()) {
    const chat = await ownerChat(uid);
    if (!chat) continue;
    const { data: ok } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", chat).maybeSingle();
    if (!ok) continue;
    const u = await loadUser(uid);
    if (u.settings.bot?.digest === false) continue;
    const b = brief(u, today);
    const extra: string[] = [];
    if (u.settings.bot?.autoRemind !== false) {
      const done: string[] = [];
      for (const r of b.debtors) if ((await remindTenant(uid, r, "debt")) === "sent") done.push(`• ${esc(r.c.tenant)}`);
      for (const r of b.dueTomorrow) if ((await remindTenant(uid, r, "due")) === "sent") done.push(`• ${esc(r.c.tenant)} (эртага тўлов)`);
      if (done.length) extra.push(`🔔 <b>Ижарачиларга Telegram орқали эслатма юборилди:</b>`, ...done);
    }
    const hasNews = b.dueToday.length || b.dueTomorrow.length || b.debtors.length || b.expiries.length || extra.length;
    if (!hasNews) continue;
    await tg("sendMessage", { chat_id: chat, text: briefText(b, today, extra), parse_mode: "HTML", reply_markup: briefKeyboard(b) });
    sent++;
  }
  return { sent };
}

async function runBackup() {
  const today = tashkentToday();
  let n = 0;
  for (const uid of await activeUserIds()) {
    const u = await loadUser(uid);
    const body = JSON.stringify({ app: "rental-pro", version: 1, exported: new Date().toISOString(), docs: u.all });
    const { error } = await admin.storage.from("rp-backups").upload(`${uid}/${today}.json`, new Blob([body], { type: "application/json" }), { upsert: true, contentType: "application/json" });
    if (error) { console.error("backup", error); continue; }
    n++;
    const { data: files } = await admin.storage.from("rp-backups").list(uid, { limit: 200 });
    const old = (files || []).map((f) => f.name).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().slice(0, -30);
    if (old.length) await admin.storage.from("rp-backups").remove(old.map((f) => `${uid}/${f}`));
  }
  return { backed_up: n };
}


// ---------- чек расмини ўқиш ва таҳлил ----------
//PARSE_START
const MON: Record<string, number> = { "янв": 1, "фев": 2, "мар": 3, "апр": 4, "май": 5, "мая": 5, "июн": 6, "июл": 7, "авг": 8, "сен": 9, "окт": 10, "ноя": 11, "дек": 12, "yan": 1, "fev": 2, "mar": 3, "apr": 4, "may": 5, "avg": 8, "sen": 9, "okt": 10, "noy": 11, "dek": 12 };
function monthNo(w: string): number {
  const x = w.toLowerCase();
  if (x.startsWith("iyun")) return 6;
  if (x.startsWith("iyul")) return 7;
  return MON[x.slice(0, 3)] || 0;
}
type Parsed = { amount: number | null; conf: "high" | "low" | "none"; date: string | null; time: string | null; txn: string | null; card: string | null; provider: string; ok: boolean; bad: boolean; foreign: boolean };
function parseReceipt(raw: string): Parsed {
  const text = String(raw || "").replace(/ /g, " ").replace(/[ \t]+/g, " ");
  const low = text.toLowerCase();
  const provider = /payme|пейме|пэйми/.test(low) ? "Payme" : /click|клик/.test(low) ? "Click" : /uzum|узум/.test(low) ? "Uzum" : /paynet|пайнет/.test(low) ? "Paynet" : /apelsin|апельсин/.test(low) ? "Apelsin" : "";
  // сана
  let date: string | null = null;
  let m = text.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (m) date = `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  if (!date) { m = text.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) date = `${m[1]}-${m[2]}-${m[3]}`; }
  if (!date) {
    m = text.match(/(\d{1,2})\s+([A-Za-zА-Яа-яЎўҚқҒғҲҳ']{3,12})\.?,?\s+(\d{4})/);
    if (m && monthNo(m[2])) date = `${m[3]}-${pad(monthNo(m[2]))}-${pad(+m[1])}`;
  }
  if (date && (+date.slice(5, 7) < 1 || +date.slice(5, 7) > 12 || +date.slice(8, 10) < 1 || +date.slice(8, 10) > 31)) date = null;
  const tm = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?\b/);
  const time = tm ? `${pad(+tm[1])}:${tm[2]}` : null;
  // бегона валюта
  const foreign = /\b(usd|eur|rub)\b|\$|€|₽/.test(low) && !/(сум|сўм|so'm|so‘m|som|uzs)/.test(low);
  // сумма номзодлари
  const masked = text
    .replace(/\+?998[\d \-()]{9,14}/g, " ")
    .replace(/\d{1,2}[./-]\d{1,2}[./-]\d{4}/g, " ").replace(/\d{4}-\d{2}-\d{2}/g, " ")
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, " ")
    .replace(/[*•·xX×]{2,}\s?\d{4}/g, " ");
  type Cand = { v: number; score: number };
  const cands: Cand[] = [];
  for (const mm of masked.matchAll(/\d[\d  .,]*\d|\d/g)) {
    let tok = mm[0].trim();
    const idx = mm.index || 0;
    let dec = "";
    const dm = tok.match(/^(.*\d)[.,](\d{1,2})$/);
    if (dm && /\d/.test(dm[1]) && (dm[1].match(/[.,]/g) || []).length >= 0) { tok = dm[1]; dec = dm[2]; }
    const digits = tok.replace(/\D/g, "");
    if (!digits || digits.length > 12) continue;
    const v = +digits;
    if (v < 1000) continue;
    const before = masked.slice(Math.max(0, idx - 36), idx).toLowerCase();
    const after = masked.slice(idx + mm[0].length, idx + mm[0].length + 10).toLowerCase();
    let score = 0;
    if (/(сумм|summa|итого|jami|всего|amount|перевод|o'tkazma|оплат|списан|тўлов|to'lov|tolov|платеж|платёж|к оплате)/.test(before)) score += 5;
    if (/(сум|сўм|so'm|so‘m|som|uzs)/.test(after)) score += 4;
    if (/(комисси|komissiya|fee|баланс|balans|остаток|qoldiq|кэшбэк|кешбэк|cashback|№|id\b|номер|чек|карт[аы]?\b)/.test(before)) score -= 6;
    if (dec && !/^0+$/.test(dec) && dec.length === 2 && v < 100000 && score < 5) score -= 1;
    cands.push({ v, score });
  }
  cands.sort((a, b) => b.score - a.score || b.v - a.v);
  const top = cands[0];
  const amount = top && !foreign ? top.v : null;
  const conf: Parsed["conf"] = !top || foreign ? "none" : top.score >= 4 ? "high" : "low";
  // тўлов рақами
  let txn: string | null = null;
  for (const mm of text.matchAll(/(?:\bid\b|№|\bno\b|номер|raqam|транзакци\w*|tranzaksiya\w*|чек|chek|check|квитанци\w*)\D{0,12}([A-Za-z0-9-]{6,})/gi)) {
    if (/\d/.test(mm[1])) { txn = mm[1].toUpperCase(); break; }
  }
  const cm = text.match(/(?:[*•·xX×]{2,}|карт\w*|karta\w*)\s*[:\-]?\s*(\d{4})\b/i) || text.match(/\*+\s?(\d{4})\b/);
  const card = cm ? cm[1] : null;
  const ok = /успешн|muvaffaqiyat|выполнен|оплачен|тўланган|to'langan|tolangan|success|completed|исполнен|принят|проведен/.test(low);
  const bad = /ошибк|отклон|отмен|xato|bekor|fail|declin|cancel|в обработке|ожида|kutil|pending/.test(low);
  return { amount, conf, date, time, txn, card, provider, ok, bad, foreign };
}
//PARSE_END

async function ocrText(bytes: Uint8Array, name: string, type: string): Promise<{ text: string; err: string }> {
  const key = Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld";
  const ext = /pdf/.test(type) ? "pdf" : /png/.test(type) ? "png" : "jpg";
  const fd = new FormData();
  fd.append("apikey", key); fd.append("OCREngine", "2"); fd.append("scale", "true"); fd.append("isOverlayRequired", "false"); fd.append("filetype", ext);
  fd.append("file", new Blob([bytes], { type: type || "image/jpeg" }), name || `check.${ext}`);
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 40000);
  try {
    const r = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (j.IsErroredOnProcessing || !j.ParsedResults) return { text: "", err: String(Array.isArray(j.ErrorMessage) ? j.ErrorMessage.join("; ") : j.ErrorMessage || j.error || `OCR хатоси (${r.status})`) };
    return { text: (j.ParsedResults as { ParsedText: string }[]).map((x) => x.ParsedText).join("\n"), err: "" };
  } catch (e) { return { text: "", err: String(e) }; } finally { clearTimeout(to); }
}


async function notifyOwners(text: string) {
  const { data } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner");
  for (const o of data || []) await tg("sendMessage", { chat_id: o.tg_id, text, parse_mode: "HTML" });
}
async function sha256(b: Uint8Array) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  return [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const STATUS_UZ: Record<string, string> = { pending: "ҳали кўрилмаган (кутилмоқда)", approved: "ТАСДИҚЛАНГАН", rejected: "РАД ЭТИЛГАН" };
const RESEND = "🔴🔴🔴 <b>ҚАЙТА ЮБОРИЛГАН ЧЕК!</b> 🔴🔴🔴";
// ижарачи шу чекни яна юборди: эгага катта қизил огоҳлантириш
// deno-lint-ignore no-explicit-any
async function resendAlert(orig: Record<string, any>, fid: string, mime: string) {
  const owner = await ownerChat(orig.user_id);
  if (!owner) return;
  const u = await loadUser(orig.user_id);
  const t = targetsFor(u, tashkentToday(), null).find((x) => x.key === orig.contract_id);
  const cap = `${RESEND}\n<b>ИЖАРАЧИ ШУ ЧЕКНИ ЯНА ЮБОРДИ!</b>\n👤 ${esc(t?.tenant || "Ижарачи")} · ${esc(t?.place || "")}\nСумма: <b>${orig.amount != null ? money(Number(orig.amount)) + " сўм" : "ўқилмаган"}</b>${orig.paid_date ? "\nСана: " + dmy(orig.paid_date) + (orig.paid_time ? " " + orig.paid_time : "") : ""}\nАввалги ҳолати: <b>${STATUS_UZ[orig.status] || orig.status}</b>\n\nЯнги тўлов ёзилмади.`.slice(0, 1020);
  if (/pdf/.test(mime)) await tg("sendDocument", { chat_id: owner, document: fid, caption: cap, parse_mode: "HTML" });
  else await tg("sendPhoto", { chat_id: owner, photo: fid, caption: cap, parse_mode: "HTML" });
}

// ---------- ижарачи чеки: қабул қилиш, эгага текширувга юбориш ----------
type Tgt = { key: string; kind: "c" | "r"; id: string; tenant: string; place: string; debt: number; days: number; next?: string; left: number; doc: Doc };
const rtotal = (r: Doc, today: string) => { if (!r.daily) return +r.total || 0; if (r.from > today) return 0; const n = Math.round((Date.parse(r.end || today) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1); return Math.max(1, n) * r.daily; };
function targetsFor(u: Awaited<ReturnType<typeof loadUser>>, today: string, phones: string[] | null): Tgt[] {
  const out: Tgt[] = [];
  for (const r of brief(u, today).rows) if (!phones || phones.includes(last9(r.c.phone))) out.push({ key: String(r.c.id), kind: "c", id: String(r.c.id), tenant: r.c.tenant, place: r.place, debt: r.s.debt, days: r.s.days, next: r.s.next, left: r.s.left, doc: r.c });
  for (const r of u.rentals) {
    const dr = u.drivers.find((d) => d.id === r.driver);
    if (phones && ![last9(r.phone), last9(dr?.phone)].some((x) => x.length === 9 && phones.includes(x))) continue;
    const paid = u.ops.filter((o) => o.rental === r.id).reduce((a, o) => a + (+o.amount || 0), 0);
    const v = u.vehicles.find((x) => x.id === r.vehicle);
    const debt = Math.max(0, rtotal(r, today) - paid);
    out.push({ key: "r:" + r.id, kind: "r", id: String(r.id), tenant: r.tenant, place: v ? `${v.name} ${v.plate || ""}`.trim() : "Авто", debt, days: 0, left: debt > 0 ? 0 : +r.daily || 0, doc: r });
  }
  return out;
}
const brandOf = (u: Awaited<ReturnType<typeof loadUser>>) => { const n = u.settings?.brand?.name; return n && n !== "Rental Pro" ? String(n) : "Манзил Рент"; };
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
// deno-lint-ignore no-explicit-any
async function handleReceipt(m: any) {
  const chat = m.chat.id;
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const { data: links } = await admin.from("rp_tenant_chats").select("user_id,phone9").eq("chat_id", chat);
  if (!links?.length) return tg("sendMessage", { chat_id: chat, text: "Аввал телефон рақамингизни улашинг: /start босинг.", reply_markup: { keyboard: [[{ text: "📞 Рақамимни улашиш", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
  // файл
  let fid = "", uniq = "", mime = "image/jpeg", fname = "check.jpg", size = 0;
  if (m.photo) {
    const ps = [...m.photo].sort((a: { file_size?: number }, b: { file_size?: number }) => (a.file_size || 0) - (b.file_size || 0));
    const pick = [...ps].reverse().find((x) => (x.file_size || 0) <= 950000) || ps[0];
    fid = pick.file_id; uniq = pick.file_unique_id; size = pick.file_size || 0;
  } else if (m.document) {
    fid = m.document.file_id; uniq = m.document.file_unique_id; size = m.document.file_size || 0; mime = m.document.mime_type || "image/jpeg"; fname = m.document.file_name || fname;
  }
  if (!fid) return;
  if (size > 1000000) return say("Файл катта. Илтимос, чекнинг скриншотини расм қилиб юборинг.");
  const { data: dup } = await admin.from("rp_receipts").select("*").eq("tg_unique", uniq).maybeSingle();
  if (dup) {
    await resendAlert(dup, fid, mime);
    return say("⚠️ Бу чек аввал юборилган. Эгага қайта юборилгани ҳақида хабар берилди.");
  }
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await admin.from("rp_receipts").select("id", { count: "exact", head: true }).eq("chat_id", chat).gte("created_at", since);
  if ((count || 0) >= 10) return say("Бир кунда 10 тадан кўп чек юбориб бўлмайди. Эртага қайта уриниб кўринг ёки эга билан боғланинг.");
  await say("⏳ Чек қабул қилинди, текширилмоқда…");
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!path) return say("Файлни юклаб бўлмади. Қайта юборинг.");
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await bot()}/${path}`)).arrayBuffer());
  const hash = await sha256(bytes);
  {
    const { data: hd } = await admin.from("rp_receipts").select("*").contains("flags", { hash }).order("created_at", { ascending: true }).limit(1);
    if (hd && hd.length) {
      await resendAlert(hd[0], fid, mime);
      return say("⚠️ Бу чек аввал юборилган. Эгага қайта юборилгани ҳақида хабар берилди.");
    }
  }
  const ocr = await ocrText(bytes, fname, mime);
  const P = parseReceipt(ocr.text);
  // шартномани танлаш
  const today = tashkentToday();
  const phones = [...new Set(links.map((l) => l.phone9))];
  let best: { uid: string; row: Tgt } | null = null;
  let nTargets = 0;
  for (const l of links) {
    const u = await loadUser(l.user_id);
    for (const t of targetsFor(u, today, phones)) {
      nTargets++;
      const need = t.debt > 0 ? 2 : t.left > 0 ? 1 : 0;
      const cur = best ? (best.row.debt > 0 ? 2 : best.row.left > 0 ? 1 : 0) : -1;
      if (!best || need > cur || (need === cur && t.debt > best.row.debt)) best = { uid: l.user_id, row: t };
    }
  }
  if (!best) return say("Шартнома топилмади. Ижара эгасига хабар беринг.");
  const { uid, row } = best;
  const owner = await ownerChat(uid);
  if (!owner) return say("Ижара эгаси ботга уланмаган. Унга ўзингиз хабар беринг.");
  const expected = row.debt > 0 ? row.debt : row.left;
  const fp = P.amount && P.date ? [P.amount, P.date, P.time || "", P.card || ""].join("|") : null;
  let dupFlag = false;
  if (P.txn || fp) {
    const { data: old } = await admin.from("rp_receipts").select("txn,fingerprint").eq("user_id", uid).in("status", ["pending", "approved"]);
    dupFlag = (old || []).some((o) => (P.txn && o.txn === P.txn) || (fp && o.fingerprint === fp));
  }
  // текширув рўйхати
  const L: string[] = [];
  if (ocr.err) L.push(`⚠️ Расмни ўқишда хато: ${esc(ocr.err.slice(0, 120))}`);
  if (P.amount == null) L.push(P.foreign ? "❌ Сумма сўмда эмас (бошқа валюта)" : "❌ Сумма ўқилмади");
  else {
    L.push(`${P.conf === "high" ? "✅" : "⚠️"} Сумма: <b>${money(P.amount)} сўм</b>${P.conf === "low" ? " (ишончсиз ўқилди)" : ""}`);
    if (expected > 0) L.push(P.amount === expected ? `✅ Қарз/тўлов суммасига тенг (${money(expected)})` : P.amount < expected ? `⚠️ Кам: керак ${money(expected)}, қолган ${money(expected - P.amount)}` : `⚠️ Ортиқча: керак ${money(expected)}, +${money(P.amount - expected)}`);
    else L.push("ℹ️ Ҳозир қарз йўқ, бу олдиндан тўлов бўлади");
  }
  if (!P.date) L.push("⚠️ Сана ўқилмади");
  else {
    const diff = Math.round((Date.parse(today) - Date.parse(P.date)) / 864e5);
    L.push(diff < 0 ? `⚠️ Сана келажакда: ${dmy(P.date)}` : diff > 3 ? `⚠️ Сана эски: ${dmy(P.date)} (${diff} кун олдин)` : `✅ Сана: ${dmy(P.date)}${P.time ? " " + P.time : ""}`);
  }
  L.push(P.ok && !P.bad ? "✅ «Муваффақиятли» ёзуви бор" : P.bad ? "❌ Чекда рад/кутилмоқда ёзуви бор" : "⚠️ Ҳолат ёзуви топилмади");
  if (P.txn) L.push(`🧾 Тўлов рақами: <code>${esc(P.txn)}</code>`);
  if (P.card) L.push(`💳 Карта: …${P.card}`);
  if (nTargets > 1) L.push(`⚠️ Бу рақамда ${nTargets} та ижара бор. Энг катта қарзлиси танланди, текширинг.`);
  if (dupFlag) L.unshift(RESEND, "<b>ИЖАРАЧИ ШУНДАЙ ЧЕКНИ АВВАЛ ЮБОРГАН!</b>");
  const ready = P.amount != null && !dupFlag;
  const { data: rec } = await admin.from("rp_receipts").insert({
    user_id: uid, contract_id: row.key, chat_id: chat, tg_unique: uniq, tg_file_id: fid, amount: P.amount, paid_date: P.date, paid_time: P.time,
    txn: P.txn, card: P.card, provider: P.provider, fingerprint: fp, expected, flags: { lines: L, hash }, ocr: (ocr.text || "").slice(0, 4000),
  }).select("id").single();
  if (!rec) return say("Хато юз берди. Қайта юборинг.");
  await admin.storage.from("rp-files").upload(`${uid}/receipts/${rec.id}.${/pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg"}`, bytes, { contentType: mime, upsert: true });
  const head = `💸 <b>Янги тўлов чеки</b>${P.provider ? " · " + P.provider : ""}\n👤 ${esc(row.tenant)} · ${esc(row.place)}\n${row.debt > 0 ? `Қарзи: ${money(row.debt)} сўм` : `Кейинги тўлов: ${row.next ? niceDate(row.next) : "—"}`}\n\n`;
  const cap = (head + L.join("\n") + "\n\nПулнинг картангизга тушганини текширинг:").slice(0, 1020);
  const kb = { inline_keyboard: [ready ? [{ text: "✅ Тасдиқлаш", callback_data: `rc:ok:${rec.id}` }, { text: "❌ Рад этиш", callback_data: `rc:no:${rec.id}` }] : [{ text: "❌ Рад этиш", callback_data: `rc:no:${rec.id}` }]] };
  if (!ready) kb.inline_keyboard.push([{ text: "📱 Иловада қўлда киритиш", web_app: { url: APP_URL } }]);
  const sent = /pdf/.test(mime)
    ? await tg("sendDocument", { chat_id: owner, document: fid, caption: cap, parse_mode: "HTML", reply_markup: kb })
    : await tg("sendPhoto", { chat_id: owner, photo: fid, caption: cap, parse_mode: "HTML", reply_markup: kb });
  if (!sent.ok) return say("Эгага юбориб бўлмади. Кейинроқ қайта уриниб кўринг.");
  return say("✅ Чек эгага юборилди. Эга пулни текшириб тасдиқлаши билан сизга чек келади.");
}
async function decideReceipt(q: Record<string, any>, data: string) { // deno-lint-ignore-line no-explicit-any
  const [, act, id] = data.split(":");
  const from = String(q.from.id);
  const { data: r } = await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle();
  if (!r) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Чек топилмади" });
  const uid = await userIdByTg(from);
  if (uid !== r.user_id) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат ижара эгаси" });
  if (r.status !== "pending") return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Аллақачон кўриб чиқилган" });
  if (act === "ok" && !(r.amount > 0)) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Сумма ўқилмаган. Иловада қўлда киритинг.", show_alert: true });
  const upd = await admin.from("rp_receipts").update({ status: act === "ok" ? "approved" : "rejected", decided_at: new Date().toISOString() }).eq("id", id).eq("status", "pending").select("id");
  if (!upd.data?.length) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Аллақачон кўриб чиқилган" });
  const today = tashkentToday();
  const u0 = await loadUser(uid);
  const tg0 = targetsFor(u0, tashkentToday(), null).find((x) => x.key === r.contract_id);
  const mark = act === "ok" ? "✅ ТАСДИҚЛАНДИ" : "❌ РАД ЭТИЛДИ";
  const edit = (extra: string) => tg("editMessageCaption", { chat_id: q.message.chat.id, message_id: q.message.message_id, caption: ((q.message.caption || "") .replace(/\n\nПулнинг.*$/s, "") + `\n\n${mark}${extra}`).slice(0, 1020), reply_markup: { inline_keyboard: [] } });
  if (!tg0) { await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Шартнома топилмади" }); return edit(""); }
  const brand = brandOf(u0);
  const no = `${(r.paid_date || today).slice(5, 7)}${(r.paid_date || today).slice(8)}-${String(r.id).slice(0, 5).toUpperCase()}`;
  if (act === "ok") {
    const pd = r.paid_date && r.paid_date <= today ? r.paid_date : today;
    const note = `${r.provider || "Чек"} орқали (бот)${r.txn ? " №" + r.txn : ""}`;
    const base = { kind: "in", amount: Number(r.amount), date: pd, method: "Банк картаси", note, usdRate: 0, receipt: r.id };
    const opData = tg0.kind === "r"
      ? { ...base, type: "Автомобиль ижараси", rental: tg0.id, vehicle: tg0.doc.vehicle }
      : { ...base, type: "Ижара", contract: tg0.id, property: tg0.doc.property };
    await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id: `rc_${String(r.id).slice(0, 8)}`, data: opData });
    const row = targetsFor(await loadUser(uid), today, null).find((x) => x.key === r.contract_id)!;
    const tail = row.debt > 0 ? `Қолган қарз: <b>${money(row.debt)} сўм</b>` : `Қарз йўқ ✅${row.next ? `\nКейинги тўлов: ${niceDate(row.next)} — ${money(row.left)} сўм` : ""}`;
    await tg("sendMessage", { chat_id: r.chat_id, parse_mode: "HTML", text: `✅ <b>ТАСДИҚЛАНДИ</b>\n━━━━━━━━━━━━━━\n<b>${esc(brand.toUpperCase())}</b>\nЧек №: ${no}\nИжарачи: ${esc(tg0.tenant)}\nОбъект: ${esc(row.place)}\nСумма: <b>${money(Number(r.amount))} сўм</b>\nСана: ${dmy(pd)}${r.paid_time ? " " + r.paid_time : ""}\n━━━━━━━━━━━━━━\n${tail}\nРаҳмат!` });
    await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Тўлов иловага ёзилди" });
    return edit(`\nИловага ёзилди: ${money(Number(r.amount))} сўм`);
  }
  const row = tg0;
  const tail = row.debt > 0 ? `Шунча қарзингиз бор: <b>${money(row.debt)} сўм</b>${row.days ? ` (${row.days} кун)` : ""}` : `Қарзингиз йўқ.${row.next ? ` Кейинги тўлов: ${niceDate(row.next)} — ${money(row.left)} сўм` : ""}`;
  await tg("sendMessage", { chat_id: r.chat_id, parse_mode: "HTML", text: `❌ <b>ТАСДИҚЛАНМАДИ</b>\n━━━━━━━━━━━━━━\n<b>${esc(brand.toUpperCase())}</b>\nЧек №: ${no}\nИжарачи: ${esc(row.tenant)}\nЮборилган чек бўйича пул эгага тушгани тасдиқланмади.\n━━━━━━━━━━━━━━\n${tail}\nАгар тўлаган бўлсангиз, ижара эгаси билан боғланинг ёки аниқ чекни қайта юборинг.` });
  await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Рад этилди, ижарачига хабар кетди" });
  return edit("");
}

// ---------- Telegram хабарлари ----------
async function userIdByTg(tgId: string): Promise<string | null> {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  return data?.users.find((x) => x.email === `tg${tgId}@users.rentalpro.app`)?.id || null;
}
async function role(tgId: string): Promise<string | null> {
  const { data } = await admin.from("rp_allowed").select("role").eq("tg_id", tgId).maybeSingle();
  return data?.role || null;
}
const HELP = `🏠 <b>Rental Pro</b>\n\n/bugun — бугунги ҳисобот\n/qarz — қарздорлар рўйхати\n/zaxira — охирги захира нусхани юбориш\n/ijarachi — ижарачига юбориш ҳаволаси\n\nЭга учун:\n/royxat — рухсат берилганлар\n/ruxsat ID — рухсат бериш\n/bloklash ID — рухсатни олиш`;
const openKb = { inline_keyboard: [[{ text: "📱 Иловани очиш", web_app: { url: APP_URL } }]] };

// deno-lint-ignore no-explicit-any
async function testReceipt(m: any) {
  const chat = m.chat.id;
  let fid = "", mime = "image/jpeg", size = 0;
  if (m.photo) { const ps = [...m.photo].sort((a: { file_size?: number }, b: { file_size?: number }) => (a.file_size || 0) - (b.file_size || 0)); const pick = [...ps].reverse().find((x) => (x.file_size || 0) <= 950000) || ps[0]; fid = pick.file_id; size = pick.file_size || 0; }
  else { fid = m.document.file_id; size = m.document.file_size || 0; mime = m.document.mime_type || mime; }
  if (size > 1000000) return tg("sendMessage", { chat_id: chat, text: "Файл катта (1 МБ дан кам бўлсин)." });
  await tg("sendMessage", { chat_id: chat, text: "🧪 Синов: сиз эга сифатида чек юбордингиз. Бу чек сақланмайди, фақат бот уни қандай ўқиганини кўрсатаман…" });
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!path) return tg("sendMessage", { chat_id: chat, text: "Файлни юклаб бўлмади." });
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await bot()}/${path}`)).arrayBuffer());
  const ocr = await ocrText(bytes, "check", mime);
  const P = parseReceipt(ocr.text);
  const t = [`🧪 <b>Ўқиш натижаси</b>${P.provider ? " · " + P.provider : ""}`,
    ocr.err ? `⚠️ Хато: ${esc(ocr.err.slice(0, 160))}` : "",
    `Сумма: <b>${P.amount != null ? money(P.amount) + " сўм" : "ўқилмади"}</b>`, `Сана: ${P.date ? dmy(P.date) : "ўқилмади"}${P.time ? " " + P.time : ""}`,
    `Тўлов рақами: ${P.txn || "—"}`, `Карта: ${P.card ? "…" + P.card : "—"}`, `Ҳолат: ${P.ok && !P.bad ? "муваффақиятли" : P.bad ? "рад/кутилмоқда" : "ёзув йўқ"}`,
    "", "Ижарачилар учун ишлаши: ижарачи /start босиб рақамини улайди (рақами шартнома ёки авто ижарасидаги телефон билан бир хил бўлиши керак), кейин чекни юборади."].filter((x) => x !== "").join("\n");
  return tg("sendMessage", { chat_id: chat, text: t, parse_mode: "HTML" });
}
// deno-lint-ignore no-explicit-any
async function onMessage(m: any) {
  const chat = m.chat.id, from = String(m.from.id), text: string = (m.text || "").trim();
  const rl = await role(from);

  // Ижарачи телефонини улашиши (фақат ўзининг контакти)
  if (m.contact) {
    if (String(m.contact.user_id) !== from) return tg("sendMessage", { chat_id: chat, text: "Илтимос, ўз рақамингизни улашинг (пастдаги тугма орқали)." });
    const p9 = last9(m.contact.phone_number);
    const { data } = await admin.from("rp_docs").select("user_id,data").in("coll", ["contracts", "rentals", "drivers"]);
    const hit = (data || []).filter((r) => !r.data?.void && last9(r.data?.phone) === p9);
    const uids = [...new Set(hit.map((r) => r.user_id as string))];
    for (const uid of uids) await admin.from("rp_tenant_chats").upsert({ user_id: uid, phone9: p9, chat_id: chat, name: [m.from.first_name, m.from.last_name].filter(Boolean).join(" ") });
    if (uids.length) {
      const nm = [m.from.first_name, m.from.last_name].filter(Boolean).join(" ");
      for (const uid of uids) { const oc = await ownerChat(uid); if (oc) await tg("sendMessage", { chat_id: oc, parse_mode: "HTML", text: `👤 <b>Ижарачи ботга уланди</b>\nTelegram: ${esc(nm)}${m.from.username ? " @" + esc(m.from.username) : ""}\nТелефон: +${esc(String(m.contact.phone_number).replace(/\D/g, ""))}\nАгар бу сизнинг ижарачингиз бўлмаса, билдиринг.` }); }
    }
    return tg("sendMessage", {
      chat_id: chat, reply_markup: { remove_keyboard: true },
      text: uids.length ? "✅ Раҳмат! Рақамингиз уланди. Энди ижара тўлови ҳақида шу ерда эслатма оласиз.\n\n💸 Тўловни Click/Payme орқали қилсангиз, чекнинг скриншотини шу ерга расм қилиб юборинг: бот эгага текширтиради ва сизга тасдиқ чеки юборади." : "Бу рақам бўйича шартнома топилмади. Ижара эгасига рақамингизни айтинг.",
    });
  }

  if (m.photo || (m.document && /^(image\/|application\/pdf)/.test(m.document.mime_type || ""))) {
    const { data: lk } = await admin.from("rp_tenant_chats").select("user_id").eq("chat_id", chat).limit(1);
    try {
      if (lk?.length || !rl) return await handleReceipt(m);
      if (rl) return await testReceipt(m);
    } catch (e) {
      console.error("receipt", e);
      await tg("sendMessage", { chat_id: chat, text: "Хато юз берди. Бироздан кейин чекни қайта юборинг." });
      await notifyOwners(`⚠️ <b>Бот чекни қайта ишлашда хато қилди.</b>\n${esc(String(e).slice(0, 300))}`);
      return;
    }
  }

  if (text.startsWith("/start") || text === "/help" || text === "/yordam") {
    if (rl) return tg("sendMessage", { chat_id: chat, text: HELP, parse_mode: "HTML", reply_markup: openKb });
    return tg("sendMessage", {
      chat_id: chat, parse_mode: "HTML",
      text: "Ассалому алайкум! Бу <b>Rental Pro</b> — ижара бошқаруви боти.\n\nАгар сиз ижарачи бўлсангиз, қуйидаги тугма орқали телефон рақамингизни улашинг. Шунда тўлов куни ҳақида эслатма оласиз.",
      reply_markup: { keyboard: [[{ text: "📞 Рақамимни улашиш", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true },
    });
  }
  if (!rl) return tg("sendMessage", { chat_id: chat, text: "Бу бот ёпиқ. Ижарачи бўлсангиз, /start босиб рақамингизни улашинг." });

  const uid = await userIdByTg(from);
  if (text === "/bugun" || text === "/qarz") {
    if (!uid) return tg("sendMessage", { chat_id: chat, text: "Аввал иловани очинг.", reply_markup: openKb });
    const b = brief(await loadUser(uid), tashkentToday());
    if (text === "/qarz") {
      const t = b.debtors.length ? ["⚠️ <b>Қарздорлар:</b>", ...b.debtors.map((r) => `• ${esc(r.c.tenant)} · ${esc(r.place)} · <b>${money(r.s.debt)}</b> сўм · ${r.s.days} кун`)].join("\n") : "✅ Қарздор йўқ.";
      return tg("sendMessage", { chat_id: chat, text: t.slice(0, 3900), parse_mode: "HTML", reply_markup: briefKeyboard(b) });
    }
    return tg("sendMessage", { chat_id: chat, text: briefText(b, tashkentToday()), parse_mode: "HTML", reply_markup: briefKeyboard(b) });
  }
  if (text === "/ijarachi") {
    return tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: `Ижарачига шу ҳаволани юборинг, у босиб рақамини улашади:\nhttps://t.me/${BOT_USERNAME}?start=ijarachi\n\nУлангандан кейин қарз ва тўлов куни ҳақида ботнинг ўзи эслатади.` });
  }
  if (text === "/zaxira") {
    if (!uid) return tg("sendMessage", { chat_id: chat, text: "Аввал иловани очинг." });
    const { data: files } = await admin.storage.from("rp-backups").list(uid, { limit: 100 });
    const f = (files || []).map((x) => x.name).filter((x) => /\.json$/.test(x)).sort().pop();
    if (!f) return tg("sendMessage", { chat_id: chat, text: "Ҳали захира нусха йўқ. Ҳар кун тунда автоматик олинади." });
    const { data: blob } = await admin.storage.from("rp-backups").download(`${uid}/${f}`);
    if (!blob) return tg("sendMessage", { chat_id: chat, text: "Захирани ўқиб бўлмади." });
    const fd = new FormData();
    fd.append("chat_id", String(chat)); fd.append("caption", `Захира нусха: ${f.replace(".json", "")}`);
    fd.append("document", blob, `rental-pro-${f}`);
    await fetch(`https://api.telegram.org/bot${await bot()}/sendDocument`, { method: "POST", body: fd });
    return;
  }
  if (rl === "owner") {
    const arg = text.split(/\s+/)[1] || "";
    if (text === "/royxat") {
      const { data } = await admin.from("rp_allowed").select("tg_id,role,note");
      return tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: "👥 <b>Рухсат берилганлар:</b>\n" + (data || []).map((r) => `• <code>${r.tg_id}</code> ${r.role === "owner" ? "(эга)" : ""} ${esc(r.note || "")}`).join("\n") });
    }
    if (text.startsWith("/ruxsat") && /^\d{4,15}$/.test(arg)) return allow(chat, arg);
    if (text.startsWith("/bloklash") && /^\d{4,15}$/.test(arg)) return deny(chat, arg, true);
  }
  return tg("sendMessage", { chat_id: chat, text: HELP, parse_mode: "HTML", reply_markup: openKb });
}
async function allow(chat: number | string, id: string) {
  const { data: rq } = await admin.from("rp_requests").select("name,username").eq("tg_id", id).maybeSingle();
  await admin.from("rp_allowed").upsert({ tg_id: id, role: "user", note: rq ? [rq.name, rq.username && "@" + rq.username].filter(Boolean).join(" ") : null });
  await admin.from("rp_requests").delete().eq("tg_id", id);
  await tg("sendMessage", { chat_id: chat, text: `✅ ${id} га рухсат берилди.` });
  await tg("sendMessage", { chat_id: id, text: "✅ Сизга Rental Pro'га кириш рухсати берилди. Иловани очинг.", reply_markup: openKb });
}
async function deny(chat: number | string, id: string, remove = false) {
  if (remove) {
    const { data } = await admin.from("rp_allowed").select("role").eq("tg_id", id).maybeSingle();
    if (data?.role === "owner") return tg("sendMessage", { chat_id: chat, text: "Эгани блоклаб бўлмайди." });
    await admin.from("rp_allowed").delete().eq("tg_id", id);
  }
  await admin.from("rp_requests").delete().eq("tg_id", id);
  return tg("sendMessage", { chat_id: chat, text: `🚫 ${id} ${remove ? "дан рухсат олинди" : "сўрови рад этилди"}.` });
}

// deno-lint-ignore no-explicit-any
async function onCallback(q: any) {
  const from = String(q.from.id), data: string = q.data || "", chat = q.message?.chat?.id ?? q.from.id;
  const rl = await role(from);
  if (!rl) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Рухсат йўқ" });
  if (data.startsWith("rc:")) return decideReceipt(q, data);
  if (data.startsWith("allow:") || data.startsWith("deny:")) {
    if (rl !== "owner") return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат эга" });
    const id = data.split(":")[1];
    await tg("answerCallbackQuery", { callback_query_id: q.id });
    if (data.startsWith("allow:")) await allow(chat, id); else await deny(chat, id);
    return tg("editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } });
  }
  if (data.startsWith("remind:")) {
    const cid = data.slice(7);
    const uid = await userIdByTg(from);
    if (!uid) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Аввал иловани очинг" });
    const b = brief(await loadUser(uid), tashkentToday());
    const r = b.rows.find((x) => String(x.c.id).slice(0, 50) === cid);
    if (!r) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Шартнома топилмади" });
    const res = await remindTenant(uid, r, r.s.debt > 0 ? "debt" : "due", true);
    const msg = res === "sent" ? `✅ ${r.c.tenant}га эслатма юборилди` : res === "no_chat" ? `${r.c.tenant} ботни уламаган. /ijarachi ҳаволасини юборинг ёки ✉ тугмаси билан ёзинг.` : "Юбориб бўлмади";
    return tg("answerCallbackQuery", { callback_query_id: q.id, text: msg, show_alert: res !== "sent" });
  }
  return tg("answerCallbackQuery", { callback_query_id: q.id });
}

// ---------- кириш нуқтаси ----------
async function cfg(key: string) {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}
Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rental-pro bot");
  try {
    const cron = req.headers.get("x-cron-secret");
    if (cron) {
      if (cron !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
      const { job } = await req.json().catch(() => ({ job: "" }));
      if (job === "digest") return Response.json(await runDigest());
      if (job === "backup") return Response.json(await runBackup());
      if (job === "setup") {
        const secret = await cfg("webhook_secret");
        const a = await tg("setWebhook", { url: FN_URL, secret_token: secret, allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
        const b = await tg("setMyCommands", { commands: [
          { command: "bugun", description: "Бугунги ҳисобот" }, { command: "qarz", description: "Қарздорлар" },
          { command: "zaxira", description: "Захира нусха" }, { command: "ijarachi", description: "Ижарачига ҳавола" }, { command: "yordam", description: "Ёрдам" }] });
        return Response.json({ webhook: a.ok, commands: b.ok });
      }
      return Response.json({ error: "job" }, { status: 400 });
    }
    if (req.headers.get("x-telegram-bot-api-secret-token") !== (await cfg("webhook_secret"))) return new Response("forbidden", { status: 403 });
    const upd = await req.json();
    if (upd.message) await onMessage(upd.message);
    else if (upd.callback_query) await onCallback(upd.callback_query);
    return new Response("ok");
  } catch (e) {
    console.error(e);
    try { await notifyOwners(`⚠️ <b>Бот хато қилди.</b>\n${esc(String(e).slice(0, 300))}`); } catch { /* */ }
    return new Response("ok"); // Telegram қайта-қайта юбормаслиги учун
  }
});
