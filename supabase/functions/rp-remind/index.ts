// v243: кунлик эслатма (12:00 Тошкент, cron 07:00 UTC). Фақат rp_allowed.report=true бўлганларга (эгаси ва ходимлар).
// 1-босқич: квартиралар — тўлов кунига 2 кун қолганда ва кечикканлар. 2-босқич: 2 кун ва ундан кўп тўламаган ҳайдовчилар.
// Ҳайдовчиларнинг ўзига ҳеч нарса юборилмайди.
// Кунига бир марта: rp_remind_log (kind='apt-day', contract_id='YYYY-MM-DD'). body {"dry":true} — юбормасдан матнни қайтаради.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { aptText, drvText, fineText } from "./apt.js";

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
      const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["contracts", "ops", "properties", "rentals", "drivers", "vehicles", "fines", "settings"]).order("coll").order("id").range(from, from + 999);
      if (error) throw error; // чала маълумот билан эслатма юборилмайди
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    const D: Record<string, Record<string, Doc>> = { contracts: {}, ops: {}, properties: {}, rentals: {}, drivers: {}, vehicles: {}, fines: {}, settings: {} };
    for (const r of all) D[r.coll][r.id] = r.data;
    const text = [aptText(D, T), drvText(D, T), fineText(D, T)].filter(Boolean).join("\n\n━━━━━━━━━━\n\n");
    if (!text) { out.push({ empty: true }); continue; }
    if (dry) { out.push({ text, to: (to || []).length }); continue; }
    let sent = 0;
    for (const r of to || []) {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: String(r.tg_id), text, parse_mode: "HTML", disable_web_page_preview: true }) });
      const j = await res.json().catch(() => ({}));
      if (j.ok) sent++; else console.error("send", r.tg_id, JSON.stringify(j).slice(0, 200));
    }
    await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: T, kind: "apt-day" });
    out.push({ sent });
  }
  return Response.json({ ok: true, out });
});
