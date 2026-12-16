type Doc = Record<string, any>;
const RU_M: Record<string, string> = { января: "01", февраля: "02", марта: "03", апреля: "04", мая: "05", июня: "06", июля: "07", августа: "08", сентября: "09", октября: "10", ноября: "11", декабря: "12" };
const CYR2LAT: Record<string, string> = { "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "У": "Y", "Х": "X" };
const normPlate = (s: unknown) => String(s || "").toUpperCase().replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]).replace(/[^A-Z0-9]/g, "");
function parseFine(raw: string) {
  const t = String(raw || "").replace(/\s+/g, " ");
  if (!/Сумма штрафа|Постановлени|Номер инвойса|Госномер|жарима|jarima/i.test(t)) return null;
  const tl = t.toUpperCase().replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]);
  const pm = tl.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/) || tl.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/);
  if (!pm) return null;
  const plate = pm.slice(1).join("");
  const am = [...t.matchAll(/(?<!\d)(\d{1,3}(?: \d{3})+|\d{4,8}) ?(?:сум|сўм|so'm|som)/gi)].map((x) => +x[1].replace(/ /g, "")).filter((n) => n >= 1000);
  if (!am.length) return null;
  let date = "";
  const d1 = t.match(/(\d{1,2}) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря) (\d{4})/i);
  if (d1) date = `${d1[3]}-${RU_M[d1[2].toLowerCase()]}-${d1[1].padStart(2, "0")}`;
  else { const d2 = t.match(/(\d{2})\.(\d{2})\.(\d{4})/); if (d2) date = `${d2[3]}-${d2[2]}-${d2[1]}`; }
  const paid = /оплачено/i.test(t) && !/не оплачено|неоплачено/i.test(t);
  const ref = (t.match(/\b\d{14}\b/) || [""])[0];
  const art = (t.match(/(\d{3,4}, часть \d+)/) || ["", ""])[1];
  const desc = ((t.match(/Описание нарушения (.*?)(?: Подробнее|$)/i) || [])[1] || "").slice(0, 90);
  return { plate, amount: Math.max(...am), date, paid, ref, place: [art ? "ст. " + art : "", desc].filter(Boolean).join(": ") };
}

// Техпаспорт расмидан маълумот (иловадаги vdoc.js нинг нусхаси)
const BR = ["CHEVROLET", "DAEWOO", "RAVON", "KIA", "HYUNDAI", "TOYOTA", "LADA", "VAZ", "ISUZU", "BYD", "CHERY", "HAVAL", "JETOUR", "GEELY", "CHANGAN", "FORD", "HONDA", "NISSAN", "MERCEDES", "BMW", "AUDI", "VOLKSWAGEN", "LEXUS", "MAZDA", "MITSUBISHI", "RENAULT", "SKODA", "SUZUKI", "PEUGEOT", "OPEL", "TESLA", "JAC", "FAW", "GAZ", "UAZ", "LIFAN", "DONGFENG", "FOTON", "HOWO", "MAN", "SCANIA", "VOLVO", "HONGQI"];
const MODELS = ["NEXIA", "LACETTI", "GENTRA", "COBALT", "SPARK", "MATIZ", "DAMAS", "LABO", "TRACKER", "ONIX", "MALIBU", "EQUINOX", "TAHOE", "TRAVERSE", "CAPTIVA", "EPICA", "ORLANDO", "TRAILBLAZER", "MONZA", "ACCENT", "ELANTRA", "SONATA", "TUCSON", "CERATO", "RIO", "SPORTAGE", "CAMRY", "COROLLA", "GRANTA", "VESTA", "NIVA"];
const cap = (s: string) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_a, b, c) => b + c.toUpperCase());
// VIN: 17 белги (I, O, Q йўқ). OCR кўпинча O→0, I→1 хато қилади — тузатиб текширамиз
// v21: VIN назорат рақами (9-белги). Хитой (L...) ва Америка (1–5...) автоларида у шарт: мос келмаса VIN хато ўқилган ҳисобланади ва ёзилмайди.
const VIN_W = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const VIN_V = (c: string) => /\d/.test(c) ? +c : "12345678_12345_7_923456789"["ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(c)];
function vinCD(v: string) { let t = 0; for (let i = 0; i < 17; i++) t += +VIN_V(v[i]) * VIN_W[i]; const r = t % 11; return r === 10 ? "X" : String(r); }
const vinCDok = (v: string) => /^[A-HJ-NPR-Z0-9]{17}$/.test(v) && v[8] === vinCD(v);
const vinStrict = (v: string) => /^[L1-5]/.test(v);
function vinCands(upperFlat: string): string[] {
  const noSp = upperFlat.replace(/[^A-Z0-9 ]/g, " ");
  const digits = (x: string) => (x.match(/\d/g) || []).length;
  const out: string[] = [];
  for (const x of noSp.match(/[A-HJ-NPR-Z0-9]{17}/g) || []) if (/[A-Z]/.test(x) && digits(x) >= 4) out.push(x);
  for (const tk of noSp.match(/[A-Z0-9]{17}/g) || []) {
    if (digits(tk) < 4) continue; // оддий сўз (масалан «AVTOMOTOTRANSPORT») VIN эмас
    const f = tk.replace(/[OQ]/g, "0").replace(/I/g, "1");
    if (/[A-Z]/.test(f) && /\d/.test(f) && /^[A-HJ-NPR-Z0-9]{17}$/.test(f)) out.push(f);
  }
  return [...new Set(out)];
}
// Аввал назорат рақами тўғри келганини олади; қатъий (L, 1–5) VIN тўғри келмаса — ҳеч нарса қайтармайди
function findVin(upperFlat: string): string {
  const c = vinCands(upperFlat);
  return c.find(vinCDok) || c.find((x) => !vinStrict(x)) || "";
}
// VIN бор эди-ю, ишончли ўқилмадими
const vinUnclear = (upperFlat: string) => !findVin(upperFlat) && vinCands(upperFlat).length > 0;
// Карточкадаги VIN ҳақиқийми (17 белги ва камида 6 та рақам); эски хато ўқилган сўзлар ҳисобга олинмайди
// Шакли VIN га ўхшайдими (эски хато ўқилган сўзларни тозалаш учун; назорат рақамисиз)
const vinShape = (v: unknown) => { const x = String(v || "").toUpperCase(); return /^[A-HJ-NPR-Z0-9]{17}$/.test(x) && (x.match(/\d/g) || []).length >= 6; };
const vinOk = (v: unknown) => { const x = String(v || "").toUpperCase(); return /^[A-HJ-NPR-Z0-9]{17}$/.test(x) && (x.match(/\d/g) || []).length >= 6 && vinCDok(x); };
// «Byd Byd E2» → «Byd E2»
const dedupName = (n: unknown) => String(n || "").replace(/^(\S+)(\s+\1)+(?=\s|$)/i, "$1");
// Рақамланган қатор («4. …») ни матндан олади
function numLine(raw: string, n: number): string {
  const U = String(raw || "").toUpperCase().replace(/[‘’`´]/g, "'");
  const re = new RegExp("(?:^|\\n)[ \\t]*" + n + "[ \\t]?\\.[ \\t]*[-–]?[ \\t]*([^\\n]+)", "g");
  const out: string[] = [];
  for (const m of U.matchAll(re)) out.push(m[1].trim());
  return out.join("\u0001");
}
const cleanTxt = (s: string) => s.replace(/[^A-Z0-9' .\-"«»,]/g, " ").replace(/\s+/g, " ").trim();
const LABEL_RE = /MANZIL|ADDRESS|АДРЕС|RANGI|COLOUR|EGASI|OWNER|MODEL|DAVLAT|BERILGAN|STIR|JSH/;
function firstGood(raw: string, n: number, ok: (s: string) => boolean): string {
  for (const c of numLine(raw, n).split("\u0001")) { const s = cleanTxt(c); if (s && ok(s)) return s; }
  return "";
}
function parseVehicle(text: string) {
  const flat = String(text || "").toUpperCase().replace(/[‘’`´]/g, "'").replace(/\s+/g, " ");
  const out: Doc = {};
  let m = flat.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/);
  if (m) out.plate = `${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
  else { m = flat.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/); if (m) out.plate = `${m[1]} ${m[2]} ${m[3]}`; }
  const vn = findVin(flat); if (vn) { out.vin = vn; if (!vinCDok(vn)) out.vinWarn = true; } else if (vinUnclear(flat)) out.vinUnclear = true;
  const dated = flat.replace(/\d{1,2}[./-]\d{1,2}[./-]\d{4}/g, " ");
  const cy = new Date().getFullYear() + 1;
  const lab = dated.match(/(?:YILI|YIL|ГОД|ВЫПУСК\w*|ISHLAB\s*CHIQ\w*)\D{0,25}((?:19|20)\d{2})\b/);
  const any = [...dated.matchAll(/\b((?:19[89]\d|20[0-3]\d))\b/g)].map((x) => +x[1]).filter((y) => y <= cy);
  if (lab && +lab[1] <= cy) out.year = +lab[1]; else if (any.length) out.year = any[0];
  const toks = flat.replace(/[^A-Z0-9' -]/g, " ").split(/\s+/).filter(Boolean);
  const bi = toks.findIndex((t) => BR.includes(t));
  if (bi >= 0) {
    const rest: string[] = [];
    for (let j = bi + 1; j < toks.length && rest.length < 2; j++) { const t = toks[j]; if (t === toks[bi] && !rest.length) continue; if ((/^[A-Z][A-Z0-9-]{1,}$/.test(t) || /^\d{1,2}$/.test(t)) && !/^(DAVLAT|RAQAMI|MODEL|MARKA|RANGI|YILI)$/.test(t)) rest.push(t); else break; }
    out.name = cap([toks[bi], ...rest].join(" "));
  } else {
    const mi = toks.findIndex((t) => MODELS.includes(t));
    if (mi >= 0) out.name = cap(toks.slice(mi, mi + 2).filter((t, k) => k === 0 || /^[A-Z0-9-]{1,4}$/.test(t)).join(" "));
  }
  const rest2 = flat.replace(out.plate || "§", "").replace(out.vin || "§", "");
  const tp = rest2.match(/\b([A-Z]{2,3}) ?(\d{6,7})\b/); if (tp) out.techpass = tp[1] + " " + tp[2];
  const isDoc = /TEXPASPORT|TECHPASSPORT|ТЕХПАСПОРТ|ТЕХНИЧЕСКИЙ ПАСПОРТ|VIN|КУЗОВ|KUZOV|TRANSPORT VOSITASI/.test(flat) || /AVTOMOTOTRANSPORT|TRANSPORT VOSITAS|VEHICLE LICEN/.test(flat);
  // Тўлиқ маълумот: 2-модел, 3-ранги, 4-эгаси (Ф.И.Ш.), 5-манзил, 6-берилган/муддат, 8-ПИНФЛ/СТИР
  const mf = firstGood(text, 2, (s) => s.length >= 4 && !LABEL_RE.test(s) && !/^\d/.test(s)); if (mf) out.modelFull = mf;
  // Ном 2-қатордан (модель) олинади: марка такрорланмайди, бошқа қатордаги сўз (масалан вилоят номи) қўшилмайди
  if (mf) { const mt = mf.split(" "); const b2 = mt.findIndex((t) => BR.includes(t)); if (b2 >= 0) { const r2: string[] = []; for (const t of mt.slice(b2 + 1)) { if (r2.length >= 2) break; if (t === mt[b2] || t === "EV") continue; if (/^[A-Z][A-Z0-9-]{1,}$/.test(t) || /^\d{1,2}$/.test(t)) r2.push(t); else break; } out.name = cap([mt[b2], ...r2].join(" ")); } }
  const col = firstGood(text, 3, (s) => /^[A-Z' ]{3,30}$/.test(s) && !LABEL_RE.test(s)); if (col) out.color = cap(col);
  const own = firstGood(text, 4, (s) => s.length >= 5 && !LABEL_RE.test(s) && !/\d{2}\.\d{2}\.\d{4}/.test(s) && /[A-Z]{3}/.test(s)); if (own) out.owner = cap(own);
  const U5 = String(text || "").toUpperCase().replace(/[‘’`´]/g, "'");
  const a5 = U5.match(/(?:^|\n)[ \t]*5[ \t]?\.[ \t]*([\s\S]*?)(?=\n[ \t]*6[ \t]?\.|$)/);
  if (a5) { const ad = cleanTxt(a5[1].replace(/\n/g, " ")); if (ad.length >= 8 && !/MANZILI|ADDRESS|АДРЕС/.test(ad.slice(0, 12))) out.ownerAddress = cap(ad.slice(0, 160)); }
  const d6 = U5.match(/(?:^|\n)[ \t]*6[ \t]?\.[ \t]*(\d{2})[.,](\d{2})[.,](\d{4})[\s\S]{0,40}?(\d{2})[.,](\d{2})[.,](\d{4})/);
  if (d6) { out.techIssued = `${d6[3]}-${d6[2]}-${d6[1]}`; out.techUntil = `${d6[6]}-${d6[5]}-${d6[4]}`; }
  const pf = U5.match(/(?:^|\n)[ \t]*8[ \t]?\.[ \t]*(\d{9,14})/) || U5.match(/\b(\d{14})\b/); if (pf) out.ownerPinfl = pf[1];
  return out.plate && (out.vin || out.techpass || isDoc) && !/\d ?(СУМ|СЎМ|SO'M)\b/.test(flat) ? out : null;
}
// Техпаспортнинг орқа томони: рақам йўқ, лекин VIN / кузов / двигател матнлари бор
const BACK_RE = /KUZOV|SHASSI|DVIGATEL|НОМЕР КУЗОВА|НОМЕР ДВИГАТЕЛЯ|ISHLAB CH|ГОД ВЫПУСКА|ALOHIDA BELGILAR|YUKSIZ VAZNI|TO'LA VAZNI|MASS OF THE VEHICLE|ENGINE NUMBER/;
const backFlat = (raw: string) => String(raw || "").toUpperCase().replace(/[‘’`´]/g, "'").replace(/\s+/g, " ");
function looksBack(raw: string) { const f = backFlat(raw); return BACK_RE.test(f) && !/\d ?(СУМ|СЎМ|SO'M)\b/.test(f); }
function parseTechBack(raw: string) {
  const flat = backFlat(raw);
  if (!BACK_RE.test(flat)) return null;
  if (/\d ?(СУМ|СЎМ|SO'M)\b/.test(flat)) return null;
  const vin = findVin(flat); const vinBad = !vin && vinUnclear(flat);
  const tps = [...flat.matchAll(/\b([A-Z]{2,3}) ?(\d{6,7})\b/g)].filter((x) => x[0].replace(/ /g, "") !== vin);
  const tp = tps.find((x) => x[1].length === 3 && x[2].length === 7) || tps[0];
  const techpass = tp ? tp[1] + " " + tp[2] : "";
  const dated = flat.replace(/\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4}/g, " ");
  const cy = new Date().getFullYear() + 1;
  const ym = dated.match(/(?:^|\D)((?:19[89]\d|20[0-3]\d))(?=\D)/);
  if (!vin && !techpass) return null;
  const kg = (s: string) => { const x = s.match(/(\d[\d ]{2,6})[.,]\d{2}/) || s.match(/\b(\d{3,5})\b/); return x ? +x[1].replace(/ /g, "") : 0; };
  const typ = firstGood(raw, 10, (s) => /^[A-Z' ]{3,30}$/.test(s) && !LABEL_RE.test(s));
  const eng = firstGood(raw, 14, (s) => /^[A-Z0-9]{6,20}$/.test(s.replace(/ /g, "")) && /\d/.test(s)).replace(/ /g, "");
  const pow = firstGood(raw, 15, (s) => /^\d{2,4}$/.test(s));
  const fuel = firstGood(raw, 16, (s) => /^[A-Z' ]{3,20}$/.test(s));
  const seats = firstGood(raw, 17, (s) => /^\d{1,2}$/.test(s));
  const m12 = firstGood(raw, 12, (s) => kg(s) >= 500), m13 = firstGood(raw, 13, (s) => kg(s) >= 300);
  const yr9 = firstGood(raw, 9, (s) => /^(19[89]\d|20[0-3]\d)$/.test(s));
  const year = yr9 ? +yr9 : (ym && +ym[1] <= cy ? +ym[1] : 0);
  return { vin, vinBad, techpass, year, bodyType: typ ? cap(typ) : "", engine: eng, power: pow, fuel: fuel ? cap(fuel) : "", seats, massFull: m12 ? kg(m12) : 0, massEmpty: m13 ? kg(m13) : 0 };
}

// «Signal» дастури скриншоти: «244 кун Суғурта», «2216 кун Техкўрик», «Тонировка муддати ўтган» → кунни бугунга қўшиб санани ҳисоблайди
function parseSignal(raw: string) {
  const flat = String(raw || "").toUpperCase().replace(/[‘’`´ʻʼ]/g, "'").replace(/\s+/g, " ");
  const LB: [string, RegExp][] = [["insuranceUntil", /SUG'?URTA|SUG'?U?RTA/], ["inspectionUntil", /TEXKO'?RIK|TEXKORIK|TEXOSMOTR/], ["tintUntil", /TONIROVKA|TONIROVK|TONIROV/]];
  const found = LB.map(([k, re]) => ({ k, i: flat.search(re), re })).filter((x) => x.i >= 0);
  if (found.length < 2 || !/KUN|MUDDATI/.test(flat)) return null;
  const tl = flat.replace(/[АВЕКМНОРСТУХ]/g, (c) => CYR2LAT[c]);
  const pm = tl.match(/\b(\d{2}) ?([A-Z]) ?(\d{3}) ?([A-Z]{2})\b/) || tl.match(/\b(\d{2}) ?(\d{3}) ?([A-Z]{3})\b/);
  if (!pm) return null;
  const plate = pm.slice(1).join("");
  const res: Record<string, number | "exp"> = {};
  for (const f of found) {
    const a = flat.match(new RegExp("(\\d{1,5}) ?KUN\\s*" + f.re.source));
    if (a) { res[f.k] = +a[1]; continue; }
    if (new RegExp(f.re.source + "\\s*(?:MUDDATI|\\d{1,5} ?KUN)").test(flat)) { const b = flat.match(new RegExp(f.re.source + "\\s*(\\d{1,5}) ?KUN")); res[f.k] = b ? +b[1] : "exp"; }
  }
  const missing = found.filter((f) => !(f.k in res));
  if (missing.length) {
    const toks = [...flat.matchAll(/(\d{1,5}) ?KUN|MUDDATI O'?T?GAN/g)].map((x) => (x[1] ? +x[1] : "exp") as number | "exp");
    const ordered = [...found].sort((a, b) => a.i - b.i);
    if (toks.length === ordered.length) ordered.forEach((f, n) => { if (!(f.k in res)) res[f.k] = toks[n]; });
  }
  if (!Object.keys(res).length) return null;
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(res)) fields[k] = v === "exp" ? plusDays(-1) : plusDays(v);
  const veh = parseVehicle(raw) || {};
  const tp = tl.match(/\b([A-Z]{3}) ?(\d{7})\b/);
  return { plate, fields, expired: Object.entries(res).filter(([, v]) => v === "exp").map(([k]) => k), name: veh.name || "", techpass: tp ? tp[1] + " " + tp[2] : veh.techpass || "", year: veh.year };
}

// Суғурта / ОСАГО / техкўрик ҳужжати: тури, санаси ва муддатидан тугашини ўзи ҳисоблайди

export { parseVehicle, parseTechBack, normPlate, vinCDok, findVin, vinUnclear };
