// 2-босқич (25.12): файл ва чекларнинг АСЛ нусхасини эганинг ёпиқ архив каналига ташлайди. Ҳеч нарсани ЎЧИРМАЙДИ.
// Кириш: pg_cron (x-cron-secret). Ҳар чақирувда кўпи билан N та файл. Юборилгани rp_config "arc:<файл>" да ёзилади.
// Текширув: Telegram қайтарган ҳужжат ҳажми файл ҳажми билан бир хил бўлсагина «ok». Бир хил бўлмаса, қайта уринилади.
import { errText } from "../_shared/safe.ts";
import { docCap, docName, extOf, fineOf, placeOf } from "../_shared/docname.js";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const PER_RUN = 8;
async function cfg(key: string): Promise<string> {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}
// 30.12: «юборилди» белгиси ёзилмаса, шу файл ҳар 5 дақиқада қайта тушарди. Ёзиш 3 марта уринилади, бўлмаса айланиш тўхтайди.
async function mark(key: string, value: string) {
  for (let i = 0; ; i++) {
    const { error } = await admin.from("rp_config").upsert({ key, value });
    if (!error) return;
    if (i >= 2) throw Error("archive marker write");
    await new Promise((res) => setTimeout(res, 200 * 2 ** i));
  }
}
export type Item = { key: string; path: string; caption: string; size: number; name?: string };
// Файл номи ва изоҳи: тури, машина ёки одам, сана. Паспорт ва бошқа рақамлар ёзилмайди.
export function caption(kind: string, place: string, date: string, note: string) {
  return ["🗂 " + (kind || "Файл"), place, date, note].filter(Boolean).join(" · ").slice(0, 900);
}
// 29.12 (эга): «PDF'ни очмай туриб, қанақа ҳужжатлиги билиниши керак» — файл номи ва изоҳнинг биринчи қатори турини айтади
export function docCaption(d: Doc, place: string) {
  return [docCap({ kind: d.kind, place, date: d.date, until: d.until, on: d.on, vt: d.vt, who: d.who, ext: extOf(d.name) }), String(d.note || "").slice(0, 200)].filter(Boolean).join("\n").slice(0, 900);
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
    const { data, error } = await admin.from("rp_config").select("key").in("key", keys.slice(i, i + 200));
    if (error || !data) throw error || Error("archive marker read");
    for (const r of data || []) done.add(r.key);
  }
  const docs: Record<string, Doc> = {};
  for (let off = 0; ; off += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["documents", "vehicles", "drivers", "properties", "fines"]).order("coll").order("id").range(off, off + 999);
    if (error || !data) throw error || Error("archive documents read");
    for (const r of data || []) docs[r.coll + ":" + r.id] = r.data;
    if (!data || data.length < 1000) break;
  }
  const M: Doc = { vehicles: {}, drivers: {}, properties: {}, fines: {} };
  for (const [k, v] of Object.entries(docs)) { const [c, id] = k.split(":"); if (M[c]) M[c][id] = v; }
  const place = (link: string) => placeOf(M, link);
  const out: Item[] = [];
  for (const o of objs) {
    const rel = String(o.name).slice(uid.length + 1), key = "arc:" + rel, size = Number(o.metadata?.size || 0);
    if (done.has(key) || !size || size > 45e6 || rel.startsWith("exports/")) continue; // эски ҳисобот файллари архивланмайди
    const d0 = docs["documents:" + rel], d = d0 ? { ...d0, ...fineOf(d0, M.fines, M.drivers) } : d0;
    const cap = rel.startsWith("receipts/") ? caption("Чек", "", "", rel.slice(9)) : d ? docCaption(d, place(d.link)) : caption("Файл", "", "", rel);
    const name = d ? docName({ kind: d.kind, place: place(d.link), date: d.date, until: d.until, on: d.on, vt: d.vt, who: d.who, ext: extOf(d.name, String(o.metadata?.mimetype || "")) }) : "";
    out.push({ key, path: String(o.name), caption: cap, size, ...(name ? { name } : {}) });
  }
  return out;
}
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (b: Blob) => hex(await crypto.subtle.digest("SHA-256", await b.arrayBuffer()));
// 29.12 (эга): «Yo'q narsani faqat qo'shsin» — худди шу файл (ичи бир хил) каналда бўлса, қайта юборилмайди.
// Ҳажми бир хил эски нусхаларнинг ичи солиштирилади; уларнинг ҳам «sha» си ёзиб қўйилади (кейинги сафар қайта юкланмасин).
async function twin(uid: string, it: Item, h: string): Promise<Doc | null> {
  const { data, error } = await admin.from("rp_config").select("key,value").like("key", "arc:%").like("value", `%"size":${it.size},%`);
  if (error) throw error; // солиштириб бўлмаса юборилмайди, кейинги айланишда қайта уринилади
  for (const r of data || []) {
    if (r.key === it.key) continue;
    const v = JSON.parse(r.value || "{}");
    if (!v.sha && !v.same) {
      const { data: b } = await admin.storage.from("rp-files").download(`${uid}/${String(r.key).slice(4)}`);
      if (!b || b.size !== it.size) continue;
      v.sha = await sha(b); await admin.from("rp_config").upsert({ key: r.key, value: JSON.stringify(v) });
    }
    if (v.sha === h && v.mid) return { mid: v.mid, fid: v.fid, uq: v.uq || "", size: it.size, at: new Date().toISOString(), ok: true, sha: h, same: String(r.key).slice(4) };
  }
  return null;
}
async function sendOne(token: string, chat: number, it: Item, uid = ""): Promise<Doc | null> {
  const { data: blob, error } = await admin.storage.from("rp-files").download(it.path);
  if (error || !blob || blob.size !== it.size) return null;
  const h = await sha(blob), dup = uid ? await twin(uid, it, h) : null;
  if (dup) return dup; // каналга қайта ташланмайди
  const base = it.path.split("/").pop() || "", name = it.name || (/\.\w{2,4}$/.test(base) ? base : base + (/pdf/.test(blob.type) ? ".pdf" : /png/.test(blob.type) ? ".png" : /jpe?g/.test(blob.type) ? ".jpg" : /ogg/.test(blob.type) ? ".ogg" : /mp4/.test(blob.type) ? ".mp4" : ""));
  const fd = new FormData();
  fd.append("chat_id", String(chat)); fd.append("caption", it.caption); fd.append("disable_notification", "true");
  fd.append("document", blob, name);
  const r = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  const doc = j?.result?.document || j?.result?.video || j?.result?.audio || j?.result?.voice;
  if (!j.ok || !doc?.file_id) return null;
  if (doc.file_size && doc.file_size !== it.size) return null; // ҳажми бошқа: «текширилди» деб ёзилмайди
  return { mid: j.result.message_id, fid: doc.file_id, uq: doc.file_unique_id || "", size: it.size, at: new Date().toISOString(), ok: !!doc.file_size, sha: h };
}
// 29.12 (эга): «botga yozilganlari ... kanalga ham», «o'chib ketish kerak emas». Ботга матн билан ёзилган харажат ва гуруҳ мавзусига
// ёзилган матн («💬 Изоҳлар») ҳам каналга бир марта матн бўлиб тушади: «arc:t:<бўлим>:<id>». Овозли хабарнинг файли юқоридаги йўлда кетади.
export async function texts(uid: string): Promise<{ key: string; text: string }[]> {
  const D: Doc = { vehicles: {}, drivers: {}, properties: {} }, X: Doc[] = [];
  for (let off = 0; ; off += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", ["vehicles", "properties", "pending", "gnotes"]).order("coll").order("id").range(off, off + 999);
    if (error || !data) throw error || Error("archive texts read");
    for (const r of data || []) { if (D[r.coll]) D[r.coll][r.id] = r.data; else X.push(r); }
    if (!data || data.length < 1000) break;
  }
  const L: { key: string; ts: number; text: string }[] = [];
  for (const r of X) {
    const x = r.data || {};
    if (x.void) continue;
    if (r.coll === "pending" && x.kind === "expense" && x.src === "text" && +x.amount > 0) L.push({ key: `arc:t:pending:${r.id}`, ts: +x.ts || 0, text: [`🧾 Харажат · ${placeOf(D, "v:" + x.vehicle) || "машина"} · ${dmy(x.date)}`, `${x.type || "Бошқа"}: ${num(x.amount)} сўм`, x.note ? `📝 ${String(x.note).slice(0, 3500)}` : ""].filter(Boolean).join("\n") });
    if (r.coll === "gnotes" && !x.t && String(x.text || "").trim()) L.push({ key: `arc:t:gnotes:${r.id}`, ts: +x.ts || 0, text: [`💬 Изоҳ · ${placeOf(D, x.link) || "мавзу"} · ${dmy(x.date)}${x.by ? " · " + x.by : ""}`, ...(x.re ? [`↩️ ${x.re}`] : []), String(x.text).slice(0, 3500)].join("\n") });
  }
  const done = new Set<string>();
  for (let i = 0; i < L.length; i += 200) { const { data, error } = await admin.from("rp_config").select("key").in("key", L.slice(i, i + 200).map((x) => x.key)); if (error || !data) throw error || Error("archive text marker read"); for (const r of data) done.add(r.key); }
  return L.filter((x) => !done.has(x.key)).sort((a, b) => a.ts - b.ts);
}
const dmy = (d: string) => /^\d{4}-\d\d-\d\d/.test(String(d || "")) ? `${String(d).slice(8, 10)}.${String(d).slice(5, 7)}.${String(d).slice(0, 4)}` : "";
const num = (n: number) => Math.round(+n || 0).toLocaleString("ru-RU").replace(/\s/g, " ");
export async function run() {
  const c = JSON.parse((await cfg("arch_chan")) || "{}"), chat = Number(c.id) || 0;
  const g = JSON.parse((await cfg("grp")) || "{}"), uid = String(g.uid || "");
  if (!chat || !uid) return { skipped: "no channel" };
  const { data: tok } = await admin.rpc("rp_get_bot_token");
  const token = Deno.env.get("RP_BOT_TOKEN") || tok || "";
  const list = await todo(uid);
  const T = await texts(uid);
  // Юборишдан олдин база ёзишни қабул қилишини синаймиз: қабул қилмаса, каналга ҳеч нарса кетмайди
  if (list.length || T.length) await mark("arch_beat", new Date().toISOString());
  let sent = 0, failed = 0, same = 0;
  for (const it of list.slice(0, PER_RUN)) {
    let res: Doc | null = null;
    try { res = await sendOne(token, chat, it, uid); } catch (e) { console.error("arc", errText(e).slice(0, 200)); }
    if (!res) { failed++; continue; }
    await mark(it.key, JSON.stringify(res));
    if (res.same) same++; else sent++;
  }
  // матнлар: файллардан кейин, шу айланишда қолган жойга
  let notes = 0;
  for (const t of T.slice(0, Math.max(0, PER_RUN - sent - same - failed) + 4)) {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: chat, text: t.text, disable_notification: true }) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) { await mark(t.key, JSON.stringify({ mid: j.result.message_id, at: new Date().toISOString(), t: 1 })); notes++; } else { failed++; if (j.error_code === 429) break; }
  }
  return { sent, same, notes, failed, left: Math.max(0, list.length - sent - same), textsLeft: Math.max(0, T.length - notes) };
}
Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rp-archive");
  if (req.headers.get("x-cron-secret") !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  return Response.json(await run());
});
