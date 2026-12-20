// Штраф янги қўшилганда (DB trigger чақиради): шу санада шу машинани минган ҳайдовчига (ботга уланган бўлса) фақат ўзининг штрафи ҳақида хабар юборади.
// v2: хато матнида бот калити журналга ва жавобга тушмайди (safe.ts).
import { errText } from "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
async function cfg(key: string) { const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle(); return data?.value || ""; }
const money = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
Deno.serve(async (req) => {
  try {
    if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
    const b = await req.json().catch(() => ({}));
    const uid = String(b.user_id || ""), id = String(b.id || "");
    if (!uid || !id) return Response.json({ skip: "args" });
    const { data: fr } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "fines").eq("id", id).maybeSingle();
    const f = fr?.data as Doc | undefined;
    if (!f || f.void || f.paid || f.notified) return Response.json({ skip: "state" });
    const { data: docs } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["vehicles", "rentals", "drivers"]);
    const all = (docs || []) as { coll: string; id: string; data: Doc }[];
    const v = all.find((r) => r.coll === "vehicles" && r.id === f.vehicle);
    const date = String(f.date || "");
    const rn = all.find((r) => r.coll === "rentals" && !r.data.void && r.data.vehicle === f.vehicle && r.data.from <= date && (r.data.daily ? (!r.data.end || r.data.end >= date) : (r.data.to || "9") >= date));
    if (!rn || !v) return Response.json({ skip: "no_rental" });
    const drv = rn.data.driver ? all.find((r) => r.coll === "drivers" && r.id === rn.data.driver) : undefined;
    const ph = [rn.data.phone, drv?.data?.phone, drv?.data?.phone2, drv?.data?.phone3].filter(Boolean).map((x) => String(x).replace(/\D/g, "").slice(-9)).filter((x) => x.length === 9);
    if (!ph.length) return Response.json({ skip: "no_phone" });
    const { data: tc } = await admin.from("rp_tenant_chats").select("chat_id").eq("user_id", uid).in("phone9", ph);
    if (!tc?.length) return Response.json({ skip: "not_linked" });
    const tk = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || "";
    const text = `🚨 Rent Manzul: автомобилингизга штраф ёзилди\n${v.data.name || ""} ${v.data.plate || ""}\nСумма: ${money(+f.amount || 0)} сўм\nСана: ${date ? dmy(date) : "—"}${f.place ? "\n" + String(f.place).slice(0, 150) : ""}\nИлтимос, штрафни тўлаб чекни юборинг.`;
    let sent = 0;
    for (const c of tc) { const r = await fetch(`https://api.telegram.org/bot${tk}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: c.chat_id, text }) }); if (r.ok) sent++; }
    if (sent) await admin.from("rp_docs").update({ data: { ...f, notified: true } }).eq("user_id", uid).eq("coll", "fines").eq("id", id);
    return Response.json({ sent });
  } catch (e) { console.error("finenotify", errText(e)); return Response.json({ error: errText(e).slice(0, 100) }); }
});
