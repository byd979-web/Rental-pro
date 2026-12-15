// Rental Pro MCP сервери: шахсий калитлар билан (rp_mcp_keys). Калит: Authorization: Bearer <калит> ёки ?key=<калит>
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const OWNER_TG = "41567975";
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type, mcp-session-id, mcp-protocol-version", "access-control-allow-methods": "POST, GET, OPTIONS" };
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const isIn = (o: Doc) => o.kind === "in" && o.type !== "Депозит";
const sum = (a: Doc[]) => a.reduce((s, o) => s + (+o.amount || 0), 0);
const grp = (o: Doc) => (o.vehicle || o.rental ? "авто" : o.property || o.contract ? "уй-жой" : "бошқа");
const rtotal = (r: Doc, t: string) => { if (!r.daily) return +r.total || 0; if (r.from > t) return 0; const n = Math.round((Date.parse(r.end || t) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1); return Math.max(1, n) * r.daily; };
function contractState(c: Doc, paid: number, t: string) {
  // deno-lint-ignore prefer-const
  let [y, m] = String(c.start).split("-").map(Number);
  const due: string[] = []; let next: string | undefined;
  for (let i = 0; i < 600; i++, m++) {
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = new Date(Date.UTC(y, m - 1, Math.min(+c.day || 1, last))).toISOString().slice(0, 10);
    if (d < c.start) continue;
    if (c.end && d > c.end) break;
    if (d < t) due.push(d);
    const covered = paid >= c.rent * (due.length + (d >= t ? 1 : 0));
    if (d >= t) { if (!covered) { next = d; break; } due.push(d); }
  }
  const past = due.filter((d) => d < t);
  const debt = Math.max(0, past.length * c.rent - paid);
  return { debt, next };
}

async function ownerUid(): Promise<string> {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const u = data?.users.find((x) => x.email === `tg${OWNER_TG}@users.rentalpro.app`);
  if (!u) throw new Error("owner not found");
  return u.id;
}
async function load(uid: string) {
  const all: { coll: string; id: string; data: Doc }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from("rp_docs").select("coll,id,data").eq("user_id", uid).range(from, from + 999);
    if (error) throw error;
    all.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  const by = (c: string) => all.filter((r) => r.coll === c && !r.data?.void).map((r) => ({ ...r.data, id: r.id }));
  return { all, ops: by("ops"), vehicles: by("vehicles"), rentals: by("rentals"), drivers: by("drivers"), contracts: by("contracts"), properties: by("properties"), investors: by("investors"), payouts: by("payouts") };
}

const COLLS = ["vehicles", "rentals", "drivers", "contracts", "properties"];
const PROTECTED = ["void", "voidBy", "voidReason", "voidAt", "history", "id"];
const T = (name: string, description: string, properties: Doc = {}, required: string[] = []) => ({ name, description, inputSchema: { type: "object", properties, required } });
const TOOLS = [
  T("get_summary", "Кирим, харажат ва соф фойда: авто / уй-жой / бошқа бўйича. Саналар ихтиёрий (YYYY-MM-DD), бўлмаса бугунги ой.", { from: { type: "string" }, to: { type: "string" } }),
  T("list_vehicles", "Ҳар автомобил: нархи, таннархга қўшилган харажат, даромад, ишлаш харажатлари, фойда."),
  T("list_debts", "Қарздорлар: уй ижараси шартномалари ва автомобиль ҳайдовчилари."),
  T("list_operations", "Кирим/чиқим ёзувлари (янгилари аввал). Фильтр: from, to, kind (in|out), vehicle (id), limit.", { from: { type: "string" }, to: { type: "string" }, kind: { type: "string", enum: ["in", "out"] }, vehicle: { type: "string" }, limit: { type: "number" } }),
  T("investor_balance", "Шериклар (Акага ҳисоб): топилган, берилган ва қўлда қолган пул."),
];
const T_ADD = T("add_operation", "Янги кирим ёки харажат ёзиш (фақат ёзиш ҳуқуқи бор калит). Изоҳ мажбурий.", { kind: { type: "string", enum: ["in", "out"] }, amount: { type: "number" }, type: { type: "string" }, note: { type: "string" }, date: { type: "string" }, vehicle: { type: "string" }, capex: { type: "boolean" } }, ["kind", "amount", "type", "note"]);
const T_EDIT = T("edit_operation", "Мавжуд кирим/харажат ёзувини ўзгартириш (id list_operations дан). Фақат берилган майдонлар ўзгаради, аввалги қиймат тарихга сақланади.", { id: { type: "string" }, amount: { type: "number" }, date: { type: "string" }, type: { type: "string" }, note: { type: "string" }, capex: { type: "boolean" } }, ["id"]);
const T_DEL = T("delete_operation", "Ёзувни ўчириш (бекор қилиш: ҳисобдан чиқади, лекин маблағ базада қолади). id ва сабаб керак.", { id: { type: "string" }, reason: { type: "string" } }, ["id", "reason"]);
const T_LREC = T("list_records", "Автомобиллар, автомобиль ижаралари (rentals), ҳайдовчилар (drivers), уй ижараси шартномалари (contracts) ёки объектлар (properties) рўйхати, барча майдонлари билан.", { coll: { type: "string", enum: COLLS } }, ["coll"]);
const T_EREC = T("edit_record", "Автомобиль, ижара, ҳайдовчи, шартнома ёки объект майдонларини ўзгартириш. fields: {майдон: янги қиймат}. Аввалги қийматлар тарихга сақланади. id — list_records дан.", { coll: { type: "string", enum: COLLS }, id: { type: "string" }, fields: { type: "object" } }, ["coll", "id", "fields"]);
const T_DREC = T("delete_record", "Автомобиль, ижара, ҳайдовчи, шартнома ёки объектни ўчириш (ҳисобдан чиқади, маълумот базада қолади; боғланган тўловлар ўчмайди). id ва сабаб керак.", { coll: { type: "string", enum: COLLS }, id: { type: "string" }, reason: { type: "string" } }, ["coll", "id", "reason"]);

// deno-lint-ignore no-explicit-any
async function call(name: string, a: Doc, who: Doc): Promise<any> {
  const uid = await ownerUid();
  const t = today();
  if (name === "add_operation") {
    if (!who.can_write) throw new Error("Бу калитга ёзиш ҳуқуқи берилмаган (фақат кўриш).");
    const amount = Math.round(+a.amount);
    if (!(amount > 0) || (a.kind !== "in" && a.kind !== "out") || !String(a.note || "").trim() || !String(a.type || "").trim()) throw new Error("kind, amount>0, type ва note керак.");
    const date = /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") ? a.date : t;
    const U = await load(uid);
    if (a.vehicle && !U.vehicles.some((v) => v.id === a.vehicle)) throw new Error("Бундай автомобил йўқ (list_vehicles дан id олинг).");
    const note = `${String(a.note).slice(0, 180)} (MCP: ${who.name})`;
    const dup = U.ops.find((o) => o.kind === a.kind && o.amount === amount && o.date === date && o.type === a.type && (o.vehicle || "") === (a.vehicle || "") && String(o.note || "").startsWith(String(a.note).slice(0, 180)));
    if (dup) throw new Error("Бундай ёзув аввал бор, қўшилмади.");
    const id = "mcp" + Date.now().toString(36) + crypto.randomUUID().slice(0, 4);
    const data: Doc = { kind: a.kind, amount, type: String(a.type).slice(0, 60), date, method: "Нақд", note, usdRate: 0, ts: Date.now() };
    if (a.vehicle) data.vehicle = a.vehicle;
    if (a.capex && a.kind === "out" && a.vehicle) data.capex = true;
    const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id, data });
    if (error) throw error;
    return { ok: true, id, ...data };
  }
  if (name === "edit_operation" || name === "delete_operation") {
    if (!who.can_edit) throw new Error("Бу калитга ўзгартириш/ўчириш ҳуқуқи берилмаган.");
    const { data: row } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", "ops").eq("id", String(a.id || "")).maybeSingle();
    if (!row || row.data?.void) throw new Error("Бундай ёзув топилмади.");
    const o = row.data as Doc;
    const hist = [...(o.history || []), { amount: o.amount, date: o.date, note: o.note, type: o.type, capex: o.capex || false, changed: t, by: who.name }];
    if (name === "delete_operation") {
      if (!String(a.reason || "").trim()) throw new Error("Сабабини ёзинг (reason).");
      const data = { ...o, void: true, voidBy: who.name, voidReason: String(a.reason).slice(0, 200), voidAt: t, history: hist };
      const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id: a.id, data });
      if (error) throw error;
      return { ok: true, ўчирилди: a.id, summa: o.amount, izoh: o.note };
    }
    const data: Doc = { ...o, history: hist };
    if (a.amount != null) { const am = Math.round(+a.amount); if (!(am > 0)) throw new Error("amount > 0 бўлсин."); data.amount = am; delete data.usd; }
    if (a.date) { if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) throw new Error("date: YYYY-MM-DD"); data.date = a.date; }
    if (a.type) data.type = String(a.type).slice(0, 60);
    if (a.note != null) { if (!String(a.note).trim()) throw new Error("Изоҳ бўш бўлмасин."); data.note = `${String(a.note).slice(0, 180)} (MCP: ${who.name})`; }
    if (a.capex != null) { if (a.capex && o.kind === "out" && o.vehicle) data.capex = true; else delete data.capex; }
    const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: "ops", id: a.id, data });
    if (error) throw error;
    return { ok: true, id: a.id, yangi: { summa: data.amount, sana: data.date, toifa: data.type, izoh: data.note, tannarxga: !!data.capex } };
  }
  if (name === "list_records" || name === "edit_record" || name === "delete_record") {
    if (!who.can_edit) throw new Error("Бу калитга ўзгартириш/ўчириш ҳуқуқи берилмаган.");
    if (!COLLS.includes(a.coll)) throw new Error("coll: " + COLLS.join(", "));
    if (name === "list_records") {
      const { data } = await admin.from("rp_docs").select("id,data").eq("user_id", uid).eq("coll", a.coll).limit(500);
      return (data || []).filter((r) => !r.data?.void).map((r) => ({ id: r.id, ...Object.fromEntries(Object.entries(r.data).filter(([k]) => k !== "history")) }));
    }
    const { data: row } = await admin.from("rp_docs").select("data").eq("user_id", uid).eq("coll", a.coll).eq("id", String(a.id || "")).maybeSingle();
    if (!row || row.data?.void) throw new Error("Бундай ёзув топилмади.");
    const o = row.data as Doc;
    if (name === "delete_record") {
      if (!String(a.reason || "").trim()) throw new Error("Сабабини ёзинг (reason).");
      const hist = [...(o.history || []), { before: Object.fromEntries(Object.entries(o).filter(([k]) => k !== "history")), deleted: t, by: who.name }];
      const data = { ...o, void: true, voidBy: who.name, voidReason: String(a.reason).slice(0, 200), voidAt: t, history: hist };
      const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: a.coll, id: a.id, data });
      if (error) throw error;
      return { ok: true, ўчирилди: a.id, coll: a.coll };
    }
    const f = a.fields;
    if (!f || typeof f !== "object" || Array.isArray(f) || !Object.keys(f).length) throw new Error("fields: ўзгартириладиган майдонлар керак.");
    const before: Doc = {}, data: Doc = { ...o };
    for (const [k, v] of Object.entries(f)) {
      if (PROTECTED.includes(k)) throw new Error("Бу майдонни ўзгартириб бўлмайди: " + k);
      if (!(v === null || ["string", "number", "boolean"].includes(typeof v))) throw new Error("Майдон қиймати оддий бўлсин: " + k);
      if (typeof v === "string" && v.length > 300) throw new Error("Қиймат жуда узун: " + k);
      before[k] = o[k] ?? null;
      if (v === null) delete data[k]; else data[k] = v;
    }
    data.history = [...(o.history || []), { before, changed: t, by: who.name }];
    const { error } = await admin.from("rp_docs").upsert({ user_id: uid, coll: a.coll, id: a.id, data });
    if (error) throw error;
    return { ok: true, id: a.id, coll: a.coll, ozgargan: Object.keys(f) };
  }
  const U = await load(uid);
  const vname = (id: string) => { const v = U.vehicles.find((x) => x.id === id); return v ? `${v.name} ${v.plate || ""}`.trim() : ""; };
  if (name === "get_summary") {
    const ym = t.slice(0, 7);
    const from = a.from || ym + "-01", to = a.to || t;
    const O = U.ops.filter((o) => o.date >= from && o.date <= to);
    const g: Doc = {};
    for (const o of O) { const k = grp(o); g[k] ||= { kirim: 0, xarajat: 0 }; if (isIn(o)) g[k].kirim += +o.amount; else if (o.kind === "out") g[k].xarajat += +o.amount; }
    const kirim = sum(O.filter(isIn)), xarajat = sum(O.filter((o) => o.kind === "out"));
    return { davr: `${from} … ${to}`, kirim, xarajat, sof: kirim - xarajat, guruhlar: g, valyuta: "сўм" };
  }
  if (name === "list_vehicles") {
    return U.vehicles.map((v) => {
      const o = U.ops.filter((x) => x.vehicle === v.id);
      const capex = sum(o.filter((x) => x.kind === "out" && x.capex)), run = sum(o.filter((x) => x.kind === "out" && !x.capex)), inc = sum(o.filter(isIn));
      const buy = +v.buyPrice || 0;
      return { id: v.id, nom: v.name, raqam: v.plate, holat: v.status, kunlik_narx: v.price, sotib_olingan_narx: buy, buyUsd: v.buyUsd, tannarxga_qoshilgan_xarajat: capex, jami_tannarx: buy + capex, daromad: inc, ishlash_xarajati: run, foyda: inc - run, sana: v.buyDate };
    });
  }
  if (name === "list_debts") {
    const out: Doc[] = [];
    for (const c of U.contracts) {
      const paid = sum(U.ops.filter((o) => o.contract === c.id && o.type === "Ижара"));
      const s = contractState(c, paid, t);
      if (s.debt > 0) out.push({ tur: "уй", ijarachi: c.tenant, telefon: c.phone, qarz: s.debt });
    }
    for (const r of U.rentals) {
      if (!r.daily || r.from > t || (r.end && r.end < t)) continue;
      const paid = sum(U.ops.filter((o) => o.rental === r.id && o.kind === "in"));
      const debt = rtotal(r, t) - paid;
      if (debt > 0) { const d = U.drivers.find((x) => x.id === r.driver); out.push({ tur: "авто", haydovchi: d?.name || r.tenant, telefon: d?.phone || r.phone, avtomobil: vname(r.vehicle), qarz: debt }); }
    }
    return { jami: out.reduce((s, x) => s + x.qarz, 0), royxat: out };
  }
  if (name === "list_operations") {
    const lim = Math.min(Math.max(+a.limit || 50, 1), 200);
    return U.ops.filter((o) => (!a.from || o.date >= a.from) && (!a.to || o.date <= a.to) && (!a.kind || o.kind === a.kind) && (!a.vehicle || o.vehicle === a.vehicle))
      .sort((x, y) => (y.date + (y.ts || 0)).toString().localeCompare((x.date + (x.ts || 0)).toString())).slice(0, lim)
      .map((o) => ({ id: o.id, sana: o.date, tur: o.kind === "in" ? "кирим" : "чиқим", toifa: o.type, summa: o.amount, avtomobil: o.vehicle ? vname(o.vehicle) : undefined, izoh: o.note, tannarxga: o.capex || undefined }));
  }
  if (name === "investor_balance") {
    return U.investors.map((inv) => {
      const O = U.ops.filter((o) => (o.date || "") >= (inv.since || ""));
      const inc = sum(O.filter(isIn)), exp = inv.basis === "gross" ? 0 : sum(O.filter((o) => o.kind === "out"));
      const earned = Math.max(0, Math.round((inc - exp) * (+inv.share || 100) / 100));
      const P = U.payouts.filter((p) => p.investor === inv.id);
      const paid = sum(P);
      return { ism: inv.name, ulush: inv.share, asos: inv.basis, kirim: inc, xarajat: exp, topilgan: earned, berilgan: paid, qolda_qolgan: earned - paid, songgi_tolovlar: P.sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 10).map((p) => ({ sana: p.date, summa: p.amount, izoh: p.note })) };
    });
  }
  throw new Error("Номаълум асбоб: " + name);
}

const rpc = (id: unknown, result: unknown) => ({ jsonrpc: "2.0", id, result });
const rerr = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
const J = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url);
  const auth = req.headers.get("authorization") || "";
  const key = (auth.startsWith("Bearer ") ? auth.slice(7) : "") || url.searchParams.get("key") || "";
  if (!key) return J({ error: "Калит керак" }, 401);
  const { data: who } = await admin.from("rp_mcp_keys").select("id,name,can_write,can_edit,revoked").eq("key_hash", await sha(key)).maybeSingle();
  if (!who || who.revoked) return J({ error: "Калит нотўғри ёки ўчирилган" }, 401);
  if (req.method === "GET") return J({ name: "rental-pro-mcp", user: who.name }, 405);
  if (req.method !== "POST") return J({ error: "method" }, 405);
  // deno-lint-ignore no-explicit-any
  let msg: any;
  try { msg = await req.json(); } catch { return J(rerr(null, -32700, "parse error"), 400); }
  if (Array.isArray(msg)) return J(rerr(null, -32600, "batch қўллланмайди"), 400);
  if (msg.id === undefined) return new Response(null, { status: 202, headers: CORS });
  admin.from("rp_mcp_keys").update({ last_used: new Date().toISOString() }).eq("id", who.id).then(() => {});
  try {
    switch (msg.method) {
      case "initialize": return J(rpc(msg.id, { protocolVersion: msg.params?.protocolVersion || "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "rental-pro", version: "1.2.0" }, instructions: `Rental Pro: ижара (авто ва уй) ҳисоби. Фойдаланувчи: ${who.name}${who.can_edit ? " (кўриш, ёзиш, ўзгартириш, ўчириш)" : who.can_write ? " (кўриш ва ёзиш)" : " (фақат кўриш)"}. Сўмларда.` }));
      case "ping": return J(rpc(msg.id, {}));
      case "tools/list": return J(rpc(msg.id, { tools: [...TOOLS, ...(who.can_write ? [T_ADD] : []), ...(who.can_edit ? [T_EDIT, T_DEL, T_LREC, T_EREC, T_DREC] : [])] }));
      case "tools/call": {
        try {
          const r = await call(msg.params?.name, msg.params?.arguments || {}, who);
          return J(rpc(msg.id, { content: [{ type: "text", text: JSON.stringify(r, null, 1) }] }));
        } catch (e) { return J(rpc(msg.id, { content: [{ type: "text", text: "Хато: " + (e instanceof Error ? e.message : String(e)) }], isError: true })); }
      }
      default: return J(rerr(msg.id, -32601, "method not found"));
    }
  } catch (e) { return J(rerr(msg.id, -32603, String(e))); }
});
