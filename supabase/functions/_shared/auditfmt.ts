// 🕓 Ким ўзгартирди: ботдаги «🕓 Ким ўзгартирди» хабари (4-босқич). Иловадаги саҳифа билан бир хил сўзлар.
// rows: rp_audit қаторлари (янгиси биринчи). M: { v: {id: {plate,name}}, d: {id: {name}} }. Фақат матн ясайди, базага ёзмайди.
export interface AuditRow {at:string;coll:string;act:string;src?:string;veh?:string;drv?:string;title?:unknown;kind?:string;by_name?:unknown;changes?:Record<string,readonly unknown[]>}
interface AuditMaps {v:Record<string,{plate?:string;name?:string}>;d:Record<string,{name?:string}>}
interface AuditButton {text:string;callback_data?:string;web_app?:{url:string}}
export const AUD_C:Record<string,string> = { ops: "💵", rentals: "🔑", vehicles: "🚗", drivers: "👤", documents: "📁", fines: "🚨", permits: "📜", properties: "🏠", settings: "💰", pending: "🧾", payouts: "🤝", acts: "📋", contracts: "📄", history: "🛠", gnotes: "💬", tasks: "⏰", investors: "🤝" };
export const AUD_N:Record<string,string> = { ops: "Тўлов", rentals: "Ижара", vehicles: "Машина", drivers: "Ҳайдовчи", documents: "Ҳужжат", fines: "Жарима", permits: "Ишончнома/жавобгарлик", properties: "Квартира", settings: "Касса", pending: "Чек", payouts: "Инвесторга пул", acts: "Акт", contracts: "Шартнома", history: "Таъмир ёзуви", gnotes: "Гуруҳ изоҳи", tasks: "Эслатма", investors: "Инвестор" };
const AUD_F:Record<string,string> = { pinfl: "ЖШШИР", ownerPinfl: "Эгасининг ЖШШИР", passport: "Паспорт", license: "Гувоҳнома", techpass: "Техпаспорт", birth: "Туғилган сана", address: "Манзил", ownerAddress: "Эгасининг манзили", home: "Манзил", issuedBy: "Ким берган", amount: "Сумма", date: "Сана", method: "Усули", note: "Изоҳ", type: "Тури", kind: "Тури", color: "Ранги", status: "Ҳолати", driver: "Ҳайдовчи", vehicle: "Машина", daily: "Кунлик нарх", from: "Бошланиши", end: "Тугаши", until: "Муддати", phone: "Телефон", name: "Номи", plate: "Рақами", insuranceUntil: "Суғурта", inspectionUntil: "Техкўрик", tintUntil: "Тонировка", liabilityUntil: "Жавобгарлик", proxyUntil: "Ишончнома", licenseUntil: "Гувоҳнома муддати", passportUntil: "Паспорт муддати", paid: "Тўланган", paidAmount: "Тўланган сумма", mileage: "Пробег", tenant: "Ижарачи", rent: "Ижара ҳақи", owner: "Эгаси", vin: "VIN", year: "Йили", contractUntil: "Шартнома", deposit: "Залог", zalog: "Залог", capex: "Таннархга", payer: "Ким тўлади", sum: "Сумма", text: "Матн", title: "Номи", modelFull: "Модели", cat: "Тоифаси", reason: "Сабаби", pauses: "Пассив кунлар", photos: "Расмлар" };
const HIDE = new Set(["pinfl", "ownerPinfl", "passport", "license", "techpass", "card", "birth", "ownerAddress", "address", "home", "issuedBy", "phone2", "phone3"]);
const SKIP = new Set(["ts", "botTs", "created", "src", "asset", "link", "lastBy", "lastAt", "updatedAt", "voidBy", "voidAt", "voidReason", "usdRate", "fid", "uq", "sentChat", "signChat", "chat", "okAt", "kindOld", "notified", "paidSeen", "kmLog", "id"]);
const VERB:Record<string,string> = { add: "қўшди", edit: "ўзгартирди", del: "ўчирди", back: "қайтарди" };
export const AUD_G:Record<string,string[]> = { pay: ["ops", "payouts", "settings", "pending"], car: ["vehicles", "rentals", "permits", "fines", "history"], drv: ["drivers"], doc: ["documents", "acts", "contracts"] };
const esc = (s:unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const num = (n:number) => Math.round(+n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const local = (iso:string) => new Date(Date.parse(iso) + 5 * 3600e3).toISOString();
const dmy = (d:string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
function val(k:string,v:unknown,M:AuditMaps) {
  if (v == null || v === "") return "—";
  if (HIDE.has(k)) return "ўзгарди";
  if (typeof v === "boolean") return v ? "ҳа" : "йўқ";
  if (k === "driver" && M.d[v as string]) return M.d[v as string].name || "—";
  if (k === "vehicle" && M.v[v as string]) return M.v[v as string].plate || M.v[v as string].name || "—";
  if (typeof v === "number") return num(v);
  const s = String(v);
  if (/^\d{4}-\d\d-\d\d$/.test(s)) return dmy(s);
  if (/^\[\d+ та\]$/.test(s)) return s.slice(1, -1);
  return s.length > 50 ? s.slice(0, 50) + "…" : s;
}
// GPS одометри ўзи янгилайди (odoKm, odoDate, шу пайтдаги mileage): одам ўзгартиргани эмас, кўрсатилмайди
export const shown = (r:AuditRow) => { const ch = r.changes || {}, auto = "odoDate" in ch || "odoKm" in ch; return Object.keys(ch).filter((k) => !SKIP.has(k) && !k.startsWith("_") && !k.startsWith("gps") && k !== "odoKm" && k !== "odoDate" && !(auto && k === "mileage")); };
export const visible = (r:AuditRow) => r.act !== "edit" || shown(r).length > 0;
export function lines(r:AuditRow,M:AuditMaps) {
  const ch = r.changes || {}, pri = ["amount", "date", "driver", "vehicle", "type", "kind", "status", "note"];
  const K = shown(r).sort((a, b) => ((pri.indexOf(a) + 1) || 99) - ((pri.indexOf(b) + 1) || 99));
  return K.map((k) => {
    const [o, n] = ch[k] || [], f = AUD_F[k] || k;
    if (r.act === "add") return `${f}: <b>${esc(val(k, n, M))}</b>`;
    if (r.src === "old" && n == null) return `${f}: аввал <b>${esc(val(k, o, M))}</b> эди`;
    return `${f}: ${esc(val(k, o, M))} → <b>${esc(val(k, n, M))}</b>`;
  });
}
export function row(r:AuditRow,M:AuditMaps) {
  const hm = local(r.at).slice(11, 16), v = r.veh && M.v[r.veh], d = r.drv && M.d[r.drv];
  let nm = AUD_N[r.coll] || r.coll;
  if (r.coll === "ops") nm = /харажат|жарима|таъмир|эҳтиёт|мой|шина/i.test(String(r.title || "")) || r.kind === "out" ? "Харажат" : "Тўлов";
  const tgt = [v ? v.plate || v.name : r.coll === "vehicles" ? r.title : "", d ? d.name : r.coll === "drivers" ? r.title : ""].filter(Boolean).join(" · ");
  const by = String(r.by_name || "—"), via = r.src === "mcp" ? " (AI орқали)" : r.src === "old" ? " (эски ёзув)" : r.src === "bot" && !/Бот/.test(by) ? " (бот орқали)" : "";
  const L = lines(r, M);
  return `<b>${hm}</b> · ${esc(by)}${esc(via)}\n${AUD_C[r.coll] || "•"} ${esc(nm)}${tgt ? " · " + esc(tgt) : ""} ${VERB[r.act] || esc(r.act)}` + (L.length ? "\n" + L.slice(0, 3).map((x) => "   " + x).join("\n") + (L.length > 3 ? `\n   … яна ${L.length - 3} та` : "") : "");
}
// f: all | today | pay | car | drv | doc;  p: саҳифа (0 дан), 10 тадан
export function text(rows:AuditRow[], M:AuditMaps, f = "all", p = 0, today = local(new Date().toISOString()).slice(0, 10)) {
  const day = (r:AuditRow) => local(r.at).slice(0, 10), yd = new Date(Date.parse(today + "T00:00:00Z") - 864e5).toISOString().slice(0, 10);
  const R = rows.filter(visible).filter((r) => f === "today" ? day(r) === today : AUD_G[f] ? AUD_G[f].includes(r.coll) : true);
  const T = ({ all: "охирги ўзгаришлар", today: "бугун", pay: "тўловлар", car: "машиналар", drv: "ҳайдовчилар", doc: "ҳужжатлар" } as Record<string,string>)[f] || "";
  const P = R.slice(p * 10, p * 10 + 10);
  if (!P.length) return { text: `🕓 <b>Ким ўзгартирди</b> · ${T}\n\n${R.length ? "Бундан олдин ёзув йўқ." : "Ҳали ўзгариш ёзилмаган."}`, more: false };
  let out = `🕓 <b>Ким ўзгартирди</b> · ${T}`, last = "";
  for (const r of P) { const dd = day(r); if (dd !== last) { last = dd; out += `\n\n<b>${dd === today ? "Бугун" : dd === yd ? "Кеча" : dmy(dd)}</b>`; } out += "\n" + row(r, M); }
  return { text: out.slice(0, 3900), more: R.length > p * 10 + 10 };
}
export function keyboard(f:string,p:number,more:boolean,appUrl?:string) {
  const b = (k:string,l:string):AuditButton => ({ text: (f === k ? "• " : "") + l, callback_data: `au:${k}:0` });
  const kb:AuditButton[][] = [[b("all", "Ҳаммаси"), b("today", "Бугун"), b("pay", "💵 Тўловлар")], [b("car", "🚗 Машиналар"), b("drv", "👤 Ҳайдовчилар"), b("doc", "📁 Ҳужжатлар")]];
  const nav:AuditButton[] = [];
  if (p > 0) nav.push({ text: "➡️ Янгилари", callback_data: `au:${f}:${p - 1}` });
  if (more) nav.push({ text: "⬅️ Олдингилари", callback_data: `au:${f}:${p + 1}` });
  if (nav.length) kb.push(nav);
  if (appUrl) kb.push([{ text: "📱 Иловада очиш", web_app: { url: appUrl } }]);
  return { inline_keyboard: kb };
}
