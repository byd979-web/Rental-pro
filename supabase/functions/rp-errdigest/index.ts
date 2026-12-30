// Ҳар 10 дақиқада: журналда янги хато бўлса, эгага дарров хабар беради (бир хил хато кунига бир марта, тунда эмас: _shared/erralert.ts).
// Хатоларни илова (web/src/errlog.ts) ва бот функциялари (_shared/safe.ts) rp_docs coll "errlog" га ёзади. Cron: x-cron-secret = rp_config.cron_secret.
import "../_shared/safe.ts";
import { pick, type State } from "../_shared/erralert.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
Deno.serve(async (req) => {
  const { data: c } = await admin.from("rp_config").select("value").eq("key", "cron_secret").maybeSingle();
  if (!c?.value || req.headers.get("x-cron-secret") !== c.value) return new Response("forbidden", { status: 403 });
  const b = await req.json().catch(() => ({}));
  const { data: rows, error } = await admin.from("rp_docs").select("id,data").eq("coll", "errlog");
  if (error) return Response.json({ ok: false }, { status: 500 });
  const old = (rows || []).filter((r) => +r.data?.ts < Date.now() - 30 * 864e5).map((r) => r.id);
  if (old.length && !b.dry) await admin.from("rp_docs").delete().eq("coll", "errlog").in("id", old);
  const { data: s } = await admin.from("rp_config").select("value").eq("key", "err_alert").maybeSingle();
  let st: State = {};
  try { st = JSON.parse(s?.value || "{}"); } catch { /* бузуқ ҳолат: бошидан */ }
  const r = pick(rows || [], st, Date.now());
  if (b.dry) return Response.json({ n: (rows || []).length, text: r.text });
  let sent = 0;
  if (r.text) {
    const tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data;
    const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner");
    for (const o of own || []) {
      const j = await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: Number(o.tg_id), text: r.text, parse_mode: "HTML" }) }).then((x) => x.json()).catch(() => null);
      if (j?.ok) sent++;
    }
    if (!sent) return Response.json({ sent }); // етмади: ҳолат сақланмайди, кейинги чақирувда яна уринади
  }
  if (JSON.stringify(r.st) !== JSON.stringify(st)) await admin.from("rp_config").upsert({ key: "err_alert", value: JSON.stringify(r.st) });
  return Response.json({ sent });
});
