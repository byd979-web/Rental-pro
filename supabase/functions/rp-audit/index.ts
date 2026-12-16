// rp-audit: ФАҚАТ ЎҚИЙДИ. Олдин ташланган ҳужжат матнларини (rp_ocrlog) ҳозирги бот ўқувчиси билан қайта ўқиб,
// карточкадаги маълумот билан солиштиради. Ҳеч нарса ёзмайди, рақамларни қайтармайди (фақат исм ва давлат рақами).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { parseDriverDoc, pinflOk } from "../rp-hook2/parse.js";
import { parseVehicle, parseTechBack, normPlate, vinCDok } from "./vparse.ts";

type Doc = Record<string, any>;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const norm = (s: unknown) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const TRL: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "k", ғ: "g", ҳ: "h" };
const lat = (s: unknown) => String(s || "").toLowerCase().replace(/[а-яёўқғҳ]/g, (c) => TRL[c] ?? "").replace(/x/g, "h").replace(/q/g, "k").replace(/[^a-z ]/g, " ");
const nameKey = (s: unknown) => lat(String(s || "").replace(/['‘’`ʻʼ]/g, "")).replace(/([aeiou])y(?=[aeiou])/g, "$1").replace(/ii/g, "i").split(/\s+/).filter((t) => t.length >= 2);
const sameName = (a: unknown, b: unknown) => { const x = nameKey(a), y = nameKey(b); return x.length >= 2 && y.length >= 2 && ((x[0] === y[0] && x[1] === y[1]) || (x[0] === y[1] && x[1] === y[0])); };
const tk = (ts: string) => { const d = new Date(Date.parse(ts) + 5 * 3600e3).toISOString(); return `${d.slice(8, 10)}.${d.slice(5, 7)} ${d.slice(11, 16)}`; };
const LBL: Record<string, string> = { name: "исм", home: "прописка", license: "гувоҳнома рақами", licenseUntil: "гувоҳнома муддати", until: "муддат", cat: "тоифа", pinfl: "ЖШШИР", birth: "туғилган сана", passport: "паспорт рақами", passportUntil: "паспорт муддати", issued: "паспорт берилган сана", issuedBy: "паспортни ким берган", serial: "гувоҳнома рақами", vin: "VIN", techpass: "техпаспорт рақами", year: "йили", plate: "давлат рақами", owner: "эгаси", color: "ранги", ownerAddress: "эгасининг манзили", ownerPinfl: "эгасининг ЖШШИР/СТИР", engine: "двигател рақами", power: "қуввати", seats: "ўринлар", massFull: "тўла вазни", massEmpty: "юксиз вазни", bodyType: "тури", fuel: "ёқилғи" };
const L = (k: string) => LBL[k] || k;
const SAFE = new Set(["fuel", "color", "year", "bodyType", "seats", "power", "name", "licenseUntil", "passportUntil", "issued", "until", "cat"]);
const CYR: Record<string, string> = { "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "Х": "X", "У": "Y" };
const nz = (s: unknown) => { const t = String(s ?? ""); return /\d/.test(t) && t.replace(/\D/g, "").length >= 4 ? t.toUpperCase().replace(/[АВЕКМНОРСТХУ]/g, (c) => CYR[c] || c).replace(/[^A-Z0-9]/g, "") : lat(t).replace(/\s+/g, " ").trim(); };
const lev = (a: string, b: string) => { const m = a.length, n = b.length; if (Math.abs(m - n) > 20) return 99; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; };
const same = (a: unknown, b: unknown) => norm(a) === norm(b) || String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

Deno.serve(async (req) => {
  const { data: c } = await admin.from("rp_config").select("value").eq("key", "cron_secret").maybeSingle();
  if (!req.headers.get("x-cron-secret") || req.headers.get("x-cron-secret") !== c?.value) return new Response("forbidden", { status: 403 });
  const { data: own } = await admin.from("rp_allowed").select("tg_id").eq("role", "owner").limit(1).maybeSingle();
  const { data: us } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const uid = (us?.users || []).find((x) => x.email === `tg${own?.tg_id}@users.rentalpro.app`)?.id;
  if (!uid) return Response.json({ error: "uid" });
  const { data: rows } = await admin.from("rp_docs").select("id,coll,data").eq("user_id", uid).in("coll", ["drivers", "vehicles"]);
  const drv = (rows || []).filter((r: Doc) => r.coll === "drivers" && !r.data?.void) as Doc[];
  const cars = (rows || []).filter((r: Doc) => r.coll === "vehicles" && !r.data?.void).map((r: Doc) => ({ ...r.data, id: r.id })) as Doc[];
  const { data: profs } = await admin.from("rp_profiles").select("tg_id,name");
  const who = (t: unknown) => String((profs || []).find((p: Doc) => String(p.tg_id) === String(t))?.name || "номаълум");
  const { data: logs } = await admin.from("rp_ocrlog").select("id,ts,tg_id,kind,t2,t1").order("ts", { ascending: true }).limit(2000);
  const out: Doc[] = [];
  const lastLic = new Map<string, { id: string; ts: number }>();
  const lastFront = new Map<string, { id: string; ts: number }>();
  for (const r of (logs || []) as Doc[]) {
    const kind = String(r.kind);
    const row: Doc = { t: tk(r.ts), by: who(r.tg_id), kind };
    const cmp = (cur: Doc, vals: Doc) => {
      const read: string[] = [], diff: string[] = [], empty: string[] = [];
      const dd: Doc[] = [];
      for (const [k, v] of Object.entries(vals)) { if (!v) continue; read.push(L(k)); if (!cur[k]) empty.push(L(k)); else if (!same(cur[k], v)) {
        diff.push(L(k));
        const A = nz(cur[k]), B = nz(v);
        const e: Doc = { f: L(k), sameLatin: A === B, dist: lev(A, B), lenCard: A.length, lenDoc: B.length };
        if (SAFE.has(k)) { e.card = String(cur[k]); e.doc = String(v); }
        dd.push(e);
      } }
      Object.assign(row, { read, diff, cardEmpty: empty, dd });
    };
    if (/^driverdoc:(lic|id)$/.test(kind)) {
      const a = parseDriverDoc(String(r.t2 || "")), b = parseDriverDoc(String(r.t1 || ""));
      const p: Doc | null = a || b;
      if (!p) { row.result = "ўқилмади"; out.push(row); continue; }
      if (a && b && a.kind === b.kind) for (const [k, v] of Object.entries(b)) if (v && !p[k] && k !== "unclear") p[k] = v;
      if (p.pinfl && !pinflOk(p.pinfl, p.birth)) { delete p.pinfl; (p.unclear ||= []).push("pinfl"); }
      row.unclear = (p.unclear || []).map(L);
      const nm = norm(p.name);
      const d = drv.find((x) => (p.pinfl && x.data.pinfl === p.pinfl) || (p.passport && norm(x.data.passport) === norm(p.passport)) || (p.license && norm(x.data.license) === norm(p.license)) || (nm && norm(x.data.name) === nm)) || (p.name ? drv.find((x) => sameName(x.data.name, p.name)) : undefined);
      if (!d) { row.result = "мос карточка йўқ"; row.nameRead = p.name || ""; row.read = Object.keys(p).filter((k) => p[k] && !["kind", "unclear"].includes(k)).map(L); out.push(row); continue; }
      row.card = d.data.name;
      if (p.kind === "lic") lastLic.set(String(r.tg_id), { id: d.id, ts: Date.parse(r.ts) });
      const val: Doc = p.kind === "lic" ? { name: p.name, license: p.license, licenseUntil: p.until, cat: p.cat, home: p.home, pinfl: p.pinfl, birth: p.birth } : { name: p.name, passport: p.passport, passportUntil: p.until, issued: p.issued, issuedBy: p.issuedBy, pinfl: p.pinfl, birth: p.birth };
      if (val.name && sameName(val.name, d.data.name)) delete val.name;
      cmp(d.data, val); out.push(row);
    } else if (kind === "driverdoc:licback") {
      const p = parseDriverDoc(String(r.t2 || "")) || parseDriverDoc(String(r.t1 || ""));
      if (!p || p.kind !== "licback") { row.result = "ўқилмади"; out.push(row); continue; }
      let d = p.serial ? drv.find((x) => norm(x.data.license) === norm(p.serial)) : undefined;
      if (d) row.how = "гувоҳнома рақами бўйича";
      if (!d) { const ll = lastLic.get(String(r.tg_id)); if (ll && Date.parse(r.ts) - ll.ts < 60 * 60e3) { d = drv.find((x) => x.id === ll.id); if (d) row.how = "олд томонидан кейин"; } }
      if (!d) { row.result = "мос карточка йўқ"; row.read = Object.keys(p).filter((k) => p[k] && k !== "kind").map(L); out.push(row); continue; }
      row.card = d.data.name;
      cmp(d.data, { license: p.serial, licenseUntil: p.until, cat: p.cat }); out.push(row);
    } else if (/^(pdf:)?techpass$/.test(kind)) {
      const p = parseVehicle(String(r.t2 || "")) || parseVehicle(String(r.t1 || "")) || parseVehicle(String(r.t2 || "") + "\n" + String(r.t1 || ""));
      if (!p) { row.result = "ўқилмади"; out.push(row); continue; }
      const v = cars.find((x) => normPlate(x.plate) === normPlate(p.plate));
      row.unclear = [p.vinWarn ? "VIN (текширувдан ўтмади)" : "", p.vinUnclear ? "VIN" : ""].filter(Boolean);
      if (!v) { row.result = "мос карточка йўқ"; row.plateRead = p.plate || ""; out.push(row); continue; }
      row.card = `${v.name || ""} ${v.plate || ""}`.trim();
      lastFront.set(String(r.tg_id), { id: v.id, ts: Date.parse(r.ts) });
      const vals: Doc = { vin: p.vin && vinCDok(p.vin) ? p.vin : "", techpass: p.techpass, year: p.year, owner: p.owner, color: p.color, ownerAddress: p.ownerAddress, ownerPinfl: p.ownerPinfl };
      cmp(v, vals); out.push(row);
    } else if (kind === "techback") {
      const tb = parseTechBack(String(r.t2 || "") + "\n" + String(r.t1 || ""));
      if (!tb) { row.result = "ўқилмади"; out.push(row); continue; }
      const tpc = normPlate(tb.techpass);
      let v = cars.find((x) => (tb.vin && String(x.vin || "").toUpperCase() === tb.vin) || (tpc && x.techpass && normPlate(x.techpass) === tpc));
      if (v) row.how = "VIN ёки техпаспорт рақами бўйича";
      if (!v) { const lf = lastFront.get(String(r.tg_id)); if (lf && Date.parse(r.ts) - lf.ts < 90 * 60e3) { v = cars.find((x) => x.id === lf.id); if (v) row.how = "олд томонидан кейин"; } }
      row.unclear = tb.vinBad ? ["VIN (текширувдан ўтмади)"] : [];
      if (!v) { row.result = "мос карточка йўқ"; out.push(row); continue; }
      row.card = `${v.name || ""} ${v.plate || ""}`.trim();
      cmp(v, { vin: tb.vin, techpass: tb.techpass, year: tb.year, bodyType: tb.bodyType, engine: tb.engine, power: tb.power, fuel: tb.fuel, seats: tb.seats, massFull: tb.massFull, massEmpty: tb.massEmpty }); out.push(row);
    } else { row.result = "бошқа"; out.push(row); }
  }
  return Response.json({ n: out.length, rows: out });
});
