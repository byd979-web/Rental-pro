// Ҳар куни эрталаб: иловада (ходимлар телефонида) охирги 24 соатда қайд қилинган хатолар рўйхатини Админга юборади.
// Хатоларни илова rp_docs coll "errlog" га ёзади (index.html: rpLogErr). Cron: x-cron-secret = rp_config.cron_secret.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
Deno.serve(async (req) => {
  const { data: c } = await admin.from("rp_config").select("value").eq("key", "cron_secret").maybeSingle();
  if (!c?.value || req.headers.get("x-cron-secret") !== c.value) return new Response("forbidden", { status: 403 });
  const b = await req.json().catch(() => ({}));
  const { data: rows } = await admin.from("rp_docs").select("id,data").eq("coll", "errlog");
  const E = (rows || []).map((r) => r.data).filter((e) => +e.ts > Date.now() - 864e5);
  const old = (rows || []).filter((r) => +r.data?.ts < Date.now() - 30 * 864e5).map((r) => r.id);
  if (old.length) await admin.from("rp_docs").delete().eq("coll", "errlog").in("id", old);
  if (!E.length) return Response.json({ n: 0 });
  const g: Record<string, { n: number; v: string; p: string }> = {};
  for (const e of E) { const k = String(e.msg || "").slice(0, 150); g[k] = g[k] || { n: 0, v: e.ver || "", p: e.page || "" }; g[k].n++; }
  const L = Object.entries(g).sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([m, x]) => `• ${x.n} та: ${esc(m)} (v${esc(x.v)}, ${esc(x.p)})`);
  const text = `🛠 <b>Иловада охирги 24 соатда ${E.length} та хато қайд қилинди</b>\n${L.join("\n")}\n\n<i>Claude га «хатоларни тузат» деб ёзинг.</i>`;
  if (b.dry) return Response.json({ n: E.length, text });
  const tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data;
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner");
  for (const o of own || []) await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: Number(o.tg_id), text, parse_mode: "HTML" }) });
  return Response.json({ n: E.length, sent: (own || []).length });
});
