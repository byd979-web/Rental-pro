// Кунлик чиройли Excel ҳисобот (25.12 дан: ҳар куни 23:00 Тошкент, фақат эганинг ёпиқ архив каналига). JSON юборилмайди.
// v5: тармоқ хатосида бот калити журналга тушмайди (safe.ts + sendFile ичида try/catch). Ҳисоб ўзгармаган.
import { errText } from "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import ExcelJS from "npm:exceljs@4.4.0";
import { buildWorkbook } from "./xl.js";
import { sheetXlsx } from "./sheetx.ts";
import { monthSheet, openOn } from "./xlview.ts";
import { strFromU8, strToU8, unzipSync, zipSync } from "npm:fflate@0.8.2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const sum = (a: Doc[]) => a.reduce((s, o) => s + (+o.amount || 0), 0);
const COLLS = ["properties", "contracts", "ops", "settings", "meters", "readings", "vehicles", "rentals", "tasks", "documents", "categories", "drivers", "history", "investors", "payouts"];

async function cfg(key: string) {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}
async function sendFile(token: string, chat: string, name: string, bytes: Uint8Array, mime: string, caption: string) {
  const fd = new FormData();
  fd.append("chat_id", chat); fd.append("caption", caption);
  fd.append("document", new Blob([bytes], { type: mime }), name);
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) console.error("send", chat, JSON.stringify(j).slice(0, 200));
    else console.log("sent", name, j.result?.document?.file_name || "", j.result?.document?.file_size || 0);
    return !!j.ok;
  } catch (e) { console.error("send network", chat, errText(e)); return false; }
}

// v300: квартиралар долларда. Тўлов ёзувдаги usd ёки ўша кунги курс билан, центда. Иловадаги aptC ва state билан бир хил.
const cents = (n: unknown) => Math.round((+(n as number) || 0) * 100);
const rateOn = (st: Doc, d: string) => { const m: Record<string, number> = { "2026-12-08": 12101.96 }; for (const [k, v] of Object.entries(st || {})) if (k.startsWith("rate-") && +v?.rate > 0) m[k.slice(5)] = +v.rate; const ks = Object.keys(m).sort(); return m[ks.filter((x) => x <= d).pop() || ks[0]]; };
const aptC = (o: Doc, st: Doc) => { if (+o.usd > 0) return cents(o.usd); const r = +o.usdRate || rateOn(st, o.date || ""); return r > 0 ? Math.round((+o.amount || 0) * 100 / r) : 0; };
const aptPaid = (ops: Doc[], id: string, st: Doc) => ops.filter((o) => o.contract === id && o.type === "Ижара").reduce((n, o) => n + aptC(o, st), 0) / 100;
const usdT = (n: number) => "$ " + n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
function contractState(c: Doc, paidUsd: number, T: string) {
  const paid = cents(paidUsd), R = cents(c.rent);
  let [y, m] = String(c.start).split("-").map(Number);
  const due: string[] = [];
  let next: string | undefined;
  for (let i = 0; i < 600; i++, m++) {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = new Date(Date.UTC(y, m - 1, Math.min(+c.day || 1, last))).toISOString().slice(0, 10);
    if (d < c.start) continue;
    if (c.end && d > c.end) break;
    if (d < T) due.push(d);
    const covered = paid >= R * (due.length + (d >= T ? 1 : 0));
    if (d >= T) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < T);
  const debt = Math.max(0, past.length * R - paid);
  const since = debt ? past[Math.floor(paid / R)] : null;
  const days = since ? Math.round((Date.parse(T) - Date.parse(since)) / 864e5) : 0;
  return { paid: paid / 100, debt: debt / 100, since, next, days };
}

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  // 8-босқич (25.12): кунлик Excel фақат эганинг ёпиқ архив каналига боради (21.12 да шахсий чатга юбориш олиб ташланган эди).
  let chan = 0; try { chan = Number(JSON.parse((await cfg("arch_chan")) || "{}").id) || 0; } catch { chan = 0; }
  const to = chan ? [{ tg_id: String(chan) }] : [];
  if (!to.length) return Response.json({ sent: 0, note: "no recipients" });
  const { data: tok } = await admin.rpc("rp_get_bot_token");
  const token = Deno.env.get("RP_BOT_TOKEN") || tok || "";
  const { data: uids } = await admin.rpc("rp_user_ids");
  const T = today();
  const Y = new Date(Date.parse(T) - 864e5).toISOString().slice(0, 10);
  const M = T.slice(0, 7);
  let sent = 0;
  // 25.12: 1-Google жадвал («Учет бизнеса» кўриниши) бўлса, ўшанинг ўзи юборилади; бўлмаса эски Excel.
  const sheet = await sheetXlsx(await cfg("sheet_cfg"), await cfg("sheet_export_key"));
  const dm = `${T.slice(8, 10)}.${T.slice(5, 7)}.${T.slice(0, 4)}`;
  for (const uid of (uids || []) as string[]) {
    const all: { coll: string; id: string; data: Doc }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).range(from, from + 999);
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    const D: Record<string, Record<string, Doc>> = Object.fromEntries(COLLS.map((c) => [c, {}]));
    for (const r of all) (D[r.coll] = D[r.coll] || {})[r.id] = r.data;
    const live = (c: string) => Object.entries(D[c] || {}).filter(([, v]) => !v.void).map(([id, v]) => ({ ...v, id }));
    const ops = live("ops"), vehicles = live("vehicles"), props = live("properties");
    const rates: Record<string, number> = { "2026-12-08": 12101.96 };
    for (const [id, v] of Object.entries(D.settings || {})) if (id.startsWith("rate-")) rates[id.slice(5)] = +v.rate;
    const rate = (d = T) => { const ks = Object.keys(rates).filter((x) => rates[x] > 0).sort(); const k = ks.filter((x) => x <= d).pop(); return k ? rates[k] : +(D.settings?.main?.rate) || (ks[0] ? rates[ks[0]] : 0); };
    const vname = (id: string) => { const v = D.vehicles[id]; return v ? `${v.name} ${v.plate || ""}`.trim() : "—"; };
    const state = (c: Doc) => contractState(c, aptPaid(ops, String(c.id), D.settings), T);
    // Иловадаги rtotal билан бир хил (v137): дам олиш кунлари (offDates) бўлса ўшалар, бўлмаса ҳар 30 кунга offDays (бўш бўлса 2).
    const offD = (r: Doc) => (r.offDays === "" || r.offDays == null) ? 2 : +r.offDays || 0;
    const rtotal = (r: Doc) => { if (!r.daily) return +r.total || 0; if (r.from > T) return 0; const n = Math.round((Date.parse(r.end || T) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1); const L: string[] | null = Array.isArray(r.offDates) && r.offDates.length ? r.offDates : null; const last = r.end ? new Date(Date.parse(r.end + "T00:00:00Z") - 864e5).toISOString().slice(0, 10) : T; const off = L ? new Set(L.filter((d) => d >= r.from && d <= last)).size : Math.floor(n / 30) * offD(r); return Math.max(L ? 0 : 1, n - off) * r.daily; };
    const rdebt = (r: Doc) => Math.max(0, rtotal(r) - sum(ops.filter((o) => o.rental === r.id)));
    let buf: Uint8Array, fname = `rent-manzul-${T}.xlsx`;
    if (sheet && sheet.uid !== uid) console.log("sheetx: other uid");
    if (sheet && sheet.uid === uid) {
      // файл очилганда жорий ой варағи кўринсин; хато бўлса файл ўзгармасдан кетади
      try { buf = openOn(sheet.bytes, monthSheet(T), { unzipSync, zipSync, strFromU8, strToU8 }); if (buf === sheet.bytes) console.log("xlview: unchanged", monthSheet(T)); } catch (e) { console.error("xlview", errText(e)); buf = sheet.bytes; }
      fname = `Rental Pro ҳисоб ${dm}.xlsx`;
    } else try {
      const wb = await buildWorkbook(ExcelJS, { D, today: T, rate, vname, state, rtotal, rdebt });
      buf = new Uint8Array(await wb.xlsx.writeBuffer());
    } catch (e) { console.error("xlsx", errText(e)); continue; }
    const isIn = (o: Doc) => o.kind === "in" && o.type !== "Депозит";
    const per = (f: (o: Doc) => boolean) => { const a = ops.filter(f); return { inc: sum(a.filter(isIn)), exp: sum(a.filter((o) => o.kind === "out" && !o.capex)) }; };
    const d1 = per((o) => o.date === Y), m1 = per((o) => String(o.date).startsWith(M));
    const f = (n: number) => Math.round(n).toLocaleString("ru");
    const cap = `📊 Rent Manzul · Ҳисобот ${T}\nКеча: кирим ${f(d1.inc)}, чиқим ${f(d1.exp)} сўм\nОй: кирим ${f(m1.inc)}, чиқим ${f(m1.exp)} сўм\n🚗 ${vehicles.length} та авто · 🏠 ${props.length} та объект`;
    for (const r of to) {
      if (await sendFile(token, String(r.tg_id), fname, buf, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", cap)) sent++;
    }
  }
  return Response.json({ sent });
});
