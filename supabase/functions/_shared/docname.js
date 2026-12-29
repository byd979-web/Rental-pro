// Файл номи ва изоҳи (эга, 29.12): «PDF'ни очмай туриб, қанақа ҳужжатлиги билиниши керак».
// Ном: тури, машина рақами (ёки ҳайдовчи, уй), сана: «Жарима_332_16.12.2026.pdf», «Ишончнома_808_26.01.2027 гача.pdf».
// Базадаги documents.name ўзгармайди (у «<тур>_<ҳажм>.<кенгайтма>»: такрорни ҳажм бўйича топиш шунга таянади).
const KIND = { "Штраф": "Жарима" };
export const kindName = (k) => KIND[String(k || "").trim()] || String(k || "").trim() || "Ҳужжат";
const isD = (d) => /^\d{4}-\d\d-\d\d/.test(String(d || ""));
export const dmy = (d) => isD(d) ? `${String(d).slice(8, 10)}.${String(d).slice(5, 7)}.${String(d).slice(0, 4)}` : "";
export const plate3 = (p) => (String(p || "").replace(/[^A-Za-z0-9]/g, "").replace(/^\d\d/, "").match(/\d{3}/) || [""])[0];
// link: «v:<машина>», «d:<ҳайдовчи>», «p:<уй>». D: { vehicles, drivers, properties } (id → ёзув)
export function placeOf(D, link) {
  const [t, id] = String(link || "").split(":");
  if (t === "v") { const v = D?.vehicles?.[id]; return v ? plate3(v.plate) || String(v.name || "").trim() : ""; }
  if (t === "d") return String(D?.drivers?.[id]?.name || "").trim();
  if (t === "p") return String(D?.properties?.[id]?.name || "").trim();
  return "";
}
// Қайси сана: жарима — қарор санаси (on), муддатли ҳужжат — «... гача», қолгани — сақланган кун
function when(x) {
  if (isD(x.on)) return { file: dmy(x.on), cap: `${dmy(x.on)} даги ${kindName(x.kind) === "Жарима" ? "жарима" : "ҳужжат"}` };
  if (isD(x.until)) return { file: `${dmy(x.until)} гача`, cap: `${dmy(x.until)} гача` };
  if (isD(x.date)) return { file: dmy(x.date), cap: dmy(x.date) };
  return { file: "", cap: "" };
}
const clean = (s) => String(s || "").replace(/[\\/:*?"<>|\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
export const extOf = (name, mime = "") => (String(name || "").match(/\.(pdf|jpe?g|png|webp|ogg|mp4)$/i)?.[1] || (/pdf/.test(mime) ? "pdf" : /png/.test(mime) ? "png" : /ogg/.test(mime) ? "ogg" : /mp4/.test(mime) ? "mp4" : "jpg")).toLowerCase();
// Ҳайдовчининг фамилияси ва исми (отасининг исми номга сиғмайди)
const short = (w) => clean(w).split(" ").slice(0, 2).join(" ");
// Жарима PDF'и учун: жариманинг ўзидан (сана тузатилган бўлса ҳам) қарор санаси, тури ва ўша куни ҳайдаган ҳайдовчи.
// d: documents ёзуви, F: fines (id → ёзув), Dr: drivers (id → ёзув)
export function fineOf(d, F, Dr) {
  if (!d?.ref || !F) return {};
  const f = F["f_" + d.ref] || Object.values(F).find((x) => x && x.ref === d.ref);
  if (!f || f.void) return {};
  return { on: f.date || d.on, vt: f.vtype || d.vt, who: f.needsCheck ? "" : String(f.driverName || Dr?.[f.driver]?.name || "") };
}
// x: { kind, place, date, until, on, vt (жарима тури), who (ҳайдовчи), ext }
export function docName(x) {
  const parts = [kindName(x.kind), x.place, when(x).file, x.vt, short(x.who)].map(clean).filter(Boolean);
  return parts.join("_").slice(0, 90) + "." + (x.ext || "jpg");
}
// Изоҳнинг биринчи қатори: «📄 Жарима PDF · 332 · 16.12.2026 даги жарима»
export function docCap(x) {
  return ["📄 " + kindName(x.kind) + (x.ext === "pdf" ? " PDF" : ""), clean(x.place), when(x).cap, clean(x.vt), clean(x.who)].filter(Boolean).join(" · ");
}
// Тур ўзгарганда базадаги ном ҳам ўзгаради, ҳажми ва кенгайтмаси қолади: «Ҳужжат_75922.pdf» → «Жавобгарлик_75922.pdf»
export function renameKind(name, kind) {
  const m = String(name || "").match(/_(\d+)\.(\w+)$/);
  return m && kind ? `${String(kind).replace(/[\\/]/g, " ")}_${m[1]}.${m[2]}` : name;
}
// Жарима тури (эга, 29.12: «qizil chiroq bo'lsa, qizil chiroq ... PDF faylni ochmay turib bilinishi kerak, qanaqa jarimaligi»).
// Қарордаги қоидабузарлик ёзувидан (лотин ёки кирилл, OCR хатолари билан). Тополмаса бўш.
const VT = [
  [/svetofor|светофор/i, "қизил чироқ"],
  [/[qg]arama\s*-?\s*[qg]arshi|қарама\s*-?\s*қарши|встречн/i, "қарама-қарши йўналиш"],
  [/xavfsizlik\s+kamar|хавфсизлик\s+камар|ремн[еяю]м?\s+безопасн/i, "хавфсизлик камари"],
  [/km\/?h\s*tezlik|tezlik\s+chegara|tezlikda\s+harakat|тезлик|скорост/i, "тезлик ошириш"],
  [/telefon|телефон/i, "телефон"],
  [/piyoda|пиёда|пешеход/i, "пиёда"],
  [/yaxlit\s+chiziq|chiziq|чизиқ|разметк/i, "йўл чизиғи"],
  [/to.?xta(sh|b)\s|тўхта|остановк|стоянк/i, "тўхташ қоидаси"],
  [/mast\s+holat|alkogol|маст|опьянен/i, "маст ҳолда"],
];
export function fineType(text) {
  const all = String(text || "").replace(/\s+/g, " ");
  // Қарорда қоидабузарлик «... transport vositasida <ёзув> O'zbekiston Respublikasi MJtKning ...» орасида: манзил, телефон каби бошқа сўзлар ҳисобга кирмасин
  const t = (all.match(/transport\s+vositasi(?:da|ni)\s+(.{0,220}?)\s*O.?zbekiston\s+Respublikasi/i) || [])[1] || all;
  const sp = t.match(/(\d{2,3})\s*km\/?h\s*tezlik\s+chegaralangan\s+joyda\s*(\d{2,3})\s*km/i);
  for (const [re, name] of VT) if (re.test(t)) return name === "тезлик ошириш" && sp ? `тезлик ${sp[2]} (${sp[1]} ўрнига)` : name;
  return "";
}
// «1284 moddasi» (128⁴) → «128⁴»: юқори индекс OCR'да оддий рақам бўлиб қолади
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export const article = (a) => { const s = String(a || ""); return /^1[23]\d\d$/.test(s) ? s.slice(0, 3) + SUP[s[3]] : s; };
