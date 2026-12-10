// Telegram webhook (1-қатлам): админ ёки ходим юборган ҳайдовчи ҳужжатлари (паспорт / ID карта / ҳайдовчилик гувоҳномасининг олди ва орқаси) расмини таниб, ҳайдовчи карточкасини ўзи яратади ёки тўлдиради.
// Бу ҳужжатлар ҳеч қачон чек/тўлов сифатида ёзилмайди. Ҳужжат ҳайдовчиники бўлмаса — аслидек rp-hook га узатилади. Ҳар қандай хатода ҳам узатилади.
// {job:"setup"} (x-cron-secret) вебхукни шу функцияга қаратади ({target:"hook"} — олдингисига қайтаради).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { parseDriverDoc, CAP_HINT } from "./parse.js";

const BASE = Deno.env.get("SUPABASE_URL")!;
const HOOK_FN = `${BASE}/functions/v1/rp-hook`, SELF_FN = `${BASE}/functions/v1/rp-hook2`;
const admin = createClient(BASE, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const dmy = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
async function cfg(key: string) { const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle(); return data?.value || ""; }
let tok = "";
async function token() { if (tok) return tok; tok = Deno.env.get("RP_BOT_TOKEN") || (await admin.rpc("rp_get_bot_token")).data || ""; return tok; }
async function tg(method: string, body: Doc) {
  const r = await fetch(`https://api.telegram.org/bot${await token()}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({}));
}
const forward = (raw: string, secret: string) => fetch(HOOK_FN, { method: "POST", headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret }, body: raw });

async function ocrText(bytes: Uint8Array, mime: string, engine = "2"): Promise<string> {
  const key = Deno.env.get("OCR_SPACE_KEY") || (await cfg("ocr_key")) || "helloworld";
  const ext = /png/.test(mime) ? "png" : "jpg";
  const fd = new FormData();
  fd.append("apikey", key); fd.append("OCREngine", engine); fd.append("scale", "true"); fd.append("isOverlayRequired", "false"); fd.append("filetype", ext);
  fd.append("file", new Blob([bytes], { type: mime || "image/jpeg" }), `doc.${ext}`);
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 35000);
  try {
    const r = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: fd, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (j.IsErroredOnProcessing || !j.ParsedResults) return "";
    return (j.ParsedResults as { ParsedText: string }[]).map((x) => x.ParsedText).join("\n");
  } catch { return ""; } finally { clearTimeout(to); }
}
async function prepForOcr(bytes: Uint8Array, mime: string): Promise<{ bytes: Uint8Array; mime: string }> {
  if (bytes.length <= 900000) return { bytes, mime };
  try {
    const { Image } = await import("npm:imagescript@1.3.0");
    let img = await Image.decode(bytes);
    for (const w of [1800, 1400, 1100]) {
      if (img.width > w) img = img.resize(w, Image.RESIZE_AUTO);
      const out = await img.encodeJPEG(82);
      if (out.length <= 900000) return { bytes: out, mime: "image/jpeg" };
    }
  } catch (e) { console.error("resize", e); }
  return { bytes, mime };
}

const norm = (s: unknown) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function uidOf(tgId: string): Promise<string | null> {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const x of data?.users || []) if (x.email === `tg${tgId}@users.rentalpro.app`) return x.id;
  return null;
}
const slug = (s: string) => norm(s).toLowerCase().slice(0, 24);
async function attach(uid: string, link: string, kind: string, bytes: Uint8Array, mime: string) {
  try {
    const ext = /png/.test(mime) ? "png" : "jpg", name = `${kind}_${bytes.length}.${ext}`;
    const { data: ex } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "documents");
    if ((ex || []).some((r: Doc) => !r.data?.void && r.data?.link === link && r.data?.name === name)) return true;
    const aid = crypto.randomUUID();
    const up = await admin.storage.from("rp-files").upload(`${uid}/${aid}`, bytes, { contentType: mime || "image/jpeg", upsert: false });
    if (up.error) return false;
    await admin.from("rp_docs").upsert({ user_id: uid, coll: "documents", id: aid, data: { link, kind, name, asset: aid, date: today(), ts: Date.now(), src: "bot" } });
    return true;
  } catch (e) { console.error("att", e); return false; }
}
async function drivers(uid: string) {
  const { data: rows } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", "drivers");
  return ((rows || []) as { id: string; data: Doc }[]).filter((r) => !r.data?.void);
}
async function saveBack(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string) {
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const lim = Date.now() - 3 * 3600e3;
  const d = (await drivers(uid)).filter((r) => +r.data.botTs > lim).sort((a, b) => +b.data.botTs - +a.data.botTs)[0];
  if (!d) { await say("🪪 Бу ҳайдовчилик гувоҳномасининг <b>орқа томони</b>. Чек ёки тўлов эмас, ҳисобга ёзилмади.\nАввал гувоҳноманинг олд томонини (исм ва рақам бор томонини) юборинг, кейин орқасини — шунда ўша ҳайдовчига бириктираман."); return; }
  const data: Doc = { ...d.data, botTs: Date.now() };
  if (p.cat && String(p.cat).length > String(data.cat || "").length) data.cat = p.cat;
  if (p.until && !data.licenseUntil) data.licenseUntil = p.until;
  if (p.serial && !String(data.note || "").includes(p.serial)) data.note = [data.note, `Гувоҳнома картаси серияси ${p.serial}`].filter(Boolean).join(". ");
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id: d.id, data });
  const saved = await attach(uid, "d:" + d.id, "Гувоҳнома (орқа)", bytes, mime);
  await say(`🪪 Ҳайдовчилик гувоҳномасининг <b>орқа томони</b> — <b>${esc(data.name)}</b> карточкасига қўшилди${p.cat ? `\nТоифалар: ${esc(data.cat)}` : ""}${saved ? "\nРасм карточкага сақланди." : ""}\nБу чек ёки тўлов эмас, ҳисобга ёзилмади.\n⚠️ Бошқа ҳайдовчиники бўлса, иловада тўғрилаб қўйинг.`);
}
async function saveDriver(uid: string, chat: number, p: Doc, bytes: Uint8Array, mime: string) {
  const say = (text: string) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
  const list = await drivers(uid);
  const nm = norm(p.name);
  const toks = p.name ? String(p.name).toUpperCase().split(/\s+/).filter((t: string) => t.length >= 3) : [];
  let d = list.find((r) => (p.pinfl && r.data.pinfl === p.pinfl) || (p.passport && norm(r.data.passport) === norm(p.passport)) || (p.license && norm(r.data.license) === norm(p.license)) || (nm && norm(r.data.name) === nm));
  if (!d && toks.length >= 2) d = list.find((r) => { const n2 = String(r.data.name || "").toUpperCase(); return toks.filter((t: string) => n2.includes(t)).length >= 2; });
  if (!d && toks.length === 1) d = list.find((r) => String(r.data.name || "").toUpperCase().startsWith(toks[0]));
  if (!d) {
    const lim = Date.now() - 2 * 3600e3;
    d = list.filter((r) => r.data.src === "bot" && +r.data.botTs > lim && (p.kind === "lic" ? !r.data.license : !r.data.passport)).sort((a, b) => +b.data.botTs - +a.data.botTs)[0];
    if (d && p.name && d.data.name && d.data.name !== "Номи ўқилмади") d = undefined;
  }
  const isNew = !d;
  const id = d ? d.id : "d_" + (slug(p.name || "") || (norm(p.passport || p.license || p.pinfl) || crypto.randomUUID().slice(0, 8)).toLowerCase());
  const data: Doc = d ? { ...d.data } : { name: p.name || "Номи ўқилмади", phone: "", created: today(), src: "bot" };
  data.botTs = Date.now();
  const set = (k: string, v: unknown) => { if (v && !data[k]) data[k] = v; };
  if (p.name && (!data.name || data.name === "Номи ўқилмади" || (String(p.name).length > String(data.name).length && String(p.name).toUpperCase().startsWith(String(data.name).toUpperCase())))) data.name = p.name;
  set("birth", p.birth); set("pinfl", p.pinfl);
  if (p.kind === "lic") { set("license", p.license); if (p.until) data.licenseUntil = p.until; set("cat", p.cat); }
  else { set("passport", p.passport); set("issued", p.issued); if (p.until) data.passportUntil = p.until; }
  await admin.from("rp_docs").upsert({ user_id: uid, coll: "drivers", id, data });
  const saved = await attach(uid, "d:" + id, p.kind === "lic" ? "Гувоҳнома" : "Паспорт", bytes, mime);
  const L = [
    `Ф.И.Ш.: <b>${data.name && data.name !== "Номи ўқилмади" ? esc(data.name) : "⚠️ ўқилмади"}</b>`,
    data.birth ? `Туғилган: ${dmy(data.birth)}` : "",
    data.passport ? `Паспорт/ID: ${esc(data.passport)}${data.passportUntil ? " (" + dmy(data.passportUntil) + " гача)" : ""}` : "",
    data.pinfl ? `ПИНФЛ: <code>${esc(data.pinfl)}</code>` : "",
    data.license ? `Гувоҳнома: ${esc(data.license)}${data.licenseUntil ? " (" + dmy(data.licenseUntil) + " гача)" : ""}${data.cat ? ", тоифа " + esc(data.cat) : ""}` : "",
  ].filter(Boolean).join("\n");
  await say(`👤 <b>Ҳайдовчи ҳужжати ўқилди</b> (${p.kind === "lic" ? "ҳайдовчилик гувоҳномаси" : "паспорт / ID карта"})\n${L}\n\n✅ ${isNew ? "Янги ҳайдовчи қўшилди" : "Ҳайдовчи карточкаси тўлдирилди"} (Ҳайдовчилар)${saved ? ", расм карточкага сақланди" : ""}. Бу чек ёки тўлов эмас, ҳисобга ёзилмади.${data.name === "Номи ўқилмади" || !data.name ? "\n⚠️ Исмни ўқий олмадим, иловада тўғрилаб қўйинг." : ""}${data.phone ? "" : "\nТелефон рақамини иловада киритинг."}`);
}

Deno.serve(async (req) => {
  let raw = "", secret = "";
  try {
    if (req.headers.get("x-cron-secret")) {
      if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
      const b = await req.json().catch(() => ({}));
      if (b.job === "setup") {
        const ws = await cfg("webhook_secret");
        const info = await tg("getWebhookInfo", {});
        const url = b.target === "hook" ? HOOK_FN : SELF_FN;
        const a = await tg("setWebhook", { url, secret_token: ws, allowed_updates: info?.result?.allowed_updates?.length ? info.result.allowed_updates : ["message", "callback_query"] });
        return Response.json({ ok: a.ok, url });
      }
      if (b.job === "parse") return Response.json(parseDriverDoc(String(b.text || ""), !!b.hint));
      return Response.json({ error: "job" }, { status: 400 });
    }
    secret = await cfg("webhook_secret");
    if (req.headers.get("x-telegram-bot-api-secret-token") !== secret) return new Response("forbidden", { status: 403 });
    raw = await req.text();
    let upd: Doc = {};
    try { upd = JSON.parse(raw); } catch { /* */ }
    const m = upd.message;
    const isImg = !!m && (m.photo || (m.document && /^image\//.test(m.document.mime_type || "")));
    if (isImg && m.from?.id) {
      const { data: al } = await admin.from("rp_allowed").select("role,can_approve").eq("tg_id", String(m.from.id)).maybeSingle();
      if (al && (al.role === "owner" || al.can_approve)) {
        const hint = CAP_HINT.test(String(m.caption || ""));
        let fid = "", mime = "image/jpeg";
        if (m.photo) { const ps = [...m.photo].sort((a: Doc, b: Doc) => (a.file_size || 0) - (b.file_size || 0)); fid = ps[ps.length - 1].file_id; }
        else { fid = m.document.file_id; mime = m.document.mime_type || mime; }
        const gf = await tg("getFile", { file_id: fid });
        const path = gf?.result?.file_path as string | undefined;
        if (path) {
          const orig = new Uint8Array(await (await fetch(`https://api.telegram.org/file/bot${await token()}/${path}`)).arrayBuffer());
          const prep = await prepForOcr(orig, mime);
          let t2 = await ocrText(prep.bytes, prep.mime, "2");
          let p = parseDriverDoc(t2, hint);
          if (!p && (hint || !t2.trim())) { const t1 = await ocrText(prep.bytes, prep.mime, "1"); if (t1.trim()) { const p1 = parseDriverDoc(t1, hint); if (p1) { p = p1; t2 = t1; } else if (!t2.trim()) t2 = t1; } }
          if (p || hint) {
            const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
            const uid = await uidOf(String(own?.tg_id || m.from.id));
            if (uid) {
              await admin.from("rp_ocrlog").insert({ tg_id: String(m.from.id), bytes: orig.length, kind: "driverdoc:" + (p ? p.kind : "hint-unread"), t2: t2.slice(0, 4000), t1: "" });
              if (p?.kind === "licback") await saveBack(uid, m.chat.id, p, orig, mime);
              else if (p) await saveDriver(uid, m.chat.id, p, orig, mime);
              else await tg("sendMessage", { chat_id: m.chat.id, text: "🪪 Изоҳга кўра бу шахсий ҳужжат, лекин матнини ўқий олмадим. Чек ёки тўлов сифатида ёзилмади.\nЁруғроқ жойда, ҳужжат бутун кўринадиган қилиб қайта суратга олиб юборинг." });
              return new Response("ok");
            }
          }
        }
      }
    }
  } catch (e) { console.error("hook2", e); }
  try { const r = await forward(raw, secret); return new Response(await r.text(), { status: r.status }); } catch (e) { console.error("fwd", e); return new Response("ok"); }
});
