// v317: эрталабки ягона хабар (09:03 Тошкент, cron 04:03 UTC). Олдин учта алоҳида хабар эди: 09:00 (rp-bot digest), 09:05 (rp-hook2 alerts) ва 12:00 (шу функция). Фақат rp_allowed.report=true бўлганларга (эгаси ва ходимлар).
// Квартира тўловлари (2 кун қолганда ва кечикканлар), 2 кун ва ундан кўп тўламаган ҳайдовчилар, жарималар, мой, ҳужжат муддатлари (15 кун), эслатмалар.
// Ҳайдовчиларнинг ўзига ҳеч нарса юборилмайди.
// Кунига бир марта: rp_remind_log (kind='apt-day', contract_id='YYYY-MM-DD'). body {"dry":true} — юбормасдан матнни қайтаради.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { aptButtons, morning } from "./apt.js";

const APP_URL = "https://byd979-web.github.io/Rental-pro/";
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const todayT = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
async function cfg(key: string) {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  const body = await req.json().catch(() => ({}));
  const dry = !!body?.dry;
  const { data: to } = await admin.from("rp_allowed").select("tg_id").eq("report", true);
  const { data: tok } = await admin.rpc("rp_get_bot_token");
  const token = Deno.env.get("RP_BOT_TOKEN") || tok || "";
  const { data: uids } = await admin.rpc("rp_user_ids");
  const T = todayT();
  const out: Doc[] = [];
  for (const uid of (uids || []) as string[]) {
    const { data: seen } = await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("kind", "apt-day").eq("contract_id", T).limit(1);
    if (!dry && seen?.length) { out.push({ skip: "already" }); continue; }
    const all: { coll: string; id: string; data: Doc }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["contracts", "ops", "properties", "rentals", "drivers", "vehicles", "fines", "settings", "permits", "tasks"]).order("coll").order("id").range(from, from + 999);
      if (error) throw error; // чала маълумот билан эслатма юборилмайди
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    const D: Record<string, Record<string, Doc>> = { contracts: {}, ops: {}, properties: {}, rentals: {}, drivers: {}, vehicles: {}, fines: {}, settings: {}, permits: {}, tasks: {} };
    for (const r of all) D[r.coll][r.id] = r.data;
    // 09:00 да rp-bot ижарачиларнинг ўзига юборган эслатмалар
    const { data: log } = await admin.from("rp_remind_log").select("contract_id,kind").eq("user_id", uid).in("kind", ["debt", "due"]).gte("sent_at", new Date(Date.parse(T) - 5 * 3600e3).toISOString());
    const who = [...new Set((log || []).map((x) => D.contracts[x.contract_id]?.tenant).filter(Boolean))];
    const parts = morning(D, T, who.length ? `🔔 <b>Ижарачиларга эслатма юборилди:</b>\n${who.map((n) => "• " + esc(n)).join("\n")}` : "");
    const kb = { inline_keyboard: [...aptButtons(D, T), [{ text: "📱 Иловани очиш", web_app: { url: APP_URL } }]] };
    if (!parts.length) { out.push({ empty: true }); continue; }
    if (dry) { out.push({ text: parts.join("\n\n"), parts: parts.length, to: (to || []).length }); continue; }
    let sent = 0;
    for (const r of to || []) {
      let ok = true;
      for (const [i, text] of parts.entries()) {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: String(r.tg_id), text, parse_mode: "HTML", disable_web_page_preview: true, ...(i === parts.length - 1 ? { reply_markup: kb } : {}) }) });
        const j = await res.json().catch(() => ({}));
        if (!j.ok) { ok = false; console.error("send", r.tg_id, JSON.stringify(j).slice(0, 200)); }
      }
      if (ok) sent++;
    }
    await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: T, kind: "apt-day" });
    out.push({ sent });
  }
  return Response.json({ ok: true, out });
});
