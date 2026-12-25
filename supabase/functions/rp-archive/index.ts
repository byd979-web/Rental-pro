// 2-босқич (25.12): файл ва чекларнинг АСЛ нусхасини эганинг ёпиқ архив каналига ташлайди. Ҳеч нарсани ЎЧИРМАЙДИ.
// Кириш: pg_cron (x-cron-secret). Ҳар чақирувда кўпи билан N та файл. Юборилгани rp_config "arc:<файл>" да ёзилади.
// Текширув: Telegram қайтарган ҳужжат ҳажми файл ҳажми билан бир хил бўлсагина «ok». Бир хил бўлмаса, қайта уринилади.
import { errText } from "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const PER_RUN = 8;
async function cfg(key: string): Promise<string> {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}
export type Item = { key: string; path: string; caption: string; size: number };
// Файл номи ва изоҳи: тури, машина ёки одам, сана. Паспорт ва бошқа рақамлар ёзилмайди.
export function caption(kind: string, place: string, date: string, note: string) {
  return ["🗂 " + (kind || "Файл"), place, date, note].filter(Boolean).join(" · ").slice(0, 900);
}
// rp-bot даги storageFiles каби: папкаларни ичма-ич ўқийди
async function files(prefix: string, depth = 0): Promise<{ name: string; metadata: Doc }[]> {
  if (depth > 6) return [];
  const out: { name: string; metadata: Doc }[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await admin.storage.from("rp-files").list(prefix, { limit: 500, offset, sortBy: { column: "name", order: "asc" } });
    if (error || !data) throw error || Error("list");
    for (const f of data) {
      const path = prefix + "/" + f.name;
      if (f.id) out.push({ name: path, metadata: f.metadata || {} });
      else out.push(...await files(path, depth + 1));
    }
    if (data.length < 500) return out;
  }
}
async function todo(uid: string): Promise<Item[]> {
  const objs = await files(uid);
  const keys = objs.map((o) => "arc:" + String(o.name).slice(uid.length + 1));
  const done = new Set<string>();
  for (let i = 0; i < keys.length; i += 200) {
    const { data } = await admin.from("rp_config").select("key").in("key", keys.slice(i, i + 200));
    for (const r of data || []) done.add(r.key);
  }
  const docs: Record<string, Doc> = {};
  for (let off = 0; ; off += 1000) {
    const { data } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["documents", "vehicles", "drivers"]).range(off, off + 999);
    for (const r of data || []) docs[r.coll + ":" + r.id] = r.data;
    if (!data || data.length < 1000) break;
  }
  const place = (link: string) => {
    const [t, id] = String(link || "").split(":");
    if (t === "v") { const v = docs["vehicles:" + id]; return v ? `${v.name || ""} ${v.plate || ""}`.trim() : ""; }
    if (t === "d") { const d = docs["drivers:" + id]; return d ? String(d.name || "") : ""; }
    return "";
  };
  const out: Item[] = [];
  for (const o of objs) {
    const rel = String(o.name).slice(uid.length + 1), key = "arc:" + rel, size = Number(o.metadata?.size || 0);
    if (done.has(key) || !size || size > 45e6 || rel.startsWith("exports/")) continue; // эски ҳисобот файллари архивланмайди
    const d = docs["documents:" + rel];
    const cap = rel.startsWith("receipts/") ? caption("Чек", "", "", rel.slice(9)) : d ? caption(String(d.kind || ""), place(d.link), String(d.date || ""), String(d.note || "").slice(0, 200)) : caption("Файл", "", "", rel);
    out.push({ key, path: String(o.name), caption: cap, size });
  }
  return out;
}
async function sendOne(token: string, chat: number, it: Item): Promise<Doc | null> {
  const { data: blob, error } = await admin.storage.from("rp-files").download(it.path);
  if (error || !blob || blob.size !== it.size) return null;
  const name = it.path.split("/").pop() + (/pdf/.test(blob.type) ? ".pdf" : /png/.test(blob.type) ? ".png" : /jpe?g/.test(blob.type) ? ".jpg" : /ogg/.test(blob.type) ? ".ogg" : /mp4/.test(blob.type) ? ".mp4" : "");
  const fd = new FormData();
  fd.append("chat_id", String(chat)); fd.append("caption", it.caption); fd.append("disable_notification", "true");
  fd.append("document", blob, name);
  const r = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  const doc = j?.result?.document || j?.result?.video || j?.result?.audio || j?.result?.voice;
  if (!j.ok || !doc?.file_id) return null;
  if (doc.file_size && doc.file_size !== it.size) return null; // ҳажми бошқа: «текширилди» деб ёзилмайди
  return { mid: j.result.message_id, fid: doc.file_id, uq: doc.file_unique_id || "", size: it.size, at: new Date().toISOString(), ok: !!doc.file_size };
}
export async function run() {
  const c = JSON.parse((await cfg("arch_chan")) || "{}"), chat = Number(c.id) || 0;
  const g = JSON.parse((await cfg("grp")) || "{}"), uid = String(g.uid || "");
  if (!chat || !uid) return { skipped: "no channel" };
  const { data: tok } = await admin.rpc("rp_get_bot_token");
  const token = Deno.env.get("RP_BOT_TOKEN") || tok || "";
  const list = await todo(uid);
  let sent = 0, failed = 0;
  for (const it of list.slice(0, PER_RUN)) {
    try {
      const res = await sendOne(token, chat, it);
      if (res) { await admin.from("rp_config").upsert({ key: it.key, value: JSON.stringify(res) }); sent++; } else failed++;
    } catch (e) { failed++; console.error("arc", errText(e).slice(0, 200)); }
  }
  return { sent, failed, left: Math.max(0, list.length - sent) };
}
Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rp-archive");
  if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  return Response.json(await run());
});
