// GPS кузатувчи (B йўли). Ўзбекистондаги доим ёниқ телефон GoGPS'ни ҳар дақиқада текширади ва шу функцияга ёзади.
// {beat:1}            — кузатувчи тирик (бош админ JWT)
// {stop:1}            — кузатувчи тўхтатилди (бош админ JWT)
// {linked:1}          — ботга уланган телефонлар рўйхати (бош админ JWT)
// {speed:{...},dry?}  — тезлик ошди: ҳайдовчига ва эгасига хабар (бош админ JWT). dry=1 — ҳеч нарса юбормайди, матнни қайтаради
// {job:"check"}       — cron (x-cron-secret): кузатувчи 10 дақиқа жим бўлса эгасига бир марта ёзади
// Созламалар rp_config'да: gps_speed_limit (100), gps_alert_gap_min (15), gps_alert_to (эски рўйхат ваколат бермайди)
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
async function cfg(key: string) { const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle(); return data?.value ?? ""; }
async function setCfg(key: string, value: string) { await admin.from("rp_config").upsert({ key, value }); }
async function owner(req: Request): Promise<{ tg: string; uid: string } | null> {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await admin.auth.getUser(jwt);
  const m = (u?.user?.email || "").match(/^tg(\d+)@users\.rentalpro\.app$/);
  if (!m || !u?.user) return null;
  const { data: al } = await admin.from("rp_allowed").select("role").eq("tg_id", m[1]).maybeSingle();
  return al?.role === "owner" ? { tg: m[1], uid: u.user.id } : null;
}
async function token() { return Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || ""; }
async function tg(chat: string | number, text: string) {
  try { const r = await fetch(`https://api.telegram.org/bot${await token()}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: chat, text }) }); return r.ok; } catch { return false; }
}
async function ownerChats(): Promise<string[]> {
  // gps_alert_to is not proof of staff membership. Use current shared workspace members only.
  const { data, error } = await admin.from("rp_allowed").select("tg_id,role,shared");
  if (error || !data) throw new Error("staff unavailable");
  const staff = new Set<string>();
  for (const r of data) {
    if (r.role !== "owner" && !(r.role === "user" && r.shared === true)) continue;
    const id = String(r.tg_id);
    if (/^[1-9]\d{0,14}$/.test(id)) staff.add(id);
  }
  return [...staff];
}
const tkNow = () => new Date(Date.now() + 5 * 3600e3);
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const hm = (iso: string) => { const d = new Date(new Date(iso).getTime() + 5 * 3600e3); return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };
const clean = (s: unknown, n = 80) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return J({ error: "method" }, 405);
  const b = await req.json().catch(() => ({}));
  try {
    // cron: кузатувчи жим қолдими?
    if (b?.job === "check") {
      const sec = await cfg("cron_secret");
      if (!sec || req.headers.get("x-cron-secret") !== sec) return J({ error: "forbidden" }, 403);
      if ((await cfg("gps_watch_on")) !== "1") return J({ skip: "off" });
      const beat = Date.parse(await cfg("gps_watch_beat") || "") || 0;
      if (Date.now() - beat < 10 * 60e3) return J({ ok: "alive" });
      if ((await cfg("gps_watch_warned")) === "1") return J({ skip: "warned" });
      let sent = 0;
      for (const c of await ownerChats()) if (await tg(c, `📡 GPS кузатувчи телефон ${beat ? hm(new Date(beat).toISOString()) + " дан бери" : ""} жим турибди.\nТезлик огоҳлантиришлари келмайди. Телефон ёниқ, зарядда ва интернетда эканини, Rental Pro очиқ турганини текширинг.`)) sent++;
      if (sent > 0) await setCfg("gps_watch_warned", "1");
      return J({ warned: sent });
    }
    let me = await owner(req);
    // синов: cron калити билан фақат dry (ҳеч нарса юборилмайди) — эга номидан хабар матнини кўриш учун
    if (!me && b?.dry && b?.speed) {
      const sec = await cfg("cron_secret");
      if (sec && req.headers.get("x-cron-secret") === sec) {
        const { data: o } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
        const { data: us } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
        const u = (us?.users || []).find((x) => x.email === `tg${o?.tg_id}@users.rentalpro.app`);
        if (o && u) me = { tg: String(o.tg_id), uid: u.id };
      }
    }
    if (!me) return J({ error: "owner_only" }, 403);
    if (b?.beat) {
      const was = (await cfg("gps_watch_warned")) === "1" && (await cfg("gps_watch_on")) === "1";
      await setCfg("gps_watch_beat", new Date().toISOString()); await setCfg("gps_watch_on", "1"); await setCfg("gps_watch_warned", "0");
      if (was) for (const c of await ownerChats()) await tg(c, "📡 GPS кузатувчи яна ишлаяпти ✅");
      return J({ ok: true, limit: +(await cfg("gps_speed_limit")) || 100, gap: +(await cfg("gps_alert_gap_min")) || 15 });
    }
    if (b?.stop) { await setCfg("gps_watch_on", "0"); return J({ ok: true }); }
    if (b?.linked) { // ботга уланган ҳайдовчилар телефонлари (охирги 9 рақам), «Тўлдирилмаган» рўйхати учун
      const { data } = await admin.from("rp_tenant_chats").select("phone9").eq("user_id", me.uid);
      return J({ phones: [...new Set((data || []).map((x) => String(x.phone9 || "")).filter(Boolean))] });
    }
    if (b?.speed) {
      const s = b.speed, dry = !!b.dry;
      const vid = clean(s.vehicle, 60), kmh = Math.round(+s.kmh || 0), at = String(s.time || new Date().toISOString());
      const limit = +(await cfg("gps_speed_limit")) || 100, gap = +(await cfg("gps_alert_gap_min")) || 15;
      if (!vid || !(kmh > limit) || isNaN(Date.parse(at))) return J({ skip: "args" });
      if (!dry) {
        const { data: last } = await admin.from("rp_gps_alerts").select("at").eq("vehicle", vid).order("at", { ascending: false }).limit(1).maybeSingle();
        if (last && Date.now() - Date.parse(last.at) < gap * 60e3) return J({ skip: "gap" });
      }
      const uid = me.uid;
      const { data: docs } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["vehicles", "rentals", "drivers"]);
      const all = (docs || []) as { coll: string; id: string; data: Doc }[];
      const v = all.find((r) => r.coll === "vehicles" && r.id === vid);
      if (!v) return J({ skip: "no_vehicle" });
      const day = ymd(new Date(Date.parse(at) + 5 * 3600e3));
      const active = all.filter((r) => r.coll === "rentals" && !r.data.void && !r.data.closed && r.data.vehicle === vid && String(r.data.from || "") <= day && (r.data.daily ? (!r.data.end || r.data.end > day) : String(r.data.to || "9") >= day));
      const rn = active.length === 1 ? active[0] : undefined;
      const drv = rn?.data?.driver ? all.find((r) => r.coll === "drivers" && r.id === rn.data.driver) : undefined;
      const who = clean(drv?.data?.name || rn?.data?.tenant || rn?.data?.name || "", 60);
      const car = clean(`${v.data.name || ""} ${v.data.plate || ""}`, 60);
      const street = clean(s.street, 90);
      const lat = +s.lat, lon = +s.lon;
      const map = isFinite(lat) && isFinite(lon) && lat && lon ? `https://maps.google.com/?q=${lat.toFixed(5)},${lon.toFixed(5)}` : "";
      const body = `${who ? who + ", " : ""}${car}\n🕒 ${hm(at)}${street ? "\n📍 " + street : ""}\n🚀 Тезлик: ${kmh} км/с (чегара ${limit} км/с)`;
      const drvText = `⚠️ Тезлик оширилди\n${body}\n\nИлтимос, секинроқ юринг. Хавфсизлигингиз биз учун муҳим.`;
      const ph = [rn?.data?.phone, drv?.data?.phone, drv?.data?.phone2, drv?.data?.phone3].filter(Boolean).map((x) => String(x).replace(/\D/g, "").slice(-9)).filter((x) => x.length === 9);
      const { data: tc } = ph.length ? await admin.from("rp_tenant_chats").select("chat_id").eq("user_id", uid).in("phone9", ph) : { data: [] as { chat_id: number }[] };
      const chats = [...new Set((tc || []).map((c) => String(c.chat_id)))];
      let dsent = 0;
      if (!dry) for (const c of chats) if (await tg(c, drvText)) dsent++;
      const note = active.length > 1 ? "⚠️ Бир нечта ижара бор. Ҳайдовчига юборилмади." : !rn ? "ℹ️ Бу пайтда машина ижарада эмас." : !who ? "ℹ️ Ҳайдовчи номи топилмади." : !ph.length ? "📵 Ҳайдовчига юборилмади: телефон рақами ёзилмаган." : !chats.length ? "🤖 Ҳайдовчига юборилмади: ботга уланмаган." : dsent || dry ? "✅ Ҳайдовчига юборилди." : "❌ Ҳайдовчига юборилмади: Telegram хатоси.";
      const ownText = `🛰 GPS: тезлик ${limit} дан ошди\n${body}${map ? "\n🗺 " + map : ""}\n\n${note}${chats.length ? "\n\nҲайдовчига кетган хабар:\n«" + drvText + "»" : ""}`;
      if (dry) return J({ dry: true, driver_text: chats.length ? drvText : null, owner_text: ownText, note });
      let osent = 0;
      for (const c of await ownerChats()) if (await tg(c, ownText)) osent++;
      await admin.from("rp_gps_alerts").insert({ vehicle: vid, kmh, at: new Date().toISOString(), point_at: at, driver_sent: dsent > 0, owner_sent: osent > 0 });
      return J({ ok: true, driver_sent: dsent, owner_sent: osent });
    }
    return J({ error: "bad_request" }, 400);
  } catch (e) { return J({ error: "exception", note: String(e).slice(0, 120) }); }
});
