// Сервер томонидаги PDF (pdf-lib + Noto Sans): кунлик ҳисобот учун, браузерсиз.
import { PDFDocument, rgb, PDFFont, PDFPage } from "npm:pdf-lib@1.17.1";
import fontkit from "npm:@pdf-lib/fontkit@1.1.1";
// deno-lint-ignore no-explicit-any
type Doc = Record<string, any>;
const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const num = (n: number) => Math.round(+n || 0).toLocaleString("ru-RU").replace(/[\u00a0\u202f]/g, " ");
const dm = (d?: string) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : "—");
const W = 595, H = 842, M = 32;
export type Cell = string | { t: string; c?: string; b?: boolean };

export async function fetchFonts() {
  const base = "https://cdn.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/";
  const get = async (n: string) => new Uint8Array(await (await fetch(base + n)).arrayBuffer());
  const [r, b] = await Promise.all([get("NotoSans-Regular.ttf"), get("NotoSans-Bold.ttf")]);
  return { r, b };
}

// 01.01.2027: ойлик ҳисобот сервернинг 2 сониялик CPU чегарасидан ошиб тўхтаган эди. Энг оғир иш — матнни ҳарфларга териш (font.layout).
// Бир хил матн (сана, ҳафта куни, сарлавҳа) бир марта терилади. Натижа ўзгармайди: layout бир хил матнга доим бир хил жавоб беради.
const fontkitOnce = {
  // deno-lint-ignore no-explicit-any
  create(bytes: Uint8Array, name?: string): any {
    // deno-lint-ignore no-explicit-any
    const font: any = (fontkit as any).create(bytes, name), lay = font.layout.bind(font), seen = new Map<string, unknown>();
    // pdf-lib ҳарф кенглигини glyph.advanceWidth дан олади, ҳарфлар ўрнини силжитиш (GPOS) ҳисобини ишлатмайди: ўша ортиқча иш қилинмайди.
    const eng = font._layoutEngine?.engine, place = eng?.position?.bind(eng);
    // deno-lint-ignore no-explicit-any
    if (place) eng.position = (run: any) => (run.direction === "rtl" ? place(run) : { kern: true });
    font.layout = (t: string, ...rest: unknown[]) => { let run = seen.get(t); if (!run) { run = lay(t, ...rest); seen.set(t, run); } return run; };
    return font;
  },
};
// Устунга сиғадиган энг узун бош қисми. Илгари охиридан биттадан ҳарф қисқартириларди, энди ярмига бўлиб изланади, жавоби бир хил.
export const fitText = (t: string, max: number, width: (s: string) => number) => {
  if (t.length < 2 || width(t) <= max) return t;
  let lo = 1, hi = t.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (width(t.slice(0, m)) <= max) lo = m; else hi = m - 1; }
  return t.slice(0, lo);
};

export async function buildPdf(d: Doc, fb: { r: Uint8Array; b: Uint8Array }): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  // deno-lint-ignore no-explicit-any
  pdf.registerFontkit(fontkitOnce as any);
  const fr = await pdf.embedFont(fb.r, { subset: true }), fB = await pdf.embedFont(fb.b, { subset: true });
  let pg: PDFPage, y = 0, title = "", sub = "";
  const txt = (s: string, x: number, yy: number, size: number, f: PDFFont, c = "#0f172a", al: "l" | "r" | "c" = "l", w = 0) => {
    let t = String(s ?? "");
    if (w) t = fitText(t, w - 6, (q) => f.widthOfTextAtSize(q, size));
    const tw = f.widthOfTextAtSize(t, size);
    const px = al === "r" ? x + w - tw - 3 : al === "c" ? x + (w - tw) / 2 : x + 3;
    pg.drawText(t, { x: px, y: yy, size, font: f, color: hex(c) });
  };
  const newPage = (t: string, s: string) => {
    title = t; sub = s; pg = pdf.addPage([W, H]);
    pg.drawRectangle({ x: 0, y: H - 70, width: W, height: 70, color: hex("#0f172a") });
    pg.drawRectangle({ x: 0, y: H - 74, width: W, height: 4, color: hex("#f1a33c") });
    txt(t, M - 3, H - 34, 19, fB, "#ffffff"); txt(s, M - 3, H - 55, 10, fr, "#f1a33c");
    y = H - 92;
  };
  const cont = () => newPage(title, sub + " (давоми)");
  const need = (h: number) => { if (y - h < 40) cont(); };
  const h2 = (t: string) => { need(30); pg.drawRectangle({ x: M, y: y - 17, width: W - 2 * M, height: 20, color: hex("#fef3c7") }); txt(t, M + 3, y - 11, 11, fB); y -= 28; };
  const kpis = (a: { l: string; v: string; c: string; bg: string }[]) => {
    const w = (W - 2 * M - 8 * (a.length - 1)) / a.length;
    a.forEach((k, i) => { const x = M + i * (w + 8); pg.drawRectangle({ x, y: y - 44, width: w, height: 46, color: hex(k.bg) }); pg.drawRectangle({ x, y: y - 44, width: 4, height: 46, color: hex(k.c) }); txt(k.l, x + 6, y - 14, 8, fB, "#64748b"); txt(k.v, x + 6, y - 35, 15, fB, k.c); });
    y -= 56;
  };
  const table = (cols: { h: string; w: number; a?: "l" | "r" | "c" }[], rows: Cell[][]) => {
    const tw = cols.reduce((s, c) => s + c.w, 0), sc = (W - 2 * M) / tw, RH = 17;
    const head = () => { need(RH * 2); pg.drawRectangle({ x: M, y: y - RH + 3, width: W - 2 * M, height: RH, color: hex("#1e293b") }); let x = M; cols.forEach((c) => { txt(c.h, x, y - 9, 8.5, fB, "#ffffff", "c", c.w * sc); x += c.w * sc; }); y -= RH; };
    head();
    rows.forEach((r, i) => {
      if (y - RH < 40) { cont(); head(); }
      if (i % 2) pg.drawRectangle({ x: M, y: y - RH + 3, width: W - 2 * M, height: RH, color: hex("#f1f5f9") });
      let x = M; r.forEach((cell, j) => { const o = typeof cell === "string" ? { t: cell } : cell; txt(o.t, x, y - 9, 8.5, o.b ? fB : fr, o.c || "#0f172a", cols[j].a || "l", cols[j].w * sc); x += cols[j].w * sc; });
      y -= RH;
    });
    y -= 8;
  };
  const kv = (x: number, w: number, rows: [string, Cell][]) => {
    let yy = y; rows.forEach(([a, b], i) => { if (i % 2) pg.drawRectangle({ x, y: yy - 14, width: w, height: 16, color: hex("#f1f5f9") }); txt(a, x, yy - 8, 8.5, fr, "#64748b"); const o = typeof b === "string" ? { t: b } : b; txt(o.t, x + w * 0.5, yy - 8, 8.5, fB, o.c || "#0f172a", "l", w * 0.5); yy -= 16; });
    return yy;
  };
  const light = (s: string | undefined): Cell => {
    if (!s) return { t: "—", c: "#64748b" };
    const l = Math.round((Date.parse(s) - Date.parse(d.today)) / 864e5);
    return l < 0 ? { t: `• ${-l} кун ўтган`, c: "#dc2626", b: true } : l <= 14 ? { t: `• ${l} кун қолди`, c: "#ca8a04", b: true } : { t: `• ${l} кун`, c: "#16a34a", b: true };
  };
  const sg = (n: number): Cell => ({ t: (n < 0 ? "-" : "") + num(Math.abs(n)), c: n > 0 ? "#16a34a" : n < 0 ? "#dc2626" : "#64748b", b: true });
  const km = (v: Doc) => d.days.reduce((s: number, x: string) => s + (+v.kmLog?.[x] || 0), 0);
  const has = (v: Doc) => d.days.some((x: string) => v.kmLog?.[x] != null);

  const T = { inc: 0, out: 0, km: 0 }; d.vehicles.forEach((v: Doc) => { T.inc += v.inc; T.out += v.out; T.km += km(v); });
  const debt = d.debts.filter((x: Doc) => !x.u).reduce((s: number, x: Doc) => s + x.amt, 0), debtU = d.debts.filter((x: Doc) => x.u).reduce((s: number, x: Doc) => s + Math.round(x.amt * 100), 0) / 100, uT = (n: number) => "$ " + n.toLocaleString("ru-RU"); // квартира қарзи долларда
  newPage("Rent Manzul — Ҳисобот", `Давр: ${dm(d.from)} — ${dm(d.to)}  ·  1 $ = ${num(d.rate)} сўм`);
  kpis([{ l: "КИРИМ", v: num(T.inc), c: "#16a34a", bg: "#dcfce7" }, { l: "ЧИҚИМ", v: num(T.out), c: "#dc2626", bg: "#fee2e2" }, { l: "СОФ ФОЙДА", v: num(T.inc - T.out), c: "#2563eb", bg: "#dbeafe" }, { l: debtU ? "ҚАРЗДОРЛИК · УЙ " + uT(debtU) : "ҚАРЗДОРЛИК", v: num(debt), c: debt || debtU ? "#dc2626" : "#16a34a", bg: debt || debtU ? "#fee2e2" : "#dcfce7" }]);
  kpis([{ l: "АВТОЛАР", v: String(d.vehicles.length), c: "#1e293b", bg: "#f1f5f9" }, { l: "ИЖАРАДА", v: String(d.vehicles.filter((v: Doc) => v.busy).length), c: "#16a34a", bg: "#dcfce7" }, { l: "ЮРГАН МАСОФА (км)", v: d.vehicles.some(has) ? num(T.km) : "—", c: "#b45309", bg: "#fef3c7" }, { l: "КВАРТИРАЛАР", v: String(d.props), c: "#1e293b", bg: "#f1f5f9" }]);
  h2("Автолар хулосаси");
  table([{ h: "Авто", w: 110 }, { h: "Рақами", w: 80, a: "c" }, { h: "Ҳолат", w: 60, a: "c" }, { h: "Юрган, км", w: 60, a: "r" }, { h: "Даромад", w: 75, a: "r" }, { h: "Харажат", w: 75, a: "r" }, { h: "Соф", w: 75, a: "r" }, { h: "Пробег", w: 60, a: "r" }],
    d.vehicles.map((v: Doc) => [{ t: v.name, b: true }, v.plate, v.busy ? "Ижарада" : "Бўш", { t: has(v) ? num(km(v)) : "—", b: true }, num(v.inc), num(v.out), sg(v.inc - v.out), v.odo ? num(v.odo) : "—"]));
  for (const v of d.vehicles as Doc[]) {
    newPage(`${v.name} · ${v.plate}`, (v.busy ? "Ижарада" : "Бўш") + (v.driver ? "  ·  Ҳайдовчи: " + v.driver : ""));
    kpis([{ l: "ЮРГАН (давр)", v: has(v) ? num(km(v)) + " км" : "—", c: "#b45309", bg: "#fef3c7" }, { l: "ДАРОМАД", v: num(v.inc), c: "#16a34a", bg: "#dcfce7" }, { l: "ХАРАЖАТ", v: num(v.out), c: "#dc2626", bg: "#fee2e2" }, { l: "СОФ", v: num(v.inc - v.out), c: "#2563eb", bg: "#dbeafe" }]);
    const oilL = v.oilKm > 0 && v.odo > 0 ? v.oilKm - v.odo : null;
    const e1 = kv(M, 255, [["Умумий пробег (GPS)", v.odo ? num(v.odo) + " км" : "—"], ["Мой (км бўйича)", oilL == null ? "—" : oilL <= 0 ? { t: "• вақти ўтди", c: "#dc2626", b: true } : { t: `• ${num(oilL)} км қолди`, c: oilL <= 500 ? "#ca8a04" : "#16a34a", b: true }], ["Мой санаси", light(v.oilDate)], ["Суғурта", light(v.ins)], ["Жавобгарлик", light(v.lia)], ["Ишончнома", light(v.proxy)]]);
    const e2 = kv(M + 270, 255, [["Сотиб олинган нарх", v.buy ? num(v.buy) + " сўм" : "—"], ["Қўшимча сарф", num(v.capex) + " сўм"], ["Жами таннарх", v.cost ? num(v.cost) + " сўм" : "—"], ["Бутун даромад", num(v.incAll) + " сўм"], ["Бутун харажат", num(v.outAll) + " сўм"], ["Қопланиши", v.roi == null ? "—" : Math.round(v.roi * 100) + "%"]]);
    y = Math.min(e1, e2) - 10;
    h2("Кунлик масофа (GPS)");
    if (!has(v)) { txt("Бу даврда GPS маълумоти йўқ. Иловада «PDF ҳисобот» ёки «7 кунлик пробег» босилса, кунлик масофа шу ерда чиқади.", M, y - 8, 9, fr, "#64748b"); y -= 24; }
    else table([{ h: "Сана", w: 90 }, { h: "Ҳафта куни", w: 60, a: "c" }, { h: "Юрган, км", w: 80, a: "r" }], d.days.map((x: string) => [dm(x), ["Як", "Ду", "Се", "Чо", "Па", "Жу", "Ша"][new Date(x + "T00:00:00Z").getUTCDay()], { t: v.kmLog?.[x] != null ? num(v.kmLog[x]) : "–", b: true }]));
    h2(`Кирим-чиқимлар (${v.ops.length})`);
    if (!v.ops.length) { txt("Бу даврда ёзув йўқ.", M, y - 8, 9, fr, "#64748b"); y -= 20; }
    else table([{ h: "Сана", w: 65 }, { h: "Тоифа", w: 100 }, { h: "Сумма, сўм", w: 80, a: "r" }, { h: "Изоҳ", w: 270 }], v.ops.map((o: Doc) => [dm(o.date), (o.kind === "in" ? "+ " : "- ") + (o.type || ""), sg((o.kind === "in" && o.type !== "Депозит" ? 1 : -1) * (+o.amount || 0)), String(o.note || "")]));
  }
  newPage("Қарздорлик", "Тўланмаган ижаралар ва яқин муддатлар");
  if (d.debts.length) table([{ h: "Ижарачи", w: 120 }, { h: "Телефон", w: 90 }, { h: "Объект / авто", w: 130 }, { h: "Қарз", w: 80, a: "r" }, { h: "Кун", w: 40, a: "c" }], d.debts.map((x: Doc) => [{ t: x.who, b: true }, x.phone || "", x.what, { t: x.u ? uT(x.amt) : num(x.amt) + " сўм", c: "#dc2626", b: true }, String(x.days || "–")]));
  else { txt("Қарздор йўқ", M, y - 8, 11, fB, "#16a34a"); y -= 26; }
  if ((d.fines || []).length) {
    h2(`Тўланмаган штрафлар (${d.fines.length} та, ${num(d.fines.reduce((s: number, x: Doc) => s + x.amt, 0))} сўм)`);
    table([{ h: "Сана", w: 65 }, { h: "Авто", w: 120 }, { h: "Ҳайдовчи", w: 110 }, { h: "Қаерда", w: 140 }, { h: "Сумма, сўм", w: 80, a: "r" }], d.fines.map((x: Doc) => [dm(x.date), x.veh, x.who || "—", x.place, { t: num(x.amt), c: "#dc2626", b: true }]));
  }
  h2("Яқин муддатлар");
  if (d.alerts.length) table([{ h: "Нима", w: 120 }, { h: "Қайси", w: 140 }, { h: "Сана", w: 80, a: "c" }, { h: "Ҳолат", w: 100 }], d.alerts.map((a: Doc) => [a.what, a.who, dm(a.d), light(a.d)]));
  else { txt("Муддатлар киритилмаган.", M, y - 8, 9, fr, "#64748b"); }
  const pages = pdf.getPages();
  pages.forEach((p, i) => { p.drawLine({ start: { x: M, y: 28 }, end: { x: W - M, y: 28 }, thickness: 0.5, color: hex("#e2e8f0") }); p.drawText("Rent Manzul", { x: M, y: 16, size: 8, font: fr, color: hex("#64748b") }); p.drawText(`${i + 1} / ${pages.length}`, { x: W - M - 30, y: 16, size: 8, font: fr, color: hex("#64748b") }); p.drawText("Тайёрланган: " + dm(d.today), { x: W / 2 - 40, y: 16, size: 8, font: fr, color: hex("#64748b") }); });
  return await pdf.save();
}
