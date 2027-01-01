// 7-босқич (25.12): Rental Pro ёзувларини эганинг Google жадвал(лар)ига юборади. Ҳисобга ҲЕЧ НАРСА ёзмайди, фақат ўқийди.
// Кириш: pg_cron (x-cron-secret), ҳар дақиқада. Ўзгариш бўлмаса ҳеч нарса юборилмайди.
// rp_config "sheet_cfg" = {"uid": "...", "urls": ["https://script.google.com/macros/s/.../exec", ...]} (эганинг ўз Apps Script манзиллари).
// rp_config "sheet_sig" = охирги юборилган ҳолат; "sheet_log" = охирги натижа (манзилсиз).
import "../_shared/safe.ts";
import { targetKey } from "../_shared/sheet-target.js";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const COLLS = ["ops", "payouts", "vehicles", "properties", "contracts", "investors", "rentals"];
async function cfg(key: string): Promise<string> {
  const { data, error } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  if (error) throw new Error("sheet config read failed");
  return data?.value || "";
}
async function put(key: string, value: string) {
  const { error } = await admin.from("rp_config").upsert({ key, value });
  if (error) throw new Error("sheet config write failed");
}
const okUrl = (u: unknown) => typeof u === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(u);

export async function signature(uid: string): Promise<string> {
  const { data, error } = await admin.from("rp_docs").select("updated_at").eq("user_id", uid).in("coll", COLLS).order("updated_at", { ascending: false }).limit(1);
  if (error) throw error;
  const { count, error: e2 } = await admin.from("rp_docs").select("id", { count: "exact", head: true }).eq("user_id", uid).in("coll", COLLS);
  if (e2) throw e2;
  if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0) throw new Error("sheet count unavailable");
  return `${count}|${data?.[0]?.updated_at || ""}`;
}
export async function load(uid: string) {
  const all: { coll: string; id: string; data: Doc }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).in("coll", COLLS).order("coll").order("id").range(from, from + 999);
    if (error) throw error;
    all.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return all;
}
// Фақат жадвалга керакли майдонлар. Паспорт, телефон, ҳужжат ва созламалар юборилмайди.
export function payload(all: { coll: string; id: string; data: Doc }[], at: string) {
  const of = (c: string) => all.filter((r) => r.coll === c);
  const num = (x: unknown) => (typeof x === "number" && isFinite(x) ? x : +String(x ?? "").replace(/\s/g, "") || 0);
  const payoutNote = (d: Doc) => {
    const note = String(d.note || "").slice(0, 300), to = String(d.to || "").trim().slice(0, 200), why = String(d.reason || "").trim().slice(0, 300);
    // The existing Apps Script displays note in Comments and resolves investor by ID separately.
    // Do not infer a person, purpose or amount from this text; all come from the confirmed ledger.
    const instruction=String(d.instruction||"").slice(0,300);
    const auditNote=instruction?["Асл изоҳ: "+instruction,d.txn?"Операция: "+String(d.txn).slice(0,100):""].filter(Boolean).join(" · "):note;
    return [to ? "Кимга: " + to : "", why ? "Сабаб: " + why : "", auditNote].filter(Boolean).join(" · ");
  };
  return {
    app: "rental-pro", v: 1, at,
    vehicles: of("vehicles").map(({ id, data: d }) => ({ id, name: String(d.name || ""), plate: String(d.plate || ""), void: !!d.void })),
    properties: of("properties").map(({ id, data: d }) => ({ id, name: String(d.name || d.address || "") })),
    contracts: of("contracts").map(({ id, data: d }) => ({ id, property: d.property || "", tenant: String(d.tenant || "") })),
    rentals: of("rentals").map(({ id, data: d }) => ({ id, vehicle: d.vehicle || "", tenant: String(d.tenant || d.driverName || "") })),
    investors: of("investors").map(({ id, data: d }) => ({ id, name: String(d.name || "") })),
    ops: of("ops").map(({ id, data: d }) => ({ id, date: String(d.date || ""), kind: d.kind === "out" ? "out" : "in", amount: num(d.amount), method: String(d.method || ""), vehicle: d.vehicle || "", rental: d.rental || "", contract: d.contract || "", type: String(d.type || ""), note: String(d.note || "").slice(0, 300), payer: String(d.payer || ""), void: !!d.void })),
    payouts: of("payouts").map(({ id, data: d }) => ({ id, date: String(d.date || ""), amount: num(d.amount), method: String(d.method || ""), investor: d.investor || "", note: payoutNote(d), void: !!d.void })),
  };
}
async function send(url: string, body: string): Promise<boolean> {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 50000);
  try {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body, redirect: "follow", signal: ctl.signal });
    const t = await r.text();
    if (!r.ok) return false;
    const a = JSON.parse(t);
    return !!a && typeof a === "object" && !Array.isArray(a) && a.ok === true && !Object.hasOwn(a, "error");
  } catch { return false; } finally { clearTimeout(to); }
}
// A success is bound to the exact configured owner and target set, not just data.
function decodeLog(raw: string): Doc {
  try { const x = JSON.parse(raw || "{}"); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch { return {}; }
}
export async function run(force = false) {
  const raw = await cfg("sheet_cfg"), c = decodeLog(raw), urls = c.urls;
  if (!raw || !c.uid || !Array.isArray(urls) || !urls.length) return { skipped: "no sheet" };
  // Keep legacy single-target configuration valid; never silently drop or double count a configured target.
  if (typeof c.uid !== "string" || urls.some((u: unknown) => !okUrl(u)) || new Set(urls).size !== urls.length) return { skipped: "invalid sheet config" };
  const key = await targetKey(c.uid, urls);
  const sig = await signature(c.uid), was = await cfg("sheet_sig"), prev = decodeLog(await cfg("sheet_log"));
  if (!force && sig === was && prev.targetKey === key && prev.sig === sig && prev.sent === urls.length && prev.of === urls.length) return { same: true };
  const rows = await load(c.uid);
  // Reject a moving or incomplete paginated snapshot instead of labeling it current.
  if (rows.length !== Number(sig.split("|")[0]) || await signature(c.uid) !== sig || await cfg("sheet_cfg") !== raw) return { skipped: "snapshot changed" };
  const body = JSON.stringify(payload(rows, new Date().toISOString()));
  const res = await Promise.all(urls.map((u: string) => send(u, body)));
  const sent = res.filter(Boolean).length;
  if (await cfg("sheet_cfg") !== raw) return { sent, of: urls.length, stale: true };
  const stable = await signature(c.uid) === sig;
  await put("sheet_log", JSON.stringify({ at: new Date().toISOString(), sent, of: urls.length, bytes: new TextEncoder().encode(body).length, targetKey: key, sig }));
  if (stable && sent === urls.length) await put("sheet_sig", sig);
  return { sent, of: urls.length, ...(stable ? {} : { stale: true }) };
}
Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rp-sheet");
  const cron = req.headers.get("x-cron-secret");
  if (!cron || cron !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  const { force } = await req.json().catch(() => ({ force: false }));
  return Response.json(await run(!!force));
});
