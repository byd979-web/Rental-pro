// Rental Pro: Telegram бот (webhook) + кундалик хабар, қарздорга эслатма ва ҳар кунги захира.
// Чақирувлар: Telegram webhook (X-Telegram-Bot-Api-Secret-Token) ёки pg_cron (x-cron-secret).
import { hideTok } from "../_shared/safe.ts";
import { sheetXlsx } from "../rp-report/sheetx.ts";
import { monthSheet, openOn } from "../rp-report/xlview.ts";
import { strFromU8, strToU8, unzipSync, zipSync } from "npm:fflate@0.8.2";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { ACTOR, actorFetch, wrapServe } from "../_shared/actor.js";
import { text as audText, keyboard as audKb } from "../_shared/auditfmt.ts";
import { type FwdFrom, makeFwd } from "./fwd.ts";
import { makeManual } from "./manual.ts";
import { makeChoiceDraft } from "./choices.ts";
import { makeNotices } from "./notices.ts";

const APP_URL = "https://byd979-web.github.io/Rental-pro/";
const BOT_USERNAME = "manzul_rentbot";
const FIRM = "Rent Manzul";
const FN_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/rp-bot`;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  global: { fetch: actorFetch() }, auth: { persistSession: false, autoRefreshToken: false },
});
wrapServe(); // 🕓 ким ўзгартирди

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
async function tg(method: string, body: Record<string, any>, signal?: AbortSignal) {
  const r = await fetch(`https://api.telegram.org/bot${await bot()}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), ...(signal ? {signal} : {}),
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
// v20 (15.12): ҳайдовчининг пастки тугмалари (rp-hook2 билан бир хил). Чек тасдиқланса ёки рад этилса ҳайдовчига хабар бормайди;
// тасдиқланганда баланс хабари ва чек ҳақидаги хабарлар ўчади (rp_config «tidy:<чат>»).
const DKB = { keyboard: [[{ text: "💰 Баланс" }], [{ text: "🚗 Машинани қабул қилдим" }, { text: "↩️ Машинани қайтараман" }]], resize_keyboard: true, is_persistent: true };
async function tidyAdd(chat: number | string, ids: unknown[]) {
  const k = "tidy:" + chat;
  const { data } = await admin.from("rp_config").select("value").eq("key", k).maybeSingle();
  let a: number[] = []; try { a = JSON.parse(data?.value || "[]"); } catch { a = []; }
  a.push(...ids.map(Number).filter((x) => x > 0));
  await admin.from("rp_config").upsert({ key: k, value: JSON.stringify(a.slice(-40)) });
}
async function tidyClear(chat: number | string) {
  const k = "tidy:" + chat;
  const { data } = await admin.from("rp_config").select("value").eq("key", k).maybeSingle();
  let a: number[] = []; try { a = JSON.parse(data?.value || "[]"); } catch { a = []; }
  for (const id of [...new Set(a)]) await tg("deleteMessage", { chat_id: chat, message_id: id }).catch(() => ({}));
  if (a.length) await admin.from("rp_config").upsert({ key: k, value: "[]" });
}
const phoneLink = (p: string) => { const d = String(p).replace(/\D/g, ""); return d.length >= 9 ? "https://t.me/+" + (d.length === 9 ? "998" + d : d) : ""; };
// шартномадаги барча телефонлар (асосий + 3 та қўшимча)
// deno-lint-ignore no-explicit-any
const allPhones = (c: Record<string, any>) => [c?.phone, c?.phone2, c?.phone3, c?.phone4].filter(Boolean);
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;

// v300: квартиралар долларда. Тўлов ёзувдаги usd ёки ўша кунги курс билан, центда. Иловадаги aptC ва state билан бир хил.
const cents = (n: unknown) => Math.round((+(n as number) || 0) * 100);
const rateOn = (st: Doc, d: string) => { const m: Record<string, number> = { "2026-12-08": 12101.96 }; for (const [k, v] of Object.entries(st || {})) if (k.startsWith("rate-") && +v?.rate > 0) m[k.slice(5)] = +v.rate; const ks = Object.keys(m).sort(); return m[ks.filter((x) => x <= d).pop() || ks[0]]; };
const aptC = (o: Doc, st: Doc) => { if (+o.usd > 0) return cents(o.usd); const r = +o.usdRate || rateOn(st, o.date || ""); return r > 0 ? Math.round((+o.amount || 0) * 100 / r) : 0; };
const aptPaid = (ops: Doc[], id: string, st: Doc) => ops.filter((o) => o.contract === id && o.type === "Ижара").reduce((n, o) => n + aptC(o, st), 0) / 100;
const usdT = (n: number) => "$ " + n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
function contractState(c: Doc, paidUsd: number, today: string) {
  const paid = cents(paidUsd), R = cents(c.rent);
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
    const covered = paid >= R * (due.length + (d >= today ? 1 : 0));
    if (d >= today) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < today);
  const debt = Math.max(0, past.length * R - paid);
  const since = debt ? past[Math.floor(paid / R)] : null;
  const days = since ? Math.round((Date.parse(today) - Date.parse(since)) / 864e5) : 0;
  const left = next ? Math.min(R, R * (due.length + 1) - paid) / 100 : 0;
  return { paid: paid / 100, debt: debt / 100, since, next, left, days };
}

async function loadUser(uid: string) {
  const all: { coll: string; id: string; data: Doc }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).order("coll").order("id").range(from, from + 999);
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
    const paid = aptPaid(u.ops, String(c.id), u.settings);
    return { c, s: contractState(c, paid, today), place: pname(c.property) };
  });
  const dueToday = rows.filter((r) => r.s.next === today && r.s.left > 0);
  const dueTomorrow = rows.filter((r) => r.s.next === addDays(today, 1) && r.s.left > 0);
  const dueIn2 = rows.filter((r) => r.s.next === addDays(today, 2) && r.s.left > 0);
  const debtors = rows.filter((r) => r.s.debt > 0).sort((a, b) => b.s.debt - a.s.debt);
  const VD: [string, string][] = [["insuranceUntil", "Суғурта"], ["liabilityUntil", "Жавобгарлик"], ["proxyUntil", "Ишончнома"], ["oilDate", "Мой алмаштириш"]];
  const horizon = addDays(today, 7);
  const expiries: { name: string; what: string; date: string }[] = [];
  // v189: ишончнома ва жавобгарлик ҳайдовчиники: машина топширилса (ижара ёпилса) огоҳлантирилмайди
  const openR = (vid: string, did?: string) => u.rentals.some((r) => r.vehicle === vid && (!did || r.driver === did) && r.from <= today && (r.daily ? !r.end : (r.to || "9") >= today));
  const PKF: Record<string, string> = { proxy: "proxyUntil", liab: "liabilityUntil" };
  const permits = u.all.filter((r) => r.coll === "permits" && !r.data?.void).map((r) => r.data as Doc).filter((p) => PKF[p.kind] && openR(p.vehicle, p.driver));
  const carName = (v: Doc) => `${v.name || ""} ${v.plate || ""}`.trim();
  for (const v of u.vehicles) for (const [k, l] of VD) {
    if (!v[k] || v[k] > horizon) continue;
    if ((k === "proxyUntil" || k === "liabilityUntil") && (!openR(v.id) || permits.some((p) => p.vehicle === v.id && PKF[p.kind] === k))) continue;
    expiries.push({ name: carName(v), what: l, date: v[k] });
  }
  for (const p of permits) if (p.until && p.until <= horizon) {
    const v = u.vehicles.find((x) => x.id === p.vehicle), d = u.drivers.find((x) => x.id === p.driver);
    expiries.push({ name: `${d?.name || "—"}${v ? " · " + carName(v) : ""}`, what: p.kind === "proxy" ? "Ишончнома" : "Жавобгарлик", date: p.until });
  }
  for (const d of u.drivers) if (d.licenseUntil && d.licenseUntil <= horizon) expiries.push({ name: d.name, what: "Ҳайдовчилик гувоҳномаси", date: d.licenseUntil });
  const endings = u.contracts.filter((c) => c.end && c.end >= today && c.end <= horizon).map((c) => ({ name: c.tenant, what: "Шартнома тугайди", date: c.end }));
  const tasks = u.tasks.filter((t) => t.date && t.date <= addDays(today, 2)).map((t) => ({ name: t.title, what: t.type || "Эслатма", date: t.date }));
  return { rows, dueToday, dueTomorrow, dueIn2, debtors, expiries: [...expiries, ...endings, ...tasks].sort((a, b) => a.date.localeCompare(b.date)) };
}

// 30.12 (эга, 12-ўринлик рўйхат, 24-иш): «Қарздорлар» ва «Бугунги ҳисобот» машина ижарасини ҳам кўрсатади. Ҳисоб иловадаги «Қарздорлик» саҳифаси билан бир хил (rDue + rdebt).
function carDebtors(u: Awaited<ReturnType<typeof loadUser>>, today: string) {
  const paid = new Map<string, number>();
  for (const o of u.ops) if (o.rental && rentPayment(o)) paid.set(String(o.rental), (paid.get(String(o.rental)) || 0) + (+o.amount || 0));
  const car = (id: string) => { const v = u.vehicles.find((x) => x.id === id); return `${v?.name || ""} ${v?.plate || ""}`.trim() || "Машина"; };
  return u.rentals.filter((r) => r.from <= today && (r.daily || (r.to || r.end || "9") < today))
    .map((r) => ({ name: String(r.tenant || u.drivers.find((d) => d.id === r.driver)?.name || "—"), car: car(r.vehicle), over: !!(r.end || (!r.daily && r.to < today)), debt: rtotal(r, today) - (paid.get(String(r.id)) || 0) }))
    .filter((x) => x.debt > 0).sort((x, y) => y.debt - x.debt);
}
function carDebtLines(u: Awaited<ReturnType<typeof loadUser>>, today: string) {
  const d = carDebtors(u, today);
  if (!d.length) return [];
  return [`🚗 <b>Автоижара қарздорлари (${d.length}), жами ${money(d.reduce((a, x) => a + x.debt, 0))} сўм:</b>`, ...d.map((x) => `• ${esc(x.name)} · ${esc(x.car)} · <b>${money(x.debt)} сўм</b>${x.over ? " · ижараси тугаган" : ""}`)];
}
function carTodayLines(u: Awaited<ReturnType<typeof loadUser>>, today: string) {
  const by = new Map<string, number>();
  for (const o of u.ops) if (o.date === today && o.rental && rentPayment(o)) { const r = u.rentals.find((x) => x.id === o.rental); if (r) by.set(String(r.vehicle), (by.get(String(r.vehicle)) || 0) + (+o.amount || 0)); }
  if (!by.size) return [];
  return [`🚗 <b>Бугун тўлаган машиналар: ${by.size} та, ${money([...by.values()].reduce((a, x) => a + x, 0))} сўм</b>`];
}
// Узун хабар қатор ўртасидан (HTML белгиси ичидан) кесилмасин
const fitLines = (t: string, max = 3900) => { if (t.length <= max) return t; const c = t.slice(0, max - 40); return c.slice(0, c.lastIndexOf("\n")) + "\n… қолгани иловада"; };

function briefText(b: Brief, today: string, extra: string[] = []) {
  const L: string[] = [`📋 <b>Бугунги ҳисобот · ${niceDate(today)}</b>`];
  if (b.dueToday.length) {
    L.push("", `💰 <b>Бугун тўлов куни (${b.dueToday.length}):</b>`);
    for (const r of b.dueToday.slice(0, 15)) L.push(`• ${esc(r.c.tenant)} · ${esc(r.place)} · ${usdT(r.s.left)}`);
  }
  if (b.dueTomorrow.length) {
    L.push("", `🗓 <b>Эртага тўлов куни (${b.dueTomorrow.length}):</b>`);
    for (const r of b.dueTomorrow.slice(0, 10)) L.push(`• ${esc(r.c.tenant)} · ${usdT(r.s.left)}`);
  }
  if (b.dueIn2.length) {
    L.push("", `🔔 <b>2 кундан кейин тўлов куни (${b.dueIn2.length}):</b>`);
    for (const r of b.dueIn2.slice(0, 10)) L.push(`• ${esc(r.c.tenant)} · ${esc(r.place)} · ${niceDate(r.s.next!)} · ${usdT(r.s.left)}`);
  }
  if (b.debtors.length) {
    const total = b.debtors.reduce((s, r) => s + cents(r.s.debt), 0) / 100;
    L.push("", `🏠 <b>Квартира қарздорлари (${b.debtors.length}), жами ${usdT(total)}:</b>`);
    for (const r of b.debtors.slice(0, 15)) L.push(`• ${esc(r.c.tenant)} · ${esc(r.place)} · <b>${usdT(r.s.debt)}</b> · ${r.s.days} кун`);
  }
  if (b.expiries.length) {
    L.push("", `⏰ <b>Яқин муддатлар (7 кун):</b>`);
    for (const e of b.expiries.slice(0, 15)) L.push(`• ${esc(e.name)} · ${esc(e.what)} · ${e.date < today ? "❗" : ""}${niceDate(e.date)}`);
  }
  if (extra.length) L.push("", ...extra);
  if (L.length === 1) L.push("", "✅ Бугун тўлов куни ва қарздор йўқ. Ҳамма тинч.");
  return fitLines(L.join("\n"));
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
  const chats = [...new Set((await Promise.all(allPhones(r.c).map((p) => tenantChats(uid, p)))).flat())];
  if (!chats.length) return "no_chat";
  if (!force) {
    const since = new Date(Date.now() - 3 * 864e5).toISOString();
    const { data } = await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("contract_id", r.c.id).gte("sent_at", since).limit(1);
    if (data && data.length) return "recent";
  }
  const text = kind === "debt"
    ? `Ассалому алайкум, <b>${esc(r.c.tenant)}</b>!\n${esc(r.place)} бўйича ижара қарзингиз: <b>${usdT(r.s.debt)}</b> (${r.s.days} кун).\nИлтимос, тўловни амалга оширинг. Раҳмат!\n<i>${FIRM}</i>`
    : `Ассалому алайкум, <b>${esc(r.c.tenant)}</b>!\n${niceDate(r.s.next!)} (${r.s.next === addDays(tashkentToday(), 1) ? "эртага" : "2 кундан кейин"}) ${esc(r.place)} бўйича ижара тўлови куни: <b>${usdT(r.s.left)}</b>.\nИлтимос, ўз вақтида тўланг. Раҳмат!\n<i>${FIRM}</i>`;
  let ok = false;
  for (const ch of chats) { const j = await tg("sendMessage", { chat_id: ch, text, parse_mode: "HTML" }); ok = ok || !!j.ok; }
  if (ok) await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: r.c.id, kind });
  return ok ? "sent" : "failed";
}

// ---------- кундалик иш ----------
const ownerCache = new Map<string, string | null>();
async function ownerChat(uid: string): Promise<string | null> {
  if (ownerCache.has(uid)) return ownerCache.get(uid)!;
  const { data } = await admin.auth.admin.getUserById(uid);
  const id = data?.user?.user_metadata?.tg_id;
  const v = id ? String(id) : null;
  if (v) ownerCache.set(uid, v);
  return v;
}
async function activeUserIds(): Promise<string[]> {
  const { data } = await admin.rpc("rp_user_ids");
  return (data || []) as string[];
}
// v319: ходимларга эрталабки хабар битта, уни rp-remind юборади (09:03). Бу ерда фақат ижарачиларнинг ўзига автоматик эслатма қолган.
async function runDigest() {
  const today = tashkentToday();
  let sent = 0;
  for (const uid of await activeUserIds()) {
    const chat = await ownerChat(uid);
    if (!chat) continue;
    const { data: ok } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", chat).maybeSingle();
    if (!ok) continue;
    const u = await loadUser(uid);
    if (u.settings.bot?.digest === false || u.settings.bot?.autoRemind === false) continue;
    const b = brief(u, today);
    for (const r of b.debtors) if ((await remindTenant(uid, r, "debt")) === "sent") sent++;
    for (const r of [...b.dueIn2, ...b.dueTomorrow]) if ((await remindTenant(uid, r, "due")) === "sent") sent++;
  }
  return { sent };
}

// BACKUP_START — keep the JSON restore format, and a separate financial workbook.
async function retryBackup<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= 2) throw e;
      await new Promise(resolve => setTimeout(resolve, 200 * 2 ** i));
    }
  }
}
type StoredFile = { path: string; size: number };
async function storageFiles(bucket: string, prefix: string, recursive = true, depth = 0): Promise<StoredFile[]> {
  if (depth > 16) throw Error("storage depth");
  const out: StoredFile[] = [];
  for (let offset = 0; ; offset += 500) {
    const rows = await retryBackup(async () => {
      const { data, error } = await admin.storage.from(bucket).list(prefix, { limit: 500, offset, sortBy: { column: "name", order: "asc" } });
      if (error || !data) throw error || Error("list");
      return data;
    });
    for (const f of rows) {
      const path = prefix + "/" + f.name;
      if (f.id) out.push({ path, size: Number(f.metadata?.size || 0) });
      else if (recursive) out.push(...await storageFiles(bucket, path, true, depth + 1));
    }
    if (rows.length < 500) return out;
  }
}
async function putBackup(path: string, blob: Blob, verify = true) {
  const target = admin.storage.from("rp-backups");
  await retryBackup(async () => {
    const { error } = await target.upload(path, blob, { upsert: true, contentType: blob.type || "application/octet-stream" });
    if (error) throw error;
    if (!verify) return;
    const { data, error: readError } = await target.download(path);
    if (readError || !data || data.size !== blob.size) throw Error("size mismatch");
    const a = new Uint8Array(await data.arrayBuffer()), b = new Uint8Array(await blob.arrayBuffer());
    if (a.some((x, i) => x !== b[i])) throw Error("readback mismatch");
  });
}
async function backupFiles(uid: string) {
  const have = new Map((await storageFiles("rp-backups", uid + "/files")).map(x => [x.path, x.size]));
  const missing = (await storageFiles("rp-files", uid)).map(f => ({
    ...f, dest: uid + "/files/" + f.path.slice(uid.length + 1)
  })).filter(f => !f.size || have.get(f.dest) !== f.size);
  let copied = 0, failed = 0;
  // Attachments have immutable upload IDs. Bound work per run and report outstanding files.
  for (const f of missing.slice(0, 40)) {
    try {
      const blob = await retryBackup(async () => {
        const { data, error } = await admin.storage.from("rp-files").download(f.path);
        if (error || !data || (f.size && f.size !== data.size)) throw Error("file read");
        return data;
      });
      await putBackup(f.dest, blob);
      copied++;
    } catch { failed++; }
  }
  return { copied, failed, pending: missing.length - copied };
}
// Иловадан юклаб олинган ҳисобот файллари (exports/) фақат 10 дақиқалик ҳавола учун ёзилади.
// 7 кундан эскиси ўчади, лекин фақат захирада байтма-байт бир хил ўқиладиган нусха бўлса. Бошқа папкага тегилмайди.
const EXPORT_DAYS = 7;
async function cleanExports(uid: string, now = Date.now()) {
  const prefix = uid + "/exports";
  const have = new Map((await storageFiles("rp-backups", uid + "/files/exports", false)).map(x => [x.path, x.size]));
  const old = (await storageFiles("rp-files", prefix, false)).filter(f => {
    const name = f.path.slice(prefix.length + 1), m = /^(\d{13})-[^/]+$/.exec(name);
    return !!m && +m[1] < now - EXPORT_DAYS * 864e5 && f.size > 0 && have.get(uid + "/files/exports/" + name) === f.size;
  });
  // A matching path and size alone does not establish recoverability. Verify bounded candidates before removal.
  const verified: string[] = [];
  let bad = 0; // нусхаси ўқилмаган ёки фарқ қилган файл ўчмайди, лекин қолганларига тўсқинлик қилмайди
  for (const f of old.slice(0, 40)) try {
    const check = async (bucket: string, path: string) => retryBackup(async () => {
      const { data, error } = await admin.storage.from(bucket).download(path);
      if (error || !data || data.size !== f.size) throw Error("backup read failed");
      return new Uint8Array(await data.arrayBuffer());
    });
    const a = await check("rp-files", f.path);
    const b = await check("rp-backups", uid + "/files/exports/" + f.path.slice(prefix.length + 1));
    if (a.length !== b.length || a.some((x, i) => x !== b[i])) throw Error("backup content mismatch");
    verified.push(f.path);
  } catch { bad++; }
  let cleaned = 0;
  for (let i = 0; i < verified.length; i += 100) {
    const part = verified.slice(i, i + 100);
    const { error } = await admin.storage.from("rp-files").remove(part);
    if (error) throw error;
    cleaned += part.length;
  }
  return { cleaned, bad };
}
type Snapshot = Awaited<ReturnType<typeof loadUser>>["all"];
async function financeWorkbook(docs: Snapshot) {
  const Excel = (await import("npm:exceljs@4.4.0")).default;
  const book = new Excel.Workbook();
  const summary = book.addWorksheet("UZS");
  summary.addRow(["Жадвал", "Ёзувлар (бекор қилинганлар билан)"]);
  // Explicit fields: never copy auth settings, identity documents, photos or arbitrary metadata to Excel.
  const fields = "kind type date amount usd usdRate capex void method rental contract property vehicle driver investor from to end daily daily2 daily2From prices total deposit depositUsd offDays offDates pauses rent monthly price cost sum currency buyPrice buyUsd buyRate buyDate rate meter value reading paid due balance".split(" ");
  for (const coll of ["ops","contracts","rentals","vehicles","properties","investors","payouts","fines","history","meters","readings","acts"]) {
    const records = docs.filter(d => d.coll === coll);
    if (!records.length) continue;
    const keys = fields.filter(k => records.some(d => d.data?.[k] != null));
    const sheet = book.addWorksheet("report_" + coll);
    sheet.addRow(["id", ...keys]);
    for (const d of records) sheet.addRow([d.id, ...keys.map(k => {
      const v = d.data?.[k];
      if (v == null) return null;
      if (typeof v === "object") return JSON.stringify(v);
      return typeof v === "number" && Math.abs(v) >= 1e15 ? String(v) : v;
    })]);
    summary.addRow([coll, records.length]);
  }
  const bytes = await book.xlsx.writeBuffer();
  return new Blob([new Uint8Array(bytes)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
// 44-иш: чеклар, ҳайдовчилар чати ва Telegram боғланишлари ҳам тунги нусхага олинади. Ҳали қўйилмаган жадвал ташлаб кетилади.
async function backupTables(uid: string, day: string, at: string): Promise<number> {
  const tables: Record<string, unknown[]> = {};
  for (const [t, by] of [["rp_receipts", "id"], ["rp_tenant_chats", "chat_id"], ["rp_driver_tg", "id"]]) {
    const rows: unknown[] = [];
    for (let o = 0; ; o += 1000) {
      const { data, error } = await admin.from(t).select("*").eq("user_id", uid).order(by).range(o, o + 999);
      if (error && /PGRST205|42P01|schema cache|does not exist/i.test(`${error.code || ""} ${error.message || ""}`)) break;
      if (error || !Array.isArray(data)) throw Error("backup table");
      rows.push(...data);
      if (data.length < 1000) { tables[t] = rows; break; }
    }
  }
  await putBackup(uid + "/tables/" + day + ".json", new Blob([JSON.stringify({ app: "rental-pro", version: 1, exported: at, tables })], { type: "application/json" }));
  return Object.values(tables).reduce((n, x) => n + x.length, 0);
}
async function runBackup() {
  const today = tashkentToday();
  let backed_up = 0, files = 0, incomplete = 0, excel = 0;
  const ids = await retryBackup(async () => {
    const { data, error } = await admin.rpc("rp_user_ids");
    if (error || !Array.isArray(data)) throw Error("backup users");
    return data as string[];
  });
  for (const uid of ids) {
    const status = { at: new Date().toISOString(), docs: 0, json: false, excel: false, copied: 0, failed: 0, pending: -1, cleaned: 0, rows: -1 };
    try {
      const { all } = await retryBackup(() => loadUser(uid));
      status.docs = all.length;
      const body = JSON.stringify({ app: "rental-pro", version: 1, exported: status.at, docs: all });
      await putBackup(uid + "/" + today + ".json", new Blob([body], { type: "application/json" }));
      status.json = true;
      backed_up++;
      try {
        await putBackup(uid + "/excel/" + today + ".xlsx", await financeWorkbook(all));
        status.excel = true;
        excel++;
      } catch { console.error("backup workbook failed"); }
      Object.assign(status, await backupFiles(uid));
      try { status.rows = await retryBackup(() => backupTables(uid, today, status.at)); } catch { status.failed++; console.error("backup tables failed"); }
      try { const c = await cleanExports(uid); status.cleaned = c.cleaned; status.failed += c.bad; } catch { status.failed++; console.error("exports cleanup failed"); }
      files += status.copied;
      if (!status.pending && !status.failed && status.excel && status.docs) {
        for (const [folder, ext] of [[uid, ".json"], [uid + "/excel", ".xlsx"], [uid + "/tables", ".json"]]) {
          const old = (await storageFiles("rp-backups", folder, false)).map(f => f.path)
            .filter(p => /^\d{4}-\d{2}-\d{2}$/.test(p.slice(folder.length + 1, -ext.length)) && p.endsWith(ext)).sort().slice(0, -30);
          if (old.length) {
            const { error } = await admin.storage.from("rp-backups").remove(old);
            if (error) throw error;
          }
        }
      }
    } catch { status.failed++; console.error("backup incomplete"); }
    try {
      await putBackup(uid + "/status/" + status.at.replace(/:/g, "-") + ".json", new Blob([JSON.stringify(status)], { type: "application/json" }));
    } catch { status.failed++; console.error("backup status unavailable"); }
    if (!status.json || !status.excel || status.pending || status.failed) incomplete++;
  }
  return { backed_up, files, excel, incomplete };
}
// BACKUP_END
// ---------- чек расмини ўқиш ва таҳлил ----------
//PARSE_START
const MON: Record<string, number> = { "янв": 1, "фев": 2, "мар": 3, "апр": 4, "май": 5, "мая": 5, "июн": 6, "июл": 7, "авг": 8, "сен": 9, "окт": 10, "ноя": 11, "дек": 12, "yan": 1, "fev": 2, "mar": 3, "apr": 4, "may": 5, "avg": 8, "sen": 9, "okt": 10, "noy": 11, "dek": 12 };
function monthNo(w: string): number {
  const x = w.toLowerCase();
  if (x.startsWith("iyun")) return 6;
  if (x.startsWith("iyul")) return 7;
  return MON[x.slice(0, 3)] || 0;
}
// v318: коммунал чекидаги лицевой счёт. Ёрлиғи: «Лицевой счёт», «Л/с», «Шахсий ҳисоб рақам», «Абонент рақами/коди».
const ACC_LBL = "(?:(?:номер\\s+)?лицев[а-я]*\\s*(?:сч[её]т[а-я]*)?|(?<![а-яё])л\\s?\\/\\s?сч?(?![а-яё])|(?:номер|код)\\s+(?:абонента|потребителя|плательщика)|(?:шахсий|shaxsiy)\\s+(?:[ҳх]исоб|hisob)[а-яёўқғҳa-z]*|(?:абонент|abonent|истеъмолчи|iste['’‘ʻ`]?molchi)[а-яёўқғҳa-z]*(?:\\s+(?:[ҳх]исоб|hisob)[а-яёўқғҳa-z]*)?\\s+(?:ра[қк]ам|код|raqam|kod)[а-яёўқғҳa-z]*)";
const accRe = () => new RegExp("(" + ACC_LBL + "[^\\d\\n]{0,30}(?:\\n[^\\d\\n]{0,12})?)(?<!\\d)(\\d{2,6}-\\d{4,10}|\\d{5,14})(?![\\d]|[.,]\\d{2}(?!\\d)|-\\d|[ \\t]?(?:сум(?!м)|сўм|so['’‘ʻ`]?m|uzs))", "gi");
// v323: солиқ чекидаги кадастр рақами (10:01:02:03:04:0005) ва солиқ тўловчининг СТИР ёки ЖШШИР рақами ҳам сумма, вақт ёки тўлов рақами эмас.
const cadRe = () => /(?<![\d:])\d{2}(?:\s?:\s?\d{1,5}){4,9}(?![\d:])/g;
const CAD_LBL = /(?:кадастр|kadastr)[а-яa-z]*[ \t]*(?:номер|ра[қк]ам|raqam)[а-яўқғҳa-z]*[ \t]*[:：№]*/gi; // «номер» сўзи пастдаги суммани тўлов рақамидек кўрсатарди
const TIN_RE = /((?:инн|стир|stir|inn|пинфл|жшшир|jshshir|pinfl)(?![а-яёa-z])[^\d\n]{0,30}(?:\n[^\d\n]{0,12})?)(?<!\d)(?:\d{14}|\d{3}\s?\d{3}\s?\d{3})(?!\d)/gi;
const hideAcc = (t: string) => t.replace(CAD_LBL, " ").replace(cadRe(), " ").replace(TIN_RE, "$1").replace(accRe(), "\n");
type Parsed = { amount: number | null; conf: "high" | "low" | "none"; date: string | null; time: string | null; txn: string | null; card: string | null; provider: string; ok: boolean; bad: boolean; foreign: boolean };
function parseReceipt(raw: string): Parsed {
  // v318: лицевой счёт сумма ҳам, тўлов рақами ҳам эмас (ҳар ой бир хил бўлгани учун кейинги ой чеки «такрор» чиқиб қоларди)
  const text = hideAcc(String(raw || "").replace(/\u00a0/g, " ").replace(/[ \t]+/g, " "));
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
  // вақт: фақат сана ёнидагиси ёки сониялиси. Скриншот тепасидаги телефон соати тўлов вақти эмас
  const DT = "(?:\\d{1,2}[./-]\\d{1,2}[./-]\\d{4}|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}\\s+[A-Za-zА-Яа-яЎўҚқҒғҲҳ']{3,12}\\.?,?\\s+\\d{4})", TM = "([01]?\\d|2[0-3]):([0-5]\\d)(?::[0-5]\\d)?(?!\\d)";
  // чекда бир нечта сана бўлса (Click пастида юклаб олинган вақт ҳам бор), биринчиси олинади
  const t1 = text.match(new RegExp("(" + DT + "(?:\\s*(?:г\\.?|й\\.?|yil|йил))?[\\s,;|·•в-]{0,6})" + TM)), t2 = text.match(new RegExp("(?<!\\d)" + TM + "[\\s,;|·•]{0,6}" + DT));
  const at = t1 && t2 && t2.index! < t1.index! && t2.index! + t2[0].length <= t1.index! ? t2 : t1 ? t1 : t2;
  const tm = at === t1 && t1 ? [t1[0], t1[2], t1[3]] : at || text.match(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d):[0-5]\d(?!\d)/);
  const time = tm ? `${pad(+tm[1])}:${tm[2]}` : null;
  // бегона валюта
  const foreign = /\b(usd|eur|rub)\b|\$|€|₽/.test(low) && !/(сум|сўм|so'm|so‘m|som|uzs)/.test(low);
  // сумма номзодлари
  const masked = text
    .replace(/\+?998[\d \-()]{9,14}/g, " ")
    // карта рақами (9860 16•••••• 7322, 5614 68.. ...• 8071, 561468******2604), узун тўлов рақами ва «9 dekabr 2026» сумма эмас
    .replace(/(?<!\d)\d{4}\s?\d{2}\s?(?:[*•·xX×]|\.{2,})[\s.*•·xX×]*(?:\d{4}(?!\d))?/g, " # ")
    .replace(/(?<!\d)\d{4} \d{4} \d{4} \d{4}(?!\d)/g, " # ")
    .replace(/[0-9A-Za-z]{4,}(?:-[0-9A-Za-z]{2,}){2,}-?(?:\s[0-9a-f]{6,}(?![0-9A-Za-z]))?/g, " # ")
    .replace(/\d{1,2}\s+([A-Za-zА-Яа-яЎўҚқҒғҲҳ']{3,12})\.?,?\s+\d{4}(?!\d)/g, (a, w) => monthNo(w) ? " " : a)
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
    if (!digits || digits.length > 9) continue;
    const v = +digits;
    if (v < 1000) continue;
    const before = masked.slice(Math.max(0, idx - 36), idx).toLowerCase();
    const after = masked.slice(idx + mm[0].length, idx + mm[0].length + 10).toLowerCase();
    if (/(комисси|komissiya|fee)[^\d]{0,12}$/.test(before)) continue; // комиссия тўлов суммаси эмас
    let score = 0;
    if (/(сумм|summa|итого|jami|всего|amount|перевод|o'tkazma|оплат|списан|тўлов|to'lov|tolov|платеж|платёж|к оплате)/.test(before)) score += 5;
    if (/(сум|сўм|so'm|so‘m|som|uzs)/.test(after)) score += 4;
    if (/(комисси|komissiya|fee|баланс|balans|остаток|qoldiq|кэшбэк|кешбэк|cashback|№|id\b|номер|чек|карт[аы]?\b)/.test(before)) score -= 6;
    if (/(задолж|долг|[қк]арз|qarz)[^\d\n]{0,14}\n?[^\d\n]{0,4}$/.test(before)) score -= 6; // қарз қолдиғи тўланган сумма эмас
    if (dec && !/^0+$/.test(dec) && dec.length === 2 && v < 100000 && score < 5) score -= 1;
    cands.push({ v, score });
  }
  cands.sort((a, b) => b.score - a.score || b.v - a.v);
  const top = cands[0];
  const amount = top && !foreign ? top.v : null;
  const conf: Parsed["conf"] = !top || foreign ? "none" : top.score >= 4 ? "high" : "low";
  // тўлов рақами
  let txn: string | null = null;
  const LBL = /(?:\bid\b|№|\bno\b|номер|raqam\w*|транзакци[а-я]*|tranzaksiya\w*|чек[аи]?|chek|check|квитанци[а-я]*)(?:[\s:№#.]*[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ'’]+(?![A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ0-9'’-])){0,2}[\s:№#.]*([A-Za-z0-9][A-Za-z0-9-]{5,})(?![A-Za-z0-9*•·×-])/gi;
  for (const mm of text.matchAll(LBL)) {
    if (!/\d/.test(mm[1])) continue;
    txn = mm[1];
    // узун рақам икки қаторга бўлинган бўлса, давомини қўшамиз
    if (/^[0-9a-z]+(-[0-9a-z]*){2,}$/i.test(txn)) {
      const rest = text.slice((mm.index || 0) + mm[0].length).match(/^\s+([0-9a-z]{4,})(?![0-9A-Za-zА-Яа-я-])/);
      if (rest && /\d/.test(rest[1]) && (txn + rest[1]).replace(/-/g, "").length <= 32) txn += rest[1];
    }
    txn = txn.replace(/-+$/, "").toUpperCase();
    break;
  }
  const cm = text.match(/(?:[*•·xX×]{2,}|карт\w*|karta\w*)\s*[:\-]?\s*(\d{4})\b/i) || text.match(/\*+\s?(\d{4})\b/);
  const card = cm ? cm[1] : null;
  // «Время проведения» — ҳолат ёзуви эмас, шунинг учун «проведен(ия)» ҳисобланмайди
  const ok = /(?<!не\s?)успешн|muvaffaqiyat(?!siz)|(?<!не\s)выполнен(?!и)|(?<!не\s)оплачен|тўланган|to'langan|tolangan|(?<!un)success|completed|исполнен|принят|проведен(?!и)|зачислен|тўланди|to['’‘ʻ`]?landi|o['’‘ʻ`]?tkazildi/.test(low);
  const bad = /ошибк|не\s?успешн|muvaffaqiyatsiz|не выполнен|не проведен|не оплачен|отклон|отмен|xato|bekor|fail|declin|cancel|в обработке|ожида|kutil|pending/.test(low);
  return { amount, conf, date, time, txn, card, provider, ok, bad, foreign };
}
// икки чекнинг тўлов рақами: бир хилми? OCR l/1/i ва o/0 ни адаштириши, рақамнинг бир қисмини ўқиши мумкин
function txnRel(a: string | null, b: string | null): "same" | "diff" | "unk" {
  const n = (t: string | null) => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "").replace(/[li]/g, "1").replace(/o/g, "0");
  const x = n(a), y = n(b);
  if (!x || !y) return "unk";
  if (x === y) return "same";
  if (/^\d+$/.test(x) && /^\d+$/.test(y)) return "diff";
  if (Math.min(x.length, y.length) < 12) return "unk";
  if (x.includes(y) || y.includes(x)) return "same";
  if (x.length === y.length && [...x].filter((c, i) => c !== y[i]).length <= 3) return "same";
  return "unk";
}
type Key = { amount: number | null; date: string | null; time: string | null; txn: string | null };
// "same" — аниқ шу чекнинг ўзи; "maybe" — сумма ва сана бир хил, лекин вақт ё рақам ўқилмаган; "" — бошқа чек
function sameReceipt(a: Key, b: Key): "same" | "maybe" | "" {
  const rel = txnRel(a.txn, b.txn);
  if (rel === "same") return "same";
  if (rel === "diff" || !a.amount || a.amount !== b.amount || !a.date || a.date !== b.date) return "";
  if (a.time && b.time) return a.time === b.time ? "same" : "";
  return "maybe";
}
const FINE_RE = /jarima|жарима|штраф|постановлени|qoidabuzar|[кқ]оидабузар/i;
// чек эмас: тўлов сўзи йўқ ёки жарима қарори
function notReceipt(text: string, P: Parsed): "" | "empty" | "fine" | "other" {
  if (!text.trim()) return "empty";
  if (FINE_RE.test(text) && !P.provider) return "fine";
  if (!P.provider && P.conf !== "high" && (!PAY_RE.test(text) || (!P.ok && !P.bad && !P.date))) return "other";
  return "";
}
// Пул ўтказмаси чеки: валюта, қабул қилувчи, унинг картаси, ҳолати ва пул йўналиши. Фақат расмдаги ёзув: пул ўтганини исботламайди.
type Transfer = { currency: string; toName: string; toCard: string; fromCard: string; state: "ok" | "bad" | "unknown"; dir: "out" | "in" | "unknown" };
function parseTransfer(text: string, P: Parsed): Transfer {
  const low = text.toLowerCase();
  const TO = "(?:получател[ьяю]|кому|[қк]абул\\s?[қк]илувчи(?:нинг)?|qabul\\s?qiluvchi(?:ning)?|oluvchi|recipient)", FROM = "(?:отправител[ьяю]|источник|списания|юборувчи|yuboruvchi|jo['’‘`]?natuvchi|sender)";
  const cardAfter = (L: string) => {
    for (const m of text.matchAll(new RegExp(L + "(?![а-яa-z])[^\\n]{0,40}\\n?[^\\n]{0,40}", "gi"))) {
      const c = m[0].match(/(?:\d{4}[\d\s]{0,4}|[*•·xX×])[*•·xX×.\s]{2,}(\d{4})(?!\d)/) || m[0].match(/(?<!\d)\d{4}\s?\d{4}\s?\d{4}\s?(\d{4})(?!\d)/);
      if (c) return c[1];
    }
    return "";
  };
  let toName = "";
  for (const m of text.matchAll(new RegExp(TO + "(?![а-яa-z])[ \\t]*[:：]?[ \\t]*\\n?[ \\t]*([A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ][^\\n\\d*•:]{2,40})", "gi"))) {
    const v = m[1].trim().replace(/[\s.,]+$/, "");
    if (v.length >= 3 && !/карт|karta|card|сч[её]т|hisob|банк|bank|сумм|summa|дата|sana|статус|комисс|вид |тип /i.test(v)) { toName = v.slice(0, 60); break; }
  }
  const currency = P.foreign ? (/eur|€/.test(low) ? "EUR" : /rub|₽/.test(low) ? "RUB" : "USD") : "UZS";
  const inn = /пополнени|поступлени|вам перев[её]л|зачислен[ао]? на|получен перевод|кирим|kirim|tushum/.test(low), out = /перевод|списан|отправ|o['’‘ʻ`]?tkazma|ўтказма|чиқим|chiqim|perevod/.test(low);
  return { currency, toName, toCard: cardAfter(TO), fromCard: cardAfter(FROM), state: P.bad && !P.ok ? "bad" : P.ok && !P.bad ? "ok" : "unknown", dir: inn && !/списан|отправител|chiqim|чиқим/.test(low) ? "in" : out ? "out" : "unknown" };
}
// Паспорт, гувоҳнома, техпаспорт, полис: ичида сумма бўлса ҳам чек эмас
const ID_DOC_RE = /<<<|паспорт|pasport|passport|гувоҳнома|guvohnoma|водительск|driving\s?licen|свидетельств[оа] о регистрац|qayd etish|шасси|shassi|\bvin\b|страхов(?:ой|ая)|полис|polis|sug['’‘ʻ`]?urta|суғурта|ишончнома|ishonchnoma|доверенност|шартнома\s*№|постановлени|jarima|жарима|штраф/i;
// Файл қилиб юборилган нарса чекми? Номига эмас, ичидаги ёзувга қаралади: сумма ҳам, тўлов белгиси ҳам бўлиши шарт.
function isPayDoc(text: string, P: Parsed): boolean {
  if (!text.trim() || !(P.amount! > 0)) return false;
  if (ID_DOC_RE.test(text) && !(P.provider && P.ok && P.txn && !/<<</.test(text))) return false;
  return notReceipt(text, P) === "" && PAY_RE.test(text) && (P.ok || P.bad || !!P.txn || !!P.provider);
}
// v314: чек нима учун тўланган. Сўралмайди: ёзувидан ўзи аниқланади, ноаниқ бўлса «Бошқа тўлов», одам тугма билан ўзгартиради.
const KINDS: Record<string, string> = { pul: "Инвесторга пул", dav: "Давлат хизмати", not: "Нотариус / ишончнома", sug: "Суғурта", jar: "Жарима", qur: "Қурилиш моллари", kom: "Коммунал", bsh: "Бошқа тўлов" };
const KIND_RE: [string, RegExp][] = [
  ["jar", /штраф|жарима|jarima|постановлени|[қк]оида\s?бузар|qoida\s?buzar|[ҳх]у[қк]у[қк]бузар|huquqbuzar|йўл\s+[ҳх]аракати|yo['’‘ʻ`]?l\s+harakati|safe\s?road|(?<![а-яёўқғҳa-z])(?:гаи|gai|гибдд|губдд|gubdd|й[ҳх]хбб|yhxbb|й[ҳх]хх|yhxx|миб|mib|мжтк|mjtk)(?![а-яёўқғҳa-z])/i],
  ["sug", /страхов|strax|осаго|osago|каско|kasko|sug['’‘ʻ`]?urta|су[ғг]урта/i],
  ["not", /нотариус|нотариал|notarius|notarial|ишончнома|ishonchnoma|доверенност/i],
  ["kom", /коммунал|kommunal|электр(?:о?энерг|ическ|\s?сет|\s?тармо)|elektr\s?(?:energ|tarmo|ta['’‘ʻ`]?min)|[ҳх]удуд(?:ий)?\s?(?:газ|электр)|hudud(?:iy)?\s?(?:gaz|elektr)|сувоқава|сув\s?о[қк]ова|suv\s?oqova|suvoqava|suv\s?ta['’‘ʻ`]?minot|сув\s?таъминот|газоснабж|водоснабж|водоканал|газ\s?таъминот|gaz\s?ta['’‘ʻ`]?minot|табиий\s?газ|tabiiy\s?gaz|природн[а-я]*\s?газ|питьев[а-я]*\s?вод|ичимлик\s?сув|ichimlik\s?suv|иссиқлик|issiqlik|теплоснабж|теплоэнерг|чиқинди|chiqindi|мусор|тоза\s?ҳудуд|toza\s?hudud|махсустранс|maxsustrans|домофон|domofon|(?<![а-яa-z])(?:тсж|тчсж|хужмш)(?![а-яa-z])|управляющ[а-я]*\s+компани|бошқарув\s+компания|boshqaruv\s+kompaniya/i],
  ["dav", /госуслуг|госпошлин|my\.?gov|davlat\s+(?:xizmat|boji)|давлат\s+(?:хизмат|божи)|налог|soliq|солиқ|бюджет|byudjet|казначейств|g['’‘ʻ`]?aznachilik|ғазначилик|munis|мунис/i],
  ["qur", /қурилиш|курилиш|qurilish|строй|stroy|строител|цемент|sement|cement|ғишт|кирпич|g['’‘ʻ`]isht|бетон|beton|арматур|armatura|бўёқ|шифер/i],
];
// v318, v323: қайси коммунал хизмат. Иловадаги квартира майдонлари (UTILS) билан бирга ўзгартирилади. Солиқ йилга тўланади (year), қолгани ойга.
const UTIL: Record<string, string> = { svet: "Свет", gaz: "Газ", suv: "Сув", chiq: "Чиқинди", issiq: "Иссиқлик", nalog: "Солиқ", oth: "Бошқа коммунал" };
const UTIL_F: Record<string, string> = { svet: "accSvet", gaz: "accGaz", suv: "accSuv", chiq: "accChiq", issiq: "accIssiq", nalog: "accNalog", oth: "accOth" };
const UTIL_RE: [string, RegExp][] = [
  ["issiq", /иссиқлик|issiqlik|теплоснабж|теплоэнерг|отоплени/i],
  ["chiq", /чиқинди|chiqindi|мусор|тоза\s?ҳудуд|toza\s?hudud|махсустранс|maxsustrans/i],
  ["svet", /электр(?!он)|elektr(?!on)|(?<![а-яa-z])(?:свет|svet)(?![а-яa-z])/i],
  ["gaz", /[ҳх]удудгаз|hududgaz|газоснабж|(?<![а-яёўқғҳa-z])(?:газ|gaz)(?![а-яёўқғҳ]*(?:ета|pay))/i],
  ["suv", /сувоқава|suvoqava|водоснабж|водоканал|(?<![а-яёўқғҳa-z])(?:сув|suv|вода|воды|voda)/i],
];
// Уйнинг солиғи (мол-мулк, ер). «Солиқ тўловчи», soliq.uz ва ҚҚС ёзуви ҳар қандай чекда бўлади: улар солиқ тўлови эмас. Даромад, транспорт ва бошқа солиқлар уйники эмас.
function taxOf(t: string): "" | "home" | "any" {
  const x = String(t || "").replace(/(?:[a-z]+\.)*soliq\.uz\S*/gi, " ").replace(/солиқ\s+т[ўу]ловчи[а-яўқғҳ]*|soliq\s+to['’‘ʻ`]?lovchi[a-z]*|налогоплательщик[а-я]*/gi, " ");
  if (!/(?<![а-яё])налог(?!ов[а-я]*\s+(?:комитет|инспекц|орган|служб))|soli[qg]|соли[қкғг]/i.test(x)) return "";
  if (/имуществ|недвижимост|земельн|на\s+земл|мол[\s-]*мулк|mol[\s-]*mulk|(?<![а-яўқғҳ])ер\s+соли|(?<![a-z])yer\s+soli|кадастр|kadastr|(?<![а-яўқғҳ])уй(?:нинг)?\s+соли|(?<![a-z])uy(?:ning)?\s+soli/i.test(x)) return "home";
  return /подоходн|доход|даромад|daromad|(?<![а-яё])ндс|ққс|qqs|транспорт|transport|оборот|айланма|aylanma|социальн|ижтимоий|ijtimoiy|самозанят|прибыл|фойда\s+соли|foyda\s+soli|госпошлин/i.test(x) ? "" : "any";
}
const utilOf = (t: string) => { const x = taxOf(t); return x === "home" ? "nalog" : UTIL_RE.find(([, re]) => re.test(t))?.[0] || (x ? "nalog" : ""); };
// Солиқ қайси йил учун: чекда «за 2026 год», «2026 йил учун» деб ёзилган бўлса ўша, бўлмаса тўланган йил
function taxYear(t: string, date: string | null): string {
  const y = String(date || tashkentToday()).slice(0, 4), m = String(t || "").match(/(?<![а-яё])за\s+(20\d{2})(?!\d)|(?<![\d.\/-])(20\d{2})\s*-?\s*(?:йил|yil)[а-яa-z]*\s+(?:учун|uchun)/i), v = m?.[1] || m?.[2] || y;
  return Math.abs(+v - +y) <= 1 ? v : y;
}
// Қайси иловадан тўлангани, фақат карточкада кўрсатиш учун. Илова номи танилмаса ҳам чек ўқилади.
const APPS: [string, RegExp][] = [["Payme", /payme|пейме/i], ["Click", /(?<![a-z])click|клик/i], ["Uzum", /uzum|узум/i], ["Paynet", /paynet|пайнет/i], ["Xazna", /(?<![a-z])(?:xazna|g['’‘ʻ`]?azna)(?!chi)|(?<![а-яўқғҳ])[хғ]азна(?!чи)/i], ["Alif", /(?<![a-z])alif/i], ["Anorbank", /anor\s?bank/i], ["TBC", /(?<![a-z])tbc/i], ["Oson", /(?<![a-z])oson(?![a-z])/i], ["Beepul", /beepul/i], ["Humans", /(?<![a-z])humans/i], ["Munis", /munis|мунис/i], ["Apelsin", /apelsin/i], ["Zoomrad", /zoomrad/i], ["Hamkorbank", /hamkor/i], ["Ipak Yo'li", /ipak\s?yo/i], ["MyGov", /my\.?gov/i]];
const appOf = (t: string) => APPS.find(([, re]) => re.test(t))?.[0] || "";
type AccHit = { id: string; util: string; acc: string };
// v321 (эга, 24.12): «Асака 1», «Асака 2» битта уйнинг хоналари. Лицевой счёт ҳам, коммунал тўлов ҳам уйга битта. Иловадаги houseName билан бир хил: бирга ўзгартирилади.
const houseName = (n: unknown) => { const t = String(n ?? "").trim(); return t.replace(/[\s№#-]+\d+$/, "").trim() || t; };
const houseKey = (n: unknown) => houseName(n).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");
// v323: изоҳда уй номи ёзилган бўлса («асака солиқ», «glinka svet», «8 mart gaz»), ўша уй. Кирилл ва лотин бир хил ўқилади, хона рақами аҳамиятсиз.
const LAT: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "k", л: "l", м: "m", н: "n", о: "o", ў: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ҳ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya" };
const words = (t: unknown) => (String(t ?? "").toLowerCase().replace(/['’‘ʻ`]/g, "").replace(/[а-яёўқғҳ]/g, (c) => LAT[c] ?? c).replace(/q/g, "k").replace(/x/g, "h").replace(/o/g, "a").match(/\d+|[a-z]+/g) || []) as string[];
function noteHomes(note: string, H: { id: string; name: string }[]): string[] {
  const W = words(note);
  return H.filter((h) => {
    const N = words(houseName(h.name)); if (!N.some((x) => /[a-z]{3}/.test(x))) return false;
    return W.some((_, i) => N.every((x, k) => { const w = W[i + k] || ""; if (/^\d/.test(x)) return w === x; const st = x.length >= 5 ? x.replace(/[aeiu]+$/, "") : x; return w.startsWith(st) && w.length <= st.length + 5 && !/bank/.test(w.slice(st.length)); }));
  }).map((h) => String(h.id));
}
// Чекдаги лицевой счёт бўйича уй. Рақам тўлиқ мос келиши шарт; баъзи чеклар туман кодисиз (ёки код билан) чиқаради, шунда камида 7 та охирги сон мос бўлсин.
// Бир нечта уйга мос келса, ҳаммаси қайтади ва одам танлайди: бот тахмин қилмайди.
// deno-lint-ignore no-explicit-any
function matchAcc(text: string, P: any[]): { hits: AccHit[]; read: string; cad: string; masked: string } {
  const T = String(text || "").replace(/\u00a0/g, " "), dg = (x: unknown) => String(x ?? "").replace(/\D/g, ""), z = (x: string) => x.replace(/^0+/, "");
  const lab = [...T.matchAll(accRe())].map((m) => dg(m[2])), hits: AccHit[] = [], cad = [...T.matchAll(cadRe())].map((m) => dg(m[0]));
  let masked = hideAcc(T);
  const same = (a: string, b: string) => z(a) === z(b) || (Math.min(z(a).length, z(b).length) >= 7 && (a.endsWith(z(b)) || b.endsWith(z(a))));
  for (const p of P) for (const [util, f] of Object.entries(UTIL_F)) {
    const acc = dg(p[f]); if (z(acc).length < 5) continue;
    const tax = util === "nalog"; // кадастр рақами тўлиқ мос келиши шарт: охирги сонлари қўшни уйларда ҳам бир хил бўлади
    let ok = tax ? [...cad, ...lab].some((x) => z(x) === z(acc)) : lab.some((x) => same(x, acc));
    if (!ok && z(acc).length >= 7) { // ёрлиқсиз: рақамнинг ўзи матнда алоҳида турибдими
      const re = new RegExp("(?<![\\d*•·xX×+])0*" + z(acc).split("").join(tax ? "[ :./-]{0,3}" : "[ -]?") + "(?!\\d|[.,]\\d{2}(?!\\d)|[ \\t]?(?:сум(?!м)|сўм|so['’‘ʻ`]?m|uzs))", "gi");
      if (re.test(masked)) { ok = true; masked = masked.replace(re, "…"); }
    }
    if (ok) hits.push({ id: String(p.id), util, acc });
  }
  return { hits, read: lab[0] || "", cad: cad[0] || "", masked };
}
const kindIn = (t: string) => { const k = KIND_RE.find(([, re]) => re.test(t))?.[0] || ""; return k === "dav" && taxOf(t) ? "kom" : k; };
function payKind(text: string, R: Transfer, note: string): string {
  return kindIn(note) || (R.toCard ? "pul" : kindIn(text) || (/перевод на карту|p2p|kartaga|картага/i.test(text) ? "pul" : "bsh"));
}
// Чекдаги «услуга / назначение»: узун рақамлар (шахсий рақам, ҳисоб рақами) сақланмайди.
function payFor(text: string): string {
  const m = text.match(/(?:назначение(?:\s+платежа)?|наименование услуги|услуга|поставщик|мерчант|тўлов мақсади|to['’‘ʻ`]?lov maqsadi|хизмат(?:\s+тури)?|xizmat(?:\s+turi)?)[ \t]*[:：]?[ \t]*\n?[ \t]*([^\n]{3,80})/i);
  return (m?.[1] || "").replace(/\d[\d\s-]{4,}\d/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
}
// Тўланган хизмат чеки (жарима ёки давлат хизмати ҳам): ичида «штраф» бор деб ҳужжатга айланиб қолмасин. Ҳали тўланмаган жарима экрани эса чек эмас.
function isPaidService(text: string, P: Parsed): boolean {
  return P.amount! > 0 && P.ok && !P.bad && !!P.date && !!(P.txn || P.provider || appOf(text)) && !!kindIn(text) && !/<<|паспорт|pasport|passport|гувоҳнома|guvohnoma|полис|polis/i.test(text)
    && !/to['’‘ʻ`]?lanmagan|тўланмаган|не ?оплачен|сформировано постановление|скидка\s*50|50\s?%\s*(?:chegirma|чегирма)/i.test(text) && /квитанц|kvitan|чек|chek|оплат|оплач|плат[её]ж|тўлов|тўлан|to['’‘ʻ`]?l[oa][vn]/i.test(text);
}
//PARSE_END

async function ocrText(bytes: Uint8Array, name: string, type: string, engine = "2", wait = 40000): Promise<{ text: string; err: string }> {
  const key = Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld";
  const ext = /pdf/.test(type) ? "pdf" : /png/.test(type) ? "png" : "jpg";
  const fd = new FormData();
  fd.append("apikey", key); fd.append("OCREngine", engine); if (engine === "1") fd.append("language", "rus"); fd.append("scale", "true"); fd.append("isOverlayRequired", "false"); fd.append("filetype", ext);
  fd.append("file", new Blob([bytes], { type: type || "image/jpeg" }), name || `check.${ext}`);
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), wait);
  try {
    const r = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (j.IsErroredOnProcessing || !j.ParsedResults) return { text: "", err: String(Array.isArray(j.ErrorMessage) ? j.ErrorMessage.join("; ") : j.ErrorMessage || j.error || `OCR хатоси (${r.status})`) };
    return { text: (j.ParsedResults as { ParsedText: string }[]).map((x) => x.ParsedText).join("\n"), err: "" };
  } catch (e) { return { text: "", err: hideTok(String(e)) }; } finally { clearTimeout(to); }
}
// чекни диққат билан ўқиш: биринчи ўқишда сумма, сана ёки «успешно» аниқ чиқмаса, бошқа усулда иккинчи марта ўқилади.
// Икки ўқишда сумма ҳар хил чиқса, сумма «ишончсиз» бўлади (clash).
// rp: навбатда аллақачон ўқилган матн (44-иш): биринчи ўқиш такрорланмайди. Катта файлда иккинчи матн ҳам ўшандан олинади.
async function readReceipt(bytes: Uint8Array, name: string, type: string, rp?: Doc) {
  const a = typeof rp?.t2 === "string" ? { text: rp.t2 as string, err: "" } : await ocrText(bytes, name, type), P = parseReceipt(a.text);
  if (P.conf === "high" && P.date && P.ok && !P.bad) return { P, text: a.text, err: "", clash: 0 };
  const b = bytes.length > 1000000 ? { text: String(rp?.t1 || ""), err: "" } : await ocrText(bytes, name, type, "1", 15000), Q = parseReceipt(b.text);
  if (b.err || !b.text.trim()) return { P, text: a.text, err: a.text.trim() ? "" : a.err, clash: 0 };
  if (!a.text.trim()) return { P: Q, text: b.text, err: "", clash: 0 };
  const M: Parsed = { ...P, date: P.date || Q.date, time: P.time || (!P.date || P.date === Q.date ? Q.time : null), txn: P.txn || Q.txn, card: P.card || Q.card, provider: P.provider || Q.provider, ok: P.ok || Q.ok, bad: P.bad || Q.bad };
  let clash = 0;
  if (Q.conf === "high" && P.conf !== "high") { M.amount = Q.amount; M.conf = "high"; M.foreign = Q.foreign; }
  else if (Q.conf === "high" && P.conf === "high" && Q.amount !== P.amount) { M.conf = "low"; clash = Q.amount || 0; }
  return { P: M, text: a.text + "\n" + b.text, err: "", clash };
}


// deno-lint-ignore no-explicit-any
async function notifyOwners(text: string, kb?: any) {
  const { data } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner");
  for (const o of data || []) await tg("sendMessage", { chat_id: o.tg_id, text, parse_mode: "HTML", ...(kb ? { reply_markup: kb } : {}) });
}
// v323 (эга, 24.12): огоҳлантиришлар эгадан ташқари rp_config «gps_alert_to» даги одамларга ҳам боради (Бекзод). GPS хабарлари ҳам шу рўйхатдан.
// Тугмали хабарлар (чекни тасдиқлаш, рақамни тасдиқлаш) ва техник хатолар фақат эгада. Рўйхатдан фақат рухсати борлар олинади.
async function directReceiptPrivacy(): Promise<boolean> {
  const r=await admin.from("rp_config").select("value").eq("key","bot_direct_receipt_draft").maybeSingle();
  return !r.error && r.data?.value==="draft";
}
async function receiptRawReviewers(owner:string):Promise<string[]> {
  if(await directReceiptPrivacy()) return (await receiptApprovers())||[];
  return await alertChats(owner);
}
async function alertChats(owner: string): Promise<string[]> {
  if ((await allowedRow(owner))?.role !== "owner") return [owner];
  const extra = String((await admin.from("rp_config").select("value").eq("key", "gps_alert_to").maybeSingle()).data?.value || "").split(/[,\s]+/).filter((x) => /^\d+$/.test(x));
  const out = [owner];
  for (const id of extra) if (!out.includes(id) && await allowedRow(id)) out.push(id);
  return out;
}
async function sha256(b: Uint8Array) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  return [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Чек ёзуви файли сақланганидан кейингина қўшилади (#155). Сақланмаса, ёзув ҳам, тўлов ҳам бўлмайди.
const RECEIPT_SAVE_RETRY = "⚠️ Чек файлини сақлаб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг.";
async function saveReceiptFile(uid: string, id: string, ext: string, bytes: Uint8Array, mime: string): Promise<boolean> {
  try {
    const S = admin.storage.from("rp-files"), path = `${uid}/receipts/${id}.${ext}`, up = await S.upload(path, bytes, { contentType: mime, upsert: true });
    if (up?.error) { console.error("receipt file", hideTok(String((up.error as { message?: string }).message || "")).slice(0, 200)); return false; }
    // Сақлангани қайта текширилади. Маълумот олиб бўлмаса юклаш жавобига ишонилади, ҳажми бошқача бўлса сақланмаган деб олинади.
    // deno-lint-ignore no-explicit-any
    const i = await (S as any).info?.(path).catch(() => null), size = i?.data?.size;
    return typeof size !== "number" || size === bytes.length;
  } catch { return false; }
}
const STATUS_UZ: Record<string, string> = { error: "САҚЛАНМАГАН (хато, қайта уриниш керак)", pending: "ҳали кўрилмаган (кутилмоқда)", approved: "ТАСДИҚЛАНГАН", rejected: "РАД ЭТИЛГАН" };
const RESEND = "🔴🔴🔴 <b>ҚАЙТА ЮБОРИЛГАН ЧЕК!</b> 🔴🔴🔴";
// ижарачи шу чекни яна юборди: катта қизил огоҳлантириш
// deno-lint-ignore no-explicit-any
async function resendAlert(orig: Record<string, any>, fid: string, mime: string, who = "") {
  const owner = await ownerChat(orig.user_id);
  if (!owner) return;
  const u = await loadUser(orig.user_id);
  const t = targetsFor(u, tashkentToday(), null).find((x) => x.key === orig.contract_id);
  const cap = `${RESEND}\n<b>ИЖАРАЧИ ШУ ЧЕКНИ ЯНА ЮБОРДИ!</b>\n👤 ${who || `${esc(t?.tenant || "Ижарачи")} · ${esc(t?.place || "")}`}\nСумма: <b>${orig.amount != null ? money(Number(orig.amount)) + " сўм" : "ўқилмаган"}</b>${orig.paid_date ? "\nСана: " + dmy(orig.paid_date) + (orig.paid_time ? " " + orig.paid_time : "") : ""}\nАввал юборилган: ${orig.created_at ? dmy(new Date(Date.parse(orig.created_at) + 5 * 3600e3).toISOString()) : "—"}\nАввалги ҳолати: <b>${STATUS_UZ[orig.status] || orig.status}</b>\n\nЯнги тўлов ёзилмади.`.slice(0, 1020);
  for (const to of await receiptRawReviewers(owner)) {
    if (/pdf/.test(mime)) await tg("sendDocument", { chat_id: to, document: fid, caption: cap, parse_mode: "HTML" });
    else await tg("sendPhoto", { chat_id: to, photo: fid, caption: cap, parse_mode: "HTML" });
  }
}

// ---------- ижарачи чеки: қабул қилиш, текширувга юбориш ----------
type Tgt = { key: string; kind: "c" | "r"; id: string; tenant: string; place: string; debt: number; days: number; next?: string; left: number; doc: Doc };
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
const rtotal = (r: Doc, today: string) => { const t = rtotal0(r, today); return !r.daily || r.from > today ? t : Math.max(0, t - pauseLess(r, r.end ? new Date(Date.parse(r.end + "T00:00:00Z") - 864e5).toISOString().slice(0, 10) : today)); };
const rtotal0 = (r: Doc, today: string) => { if (!r.daily) return +r.total || 0; if (r.from > today) return 0; const n = Math.round((Date.parse(r.end || today) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1); const L: string[] | null = Array.isArray(r.offDates) && r.offDates.length ? r.offDates : null; const last = r.end ? new Date(Date.parse(r.end + "T00:00:00Z") - 864e5).toISOString().slice(0, 10) : today; const off = L ? new Set(L.filter((d) => d >= r.from && d <= last)).size : autoOff(n, offD(r)); return Math.max(0, n - off) * r.daily - d2Less(r, today, n, off, L, last, offD(r)); };
// квартира қарзи $ да, чек эса сўмда: солиштириш учун чек кунги курс билан сўмга ўтади
const inSom = (t: Tgt, u: { settings: Doc }) => t.kind === "c" ? Math.round(t.debt * rateOn(u.settings, tashkentToday())) : t.debt;
// Тўлов кунининг Марказий банк курси: иловада сақлангани, бўлмаса cbu.uz, у ҳам бўлмаса энг яқин олдинги кун (exact=false)
async function dayRate(st: Doc, d: string): Promise<{ r: number; exact: boolean }> {
  if (+st?.["rate-" + d]?.rate > 0) return { r: +st["rate-" + d].rate, exact: true };
  try {
    const j = await (await fetch(`https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/${d}/`, { signal: AbortSignal.timeout(6000) })).json();
    const r = +j?.[0]?.Rate; if (r > 0) return { r, exact: true };
  } catch (e) { console.error("cbu", d, String(e)); }
  return { r: rateOn(st, d), exact: false };
}
function targetsFor(u: Awaited<ReturnType<typeof loadUser>>, today: string, phones: string[] | null): Tgt[] {
  const out: Tgt[] = [];
  for (const r of brief(u, today).rows) if (!phones || allPhones(r.c).some((p) => phones.includes(last9(p)))) out.push({ key: String(r.c.id), kind: "c", id: String(r.c.id), tenant: r.c.tenant, place: r.place, debt: r.s.debt, days: r.s.days, next: r.s.next, left: r.s.left, doc: r.c });
  for (const r of u.rentals) {
    const dr = u.drivers.find((d) => d.id === r.driver);
    if (phones && ![last9(r.phone), last9(dr?.phone)].some((x) => x.length === 9 && phones.includes(x))) continue;
    const paid = u.ops.filter((o) => o.rental === r.id && rentPayment(o)).reduce((a, o) => a + (+o.amount || 0), 0);
    const v = u.vehicles.find((x) => x.id === r.vehicle);
    const debt = Math.max(0, rtotal(r, today) - paid);
    out.push({ key: "r:" + r.id, kind: "r", id: String(r.id), tenant: r.tenant, place: v ? `${v.name} ${v.plate || ""}`.trim() : "Авто", debt, days: 0, left: debt > 0 ? 0 : rdailyNow(r, today), doc: r });
  }
  return out;
}
// v303: биз тўлаб берган жарима бўйича ҳайдовчининг қолган қарзи (илова ва rp-hook2 билан бир хил)
// Эга танлади (23.12): тўланмаган жарима қарзда ҳозир тўланадиган чегирмали сумма билан туради (иловадаги fineNow билан бир хил): 1–15 кун 50%, 16–30 кун 70%, кейин 100%
// v332 (эга 29.12): иловадаги fineNow билан бир хил: sysAt (PDF'даги «тизимга келиб тушган вақти») + 15/30 сутка, бўлмаса қарор санаси + 15/30 кун
const finePay = (f: Doc, T: string) => {
  const D = 864e5, base = Math.round(+f.amount || 0), d0 = Date.parse((f.date || T) + "T00:00:00+05:00"), s = f.sysAt ? Date.parse(f.sysAt) : NaN, an = !isNaN(s) ? s : isNaN(d0) ? NaN : d0 + D - 1000;
  const now = !isNaN(s) && T === new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10) ? Date.now() : Date.parse(T + "T00:00:00+05:00");
  return Math.round(base * (isNaN(an) || now < an + 15 * D ? 50 : now < an + 30 * D ? 70 : 100) / 100);
};
const fineOwe = (f: Doc, ops: Doc[]) => !f.paid || f.payer !== "owner" ? 0 : Math.max(0, (+f.paidAmount || 0) - ops.filter((o) => !o.void && o.fine === f.id && o.kind === "in" && o.type !== "Депозит").reduce((a, o) => a + (+o.amount || 0), 0));
const nrm = (t: unknown) => String(t ?? "").toLowerCase().replace(/[^a-zа-яёўқғҳ0-9]/gi, "");
// Ҳайдовчининг умумий ҳисоби: ҳамма ижараси + тўланмаган жарималар − тўловлари. rp-hook2 даги «💰 Баланс» билан айнан бир хил (тест солиштиради).
function driverDebt(u: Awaited<ReturnType<typeof loadUser>>, today: string, phones: string[], row: Tgt) {
  const ph = (t: unknown) => last9(t).length === 9 && phones.includes(last9(t));
  const D = u.drivers.filter((d) => ph(d.phone) || (row.doc.driver && d.id === row.doc.driver));
  const dIds = new Set(D.map((d) => d.id)), names = new Set(D.map((d) => nrm(d.name)));
  const R = u.rentals.filter((r) => r.id === row.id || dIds.has(r.driver) || ph(r.phone) || (!r.driver && names.has(nrm(r.tenant))));
  const ids = new Set(R.map((r) => r.id)), tn = new Set(R.map((r) => nrm(r.tenant)));
  const acc = R.reduce((a, r) => a + rtotal(r, today), 0);
  const paid = u.ops.filter((o) => ids.has(o.rental) && rentPayment(o)).reduce((a, o) => a + (+o.amount || 0), 0);
  const fines = u.all.filter((x) => x.coll === "fines" && !x.data?.void).map((x) => ({ ...x.data, id: String(x.id) }) as Doc);
  const fineOwner = (f: Doc) => { const r = u.rentals.find((r) => r.vehicle === f.vehicle && r.from <= f.date && (!r.end || r.end >= f.date)); return r ? nrm(r.tenant) : ""; };
  const mine = fines.filter((f) => dIds.has(f.driver) || tn.has(nrm(f.driverName || fineOwner(f))));
  // owed: биз тўлаб берган жарималар, эскисидан бошлаб
  const owed = mine.map((f) => ({ f, left: fineOwe(f, u.ops) })).filter((x) => x.left > 0).sort((a, b) => String(a.f.date).localeCompare(String(b.f.date)));
  const fo = owed.reduce((a, x) => a + x.left, 0);
  const fine = mine.filter((f) => !f.paid).reduce((a, f) => a + finePay(f, today), 0) + fo;
  return { debt: Math.max(0, acc + fine - paid), fine, fo, owed, rentals: new Set([...ids, ...mine.map((f) => "f:" + f.id)]) };
}
// шу чек олдин келганми? Эски чеклар ҳам янги усулда қайта ўқилади (ocr матни сақланган)
// deno-lint-ignore no-explicit-any
async function findSame(uid: string, P: Key, skip = ""): Promise<{ hit: Record<string, any>; sure: boolean } | null> {
  const data: Record<string, any>[] = [];
  for (let offset = 0; ; offset += 500) {
    const page = await admin.from("rp_receipts").select("*").eq("user_id", uid).in("status", ["pending", "error", "approved", "rejected"]).order("id").range(offset, offset + 499);
    if (page.error || !Array.isArray(page.data)) throw Error("receipt history unavailable");
    data.push(...page.data);
    if (page.data.length < 500) break;
  }
  // deno-lint-ignore no-explicit-any
  let maybe: Record<string, any> | null = null;
  const rank = { approved: 0, pending: 1, error: 1, rejected: 2 } as Record<string, number>;
  for (const o of [...(data || [])].sort((a, b) => rank[a.status] - rank[b.status])) {
    if (o.id === skip || o.flags?.auto === "notcheck") continue;
    const q = parseReceipt(o.ocr || "");
    const k: Key = { amount: o.flags?.gross ? Number(o.flags.gross) : o.amount == null ? q.amount : Number(o.amount), date: q.date || o.paid_date, time: o.ocr ? q.time : o.paid_time, txn: q.txn || o.txn };
    const r = sameReceipt(P, k);
    if (r === "same") return { hit: o, sure: true };
    if (r === "maybe" && o.status !== "rejected") maybe ||= o;
  }
  return maybe ? { hit: maybe, sure: false } : null;
}
// шу тўлов иловада чексиз (Hisobchi, Excel ёки қўлда) ёзилганми: худди шу ижара(лар), сумма ва сана
const opAlready = (u: Awaited<ReturnType<typeof loadUser>>, ids: Set<string>, kind: "c" | "r", amount: number, date: string | null) =>
  date ? u.ops.find((o) => !o.receipt && (ids.has(String(kind === "r" ? o.rental : o.contract)) || (kind === "r" && o.fine && ids.has("f:" + o.fine))) && rentPayment(o) && +o.amount === amount && o.date === date) : undefined;
// v316: жарима қарзи иловада «Қарз тўланди» деб ёпилган, чек эса бошқа санада келган: шу сумма 10 кун ичида ёзилган бўлса, эгадан сўралади
const fineNear = (u: Awaited<ReturnType<typeof loadUser>>, ids: Set<string>, kind: "c" | "r", amount: number, date: string | null) =>
  kind === "r" ? u.ops.find((o) => !o.receipt && o.fine && ids.has("f:" + o.fine) && rentPayment(o) && +o.amount === amount && Math.abs(Date.parse(o.date) - Date.parse(date || tashkentToday())) <= 10 * 864e5) : undefined;
const addKb = (id: string, chk = "") => ({ inline_keyboard: [[{ text: "✅ Аввал ёзилган, такрор ёзилмасин", callback_data: `rc:was:${id}${chk}` }], [{ text: "➕ Бу бошқа тўлов, қўшилсин", callback_data: `rc:add:${id}${chk}` }], [{ text: "❌ Рад этиш", callback_data: `rc:no:${id}` }]] });
const DUP_SAY = `⚠️ Бу чек аввал юборилган, янги тўлов деб ҳисобланмайди. ${FIRM}га хабар берилди.\nЯнги тўлов қилган бўлсангиз, ўша тўловнинг чекини юборинг.`;
const NOT_SAY = { empty: "❌ Расмда ёзув ўқилмади. Чекнинг тиниқ скриншотини юборинг.", fine: "❌ Бу ижара тўлови чеки эмас, жарима қарори. Ижара тўловининг чекини юборинг.", other: "❌ Бу расм тўлов чекига ўхшамайди. Click, Payme ёки банк иловасидаги чекнинг скриншотини юборинг: сумма, сана ва «Успешно» ёзуви кўринсин." } as Record<string, string>;
const brandOf = (_u: Awaited<ReturnType<typeof loadUser>>) => FIRM;
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
// deno-lint-ignore no-explicit-any
async function handleReceipt(m: any) {
  const chat = m.chat.id, privacy=await directReceiptPrivacy();
  if(privacy&&(m.chat?.type!=="private"||!m.from?.id||m.from.is_bot||String(m.from.id)!==String(chat)))return;
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const { data: links } = await admin.from("rp_tenant_chats").select("user_id,phone9").eq("chat_id", chat);
  if (!links?.length) return tg("sendMessage", { chat_id: chat, text: "Аввал телефон рақамингизни улашинг: /start босинг.", reply_markup: { keyboard: [[{ text: "📞 Рақамимни юбориш", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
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
  const { data: dup, error: dupErr } = await admin.from("rp_receipts").select("*").eq("tg_unique", uniq).maybeSingle();
  if (dupErr) return say("⚠️ Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг.");
  const again = async (o: Doc) => {
    if(privacy&&!links.some(l=>l.user_id===o.user_id))return await say(DUP_SAY); // no cross-workspace receipt disclosure
    if (o.flags?.mid && o.flags.mid === m.message_id) return; // Telegram айнан шу хабарни қайта етказди
    if (o.flags?.auto === "notcheck") return await say(NOT_SAY[o.flags.why] || NOT_SAY.other);
    await resendAlert(o, fid, mime);
    return await say(DUP_SAY);
  };
  if (dup) return await again(dup);
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await admin.from("rp_receipts").select("id", { count: "exact", head: true }).eq("chat_id", chat).gte("created_at", since);
  if ((count || 0) >= 10) return say(`Бир кунда 10 тадан кўп чек юбориб бўлмайди. Эртага қайта уриниб кўринг ёки ${FIRM} билан боғланинг.`);
  const wait = await say("⏳ Чек қабул қилинди, текширилмоқда…");
  await tidyAdd(chat, [wait?.result?.message_id]);
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!path) return say("Файлни юклаб бўлмади. Қайта юборинг.");
  const bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await bot()}/${path}`)).arrayBuffer());
  const hash = await sha256(bytes);
  {
    const { data: hd, error: hashErr } = await admin.from("rp_receipts").select("*").contains("flags", { hash }).order("created_at", { ascending: true }).limit(1);
    if (hashErr) return say("⚠️ Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг.");
    if (hd && hd.length) return await again(hd[0]);
  }
  const ocr = await readReceipt(bytes, fname, mime);
  const P = ocr.P;
  // шартномани танлаш
  const today = tashkentToday();
  const phones = [...new Set(links.map((l) => l.phone9))];
  let best: { uid: string; row: Tgt; u: Awaited<ReturnType<typeof loadUser>> } | null = null;
  let nTargets = 0; const checked=new Set<string>();
  for (const l of links) {
    const u = await loadUser(l.user_id);
    for (const t of targetsFor(u, today, phones)) {
      const k=l.user_id+":"+t.key;if(privacy&&checked.has(k))continue;checked.add(k);
      nTargets++;
      const need = t.debt > 0 ? 2 : t.left > 0 ? 1 : 0;
      const cur = best ? (best.row.debt > 0 ? 2 : best.row.left > 0 ? 1 : 0) : -1;
      if (!best || need > cur || (need === cur && inSom(t, u) > inSom(best.row, best.u))) best = { uid: l.user_id, row: t, u };
    }
  }
  if (!best) return say(`Шартнома топилмади. ${FIRM} га хабар беринг.`);
  const { uid, row, u } = best;
  const owner = await ownerChat(uid);
  if (!owner) return say(`${FIRM} ҳали ботга уланмаган. Унга ўзингиз хабар беринг.`);
  // қарз: ҳайдовчида «💰 Баланс» билан бир хил (ҳамма ижараси ва жарималар), квартирада шартнома қарзи
  const bal = row.kind === "r" ? driverDebt(u, today, phones, row) : { debt: 0, fine: 0, fo: 0, rentals: new Set([row.id]) };
  const apt = row.kind === "c", kurs = apt ? (await dayRate(u.settings, P.date && P.date <= today ? P.date : today)).r : 0;
  if (apt) bal.debt = Math.round(row.debt * kurs);
  const left = apt ? Math.round(row.left * kurs) : row.left;
  const sm = (n: number) => apt ? `${usdT(Math.round(n * 100 / kurs) / 100)} (${money(n)} сўм)` : `${money(n)} сўм`;
  const expected = bal.debt > 0 ? bal.debt : left;
  const who = `${esc(row.tenant)} · ${esc(row.place)}`;
  const fp = P.amount && P.date ? [P.amount, P.date, P.time || "", P.card || ""].join("|") : null;
  const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
  const save = async (status: string, flags: Doc) => {
    const id = crypto.randomUUID();
  if (!await saveReceiptFile(uid, id, ext, bytes, mime)) { await say(RECEIPT_SAVE_RETRY); return null; }
    const { data: rec, error } = await admin.from("rp_receipts").insert({
      id, user_id: uid, contract_id: row.key, chat_id: chat, tg_unique: uniq, tg_file_id: fid, status, amount: P.amount, paid_date: P.date, paid_time: P.time,
      txn: P.txn, card: P.card, provider: P.provider, fingerprint: fp, expected, flags: { hash, mid: m.message_id, ...(privacy?{noticeDirect:true,noticeDriverTg:String(chat),noticeUniqueTarget:nTargets===1,noticeAmountKnown:P.amount!=null&&P.conf==="high"&&!ocr.clash}:{}), ...flags }, ocr: (ocr.text || "").slice(0, 4000), ...(status === "rejected" ? { decided_at: new Date().toISOString() } : {}),
    }).select("id").single();
    // Айнан шу расм параллел келган бўлса, биринчиси ишлаяпти: хабар ёзилмайди
    if ((error || !rec) && !/duplicate|23505/i.test(`${error?.code || ""} ${error?.message || ""}`)) await say("⚠️ Чек сақланмади. Бироздан кейин қайта юборинг.");
    return rec as { id: string } | null;
  };
  // deno-lint-ignore no-explicit-any
  const toOwner = (caption: string, kb?: any, to = owner) => tg(ext === "pdf" ? "sendDocument" : "sendPhoto", { chat_id: to, [ext === "pdf" ? "document" : "photo"]: fid, caption: caption.slice(0, 1020), parse_mode: "HTML", ...(kb ? { reply_markup: kb } : {}) });
  // 1) чек эмас: ёзилмайди, юборганга ҳам, эгага ҳам сабаби айтилади
  const why = ocr.err ? "" : notReceipt(ocr.text, P);
  if (why) {
    if (!(await save("rejected", { auto: "notcheck", why, lines: [NOT_SAY[why]] }))) return;
    for (const to of await receiptRawReviewers(owner)) await toOwner(`🚫 <b>Чек эмас расм келди</b>\n👤 ${who}\n${why === "empty" ? "Расмда ёзув ўқилмади." : why === "fine" ? "Бу жарима қарори, ижара тўлови эмас." : "Тўлов чекига ўхшамайди."}\n\nТўлов ёзилмади, ҳайдовчига тўғри чек юбориш айтилди. Агар бу чек бўлса, иловада қўлда киритинг.`, undefined, to);
    return say(NOT_SAY[why]);
  }
  // 2) эски чек қайта юборилган (янги скриншот бўлса ҳам): ёзилмайди, иккала томонга хабар
  let same: Awaited<ReturnType<typeof findSame>>;
  try { same = await findSame(uid, P); } catch { return say("⚠️ Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг."); }
  if (same?.sure && (same.hit.status !== "rejected" || await choiceDraft.textEnabled())) {
    // V55: reuse the first receipt and its archive reference; do not store another screenshot of the same payment.
    if (!(await choiceDraft.textEnabled()) && !(await save("rejected", { auto: "dup", of: same.hit.id, lines: [RESEND] }))) return;
    await resendAlert(same.hit, fid, mime, who);
    return say(DUP_SAY);
  }
  const failed = P.bad && !P.ok;
  const inApp = P.amount != null ? opAlready(u, bal.rentals, row.kind, P.amount, P.date) : undefined;
  const near = !inApp && P.amount != null ? fineNear(u, bal.rentals, row.kind, P.amount, P.date) : undefined;
  // текширув рўйхати
  const L: string[] = [];
  if (ocr.err) L.push(`⚠️ Расмни ўқишда хато: ${esc(ocr.err.slice(0, 120))}`);
  if (P.amount == null) L.push(P.foreign ? "❌ Сумма сўмда эмас (бошқа валюта)" : "❌ Сумма ўқилмади");
  else {
    L.push(`${P.conf === "high" ? "✅" : "⚠️"} Сумма: <b>${money(P.amount)} сўм</b>${P.conf === "low" ? " (ишончсиз ўқилди)" : ""}`);
    if (ocr.clash) L.push(`⚠️ Иккинчи ўқишда бошқа сумма чиқди: ${money(ocr.clash)}. Расмга қараб текширинг`);
    if (inApp) L.push(`🔴 <b>Бу тўлов иловада аввал ёзилган</b>: ${money(P.amount)} сўм, ${dmy(inApp.date)}. Қўшилса, икки марта ҳисобланади`);
    if (near) L.push(`🔴 <b>Шу сумма жарима қарзи учун аввал ёзилган бўлиши мумкин</b>: ${money(P.amount)} сўм, ${dmy(near.date)}. Ўша пул бўлса, қайта ёзилмасин`);
    if (expected > 0) L.push(P.amount === expected ? `✅ Қарз/тўлов суммасига тенг (${money(expected)})` : P.amount < expected ? `⚠️ Кам: керак ${money(expected)}, қолган ${money(expected - P.amount)}` : `⚠️ Ортиқча: керак ${money(expected)}, +${money(P.amount - expected)}`);
    else L.push("ℹ️ Ҳозир қарз йўқ, бу олдиндан тўлов бўлади");
    if (apt) L.push(`💵 ${money(P.amount)} сўм = <b>${usdT(Math.round(P.amount * 100 / kurs) / 100)}</b> (курс ${kurs.toLocaleString("ru-RU")})`);
  }
  if (!P.date) L.push("⚠️ Сана ўқилмади");
  else {
    const diff = Math.round((Date.parse(today) - Date.parse(P.date)) / 864e5);
    L.push(diff < 0 ? `⚠️ Сана келажакда: ${dmy(P.date)}` : diff > 3 ? `⚠️ Сана эски: ${dmy(P.date)} (${diff} кун олдин)` : `✅ Сана: ${dmy(P.date)}${P.time ? " " + P.time : ""}`);
  }
  L.push(P.ok && !P.bad ? "✅ «Муваффақиятли» ёзуви бор" : failed ? "❌ Чекда тўлов ўтмагани ёки кутилаётгани ёзилган" : P.bad ? "⚠️ «Муваффақиятли» ҳам, рад/кутилмоқда ҳам ёзилган, расмга қаранг" : "⚠️ Ҳолат ёзуви топилмади");
  if (P.txn) L.push(`🧾 Тўлов рақами: <code>${esc(P.txn)}</code>`);
  if (P.card) L.push(`💳 Карта: …${P.card}`);
  if (nTargets > 1) L.push(`⚠️ Бу рақамда ${nTargets} та ижара бор. Энг катта қарзлиси танланди, текширинг.`);
  if (same) L.unshift(same.sure ? "🔴 <b>Шу чек аввал РАД ЭТИЛГАН, яна юборилди</b>" : `⚠️ <b>Такрорий бўлиши мумкин</b>: шу сана ва суммада чек бор (${STATUS_UZ[same.hit.status]})`);
  if (bal.fo > 0) L.push(`🚓 Биз тўлаб берган жарима бўйича қарзи: ${money(bal.fo)} сўм. Бу пул шу жарима учун бўлса, «Жарима пули»ни босинг, ижарага қўшилмайди`);
  if (bal.fine > bal.fo) L.push(`ℹ️ Қарз ичида тўланмаган жарима: ${money(bal.fine - bal.fo)} сўм`);
  const ready = P.amount != null && !failed && (!privacy||nTargets===1);
  // шу одамнинг ҳали тасдиқланмаган олдинги чеклари
  const { data: pend } = await admin.from("rp_receipts").select("amount,contract_id,flags").eq("chat_id", chat).eq("user_id", uid).eq("status", "pending");
  const waiting = (pend || []).filter((x) => !/^(payout|apt):/.test(String(x.contract_id)) && (row.kind === "r" ? String(x.contract_id).startsWith("r:") : x.contract_id === row.key) && !x.flags?.inApp && !x.flags?.failed && x.flags?.sure !== false).reduce((a, x) => a + (Number(x.amount) || 0), 0);
  const fineWord = FINE_RE.test(ocr.text);
  if (fineWord) L.push("⚠️ Чекда жарима сўзи бор: бу ижара эмас, жарима тўлови бўлиши мумкин");
  const sure = P.amount != null && P.conf === "high" && !failed && !same && !fineWord && !near;
  const rec = await save("pending", { lines: L, sure, ...(inApp ? { inApp: inApp.id } : {}), ...(failed ? { failed: true } : {}) });
  if (!rec) return; // айнан шу расм параллел келган: биринчиси ишлаяпти
  const head = `💸 <b>Янги тўлов чеки</b>${P.provider ? " · " + P.provider : ""}\n👤 ${who}\n${bal.debt > 0 ? `Қарзи: ${sm(bal.debt)}` : `Кейинги тўлов: ${row.next ? niceDate(row.next) : "—"}`}\n\n`;
  const no = [{ text: "❌ Рад этиш", callback_data: `rc:no:${rec.id}` }];
  const kb = ready && (inApp || near) ? addKb(rec.id) : { inline_keyboard: ready ? [[{ text: "✅ Қабул қилинди", callback_data: `rc:ok:${rec.id}` }, ...no], ...(bal.fo > 0 ? [[{ text: `🚓 Жарима пули (қарзи ${money(bal.fo)})`, callback_data: `rc:fine:${rec.id}` }]] : [])] : [no, [{ text: "📱 Иловада қўлда киритиш", web_app: { url: APP_URL } }]] };
  const cap = head + L.join("\n") + "\n\nПулнинг картангизга тушганини текширинг:";
  // 29.12 (A6): тасдиқловчилар бўлса, тугмали чек уларга; эгага тугмасиз нусха (ҳолати иловадаги 🔔 да кўринади)
  const appr = await receiptApprovers();
  // deno-lint-ignore no-explicit-any
  let sent: any = { ok: false };
  if (appr) {
    for (const to of appr) { const x = await toOwner(cap, kb, to); if (x?.ok && !sent.ok) sent = x; }
    if (!privacy && !appr.includes(owner)) await toOwner(head + L.join("\n") + "\n\n👀 Чекни Муҳаммадали тасдиқлайди.", undefined, owner);
  } else sent = await toOwner(cap, kb);
  if (!sent.ok) return say(`${FIRM}га юбориб бўлмади. Кейинроқ қайта уриниб кўринг.`);
  // 3) юборганга жавоб: хато бўлса сабаби, кам бўлса яна қанча кераклиги
  const T: string[] = [];
  const LATER = `Тўлов текширилгандан кейин ҳисобга олинади.`;
  const old = P.date ? Math.round((Date.parse(today) - Date.parse(P.date)) / 864e5) : 0;
  if (failed) T.push("❌ Чекда тўлов ўтмагани ёки кутилаётгани ёзилган. Тўлов ўтгандан кейинги чекни юборинг.");
  else if (P.amount == null) T.push(ocr.err ? `✅ Чек ${FIRM}га юборилди. Бот расмни ўқий олмади, уни админ текширади.` : P.foreign ? "⚠️ Чекдаги сумма сўмда эмас. Чекни админ текширади." : "⚠️ Чекдаги сумма ўқилмади. Сумма, сана ва «Успешно» ёзуви кўринган тиниқ скриншотни юборинг.");
  else if (inApp) T.push(`ℹ️ ${dmy(inApp.date)} кунги ${money(P.amount)} сўм тўловингиз аввал ҳисобга олинган.`, bal.debt > 0 ? `Қарзингиз: <b>${sm(bal.debt)}</b>` : "Қарзингиз йўқ.", "Агар бу бошқа тўлов бўлса, админ қўшиб қўяди.");
  else if (!sure) T.push("✅ Чек юборилди. Уни админ текширади.");
  else {
    const need = bal.debt > 0 ? bal.debt : apt ? left : 0, rest = need - waiting - P.amount;
    if (need > 0 && rest > 0) T.push(bal.debt > 0 ? "⚠️ <b>Кам тўладингиз</b>" : `ℹ️ Кейинги тўловга${row.next ? ` (${niceDate(row.next)})` : ""} кам тўланди`, "", `Чекда: ${money(P.amount)} сўм`, `${bal.debt > 0 ? "Қарзингиз" : "Тўлов"}: ${sm(need)}`, bal.fine > 0 ? `(шундан жарима: ${money(bal.fine)} сўм)` : "", waiting > 0 ? `Олдинги текширилаётган чекларингиз: ${money(waiting)} сўм` : "", `<b>Яна тўлашингиз керак: ${sm(rest)}</b>`, "", LATER);
    else T.push("✅ Чек юборилди.");
  }
  if (P.date && (old > 3 || old < 0)) T.push(old < 0 ? `⚠️ Чекдаги сана келажакда: ${dmy(P.date)}. Чекни текшириб кўринг.` : `⚠️ Чек эски: ${dmy(P.date)} (${old} кун олдин). Янги тўлов қилган бўлсангиз, унинг чекини юборинг.`);
  const txt = T.filter((x, i) => x !== "" || (i > 0 && T[i - 1] !== "")).join("\n");
  const done = await tg("sendMessage", { chat_id: chat, text: txt, parse_mode: "HTML", reply_markup: DKB });
  if (txt === "✅ Чек юборилди.") await tidyAdd(chat, [done?.result?.message_id]); // қарз ва хато ҳақидаги хабар тасдиқдан кейин ҳам туради
  return done;
}
// deno-lint-ignore no-explicit-any
async function decideReceipt(q: Record<string, any>, data: string) {
  const [, act, id, chk = ""] = data.split(":");
  const from = String(q.from.id);
  const { data: r } = await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle();
  if (!r) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Чек топилмади" });
  const uid = await userIdByTg(from);
  if (uid !== r.user_id || !(await canApprove(from))) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат тасдиқлаш ҳуқуқи борлар" });
  if (r.flags?.choiceDraft || r.contract_id === "choice:") return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Синов қораламаси: пул ёзилмайди", show_alert: true });
  if (isAptRc(r)) return decideApt(q, act, r, uid);
  if (String(r.contract_id).startsWith("payout:")) return decidePayout(q, act, r, uid);
  if (r.status !== "pending") return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Аллақачон кўриб чиқилган" });
  // 21.12: ҳайдовчи чекини фақат эгаси қабул қилади; 29.12 (A6): «receipt_approvers» бўлса — фақат ўшалар (Муҳаммадали, Manzul)
  if (!(await canDecideDriverReceipt(from))) return tg("answerCallbackQuery", { callback_query_id: q.id, text: (await receiptApprovers()) ? "Чекни фақат Муҳаммадали тасдиқлайди" : "Чекни фақат эгаси қабул қилади", show_alert: true });
  if (!["ok", "add", "was", "no", "fine"].includes(act)) return tg("answerCallbackQuery", { callback_query_id: q.id });
  // 43-иш: йўналтирилган чек. Ҳайдовчиси танланмаган ёки карточка чиққандан кейин ўзгарган бўлса, пул ёзилмайди
  if (r.flags?.fwd && act !== "no" && (!String(r.contract_id).startsWith("r:") || chk !== await fwd.chk(r))) {
    await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Чек маълумоти ўзгарган. Янгиланган карточкани кўриб, қайта босинг.", show_alert: true });
    return fwd.refresh(q, r);
  }
  if (act!=="no" && r.flags?.noticeDirect===true && r.flags?.noticeUniqueTarget!==true && await directReceiptPrivacy()) return tg("answerCallbackQuery",{callback_query_id:q.id,text:"Бир нечта ижара топилди. Тўғри ижарани иловада танланг; пул ёзилмади.",show_alert:true});
  if (act !== "no" && !(r.amount > 0)) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Сумма ўқилмаган. Иловада қўлда киритинг.", show_alert: true });
  const today = tashkentToday();
  const u0 = await loadUser(uid);
  const tg0 = targetsFor(u0, today, null).find((x) => x.key === r.contract_id);
  const { data: lk } = await admin.from("rp_tenant_chats").select("phone9").eq("chat_id", r.chat_id);
  const phones = [...new Set((lk || []).map((l) => String(l.phone9)))];
  const debtOf = (u: typeof u0, t: Tgt) => t.kind === "r" ? driverDebt(u, today, phones, t) : { debt: t.debt, fine: 0, fo: 0, owed: [], rentals: new Set([t.id]) };
  // тасдиқлаш пайтида яна текшириш: чек келгандан кейин шу тўлов Hisobchi/Excel'дан ёзилган ёки шу чек қабул қилинган бўлиши мумкин
  const owed = act === "fine" && tg0 ? debtOf(u0, tg0).owed : [];
  if (act === "fine" && !owed.length) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Жарима қарзи қолмаган. «Қабул қилинди»ни босинг.", show_alert: true });
  if ((act === "ok" || act === "fine") && tg0) {
    let twin: Awaited<ReturnType<typeof findSame>>;
    try { twin = await findSame(uid, { amount: Number(r.flags?.gross || r.amount), date: r.paid_date, time: r.paid_time, txn: r.txn }, r.id); } catch {
      return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Кейин қайта урининг.", show_alert: true });
    }
    if ((twin?.sure && twin.hit.status === "approved") || opAlready(u0, debtOf(u0, tg0).rentals, tg0.kind, Number(r.amount), r.paid_date) || fineNear(u0, debtOf(u0, tg0).rentals, tg0.kind, Number(r.amount), r.paid_date)) {
      await tg("editMessageReplyMarkup", { chat_id: q.message.chat.id, message_id: q.message.message_id, reply_markup: addKb(r.id, chk && ":" + chk) });
      return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Шу суммадаги тўлов иловада аввал ёзилган. Икки марта ёзилмаслиги учун танланг.", show_alert: true });
    }
  }
  const upd = await admin.from("rp_receipts").update({ status: act === "no" ? "rejected" : "approved", decided_at: new Date().toISOString(), decided_by: from, ...(act === "was" ? { flags: { ...r.flags, noticeAlready: true } } : {}) }).eq("id", id).eq("status", "pending").select("id");
  if (!upd.data?.length) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Аллақачон кўриб чиқилган" });
  const mark = act === "no" ? "❌ РАД ЭТИЛДИ" : act === "was" ? "✅ АВВАЛ ЁЗИЛГАН, ТАКРОР ЁЗИЛМАДИ" : "✅ ҚАБУЛ ҚИЛИНДИ";
  const edit = (extra: string) => tg("editMessageCaption", { chat_id: q.message.chat.id, message_id: q.message.message_id, caption: ((q.message.caption || "").replace(/\n\nПулнинг.*$/s, "") + `\n\n${mark}${extra}`).slice(0, 1020), reply_markup: { inline_keyboard: [] } });
  if (!tg0 && r.flags?.fwd && act === "no") { await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Бекор қилинди" }); await edit(""); return fwd.next(r); }
  if (!tg0) { await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Шартнома топилмади" }); return edit(""); }
  const brand = brandOf(u0);
  const no = `${(r.paid_date || today).slice(5, 7)}${(r.paid_date || today).slice(8)}-${String(r.id).slice(0, 5).toUpperCase()}`;
  if (act === "was") { await tidyClear(r.chat_id); await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Такрор ёзилмади" }); return edit(""); }
  if (act === "ok" || act === "add" || act === "fine") {
    const pd = r.paid_date && r.paid_date <= today ? r.paid_date : today;
    const note = `${r.provider || "Чек"} орқали (бот)${r.txn ? " №" + r.txn : ""}`;
    const base = { kind: "in", amount: Number(r.amount), date: pd, method: "Банк картаси", note, usdRate: 0, receipt: r.id, ...(r.paid_time ? { time: String(r.paid_time).slice(0, 5) } : {}) };
    const kr = tg0.kind === "c" ? await dayRate(u0.settings, pd) : null; // квартира: $ суммаси ва курс ёзувда қотади
    const opData = tg0.kind === "r"
      ? { ...base, type: "Автомобиль ижараси", rental: tg0.id, vehicle: tg0.doc.vehicle }
      : { ...base, type: "Ижара", contract: tg0.id, property: tg0.doc.property, usdRate: kr!.r, usd: Math.round(Number(r.amount) * 100 / kr!.r) / 100 };
    // «Жарима пули»: аввал жарима қарзи (эскисидан) ёпилади, ортгани ижарага ёзилади. Ҳаммаси битта сўровда, қисман ёзилиб қолмайди.
    const rows: Doc[] = [];
    let rest = Number(r.amount);
    for (const x of owed) {
      const a = Math.min(rest, x.left);
      if (a <= 0) break;
      rows.push({ user_id: uid, coll: "ops", id: `rc_${r.id}_f_${x.f.id}`, data: { ...base, amount: a, type: "Жарима қайтими", vehicle: x.f.vehicle, fine: x.f.id, note: `Ҳайдовчи қайтарган жарима пули, ${note}` } });
      rest -= a;
    }
    if (rest > 0) rows.push({ user_id: uid, coll: "ops", id: `rc_${r.id}`, data: { ...opData, amount: rest } });
    const { error: opErr } = await admin.from("rp_docs").upsert(rows);
    if (opErr) { // ёзилмаган тўлов «қабул қилинди» бўлиб қолмасин: чек яна кутилаётганга қайтади, тугмалар жойида
      await admin.from("rp_receipts").update({ status: "pending", decided_at: null, decided_by: null }).eq("id", id).eq("status", "approved");
      return tg("answerCallbackQuery", { callback_query_id: q.id, text: "⚠️ Сақланмади. Бироздан кейин «Қабул» тугмасини яна босинг.", show_alert: true });
    }
    const u1 = await loadUser(uid);
    const row = targetsFor(u1, today, null).find((x) => x.key === r.contract_id)!;
    const left = debtOf(u1, row).debt, m2 = (n: number) => kr ? usdT(n) : `${money(n)} сўм`;
    const tail = left > 0 ? `Қолган қарз: <b>${m2(left)}</b>` : `Қарз йўқ ✅${row.next ? `\nКейинги тўлов: ${niceDate(row.next)} — ${m2(row.left)}` : ""}`;
    // ҳайдовчига хабар юборилмайди (15.12): баланс ва чек ҳақидаги хабарлар ўчади
    await tidyClear(r.chat_id);
    await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Тўлов иловага ёзилди" });
    const split = act === "fine" ? ` (жарима қарзига ${money(Number(r.amount) - rest)}${rest > 0 ? `, ижарага ${money(rest)}` : ""})` : "";
    return edit(`\nИловага ёзилди: ${money(Number(r.amount))} сўм${split}${kr ? ` = ${usdT((opData as Doc).usd)} (курс ${kr.r.toLocaleString("ru-RU")}${kr.exact ? "" : ", шу куннинг курси олинмади, энг яқин олдинги курс"})` : ""}\n${tail.replace(/<\/?b>/g, "")}`);
  }
  // рад этилса ҳам ҳайдовчига хабар бормайди (15.12)
  await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Рад этилди" });
  await edit("");
  if (r.flags?.fwd) await fwd.next(r);
}

// 43-иш: йўналтирилган ҳайдовчи чеки (fwd.ts). Калити rp_config «bot_fwd», ўчиқ бўлса ҳеч нарса ўзгармайди.
const fwd = makeFwd({
  admin, tg, esc, money, dmy, addDays, last9, loadUser, targetsFor, driverDebt, opAlready, fineNear, role, userIdByTg, today: tashkentToday, tag: (id: string) => carTag(id),
  canDecide: canDecideDriverReceipt, ownerCard: (r: Doc, u: Awaited<ReturnType<typeof loadUser>>, chat: number) => ownerCard(r, u, chat),
  approvers: async () => (await receiptApprovers()) || ((await admin.from("rp_allowed").select("tg_id").eq("role", "owner")).data || []).map((x) => String(x.tg_id)),
});

const choiceDraft = makeChoiceDraft({ admin, tg, esc, money, dmy, loadUser, tag: (id: string) => carTag(id), userIdByTg, receiptApprovers, today: tashkentToday, rdailyNow, rentPayment, rtotal, driverDebt, dayRate, aptPaid, contractState });
const notices = makeNotices({admin,tg,details: choiceDraft.noticeDetails});

// 44-иш: ўқилмаган чек (manual.ts). Фақат навбатдан (rp_config «bot_inbox») келган чекда ишлайди.
const manual = makeManual({
  admin, tg, esc, money, dmy, addDays, userIdByTg, canApprove, today: tashkentToday, findSame,
  proceed: async (r: Doc, from: string, chat: number) => { const u = await loadUser(r.user_id); return String(r.contract_id).startsWith("apt:") ? await aptReceipt(r, u, from, chat, false) : await ownerCard(r, u, chat); },
  asDoc: (r: Doc, from: string, chat: number) => handleDocFile({ chat: { id: chat, ...(String(chat)===from?{type:"private"}:{}) }, from: { id: +from }, message_id: Number(r.flags?.mid)||0, caption: r.flags?.note || "", document: { file_id: r.tg_file_id, mime_type: r.flags?.ext === "pdf" ? "application/pdf" : r.flags?.ext === "png" ? "image/png" : "image/jpeg" } }),
});

// ---------- Telegram хабарлари ----------
// Умумий иш майдонидаги аъзо (shared) бош хисобдаги маълумотларни кўради
const uidCache = new Map<string, string>();
async function userIdByTg(tgId: string): Promise<string | null> {
  const al = await allowedRow(tgId);
  let key = tgId;
  if (al?.shared && al.role !== "owner") {
    const { data: ow } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
    if (ow) key = String(ow.tg_id);
  }
  const hit = uidCache.get(key);
  if (hit) return hit;
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const x of data?.users || []) {
    const m = /^tg(\d+)@users\.rentalpro\.app$/.exec(x.email || "");
    if (m) uidCache.set(m[1], x.id);
  }
  return uidCache.get(key) || (key !== tgId ? uidCache.get(tgId) : undefined) || null;
}
const allowCache = new Map<string, { v: { role: string; shared: boolean | null; can_approve: boolean | null } | null; t: number }>();
async function allowedRow(tgId: string) {
  const c = allowCache.get(tgId);
  if (c && Date.now() - c.t < 30000) return c.v;
  const { data, error } = await admin.from("rp_allowed").select("role,shared,can_approve").eq("tg_id", tgId).maybeSingle();
  if (error) { console.error("allowedRow", error); return null; }
  allowCache.set(tgId, { v: data || null, t: Date.now() });
  return data || null;
}
async function role(tgId: string): Promise<string | null> {
  return (await allowedRow(tgId))?.role || null;
}
// чекни тасдиқлаш ва эслатма юбориш: бош админ ёки тасдиқлаш ҳуқуқи бор (can_approve) аъзо
async function canApprove(tgId: string): Promise<boolean> {
  const r = await allowedRow(tgId);
  return r?.role === "owner" || r?.can_approve === true;
}
// 29.12 (Master update A6, эга «Кичик йўл»): ҳайдовчи чекини фақат rp_config «receipt_approvers» даги ходимлар
// (Муҳаммадали ва унинг Manzul аккаунти) тасдиқлайди. Калит йўқ ёки бўш бўлса — аввалги тартиб (фақат эга).
async function receiptApprovers(): Promise<string[] | null> {
  const { data } = await admin.from("rp_config").select("value").eq("key", "receipt_approvers").maybeSingle();
  const ids = String(data?.value || "").split(/[,\s]+/).filter((x) => /^\d+$/.test(x));
  const out: string[] = [];
  if(await directReceiptPrivacy()){
    for(const id of ids){if(out.includes(id))continue; const {data,error}=await admin.from("rp_allowed").select("role,shared,can_approve").eq("tg_id",id).maybeSingle();if(!error&&data?.role==="user"&&data.shared===true&&data.can_approve===true)out.push(id);}
    return out; // fail closed: no owner/observer fallback, even when empty
  }
  for (const id of ids) if (!out.includes(id) && (await allowedRow(id))?.role) out.push(id);
  return out.length ? out : null;
}
async function canDecideDriverReceipt(tgId: string): Promise<boolean> {
  const L = await receiptApprovers();
  return L ? L.includes(tgId) : (await allowedRow(tgId))?.role === "owner";
}
// 🕓 Ким ўзгартирди (27.12, 4-босқич): ходимларга охирги ўзгаришлар. Фақат ўқийди (rp_audit), ҳеч нарса ёзмайди.
async function audMsg(uid: string, f: string, p: number) {
  const [{ data: rows }, { data: docs }] = await Promise.all([
    admin.from("rp_audit").select("at,coll,doc,act,by_name,src,title,veh,drv,changes").eq("ws", uid).order("at", { ascending: false }).limit(300),
    admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["vehicles", "drivers"]),
  ]);
  const M: { v: Record<string, Doc>; d: Record<string, Doc> } = { v: {}, d: {} };
  for (const x of docs || []) (x.coll === "vehicles" ? M.v : M.d)[x.id] = { plate: x.data?.plate, name: x.data?.name };
  const r = audText(rows || [], M, f, p, tashkentToday());
  return { text: r.text, kb: audKb(f, p, r.more, APP_URL) };
}
async function audAnswer(q: Doc, data: string) {
  const m = /^au:(all|today|pay|car|drv|doc):(\d{1,3})$/.exec(data), from = String(q.from?.id || "");
  const done = (t = "") => tg("answerCallbackQuery", { callback_query_id: q.id, ...(t ? { text: t } : {}) });
  if (!m) return done("Тушунмадим");
  if (!(await allowedRow(from))) return done("Бу тугма фақат ходимлар учун");
  const uid = await userIdByTg(from);
  if (!uid) return done("Аввал иловани очинг");
  const a = await audMsg(uid, m[1], +m[2]);
  await done();
  if (q.message?.chat?.id) await tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, parse_mode: "HTML", text: a.text, reply_markup: a.kb });
}
const HELP = `🏠 <b>${FIRM}</b>\n\n/bugun — бугунги ҳисобот\n/qarz — қарздорлар рўйхати\n/zaxira — охирги захира нусхани юбориш\n/excel — Google жадвални Excel қилиб юбориш\n/ijarachi — ижарачига юбориш ҳаволаси\n/tarix — ким нимани ўзгартирди\n\nАдмин учун:\n/royxat — рухсат берилганлар\n/ruxsat ID — рухсат бериш\n/bloklash ID — рухсатни олиш\n\n💸 Инвесторга пул берсангиз: чек расми, скриншоти ёки PDF квитанциясини шу ерга юборинг. Бот қабул қилувчини аниқлайди, сиз бир марта тасдиқлайсиз ва инвестор ҳисобига ёзилади.`;
const openKb = { inline_keyboard: [[{ text: "📱 Иловани очиш", web_app: { url: APP_URL } }]] };
// 26.12: ходимлар (рухсат берилганлар) учун «📊 Excel ҳозир» тугмаси. Ҳайдовчи ва ижарачиларга кўрсатилмайди.
// Ходимларнинг яширин тугмалари (пастдаги ⌨️ белгида): бир марта босилгач ўзи ёпилади. Ҳайдовчиларнинг DKB тугмаларига тегилмайди.
const STAFF_BTN: Record<string, string> = { "📊 Excel ҳозир": "/excel", "📋 Бугунги ҳисобот": "/bugun", "⚠️ Қарздорлар": "/qarz", "💾 Захира нусха": "/zaxira", "🔗 Ижарачи ҳаволаси": "/ijarachi", "🕓 Ким ўзгартирди": "/tarix", "✖️ Ёпиш": "close" };
const staffReplyKb = { keyboard: [[{ text: "📊 Excel ҳозир" }, { text: "📋 Бугунги ҳисобот" }], [{ text: "⚠️ Қарздорлар" }, { text: "💾 Захира нусха" }], [{ text: "🕓 Ким ўзгартирди" }, { text: "🔗 Ижарачи ҳаволаси" }], [{ text: "✖️ Ёпиш" }]], resize_keyboard: true, one_time_keyboard: true, is_persistent: false };
const xlBusy = new Map<string, number>();
// 1-Google жадвалнинг ўзини Excel қилиб шу чатга юборади (кунлик Excel билан бир хил, жорий ойда очилади)
async function sendSheetExcel(chat: number | string, who: string) {
  const last = xlBusy.get(who) || 0;
  if (Date.now() - last < 60000) return tg("sendMessage", { chat_id: chat, text: "⏳ Excel тайёрланяпти, бир оз кутинг." });
  xlBusy.set(who, Date.now());
  await tg("sendMessage", { chat_id: chat, text: "⏳ Excel тайёрланяпти, 30 сония атрофида келади." });
  const T = tashkentToday();
  const sheet = await sheetXlsx(await cfg("sheet_cfg"), await cfg("sheet_export_key"));
  if (!sheet) { xlBusy.delete(who); return tg("sendMessage", { chat_id: chat, text: "Ҳозир Excel'ни олиб бўлмади. Бироздан кейин қайта босинг." }); }
  let buf = sheet.bytes;
  try { buf = openOn(sheet.bytes, monthSheet(T), { unzipSync, zipSync, strFromU8, strToU8 }); } catch (e) { console.error("xlview", hideTok(String(e))); }
  const hm = new Date(Date.now() + 5 * 3600e3).toISOString().slice(11, 16).replace(":", "-");
  const fd = new FormData();
  fd.append("chat_id", String(chat)); fd.append("caption", "📊 Rental Pro ҳисоб (Google жадвал)");
  fd.append("document", new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `Rental Pro ҳисоб ${T.slice(8, 10)}.${T.slice(5, 7)}.${T.slice(0, 4)} ${hm}.xlsx`);
  try {
    const j = await (await fetch(`https://api.telegram.org/bot${await bot()}/sendDocument`, { method: "POST", body: fd })).json().catch(() => ({}));
    if (!j.ok) { console.error("xl send", JSON.stringify(j).slice(0, 200)); xlBusy.delete(who); return tg("sendMessage", { chat_id: chat, text: "Excel юборилмади. Бироздан кейин қайта босинг." }); }
    console.log("xl sent", j.result?.document?.file_name || "", j.result?.document?.file_size || 0);
  } catch (e) { console.error("xl net", hideTok(String(e))); xlBusy.delete(who); return tg("sendMessage", { chat_id: chat, text: "Excel юборилмади. Бироздан кейин қайта босинг." }); }
}

// deno-lint-ignore no-explicit-any
async function testReceipt(m: any) {
  const chat = m.chat.id;
  let fid = "", mime = "image/jpeg", size = 0;
  if (m.photo) { const ps = [...m.photo].sort((a: { file_size?: number }, b: { file_size?: number }) => (a.file_size || 0) - (b.file_size || 0)); const pick = [...ps].reverse().find((x) => (x.file_size || 0) <= 950000) || ps[0]; fid = pick.file_id; size = pick.file_size || 0; }
  else { fid = m.document.file_id; size = m.document.file_size || 0; mime = m.document.mime_type || mime; }
  if (size > 1000000) return tg("sendMessage", { chat_id: chat, text: "Файл катта (1 МБ дан кам бўлсин)." });
  await tg("sendMessage", { chat_id: chat, text: "🧪 Синов: сиз админ сифатида чек юбордингиз. Бу чек сақланмайди, фақат бот уни қандай ўқиганини кўрсатаман…" });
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
    "", "Ижарачилар учун ишлаши: ижарачи /start босиб рақамини юборади, админ тасдиқлагач, чекни юбора олади."].filter((x) => x !== "").join("\n");
  return tg("sendMessage", { chat_id: chat, text: t, parse_mode: "HTML" });
}

// ---------- ходим чеки: инвесторга берилган пул сифатида ёзиш ----------
function invBalance(u: Awaited<ReturnType<typeof loadUser>>, inv: Doc, extraPaid = 0) {
  const isIn = (o: Doc) => o.kind === "in" && o.type !== "Депозит";
  const O = u.ops.filter((o) => (o.date || "") >= (inv.since || "") && !ownOut(o)); // инвестор ўзи тўлагани унга бериладиган пулдан айрилмайди
  const inc = O.filter(isIn).reduce((a, o) => a + (+o.amount || 0), 0);
  const exp = inv.basis === "gross" ? 0 : O.filter((o) => o.kind === "out").reduce((a, o) => a + (+o.amount || 0), 0);
  const earned = Math.max(0, Math.round((inc - exp) * (+inv.share || 100) / 100));
  const { all } = u;
  const paid = all.filter((r) => r.coll === "payouts" && !r.data?.void && r.data?.investor === inv.id).reduce((a, r) => a + (+r.data.amount || 0), 0) + extraPaid;
  return { earned, paid, kept: earned - paid };
}
// ---------- ҳужжат файли: чек эмас, ҳайдовчи ёки авто карточкасига ----------
// «Файл» қилиб юборилган нарса ичида аниқ тўлов бўлмаса, чек деб ёзилмайди (isPayDoc). Олдинги қатламлар ўқий олмаган бўлса,
// изоҳдаги ҳайдовчи исми ёки машина рақамининг 3 та сони бўйича карточкага сақланади; топилмаса, сўралади.
const TRL: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "k", ғ: "g", ҳ: "h" };
const lat = (s: unknown) => String(s || "").toLowerCase().replace(/[а-яёўқғҳ]/g, (c) => TRL[c] ?? "").replace(/x/g, "h").replace(/q/g, "k").replace(/[^a-z ]/g, " ");
const CAP_STOP = /^(pasport|passport|paspor|guvohnoma|guvohnama|prava|prav|voditel|haydovchi|haydovchining|haydovchilik|hujjat|hujjati|hujat|idkarta|karta|kart|old|oldi|orka|orkasi|tomoni|fayl|file|texpasport|tehpasport|tehpasspor|tehpassport|yangi|eski|sugurta|polis|ishonchnoma|doverennost|shartnoma)$/;
const DOC_CAP = /паспорт|pasport|passport|id ?карт|id ?kart|гувоҳнома|гувохнома|guvohnoma|prava|права|водител|техпаспорт|texpasport|ҳужжат|хужжат|hujjat|суғурта|sug'?urta|полис|ишончнома|ishonchnoma|доверенност|шартнома|shartnoma/i;
const PAY_RE = /\d ?(сум|сўм|so'?m|uzs)|сумма|итого|jami|комисси|komissiya|\*{2,} ?\d{4}|summa|перевод|o'?tkazma|оплат|to'?lov|тўлов|успешн|muvaffaqiyat|click|payme|uzum|humo|uzcard|p2p|квитанц/i;
function docKind(cap: string) {
  if (/техпаспорт|техпасспорт|texpasport|tex ?pasport/i.test(cap)) return /орқа|орка|orqa|orka/i.test(cap) ? "Техпаспорт (орқа)" : "Техпаспорт";
  if (/гувоҳнома|гувохнома|guvohnoma|prava|права|водител|haydovchilik/i.test(cap)) return /орқа|орка|orqa|orka|оборот/i.test(cap) ? "Гувоҳнома (орқа)" : "Гувоҳнома";
  if (/паспорт|pasport|passport|id ?карт|id ?kart/i.test(cap)) return "Паспорт";
  if (/суғурта|sug'?urta|полис|polis|осаго|osago/i.test(cap)) return "Суғурта";
  if (/ишончнома|ishonchnoma|доверенност/i.test(cap)) return "Ишончнома";
  return "Ҳужжат";
}
// deno-lint-ignore no-explicit-any
async function handleDocFile(m: any, got?: { bytes: Uint8Array; mime: string; text: string }) {
  const chat = m.chat.id;
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  // ҳужжат доим бош админнинг (эганинг) базасига ёзилади, ходим юборса ҳам
  const { data: ow } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const uid = await userIdByTg(String(ow?.tg_id || m.from.id));
  if (!uid) return say("Аввал иловани очинг.");
  const cap = String(m.caption || "");
  const fstore=await admin.from("rp_config").select("value").eq("key","bot_docstore_draft").maybeSingle(), strictDoc=fstore.data?.value==="draft";
  let bytes = got?.bytes, mime = got?.mime || "image/jpeg";
  if (!bytes) {
    const fid = m.photo ? [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)).pop().file_id : m.document.file_id;
    if (!m.photo) mime = m.document.mime_type === "application/pdf" || /\.pdf$/i.test(m.document.file_name || "") ? "application/pdf" : (m.document.mime_type || mime);
    const gf = await tg("getFile", { file_id: fid });
    const path = gf?.result?.file_path as string | undefined;
    if (!path) return say("Файлни юклаб бўлмади. Қайта юборинг.");
    bytes = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await bot()}/${path}`)).arrayBuffer());
  }
  const u = await loadUser(uid);
  const kind = strictDoc ? (/тилхат|tilxat|расписк/i.test(cap)?"Тилхат":/шартнома|shartnoma|договор/i.test(cap)?"Шартнома":/лицензия|litsenziya|licenziya/i.test(cap)?"Лицензия":/жавобгарлик|javobgarlik|ответственност/i.test(cap)?"Жавобгарлик":docKind(cap)) : docKind(cap);
  // машина: изоҳдаги 3 та сон
  const digs = [...cap.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]);
  const cars = digs.length ? u.vehicles.filter((v: Doc) => { const plate=String(v.plate||"").replace(/\s/g,""); return ((strictDoc&&plate.length>3?plate.replace(/^\d{2}/,""):plate).match(/\d{3}/g)||[]).some((d:string)=>digs.includes(d)); }) : [];
  // ҳайдовчи: изоҳдаги исм
  const toks = lat(cap).split(/\s+/).filter((t) => t.length >= 3 && !CAP_STOP.test(t) && (!strictDoc || !/^(tilhat|tilxat|litsenziya|litzenziya|licenziya|javobgarlik|zhavobgarlik|dogovor|raspiska)$/.test(t)));
  const scored = toks.length ? u.drivers.map((d: Doc) => { const w = lat(d.name).split(/\s+/).filter(Boolean); return { d, n: toks.reduce((a, t) => a + (w.includes(t) ? 2 : w.some((x) => x.startsWith(t)) ? 1 : 0), 0) }; }).filter((x) => x.n > 0) : [];
  const top = Math.max(0, ...scored.map((x) => x.n)), drv = scored.filter((x) => x.n === top).map((x) => x.d);
  let link = "", who = "";
  if (drv.length === 1 && (!strictDoc || (!cars.length && toks.length>=2 && toks.every(t=>lat(drv[0].name).split(/\s+/).includes(t))))) { link = "d:" + drv[0].id; who = String(drv[0].name || ""); }
  else if (!drv.length && cars.length === 1) { link = "v:" + cars[0].id; who = `${cars[0].plate || ""} ${cars[0].name || ""}`.trim(); }
  const payHint = got?.text && PAY_RE.test(got.text) && !m.photo ? "\nАгар бу тўлов чеки бўлса, сумма, сана ва «Успешно» ёзуви кўринган тиниқ скриншот қилиб юборинг." : "";
  if (!link) {
    const why = drv.length > 1 ? `Изоҳдаги исм бир нечта ҳайдовчига мос келди: ${drv.slice(0, 5).map((d: Doc) => esc(d.name)).join(", ")}. Тўлиқроқ исм ёзиб қайта юборинг.`
      : cars.length > 1 ? "Изоҳдаги рақам бир нечта машинага мос келди. Рақамни тўлиқроқ ёзиб қайта юборинг."
      : "Қайси ҳайдовчи ёки машинаники эканини билмадим. Файлнинг изоҳига ҳайдовчининг исмини (масалан «Дамир паспорт») ёки машина рақамининг 3 та сонини (масалан «260 техпаспорт») ёзиб қайта юборинг.";
    return say(`🪪 Бу файлни ҳужжат деб қабул қилдим, <b>чек ёки тўлов сифатида ёзилмади</b>.\n${why}${payHint}`);
  }
  if(strictDoc){
    const {saveBotDocument,privateDocSource,noticeStoredDocument}=await import("../_shared/docname.js");
    const r=await saveBotDocument(admin,{uid,link,kind,bytes,mime,date:tashkentToday()});
    if(r.status==="error")return say("⚠️ Ҳужжат файли ёки карточка ёзуви сақланмади. Қайта урининг.");
    const fn=await admin.from("rp_config").select("value").eq("key","bot_docnotice_draft").maybeSingle();
    if(fn.data?.value==="draft")await noticeStoredDocument(admin,uid,r,privateDocSource(m),undefined);
    return say(r.status==="dup"?`📎 Бу файл <b>${esc(who)}</b> карточкасида аввал сақланган. Янги ёзув қўшилмади.`:`📎 <b>${esc(who)}</b> карточкасига сақланди (Ҳужжатлар, «${esc(kind)}»).\nЧек ёки тўлов сифатида ёзилмади.${payHint}`);
  }
  const ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
  const name = `${kind}_${bytes.length}.${ext}`;
  if (u.all.some((r) => r.coll === "documents" && !r.data?.void && r.data?.link === link && r.data?.name === name)) return say(`📎 Бу файл <b>${esc(who)}</b> карточкасида аввал сақланган. Янги ёзув қўшилмади.`);
  const aid = crypto.randomUUID();
  const up = await admin.storage.from("rp-files").upload(`${uid}/${aid}`, bytes, { contentType: mime, upsert: false });
  if (up.error) return say("Файлни сақлаб бўлмади. Бироздан кейин қайта юборинг.");
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "documents", id: aid, data: { link, kind, name, asset: aid, date: tashkentToday(), ts: Date.now(), src: "bot" } });
  return say(`📎 <b>${esc(who)}</b> карточкасига сақланди (Ҳужжатлар, «${esc(kind)}»).\nЧек ёки тўлов сифатида ёзилмади.${payHint}`);
}
// ---------- инвесторни аниқлаш ----------
type Inv = Doc & { id: string };
const investorsOf = (u: Awaited<ReturnType<typeof loadUser>>): Inv[] => u.all.filter((r) => r.coll === "investors" && !r.data?.void).map((r) => ({ ...r.data, id: r.id } as Inv)).sort((a, b) => String(a.name).localeCompare(String(b.name)) || a.id.localeCompare(b.id));
const payCards = (i: Doc) => String(i.payCards || "").match(/(?<!\d)\d{4}(?!\d)/g) || [];
const nameHit = (names: string[], t: string) => { const w = lat(t).split(/\s+/).filter(Boolean); return names.some((n) => lat(n).split(/\s+/).some((x) => x.length >= 4 && w.includes(x))); };
const payNames = (i: Doc) => String(i.payNames || "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
// Биринчи инвесторни таваккал танламайди. Карта ёки исм аниқ мос келмаса — inv бўш, одам танлайди.
function matchInvestor(L: Inv[], R: Transfer, note: string): { inv: Inv | null; why: string } {
  if (!L.length) return { inv: null, why: "Иловада инвестор йўқ. Аввал «Инвестор ҳисоби» бўлимида қўшинг." };
  if (R.dir === "in") return { inv: null, why: "⚠️ Чекка кўра пул сизга тушган, инвесторга берилмаган. Текширинг." };
  const byNote = L.filter((i) => nameHit([i.name, ...payNames(i)], note)), byName = R.toName ? L.filter((i) => nameHit([i.name, ...payNames(i)], R.toName)) : [];
  if (R.toCard) {
    const c = L.filter((i) => payCards(i).includes(R.toCard));
    if (c.length === 1) {
      if (R.toName && payNames(c[0]).length && !byName.some((x) => x.id === c[0].id)) return { inv: null, why: `⚠️ Карта …${R.toCard} — ${esc(c[0].name)}, лекин чекдаги исм бошқа.` };
      if (byNote.length === 1 && byNote[0].id !== c[0].id) return { inv: null, why: `⚠️ Изоҳда ${esc(byNote[0].name)}, чекдаги карта эса ${esc(c[0].name)}ники.` };
      return { inv: c[0], why: `Карта …${R.toCard} тасдиқланган реквизитга мос` };
    }
    const odd = [...byName, ...byNote, ...(L.length === 1 ? L : [])].find((i) => payCards(i).length);
    if (odd) return { inv: null, why: `⚠️ Чекдаги карта …${R.toCard} ${esc(odd.name)}нинг созланган карталарига мос эмас.` };
  }
  const one = byName.length === 1 ? byName[0] : byNote.length === 1 && !byName.length ? byNote[0] : null;
  if (one && byNote.length === 1 && byNote[0].id !== one.id) return { inv: null, why: "⚠️ Изоҳдаги ва чекдаги исм ҳар хил." };
  if (one) return { inv: one, why: byName.length === 1 ? "Чекдаги исм мос" : "Изоҳдаги исм бўйича" };
  if (L.length === 1 && !payCards(L[0]).length && !payNames(L[0]).length && !R.toName) return { inv: L[0], why: "ℹ️ Қабул қилувчи чекдан аниқланмади, реквизити созланмаган. Текшириб тасдиқланг." };
  return { inv: null, why: R.toName ? `⚠️ Чекдаги қабул қилувчи: ${esc(R.toName)}. Қайси инвестор?` : "⚠️ Қабул қилувчи аниқ эмас. Қайси инвестор?" };
}
const invTag = async (id: string) => "i" + (await sha256(new TextEncoder().encode(id))).slice(0, 10);
async function pickKb(id: string, L: Inv[]) {
  const rows = [];
  for (const i of L.slice(0, 12)) rows.push([{ text: `👤 ${String(i.name).slice(0, 40)}`, callback_data: `rc:${await invTag(i.id)}:${id}` }]);
  return { inline_keyboard: [...rows, [{ text: "❌ Инвесторга эмас, бекор", callback_data: `rc:no:${id}` }]] };
}
const okKb = (id: string, name: string, many: boolean) => ({ inline_keyboard: [[{ text: many ? `✅ ${String(name).slice(0, 30)}га ёзиш` : "✅ Инвесторга ёзиш", callback_data: `rc:ok:${id}` }], [...(many ? [{ text: "🔄 Бошқа инвестор", callback_data: `rc:pick:${id}` }] : []), { text: "❌ Бекор", callback_data: `rc:no:${id}` }], [{ text: "🔄 Турини ўзгартириш", callback_data: `rc:kd:${id}` }]] });
const kindKb = (id: string) => { const b = Object.entries(KINDS).map(([k, t]) => ({ text: t, callback_data: `rc:k-${k}:${id}` })), u = Object.entries(UTIL).filter(([k]) => k !== "oth").map(([k, t]) => ({ text: "🏠 " + t, callback_data: `rc:u-${k}:${id}` })); return { inline_keyboard: [b.slice(0, 2), b.slice(2, 4), b.slice(4, 6), b.slice(6, 8), u.slice(0, 3), u.slice(3), [{ text: "‹ Орқага", callback_data: `rc:back:${id}` }]] }; };
// Мухаммадали қўлидаги пул. Илова билан бир хил формула (index.html, holdCalc): бирга ўзгартирилади.
const HOLDER = "Мухаммадали";
function cashHold(u: Awaited<ReturnType<typeof loadUser>>, today = tashkentToday()): number | null {
  const key = (c: Doc) => `${c.date} ${c.time}`;
  const c = Object.entries(u.settings as Record<string, Doc>).filter(([id, x]) => id.startsWith("cash-") && x && !x.void && x.date).map(([id, x]) => ({ ...x, id })).sort((a, b) => key(b).localeCompare(key(a)) || (+b.ts || 0) - (+a.ts || 0))[0];
  if (!c) return null;
  const after = (o: Doc) => { if (o.date !== c.date) return o.date > c.date; if (o.inCash === c.id) return false; const t = String(o.time || "").slice(0, 5); return t && t !== c.time ? t > c.time : (+o.ts || 0) > (+c.ts || 0); };
  const ok = (o: Doc) => +o.amount > 0 && o.date <= today && after(o), sum = (a: Doc[]) => a.reduce((n, o) => n + +o.amount, 0);
  // Машинани инвестор ўз пулига олади: айрилмайди (иловадаги holdBuy билан бир хил)
  const BUY = /(машина|авто(мобиль)?|mashina|avto(mobil)?)(ни|ni)?\s+(сотиб\s+ол|sotib\s+ol|харид|xarid)|(покупка|купля)\s+(авто|машин)/i;
  const buy = (o: Doc) => o.kind === "out" && !!o.capex && BUY.test((o.type || "") + " · " + (o.note || ""));
  const O = u.ops.filter((o: Doc) => o.type !== "Депозит" && !buy(o) && !(o.kind === "out" && o.payer === "investor") && ok(o)), P = u.all.filter((x) => x.coll === "payouts" && !x.data?.void && ok(x.data)).map((x) => x.data);
  return (+c.amount || 0) + sum(O.filter((o: Doc) => o.kind === "in")) - sum(O.filter((o: Doc) => o.kind === "out")) - sum(P);
}
// Инвестор ўзи тўлаган: машина сотиб олиш ёки катта таъмир (иловадаги opInv билан бир хил)
const BUY_RE = /(машина|авто(мобиль)?|mashina|avto(mobil)?)(ни|ni)?\s+(сотиб\s+ол|sotib\s+ol|харид|xarid)|(покупка|купля)\s+(авто|машин)/i;
const ownOut = (o: Doc) => o.kind === "out" && (o.payer === "investor" || (!!o.capex && BUY_RE.test((o.type || "") + " · " + (o.note || ""))));

// ---------- кунлик сверка (v317): 21:00 да Мухаммадалидан сўралади ----------
// Савол ҳолати rp_config «cashq:<эга>:<кун>» да: бир кунда бир марта юборилади. Санаш иловадаги «Пулни қайта санаш» билан бир хил ёзилади.
type CashQ = { msgs: { chat: string; mid: number }[]; ask?: string[]; done?: string };
const cashKey = (uid: string, day: string) => `cashq:${uid.slice(0, 8)}:${day}`;
const signed = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + money(Math.abs(n));
async function cashQ(uid: string, day: string): Promise<CashQ | null> {
  const { data, error } = await admin.from("rp_config").select("value").eq("key", cashKey(uid, day)).maybeSingle();
  if (error) throw new Error(error.message);
  try { return data?.value ? JSON.parse(data.value) : null; } catch { return null; }
}
const cashQSave = (uid: string, day: string, q: CashQ) => admin.from("rp_config").upsert({ key: cashKey(uid, day), value: JSON.stringify(q) });
// «Manzul» ҳам Мухаммадали: иккала профилга боради, бири жавоб берса кифоя
async function holderChats(): Promise<string[]> {
  const [a, p] = await Promise.all([admin.from("rp_allowed").select("tg_id,note,role"), admin.from("rp_profiles").select("tg_id,name")]);
  const names = new Map((p.data || []).map((x: Doc) => [String(x.tg_id), String(x.name || "")]));
  return (a.data || []).filter((x: Doc) => x.role !== "owner" && /му[хҳ]аммад\s*али|mu[hx]ammad\s*ali|manzul|манзул/i.test(`${x.note || ""} ${names.get(String(x.tg_id)) || ""}`)).map((x: Doc) => String(x.tg_id));
}
function cashAskText(u: Awaited<ReturnType<typeof loadUser>>, day: string, exp: number | null) {
  const head = `🧾 <b>Кунлик сверка</b> · ${day.split("-").reverse().join(".")}`;
  if (exp === null) return `${head}\n\nБошланғич сумма ҳали киритилмаган.\nҲозир картада ва қўлингизда <b>жами қанча пул бор?</b>\n\nШу хабарга «Жавоб» қилиб, фақат сонини ёзинг. Масалан: 5 000 000\n<i>Депозит пули кирмайди.</i>`;
  const s = (L: Doc[]) => L.reduce((a, o) => a + (+o.amount || 0), 0), T = u.ops.filter((o) => o.date === day && o.type !== "Депозит" && !ownOut(o));
  const paid = s(u.all.filter((x) => x.coll === "payouts" && !x.data?.void && x.data?.date === day).map((x) => x.data));
  return `${head}\n\nБугун тушди: ${money(s(T.filter((o) => o.kind === "in")))} сўм\nХаражат: ${money(s(T.filter((o) => o.kind === "out")))} сўм\nИнвесторга берилди: ${money(paid)} сўм\n\nҲисоб бўйича қўлингизда: <b>${money(exp)} сўм</b>\nҚўлингизда шунча борми?\n<i>Карта ва нақд бирга. Депозит пули кирмайди.</i>`;
}
const cashKb = (day: string, exp: number | null) => exp === null ? { force_reply: true, input_field_placeholder: "5 000 000" }
  : { inline_keyboard: [[{ text: "✅ Ҳа, шунча", callback_data: `ch:ok:${day}:${exp}` }, { text: "✏️ Йўқ, бошқа сумма", callback_data: `ch:no:${day}` }]] };
async function runCashCheck() {
  const day = tashkentToday();
  let sent = 0, failed = 0, skipped = 0;
  for (const uid of await activeUserIds()) {
    const own = await ownerChat(uid);
    if (!own || (await allowedRow(own))?.role !== "owner") continue;
    // Аввал банд қилинади, кейин юборилади: крон икки марта ишласа ҳам савол битта
    const lock = await admin.from("rp_config").insert({ key: cashKey(uid, day), value: '{"msgs":[]}' });
    if (lock.error) { if (/23505|duplicate/i.test(`${lock.error.code || ""} ${lock.error.message || ""}`)) skipped++; else failed++; continue; }
    const u = await loadUser(uid), exp = cashHold(u, day), q: CashQ = { msgs: [] };
    for (const chat of await holderChats()) {
      const r = await tg("sendMessage", { chat_id: chat, text: cashAskText(u, day, exp), parse_mode: "HTML", reply_markup: cashKb(day, exp) });
      if (r.ok) { sent++; q.msgs.push({ chat, mid: r.result?.message_id }); } else failed++;
    }
    await cashQSave(uid, day, q);
    if (!q.msgs.length) await notifyOwners(`⚠️ <b>Кунлик сверка сўралмади:</b> бот ${HOLDER}га ёза олмади. У ботни очиб /start босиши керак.`);
  }
  return { sent, failed, skipped };
}
// Санашни ёзиш: битта савол учун битта ёзув (ID кунга боғланган), иккинчи босиш янгисини қўшмайди
async function cashCount(uid: string, day: string, amount: number, by: string): Promise<"ok" | "already" | "error"> {
  const u = await loadUser(uid), was = cashHold(u), now = new Date(Date.now() + 5 * 36e5).toISOString();
  const data = { amount, date: now.slice(0, 10), time: now.slice(11, 16), ts: Date.now(), who: HOLDER, by: HOLDER, byTg: by, src: "bot", ...(was === null ? {} : { was }), created: now.slice(0, 10) };
  const ins = await admin.from("rp_docs").insert({ user_id: uid, coll: "settings", id: "cash-day-" + day, data });
  if (ins.error) return /23505|duplicate/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`) ? "already" : "error";
  const d = was === null ? 0 : amount - was;
  const text = was === null ? `✅ <b>Ёзилди: ${money(amount)} сўм.</b>\nШундан бошлаб ҳисоб ўзи юради.` : d === 0 ? `✅ <b>Сверка тўғри чиқди: ${money(amount)} сўм.</b>` : `⚠️ <b>Фарқ ${signed(d)} сўм.</b>\nҲисобда: ${money(was)} сўм\nСаналди: ${money(amount)} сўм\n${d < 0 ? "Харажат ёки инвесторга берилган пул ёзилмаган бўлиши мумкин." : "Кирим ёзилмаган бўлиши мумкин."}`;
  const q = (await cashQ(uid, day).catch(() => null)) || { msgs: [] };
  await cashQSave(uid, day, { ...q, ask: [], done: by });
  for (const m of q.msgs) await tg("editMessageText", { chat_id: m.chat, message_id: m.mid, text: `🧾 <b>Кунлик сверка</b> · ${day.split("-").reverse().join(".")}\n\n${text}`, parse_mode: "HTML", reply_markup: { inline_keyboard: [] } });
  if (!q.msgs.some((m) => m.chat === by) || was === null || d !== 0) await tg("sendMessage", { chat_id: by, text, parse_mode: "HTML" });
  if (was === null || d !== 0) { const own = await ownerChat(uid); for (const to of own ? await alertChats(own) : []) if (to !== by) await tg("sendMessage", { chat_id: to, text: `🧾 <b>${HOLDER}: кунлик сверка</b>\n${text}`, parse_mode: "HTML" }); }
  return "ok";
}
const CASH_NO = { already: "Бу сверка аввал ёзилган. Ўзгартириш иловада: «Қўлдаги пул».", error: "⚠️ Сақланмади. Қайта уриниб кўринг." };
async function cashAsk(uid: string, day: string, from: string) {
  const q = (await cashQ(uid, day)) || { msgs: [] };
  await cashQSave(uid, day, { ...q, ask: [...new Set([...(q.ask || []), from])] });
  return tg("sendMessage", { chat_id: from, parse_mode: "HTML", text: `🧾 Кунлик сверка · ${day.split("-").reverse().join(".")}\nКартада ва қўлингизда жами қанча бор? Фақат сонини ёзинг, масалан: 5 000 000`, reply_markup: { force_reply: true, input_field_placeholder: "5 000 000" } });
}
// deno-lint-ignore no-explicit-any
async function cashAnswer(q: any, data: string) {
  const [, act, day, expS] = data.split(":"), from = String(q.from.id), ans = (text: string, alert = false) => tg("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: alert });
  if (!(await canApprove(from))) return ans("Рухсат йўқ", true);
  const uid = await userIdByTg(from);
  if (!uid || !/^\d{4}-\d\d-\d\d$/.test(day)) return ans("Топилмади", true);
  if ((await cashQ(uid, day))?.done) return ans(CASH_NO.already, true);
  if (act === "no") { await ans("Суммани ёзинг"); return cashAsk(uid, day, from); }
  // Савол юборилгандан кейин янги ёзув тушган бўлса, «Ҳа» эски рақамга жавоб: янгиланган рақам билан қайта сўралади
  const u = await loadUser(uid), exp = cashHold(u);
  if (exp === null || exp !== Number(expS)) {
    await ans("Ҳисоб ўзгарди, янги рақамни текширинг", true);
    return tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: "🔄 Саволдан кейин янги ёзув тушди.\n" + cashAskText(u, day, exp), parse_mode: "HTML", reply_markup: exp === null ? { inline_keyboard: [] } : cashKb(day, exp) });
  }
  if (exp < 0) return ans("Ҳисоб минусда. «Йўқ, бошқа сумма»ни босиб, борини ёзинг.", true);
  const r = await cashCount(uid, day, exp, from);
  return ans(r === "ok" ? "Ёзилди" : CASH_NO[r], r !== "ok");
}
// Сумма матн билан: саволга «Жавоб» қилиб ёки «Бошқа сумма» босилгандан кейин оддий сон
// deno-lint-ignore no-explicit-any
async function cashSaid(m: any): Promise<boolean> {
  const text = String(m.text || "").trim(), from = String(m.from.id), rep = /Кунлик сверка · (\d\d)\.(\d\d)\.(\d{4})/.exec(String(m.reply_to_message?.text || ""));
  if (!text || text.startsWith("/") || (!rep && !/^\d[\d\s.,]*(сўм|сум|so'm)?$/i.test(text))) return false;
  if (!(await canApprove(from))) return false;
  const uid = await userIdByTg(from);
  if (!uid) return false;
  let day = rep ? `${rep[3]}-${rep[2]}-${rep[1]}` : "";
  if (!rep) for (let k = 0; k < 2 && !day; k++) { const d = new Date(Date.now() + 5 * 36e5 - k * 864e5).toISOString().slice(0, 10), q = await cashQ(uid, d); if (q && !q.done && q.ask?.includes(from)) day = d; }
  if (!day) return false;
  const say = (t: string) => tg("sendMessage", { chat_id: m.chat.id, text: t, parse_mode: "HTML", reply_to_message_id: m.message_id });
  // Фақат бутун сўм: «5 000 000», «5000000», «5.000.000». «5 млн», «1.5» каби ёзув тахмин қилинмайди
  const t = text.replace(/\s*(сўм|сум|so'm)$/i, "").replace(/\u00a0/g, " ").trim(), n = /^(\d+|\d{1,3}([ .,]\d{3})+)$/.test(t) ? Number(t.replace(/\D/g, "")) : NaN;
  if (!Number.isSafeInteger(n)) { await say("Тушунмадим. Суммани тўлиқ, фақат сон билан ёзинг. Масалан: 5 000 000"); await cashAsk(uid, day, from); return true; }
  const r = await cashCount(uid, day, n, from);
  if (r !== "ok") await say(CASH_NO[r]);
  return true;
}

// ---------- инвестор ҳисоботи: ҳар ойнинг 1-куни ўтган ой учун. Иловадаги monCalc билан бир хил формула ----------
const MONTHS_UZ = ["Январ", "Феврал", "Март", "Апрел", "Май", "Июн", "Июл", "Август", "Сентябр", "Октябр", "Ноябр", "Декабр"];
function monCalc(u: Awaited<ReturnType<typeof loadUser>>, m: string, today = tashkentToday()) {
  const ok = (o: Doc) => +o.amount > 0 && o.date <= today && String(o.date).slice(0, 7) === m, sum = (L: Doc[]) => L.reduce((a, o) => a + +o.amount, 0);
  const O = u.ops.filter((o) => o.type !== "Депозит" && ok(o)), pay = u.all.filter((x) => x.coll === "payouts" && !x.data?.void && ok(x.data)).map((x) => x.data);
  const veh = (o: Doc) => o.vehicle || u.rentals.find((r) => r.id === o.rental)?.vehicle || u.all.find((x) => x.coll === "rentals" && x.id === o.rental)?.data?.vehicle || "";
  const kind = (o: Doc) => o.rental || o.type === "Автомобиль ижараси" || (o.vehicle && /ижара/i.test(o.type || "")) ? "Машина ижараси" : o.contract || o.property ? "Квартира ижараси" : o.type;
  const by = (L: Doc[], f: (o: Doc) => string) => { const g: Record<string, number> = {}; for (const o of L) { const k = f(o) || "Бошқа"; g[k] = (g[k] || 0) + +o.amount; } return Object.entries(g).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
  const inc = O.filter((o) => o.kind === "in"), out = O.filter((o) => o.kind === "out" && !ownOut(o)), own = O.filter(ownOut);
  const C: Record<string, { v: string; inc: number; out: number; net: number }> = {};
  for (const o of O) { const v = veh(o); if (!v || (o.kind === "out" && o.capex)) continue; const c = C[v] ||= { v, inc: 0, out: 0, net: 0 }; if (o.kind === "in") c.inc += +o.amount; else c.out += +o.amount; c.net = c.inc - c.out; }
  return { m, inc: sum(inc), out: sum(out), own: sum(own), pay: sum(pay), left: sum(inc) - sum(out) - sum(pay), incBy: by(inc, kind), outBy: by(out, (o) => o.type), payBy: by(pay, (p) => p.what || "Инвесторга пул"), cars: Object.values(C).sort((a, b) => b.net - a.net || a.v.localeCompare(b.v)) };
}
function monText(u: Awaited<ReturnType<typeof loadUser>>, m: string) {
  const x = monCalc(u, m), hold = cashHold(u), n = (a: number) => (a < 0 ? "−" : "") + money(Math.abs(a)), li = (L: [string, number][]) => L.slice(0, 12).map(([k, v]) => `   • ${esc(k)}: ${money(v)}`);
  const name = (id: string) => { const v = u.vehicles.find((v) => v.id === id) || u.all.find((x) => x.coll === "vehicles" && x.id === id)?.data || {}; return `${v.name || [v.brand, v.model].filter(Boolean).join(" ") || "Машина"} ${v.plate || ""}`.trim(); };
  const L = [`📅 <b>Инвестор ҳисоботи: ${MONTHS_UZ[+m.slice(5) - 1]} ${m.slice(0, 4)}</b>`, "", `Тушди: <b>${money(x.inc)} сўм</b>`, ...li(x.incBy), `Харажат: <b>${money(x.out)} сўм</b>`, ...li(x.outBy), `Инвесторга берилди: <b>${money(x.pay)} сўм</b>`, ...li(x.payBy), "", `Шу ойдан қолди: <b>${n(x.left)} сўм</b>`,
    ...(x.own ? [`Инвестор ўзи тўлаган (айрилмади): ${money(x.own)} сўм`] : []), hold === null ? `${HOLDER}даги жами пул ҳали санаб ёзилмаган.` : `${HOLDER}да ҳозир жами: ${n(hold)} сўм`];
  if (x.cars.length) L.push("", "🚗 <b>Машиналар соф фойдаси</b>", ...x.cars.map((c) => `${esc(name(c.v))}: <b>${n(c.net)}</b> (кирим ${money(c.inc)}, харажат ${money(c.out)})`));
  return L.join("\n");
}
async function runMonthReport(month = "") {
  const t = tashkentToday(), m = /^\d{4}-\d\d$/.test(month) ? month : new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 2, 1)).toISOString().slice(0, 7);
  let sent = 0;
  for (const uid of await activeUserIds()) {
    const own = await ownerChat(uid);
    if (!own || (await allowedRow(own))?.role !== "owner") continue;
    const lock = await admin.from("rp_config").insert({ key: `monrep:${uid.slice(0, 8)}:${m}`, value: "1" });
    if (lock.error) continue; // бу ой учун юборилган
    const text = monText(await loadUser(uid), m), { data } = await admin.from("rp_allowed").select("tg_id").eq("report", true);
    // Telegram чегараси 4096 белги: узун бўлса, қаторлар бўйича бўлинади
    const parts: string[] = []; for (const l of text.split("\n")) { if (!parts.length || parts[parts.length - 1].length + l.length > 3800) parts.push(l); else parts[parts.length - 1] += "\n" + l; }
    for (const r of data || []) for (const [i, p] of parts.entries()) { const x = await tg("sendMessage", { chat_id: r.tg_id, text: p, parse_mode: "HTML", ...(i === parts.length - 1 ? { reply_markup: openKb } : {}) }); if (x.ok && !i) sent++; }
  }
  return { month: m, sent };
}
// Битта пул икки марта айрилмасин: худди шу сумма харажатга ёзилган ёки машинамизнинг тўланмаган жаримаси бўлса, аввал огоҳлантиради.
// Жарима харажати 45 кунгача изланади (иловада босилган кун чек санасидан фарқ қилади) ва комиссиясиз сумма билан ҳам солиштирилади.
const feeOf = (a: number, x: number) => x > 0 && a >= x && a <= Math.round(x * 1.03); // комиссия 3% гача
function spentTwin(u: Awaited<ReturnType<typeof loadUser>>, r: Doc): string {
  const a = Number(r.amount), d = r.paid_date || tashkentToday(), gap = (x: string) => Math.abs(Date.parse(x) - Date.parse(d)) / 864e5;
  const o = u.ops.find((x: Doc) => x.kind === "out" && +x.amount === a && x.date && gap(x.date) <= 1) || u.ops.find((x: Doc) => x.kind === "out" && x.date && gap(x.date) <= 45 && (x.fine || x.type === "Жарима") && (+x.amount === a || (r.flags?.kind === "jar" && feeOf(a, +x.amount))));
  if (o) return `⚠️ <b>Шу сумма харажатга аввал ёзилган:</b> ${esc(o.type || "")}, ${dmy(o.date)}${o.note ? ", " + esc(String(o.note).slice(0, 80)) : ""}.\nЎша пул бўлса, иккинчи марта ёзилмасин.`;
  const f = r.flags?.kind === "jar" ? u.all.find((x) => x.coll === "fines" && !x.data?.void && x.data?.paid && x.data?.payer !== "owner" && x.data?.date <= d && feeOf(a, +x.data.paidAmount || 0))?.data as Doc | undefined : undefined;
  if (f) return `⚠️ <b>Иловада шундай жарима тўланган деб турибди:</b> ${esc(finePlate(u, f))}, ${dmy(f.date)}${f.payer === "driver" ? ", «Ҳайдовчи тўлади»" : ""}.\nШу жарима бўлса ва пулини сиз тўлаган бўлсангиз, бу ерда «Ўша тўлов»ни, иловада «Хато», кейин «Мен тўладим»ни босинг.`;
  return "";
}
// Чек машинамизнинг жаримаси учунми: шу суммага мос (100%, 70%, 50%) тўланмаган жарималар. Ҳайдовчиси тасдиқланмагани кирмайди.
// Расмдан «тўланган» деб ўқилган, лекин ким тўлагани белгиланмаган жарима ҳам очиқ: тўлов чеки келса, ўшанга ёзилади.
const fineOpen = (f: Doc) => !f.paid || (!!f.paidSeen && !f.payer);
function fineHits(u: Awaited<ReturnType<typeof loadUser>>, r: Doc): Doc[] {
  // Жарима чекида комиссия бўлиши мумкин. Чекда «жарима» сўзи ўқилмаган бўлса ҳам (картага ўтказма эмас), суммаси айнан мос келса сўралади.
  const jar = r.flags?.kind === "jar"; if (!jar && r.flags?.kind !== "bsh" && r.flags?.kind !== "dav") return [];
  const a = Number(r.amount), d = r.paid_date || tashkentToday();
  return u.all.filter((x) => x.coll === "fines" && !x.data?.void && fineOpen(x.data) && !x.data?.needsCheck && x.data?.date <= d && [100, 70, 50].some((k) => { const s = Math.round(+x.data.amount * k / 100); return s === a || (jar && feeOf(a, s)); })).map((x) => ({ ...x.data, id: x.id })).slice(0, 4);
}
const jarWhy = (r: Doc) => r.flags?.kind === "jar" ? "⚠️ Бу жарима чеки, лекин иловада унга мос тўланмаган жарима йўқ. Машинамизники бўлса, инвесторга ёзманг: аввал жарима қарорининг расмини ботга юборинг, кейин чекни яна кўрамиз." : "";
const finePlate = (u: Awaited<ReturnType<typeof loadUser>>, f: Doc) => String(u.vehicles.find((v: Doc) => v.id === f.vehicle)?.plate || "машина");
// Илова билан бир хил (fineWho): ёзилган исм, бўлмаса шу санада машинани минган ҳайдовчи.
const fineWho = (u: Awaited<ReturnType<typeof loadUser>>, f: Doc) => String(f.driverName || u.rentals.find((x: Doc) => x.vehicle === f.vehicle && x.from <= f.date && (x.end || (x.daily ? "9" : x.to || "9")) >= f.date)?.tenant || "");
const fineTag = async (id: string) => "q" + (await sha256(new TextEncoder().encode(id))).slice(0, 10);
const fineAsk = (u: Awaited<ReturnType<typeof loadUser>>, F: Doc[]) => `🚓 <b>Машинамизнинг жаримаси бўлиши мумкин:</b>\n${F.map((f) => `• ${esc(finePlate(u, f))}, ${esc(fineWho(u, f) || "ҳайдовчи топилмади")}, ${dmy(f.date)}`).join("\n")}\nЎша бўлса, пастдаги тугмани босинг: пул ижара пулидан айрилади ва ҳайдовчига қарз ёзилади. Инвесторга ёзилмайди.`;
async function fineKb(id: string, u: Awaited<ReturnType<typeof loadUser>>, F: Doc[]) {
  const rows = [];
  for (const f of F) rows.push([{ text: `🚓 ${finePlate(u, f)} · ${fineWho(u, f) || "ҳайдовчисиз"} қарзига`.slice(0, 60), callback_data: `rc:${await fineTag(f.id)}:${id}` }]);
  return { inline_keyboard: [...rows, [{ text: "👤 Йўқ, инвесторнинг жаримаси", callback_data: `rc:fo:${id}` }], [{ text: "🔄 Турини ўзгартириш", callback_data: `rc:kd:${id}` }, { text: "❌ Бекор", callback_data: `rc:no:${id}` }]] };
}
// Жаримани биз тўладик: харажат (finex_<жарима>_<n>), жарима «тўланган, payer owner», кейин чек. Иловадаги «Мен тўладим» билан бир хил ёзувлар.
// Узилса, қайта босилганда қолган жойидан давом этади: харажат ID си банд бўлса иккинчиси ёзилмайди.
async function payFine(r: Doc, u: Awaited<ReturnType<typeof loadUser>>, fid: string, actor: string): Promise<string> {
  const must = <T>(x: { data: T; error: { message?: string } | null }) => { if (x.error) throw new Error(x.error.message || "база хатоси"); return x.data; };
  const f = u.all.find((x) => x.coll === "fines" && x.id === fid)?.data as Doc | undefined, today = tashkentToday(), a = Number(r.amount), base = Math.round(+f?.amount || 0);
  if (!f || f.void) return "gone";
  if (r.flags?.state === "bad") return "not_paid";
  if (u.all.some((x) => x.coll === "payouts" && x.id === "po_" + r.id && !x.data?.void)) return "payout";
  const d = r.paid_date && r.paid_date <= today ? r.paid_date : today;
  const op = (id: string) => u.all.find((x) => x.coll === "ops" && x.id === id)?.data as Doc | undefined;
  let n = 0; while (op(`finex_${fid}_${n}`)?.void) n++;
  const oid = `finex_${fid}_${n}`, old = op(oid);
  // Шу чиқим аввал қўлда ёзилган бўлса (иловадаги fineExp билан бир хил шарт), иккинчи марта ёзилмайди
  const had = !old && u.ops.some((o: Doc) => o.kind === "out" && !o.fine && o.vehicle === f.vehicle && +o.amount === a && Math.abs(Date.parse(o.date) - Date.parse(d)) <= 3 * 864e5 && /жарима|штраф|jarima/i.test(`${o.type || ""} ${o.note || ""}`));
  if (!fineOpen(f) && !(f.payer === "owner" && (old?.receipt === r.id || f.payReceipt === r.id))) return "paid";
  if (old && old.receipt !== r.id) return "paid";
  if (!old && !had && fineOpen(f)) {
    const ins = await admin.from("rp_docs").insert({ user_id: r.user_id, coll: "ops", id: oid, data: { kind: "out", type: "Жарима", capex: false, vehicle: f.vehicle, fine: fid, amount: a, date: d, ...(r.paid_time ? { time: String(r.paid_time).slice(0, 5) } : {}), method: "Банк картаси", note: `Жарима тўланди: ${fineWho(u, f) || "—"}, ${dmy(f.date)} (бот)${r.txn ? " №" + r.txn : ""}`, usdRate: 0, ts: Date.now(), by: actor, receipt: r.id } });
    if (ins.error) { if (/23505|duplicate/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`)) return "paid"; throw new Error(ins.error.message); }
  }
  if (fineOpen(f)) must(await admin.from("rp_docs").update({ data: { ...f, paid: true, payer: "owner", payBy: actor, paidDate: d, paidAmount: a, paidPct: base ? Math.round(a / base * 100) : 100, payOp: had ? "" : oid, payReceipt: r.id } }).eq("user_id", r.user_id).eq("coll", "fines").eq("id", fid));
  must(await admin.from("rp_receipts").update({ status: "approved", decided_at: new Date().toISOString(), contract_id: "fine:" + fid, flags: { ...r.flags, fine: fid, by: actor } }).eq("id", r.id).in("status", ["pending", "error"]).select("id"));
  return "ok";
}
// v316 (эга, 24.12): рўйхатдан ўтказиш, нотариус, ишончнома ва суғуртани Мухаммадали тўлайди. Бундай чек келса битта савол: янги машина ҳужжатигами?
// Машина танланса, пул инвесторга эмас, шу машинанинг харажатига ёзилади ва қўлдаги пулдан айрилади. Янги машинада таннархга киради (capex).
const CAR_DOC: Record<string, string> = { dav: "Рўйхатдан ўтказиш", not: "Нотариус / ишончнома", sug: "Суғурта (ОСАГО)" };
const isCarDoc = (r: Doc) => !!CAR_DOC[r.flags?.kind] && !r.flags?.notCar && r.flags?.state !== "bad";
const CAR_ASK = "🆕 <b>Янги олинган машина ҳужжатигами?</b>";
const carKb = (id: string) => ({ inline_keyboard: [[{ text: "✅ Ҳа, янги машинага", callback_data: `rc:nc:${id}` }], [{ text: "🚗 Йўқ, олдинги машинамизга", callback_data: `rc:oc:${id}` }], [{ text: "👤 Йўқ, инвестор учун", callback_data: `rc:nn:${id}` }], [{ text: "🔄 Турини ўзгартириш", callback_data: `rc:kd:${id}` }, { text: "❌ Бекор", callback_data: `rc:no:${id}` }]] });
const carTag = async (id: string) => (await sha256(new TextEncoder().encode(id))).slice(0, 10);
async function carPickKb(id: string, u: Awaited<ReturnType<typeof loadUser>>, fresh: boolean) {
  const V = u.vehicles.filter((v: Doc) => !v.void).sort((a: Doc, b: Doc) => String(b.buyDate || "").localeCompare(String(a.buyDate || "")) || (+b.created || 0) - (+a.created || 0)).slice(0, fresh ? 6 : 40);
  const B = [];
  for (const v of V) B.push({ text: `${v.plate || "рақамсиз"} · ${v.name || ""}`.slice(0, 40), callback_data: `rc:${fresh ? "vn" : "vo"}${await carTag(v.id)}:${id}` });
  const rows = fresh ? B.map((b) => [b]) : B.reduce((a: typeof B[], b, i) => { if (i % 2) a[a.length - 1].push(b); else a.push([b]); return a; }, []);
  return { inline_keyboard: [...rows, [{ text: "‹ Орқага", callback_data: `rc:back:${id}` }]] };
}
// Узилса, шу тугма яна босилганда қолган жойидан давом этади: харажат ID си чекдан олинади, иккинчиси ёзилмайди.
async function payCar(r: Doc, u: Awaited<ReturnType<typeof loadUser>>, v: Doc, fresh: boolean, actor: string): Promise<string> {
  if (r.flags?.state === "bad") return "not_paid";
  if (!(Number.isSafeInteger(Number(r.amount)) && Number(r.amount) > 0)) return "bad_amount";
  if (u.all.some((x) => x.coll === "payouts" && x.id === "po_" + r.id && !x.data?.void) || u.ops.some((o: Doc) => o.fine && o.receipt === r.id)) return "payout";
  const today = tashkentToday(), id = "cx_" + r.id, old = u.all.find((x) => x.coll === "ops" && x.id === id)?.data as Doc | undefined;
  if (old && old.vehicle !== v.id) return "other";
  if (!old) {
    const ins = await admin.from("rp_docs").insert({ user_id: r.user_id, coll: "ops", id, data: { kind: "out", type: CAR_DOC[r.flags?.kind] || "Бошқа", capex: fresh, vehicle: v.id, amount: Number(r.amount), date: r.paid_date && r.paid_date <= today ? r.paid_date : today, ...(r.paid_date && r.paid_date <= today && r.paid_time ? { time: String(r.paid_time).slice(0, 5) } : {}), method: "Банк картаси", note: [fresh ? "Янги машина ҳужжати" : "Машина ҳужжати", r.flags?.for, r.flags?.note, "(бот)" + (r.txn ? " №" + r.txn : "")].filter(Boolean).join(", "), usdRate: 0, ts: Date.now(), by: actor, receipt: r.id } });
    if (ins.error && !/23505|duplicate/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`)) throw new Error(ins.error.message);
  }
  const up = await admin.from("rp_receipts").update({ status: "approved", decided_at: new Date().toISOString(), contract_id: "car:" + v.id, flags: { ...r.flags, car: v.id, by: actor } }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
  if (up.error) throw new Error(up.error.message);
  return "ok";
}
// v318 (эга, 24.12): свет, газ, сув чеки. Лицевой счёт бўйича уй топилса, бот ўзи шу уйга харажат қилиб ёзади ва қўлдаги пулдан айирилади.
// Ноаниқ жойи бўлса (уй топилмаган, сумма ёки ҳолат аниқ ўқилмаган, шу сумма аввал ёзилган) ўзи ёзмайди, тугма билан сўрайди.
const aptTag = async (id: string) => "h" + (await sha256(new TextEncoder().encode(id))).slice(0, 10);
const aptName = (p: Doc | undefined) => String(p?.name || "уй");
// Уйлар рўйхати: бир уйнинг хоналари битта қатор. id — биринчи хонаники (ёзув шунга боғланади), rooms — ҳамма хоналари. Битта хонали уй ўз номида қолади.
function homesOf(P: Doc[]): Doc[] {
  const G = new Map<string, Doc[]>();
  for (const p of [...P].sort((a, b) => aptName(a).localeCompare(aptName(b), "ru", { numeric: true }))) { const k = houseKey(p.name) || String(p.id); G.set(k, [...(G.get(k) || []), p]); }
  return [...G.values()].map((L) => ({ id: L[0].id, name: L.length > 1 ? houseName(L[0].name) : aptName(L[0]), rooms: L.map((p) => String(p.id)) }) as unknown as Doc);
}
const homeOf = (u: { properties: Doc[] }, pid: unknown) => homesOf(u.properties).find((h) => h.rooms.includes(String(pid)));
const utilName = (r: Doc) => (UTIL[r.flags?.util] || UTIL.oth) + (r.flags?.util === "nalog" ? `, ${r.flags.year} йил` : "");
const accLbl = (r: Doc) => r.flags?.util === "nalog" ? "Кадастр рақами" : "Лицевой счёт";
// Уйнинг шу йилги солиқ тўловлари. Йили ёзилмаган бўлса, тўланган сана бўйича.
const taxOps = (u: { ops: Doc[] }, p: Doc, year: string) => u.ops.filter((o) => !o.void && o.kind === "out" && o.util === "nalog" && p.rooms.includes(o.property) && String(o.year || o.date || "").slice(0, 4) === year);
function taxPaid(u: { ops: Doc[] }, r: Doc, p: Doc): string {
  const L = r.flags?.util === "nalog" ? taxOps(u, p, r.flags.year).filter((o) => o.receipt !== r.id) : [];
  return L.length ? `⚠️ <b>${esc(aptName(p))}нинг ${r.flags.year} йилги солиғи аввал ҳам ёзилган:</b> ${L.slice(0, 4).map((o) => `${money(+o.amount)} сўм, ${dmy(o.date)}`).join("; ")}.\nБўлиб тўланаётган бўлса, ёзаверинг.` : "";
}
const isAptRc = (r: Doc) => String(r.contract_id).startsWith("apt:");
// Шу чекнинг ёзувлари: kx_<чек>, бекор қилингандан кейин қайта ёзилса kx_<чек>_1 ва ҳоказо
const aptOps = (u: Awaited<ReturnType<typeof loadUser>>, r: Doc) => u.all.filter((x) => x.coll === "ops" && (x.id === "kx_" + r.id || String(x.id).startsWith("kx_" + r.id + "_")));
function aptCard(r: Doc, why: string) {
  const f = r.flags || {};
  return [`🏠 <b>${f.util === "nalog" ? "Уй солиғи" : "Коммунал тўлов"}</b>${r.provider ? " · " + r.provider : ""}`, `Тури: <b>${utilName(r)}</b>`,
    `${accLbl(r)}: ${f.acc ? `<code>${esc(f.acc)}</code>` : "ўқилмади"}`,
    `Сумма: <b>${money(Number(r.amount))} сўм</b>${f.noteSum ? " (изоҳдан олинди)" : f.low ? " ⚠️ аниқ ўқилмади, текширинг" : ""}`,
    f.clash ? `⚠️ Иккинчи ўқишда бошқа сумма чиқди: ${money(f.clash)} сўм` : "",
    r.paid_date ? `Сана: ${dmy(r.paid_date)}${r.paid_time ? " " + r.paid_time : ""}` : "Сана: ўқилмади (бугун ёзилади)",
    r.txn ? `Тўлов рақами: <code>${esc(r.txn)}</code>` : "",
    f.state === "ok" ? "Ҳолати: чекда «муваффақиятли»" : f.state === "bad" ? "❌ Чекка кўра тўлов ЎТМАГАН ёки кутилмоқда" : "⚠️ Чекда «муваффақиятли» ёзуви аниқ эмас",
    f.maybe ? "⚠️ Шу суммада ва санада ўхшаш чек бор. Бошқа тўлов эканини текширинг." : "", why ? "\n" + why : ""].filter(Boolean).join("\n");
}
// Топилган уй тепада туради, қолганлари номи бўйича
async function aptKb(r: Doc, u: Awaited<ReturnType<typeof loadUser>>) {
  const no = { text: "❌ Бекор", callback_data: `rc:no:${r.id}` };
  if (r.flags?.state === "bad") return { inline_keyboard: [[no]] };
  const H: string[] = r.flags?.accHit || [], P = homesOf(u.properties), rows = [];
  for (const p of P.filter((p) => H.includes(p.id))) rows.push([{ text: `✅ ${aptName(p).slice(0, 40)}га ёзиш`, callback_data: `rc:${await aptTag(p.id)}:${r.id}` }]);
  let two: { text: string; callback_data: string }[] = [];
  for (const p of P.filter((p) => !H.includes(p.id)).slice(0, 60)) { two.push({ text: `🏠 ${aptName(p).slice(0, 28)}`, callback_data: `rc:${await aptTag(p.id)}:${r.id}` }); if (two.length === 2) { rows.push(two); two = []; } }
  if (two.length) rows.push(two);
  return { inline_keyboard: [...rows, [{ text: "👤 Уйимизники эмас, инвестор учун", callback_data: `rc:hi:${r.id}` }], [{ text: "🔄 Турини ўзгартириш", callback_data: `rc:kd:${r.id}` }, no]] };
}
function aptWhy(r: Doc, u: Awaited<ReturnType<typeof loadUser>>): string {
  const H: string[] = r.flags?.accHit || [];
  if (r.flags?.state === "bad") return "";
  if (H.length === 1) return `${r.flags?.byNote ? "Изоҳ" : accLbl(r)} бўйича: <b>${esc(aptName(homeOf(u, H[0])))}</b>. Текшириб, тугмани босинг.`;
  if (H.length > 1) return r.flags?.byNote ? "⚠️ Изоҳ ва чекдаги рақам битта уйни кўрсатмаяпти. Қайси уй?" : `⚠️ Бу ${r.flags?.util === "nalog" ? "кадастр рақами" : "лицевой счёт"} бир нечта уйга ёзилган. Қайси уй?`;
  if (r.flags?.util === "nalog") return `🏠 <b>Қайси уйники?</b>\n${r.flags?.acc ? "Бу кадастр рақами ҳеч бир уйга ёзилмаган." : "Чекда кадастр рақами кўринмади."}\nЧекни юборганда изоҳга уй номини ёзсангиз (масалан: <code>Асака солиқ</code>), бот ўзи ёзади.`;
  if (!u.properties.some((p) => Object.values(UTIL_F).some((f) => p[f]))) return "🏠 <b>Қайси уйники?</b>\nКвартираларга лицевой счёт ҳали киритилмаган. Иловада «Квартиралар → Таҳрирлаш»да ёзсангиз, кейинги чекни бот ўзи шу уйга ёзади.";
  return `🏠 <b>Қайси уйники?</b>\n${r.flags?.acc ? "Бу лицевой счёт ҳеч бир квартирага ёзилмаган." : "Чекда лицевой счёт ўқилмади."}`;
}
// Шу тўлов харажатга чексиз (қўлда) ёзилганми: бошқа уй ёки машинанинг харажати ҳисобга олинмайди. Бошқа чекдан ёзилгани алоҳида тўлов: такрор чекни findSame ушлайди.
function aptTwin(u: Awaited<ReturnType<typeof loadUser>>, r: Doc, p: Doc): string {
  const a = Number(r.amount), d = r.paid_date || tashkentToday();
  const o = u.ops.find((x: Doc) => x.kind === "out" && !x.receipt && !x.vehicle && (!x.property || p.rooms.includes(x.property)) && feeOf(Math.max(a, +x.amount || 0), Math.min(a, +x.amount || 0)) && x.date && Math.abs(Date.parse(x.date) - Date.parse(d)) <= 2 * 864e5);
  return o ? `⚠️ <b>Шу тўлов харажатга аввал ёзилганга ўхшайди:</b> ${esc(o.type || "")}, ${money(+o.amount)} сўм, ${dmy(o.date)}${o.note ? ", " + esc(String(o.note).slice(0, 80)) : ""}.\nЎша пул бўлса, иккинчи марта ёзилмасин.` : "";
}
// Узилса, қайта босилганда қолган жойидан давом этади: ёзув ID си чекдан олинади, иккинчиси ёзилмайди.
async function payApt(r: Doc, u: Awaited<ReturnType<typeof loadUser>>, p: Doc, actor: string, auto = false): Promise<string> {
  if (r.flags?.state === "bad") return "not_paid";
  if (!(Number.isSafeInteger(Number(r.amount)) && Number(r.amount) > 0)) return "bad_amount";
  if (u.all.some((x) => x.coll === "payouts" && x.id === "po_" + r.id && !x.data?.void)) return "payout";
  const today = tashkentToday(), mine = aptOps(u, r), old = mine.find((x) => !x.data?.void), n = mine.length, id = "kx_" + r.id + (n ? "_" + n : "");
  if (old && !p.rooms.includes(old.data.property)) return "other";
  if (!old) {
    const past = r.paid_date && r.paid_date <= today, util = UTIL[r.flags?.util] ? r.flags.util : "oth";
    const ins = await admin.from("rp_docs").insert({ user_id: r.user_id, coll: "ops", id, data: { kind: "out", type: "Коммунал", util, ...(util === "nalog" ? { year: r.flags.year } : {}), property: p.id, amount: Number(r.amount), date: past ? r.paid_date : today, ...(past && r.paid_time ? { time: String(r.paid_time).slice(0, 5) } : {}), method: "Банк картаси", note: [util === "nalog" ? utilName(r) : UTIL[util], aptName(p), r.flags?.note, "(бот)" + (r.txn ? " №" + r.txn : "")].filter(Boolean).join(", "), usdRate: 0, ts: Date.now(), by: actor, receipt: r.id, ...(auto ? { auto: true } : {}) } });
    if (ins.error) {
      if (!/23505|duplicate/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`)) throw new Error(ins.error.message);
      const w = await admin.from("rp_docs").select("data").eq("user_id", r.user_id).eq("coll", "ops").eq("id", id).maybeSingle(); // шу пайтда бошқа ходим ёзиб улгурган
      if (w.error) throw new Error(w.error.message);
      if (!p.rooms.includes(w.data?.data?.property)) return "other";
    }
  }
  const up = await admin.from("rp_receipts").update({ status: "approved", decided_at: new Date().toISOString(), contract_id: "apt:" + p.id, flags: { ...r.flags, apt: p.id, by: actor, ...(auto ? { autoApt: true } : {}) } }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
  if (up.error) throw new Error(up.error.message);
  return "ok";
}
async function aptDone(r: Doc, p: Doc, auto: boolean) {
  const u = await loadUser(r.user_id), hold = cashHold(u), today = tashkentToday(), d = r.paid_date && r.paid_date <= today ? r.paid_date : today;
  const M = u.ops.filter((o: Doc) => o.kind === "out" && o.type === "Коммунал" && o.util !== "nalog" && p.rooms.includes(o.property) && String(o.date).slice(0, 7) === d.slice(0, 7)).reduce((a: number, o: Doc) => a + (+o.amount || 0), 0);
  const tax = r.flags?.util === "nalog", part = tax && aptOps(u, r).some((x) => !x.data?.void && x.data?.part), Y = tax ? taxOps(u, p, r.flags.year).reduce((a: number, o: Doc) => a + (+o.amount || 0), 0) : 0;
  return { text: `✅ <b>${esc(aptName(p))}: ${utilName(r)} ${part ? "бир қисми " : ""}тўланди</b>${auto ? `\n${r.flags?.byNote ? "Изоҳдаги уй номи" : accLbl(r)} бўйича ўзи ёзилди` : ""}${p.rooms.length > 1 ? `\nҲамма ${p.rooms.length} та хонага битта тўлов` : ""}${r.flags?.acc ? `\n${accLbl(r)}: <code>${esc(r.flags.acc)}</code>` : ""}\nСумма: <b>${money(Number(r.amount))} сўм</b> · ${dmy(d)}\n${tax ? `Шу уйга ${r.flags.year} йил солиғи: ${money(Y)}` : `Шу уйга шу ойда коммунал: ${money(M)}`} сўм\n${HOLDER}даги пулдан айрилди, инвесторга ёзилмади.\n${HOLDER}да қолди: ${hold == null ? "ҳали киритилмаган (иловада пулни санаб ёзинг)" : `<b>${money(hold)} сўм</b>`}`,
    kb: { inline_keyboard: [...(tax ? [[part ? { text: "✅ Йиллик солиқ тўлиқ тўланди", callback_data: `rc:hf:${r.id}` } : { text: "½ Бу солиқнинг бир қисми", callback_data: `rc:hp:${r.id}` }]] : []), [{ text: "↩️ Хато, бошқа уйга ёзиш ёки бекор", callback_data: `rc:hu:${r.id}` }]] } };
}
async function aptReceipt(r: Doc, u: Awaited<ReturnType<typeof loadUser>>, from: string, chat: number, sure: boolean) {
  const say = (text: string, kb: unknown) => tg("sendMessage", { chat_id: chat, text: text.slice(0, 3900), parse_mode: "HTML", reply_markup: kb });
  const H: string[] = r.flags.accHit, p = H.length === 1 ? homeOf(u, H[0]) : undefined, today = tashkentToday();
  const twin = p ? aptTwin(u, r, p) || taxPaid(u, r, p) : "", fresh = !!r.paid_date && r.paid_date <= today && Date.parse(today) - Date.parse(r.paid_date) <= 45 * 864e5;
  if (p && sure && fresh && r.flags.state === "ok" && !twin) {
    try { if ((await payApt(r, u, p, from, true)) === "ok") { const d = await aptDone(r, p, true); return await say(d.text, d.kb); } }
    catch (e) { console.error("apt auto", e); return await say(aptCard(r, `⚠️ Охиригача сақланмади. «${esc(aptName(p))}га ёзиш»ни босинг, икки марта ёзилмайди.`), await aptKb(r, u)); }
  }
  return await say(aptCard(r, [twin, aptWhy(r, u)].filter(Boolean).join("\n")), await aptKb(r, u));
}
// Коммунал чеки тугмалари. Тури бошқа деб ўзгартирилса, чек инвестор томонига ўтади ва уни decidePayout давом эттиради.
// deno-lint-ignore no-explicit-any
async function decideApt(q: Record<string, any>, act: string, r: Record<string, any>, uid: string): Promise<unknown> {
  const from = String(q.from.id), ans = (text: string, show_alert = false) => tg("answerCallbackQuery", { callback_query_id: q.id, text, show_alert });
  const edit = (t: string, kb: unknown = { inline_keyboard: [] }) => tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: t.slice(0, 3900), parse_mode: "HTML", reply_markup: kb });
  const u = await loadUser(uid), live = aptOps(u, r).filter((x) => !x.data?.void);
  const drop = async () => { for (const x of live) { const w = await admin.from("rp_docs").update({ data: { ...x.data, void: true, voidBy: from, voidAt: new Date().toISOString() } }).eq("user_id", r.user_id).eq("coll", "ops").eq("id", x.id); if (w.error) throw new Error(w.error.message); } };
  if (act === "hu") { // ёзилганини бекор қилиб, уйни қайта танлаш
    if (r.status !== "approved") return ans("Аллақачон бекор қилинган");
    try {
      await drop();
      r = { ...r, status: "pending", contract_id: "apt:", flags: { ...r.flags, apt: "", twinOk: "" } };
      const w = await admin.from("rp_receipts").update({ status: "pending", decided_at: null, contract_id: "apt:", flags: r.flags }).eq("id", r.id).eq("status", "approved").select("id");
      if (w.error) throw new Error(w.error.message);
    } catch (e) { console.error("apt undo", e); return ans("⚠️ Охиригача сақланмади. Шу тугмани яна босинг.", true); }
    await ans("Ёзув бекор қилинди");
    return edit(aptCard(r, "↩️ <b>Ёзув бекор қилинди.</b> Тўғри уйни танланг ёки «Бекор»ни босинг."), await aptKb({ ...r, flags: { ...r.flags, accHit: [] } }, u));
  }
  if (act === "hp" || act === "hf") { // солиқнинг бир қисми (part: "1") ёки тўлиғи: иловада «½» ёки «✓» бўлиб кўринади, сумма ўзгармайди
    const x = live[0], p = x && homeOf(u, x.data.property);
    if (r.status !== "approved" || !p || x.data.util !== "nalog") return ans("Аллақачон бекор қилинган");
    const { part: _, ...d } = x.data, w = await admin.from("rp_docs").update({ data: act === "hp" ? { ...d, part: "1" } : d }).eq("user_id", r.user_id).eq("coll", "ops").eq("id", x.id);
    if (w.error) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    await ans(act === "hp" ? "Бир қисми деб белгиланди" : "Тўлиқ тўланди деб белгиланди");
    const D = await aptDone(r, p, !!r.flags?.autoApt);
    return edit(D.text, D.kb);
  }
  if (r.status !== "pending" && r.status !== "error") return ans("Аллақачон кўриб чиқилган");
  if (act === "no") {
    try {
      await drop();
      const w = await admin.from("rp_receipts").update({ status: "rejected", decided_at: new Date().toISOString(), decided_by: from }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
      if (w.error) throw new Error(w.error.message);
      if (!w.data?.length) return ans("Аллақачон кўриб чиқилган");
    } catch (e) { console.error("apt reject", e); return ans("⚠️ Сақланмади, яна уриниб кўринг.", true); }
    await ans("Бекор қилинди");
    return edit(`❌ <b>Бекор қилинди</b>\n${money(Number(r.amount))} сўм ёзилмади.`);
  }
  if (act === "back") { await ans(""); return edit(aptCard(r, aptWhy(r, u)), await aptKb(r, u)); }
  if (live.length && (act === "hi" || act === "kd" || act.startsWith("k-") || act.startsWith("u-"))) return ans("Бу чек уйга ёзилиб бўлган, фақат якунланмаган. Уй тугмасини яна босинг.", true);
  if (act === "hi" || (act.startsWith("k-") && act !== "k-kom")) { // уйники эмас: инвестор томонига ўтади, у ерда алоҳида тасдиқланади
    const inv = investorsOf(u).find((x) => x.id === r.flags?.inv);
    r = { ...r, contract_id: "payout:" + (inv?.id || ""), flags: { ...r.flags } };
    const w = await admin.from("rp_receipts").update({ contract_id: r.contract_id, flags: r.flags }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
    if (w.error || !w.data?.length) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    return decidePayout(q, act === "hi" ? "back" : act, r, uid);
  }
  if (UTIL[act.slice(2)] && act.startsWith("u-")) { // хизмат тури қўлда танланди
    r = { ...r, flags: { ...r.flags, kind: "kom", what: KINDS.kom, util: act.slice(2), year: r.flags?.year || taxYear(r.ocr || "", r.paid_date), twinOk: "" } };
    const w = await admin.from("rp_receipts").update({ flags: r.flags }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
    if (w.error || !w.data?.length) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    await ans(UTIL[act.slice(2)]);
    return edit(aptCard(r, aptWhy(r, u)), await aptKb(r, u));
  }
  if (act === "k-kom") { await ans(""); return edit(aptCard(r, aptWhy(r, u)), await aptKb(r, u)); }
  if (act === "kd") { await ans("Турини танланг"); return edit(aptCard(r, "Тўлов нима учун эди?"), kindKb(r.id)); }
  if (!/^h[0-9a-f]{10}$/.test(act)) return ans("");
  let p: Doc | undefined;
  for (const x of u.properties) if ((await aptTag(x.id)) === act) p = homeOf(u, x.id);
  if (!p) return ans("Квартира топилмади", true);
  const twin = r.flags?.twinOk !== act && !live.length ? aptTwin(u, r, p) || taxPaid(u, r, p) : "";
  if (twin) {
    const w = await admin.from("rp_receipts").update({ flags: { ...r.flags, twinOk: act } }).eq("id", r.id).in("status", ["pending", "error"]);
    if (w.error) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    await ans("Аввал ёзилган бўлиши мумкин, текширинг", true);
    return edit(aptCard(r, twin), { inline_keyboard: [[{ text: `➕ Бу бошқа тўлов, ${aptName(p).slice(0, 24)}га ёзилсин`, callback_data: `rc:${act}:${r.id}` }], [{ text: "❌ Ўша тўлов, ёзилмасин", callback_data: `rc:no:${r.id}` }]] });
  }
  let c = "";
  try { c = await payApt(r, u, p, from); } catch (e) { console.error("apt pay", e); return ans("⚠️ Охиригача сақланмади. Шу тугмани яна босинг, икки марта ёзилмайди.", true); }
  if (c === "payout") return ans("Бу чек инвесторга ёзиб бўлинган.", true);
  if (c === "other") return ans("Бу чек бошқа уйга ёзилган.", true);
  if (c !== "ok") return ans(PAY_NO[c] || "Ёзилмади.", true);
  await ans("Уйга ёзилди");
  const d = await aptDone(r, p, false);
  return edit(d.text, d.kb);
}
// Банк ёки тўлов тизимидан ташқи тасдиқ. Ҳозир бундай уланиш йўқ, шунинг учун доим null: OCR ўзи пул ўтганини исботламайди.
// Уланиш қўшилса, шу ерда транзакция рақами билан банкдан сўраб, { source, id } қайтарилади; автоматик ёзиш фақат шунда ишлайди.
// deno-lint-ignore require-await
async function bankVerify(_P: Parsed, _R: Transfer): Promise<{ source: string; id: string } | null> { return null; }
function payoutCard(r: Doc, inv: Inv | null, why: string, u: Awaited<ReturnType<typeof loadUser>>) {
  const f = r.flags || {}, a = Number(r.amount), bal = inv ? invBalance(u, inv) : null;
  const many = investorsOf(u).length > 1;
  return [inv ? `💸 <b>Инвестор ҳисобига${many ? ": " + esc(inv.name) : ""}</b>${r.provider ? " · " + r.provider : ""}` : `💸 <b>Кимга берилган пул?</b>${r.provider ? " · " + r.provider : ""}`,
    f.kind ? `Тури: <b>${KINDS[f.kind] || KINDS.bsh}</b>${f.for ? " · " + esc(f.for) : ""}` : "",
    `Сумма: <b>${money(a)} сўм</b>${f.noteSum ? " (изоҳдан олинди)" : f.low ? " ⚠️ аниқ ўқилмади, текширинг" : ""}`,
    f.clash ? `⚠️ Иккинчи ўқишда бошқа сумма чиқди: ${money(f.clash)} сўм` : "",
    r.paid_date ? `Сана: ${dmy(r.paid_date)}${r.paid_time ? " " + r.paid_time : ""}` : "Сана: ўқилмади (бугун ёзилади)",
    r.txn ? `Тўлов рақами: <code>${esc(r.txn)}</code>` : "Тўлов рақами: ўқилмади",
    f.toName || f.toCard ? `Қабул қилувчи: ${esc(f.toName || "")}${f.toCard ? " …" + f.toCard : ""}` : "", r.card ? `Карта: …${r.card}` : "",
    f.state === "ok" ? "Ҳолати: чекда «муваффақиятли»" : f.state === "bad" ? "❌ Чекка кўра тўлов ЎТМАГАН ёки кутилмоқда" : "⚠️ Чекда «муваффақиятли» ёзуви аниқ эмас",
    f.note ? `Гапи: «${esc(f.note)}»` : f.kind === "pul" ? "Сабаби: айтилмаган" : "", why, f.maybe ? "⚠️ Шу суммада ва санада ўхшаш чек бор. Бошқа тўлов эканини текширинг." : "",
    bal ? `\nҚолдиқ (берилиши керак): ${money(bal.kept)} сўм\nЁзилгандан кейин: ${money(bal.kept - a)} сўм${bal.kept - a < 0 ? " (ортиқча берилган бўлади)" : ""}` : "",
    "\nПул ўтганини банк иловасида текширинг. Бот пул ўтказмайди, фақат ҳисобга ёзади.\nИнвестор гапини сақламоқчи бўлсангиз, шу хабарга «Жавоб» қилиб ёзинг. Шарт эмас."].filter(Boolean).join("\n");
}
// deno-lint-ignore no-explicit-any
async function handleOwnerReceipt(m: any, rp?: Doc) {
  const chat = m.chat.id, from = String(m.from.id);
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const uid = await userIdByTg(from);
  if (!uid) return say("Аввал иловани очинг.");
  // изоҳида ҳужжат номи бўлса — чек эмас, ҳужжат
  if (DOC_CAP.test(String(m.caption || ""))) return await handleDocFile(m);
  let fid = "", uniq = "", mime = "image/jpeg", fname = "check.jpg", size = 0;
  if (m.photo) {
    const ps = [...m.photo].sort((a: { file_size?: number }, b: { file_size?: number }) => (a.file_size || 0) - (b.file_size || 0));
    const pick = [...ps].reverse().find((x) => (x.file_size || 0) <= 950000) || ps[0];
    fid = pick.file_id; uniq = pick.file_unique_id; size = pick.file_size || 0;
  } else {
    fid = m.document.file_id; uniq = m.document.file_unique_id; size = m.document.file_size || 0; fname = m.document.file_name || fname;
    mime = m.document.mime_type === "application/pdf" || /\.pdf$/i.test(fname) ? "application/pdf" : m.document.mime_type || mime;
  }
  // катта файл ўқилмайди: чекми, ҳужжатми — билиб бўлмайди, шунинг учун файл олдингидек ҳужжат йўлидан кетади
  if (size > 1000000 && !rp?.fail && typeof rp?.t2 !== "string") return m.document ? await handleDocFile(m) : say("Файл катта (1 МБ дан кам бўлсин).");
  const note = String(m.caption || "").trim().slice(0, 200);
  const compactChoice=await choiceDraft.textEnabled();
  const fo: FwdFrom | null = await fwd.origin(m, from,compactChoice); // 43-иш: йўналтирилган чекнинг асл жўнатувчиси (калит ўчиқ бўлса null)
  const card = async (o: Doc) => o.flags?.choiceDraft ? await choiceDraft.show(o, await loadUser(uid), from, m.message_id) : o.flags?.manual ? await manual.show(o) : o.flags?.fwd ? await fwd.again(o) : await (async (u) => String(o.contract_id).startsWith("apt:") ? await aptReceipt(o, u, from, chat, false) : await ownerCard(o, u, chat))(await loadUser(uid));
  const seen = async (o: Doc) => { if(compactChoice&&o.status==="approved"){const msg=choiceDraft.priorWarning(o,await loadUser(uid));if(msg)return say(msg);} if(m.chat?.type==="private" && !(o.flags?.mid===m.message_id && String(o.chat_id)===String(chat)) && await choiceDraft.offerReview(o,from,chat,m.message_id))return; return o.flags?.mid && o.flags.mid === m.message_id && o.chat_id === chat ? (rp && o.status === "pending" && !o.flags.cardMid ? card(o) : null) // Telegram айнан шу хабарни қайта етказди; навбатда карточкаси чиқмай узилган бўлса, қайта чиқади
    : o.flags?.choiceDraft && o.status === "pending" ? card(o)
    : (fo || o.origin_type === "name") && o.flags?.fwd && o.status === "pending" && /^(fwd|r):/.test(String(o.contract_id)) ? fwd.again(o)
    : say(`🔴 <b>БУ ЧЕК АВВАЛ ЮБОРИЛГАН!</b>\nҲолати: <b>${STATUS_UZ[o.status] || o.status}</b>${o.amount ? "\nСумма: " + money(Number(o.amount)) + " сўм" : ""}\nЯнги ёзув қўшилмади.${o.status === "pending" || o.status === "error" ? "\nТасдиқлаш учун олдинги хабардаги тугмани ёки иловадаги «Инвестор ҳисоби» бўлимини очинг." : ""}`); };
  const { data: d1, error: dupErr } = await admin.from("rp_receipts").select("*").eq("user_id", uid).eq("tg_unique", uniq).maybeSingle();
  if (dupErr) { if (rp) throw Error("receipt identity lookup"); return say("⚠️ Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг."); }
  if (d1) return await seen(d1);
  if (!rp) await say(m.document ? "⏳ Файл ўқилмоқда…" : "⏳ Чек ўқилмоқда…");
  const gf = await tg("getFile", { file_id: fid });
  const path = gf?.result?.file_path as string | undefined;
  if (!path && !rp) return say("Файлни юклаб бўлмади.");
  const got = path ? await fetch(`https://api.telegram.org/file/bot${await bot()}/${path}`) : null;
  // Навбатда: Telegram файлни бермаса, омбордаги нусхаси олинади; у ҳам бўлмаса навбат қайта уринади
  const copy = rp && !got?.ok && rp.path ? (await admin.storage.from("rp-files").download(String(rp.path))).data : null;
  if (rp && !got?.ok && !copy) throw new Error("telegram file");
  const bytes = new Uint8Array(await (copy || got!).arrayBuffer());
  const hash = await sha256(bytes);
  const { data: hd, error: hashErr } = await admin.from("rp_receipts").select("*").eq("user_id", uid).contains("flags", { hash }).limit(1);
  if (hashErr) { if (rp) throw Error("receipt hash lookup"); return say("⚠️ Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг."); }
  if (hd && hd.length) return await seen(hd[0]);
  const ocr = rp?.fail ? { P: parseReceipt(""), text: "", err: "unread", clash: 0 } : await readReceipt(bytes, fname, mime, rp);
  if (rp && !rp.fail && ocr.err) throw new Error("ocr"); // навбат қайта уринади
  const u = await loadUser(uid);
  // v318: коммунал чеки: лицевой счёт бўйича уй топилади. Биринчи ўқишда топилмаса, бошқа усулда яна бир марта ўқилади.
  let A = matchAcc(ocr.text, u.properties);
  if (!A.hits.length && (kindIn(ocr.text) === "kom" || kindIn(note) === "kom") && u.properties.some((p) => Object.values(UTIL_F).some((f) => p[f]))) {
    const b = bytes.length > 1000000 ? { text: String(rp?.t1 || "") } : await ocrText(bytes, fname, mime, "1", 15000), B = matchAcc(b.text, u.properties);
    if (B.hits.length) A = { ...B, masked: A.masked };
  }
  // топилган рақам ёрлиқсиз ёзилган бўлиши мумкин: у сумма ёки тўлов рақами бўлиб ўқилмасин
  if (A.hits.length && A.masked !== hideAcc(ocr.text.replace(/\u00a0/g, " "))) {
    const Q = parseReceipt(A.masked); ocr.P = { ...Q, ...(ocr.clash ? { conf: "low" as const } : {}) }; ocr.text = A.masked;
  }
  const P = ocr.P;
  // файл: ичида аниқ тўлов бўлсагина чек, бўлмаса ҳужжат. Расм: тўлов белгиси ҳам, изоҳда сумма ҳам йўқ бўлса — ҳужжат.
  if (A.hits.length && P.amount && (P.ok || P.provider || P.txn)) { /* уйимизнинг коммунал чеки */ }
  else if (isPaidService(ocr.text, P)) { /* тўланган хизмат чеки: пастда ёзилади */ }
  else if (rp?.fail) { /* ўқилмаган файл: чекми, ҳужжатми, одам карточкада айтади */ }
  else if (m.document ? !isPayDoc(ocr.text, P) : ocr.text.trim() && ((ID_DOC_RE.test(ocr.text) && !isPayDoc(ocr.text, P)) || (!PAY_RE.test(ocr.text) && !/\d{4,}/.test(note.replace(/\s/g, ""))))) return await handleDocFile(m, { bytes, mime, text: ocr.text });
  const R = parseTransfer(ocr.text, P);
  if (R.currency !== "UZS") return say(`❌ Чек сўмда эмас (${R.currency}). Автоматик ёзилмади: иловада «Инвесторга пул бериш»да сўмдаги қийматини қўлда киритинг.`);
  let amount = P.amount;
  if (amount == null) { const cm = note.replace(/\s/g, "").match(/\d{4,}/); if (cm) amount = +cm[0]; }
  // 54-иш: скриншот бўлиб келган ҳайдовчи чеки чекдаги исмдан танилади (калит «bot_drvname»; ўчиқ бўлса null)
  const nm = fo || P.amount == null || isPaidService(ocr.text, P) ? null : await fwd.named(m, from, ocr.text, u, P.date, investorsOf(u).flatMap((i) => [String(i.name || ""), ...payNames(i)]).filter(Boolean));
  if (nm) P.txn ||= fwd.txnLine(ocr.text);
  const fp = P.amount && P.date ? [P.amount, P.date, P.time || "", P.card || ""].join("|") : null;
  let same: Awaited<ReturnType<typeof findSame>>;
  try { same = await findSame(uid, P); } catch { return say("⚠️ Чек тарихини текшириб бўлмади. Тўлов ёзилмади. Бироздан кейин қайта юборинг."); }
  if (same?.sure && m.chat?.type === "private" && await choiceDraft.strictEnabled()) return await seen(same.hit);
  if (same?.sure && same.hit.status === "rejected" && await choiceDraft.offerReview(same.hit,from,chat)) return;
  if(compactChoice&&same?.sure&&same.hit.status==="approved"){const msg=choiceDraft.priorWarning(same.hit,u);if(msg)return say(msg);}
  if (same?.sure && (same.hit.status !== "rejected" || compactChoice)) return say(`🔴 <b>ШУНДАЙ ЧЕК АВВАЛ ЁЗИЛГАН!</b>\nСумма: ${money(Number(same.hit.amount))} сўм, ҳолати: <b>${STATUS_UZ[same.hit.status] || same.hit.status}</b>\nЯнги ёзув қўшилмади.`);
  const noSum = () => say("❌ Сумма ўқилмади. Чекни қайта юборинг, изоҳга суммани ёзинг (масалан: <code>500000 ёқилғи</code>).");
  if (amount == null && !rp && !(fo && (ocr.err || ocr.text.trim()))) return noSum();
  const HL = homesOf(u.properties), NH = noteHomes(note, HL as unknown as { id: string; name: string }[]), saidKind = kindIn(note) || (NH.length && utilOf(note) ? "kom" : ""), kind0 = payKind(ocr.text, R, note), kind = saidKind ? saidKind : A.hits.length || (A.read && kind0 === "bsh") ? "kom" : kind0;
  const apt = kind === "kom" && u.properties.length > 0;
  // Ҳайдовчининг ўтказмаси: изоҳда бошқа сабаб (цемент, жарима…) ёзилган ёки чек хизмат учун бўлса, аввалги йўлда қолади
  const byDrv = !!fo && !apt && !saidKind && (kind === "pul" || kind === "bsh");
  if (amount == null && !byDrv && !rp) return noSum();
  const L = investorsOf(u), M = kind !== "pul" && L.length === 1 && R.dir !== "in" ? { inv: L[0], why: "" } : matchInvestor(L, R, note), verified = await bankVerify(P, R);
  const accIds = [...new Set(A.hits.map((h) => String(homeOf(u, h.id)?.id || h.id)))], utils = [...new Set(A.hits.map((h) => h.util))];
  // Рақам битта уйни кўрсатса, ўша. Изоҳда бошқа уй ёзилган бўлса, иккаласи ҳам чиқади ва одам танлайди.
  const byNote = NH.length > 0 && !(accIds.length === 1 && NH.length === 1 && NH[0] === accIds[0]), aptIds = accIds.length > 1 && NH.length === 1 && accIds.includes(NH[0]) ? NH : [...new Set([...accIds, ...NH])];
  const said = utilOf(note) || utilOf(ocr.text), util = utils.length === 1 ? utils[0] : (utils.length && !utils.includes(said) ? "" : said);
  // «8 март» уй номи ҳам, сана ҳам бўлиши мумкин: март атрофидаги чекда ўзи ёзмайди
  const vague = !util || (byNote && !accIds.length && /^\d/.test(words(HL.find((h) => h.id === aptIds[0])?.name)[0] || "") && Math.abs(+String(P.date || "").slice(5, 7) - 3) <= 1);
  const id = String(rp?.id || crypto.randomUUID()), ext = /pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : "jpg";
  const row = {
    id, user_id: uid, contract_id: apt ? "apt:" + (aptIds.length === 1 ? aptIds[0] : "") : "payout:" + (M.inv?.id || ""), chat_id: chat, tg_unique: uniq, tg_file_id: fid, amount, paid_date: P.date, paid_time: P.time,
    txn: P.txn, card: P.card, provider: P.provider || appOf(ocr.text), fingerprint: fp, ocr: (ocr.text || "").replace(TIN_RE, "$1…").slice(0, 4000),
    flags: { hash, note, noticeSubmitter: from, kind, what: KINDS[kind], for: payFor(ocr.text), lines: [], mid: m.message_id, ext, currency: R.currency, state: R.state, dir: R.dir, toName: R.toName, toCard: R.toCard, fromCard: R.fromCard, ...(apt ? { inv: M.inv?.id || "", util: util || "oth", year: taxYear(note + "\n" + ocr.text, P.date), acc: A.hits[0]?.acc || (util === "nalog" ? A.cad : A.read), accHit: aptIds, ...(byNote ? { byNote: true } : {}) } : {}), ...(P.amount == null ? { noteSum: true } : P.conf !== "high" ? { low: true } : {}), ...(ocr.clash ? { clash: ocr.clash } : {}), ...(same ? { maybe: same.hit.id } : {}), ...(verified ? { verified } : {}) },
  };
  // Чек айнан очиқ жарима суммасида бўлиб, пул ходимга тушгани кўринмаса, аввалги йўлда қолади (жарима чеки бўлиши мумкин)
  const byName = !!nm && !apt && !saidKind && (kind === "pul" || kind === "bsh") && (nm.toStaff || !fineHits(u, row).length) && !(await choiceDraft.enabled());
  if (byName) Object.assign(row, fwd.nameRow(row, nm!, from, M.inv?.id || "", ocr.text));
  if (byDrv) Object.assign(row, { contract_id: "fwd:", origin_tg: fo!.id || null, origin_type: fo!.type, flags: { ...row.flags, fwd: true, by0: from, oname: fo!.name, inv: M.inv?.id || "" } });
  // Сумма ўқилмади (навбатда): рад этилмайди, расми билан сақланади ва суммаси қўлда сўралади
  const byHand = !byDrv && amount == null;
  if (byHand) Object.assign(row, { contract_id: "fwd:", flags: { ...row.flags, manual: true, next: row.contract_id, by0: from } });
  // Keep the existing specialized fine, public service and utility receipt routes.
  const choice = !apt && m.chat?.type === "private" && await choiceDraft.enabled() && (!compactChoice || ((kind==="pul"||kind==="bsh") && !isPaidService(ocr.text,P)));
  if (choice) Object.assign(row, { contract_id: "choice:", origin_tg: fo?.id || null, origin_type: fo?.type || null, flags: { ...row.flags, oname: fo?.name || "", fwd: false, manual: false, choiceDraft: true, choiceRev: 0, kind: "bsh", what: "Тоифа танланмаган" } });
  if(choice&&compactChoice){Object.assign(row.flags,{textFlow:true},await choiceDraft.suggest(row,u));}
  if (!await saveReceiptFile(uid, id, ext, bytes, mime)) { if (rp) throw new Error("receipt file"); return say(RECEIPT_SAVE_RETRY); }
  const ins = await admin.from("rp_receipts").insert(row).select("id,created_at").single();
  if (ins.error || !ins.data) {
    if (/duplicate|23505/i.test(`${ins.error?.code || ""} ${ins.error?.message || ""}`)) {
      const { data: o } = await admin.from("rp_receipts").select("*").eq("user_id",uid).eq("tg_unique", uniq).maybeSingle();
      if (o) return await seen(o);
      const { data: h } = await admin.from("rp_receipts").select("*").eq("user_id",uid).contains("flags",{hash}).limit(1);
      if (h?.length) return await seen(h[0]);
    }
    if (rp) throw new Error("receipt row");
    return say("⚠️ Чек сақланмади. Бироздан кейин қайта юборинг.");
  }
  if (choice) return await choiceDraft.show({ ...row, status: "pending" }, u, from);
  if (byHand) return await manual.show({ ...row, status: "pending" });
  if (byDrv || byName) return await fwd.start({ ...row, status: "pending", created_at: ins.data.created_at }, u);
  // Автоматик ёзиш: эга ёққан, инвестор аниқ, чек такрор эмас ВА банк ташқаридан тасдиқлаган бўлса. Базадаги функция ҳам шуни қайта текширади.
  if (verified && M.inv && !same && (await cfg("payout_auto")) === "1") {
    const c = await commitPayout(id, from, M.inv.id, false, true);
    if (c.ok) return say(await payoutDone(uid, row, M.inv.id, true));
  }
  if (apt) return await aptReceipt(row, u, from, chat, P.conf === "high" && !ocr.clash && !same && !vague);
  return await ownerCard(row, u, chat, M.inv, M.why);
}
// Инвестор чекининг биринчи карточкаси. inv берилмаса, чекдаги contract_id дан олинади (йўналтирилган чек «ҳайдовчиники эмас» дейилганда).
async function ownerCard(row: Doc, u: Awaited<ReturnType<typeof loadUser>>, chat: number, inv = investorsOf(u).find((x) => "payout:" + x.id === row.contract_id) || null, why = inv ? "" : "Қайси инвестор?") {
  const L = investorsOf(u), FH = fineHits(u, row), id = row.id, bad = row.flags?.state === "bad";
  const card = await tg("sendMessage", { chat_id: chat, text: payoutCard(row, inv, FH.length ? fineAsk(u, FH) : isCarDoc(row) ? CAR_ASK : [why, jarWhy(row)].filter(Boolean).join("\n"), u), parse_mode: "HTML", reply_markup: !bad && FH.length ? await fineKb(id, u, FH) : isCarDoc(row) ? carKb(id) : bad ? { inline_keyboard: [[{ text: "❌ Бекор", callback_data: `rc:no:${id}` }]] } : inv ? okKb(id, inv.name, L.length > 1) : await pickKb(id, L) });
  if (card?.result?.message_id) await admin.from("rp_receipts").update({ flags: { ...row.flags, cardMid: card.result.message_id } }).eq("id", id).eq("status", "pending");
  return card;
}
type Commit = { ok: boolean; code: string; payout?: string; hit?: string; error?: string; part?: boolean };
// Битта транзакция базада: payout, чек ҳолати ва аудит бирга (supabase/sql/2026-12-23-investor-payout.sql). Хато бўлса чек «хато» ҳолатида қолади.
// Базада rp_payout_* функциялари ҳали қўйилмаган бўлса (SQL эганинг рухсатини кутади), иш мавжуд жадваллар билан, қадамма-қадам бажарилади.
const noFn = (e: { code?: string; message?: string } | null) => !!e && /PGRST202|42883|could not find the function|function .* does not exist/i.test(`${e.code || ""} ${e.message || ""}`);
// Тартиб: 1) payout (id чекдан, банд бўлса база иккинчисини олмайди), 2) аудит, 3) чек «тасдиқланган». Ўртада узилса чек тасдиқланган бўлиб кўринмайди,
// қайта уриниш қолган жойидан давом этади. Бу битта транзакция эмас: аудит ва чек ҳолати бир лаҳза кечикиши мумкин.
async function commitPlain(id: string, actor: string, invId: string, force: boolean, auto: boolean): Promise<Commit> {
  const no = (code: string, hit?: string): Commit => ({ ok: false, code, ...(hit ? { hit } : {}) });
  const must = <T>(x: { data: T; error: { message?: string } | null }) => { if (x.error) throw new Error(x.error.message || "база хатоси"); return x.data; };
  const r = must(await admin.from("rp_receipts").select("*").eq("id", id).maybeSingle()) as Doc | null, pid = "po_" + id;
  if (!r) return no("no_receipt");
  if (!(await canApprove(actor)) || (await userIdByTg(actor)) !== r.user_id) return no("forbidden");
  if (r.status === "approved") return { ok: true, code: "already", payout: pid };
  if (r.status !== "pending" && r.status !== "error") return no("rejected");
  const f = r.flags || {}, amount = Number(r.amount), k = String(r.txn || "");
  if (!Number.isSafeInteger(amount) || amount <= 0) return no("bad_amount");
  if ((f.currency || "UZS") !== "UZS") return no("currency");
  if (f.state === "bad") return no("not_paid");
  const u = await loadUser(r.user_id);
  if (!investorsOf(u).some((i) => i.id === invId)) return no("no_investor");
  if (auto && !((await cfg("payout_auto")) === "1" && f.verified?.source)) return no("not_verified");
  const P = u.all.filter((x) => x.coll === "payouts"), mine = P.find((x) => x.id === pid);
  if (mine?.data?.void) return no("rejected");
  const today = tashkentToday(), date = r.paid_date && r.paid_date <= today ? r.paid_date : today, time = r.paid_time ? String(r.paid_time).slice(0, 5) : "";
  let wrote = mine?.data?.investor || invId;
  if (!mine) {
    const sameTxn = (t: unknown) => !!k && !!t && txnRel(k, String(t)) === "same";
    const dup = P.find((x) => !x.data?.void && sameTxn(x.data?.txn));
    if (dup) return no("duplicate", dup.id);
    if (k) for (const o of (must(await admin.from("rp_receipts").select("id,txn,status").eq("user_id", r.user_id).eq("status", "approved")) || []) as Doc[])
      if (o.id !== id && sameTxn(o.txn) && !P.some((x) => x.data?.receipt === o.id && x.data?.void)) return no("duplicate", o.id);
    if (!force) {
      const m = P.find((x) => !x.data?.void && x.data?.investor === invId && x.data?.date === date && Number(x.data?.amount) === amount && !(k && x.data?.txn) && !(time && x.data?.time && String(x.data.time).slice(0, 5) !== time));
      if (m) return no("maybe", m.id);
    }
    const data = { investor: invId, amount, date, ...(time ? { time } : {}), method: "Банк картаси", note: [f.note, r.provider ? `${r.provider} орқали (бот)` : "Чек (бот)", k ? "№" + k : ""].filter(Boolean).join(" · ").slice(0, 200),
      ...(r.provider ? { provider: r.provider } : {}), ...(k ? { txn: k } : {}), created: today, ts: Date.now(), receipt: id, by: actor, ...(f.what ? { what: f.what } : {}), ...(f.for ? { for: f.for } : {}), ...(f.note ? { reason: f.note } : {}), ...(auto ? { auto: true } : {}) };
    const ins = await admin.from("rp_docs").insert({ user_id: r.user_id, coll: "payouts", id: pid, data }); // upsert эмас: борининг устидан ёзмайди
    if (ins.error && !/23505|duplicate/i.test(`${ins.error.code || ""} ${ins.error.message || ""}`)) throw new Error(ins.error.message);
    if (ins.error) { // шу чекни айни пайтда бошқа ходим ёзиб улгурган: чек ўша ёзувдаги инвесторга боғланади
      const w = must(await admin.from("rp_docs").select("data").eq("user_id", r.user_id).eq("coll", "payouts").eq("id", pid).maybeSingle()) as Doc | null;
      wrote = w?.data?.investor || invId;
    }
  }
  try {
    must(await admin.from("rp_docs").upsert({ user_id: r.user_id, coll: "audit", id: "pa_" + id, data: { at: new Date().toISOString(), actor, action: auto ? "receipt.auto" : "receipt.approve", receipt: id, payout: pid, investor: wrote, amount, before: r.status, forced: force } }));
    const done = must(await admin.from("rp_receipts").update({ status: "approved", decided_at: new Date().toISOString(), contract_id: "payout:" + wrote, flags: { ...f, payout: pid, by: actor } }).eq("id", id).in("status", ["pending", "error"]).select("id")) as Doc[] | null;
    if (!done?.length) {
      const now = must(await admin.from("rp_receipts").select("status").eq("id", id).maybeSingle()) as Doc | null;
      if (now?.status === "approved") return { ok: true, code: "already", payout: pid };
      const w = must(await admin.from("rp_docs").select("data").eq("user_id", r.user_id).eq("coll", "payouts").eq("id", pid).maybeSingle()) as Doc | null; // шу пайтда рад этилган: пул ҳисобда қолмасин
      if (w) must(await admin.from("rp_docs").update({ data: { ...w.data, void: true } }).eq("user_id", r.user_id).eq("coll", "payouts").eq("id", pid));
      return no("rejected");
    }
  } catch (e) { throw Object.assign(e as Error, { part: true }); }
  return { ok: true, code: "written", payout: pid };
}
async function rejectPayout(r: Doc, actor: string): Promise<{ ok: boolean }> {
  const { data, error } = await admin.rpc("rp_payout_reject", { p_receipt: r.id, p_actor: actor });
  if (!error) return { ok: !!data?.ok };
  if (!noFn(error)) throw new Error(error.message);
  const p = await admin.from("rp_docs").select("data").eq("user_id", r.user_id).eq("coll", "payouts").eq("id", "po_" + r.id).maybeSingle();
  if (p.error) throw new Error(p.error.message);
  if (p.data && !p.data.data?.void) return { ok: false }; // пул аллақачон ёзилган, фақат якунлаш қолган
  const x = await admin.from("rp_receipts").update({ status: "rejected", decided_at: new Date().toISOString(), decided_by: actor }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
  if (x.error) throw new Error(x.error.message);
  if (x.data?.length) await admin.from("rp_docs").upsert({ user_id: r.user_id, coll: "audit", id: "pr_" + r.id, data: { at: new Date().toISOString(), actor, action: "receipt.reject", receipt: r.id, before: r.status } });
  return { ok: !!x.data?.length };
}
async function commitPayout(id: string, actor: string, inv: string, force = false, auto = false): Promise<Commit> {
  let err = "", part = false;
  for (let k = 0; k < 2; k++) { // қайта уриниш хавфсиз: иккинчиси ёзилган бўлса «already» қайтади
    try {
      const { data, error } = await admin.rpc("rp_payout_commit", { p_receipt: id, p_actor: actor, p_investor: inv, p_force: force, p_auto: auto });
      if (!error && data) return data as Commit;
      if (noFn(error)) return await commitPlain(id, actor, inv, force, auto);
      err = String(error?.message || "жавоб йўқ");
    } catch (e) { err = hideTok(String(e)); part = part || !!(e as { part?: boolean }).part; }
  }
  console.error("payout", err);
  try {
    const { error } = await admin.rpc("rp_payout_fail", { p_receipt: id, p_error: err });
    if (noFn(error)) await admin.from("rp_receipts").update({ status: "error" }).eq("id", id).in("status", ["pending", "error"]);
  } catch (e) { console.error("payout fail", e); }
  return { ok: false, code: "error", error: err, part };
}
async function payoutDone(uid: string, r: Doc, invId: string, auto = false) {
  const u = await loadUser(uid), inv = investorsOf(u).find((x) => x.id === invId), today = tashkentToday();
  const bal = inv ? invBalance(u, inv) : null;
  const hold = cashHold(u, today), many = investorsOf(u).length > 1;
  return `✅ <b>Инвесторга ёзилди${many && inv ? ": " + esc(inv.name) : ""}</b>${auto ? " (автоматик, банк тасдиғи билан)" : ""}\nСумма: <b>${money(Number(r.amount))} сўм</b> · ${dmy(r.paid_date && r.paid_date <= today ? r.paid_date : today)}\n${r.flags?.what ? "Тури: " + esc(r.flags.what) + "\n" : ""}${r.flags?.note ? "Гапи: «" + esc(r.flags.note) + "»\n" : ""}${bal ? `Берилган жами: ${money(bal.paid)} сўм\n${bal.kept >= 0 ? "Қолдиқ (берилиши керак)" : "Ортиқча берилган"}: <b>${money(Math.abs(bal.kept))} сўм</b>` : ""}\n${HOLDER}да қолди: ${hold == null ? "ҳали киритилмаган (иловада пулни санаб ёзинг)" : `<b>${money(hold)} сўм</b>`}`;
}
const PAY_NO: Record<string, string> = {
  duplicate: "Бу транзакция рақами билан пул аввал ёзилган. Иккинчи марта ёзилмайди.", rejected: "Бу чек аввал рад этилган.", forbidden: "Фақат тасдиқлаш ҳуқуқи борлар.",
  bad_amount: "Сумма нотўғри. Иловада қўлда киритинг.", currency: "Чек сўмда эмас. Иловада қўлда киритинг.", not_paid: "Чекка кўра тўлов ўтмаган. Ёзилмади.", no_receipt: "Чек топилмади.", not_verified: "Банк тасдиғи йўқ.",
};
// deno-lint-ignore no-explicit-any
async function decidePayout(q: Record<string, any>, act: string, r: Record<string, any>, uid: string) {
  const from = String(q.from.id);
  const ans = (text: string, show_alert = false) => tg("answerCallbackQuery", { callback_query_id: q.id, text, show_alert });
  // deno-lint-ignore no-explicit-any
  const edit = (t: string, kb: any = { inline_keyboard: [] }) => tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: t.slice(0, 3900), parse_mode: "HTML", reply_markup: kb });
  if (act === "no") {
    let done = false;
    try { done = (await rejectPayout(r, from)).ok; } catch (e) { console.error("payout reject", e); return ans("⚠️ Сақланмади, яна уриниб кўринг.", true); }
    if (!done) return ans("Аллақачон кўриб чиқилган");
    await ans("Бекор қилинди");
    return edit(`❌ <b>Бекор қилинди</b>\n${money(Number(r.amount))} сўм ёзилмади.`);
  }
  if (r.status !== "pending" && r.status !== "error") return ans("Аллақачон кўриб чиқилган");
  const u = await loadUser(uid), L = investorsOf(u);
  if (act === "pick") { await ans("Инвесторни танланг"); return edit(payoutCard(r, null, "Қайси инвестор?", u), await pickKb(r.id, L)); }
  if (act.startsWith("i")) {
    let inv: Inv | undefined;
    for (const x of L) if ((await invTag(x.id)) === act) inv = x;
    if (!inv) { await ans("Бу инвестор топилмади", true); return edit(payoutCard(r, null, "Қайси инвестор?", u), await pickKb(r.id, L)); }
    const upd = await admin.from("rp_receipts").update({ contract_id: "payout:" + inv.id }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
    if (upd.error || !upd.data?.length) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    await ans(`${inv.name}: текшириб тасдиқланг`);
    return edit(payoutCard(r, inv, "Инвесторни сиз танладингиз", u), okKb(r.id, inv.name, L.length > 1));
  }
  const cur = L.find((x) => x.id === String(r.contract_id).slice(7)) || null;
  if (act === "kd") { await ans("Турини танланг"); return edit(payoutCard(r, cur, "Тўлов нима учун эди?", u), kindKb(r.id)); }
  const home = act === "k-kom" || (act.startsWith("u-") && !!UTIL[act.slice(2)]);
  if (act === "back" || home || (act.startsWith("k-") && KINDS[act.slice(2)])) {
    if (home && !u.properties.length) return ans("Иловада квартира йўқ", true);
    if (act !== "back" && !home) {
      r = { ...r, flags: { ...r.flags, kind: act.slice(2), what: KINDS[act.slice(2)] } };
      const w = await admin.from("rp_receipts").update({ flags: r.flags }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
      if (w.error || !w.data?.length) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    }
    if (home) { // тури «Коммунал» деб ўзгартирилди: қайси уй?
      r = { ...r, contract_id: "apt:", flags: { ...r.flags, kind: "kom", what: KINDS.kom, inv: cur?.id || "", util: act === "k-kom" ? r.flags?.util || utilOf(r.ocr || "") || "oth" : act.slice(2), year: r.flags?.year || taxYear(r.ocr || "", r.paid_date) } };
      const w = await admin.from("rp_receipts").update({ contract_id: "apt:", flags: r.flags }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
      if (w.error || !w.data?.length) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
      await ans("Қайси уй?");
      return edit(aptCard(r, aptWhy(r, u)), await aptKb(r, u));
    }
    await ans(act === "back" ? "" : KINDS[act.slice(2)]);
    const FH = fineHits(u, r);
    if (FH.length) return edit(payoutCard(r, cur, fineAsk(u, FH), u), await fineKb(r.id, u, FH));
    if (isCarDoc(r)) return edit(payoutCard(r, cur, CAR_ASK, u), carKb(r.id));
    return edit(payoutCard(r, cur, jarWhy(r), u), cur ? okKb(r.id, cur.name, L.length > 1) : await pickKb(r.id, L));
  }
  if (act === "nc" || act === "oc") { await ans("Қайси машина?"); return edit(payoutCard(r, cur, act === "nc" ? "🆕 <b>Қайси янги машинага?</b>\nРўйхатда бўлмаса, аввал уни иловага қўшинг, кейин шу тугмани яна босинг." : "🚗 <b>Қайси машинага?</b>", u), await carPickKb(r.id, u, act === "nc")); }
  if (act === "nn") {
    r = { ...r, flags: { ...r.flags, notCar: true } };
    const w = await admin.from("rp_receipts").update({ flags: r.flags }).eq("id", r.id).in("status", ["pending", "error"]).select("id");
    if (w.error || !w.data?.length) return ans("⚠️ Сақланмади, яна уриниб кўринг.", true);
    await ans("Инвестор учун");
    return edit(payoutCard(r, cur, "", u), cur ? okKb(r.id, cur.name, L.length > 1) : await pickKb(r.id, L));
  }
  if (/^v[no]/.test(act)) {
    let v: Doc | undefined;
    for (const x of u.vehicles) if ((await carTag(x.id)) === act.slice(2)) v = x;
    if (!v) return ans("Машина топилмади", true);
    const twin = r.flags?.twinOk !== act && !u.all.some((x) => x.coll === "ops" && x.id === "cx_" + r.id) ? spentTwin(u, r) : "";
    if (twin) {
      await admin.from("rp_receipts").update({ flags: { ...r.flags, twinOk: act } }).eq("id", r.id).in("status", ["pending", "error"]);
      await ans("Аввал ёзилган бўлиши мумкин, текширинг", true);
      return edit(payoutCard(r, cur, twin, u), { inline_keyboard: [[{ text: "➕ Бу бошқа тўлов, ёзилсин", callback_data: `rc:${act}:${r.id}` }], [{ text: "❌ Ўша тўлов, ёзилмасин", callback_data: `rc:no:${r.id}` }]] });
    }
    let c = "";
    try { c = await payCar(r, u, v, act[1] === "n", from); } catch (e) { console.error("car pay", e); return ans("⚠️ Охиригача сақланмади. Шу тугмани яна босинг, икки марта ёзилмайди.", true); }
    if (c === "payout") return ans("Бу чек аллақачон ёзиб бўлинган.", true);
    if (c === "other") return ans("Бу чек бошқа машинага ёзилган. Иловада ўзгартиринг.", true);
    if (c !== "ok") return ans(PAY_NO[c] || "Ёзилмади.", true);
    await ans("Машинага ёзилди");
    const hold = cashHold(await loadUser(uid));
    return edit(`✅ <b>${act[1] === "n" ? "Янги машина ҳужжати" : "Машина харажати"}: ${esc(v.plate || v.name || "")}</b>\nТури: ${CAR_DOC[r.flags?.kind] || "Бошқа"}\nСумма: <b>${money(Number(r.amount))} сўм</b>\n${HOLDER}даги пулдан айрилди, инвесторга ёзилмади.\n${HOLDER}да қолди: ${hold == null ? "ҳали киритилмаган (иловада пулни санаб ёзинг)" : `<b>${money(hold)} сўм</b>`}`);
  }
  if (act.startsWith("q")) {
    let f: Doc | undefined;
    for (const x of u.all) if (x.coll === "fines" && (await fineTag(x.id)) === act) f = { ...x.data, id: x.id };
    if (!f) return ans("Жарима топилмади", true);
    let c = "";
    try { c = await payFine(r, u, f.id, from); } catch (e) { console.error("fine pay", e); return ans("⚠️ Охиригача сақланмади. Шу тугмани яна босинг, икки марта ёзилмайди.", true); }
    if (c === "not_paid") return ans(PAY_NO.not_paid, true);
    if (c === "payout") return ans("Бу чек инвесторга ёзиб бўлинган.", true);
    if (c !== "ok") return ans("Бу жарима аллақачон тўланган деб белгиланган. Ёзилмади.", true);
    await ans("Жарима ёпилди");
    const hold = cashHold(await loadUser(uid)), who = fineWho(u, f);
    return edit(`✅ <b>Жарима тўланди: ${esc(finePlate(u, f))}</b>\nСумма: <b>${money(Number(r.amount))} сўм</b>\n${who ? `${esc(who)}га шу сумма қарз ёзилди.` : "Ҳайдовчи топилмади, қарз ҳеч кимга ёзилмади."}\nҚайтарганда иловада шу жариманинг «Қарз тўланди» тугмасини босинг.\n${HOLDER}да қолди: ${hold == null ? "ҳали киритилмаган (иловада пулни санаб ёзинг)" : `<b>${money(hold)} сўм</b>`}`);
  }
  if (act !== "ok" && act !== "fo") return ans("");
  if (act === "ok") { const FH = fineHits(u, r); if (FH.length) { await ans("Машинамизнинг жаримасими? Танланг", true); return edit(payoutCard(r, cur, fineAsk(u, FH), u), await fineKb(r.id, u, FH)); } }
  const twin = act === "ok" && !u.all.some((x) => x.coll === "payouts" && x.id === "po_" + r.id) ? spentTwin(u, r) : "";
  if (twin) { await ans("Аввал ёзилган бўлиши мумкин, текширинг", true); return edit(payoutCard(r, cur, twin, u), { inline_keyboard: [[{ text: "➕ Бу бошқа тўлов, инвесторга ёзилсин", callback_data: `rc:fo:${r.id}` }], [{ text: "❌ Ўша тўлов, ёзилмасин", callback_data: `rc:no:${r.id}` }]] }); }
  const invId = String(r.contract_id).slice(7), c = await commitPayout(r.id, from, invId, act === "fo");
  if (c.code === "written") { await ans("Иловага ёзилди"); return edit(await payoutDone(uid, r, invId)); }
  if (c.code === "already") { await ans("Аллақачон ёзилган"); return edit(await payoutDone(uid, r, invId)); }
  const inv = L.find((x) => x.id === invId) || null;
  if (c.code === "no_investor") { await ans("Инвестор топилмади, танланг", true); return edit(payoutCard(r, null, L.length ? "⚠️ Инвестор танланмаган ёки ўчирилган. Қайси инвестор?" : "⚠️ Иловада инвестор йўқ. «Инвестор ҳисоби» бўлимида қўшиб, кейин танланг.", u), await pickKb(r.id, L)); }
  if (c.code === "maybe") { await ans("Шу кунда шу сумма ёзилган, текширинг", true); return edit(payoutCard(r, inv, "⚠️ <b>Шу инвесторга шу санада худди шу сумма аввал ёзилган.</b> Бу ўша тўловми ёки бошқаси?", u), { inline_keyboard: [[{ text: "➕ Бу бошқа тўлов, ёзилсин", callback_data: `rc:fo:${r.id}` }], [{ text: "❌ Ўша тўлов, ёзилмасин", callback_data: `rc:no:${r.id}` }]] }); }
  if (c.code === "error") { await ans("⚠️ Сақланмади. Чек йўқолмади, қайта уриниш мумкин.", true); return edit(payoutCard(r, inv, c.part ? "🟠 <b>Пул ҳисобга ёзилди, лекин чек якунланмади.</b> «Қайта уриниш»ни босинг, икки марта ёзилмайди." : "🔴 <b>САҚЛАНМАДИ, ҳисобга ёзилмади.</b> Чек йўқолмади.", u), { inline_keyboard: [[{ text: "🔁 Қайта уриниш", callback_data: `rc:${act}:${r.id}` }], [{ text: "❌ Бекор", callback_data: `rc:no:${r.id}` }]] }); }
  return ans(PAY_NO[c.code] || "Ёзилмади.", true);
}
// Инвестор гапи: чек карточкасига «Жавоб» қилиб ёзилган матн. Тасдиқдан олдин ҳам, кейин ҳам сақланади.
// deno-lint-ignore no-explicit-any
async function payoutSaid(m: any): Promise<boolean> {
  const mid = m.reply_to_message?.message_id, said = String(m.text || "").replace(/\s+/g, " ").trim().slice(0, 300), from = String(m.from.id);
  if (!mid || !said || said.startsWith("/")) return false;
  const { data } = await admin.from("rp_receipts").select("*").eq("chat_id", m.chat.id).contains("flags", { cardMid: mid }).limit(1);
  const r = data?.[0] as Doc | undefined;
  if (!r || !String(r.contract_id).startsWith("payout:") || r.status === "rejected") return false;
  const say = (text: string) => tg("sendMessage", { chat_id: m.chat.id, text, parse_mode: "HTML", reply_to_message_id: m.message_id });
  if (!(await canApprove(from)) || (await userIdByTg(from)) !== r.user_id) return false;
  const up = await admin.from("rp_receipts").update({ flags: { ...r.flags, note: said } }).eq("id", r.id).select("id");
  let bad = !!up.error || !up.data?.length;
  if (!bad && r.status === "approved") {
    const k = (q: any) => q.eq("user_id", r.user_id).eq("coll", "payouts").eq("id", "po_" + r.id);
    const p = await k(admin.from("rp_docs").select("data")).maybeSingle(), d = p.data?.data;
    if (p.error || !d) bad = true;
    else bad = !!(await k(admin.from("rp_docs").update({ data: { ...d, reason: said, history: [...(Array.isArray(d.history) ? d.history : []), { reason: d.reason || "", at: new Date().toISOString(), by: from }] } }))).error;
  }
  await say(bad ? "⚠️ Сақланмади, яна уриниб кўринг." : `✍️ Инвестор гапи сақланди (${money(Number(r.amount))} сўм): «${esc(said)}»`);
  return true;
}
// Ижарачи ботга рақам юборди: тасдиқлангандан кейингина уланади
const TENANT_HELP = (head: string) => `${head}\n\nПастдаги тугмалар:\n💰 Баланс — қарзингиз ва тўловларингиз.\n🚗 Машинани қабул қилдим — машинани олганда 4 томондан расм юборасиз.\n↩️ Машинани қайтараман — машинани топширганда 4 томондан расм юборасиз.\n\n💸 Тўловни Click/Payme орқали қилсангиз, чекнинг скриншотини шу ерга расм қилиб юборинг: ${FIRM} уни текширади.`;
async function tenantMatches(p9: string) {
  const { data } = await admin.from("rp_docs").select("user_id,coll,data").in("coll", ["contracts", "rentals", "drivers"]);
  return (data || []).filter((r) => !r.data?.void && allPhones(r.data).some((x) => last9(x) === p9));
}
// deno-lint-ignore no-explicit-any
async function decideTenant(q: Record<string, any>, data: string) {
  const [, act, chatS, p9] = data.split(":");
  const from = String(q.from.id);
  if (!(await canApprove(from))) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат тасдиқлаш ҳуқуқи борлар", show_alert: true });
  const uid = await userIdByTg(from);
  const tenantChat = Number(chatS);
  const edit = (t: string) => tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: t.slice(0, 3900), parse_mode: "HTML", reply_markup: { inline_keyboard: [] } });
  const orig = String(q.message.text || "");
  if (act === "no") {
    await tg("sendMessage", { chat_id: tenantChat, text: `Сўровингиз тасдиқланмади. Агар бу хато бўлса, ${FIRM} билан боғланинг.` });
    await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Рад этилди" });
    return edit(esc(orig) + "\n\n❌ <b>РАД ЭТИЛДИ</b> (бошқа одам)");
  }
  const hit = (await tenantMatches(p9)).filter((r) => r.user_id === uid);
  if (!uid || !hit.length) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Бу рақам бўйича шартнома топилмади", show_alert: true });
  await admin.from("rp_tenant_chats").upsert({ user_id: uid, phone9: p9, chat_id: tenantChat, name: "" });
  await tg("sendMessage", { chat_id: tenantChat, reply_markup: DKB, text: TENANT_HELP("✅ Тасдиқланди! Энди ижара тўлови ҳақида шу ерда эслатма оласиз.") });
  await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Ижарачи уланди" });
  return edit(esc(orig) + "\n\n✅ <b>ИЖАРАЧИ СИФАТИДА ТАСДИҚЛАНДИ</b>");
}
// deno-lint-ignore no-explicit-any
async function decideStaff(q: Record<string, any>, id: string) {
  if ((await role(String(q.from.id))) !== "owner") return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат бош админ", show_alert: true });
  const orig = String(q.message.text || "");
  const nm = (/Telegram: ([^\n]*)/.exec(orig)?.[1] || "Ходим").slice(0, 60).trim();
  const { error } = await admin.from("rp_allowed").upsert({ tg_id: id, role: "user", note: nm, shared: true, can_write: false, report: false, can_approve: false });
  if (error) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Хато: " + error.message.slice(0, 100), show_alert: true });
  allowCache.delete(id);
  await tg("sendMessage", { chat_id: id, reply_markup: openKb, text: `✅ Сизга ${FIRM}га кириш рухсати берилди. Иловани очинг.` });
  await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Ходим қўшилди" });
  return tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: (esc(orig) + "\n\n✅ <b>ХОДИМ СИФАТИДА ҚЎШИЛДИ</b> (фақат кўриш). Ҳуқуқларини «Меню → Рухсатлар»да ўзгартиринг.").slice(0, 3900), parse_mode: "HTML", reply_markup: { inline_keyboard: [] } });
}
// deno-lint-ignore no-explicit-any
async function onMessage(m: any, rp?: Doc) {
  const chat = m.chat.id, from = String(m.from.id), text: string = (m.text || "").trim();
  const rl = await role(from);

  // Ижарачи телефонини юборади (фақат ўзининг контакти): тасдиқлаш учун хабар боради
  if (m.contact) {
    if (String(m.contact.user_id) !== from) return tg("sendMessage", { chat_id: chat, text: "Илтимос, ўз рақамингизни юборинг (пастдаги тугма орқали)." });
    const p9 = last9(m.contact.phone_number);
    const hit = await tenantMatches(p9);
    const uids = [...new Set(hit.map((r) => r.user_id as string))];
    const nm = [m.from.first_name, m.from.last_name].filter(Boolean).join(" ");
    const who = `👤 <b>Ботга рақам юборилди</b>\nTelegram: ${esc(nm)}${m.from.username ? " @" + esc(m.from.username) : ""}\nТелефон: +${esc(String(m.contact.phone_number).replace(/\D/g, ""))}\nTelegram ID: <code>${from}</code>`;
    const kbYes = { inline_keyboard: [[{ text: "✅ Ижарачи, тасдиқлаш", callback_data: `tn:ok:${chat}:${p9}` }, { text: "❌ Бошқа одам", callback_data: `tn:no:${chat}:${p9}` }], [{ text: "👤 Ходим сифатида қўшиш", callback_data: `st:ok:${from}` }]] };
    const kbNo = { inline_keyboard: [[{ text: "👤 Ходим сифатида қўшиш", callback_data: `st:ok:${from}` }], [{ text: "❌ Бекор қилиш", callback_data: `tn:no:${chat}:${p9}` }]] };
    if (uids.length) {
      for (const uid of uids) {
        const oc = await ownerChat(uid);
        if (!oc) continue;
        const names = [...new Set(hit.filter((r) => r.user_id === uid).map((r) => `${r.data.tenant || r.data.name || "—"}`))].join(", ");
        await tg("sendMessage", { chat_id: oc, parse_mode: "HTML", reply_markup: kbYes, text: `${who}\n\nШартномадаги исм: <b>${esc(names)}</b>\nБу сизнинг ижарачингизми? Тасдиқласангиз, у эслатма ва чек юбориши мумкин бўлади.` });
      }
    } else {
      await notifyOwners(`${who}\n\n⚠️ Бу рақам шартномада йўқ. Агар бу ходим бўлса, «Ходим сифатида қўшиш»ни босинг. Ижарачи бўлса, иловада рақамни тўғрилаб, уни қайта юборишини сўранг.`, kbNo);
    }
    return tg("sendMessage", {
      chat_id: chat, reply_markup: { remove_keyboard: true },
      text: `⏳ Раҳмат! Рақамингиз ${FIRM}га юборилди. Тасдиқлангандан кейин сизга шу ерда хабар келади.`,
    });
  }

  if (m.photo || (m.document && /^(image\/|application\/pdf)/.test(m.document.mime_type || ""))) {
    const { data: lk } = await admin.from("rp_tenant_chats").select("user_id").eq("chat_id", chat).limit(1);
    try {
      if (lk?.length || !rl) return await handleReceipt(m);
      // v19: рухсат берилган ходим (can_approve) юборган чек ҳам худди бош админникидек ёзилади (бош ҳисобга)
      if (rl === "owner" || await canApprove(from)) return await handleOwnerReceipt(m, rp);
      if (rl && (m.document || DOC_CAP.test(String(m.caption || ""))) && await canApprove(from)) return await handleDocFile(m);
      if (rl) return await testReceipt(m);
    } catch (e) {
      console.error("receipt", e);
      if (rp) throw e; // навбат ўзи қайта уринади, одамга «қайта юборинг» дейилмайди
      await tg("sendMessage", { chat_id: chat, text: "Хато юз берди. Бироздан кейин чекни қайта юборинг." });
      await notifyOwners(`⚠️ <b>Бот чекни қайта ишлашда хато қилди.</b>\n${esc(hideTok(String(e)).slice(0, 300))}`);
      return;
    }
  }

  if (!rl) {
    const { data: lk1 } = await admin.from("rp_tenant_chats").select("user_id").eq("chat_id", chat).limit(1);
    if (lk1?.length) return tg("sendMessage", { chat_id: chat, reply_markup: DKB, text: TENANT_HELP(`Ассалому алайкум! Бу ${FIRM} боти.`) });
  }
  if (text.startsWith("/start") || text === "/help" || text === "/yordam") {
    if (rl) return tg("sendMessage", { chat_id: chat, text: HELP, parse_mode: "HTML", reply_markup: staffReplyKb });
    return tg("sendMessage", {
      chat_id: chat, parse_mode: "HTML",
      text: `Ассалому алайкум! Бу <b>${FIRM}</b> боти.\n\nАгар сиз ижарачи бўлсангиз, қуйидаги тугма орқали телефон рақамингизни юборинг. ${FIRM} тасдиқлагандан кейин тўлов куни ҳақида эслатма оласиз.`,
      reply_markup: { keyboard: [[{ text: "📞 Рақамимни юбориш", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true },
    });
  }
  if (!rl) return tg("sendMessage", { chat_id: chat, text: "Бу бот ёпиқ. Ижарачи бўлсангиз, /start босиб рақамингизни юборинг." });

  if (STAFF_BTN[text] === "close") { await tg("deleteMessage", { chat_id: chat, message_id: m.message_id }); return; }
  if (STAFF_BTN[text]) return onMessage({ ...m, text: STAFF_BTN[text] });
  if (text === "/excel") return sendSheetExcel(chat, from);
  if(text && (await choiceDraft.said(m) || (m.reply_to_message && (await payoutSaid(m) || await fwd.said(m) || await manual.said(m)))))return;
  if (text && await cashSaid(m)) return;
  const uid = await userIdByTg(from);
  if (text === "/bugun" || text === "/qarz") {
    if (!uid) return tg("sendMessage", { chat_id: chat, text: "Аввал иловани очинг.", reply_markup: openKb });
    const u = await loadUser(uid), today = tashkentToday(), b = brief(u, today), cars = carDebtLines(u, today);
    if (text === "/qarz") {
      const homes = b.debtors.length ? ["🏠 <b>Квартира қарздорлари:</b>", ...b.debtors.map((r) => `• ${esc(r.c.tenant)} · ${esc(r.place)} · <b>${usdT(r.s.debt)}</b> · ${r.s.days} кун`)] : [];
      const t = cars.length || homes.length ? [...cars, ...(cars.length && homes.length ? [""] : []), ...homes].join("\n") : "✅ Қарздор йўқ.";
      return tg("sendMessage", { chat_id: chat, text: fitLines(t), parse_mode: "HTML", reply_markup: briefKeyboard(b) });
    }
    const now = carTodayLines(u, today);
    return tg("sendMessage", { chat_id: chat, text: briefText(b, today, [...now, ...(now.length && cars.length ? [""] : []), ...cars]), parse_mode: "HTML", reply_markup: briefKeyboard(b) });
  }
  if (text === "/tarix") {
    if (!uid) return tg("sendMessage", { chat_id: chat, text: "Аввал иловани очинг.", reply_markup: openKb });
    const a = await audMsg(uid, "all", 0);
    return tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: a.text, reply_markup: a.kb });
  }
  if (text === "/ijarachi") {
    return tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: `Ижарачига шу ҳаволани юборинг, у босиб рақамини юборади:\nhttps://t.me/${BOT_USERNAME}?start=ijarachi\n\nРақам келгач, сизга тасдиқлаш учун хабар келади. Тасдиқлагандан кейин қарз ва тўлов куни ҳақида ботнинг ўзи эслатади.` });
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
      return tg("sendMessage", { chat_id: chat, parse_mode: "HTML", text: "👥 <b>Рухсат берилганлар:</b>\n" + (data || []).map((r) => `• <code>${r.tg_id}</code> ${r.role === "owner" ? "(Дилмурод)" : ""} ${esc(r.note || "")}`).join("\n") });
    }
    if (text.startsWith("/ruxsat") && /^\d{4,15}$/.test(arg)) return allow(chat, arg);
    if (text.startsWith("/bloklash") && /^\d{4,15}$/.test(arg)) return deny(chat, arg, true);
  }
  return tg("sendMessage", { chat_id: chat, text: HELP, parse_mode: "HTML", reply_markup: staffReplyKb });
}
async function allow(chat: number | string, id: string) {
  const { data: rq } = await admin.from("rp_requests").select("name,username").eq("tg_id", id).maybeSingle();
  await admin.from("rp_allowed").upsert({ tg_id: id, role: "user", note: rq ? [rq.name, rq.username && "@" + rq.username].filter(Boolean).join(" ") : null });
  await admin.from("rp_requests").delete().eq("tg_id", id);
  allowCache.delete(id);
  await tg("sendMessage", { chat_id: chat, text: `✅ ${id} га рухсат берилди.` });
  await tg("sendMessage", { chat_id: id, text: `✅ Сизга ${FIRM}га кириш рухсати берилди. Иловани очинг.`, reply_markup: openKb });
}
async function deny(chat: number | string, id: string, remove = false) {
  if (remove) {
    const { data } = await admin.from("rp_allowed").select("role").eq("tg_id", id).maybeSingle();
    if (data?.role === "owner") return tg("sendMessage", { chat_id: chat, text: "Бош админни блоклаб бўлмайди." });
    await admin.from("rp_allowed").delete().eq("tg_id", id);
    allowCache.delete(id);
  }
  await admin.from("rp_requests").delete().eq("tg_id", id);
  return tg("sendMessage", { chat_id: chat, text: `🚫 ${id} ${remove ? "дан рухсат олинди" : "сўрови рад этилди"}.` });
}

// deno-lint-ignore no-explicit-any
async function onCallback(q: any) {
  const from = String(q.from.id), data: string = q.data || "", chat = q.message?.chat?.id ?? q.from.id;
  const rl = await role(from);
  if (!rl) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Рухсат йўқ" });
  if (data === "xl:now") { await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Excel тайёрланяпти" }); return sendSheetExcel(chat, from); }
  if (data.startsWith("au:")) return audAnswer(q, data);
  if (data.startsWith("bc:")) return choiceDraft.press(q, data);
  if (data.startsWith("rc:")) return decideReceipt(q, data);
  if (data.startsWith("fw:")) return fwd.press(q, data);
  if (data.startsWith("mn:")) return manual.press(q, data);
  if (data.startsWith("ch:")) return cashAnswer(q, data);
  if (data.startsWith("tn:")) return decideTenant(q, data);
  if (data.startsWith("st:ok:")) return decideStaff(q, data.slice(6));
  if (data.startsWith("allow:") || data.startsWith("deny:")) {
    if (rl !== "owner") return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат бош админ" });
    const id = data.split(":")[1];
    await tg("answerCallbackQuery", { callback_query_id: q.id });
    if (data.startsWith("allow:")) await allow(chat, id); else await deny(chat, id);
    return tg("editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } });
  }
  if (data.startsWith("remind:")) {
    if (!(await canApprove(from))) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Фақат рухсат берилганлар", show_alert: true });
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
const cfgCache = new Map<string, string>();
async function cfg(key: string) {
  const c = cfgCache.get(key);
  if (c) return c;
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  const v = data?.value || "";
  if (v) cfgCache.set(key, v);
  return v;
}
Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rental-pro bot");
  let queued = false; // 44-иш: rp-hook2 навбатидан келган хабар
  try {
    const cron = req.headers.get("x-cron-secret");
    if (cron) {
      if (cron !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
      const { job } = await req.json().catch(() => ({ job: "" }));
      if (job === "digest") {
        const d = await runDigest();
        // Ойнинг 1-куни: ўтган ой учун инвестор ҳисоботи (хато бўлса, кунлик хабарга тегмайди)
        const month = tashkentToday().endsWith("-01") ? await runMonthReport().catch((e) => ({ error: hideTok(String(e)).slice(0, 200) })) : undefined;
        return Response.json(month ? { ...d, month } : d);
      }
      if (job === "cashcheck") return Response.json(await runCashCheck());
      if (job === "receipt-notices") return Response.json(await notices.run());
      if (job === "diagnostics") {
        const { makeDiagnostics } = await import("./diagnostic.ts");
        return Response.json(await makeDiagnostics({admin,tg,today:tashkentToday}).run());
      }
      if (job === "daily-summary") {
        const { makeDailyReport } = await import("./dailyreport.ts");
        return Response.json(await makeDailyReport({admin,today:tashkentToday,cashHold,ownOut,rtotal,rdailyNow,rentPayment,cashQ}).run());
      }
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
    queued = !!upd.rp;
    if (upd.message) await onMessage(upd.message, upd.rp);
    else if (upd.callback_query) await onCallback(upd.callback_query);
    const bg=(globalThis as any).EdgeRuntime;
    if(bg?.waitUntil) bg.waitUntil(notices.run(4).catch(()=>({enabled:false})));
    return new Response("ok");
  } catch (e) {
    console.error(e);
    if (queued) return new Response("error", { status: 500 }); // навбат қайта уринади
    try { await notifyOwners(`⚠️ <b>Бот хато қилди.</b>\n${esc(hideTok(String(e)).slice(0, 300))}`); } catch { /* */ }
    return new Response("ok"); // Telegram қайта-қайта юбормаслиги учун
  }
});
