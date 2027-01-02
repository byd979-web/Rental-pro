// Typed group view source; generated JS preserves all existing behavior.
type Num = number | string;
type Raw = {
 void?:boolean; name:string; plate:string; kind:string; type:string; status:string; date:string; amount:Num; ts:Num; mid:Num; dur:Num; text:string; re:string; t:string; by:string|number; link:string; asset:string; arch?:boolean; path?:string; note:string; done:string; twin:string; driver:string; driverName:string; tenant:string; phone:string; vehicle:string; rental:string; contract:string; property:string; from:string; to:string; start:string; end:string; daily:Num; rent:Num; day:Num; depositUsd:Num; price:Num; year:string; color:string; address:string; usd:Num; util:string; part:boolean; accNalog:string; insuranceUntil:string; inspectionUntil:string; licenseUntil:string; proxyUntil:string; liabilityUntil:string; until:string; on:string; vt:string; ref:string; paid:boolean; payer:string; paidAmount:Num; paidDate:string; needsCheck?:boolean; fine:string; receipt:string; investor:string; reason:string; for:string; oilKm:number; mileage:number; ownerNotes?:{text:string;date:string;ts:Num}[]; [key:string]:unknown
};
type Row=Raw & {id:string};
type Flags={ext?:string;kind?:string;util?:string;year?:string;currency?:string;note?:string};
type Receipt={id:string;created_at:string;chat_id:string|number;tg_file_id?:string;contract_id?:string;status:string;flags?:Flags;amount:Num;paid_date?:string;paid_time?:string};
type MapRows=Record<string,Raw>;
type Data=Record<"vehicles"|"properties"|"drivers"|"rentals"|"contracts"|"ops"|"fines"|"documents"|"permits"|"investors"|"payouts"|"gnotes"|"pending"|"tasks",MapRows>&{receipts?:Receipt[];who?:Record<string,string>;settings?:Parameters<typeof aptPaid>[2]};
type Collection=keyof Omit<Data,"receipts"|"who"|"settings">;
type Kind="car"|"home";
type CarTopic={key:string;kind:"car";id:string;name:string;icon:string[]};
type HomeTopic={key:string;kind:"home";id:string;rooms:string[];name:string;icon:string[]};
type OtherTopic={key:string;kind:"now"|"inv"|"unk";name:string;icon:string[]};
type Topic=CarTopic|HomeTopic|OtherTopic;
type Button={text:string;callback_data:string};
type StackItem={t:string;b?:Button;join?:boolean};
type More={text:string;play:Button[]};
type FileRow={id?:string;kind?:string;asset?:string;name?:string;date?:string;until?:string;on?:unknown;vt?:unknown;drv?:unknown;pl?:unknown;note?:unknown;text?:string;path?:string;link?:string;at?:number};
type ReceiptFile=FileRow & {at:number;text:string};
type RentalMark={driver?:string;tenant?:string};
// Transport гуруҳининг матнлари ва тугмалари (фақат ҳисоб ва кўриниш: база ҳам, Telegram ҳам йўқ). Deno ва Node тестлари учун оддий JS.
// Қарз ва жарима формулалари rp-remind/apt.js дан олинади: иловадаги билан бир хил, бу ерда янги формула йўқ.
import { aptPaid, contractState, docList, fineNow, rchains, rdaily, ropen, rtotal } from "../rp-remind/apt.js";
import { docType, lat } from "../_shared/doctype.js";
import { docCap, fineOf, kindName, placeOf } from "../_shared/docname.js";

export const esc = (t:unknown) => String(t ?? "").replace(/[&<>]/g, (c) => (({ "&": "&amp;", "<": "&lt;", ">": "&gt;" } as Record<string,string>)[c]));
export const num = (n:Num|undefined) => Math.round(+n! || 0).toLocaleString("ru-RU").replace(/\s/g, " ");
export const usd = (n:Num|undefined) => "$" + (Math.round((+n! || 0) * 100) / 100).toLocaleString("ru-RU", { maximumFractionDigits: 2 }).replace(/\s/g, " ");
export const dmy = (d:unknown) => { const s = String(d || ""); return /^\d{4}-\d\d-\d\d/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "—"; };
const dm = (d:unknown) => dmy(d).slice(0, 5);
const add = (d:string, n:number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const live = (D:Data, t:Collection):Row[] => Object.entries(D[t] || {}).filter(([, v]) => v && !v.void).map(([id, v]) => ({ ...v, id }));
const total = (L:Row[]) => L.reduce((a, o) => a + (+o.amount || 0), 0);
const newest = (a:Row, b:Row) => String(b.date || "").localeCompare(String(a.date || "")) || (+b.ts || 0) - (+a.ts || 0);
// Telegram расм остига 1024 белгигача матн қўяди. Қатор ўртасидан кесилмайди.
export const LIMIT = 1000;
export const plain = (h:unknown) => String(h).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export function clip(head:string[], rows:string[], max = 99) {
  const out = [...head]; let n = 0;
  for (const r of rows) { if (n >= max || plain([...out, r].join("\n")).length > LIMIT - 40) break; out.push(r); n++; }
  if (n < rows.length) out.push(`Яна ${rows.length - n} та, иловада`);
  return out.join("\n");
}

// Уй номидан аниқланади: охиридаги рақам хона. rp-bot ва иловадаги houseName, houseKey билан бир хил, бирга ўзгартирилади.
export const houseName = (n:unknown) => { const t = String(n ?? "").trim(); return t.replace(/[\s№#-]+\d+$/, "").trim() || t; };
export const houseKey = (n:unknown) => houseName(n).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");
export const plateNum = (p:unknown) => (String(p || "").replace(/[^A-Za-z0-9]/g, "").replace(/^\d\d/, "").match(/\d{3}/) || [""])[0];
export const carLabel = (v:{name?:unknown;plate?:unknown}|null|undefined) => `${v?.name || "Машина"}${plateNum(v?.plate) ? " · " + plateNum(v!.plate) : ""}`;

// Мавзулар рўйхати, гуруҳда шу тартибда туради
export function topicsOf(D:Data):Topic[] {
  const cars:CarTopic[] = live(D, "vehicles").sort((a, b) => String(a.name).localeCompare(String(b.name), "ru") || plateNum(a.plate).localeCompare(plateNum(b.plate)))
    .map((v) => ({ key: "c:" + v.id, kind: "car", id: v.id, name: carLabel(v), icon: ["🚗", "🚙", "🚕"] }));
  const G = new Map<string,Row[]>();
  for (const p of live(D, "properties").sort((a, b) => String(a.name).localeCompare(String(b.name), "ru", { numeric: true }))) { const k = houseKey(p.name) || p.id; G.set(k, [...(G.get(k) || []), p]); }
  const homes:HomeTopic[] = [...G.values()].map((L) => ({ key: "h:" + L[0].id, kind: "home", id: L[0].id, rooms: L.map((p) => p.id), name: L.length > 1 ? houseName(L[0].name) : String(L[0].name || "Уй"), icon: ["🏠", "🏡", "🏢"] }));
  return [{ key: "now", kind: "now", name: "Бугунги ҳолат", icon: ["📈", "📊", "⭐"] }, ...cars, ...homes,
    { key: "inv", kind: "inv", name: "Инвесторлар", icon: ["💼", "💰", "💵"] }, { key: "unk", kind: "unk", name: "Аниқланмаган", icon: ["❓", "❗", "🔎"] }];
}

// ---- ҳисоб (apt.js формулалари) ----
const rentPays = (D:Data, id:string) => live(D, "ops").filter((o) => o.rental === id && o.kind !== "out" && o.type !== "Депозит");
const rdebt = (D:Data, r:Parameters<typeof rtotal>[0], T:string) => Math.max(0, rtotal(r, T) - total(rentPays(D, r.id)));
export const carOf = (D:Data, o:Row) => o.vehicle || D.rentals?.[o.rental]?.vehicle || "";
export const drvName = (D:Data, r:RentalMark|undefined|null) => String(D.drivers?.[r?.driver!]?.name || r?.tenant || "—");
export function carRent(D:Data, id:string, T:string) { // ҳозирги ижара ва унинг қарзи; бўлмаса null
  const c = rchains(live(D, "rentals").filter((r) => r.vehicle === id), T).filter((c) => c.open && c.last!.from <= T).pop();
  if (!c) return null;
  const day = rdaily(c.last!, T), debt = c.R.reduce((a, r) => a + rdebt(D, r, T), 0);
  return { r: c.last!, from: c.from, day, debt, days: day > 0 ? Math.floor(debt / day) : 0 };
}
const conNow = (D:Data, pid:string, T:string) => live(D, "contracts").find((c) => c.property === pid && c.start <= T && (!c.end || c.end >= T));
const conState = (D:Data, c:Row, T:string) => contractState(c, aptPaid(live(D, "ops"), c.id, D.settings), T);
const openFines = (D:Data, id:string) => live(D, "fines").filter((f) => f.vehicle === id && !f.paid);
export const carState = (D:Data, id:string, T:string) => carRent(D, id, T) ? "rent" : /таъмир|сервис/i.test(D.vehicles[id]?.status || "") ? "fix" : /фаол эмас|фойдаланишда эмас/i.test(D.vehicles[id]?.status || "") ? "off" : "free";
const STATE = { rent: "🟢 <b>Ижарада</b>", free: "⚪ <b>Бўш</b>", fix: "🔧 <b>Сервисда</b>", off: "⛔ <b>Фаол эмас</b>" };
const left = (d:unknown, T:string) => Math.round((Date.parse(d as string) - Date.parse(T)) / 864e5);
export const dot = (d:unknown, T:string) => { const n = left(d, T); return n < 7 ? "🔴" : n < 15 ? "🟠" : n <= 30 ? "🟡" : "🟢"; };
export const until = (d:unknown, T:string) => { const n = left(d, T); return `${dot(d, T)} ${dmy(d)} гача, ${n < 0 ? "<b>муддати ўтган</b>" : n === 0 ? "<b>бугун охирги кун</b>" : n + " кун қолди"}`; };
const isD = (d:unknown):d is string => /^\d{4}-\d\d-\d\d/.test((d || "") as string);
const fineLine = (f:Row, T:string) => { const q = fineNow(f, T); return `${num(q.pay)} сўм (${q.pct}%)${q.last ? ", " + dm(q.last) + " гача" : ""}`; };

// ---- карточканинг боши ----
export function carMain(D:Data, id:string, T:string) {
  const v = D.vehicles[id], x = carRent(D, id, T), F = openFines(D, id), inv = live(D, "investors").map((i) => i.name).filter(Boolean);
  const label = `${v.name || ""} ${v.plate || ""}`.trim(), L = [`🚗 <b>${esc(v.name || "Машина")}</b>`, `<code>${esc(v.plate || "")}</code>`, "", STATE[carState(D, id, T)]];
  if (inv.length === 1) L.push(`💼 Инвестор: <b>${esc(inv[0])}</b>`);
  if (x) {
    L.push(`👤 Ҳайдовчи: <b>${esc(drvName(D, x!.r))}</b>`);
    if (x.day > 0) L.push(`💰 Кунлик ижара: <b>${num(x.day)} сўм</b>`);
    L.push(x.debt > 0 ? `🔴 Ижара қарзи: <b>${num(x!.debt)} сўм</b>${x.days ? `, ${x.days} кунлик` : ""}` : "✅ Ижара қарзи йўқ");
  } else if (+v.price > 0) L.push(`💰 Кунлик ижара: <b>${num(v.price)} сўм</b>`);
  for (const f of F.slice(0, 3)) L.push(`🚓 Жарима: <b>${fineLine(f, T)}</b>`);
  if (F.length > 3) L.push(`🚓 Яна ${F.length - 3} та жарима`);
  if (+v.oilKm && +v.mileage && v.oilKm - v.mileage <= 500) L.push(v.oilKm - v.mileage <= 0 ? `🛢 Мой: <b>${num(v.mileage - v.oilKm)} км ўтиб кетди</b>` : `🛢 Мойгача <b>${num(v.oilKm - v.mileage)} км</b> қолди`);
  for (const d of docList(D as unknown as Parameters<typeof docList>[0], T).filter((d) => d.name === label)) L.push(`📋 ${esc(d.what)}: ${until(d.date, T)}`);
  return clip(L, []);
}
export function homeMain(D:Data, t:HomeTopic, T:string) {
  const inv = live(D, "investors").map((i) => i.name).filter(Boolean), one = t.rooms.length === 1;
  const R = t.rooms.map((id) => { const c = conNow(D, id, T); return { p: D.properties[id], c, s: c && conState(D, c, T) }; });
  const busy = R.filter((x) => x.c).length, sumR = R.reduce((a, x) => a + (x.c ? Math.round(+x.c.rent * 100) : 0), 0) / 100;
  const L = [`🏠 <b>${esc(t.name)}</b>`]; const adr = R.map((x) => x.p?.address).find(Boolean); if (adr) L.push(esc(adr));
  L.push("", one ? (busy ? STATE.rent : STATE.free) : `${busy ? "🟢" : "⚪"} <b>${busy} та хона ижарада, ${R.length - busy} та бўш</b>`);
  if (inv.length === 1) L.push(`💼 Инвестор: <b>${esc(inv[0])}</b>`);
  if (busy) L.push(`💰 Ойлик ижара: <b>${usd(sumR)}</b>`);
  const rows = R.map((x) => {
    const n = one ? "" : (String(x.p?.name).match(/\d+$/) || [""])[0] + "-хона: ";
    if (!x.c) return one ? "" : `⚪ ${n}бўш`;
    const st = x.s!.debt > 0 ? `қарзи <b>${usd(x.s!.debt)}</b>` : x.s!.next ? `кейинги тўлов ${dm(x.s!.next)}` : "тўлаган";
    return `${x.s!.debt > 0 ? "🔴" : "🟢"} ${n}<b>${esc(x.c.tenant || "—")}</b>, ${st}`;
  }).filter(Boolean);
  return clip(rows.length ? [...L, ""] : L, rows);
}

// ---- тугмалар ----
// Тугманинг рақами унинг ўрни эмас, бўлими: чатдаги эски карточкалар ҳам ишлайверсин деб рақамлар ўзгартирилмайди. Тартиби CAR_ROWS, HOME_ROWS да
export const CAR_BTN = ["📄 Техпаспорт", "🛡 Суғурта, техкўрик", "👤 Ҳайдовчилар", "📝 Шартномалар", "💵 Тўловлар", "💸 Харажатлар", "📎 Бошқа ҳужжатлар", "⚖️ Жавобгарлик", "✍️ Ишончнома", "🚕 Лицензия", "🧾 Квитанциялар", "🪪 Ҳайдовчи ҳужжатлари", "💬 Умумий суҳбат"];
export const HOME_BTN = ["📄 Кадастр", "📝 Шартномалар", "👤 Ижарачилар", "💡 Коммунал", "💵 Тўловлар", "💸 Харажатлар", "📎 Бошқа ҳужжатлар", "🧾 Квитанциялар", "💬 Умумий суҳбат"];
const NEW = "🆕 ";
const CAR_ROWS = [[0, 1], [8, 7], [9, 3], [2, 11], [4, 10], [5, 6], [12]], HOME_ROWS = [[0, 1], [2, 3], [4, 7], [5, 6], [8]];
// fresh: янги ҳужжат тушган бўлимлар рақами, тугмасининг олдида 🆕 туради (20-иш, эга 30.12 «Ҳа, тайёрла»)
export const kbMain = (kind:Kind, fresh:number[] = []) => { const B = kind === "car" ? CAR_BTN : HOME_BTN; return { inline_keyboard: (kind === "car" ? CAR_ROWS : HOME_ROWS).map((R) => R.map((i) => ({ text: (fresh.includes(i) ? NEW : "") + B[i], callback_data: `gp:v:${i}:0` }))) }; };
// «Бошқа ҳужжатлар»да файл очиқ турганда: бир босишда ўз тугмасига ўтказиш
export const SHELF = { car: ["Техпаспорт", "Суғурта", "Ишончнома", "Жавобгарлик", "Лицензия", "Шартнома", "Техкўрик"], home: ["Кадастр", "Шартнома"] };
export const kbShelf = (kind:Kind, id:string) => { const B = SHELF[kind].map((t, i) => ({ text: "→ " + t, callback_data: `gp:k:${i}:${id}` })), R = []; for (let i = 0; i < B.length; i += 2) R.push(B.slice(i, i + 2)); return R; };
export const kbView = (n:number|string, i:number, files:number) => ({ inline_keyboard: [...(files > 1 ? [[{ text: "‹", callback_data: `gp:v:${n}:${(i + files - 1) % files}` }, { text: `${i + 1} / ${files}`, callback_data: "gp:no" }, { text: "›", callback_data: `gp:v:${n}:${(i + 1) % files}` }]] : []), ...(files > 10 ? [[{ text: "« 10", callback_data: `gp:v:${n}:${Math.max(0, i - 10)}` }, { text: "10 »", callback_data: `gp:v:${n}:${Math.min(files - 1, i + 10)}` }]] : []), [{ text: "← Орқага", callback_data: "gp:v:m:0" }]] });
// pl: файл номи учун машина рақами, ҳайдовчи ёки уй (29.12, _shared/docname.js)
const docs = (D:Data, links:string[], re:RegExp) => live(D, "documents").filter((d) => links.includes(d.link) && d.asset && re.test(String(d.kind || ""))).map((d) => { const { who, ...f } = fineOf(d, D.fines, D.drivers); return { ...d, pl: placeOf(D, d.link), ...f, ...(who ? { drv: who } : {}) }; }).sort((a, b) => (+b.ts || 0) - (+a.ts || 0))
  // айнан бир файл икки хил ном билан сақланган бўлса (ҳажми охиргача бир хил), бир марта кўринади
  .filter((d, i, L) => { const z = (x:{link:string;name?:string;id:string}) => x.link + (String(x.name || "").match(/_\d+\.\w+$/) || [x.id])[0]; return L.findIndex((x) => z(x) === z(d)) === i; });
// Бошқа тугмада чиқмайдиган ҳамма файл. Паспорт ва гувоҳнома фақат «Ҳайдовчи ҳужжатлари»да очилади (эга, 25.12).
const OTHER_CAR = /^(?!Техпаспорт|Лицензия|Суғурта|ОСАГО|Техкўрик|Ишончнома|Жавобгарлик|Шартнома|Тилхат|Паспорт|Гувоҳнома|Чек)/, OTHER_HOME = /^(?!Чек|Кадастр|Шартнома|Паспорт|Гувоҳнома)/;
const other = (head:string, files:FileRow[], T:string, kind:Kind) => filesView([`<b>${head}</b>`, `📎 ${files.length} та файл`, ""], files, T, kind, true);
// Ҳар тугмага керакли бўлимлар: ҳамма маълумот юкланмайди (vehicles ва properties доим керак)
export const NEED = {
  car: [["documents", "fines", "drivers"], ["documents", "fines", "drivers"], ["rentals", "drivers"], ["rentals", "drivers", "documents", "fines"], ["ops", "rentals", "drivers"], ["ops", "rentals"], ["documents", "fines", "drivers"], ["documents", "permits", "drivers", "rentals", "fines"], ["documents", "permits", "drivers", "rentals", "fines"], ["documents", "fines", "drivers"], ["receipts", "rentals", "drivers", "fines", "ops", "payouts", "pending", "documents"], ["documents", "drivers", "rentals", "ops", "fines"], ["gnotes"]],
  home: [["documents", "fines", "drivers"], ["documents", "contracts", "fines", "drivers"], ["contracts", "ops", "settings"], ["ops"], ["ops", "contracts"], ["ops"], ["documents", "fines", "drivers"], ["receipts", "contracts", "ops", "payouts", "documents"], ["gnotes"]],
};
// Мавзуга тегишли ҳамма чек: ижара, жарима, коммунал ва харажат. Янгиси биринчи, ҳолати ва суммаси билан. D.receipts ва D.who ни rp-group беради.
const rcpts = (D:Data, key:string, links:string[]):ReceiptFile[] => [
  ...(D.receipts || []).filter((r) => rcptKey(D, r) === key).map((r) => ({ at: Date.parse(r.created_at) || 0, asset: `receipts/${r.id}.${r.flags?.ext || "jpg"}`, name: `x.${r.flags?.ext || "jpg"}`, fid: r.tg_file_id || "", text: rcptText(D, r, D.who?.[String(r.chat_id)] || "") })),
  ...Object.entries(D.pending || {}).filter(([, x]) => x.kind === "expense" && x.asset && +x.amount > 0 && "c:" + x.vehicle === key).map(([id, x]) => ({ at: +x.ts || 0, asset: x.asset, name: "x.jpg", text: x.done === "no" ? STAT.no + `\n\n<b>🧾 ${esc(x.type || "Харажат")}</b>\nСумма: <b>${num(x.amount)} сўм</b>` : expText(D, { ...x, id }, D.who?.[String(x.by)] || "") })),
  // Гуруҳга ташланган эски чеклар ҳам шу ерда, нима учунлиги (изоҳи) билан. Харажат бўлиб ёзилгани юқорида бор, такрор чиқмайди
  ...docs(D, links, /^Чек/).filter((d) => !Object.values(D.pending || {}).some((x) => x.asset === d.asset)).map((d) => ({ ...d, at: +d.ts || 0, text: `📎 ${esc(d.kind)}, ${dmy(d.date)}${d.arch ? "\nАрхив, ҳисобга қўшилмаган" : ""}` })),
].sort((a, b) => b.at - a.at);
// «Изоҳлар»: мавзуга ёзилган матн ва овозли хабарлар, янгиси биринчи. Расм тагидаги ёзув 1024 белгидан ошмайди, шунинг учун саҳифаларга бўлинади
const VOICE:Record<string,string> = { voice: "🎙 Овозли хабар", audio: "🎵 Аудио", video: "🎬 Видео", video_note: "🎬 Видео хабар" };
const clock = (n:number) => `${Math.floor(n / 60)}:${String(Math.round(n) % 60).padStart(2, "0")}`;
export const noteHead = (x:Row) => `${dmy(x.date)}${x.by ? ", " + esc(x.by) : ""}`;
export function noteView(D:Data, links:string[], head:string) {
  const I = [];
  for (const x of live(D, "gnotes").filter((x) => links.includes(x.link)).sort((a, b) => (+b.ts || 0) - (+a.ts || 0) || (+b.mid || 0) - (+a.mid || 0))) {
    // узун изоҳ кесилмайди: 600 белгидан бўлакларга бўлинади, ҳаммаси мавзуга чиқади
    const L = [...String(x.text || "")], cut = []; for (let i = 0; i < L.length; i += 600) cut.push(esc(L.slice(i, i + 600).join("")));
    const re = x.re ? `↩️ Жавоб: <i>${esc(x.re)}</i>\n` : "";
    if (x.t) I.push({ t: `🎙 <b>${noteHead(x)}</b>\n${re}${VOICE[x.t] || "Файл"}${+x.dur ? ", " + clock(+x.dur) : ""}${cut.length ? "\n" + cut.shift() : ""}`, b: { text: `▶️ ${dm(x.date)}${+x.dur ? " · " + clock(+x.dur) : ""}`, callback_data: "gp:p:" + x.id } });
    else I.push({ t: `💬 <b>${noteHead(x)}</b>\n${re}${cut.shift() || ""}` });
    for (const c of cut) I.push({ t: c, join: true });
  }
  return { files: [], ...stack([`<b>${head}</b>`, ""], I, "Изоҳ ҳали йўқ. Шу мавзуга ёзсангиз ёки овозли хабар юборсангиз, шу ерда туради.") };
}
// ---- 🆕: бўлимга ходим охирги марта очгандан кейин ҳужжат ёки чек тушганми ----
const NEW_RE:Record<Kind,Record<string,RegExp>> = { car: { 0: /^Техпаспорт/, 1: /^(Суғурта|ОСАГО|Техкўрик)/, 3: /^(Шартнома|Тилхат)/, 6: OTHER_CAR, 7: /^Жавобгарлик/, 8: /^Ишончнома/, 9: /^Лицензия/ }, home: { 0: /^Кадастр/, 1: /^Шартнома/, 6: OTHER_HOME } };
// Бўлимдаги энг янги файлнинг вақти: { 0: ts, 10: ts, … }. Архивга ташланган эски файл ўз санаси билан туради, янги ҳисобланмайди
export function newestIn(D:Data, t:CarTopic|HomeTopic, T:string) {
  const car = t.kind === "car", out:Record<string,number> = {}, put = (n:string|number, ts:Num) => { if (+ts > (out[n] || 0)) out[n] = +ts; }, own = car ? ["v:" + t.id] : t.rooms.map((id) => "p:" + id);
  const R = car ? live(D, "rentals").filter((r) => r.vehicle === t.id && r.from).sort((a, b) => String(b.from).localeCompare(String(a.from))) : [], r = R.find((r) => ropen(r, T) && r.from <= T) || R[0], who = car ? carDriver(D, t.id, T)?.d : "";
  const more = car ? (r?.driver ? ["d:" + r.driver] : []) : live(D, "contracts").filter((c) => t.rooms.includes(c.property)).map((c) => "c:" + c.id);
  for (const d of live(D, "documents")) {
    if (!d.asset) continue;
    const k = String(d.kind || ""), mine = own.includes(d.link);
    for (const [n, re] of Object.entries(NEW_RE[t.kind])) if ((mine || (+n === (car ? 3 : 1) && more.includes(d.link))) && re.test(k)) put(n, d.ts);
    if (who && d.link === "d:" + who) put(11, d.ts);
  }
  for (const f of rcpts(D, t.key, own)) put(car ? 10 : 7, f.at);
  return out;
}
// seen: { бўлим: шу вақтгача бўлгани очиб кўрилган }, base: белги ишга тушган вақт (ундан олдингиси янги эмас)
export const freshIn = (newest:Record<string,number>, seen:Record<string,Num>|undefined, base:number) => Object.keys(newest).filter((n) => newest[n] > Math.max(base, +seen?.[n]! || 0)).map(Number);
// Очилаётган карточканинг тугмаларидан: қайси бўлимларда 🆕 бор
export const freshOf = (markup:{inline_keyboard?:Button[][]}|null|undefined) => (markup?.inline_keyboard || []).flat().filter((b) => String(b.text || "").startsWith(NEW)).map((b) => +String(b.callback_data).split(":")[2]).filter((n) => n >= 0);
// Чеклар: ҳар бири ўз расми ва ҳолати билан мавзуга юборилади, энг янги 30 таси (қолгани иловада)
const RCPT_MAX = 30;
const rcptView = (head:string, files:ReceiptFile[], none:string) => ({ files: files.slice(0, RCPT_MAX).map((f) => ({ ...f, cap: f.text + (f.note ? `\n📝 <b>${esc([...String(f.note)].slice(0, 400).join(""))}</b>` : "") })), more: [], play: [], text: files.length ? clip([`<b>${head}</b>`, ""], [`🧾 ${files.length} та чек`, files.length > RCPT_MAX ? `👇 Энг янги ${RCPT_MAX} таси пастда, қолгани иловада` : "👇 Ҳаммаси пастда, ҳар бири ўз ҳолати билан"]) : clip([`<b>${head}</b>`, ""], [none]) });
// Ишончнома ва жавобгарлик ҳайдовчиники: ҳозирги ҳайдовчининг муддати, ёзилмаган бўлса машинадаги сана
function permitView(D:Data, id:string, T:string, head:string, kind:string, name:string, field:string) {
  const v = D.vehicles[id], on = new Set(live(D, "rentals").filter((r) => r.vehicle === id && r.from <= T && ropen(r, T)).map((r) => r.driver)), files = docs(D, ["v:" + id], new RegExp("^" + name));
  const P = live(D, "permits").filter((p) => p.kind === kind && p.vehicle === id && on.has(p.driver) && isD(p.until)).sort((a, b) => b.until.localeCompare(a.until)).filter((p, i, L) => L.findIndex((x) => x.driver === p.driver) === i);
  const rows = P.length ? P.map((p) => `👤 <b>${esc(D.drivers?.[p.driver]?.name || "—")}</b>: ${until(p.until, T)}`) : isD(v[field]) ? [`Муддати: ${until(v[field], T)}`] : ["Муддати ёзилмаган."];
  return filesView([`<b>${head}</b>`, "", ...rows.flatMap((r, i) => i ? [SEP, r] : [r]), ""], files, T, "car");
}
const NOFILE = "Расми ҳали йўқ. Шу мавзуга ташласангиз, ўз жойига тушади.";
// ---- Ажратиш (эга, 29.12): «hamma narsada alohida ajralish belgisi bo'lib turishi kerak». Ҳар ёзув ўз блокида, ораси чизиқ билан.
// Стрелкалар йўқ (эга, 29.12: «bitta bossa hammasi chiqsin»): карточкага сиғмагани ва ҳамма файл мавзуга бирданига юборилади
export const SEP = "━━━━━━━━━━━━";
const PAGE = 3500;
// head: сарлавҳа қаторлари, items: матн ёки { t, b } (b — ▶️ тугма). more: false — рўйхат мавзуга юборилмайди (файлларнинг ўзи юборилади)
// Жавоб: { text: карточка, more: мавзуга хабарлар [{ text, play }], play: карточкадаги тугмалар }
export function stack(head:string[], items:(string|StackItem)[], none = "", { foot = [], more = true }:{foot?:string[];more?:boolean} = {}) {
  const I:StackItem[] = items.map((x) => (typeof x === "string" ? { t: x } : x)).filter((x) => x && x.t);
  if (!I.length) return { text: clip(head, [none, ...foot].filter((x, i) => x || i)), more: [], play: [] };
  const out = [...head], play:Button[] = [], tail = (k:number) => [SEP, `👇 Ҳаммаси (${k} та) пастда`];
  let n = 0;
  for (const x of I) {
    const add = n && !x.join ? [SEP, x.t] : [x.t];
    if (plain([...out, ...add, ...(n + 1 < I.length ? tail(I.length) : []), ...foot].join("\n")).length > LIMIT - 20 || play.length + (x.b ? 1 : 0) > 6) break;
    out.push(...add); if (x.b) play.push(x.b); n++;
  }
  if (n < I.length) out.push(...tail(I.length));
  const M:More[] = [];
  if (more && n < I.length) for (const x of I) {
    const c = M.at(-1);
    if (c && plain(c.text + "\n" + SEP + "\n" + x.t).length <= PAGE && c.play.length + (x.b ? 1 : 0) <= 8) { c.text += x.join ? x.t : `\n${SEP}\n${x.t}`; if (x.b) c.play.push(x.b); }
    else M.push({ text: `${head[0]}\n\n${x.t}`, play: x.b ? [x.b] : [] });
  }
  return { text: [...out, ...foot].join("\n"), more: M, play };
}
// Телефон (эга, 29.12: «nomerini bossa ... позвонить или сообщение»): +998 билан бутун ёзилса, Telegram ўзи қўнғироқ қилишни таклиф қилади; ёнида Telegram'да ёзиш
export const telOf = (p:unknown) => { let d = String(p || "").replace(/\D/g, ""); if (d.length === 9) d = "998" + d; return d.length >= 11 && d.length <= 15 ? d : ""; };
export const phoneLine = (p:unknown) => { const d = telOf(p); return d ? `📞 +${d} · <a href="https://t.me/+${d}">💬 Telegram'да ёзиш</a>` : ""; };
// Ҳар ҳайдовчига ўз ранги: ҳозиргиси 🟢, олдингилари навбат билан (эга, 29.12: «har bittasiga bir rangli belgi»)
const PAL = ["🔵", "🟣", "🟠", "🟤", "🟡", "⚪"];
const marks = (D:Data, R:Row[], T:string) => { const m = new Map<string,string>(), k = (r:RentalMark) => r.driver || "t:" + drvName(D, r); let i = 0; for (const r of R) if (!m.has(k(r))) m.set(k(r), ropen(r, T) && r.from <= T ? "🟢" : PAL[i++ % PAL.length]); return (r:RentalMark) => m.get(k(r)) || "▫️"; };
// Харажат турининг белгиси (эга, 29.12: «notarius ikonkasimi ... ikonkalar bilan»)
const ICON:[RegExp,string][] = [[/нотариус|ишончнома/i, "📜"], [/мой/i, "🛢"], [/шина|балон/i, "🛞"], [/таъмир|уста|ремонт/i, "🔧"], [/қисм|запчаст/i, "⚙️"], [/суғурта|осаго/i, "🛡"], [/техкўрик/i, "🔍"], [/рўйхат|расмийлаш/i, "🗂"], [/жарима/i, "🚨"], [/ёқилғи|бензин|метан|пропан/i, "⛽"], [/мойка|ювиш/i, "🧼"], [/автомобиль|ижара/i, "🚗"], [/коммунал/i, "💡"], [/солиқ/i, "🏛"]];
export const iconOf = (t:unknown) => (ICON.find(([re]) => re.test(String(t || ""))) || [0, "📦"])[1];
const isPdf = (f:FileRow) => /\.pdf$/i.test(f.name || "");
const kname = (k:unknown) => { const s = kindName(k); return /^(Расм|Фото)$/.test(s) ? "Расм" : s; };
// Файлнинг изоҳи: очмасдан нималиги билинади (тури, машина, сана, жарима тури, ҳайдовчи)
export const fileCap = (f:FileRow, T:string) => f.text || [esc(docCap({ kind: kname(f.kind), place: f.pl, date: f.date, until: f.until, on: f.on, vt: f.vt, who: f.drv, ext: isPdf(f) ? "pdf" : "jpg" })).replace(/^📄 /, isPdf(f) ? "📄 " : "📷 "), ...(isD(f.until) ? [until(f.until, T)] : []), ...(f.note ? [`📝 ${esc([...String(f.note)].slice(0, 300).join(""))}`] : [])].join("\n");
const fileItem = (f:FileRow, T:string) => `${isPdf(f) ? "📄" : "📷"} <b>${esc(kname(f.kind))}</b>${isD(f.on || f.date) ? " · " + dmy(f.on || f.date) : ""}${f.vt ? "\n🚨 " + esc(f.vt) : ""}${f.drv ? "\n👤 " + esc(f.drv) : ""}${isD(f.until) ? "\n" + until(f.until, T) : ""}`;
// Файлли бўлим: карточкада рўйхат, файлларнинг ўзи мавзуга бирданига. «Бошқа ҳужжатлар»да ҳар файл тагида тури тугмалари
function filesView(head:string[], files:FileRow[], T:string, kind:Kind, shelf = false) {
  const s = stack(head, files.map((f) => fileItem(f, T)), NOFILE, { more: false });
  return { ...s, files: files.map((f) => ({ ...f, cap: fileCap(f, T), ...(shelf && !f.path ? { kb: { inline_keyboard: kbShelf(kind, String(f.id).slice(0, 13)) } } : {}) })) };
}
// ---- «🪪 Ҳайдовчи ҳужжатлари» (эга, 26.12): ҳужжатлар тугма билан мавзуга юборилади ва вақтинча туради ----
export const SENT_NOTE = "Тугмалар юборган ҳужжатлар «Орқага» босилганда дарров, бўлмаса 10 дақиқадан кейин мавзудан олинади. Файллар иловада сақланиб қолади.";
const drvDocs = (D:Data, d:string) => docs(D, ["d:" + d], /./).map((f, i) => [f, i] as const).sort((a, b) => ord(a[0]) - ord(b[0]) || a[1] - b[1]).map((x) => x[0]);
// Тепадаги битта расм: паспорт, бўлмаса гувоҳнома, бўлмаса ҳайдовчи расми, бўлмаса энг янгиси. PDF эмас, расм бўлгани яхши
// Эга (26.12): тепада аввал ҳайдовчининг юз расми («Фото»), бўлмаса паспортнинг олди
const RANK = [/^Фото/, /^Паспорт$/, /^Гувоҳнома$/, /^Паспорт/, /^Гувоҳнома/];
// Юборилганда ҳам аввал юз расми, кейин паспорт, гувоҳнома, қолгани (ичида янгиси биринчи)
const ord = (f:FileRow) => { const i = RANK.findIndex((re) => re.test(String(f.kind || ""))); return i < 0 ? RANK.length : i; };
const pick = (L:FileRow[]) => { const img = L.filter((f) => !/\.pdf$/i.test(f.name || "")), A = img.length ? img : L; for (const re of RANK) { const f = A.find((f) => re.test(String(f.kind || ""))); if (f) return f; } return A[0]; };
// Шу машинанинг ҳозирги ҳайдовчиси; ижарада бўлмаса охиргиси. on: ҳозир ижарада
export function carDriver(D:Data, id:string, T:string) {
  const c = carRent(D, id, T); if (c && c.r.driver && D.drivers?.[c.r.driver] && !D.drivers[c.r.driver].void) return { d: c.r.driver, on: true };
  const r = live(D, "rentals").filter((r) => r.vehicle === id && r.from && r.from <= T && r.driver && D.drivers?.[r.driver] && !D.drivers[r.driver].void).sort((a, b) => String(b.from).localeCompare(String(a.from)))[0];
  return r ? { d: r.driver, on: false, till: r.end || r.to || "" } : null;
}
// Ҳозир минаётган ҳайдовчи: шу машинада қачондан ва неча кун (кетма-кет ижаралар бошидан, бугун ҳам киради, ижара ҳақидагидек)
export function since(D:Data, vid:string, T:string) { const c = carRent(D, vid, T); if (!c) return ""; const n = Math.round((Date.parse(T) - Date.parse(c.from)) / 864e5) + 1; return `🗓 ${dmy(c.from)} дан, <b>${n} кун</b>`; }
// Ишдан кетган ҳайдовчи қачондан қачонгача ва неча кун ишлагани (эга, 26.12). Кун ҳисоби ижара ҳақидагидек: топширган куни кирмайди
const span = (r:Row, T:string) => { const e = r.end || (r.daily ? "" : r.to) || T, n = Math.max(0, Math.round((Date.parse(e) - Date.parse(r.from)) / 864e5) + (r.end || !r.daily ? 0 : 1)); return { e, n }; };
export function worked(D:Data, d:string, T:string) {
  const R = live(D, "rentals").filter((r) => r.driver === d && r.from && r.from <= T).sort((a, b) => String(a.from).localeCompare(String(b.from)));
  if (!R.length) return ["▫️ Ижарага олмаган"];
  // шу машинада кетма-кет давом этган ижаралар (нархи ўзгарганда бўлинган) битта қатор
  const G:{v:string;f:string;e:string;n:number}[] = []; for (const r of R) { const x = span(r, T), p = G.at(-1); if (p && p.v === r.vehicle && p.e === r.from) { p.e = x.e; p.n += x.n; } else G.push({ v: r.vehicle, f: r.from, e: x.e, n: x.n }); }
  const L = G.map((g) => `🗓 ${esc(carLabel(D.vehicles?.[g.v]))}: ${dmy(g.f)} – ${dmy(g.e)}, ${g.n} кун`), sum = G.reduce((a, g) => a + g.n, 0);
  const on = R.some((r) => ropen(r, T)); // бошқа машинада ҳали ишлаяпти: «кетган» дейилмайди
  return [...(on ? ["🟢 Ҳозир бошқа машинада"] : ["🏁 <b>Ишдан кетган</b>"]), ...(L.length > 5 ? [...L.slice(-5), `… яна ${L.length - 5} та ижара`] : L), ...(G.length > 1 ? [`⏱ Жами: <b>${sum} кун</b> ишлаган`] : []), ...(on ? [] : [...owes(D, d, R, T), ...notes(D, d)])];
}
// Кетган ҳайдовчининг қарзи (эга, 26.12): rp-bot driverDebt ва илова балансидагидек: ҳамма ижара ҳақи − тўлагани, тўланмаган жарима (ҳозирги фоизда) ва биз тўлаб берган жарима қолдиғи
function owes(D:Data, d:string, R:Row[], T:string) {
  const ids = new Set(R.map((r) => r.id)), name = String(D.drivers?.[d]?.name || "").trim().toLowerCase(), O = live(D, "ops");
  const acc = R.reduce((a, r) => a + rtotal(r, T), 0), paid = total(O.filter((o) => ids.has(o.rental) && o.kind !== "out" && o.type !== "Депозит"));
  const F = live(D, "fines").filter((f) => f.driver === d || (!f.driver && name && String(f.driverName || "").trim().toLowerCase() === name));
  const back = (f:Row) => total(O.filter((o) => o.fine === f.id && o.kind === "in" && o.type !== "Депозит"));
  const fine = F.reduce((a, f) => a + (!f.paid ? fineNow(f, T).pay : f.payer === "owner" ? Math.max(0, (+f.paidAmount > 0 ? +f.paidAmount : fineNow(f, f.paidDate || T).pay) - back(f)) : 0), 0);
  const rent = Math.max(0, acc - paid), all = rent + fine;
  return [all > 0 ? `💰 Қарзи: <b>${num(all)} сўм</b>${rent && fine ? ` (ижара ${num(rent)}, жарима ${num(fine)})` : fine ? " (жарима)" : ""}` : "✅ Қарзи йўқ"];
}
// Ҳайдовчи ҳақида ёзилган изоҳлар: карточкадаги «Изоҳ» ва «Бизнинг изоҳлар», янгиси биринчи, 3 тагача
function notes(D:Data, d:string) {
  const x = (D.drivers?.[d] || {}) as Partial<Raw>, cut = (t:unknown) => esc([...String(t).replace(/\s+/g, " ").trim()].slice(0, 200).join(""));
  const N = [...(x.ownerNotes || [])].filter((n) => String(n?.text || "").trim()).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || (+b.ts || 0) - (+a.ts || 0));
  return [...(String(x.note || "").trim() ? [`📝 ${cut(x.note)}`] : []), ...N.slice(0, 3).map((n) => `📝 ${n.date ? dmy(n.date) + ": " : ""}${cut(n.text)}`), ...(N.length > 3 ? [`📝 … яна ${N.length - 3} та изоҳ иловада`] : [])];
}
// Мавзуга юбориладиган навбат: ҳар ҳайдовчи учун аввал исми (сарлавҳа), кейин фақат унинг ҳужжатлари. Ҳайдовчилар аралашмайди.
// mode: a — шу машинанинг ҳайдовчиси, f — ҳозир ижарада турган ҳамма ҳайдовчи, o — ҳозир ижарада бўлмаганлар
export function sendPlan(D:Data, id:string, mode:string, T:string) {
  const V = live(D, "vehicles"), now = new Map<string,Row>();
  for (const v of V.sort((a, b) => carLabel(a).localeCompare(carLabel(b), "ru"))) { const c = carRent(D, v.id, T); if (c?.r.driver && D.drivers?.[c.r.driver] && !D.drivers[c.r.driver].void && !now.has(c.r.driver)) now.set(c.r.driver, v); }
  const last = (d:string) => live(D, "rentals").filter((r) => r.driver === d && r.from && r.from <= T).sort((a, b) => String(b.from).localeCompare(String(a.from)))[0];
  let W;
  if (mode === "a") { const x = carDriver(D, id, T); W = x ? [x.d] : []; }
  else if (mode === "f") W = [...now.keys()];
  else W = live(D, "drivers").filter((d) => !now.has(d.id)).map((d) => ({ d: d.id, r: last(d.id) })).sort((a, b) => String(b.r?.end || b.r?.to || b.r?.from || "").localeCompare(String(a.r?.end || a.r?.to || a.r?.from || "")) || String(D.drivers[a.d].name || "").localeCompare(String(D.drivers[b.d].name || ""), "ru")).map((x) => x.d);
  const G = W.map((d) => ({ d, files: drvDocs(D, d) })), has = G.filter((x) => x.files.length), none = G.filter((x) => !x.files.length);
  const line = (d:string) => { const v = now.get(d); return v ? `🚗 ${esc(carLabel(v))}\n${since(D, v.id, T)}` : worked(D, d, T).join("\n"); };
  const title = mode === "f" ? "🚖 Автопарк ҳайдовчилари" : mode === "o" ? "🗂 Чиқиб кетган ҳайдовчилар" : "📂 Ҳамма ҳужжатлари";
  const head = mode === "a" ? [] : [{ text: clip([`<b>${title}</b>`, `${has.length} та ҳайдовчи, ${has.reduce((a, x) => a + x.files.length, 0)} та ҳужжат`], none.length ? ["", "Ҳужжати йўқ: " + none.map((x) => esc(D.drivers[x.d].name || "—")).join(", ")] : []) }];
  return [...head, ...has.flatMap((x) => [{ text: `👤 <b>${esc(D.drivers[x.d].name || "—")}</b>\n${line(x.d)}\n📎 ${x.files.length} та ҳужжат` }, { files: x.files.map((f) => ({ asset: f.asset, name: f.name || "", kind: f.kind, date: f.date, until: f.until, pl: f.pl, cap: `${esc(D.drivers[x.d].name || "—")}: ${esc(f.kind || "Ҳужжат")}${f.date ? ", " + dmy(f.date) : ""}` })) }])];
}
// Тўлов ва харажат: ҳар бири ўз блокида. Тепада шу ойнинг жами (харажатда турлари бўйича)
const cut60 = (t:unknown) => esc(String(t).replace(/\s+/g, " ").slice(0, 60));
const outItem = (o:Row) => `${iconOf(o.type)} <b>${esc(o.type || "Бошқа")}</b> · <b>${num(o.amount)} сўм</b>\n🗓 ${dmy(o.date)}${o.payer === "investor" ? "\n💼 Инвестор тўлаган" : ""}${o.note && o.note !== o.type ? "\n📝 " + esc([...String(o.note).replace(/\s+/g, " ")].slice(0, 300).join("")) : ""}`;
function money(head:string, name:string, all:Row[], item:(o:Row)=>string, T:string, cats = false) {
  const L = all.sort(newest), M = L.filter((o) => String(o.date || "").startsWith(T.slice(0, 7))), by:Record<string,number> = {};
  if (cats) for (const o of M) { const k = o.type || "Бошқа"; by[k] = (by[k] || 0) + (+o.amount || 0); }
  const C = Object.entries(by).sort((a, b) => b[1] - a[1]), top = C.slice(0, 5).map(([k, a]) => `${iconOf(k)} ${esc(k)}: <b>${num(a)}</b>`);
  return stack([head, "", `Шу ой: <b>${num(total(M))} сўм</b>, ${M.length} та`, ...top, ...(C.length > 5 ? [`… яна ${C.length - 5} тур`] : []), ""], L.map(item), `${name} ҳали йўқ.`);
}
export function carView(D:Data, id:string, n:number, T:string) {
  const v = D.vehicles[id], h = (t:string) => `${t} · ${esc(carLabel(v))}`, L = "v:" + id, ops = live(D, "ops").filter((o) => carOf(D, o) === id);
  const R = live(D, "rentals").filter((r) => r.vehicle === id && r.from).sort((a, b) => String(b.from).localeCompare(String(a.from))), mk = marks(D, R, T);
  if (n === 0) return filesView([`<b>${h("📄 Техпаспорт")}</b>`, `<code>${esc(v.plate || "")}</code>`, ...[[v.year && v.year + " йил", v.color].filter(Boolean).map(esc).join(", ")].filter(Boolean), ""], docs(D, [L], /^Техпаспорт/), T, "car");
  if (n === 1) { const P = [["insuranceUntil", "🛡 Суғурта"], ["inspectionUntil", "🔍 Техкўрик"]].filter(([k]) => isD(v[k])).map(([k, t]) => `${t}: ${until(v[k], T)}`); return filesView([`<b>${h("🛡 Суғурта, техкўрик")}</b>`, "", ...(P.length ? P.flatMap((x, i) => i ? [SEP, x] : [x]) : ["Муддати ёзилмаган."]), ""], docs(D, [L], /^(Суғурта|ОСАГО|Техкўрик)/), T, "car"); }
  if (n === 2) return { files: [], ...stack([`<b>${h("👤 Ҳайдовчилар")}</b>`, `🟢 ҳозир ҳайдаяпти, бошқа ранглар олдин ҳайдаганлар`, ""], R.map((r) => { const on = ropen(r, T) && r.from <= T, ph = D.drivers?.[r.driver]?.phone || r.phone, x = span(r, T); return `${mk(r)} <b>${esc(drvName(D, r))}</b>\n🗓 ${dmy(r.from)} – ${on ? "ҳозиргача" : dmy(r.end || r.to)}, ${x.n} кун${phoneLine(ph) ? "\n" + phoneLine(ph) : ""}`; }), "Ҳали ижарага берилмаган.") };
  if (n === 3) {
    const r = R.find((r) => ropen(r, T) && r.from <= T) || R[0], files = docs(D, [L, ...(r?.driver ? ["d:" + r.driver] : [])], /^(Шартнома|Тилхат)/);
    const info = r ? [`${mk(r)} Ҳайдовчи: <b>${esc(drvName(D, r))}</b>`, `🗓 ${dmy(r.from)} дан ${ropen(r, T) ? "давом этмоқда" : dmy(r.end || r.to) + " гача"}`, ...(+r.daily > 0 ? [`💰 Кунлик тўлов: <b>${num(rdaily(r, T))} сўм</b>`] : []), ...(+r.depositUsd > 0 ? [`💵 Залог: <b>${usd(r.depositUsd)}</b>`] : [])] : ["Шартнома ҳали йўқ."];
    return filesView([`<b>${h("📝 Шартнома")}</b>`, "", ...info, ...(r ? [SEP] : [""])], r ? files : [], T, "car");
  }
  if (n === 4) return { files: [], ...money(`<b>${h("💵 Тўловлар")}</b>`, "Тўлов", ops.filter((o) => o.kind === "in" && o.type !== "Депозит"), (o) => { const r = D.rentals?.[o.rental] || { driver: o.driver }; return `${mk(r)} <b>${num(o.amount)} сўм</b> · ${dmy(o.date)}\n👤 ${esc(drvName(D, r))}${o.note ? "\n📝 " + cut60(o.note) : ""}`; }, T) };
  if (n === 6) return other(h("📎 Бошқа ҳужжатлар"), docs(D, [L], OTHER_CAR), T, "car");
  if (n === 7) return permitView(D, id, T, h("⚖️ Жавобгарлик"), "liab", "Жавобгарлик", "liabilityUntil");
  if (n === 8) return permitView(D, id, T, h("✍️ Ишончнома"), "proxy", "Ишончнома", "proxyUntil");
  if (n === 9) { const files = docs(D, [L], /^Лицензия/); return filesView([`<b>${h("🚕 Лицензия")}</b>`, "", ...(isD(v.licenseUntil) ? [`Муддати: ${until(v.licenseUntil, T)}`] : files.some((f) => isD(f.until)) ? [] : ["Муддати ёзилмаган."]), ""], files, T, "car"); }
  if (n === 10) return rcptView(h("🧾 Квитанциялар"), rcpts(D, "c:" + id, [L]), "Чек ҳали йўқ. Ҳайдовчи чекни ботга юборса, шу ерда туради.");
  if (n === 12) return noteView(D, [L], h("💬 Умумий суҳбат"));
  if (n === 11) {
    // Тепада шу машинанинг ҳозирги ҳайдовчиси: исми ва битта ҳужжат расми (эга, 26.12). Қолгани пастдаги тугмалар билан мавзуга юборилади
    const x = carDriver(D, id, T), all = x ? drvDocs(D, x.d) : [], f = all.length ? [pick(all)] : [];
    const rows = [...(x ? [[{ text: "📂 Ҳамма ҳужжатлари", callback_data: "gp:s:a" }]] : []), [{ text: "🚖 Автопарк ҳайдовчилари", callback_data: "gp:s:f" }], [{ text: "🗂 Чиқиб кетган ҳайдовчилар", callback_data: "gp:s:o" }]];
    const ph = x ? phoneLine(D.drivers[x.d].phone) : "";
    const who = x ? [`${x.on ? "🟢" : "▫️"} <b>${esc(D.drivers[x.d].name || "—")}</b>`, ...(ph ? [ph] : []), ...(x.on ? [since(D, id, T)] : ["Ҳозир ижарада эмас, бу охирги ҳайдовчиси.", ...worked(D, x.d, T)]), all.length ? `📎 Ҳужжатлари: ${all.length} та` : "Ҳужжати ҳали йўқ."] : ["Ҳали ижарага берилмаган."];
    return { files: f, rows, more: [], play: [], text: clip([`<b>${h("🪪 Ҳайдовчи ҳужжатлари")}</b>`, ""], [...who, "", SENT_NOTE]) };
  }
  return { files: [], ...money(`<b>${h("💸 Харажатлар")}</b>`, "Харажат", ops.filter((o) => o.kind === "out"), outItem, T, true) };
}
// Иловадаги UTILS, rp-bot даги UTIL ва UTIL_F билан бир хил
export const UTIL:Record<string,string> = { svet: "Свет", gaz: "Газ", suv: "Сув", chiq: "Чиқинди", issiq: "Иссиқлик", oth: "Бошқа коммунал", nalog: "Солиқ" };
const UTIL_F:Record<string,string> = { svet: "accSvet", gaz: "accGaz", suv: "accSuv", chiq: "accChiq", issiq: "accIssiq", nalog: "accNalog", oth: "accOth" };
export function homeView(D:Data, t:HomeTopic, n:number, T:string) {
  const h = (x:string) => `${x} · ${esc(t.name)}`, P:Row[] = t.rooms.map((id) => ({ ...D.properties[id], id })), pl = t.rooms.map((id) => "p:" + id), one = P.length === 1;
  const C = live(D, "contracts").filter((c) => t.rooms.includes(c.property)).sort((a, b) => String(b.start).localeCompare(String(a.start))), ids = new Set(C.map((c) => c.id));
  const room = (id:string) => one ? "" : (String(D.properties[id]?.name || "").match(/\d+$/) || [""])[0] + "-хона, ", ops = live(D, "ops");
  const on = (c:Row) => c.start <= T && (!c.end || c.end >= T);
  if (n === 0) { const a = P.map((p) => p.accNalog).find(Boolean); return filesView([`<b>${h("📄 Кадастр")}</b>`, "", a ? `Кадастр рақами: <code>${esc(a)}</code>` : "Кадастр рақами ёзилмаган.", ""], docs(D, pl, /^Кадастр/), T, "home"); }
  if (n === 1) {
    const files = docs(D, [...pl, ...C.map((c) => "c:" + c.id)], /^Шартнома/), I = C.map((c) => `${on(c) ? "🟢" : "▫️"} ${room(c.property)}<b>${esc(c!.tenant || "—")}</b>\n🗓 ${dmy(c.start)} дан${c.end ? " " + dmy(c.end) + " гача" : ""}\n💰 Ойига ${usd(c.rent)}`);
    const s = stack([`<b>${h("📝 Шартномалар")}</b>`, ""], [...I, ...files.map((f) => fileItem(f, T))], "Шартнома ҳали йўқ.", { more: false });
    return { ...s, files: files.map((f) => ({ ...f, cap: fileCap(f, T) })) };
  }
  if (n === 2) { const A = C.filter(on); return { files: [], ...stack([`<b>${h("👤 Ижарачилар")}</b>`, ""], A.map((c) => { const s = conState(D, c, T), ph = phoneLine(c.phone); return `${s.debt > 0 ? "🔴" : "🟢"} ${room(c.property)}<b>${esc(c!.tenant || "—")}</b>${ph ? "\n" + ph : ""}\n${s.debt > 0 ? `Қарзи <b>${usd(s!.debt)}</b>, ${s.days} кун кечикди` : s.next ? `Кейинги тўлов ${dmy(s.next)}, ${usd(s.left)}` : "Қарзи йўқ"}`; }), "Ҳозир ижарачи йўқ.") }; }
  if (n === 3) {
    const U = ops.filter((o) => o.kind === "out" && o.type === "Коммунал" && t.rooms.includes(o.property)), y = T.slice(0, 4);
    const rows = Object.entries(UTIL).map(([k, name]) => {
      const X = U.filter((o) => (o.util || "oth") === k && (k === "nalog" ? (o.year || String(o.date).slice(0, 4)) === y : String(o.date).startsWith(T.slice(0, 7)))), acc = P.map((p) => p[UTIL_F[k]]).find(Boolean);
      if (!X.length && !acc && k === "oth") return "";
      const part = k === "nalog" && X.length && X.every((o) => o.part);
      return `${X.length ? part ? "½" : "✅" : "▫️"} ${name}${k === "nalog" ? " " + y : ""}: ${X.length ? `<b>${num(total(X))} сўм</b>${part ? ", қисман" : ""}` : "тўланмаган"}${acc ? `\n№ ${esc(acc)}` : ""}`;
    }).filter(Boolean);
    return { files: [], ...stack([`<b>${h("💡 Коммунал")}</b>`, "Шу ой, солиқ йил бўйича", ""], rows, "") };
  }
  if (n === 4) {
    const X = ops.filter((o) => o.kind === "in" && o.type !== "Депозит" && (ids.has(o.contract) || t.rooms.includes(o.property))).sort(newest);
    return { files: [], ...stack([`<b>${h("💵 Тўловлар")}</b>`, ""], X.map((o) => { const c = C.find((c) => c.id === o.contract); return `${c && on(c) ? "🟢" : "🔵"} <b>${+o.usd > 0 ? usd(o.usd) : num(o.amount) + " сўм"}</b> · ${dmy(o.date)}\n👤 ${c ? room(c.property) + esc(c.tenant || "") : esc(o.note || "—")}`; }), "Тўлов ҳали йўқ.") };
  }
  if (n === 6) return other(h("📎 Бошқа ҳужжатлар"), docs(D, pl, OTHER_HOME), T, "home");
  if (n === 8) return noteView(D, pl, h("💬 Умумий суҳбат"));
  if (n === 7) return rcptView(h("🧾 Квитанциялар"), rcpts(D, t.key, pl), "Чек ҳали йўқ.");
  return { files: [], ...money(`<b>${h("💸 Харажатлар")}</b>`, "Харажат", ops.filter((o) => o.kind === "out" && o.type !== "Коммунал" && t.rooms.includes(o.property)), outItem, T, true) };
}

// ---- «Бугунги ҳолат», «Инвесторлар», «Аниқланмаган» ----
// Қайси машинанинг қайси ҳужжати ботга ташланмаган (файли бор-йўқлиги, муддати эмас). Ишончнома фақат ижарадаги машинадан сўралади (эга, 25.12)
const MUST:[string,RegExp][] = [["Техпаспорт", /^Техпаспорт/], ["Суғурта", /^(Суғурта|ОСАГО)/], ["Лицензия", /^Лицензия/], ["Ишончнома", /^Ишончнома/]];
export function missing(D:Data, T:string) {
  return live(D, "vehicles").map((v) => ({ v, no: MUST.filter(([k, re]) => (k !== "Ишончнома" || carState(D, v.id, T) === "rent") && !docs(D, ["v:" + v.id], re).length).map(([k]) => k) })).filter((x) => x.no.length);
}
export function nowText(D:Data, T:string, pend = 0) {
  const V = live(D, "vehicles"), n = (k:string) => V.filter((v) => carState(D, v.id, T) === k).length;
  const inc = live(D, "ops").filter((o) => o.kind === "in" && o.type !== "Депозит" && +o.amount > 0 && o.date === T);
  const A = [];
  for (const { v, x } of V.map((v) => ({ v, x: carRent(D, v.id, T) })).filter((q) => q.x?.debt! > 0).sort((a, b) => b.x!.debt - a.x!.debt)) A.push(`🔴 ${esc(carLabel(v))}: ${esc(drvName(D, x!.r))}, қарзи <b>${num(x!.debt)} сўм</b>`);
  for (const p of live(D, "properties")) { const c = conNow(D, p.id, T), s = c && conState(D, c, T); if (s?.debt! > 0) A.push(`🔴 ${esc(p.name)}: ${esc(c!.tenant || "—")}, қарзи <b>${usd(s!.debt)}</b>`); }
  for (const f of live(D, "fines").filter((f) => !f.paid && D.vehicles?.[f.vehicle])) A.push(`🚓 ${esc(carLabel(D.vehicles[f.vehicle]))}: жарима <b>${fineLine(f, T)}</b>`);
  for (const v of V.filter((v) => +v.oilKm && +v.mileage && v.oilKm - v.mileage <= 500)) A.push(`🛢 ${esc(carLabel(v))}: ${v.oilKm <= v.mileage ? "мой муддати ўтган" : `мойгача ${num(v.oilKm - v.mileage)} км`}`);
  for (const d of docList(D as unknown as Parameters<typeof docList>[0], T)) A.push(`📋 ${esc(d.name)}: ${esc(d.what)}, ${until(d.date, T)}`);
  const head = [`📈 <b>Бугунги ҳолат</b> · ${dmy(T)}`, "", `🚗 Ижарада <b>${n("rent")}</b> · Бўш <b>${n("free")}</b> · Сервисда <b>${n("fix")}</b>`, `💰 Бугун тушди: <b>${num(total(inc))} сўм</b>, ${inc.length} та тўлов`, ...(pend ? [`🟡 Тасдиқ кутаётган чек: <b>${pend} та</b>`] : []), ""];
  const M = missing(D, T), miss = M.length ? ["", `<b>📂 Ҳужжат файли йўқ (${M.length} та машина)</b>`, ...M.map((x) => `▫️ ${esc(carLabel(x.v))}: ${x.no.join(", ")}`), "Файлини машинанинг мавзусига ташланг, рўйхатдан ўзи чиқади."] : [];
  const room = 3800 - Math.min(1500, plain(miss.join("\n")).length);
  const out = [...head, A.length ? `<b>Эътибор керак (${A.length})</b>` : "✅ Эътибор керак бўлган нарса йўқ"]; let k = 0;
  for (const a of A) { if (plain([...out, a].join("\n")).length > room) break; out.push(a); k++; }
  if (k < A.length) out.push(`Яна ${A.length - k} та, иловада`);
  for (const x of miss) { if (plain([...out, x].join("\n")).length > 4000) break; out.push(x); }
  return out.join("\n");
}
export function invText(D:Data, T:string) {
  const P = live(D, "payouts"), out = ["💼 <b>Инвесторлар</b>", "Берилган пуллар, чеклари пастда.", ""];
  for (const i of live(D, "investors")) {
    const X = P.filter((p) => p.investor === i.id).sort(newest), M = X.filter((p) => String(p.date || "").startsWith(T.slice(0, 7)));
    out.push(`<b>${esc(i.name || "—")}</b>`, `Шу ой берилди: <b>${num(total(M))} сўм</b>`, ...X.slice(0, 8).map((p) => `${dm(p.date)} · ${num(p.amount)} сўм${p.reason || p.for ? " · " + esc(String(p.reason || p.for).slice(0, 60)) : ""}`), "");
  }
  return out.join("\n").trim();
}
export const UNK = "❓ <b>Аниқланмаган</b>\n\nБот қайси машина ёки уйники эканини аниқлай олмаган чек ва ҳужжатлар шу ерда туради. Аниқланса, бот уни ўз мавзусига ўзи кўчиради.";

// ---- чек нусхаси ----
const KIND:Record<string,string> = { dav: "Давлат хизмати", not: "Нотариус / ишончнома", sug: "Суғурта", jar: "Жарима", qur: "Қурилиш моллари", kom: "Коммунал", bsh: "Бошқа тўлов", pul: "Инвесторга пул" };
const homeKey = (D:Data, pid:string) => topicsOf(D).find((t) => t.kind === "home" && t.rooms.includes(pid))?.key;
const carKey = (D:Data, id:string) => D.vehicles?.[id] && !D.vehicles[id].void ? "c:" + id : undefined;
// Чек қайси мавзуга тушади. Ишонч бўлмаса «Аниқланмаган».
export function rcptKey(D:Data, r:Receipt) {
  const [k, ...rest] = String(r.contract_id || "").split(":"), id = rest.join(":"), kd = r.flags?.kind;
  const key = k === "r" ? carKey(D, D.rentals?.[id]?.vehicle) : k === "c" ? homeKey(D, D.contracts?.[id]?.property) : k === "apt" ? homeKey(D, id)
    : k === "fine" ? carKey(D, D.fines?.[id]?.vehicle) : k === "car" ? carKey(D, id)
    : k === "payout" ? (r.status === "approved" || (kd || "pul") === "pul" ? "inv" : undefined) : undefined;
  return key || "unk";
}
// Тасдиқланган чекнинг ҳисобдаги ёзувлари; ҳаммаси бекор қилинган бўлса, чек ҳам «бекор қилинган» кўринади
const rcptOps = (D:Data, id:string) => [...Object.entries(D.ops || {}), ...Object.entries(D.payouts || {})].filter(([k, o]) => o.receipt === id || k === "rc_" + id || k.startsWith("rc_" + id + "_") || k === "kx_" + id || k.startsWith("kx_" + id + "_") || k === "cx_" + id || k === "po_" + id).map(([, o]) => o);
export const STAT = { wait: "🟡 <b>Тасдиқ кутилмоқда</b>\nҲали ҳисобга қўшилмади", ok: "🟢 <b>Тасдиқланди</b>\nҲисобга ёзилди", no: "🔴 <b>Рад этилди</b>\nҲисобга ёзилмади", err: "⚠️ <b>Текшириш керак</b>\nҲали ҳисобга қўшилмади", void: "⚪ <b>Бекор қилинган</b>\nҲисобдан олинган" };
export function rcptState(D:Data, r:Receipt) {
  if (r.status === "approved") { const O = rcptOps(D, r.id); return O.length && O.every((o) => o.void) ? "void" : "ok"; }
  return r.status === "rejected" ? "no" : r.status === "error" ? "err" : "wait";
}
export function rcptText(D:Data, r:Receipt, who:string = "") {
  const [k, ...rest] = String(r.contract_id || "").split(":"), id = rest.join(":"), f = (r.flags || {}) as Flags;
  const v = k === "r" ? D.vehicles?.[D.rentals?.[id]?.vehicle] : k === "fine" ? D.vehicles?.[D.fines?.[id]?.vehicle] : k === "car" ? D.vehicles?.[id] : null;
  const p = k === "c" ? D.properties?.[D.contracts?.[id]?.property] : k === "apt" ? D.properties?.[id] : null;
  const title = k === "r" ? "💰 Ижара тўлови" : k === "c" ? "🏠 Квартира ижараси" : k === "apt" || f.kind === "kom" ? `💡 ${UTIL[f.util!] || "Коммунал"}${f.util === "nalog" && f.year ? " " + f.year : ""}` : k === "fine" ? "🚓 Жарима тўлови" : k === "car" ? `📄 ${KIND[f.kind!] || "Машина харажати"}` : (f.kind || "pul") === "pul" ? "💼 Инвесторга пул" : `🧾 ${KIND[f.kind!] || "Тўлов"}`;
  const by = who || (k === "r" ? drvName(D, D.rentals?.[id]) : k === "c" ? D.contracts?.[id]?.tenant : "");
  const amt = +r.amount > 0 ? (f.currency === "USD" ? usd(r.amount) : num(r.amount) + " сўм") : "";
  return clip([STAT[rcptState(D, r)], "", `<b>${title}</b>`], [amt ? `Сумма: <b>${amt}</b>` : "Сумма ўқилмади", `Сана: ${isD(r.paid_date) ? dmy(r.paid_date) : "ўқилмади"}${r.paid_time ? ", " + esc(String(r.paid_time).slice(0, 5)) : ""}`,
    ...(v ? [`Машина: ${esc(carLabel(v))}`] : p ? [`Уй: ${esc(k === "apt" ? houseName(p.name) : p.name)}`] : []), ...(f.note ? [`Изоҳ: ${esc(String(f.note).slice(0, 150))}`] : []), ...(by && by !== "—" ? [`Ташлаган: ${esc(by)}`] : [])]);
}
export const expText = (D:Data, x:Row, who:string = "") => clip([x.done === "ok" || x.done === "iv" ? D.ops?.["bx_" + x.id.slice(3)]?.void ? STAT.void : STAT.ok : STAT.wait, "", `<b>🧾 ${esc(x.type || "Харажат")}</b>`], [`Сумма: <b>${num(x.amount)} сўм</b>`, `Сана: ${dmy(x.date)}`, `Машина: ${esc(carLabel(D.vehicles?.[x.vehicle]))}`, ...(x.twin && !x.done ? [`⚠️ Шу сумма ${dmy(x.twin)} куни шу машинага аввал ёзилган. Такрор бўлса, «Бекор»ни босинг.`] : []), ...(x.done === "iv" ? ["💼 Инвестор тўлаган"] : []), ...(x.note ? [`Изоҳ: ${esc([...String(x.note)].slice(0, 600).join(""))}`] : []), ...(who ? [`Ташлаган: ${esc(who)}`] : [])]);
// Жарима: санага боғлиқ қолган кун ёзилмайди, шунда хабар ҳар куни қайта ўзгармайди
export function fineCopy(D:Data, f:Row) {
  const base = Math.round(+f.amount || 0), L = [`<b>🚓 Жарима</b>`, "", `Суммаси: <b>${num(base)} сўм</b>`, `Қарор санаси: ${dmy(f.date)}`, ...(f.driverName && !f.needsCheck ? [`Ҳайдовчи: ${esc(f.driverName)}`] : ["Ҳайдовчи аниқланмаган"])];
  if (f.paid) return ["🟢 <b>Тўланди</b>", "", ...L].join("\n");
  const a = fineNow(f, f.date || "2000-01-01");
  return ["🔴 <b>Тўланмаган</b>", "", ...L, ...(isD(f.date) ? ["", `${dm(a.last)} гача: <b>${num(a.pay)} сўм</b> (50%)`, `${dm(add(f.date, 29))} гача: <b>${num(fineNow(f, add(f.date, 20)).pay)} сўм</b> (70%)`, "Кейин: тўлиқ сумма"] : [])].join("\n");
}

// ---- архивга ташланган эски файл: қайси мавзу ва қандай ҳужжат ----
const LAT:Record<string,string> = { "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "У": "Y", "Х": "X" };
const normPlate = (s:unknown) => String(s || "").toUpperCase().replace(/[АВЕКМНОРСТУХ]/g, (c) => LAT[c]).replace(/[^A-Z0-9]/g, "");
export function keyFrom(D:Data, caption:string, ocr:string = "") {
  const T = topicsOf(D), cars = T.filter((t) => t.kind === "car"), full = normPlate(ocr + " " + caption);
  let hit = cars.filter((t) => { const p = normPlate(D.vehicles[t.id].plate); return p.length >= 7 && full.includes(p); });
  if (!hit.length) { const dg = [...String(caption).replace(/(?<![\p{L}\d])[-−–+]?\s?\d{1,3}(?:[ .,]\d{3})+(?!\d)/gu, " ").matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]); hit = cars.filter((t) => dg.includes(plateNum(D.vehicles[t.id].plate))); }
  const c = " " + lat(caption) + " ", H = T.filter((t) => t.kind === "home" && lat(houseName(t.name)).replace(/ki$|ka$/, "").length >= 4 && c.includes(" " + lat(houseName(t.name)).replace(/ki$|ka$/, "")));
  const all = [...hit, ...H];
  return all.length === 1 ? all[0].key : "";
}
// Гуруҳда олдиндан бор мавзунинг номи («Song Plus 260»): аввал рақами ёки уй номи, рақам ёзилмаган бўлса, шу номдаги ягона машина. Ишонч бўлмаса бўш: эгадан сўралади
export function topicKey(D:Data, name:string) {
  const k = keyFrom(D, name); if (k || /\d{3}/.test(name)) return k;
  const n = " " + lat(name) + " ", uy = topicsOf(D).filter((t) => t.kind === "home" && n.includes(" " + lat(houseName(t.name)) + " "));
  if (uy.length) return uy.length === 1 ? uy[0].key : "";
  const cut = (s:unknown) => lat(s).replace(/^(byd|chery|kia|hyundai|chevrolet|hongqi) /, "");
  const hit = topicsOf(D).filter((t) => t.kind === "car" && cut(D.vehicles[t.id].name).length >= 2 && n.includes(" " + cut(D.vehicles[t.id].name) + " "));
  return hit.length === 1 ? hit[0].key : "";
}
export function kindFrom(caption:string, ocr:string = "", home = false) {
  const c = lat(caption), t = lat(ocr);
  const by = (s:string) => /zakaz naryad/.test(s) ? "Сервис: заказ-наряд" : /(^| )tilxat/.test(s) ? "Тилхат" : /tex ?ko ?rik|texosmotr/.test(s) ? "Техкўрик" : /te[xh]\w* ?pas|transport vosita\w* qayd/.test(s) ? "Техпаспорт" : /sugurta|osago|strax|insuranc/.test(s) ? "Суғурта" : /ishonchnoma|doverennost/.test(s) ? "Ишончнома" : /javobgar|otvetstven/.test(s) ? "Жавобгарлик" : /kadastr/.test(s) ? "Кадастр" : /shartnoma|dogovor/.test(s) ? "Шартнома" : /litsenziya|liсenziya/.test(s) ? "Лицензия" : /jarima|shtraf/.test(s) ? "Штраф" : /(^| )(chek|kvitan|tolov|oplat)/.test(s) ? "Чек" : /(^| )(rasm|foto|photo)/.test(s) ? "Расм" : "";
  const k = by(c) || docType(ocr) || by(t) || (/uspeshno|muvaffaq|perevod|click|payme|paynet|summa/.test(t) ? "Чек" : "");
  return home && /^(Техпаспорт|Лицензия|Жавобгарлик|Тонировка)$/.test(k) ? "Ҳужжат" : k || "Ҳужжат";
}
// ID картанинг орқа томони: исми фақат пастки «ФАМИЛИЯ<<ИСМ» қаторида. Рўйхатдаги битта ҳайдовчига аниқ мос келсагина унга сақланади, бўлмаса ""
export const isIdBack = (ocr:string) => { const s = String(ocr || "").toUpperCase().replace(/[く«‹]/g, "<").replace(/\s/g, ""); return /I[UD]UZB[A-Z]{2}\d|PERSONALNUMBER/.test(s) && /[A-Z]{3,}<<[A-Z]{3,}/.test(s) && !/GIVENNAME|SURNAME/.test(s); };
export function idBackOf(D:Data, ocr:string) {
  const m = String(ocr || "").toUpperCase().replace(/[く«‹]/g, "<").replace(/[^\S\n]/g, "").match(/([A-Z]{3,})<<([A-Z]{3,})/); if (!m) return "";
  const hit = live(D, "drivers").filter((d) => { const w = lat(d.name).split(" "); return w.includes(m[1].toLowerCase()) && w.includes(m[2].toLowerCase()); });
  return hit.length === 1 ? "d:" + hit[0].id : "";
}
// Паспорт ёки ҳайдовчилик гувоҳномаси: машинага эмас, ҳайдовчига тегишли, уни эски йўл (rp-hook2) ўқийди
export const isPerson = (ocr:string, caption:string = "") => { const s = lat(ocr + " " + caption); return !/texnik|tex ?pas|transport vosita/.test(s) && /haydovchilik guvohnoma|voditelsk|driving licen|pasport passport|shaxs guvohnoma|identity card|guvohnoma prava/.test(s); };
