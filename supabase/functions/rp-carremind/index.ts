// Offline candidate only. Do not activate the disabled scheduler.
import {reminderDue, tashkentDay as today} from "../_shared/rent.js";
import { errText } from "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const MAXN = 15;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
let token = "";
async function tg(method: string, body: Doc) {
  if (!token) token = (Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || "") as string;
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) console.error("tg", method, JSON.stringify(j).slice(0, 200));
  return j;
}
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const money = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const last9 = (p: unknown) => String(p ?? "").replace(/\D/g, "").slice(-9);
function check(result: Doc) {
  if (result.error || result.data == null) throw new Error("Incomplete reminder data");
  return result.data;
}
async function readWorkspace(uid: string) {
  const rows: Doc[] = [];
  for(let offset=0;;offset+=1000){
    const page=check(await admin.from("rp_docs").select("coll,id,data").eq("user_id",uid)
      .in("coll",["rentals","drivers","vehicles","ops","settings"]).order("coll").order("id").range(offset,offset+999));
    rows.push(...page);
    if(page.length<1000)return rows;
  }
}

async function run() {
  const t = today();
  const since = t + "T00:00:00+05:00";
  const gapAgo = new Date(Date.now() - 50 * 60e3).toISOString();
  const ids=check(await admin.rpc("rp_user_ids"));
  const deliveries: Array<() => Promise<void>> = [];
  let sent = 0, nochat = 0, got = 0;
  for (const uid of (ids || []) as string[]) {
    const rows=await readWorkspace(uid);
    const by = (c: string) => (rows || []).filter((r) => r.coll === c && !r.data?.void).map((r) => ({ ...r.data, id: r.id }));
    const rentals = by("rentals"), drivers = by("drivers"), vehicles = by("vehicles"), ops = by("ops");
    const brand = (() => { const n = (rows || []).find((r) => r.coll === "settings" && r.id === "brand")?.data?.name; return n && n !== "Rental Pro" ? String(n) : "Манзил Рент"; })();
    const done: string[] = [], skipped: string[] = [];
    for (const r of rentals) {
      const debt=reminderDue(r,ops,t);
      if (!Number.isFinite(debt) || debt <= 0) continue;
      const rc = check(await admin.from("rp_receipts").select("id").eq("user_id", uid).eq("contract_id", "r:" + r.id).eq("status", "pending").limit(1));
      if (rc && rc.length) { got++; continue; }
      const dr = drivers.find((d) => d.id === r.driver);
      const full = String(dr?.name || r.tenant || "Ҳайдовчи");
      const phones = [...new Set([last9(r.phone), last9(dr?.phone)].filter((x) => x.length === 9))];
      const v = vehicles.find((x) => x.id === r.vehicle);
      const car = v ? `${v.name} ${v.plate || ""}`.trim() : "автомобил";
      const chats = phones.length ? check(await admin.from("rp_tenant_chats").select("chat_id").eq("user_id", uid).in("phone9", phones)) : [];
      const list = [...new Set((chats || []).map((c: Doc) => c.chat_id as number))];
      if (!list.length) { nochat++; skipped.push(`• ${esc(full)} · ${esc(car)} — ${money(debt)} сўм (ботга уланмаган)`); continue; }
      const lg = check(await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("contract_id", "r:" + r.id).eq("kind", "car").gte("sent_at", since).order("sent_at", { ascending: false }));
      const n = (lg?.length || 0) + 1;
      if (n > MAXN) continue;
      if (lg && lg.length && lg[0].sent_at >= gapAgo) continue;
      const text = n === 1
        ? `Ассалому алайкум, ҳурматли <b>${esc(full)}</b>! 🙂\n\n🚗 Автомобил: <b>${esc(car)}</b>\n💰 Ижара бўйича қолдиқ: <b>${money(debt)} сўм</b>\n\nИлтимос, қулай вақтингизда тўловни амалга ошириб, чекнинг скриншотини шу ерга юборинг. Агар тўлов аллақачон қилинган бўлса, чекни юборсангиз бўлади, шунда эслатма тўхтайди.\n\nТушунганингиз учун раҳмат! Бехатар ва хуш йўл тилаймиз. 🙏\n<i>${esc(brand)}</i>`
        : `Ҳурматли <b>${esc(full)}</b>, одобли эслатма. 🙏\n🚗 <b>${esc(car)}</b> бўйича ижара қолдиғи: <b>${money(debt)} сўм</b>.\nИлтимос, тўловни қилиб, чекнинг расмини шу ерга юборинг. Раҳмат!`;
      deliveries.push(async()=>{
        let ok = false;
        for (const ch of list) { const j = await tg("sendMessage", { chat_id: ch, text, parse_mode: "HTML" }); ok = ok || !!j.ok; }
        if (ok) { await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: "r:" + r.id, kind: "car" }); sent++; if (n === 1) done.push(`• ${esc(full)} · ${esc(car)} — ${money(debt)} сўм`); }
      });
    }
    if (rentals.length) {
      const lgAny = skipped.length ? check(await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("kind", "car").eq("contract_id", "owner-note").gte("sent_at", since).limit(1)) : [];
      const u=check(await admin.auth.admin.getUserById(uid));
      deliveries.push(async()=>{
        if (done.length || (skipped.length && !lgAny.length)) {
          const oc = u?.user?.user_metadata?.tg_id;
          if (oc) {
            await tg("sendMessage", { chat_id: oc, parse_mode: "HTML", text: `🚗 <b>Автомобил ижараси эслатмаси</b>` + (done.length ? `\n\nЮборилди (чек келмаса ҳар соатда яна эслатади):\n${done.join("\n")}` : "") + (skipped.length ? `\n\nЮбориб бўлмади:\n${skipped.join("\n")}` : "") });
            if (!done.length) await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: "owner-note", kind: "car" });
          }
        }
      });
    }
  }
  // All reads must succeed before the first Telegram call.
  if(today()!==t)throw new Error("Rental day changed");
  for (const send of deliveries) {
    if (today() !== t) throw new Error("Rental day changed");
    await send();
  }
  return { sent, nochat, receipt_already: got };
}

Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rp-carremind");
  const cron = req.headers.get("x-cron-secret");
  const { data } = await admin.from("rp_config").select("value").eq("key", "cron_secret").maybeSingle();
  if (!cron || cron !== data?.value) return new Response("forbidden", { status: 403 });
  try { return Response.json(await run()); } catch (e) { console.error(errText(e)); return Response.json({ error: errText(e) }, { status: 500 }); }
});
