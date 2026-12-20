// Rental Pro: автомобил ижарачиларга эслатма: 15:00 да биринчи, кейин ҳар соатда (21:00 гача), чек келса тўхтайди
// v6: хато матнида бот калити журналга ва жавобга тушмайди (safe.ts). Ҳисоб ўзгармаган.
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
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const rtotal = (r: Doc, t: string) => { if (!r.daily) return +r.total || 0; if (r.from > t) return 0; const n = Math.round((Date.parse(r.end || t) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1); return Math.max(1, n) * r.daily; };

async function run() {
  const t = today();
  const since = t + "T00:00:00+05:00";
  const gapAgo = new Date(Date.now() - 50 * 60e3).toISOString();
  const { data: ids } = await admin.rpc("rp_user_ids");
  let sent = 0, nochat = 0, got = 0;
  for (const uid of (ids || []) as string[]) {
    const { data: rows } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["rentals", "drivers", "vehicles", "ops", "settings"]);
    const by = (c: string) => (rows || []).filter((r) => r.coll === c && !r.data?.void).map((r) => ({ ...r.data, id: r.id }));
    const rentals = by("rentals"), drivers = by("drivers"), vehicles = by("vehicles"), ops = by("ops");
    const brand = (() => { const n = (rows || []).find((r) => r.coll === "settings" && r.id === "brand")?.data?.name; return n && n !== "Rental Pro" ? String(n) : "Манзил Рент"; })();
    const done: string[] = [], skipped: string[] = [];
    for (const r of rentals) {
      if (!r.daily || r.from > t || (r.end && r.end < t)) continue;
      const paid = ops.filter((o) => o.rental === r.id && o.kind === "in").reduce((a, o) => a + (+o.amount || 0), 0);
      const debt = rtotal(r, t) - paid;
      if (debt <= 0) continue;
      const { data: rc } = await admin.from("rp_receipts").select("id").eq("user_id", uid).eq("contract_id", "r:" + r.id).in("status", ["pending", "approved"]).gte("created_at", since).limit(1);
      if (rc && rc.length) { got++; continue; }
      const dr = drivers.find((d) => d.id === r.driver);
      const full = String(dr?.name || r.tenant || "Ҳайдовчи");
      const phones = [...new Set([last9(r.phone), last9(dr?.phone)].filter((x) => x.length === 9))];
      const v = vehicles.find((x) => x.id === r.vehicle);
      const car = v ? `${v.name} ${v.plate || ""}`.trim() : "автомобил";
      const { data: chats } = phones.length ? await admin.from("rp_tenant_chats").select("chat_id").eq("user_id", uid).in("phone9", phones) : { data: [] };
      const list = [...new Set((chats || []).map((c) => c.chat_id as number))];
      if (!list.length) { nochat++; skipped.push(`• ${esc(full)} · ${esc(car)} — ${money(debt)} сўм (ботга уланмаган)`); continue; }
      const { data: lg } = await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("contract_id", "r:" + r.id).eq("kind", "car").gte("sent_at", since).order("sent_at", { ascending: false });
      const n = (lg?.length || 0) + 1;
      if (n > MAXN) continue;
      if (lg && lg.length && lg[0].sent_at >= gapAgo) continue;
      const text = n === 1
        ? `Ассалому алайкум, ҳурматли <b>${esc(full)}</b>! 🙂\n\n🚗 Автомобил: <b>${esc(car)}</b>\n💰 Бугунги ижара тўлови: <b>${money(debt)} сўм</b>\n\nИлтимос, қулай вақтингизда тўловни амалга ошириб, чекнинг скриншотини шу ерга юборинг. Агар тўлов аллақачон қилинган бўлса, чекни юборсангиз бўлади, шунда эслатма тўхтайди.\n\nТушунганингиз учун раҳмат! Бехатар ва хуш йўл тилаймиз. 🙏\n<i>${esc(brand)}</i>`
        : `Ҳурматли <b>${esc(full)}</b>, одобли эслатма. 🙏\n🚗 <b>${esc(car)}</b> бўйича бугунги ижара ҳали тўланмаган: <b>${money(debt)} сўм</b>.\nИлтимос, тўловни қилиб, чекнинг расмини шу ерга юборинг. Раҳмат!`;
      let ok = false;
      for (const ch of list) { const j = await tg("sendMessage", { chat_id: ch, text, parse_mode: "HTML" }); ok = ok || !!j.ok; }
      if (ok) { await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: "r:" + r.id, kind: "car" }); sent++; if (n === 1) done.push(`• ${esc(full)} · ${esc(car)} — ${money(debt)} сўм`); }
    }
    if (done.length || skipped.length) {
      const { data: lgAny } = skipped.length && !done.length ? await admin.from("rp_remind_log").select("sent_at").eq("user_id", uid).eq("kind", "car").eq("contract_id", "owner-note").gte("sent_at", since).limit(1) : { data: [] };
      if (!lgAny || !lgAny.length) {
        const { data: u } = await admin.auth.admin.getUserById(uid);
        const oc = u?.user?.user_metadata?.tg_id;
        if (oc) {
          await tg("sendMessage", { chat_id: oc, parse_mode: "HTML", text: `🚗 <b>Автомобил ижараси эслатмаси</b>` + (done.length ? `\n\nЮборилди (чек келмаса ҳар соатда яна эслатади):\n${done.join("\n")}` : "") + (skipped.length ? `\n\nЮбориб бўлмади:\n${skipped.join("\n")}` : "") });
          if (!done.length) await admin.from("rp_remind_log").insert({ user_id: uid, contract_id: "owner-note", kind: "car" });
        }
      }
    }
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
