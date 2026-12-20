// Тайёр файлни (PDF/Excel) киритган фойдаланувчининг ўз Telegram ботига юбориш. multipart: file, caption.
// v2: тармоқ хатосида бот калити журналга тушмайди (safe.ts + шу ердаги try/catch).
import { errText } from "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return J({ error: "method" }, 405);
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(jwt);
  const m = (u?.user?.email || "").match(/^tg(\d+)@users\.rentalpro\.app$/);
  if (!m) return J({ error: "auth" }, 401);
  const { data: al } = await admin.from("rp_allowed").select("tg_id").eq("tg_id", m[1]).maybeSingle();
  if (!al) return J({ error: "forbidden" }, 403);
  const fd = await req.formData().catch(() => null);
  const f = fd?.get("file");
  if (!(f instanceof File) || f.size > 20e6) return J({ error: "file" }, 400);
  const name = String(f.name || "file").replace(/[^\w.\-]/g, "_").slice(0, 80);
  const { data: tok } = await admin.rpc("rp_get_bot_token");
  const token = Deno.env.get("RP_BOT_TOKEN") || tok || "";
  const out = new FormData();
  out.append("chat_id", m[1]);
  out.append("caption", String(fd?.get("caption") || "").slice(0, 900));
  out.append("document", f, name);
  let j: { ok?: boolean; description?: string } = {};
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: "POST", body: out });
    j = await r.json().catch(() => ({}));
  } catch (e) {
    console.error("sendfile network:", errText(e));
    return J({ ok: false, note: "network" }, 502);
  }
  return J({ ok: !!j.ok, note: j.ok ? undefined : String(j.description || "").slice(0, 120) }, j.ok ? 200 : 502);
});
