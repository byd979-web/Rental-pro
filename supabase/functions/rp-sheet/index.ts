// 7-босқич (25.12): Rental Pro ёзувларини эганинг Google жадвал(лар)ига юборади. Ҳисобга ҲЕЧ НАРСА ёзмайди, фақат ўқийди.
// Кириш: pg_cron (x-cron-secret), ҳар дақиқада. Ўзгариш бўлмаса ҳеч нарса юборилмайди.
// rp_config "sheet_cfg" = {"uid": "...", "urls": ["https://script.google.com/macros/s/.../exec", ...]} (эганинг ўз Apps Script манзиллари).
// rp_config "sheet_sig" = охирги юборилган ҳолат; "sheet_log" = охирги натижа (манзилсиз).
import "../_shared/safe.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const COLLS = ["ops", "payouts", "vehicles", "properties", "contracts", "investors", "rentals"];
async function cfg(key: string): Promise<string> {
  const { data } = await admin.from("rp_config").select("value").eq("key", key).maybeSingle();
  return data?.value || "";
}
const put = (key: string, value: string) => admin.from("rp_config").upsert({ key, value });
const okUrl = (u: unknown) => typeof u === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(u);

export async function signature(uid: string): Promise<string> {
  const { data, error } = await admin.from("rp_docs").select("updated_at").eq("user_id", uid).in("coll", COLLS).order("updated_at", { ascending: false }).limit(1);
  if (error) throw error;
  const { count, error: e2 } = await admin.from("rp_docs").select("id", { count: "exact", head: true }).eq("user_id", uid).in("coll", COLLS);
  if (e2) throw e2;
  return `${count || 0}|${data?.[0]?.updated_at || ""}`;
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
  return {
    app: "rental-pro", v: 1, at,
    vehicles: of("vehicles").map(({ id, data: d }) => ({ id, name: String(d.name || ""), plate: String(d.plate || ""), void: !!d.void })),
    properties: of("properties").map(({ id, data: d }) => ({ id, name: String(d.name || d.address || "") })),
    contracts: of("contracts").map(({ id, data: d }) => ({ id, property: d.property || "", tenant: String(d.tenant || "") })),
    rentals: of("rentals").map(({ id, data: d }) => ({ id, vehicle: d.vehicle || "", tenant: String(d.tenant || d.driverName || "") })),
    investors: of("investors").map(({ id, data: d }) => ({ id, name: String(d.name || "") })),
    ops: of("ops").map(({ id, data: d }) => ({ id, date: String(d.date || ""), kind: d.kind === "out" ? "out" : "in", amount: num(d.amount), method: String(d.method || ""), vehicle: d.vehicle || "", rental: d.rental || "", contract: d.contract || "", type: String(d.type || ""), note: String(d.note || "").slice(0, 300), payer: String(d.payer || ""), void: !!d.void })),
    payouts: of("payouts").map(({ id, data: d }) => ({ id, date: String(d.date || ""), amount: num(d.amount), method: String(d.method || ""), investor: d.investor || "", note: String(d.note || "").slice(0, 300), void: !!d.void })),
  };
}
async function send(url: string, body: string): Promise<boolean> {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 50000);
  try {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body, redirect: "follow", signal: ctl.signal });
    const t = await r.text();
    return r.ok && /"ok"\s*:\s*true/.test(t);
  } catch { return false; } finally { clearTimeout(to); }
}
export async function run(force = false) {
  const c = JSON.parse((await cfg("sheet_cfg")) || "{}"), urls = (Array.isArray(c.urls) ? c.urls : []).filter(okUrl);
  if (!c.uid || !urls.length) return { skipped: "no sheet" };
  const sig = await signature(c.uid), was = await cfg("sheet_sig");
  if (!force && sig === was) return { same: true };
  const body = JSON.stringify(payload(await load(c.uid), new Date().toISOString()));
  const res = await Promise.all(urls.map((u: string) => send(u, body)));
  const all = res.every(Boolean);
  await put("sheet_log", JSON.stringify({ at: new Date().toISOString(), sent: res.filter(Boolean).length, of: urls.length, bytes: body.length }));
  if (all) await put("sheet_sig", sig);
  return { sent: res.filter(Boolean).length, of: urls.length };
}
Deno.serve(async (req) => {
  if (req.method === "GET") return new Response("rp-sheet");
  const cron = req.headers.get("x-cron-secret");
  if (!cron || cron !== (await cfg("cron_secret"))) return new Response("forbidden", { status: 403 });
  const { force } = await req.json().catch(() => ({ force: false }));
  return Response.json(await run(!!force));
});
