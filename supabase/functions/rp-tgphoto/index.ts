// Rental Pro (15.12): профиль расмини Telegram'даги расмдан олиш.
// Иловадан чақирилади (кирган одамнинг сессияси билан). Эга ҳамма ходимникини, ходим фақат ўзиникини янгилайди.
// Расм rp-files/<эга uid>/tgp-<tg_id>-<file_unique_id> га сақланади ва rp_profiles.photo га ёзилади.
// Қўлда қўйилган расм (tgp- билан бошланмайдиган) refresh=true бўлмаса ўзгармайди. Токен ҳеч қаерга чиқмайди.
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "content-type": "application/json" } });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let tok = "";
async function bot(): Promise<string> {
  if (tok) return tok;
  tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || "";
  return tok;
}
// deno-lint-ignore no-explicit-any
async function tg(method: string, body: Record<string, any>): Promise<any> {
  const r = await fetch(`https://api.telegram.org/bot${await bot()}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  return j && j.ok ? j.result : null;
}

// Битта одамнинг Telegram расми: {id, bytes} ёки null (расм йўқ ёки яширилган).
async function tgPhoto(tgId: string) {
  const ph = await tg("getUserProfilePhotos", { user_id: Number(tgId), limit: 1 });
  const sizes = ph && Array.isArray(ph.photos) && ph.photos[0];
  if (!sizes || !sizes.length) return null;
  // deno-lint-ignore no-explicit-any
  const s = sizes.filter((x: any) => Math.max(x.width || 0, x.height || 0) <= 640).pop() || sizes[0];
  const id = ("tgp-" + tgId + "-" + String(s.file_unique_id || "")).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  return { id, fileId: String(s.file_id) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: ud } = await admin.auth.getUser(jwt);
    const m = String(ud?.user?.email || "").match(/^tg(\d{3,15})@users\.rentalpro\.app$/);
    if (!m) return json({ error: "not_allowed" }, 401);
    const me = m[1];
    const { data: allowed } = await admin.from("rp_allowed").select("tg_id,role");
    // deno-lint-ignore no-explicit-any
    const meRow = (allowed || []).find((a: any) => String(a.tg_id) === me);
    if (!meRow) return json({ error: "not_allowed" }, 403);
    const body = await req.json().catch(() => ({}));
    const refresh = !!body.refresh;
    const owner = meRow.role === "owner";
    // deno-lint-ignore no-explicit-any
    let targets: string[] = owner ? (allowed || []).map((a: any) => String(a.tg_id)) : [me];
    if (body.tg_id) {
      const t = String(body.tg_id);
      if (!targets.includes(t)) return json({ error: "owner_only" }, 403);
      targets = [t];
    }
    const { data: ws } = await admin.rpc("rp_owner_uid");
    if (!ws) return json({ error: "no_owner" }, 500);
    if (!(await bot())) return json({ error: "bot_not_configured" }, 500);
    const out = { set: [] as string[], same: [] as string[], none: [] as string[], kept: [] as string[], failed: [] as string[] };
    for (const t of targets) {
      try {
        const { data: cur } = await admin.from("rp_profiles").select("tg_id,photo").eq("tg_id", t).maybeSingle();
        const curPhoto = String(cur?.photo || "");
        if (curPhoto && !curPhoto.startsWith("tgp-") && !refresh) { out.kept.push(t); continue; }
        const p = await tgPhoto(t);
        if (!p) { out.none.push(t); continue; }
        if (p.id === curPhoto) { out.same.push(t); continue; }
        const f = await tg("getFile", { file_id: p.fileId });
        if (!f || !f.file_path) { out.failed.push(t); continue; }
        const r = await fetch(`https://api.telegram.org/file/bot${await bot()}/${f.file_path}`);
        if (!r.ok) { out.failed.push(t); continue; }
        const bytes = new Uint8Array(await r.arrayBuffer());
        if (!bytes.length || bytes.length > 5_000_000) { out.failed.push(t); continue; }
        const { error: ue } = await admin.storage.from("rp-files").upload(ws + "/" + p.id, bytes, { contentType: "image/jpeg", upsert: true });
        if (ue) { out.failed.push(t); continue; }
        const now = new Date().toISOString();
        if (cur) await admin.from("rp_profiles").update({ photo: p.id, updated_at: now, updated_by: me }).eq("tg_id", t);
        else await admin.from("rp_profiles").insert({ tg_id: t, name: "", position: "", phone: "", photo: p.id, buttons: {}, updated_at: now, updated_by: me });
        out.set.push(t);
      } catch (e) {
        console.error("tgphoto", t, String((e as Error)?.message || e).slice(0, 200));
        out.failed.push(t);
      }
    }
    return json({ ok: true, ...out });
  } catch (e) {
    console.error(e);
    return json({ error: "server_error" }, 500);
  }
});
