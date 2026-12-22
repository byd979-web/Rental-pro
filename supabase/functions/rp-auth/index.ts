// Rental Pro: Telegram орқали кириш.
// Telegram Mini App (initData) ёки Telegram Login Widget маълумотини текширади ва Supabase сессиясини беради.
// Секретлар: RP_BOT_TOKEN (BotFather токени), RP_ALLOWED_TG_IDS (рухсат этилган Telegram ID'лар, вергул билан; бўш бўлса ҳамма).
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "content-type": "application/json" } });

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function hmac(key: Uint8Array, data: string) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}
function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const MAX_AGE = 24 * 3600;
function checkLoginTime(raw: unknown) {
  const t = Number(raw);
  const now = Math.floor(Date.now()/1000);
  if (!Number.isSafeInteger(t) || t <= 0 || t > now+60 || now-t > MAX_AGE) throw new Error("expired");
}
const BOT_USERNAME = "manzul_rentbot";
const APP_URL = "https://byd979-web.github.io/Rental-pro/";
let cachedBot = "";
// deno-lint-ignore no-explicit-any
async function getBot(admin: any): Promise<string> {
  const env = Deno.env.get("RP_BOT_TOKEN");
  if (env) return env;
  if (cachedBot) return cachedBot;
  const { data } = await admin.rpc("rp_get_bot_token");
  cachedBot = data || "";
  return cachedBot;
}

async function fromInitData(initData: string, bot: string) {
  const p = new URLSearchParams(initData);
  const hash = p.get("hash") || "";
  p.delete("hash");
  const check = [...p.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = await hmac(enc.encode("WebAppData"), bot);
  if (!safeEq(hex((await hmac(secret, check)).buffer), hash)) throw new Error("bad_signature");
  checkLoginTime(p.get("auth_date"));
  const u = JSON.parse(p.get("user") || "{}");
  if (!Number.isSafeInteger(u.id) || u.id <= 0) throw new Error("invalid_user");
  return { id: String(u.id), name: [u.first_name, u.last_name].filter(Boolean).join(" "), username: u.username || "" };
}

async function fromWidget(w: Record<string, unknown>, bot: string) {
  const { hash, ...rest } = w;
  const check = Object.keys(rest).filter((k) => rest[k] !== undefined && rest[k] !== null).sort().map((k) => `${k}=${rest[k]}`).join("\n");
  const secret = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(bot)));
  if (!safeEq(hex((await hmac(secret, check)).buffer), String(hash || ""))) throw new Error("bad_signature");
  checkLoginTime(rest.auth_date);
  if (!Number.isSafeInteger(Number(rest.id)) || Number(rest.id) <= 0) throw new Error("invalid_user");
  return { id: String(rest.id), name: [rest.first_name, rest.last_name].filter(Boolean).join(" "), username: String(rest.username || "") };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  try {
    const body = await req.json();
    // Бир марталик созлаш: токен фақат ҳали йўқ бўлса ва у айнан шу ботники бўлса сақланади. Токен ҳеч қачон қайтарилмайди.
    if (body.setupToken) {
      const t = String(body.setupToken).trim();
      if (!/^\d{5,15}:[\w-]{30,60}$/.test(t)) return json({ error: "bad_token" }, 400);
      if ((await getBot(admin))) return json({ error: "already_set" }, 409);
      const me = await fetch(`https://api.telegram.org/bot${t}/getMe`).then((r) => r.json()).catch(() => null);
      if (!me?.ok || String(me.result.username).toLowerCase() !== BOT_USERNAME) return json({ error: "wrong_bot" }, 400);
      const { data: saved, error: se } = await admin.rpc("rp_set_bot_token", { t });
      if (se) throw se;
      if (!saved) return json({ error: "already_set" }, 409);
      cachedBot = t;
      await fetch(`https://api.telegram.org/bot${t}/setChatMenuButton`, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ menu_button: { type: "web_app", text: "Очиш", web_app: { url: APP_URL } } }) }).catch(() => null);
      return json({ ok: true });
    }
    const bot = await getBot(admin);
    if (!bot) return json({ error: "bot_not_configured" }, 500);
    const tgu = body.initData ? await fromInitData(String(body.initData), bot) : body.widget ? await fromWidget(body.widget, bot) : null;
    if (!tgu || !tgu.id || tgu.id === "undefined") return json({ error: "bad_request" }, 400);
    const allowed = (Deno.env.get("RP_ALLOWED_TG_IDS") || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (allowed.length && !allowed.includes(tgu.id)) return json({ error: "not_allowed" }, 403);

    const email = `tg${tgu.id}@users.rentalpro.app`;
    const { error: ce } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { tg_id: tgu.id, name: tgu.name, username: tgu.username, app: "rental-pro" },
    });
    if (ce && !/already|exists|registered/i.test(ce.message)) throw ce;
    const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (error) throw error;
    return json({ token_hash: data.properties.hashed_token });
  } catch (e) {
    const m = String((e as Error)?.message || e);
    const known = ["bad_signature", "expired", "not_allowed"].includes(m);
    if (!known) console.error(e);
    return json({ error: known ? m : "server_error" }, known ? 401 : 500);
  }
});

