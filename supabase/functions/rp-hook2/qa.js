// Ходимлар ботга оддий тилда савол беради (ўзбек кирилл/лотин, рус): «кеча 821 қанча пул берди», «260 бу ҳафта неча км юрди», «358 ни ким минаяпти».
// AI ишлатилмайди: машина, давр ва нима сўралганини қоидалар билан аниқлайди. Тушунмаса null қайтаради (хабар одатдагидек ботга ўтади).
const lo = (s) => String(s || "").toLowerCase().replace(/[‘’ʻʼ`]/g, "'");
const num = (n) => Math.round(+n || 0).toLocaleString("ru-RU").replace(/,/g, " ");
const dm = (d) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : "—");
const addD = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const R = {
  money: /пул|сўм|сум(?![a-zа-яёўқғҳ'])|so'm|(?<![a-zа-яёўқғҳ'])sum(?![a-zа-яёўқғҳ'])|pul|тўла|тула|to'la|tula|берди|berdi|бериб|кирим|kirim|даромад|daromad|тушди|tushdi|туш(ган|ди)|заплат|оплат|деньг|доход|выручк|приш/,
  exp: /харажат|xarajat|харж|xarj|расход|чиқим|чиким|chiqim|сарф|sarf|затрат/,
  km: /(?<![a-zа-яёўқғҳ'])км(?![a-zа-яёўқғҳ'])|(?<![a-zа-яёўқғҳ'])km(?![a-zа-яёўқғҳ'])|километр|kilometr|kilometer|юрди|yurdi|юрган|yurgan|пробег|probeg|probek|пробег|проехал|прошел|прошла|масофа|masofa/,
  who: /(?<![a-zа-яёўқғҳ'])ким(?![a-zа-яёўқғҳ'])|(?<![a-zа-яёўқғҳ'])kim(?![a-zа-яёўқғҳ'])|кто|кимда|kimda|мина|mina|миняпти|minyapti|ҳайдовчи|хайдовчи|haydovchi|водител|ижарачи|ijarachi|арендатор/,
  debt: /қарз|карз|qarz|долг|задолж/,
  where: /қаерда|каерда|qayerda|(?<![a-zа-яёўқғҳ'])где(?![a-zа-яёўқғҳ'])|жойлаш|joylash|локац|location/,
  oil: /(?<![a-zа-яёўқғҳ'])мой(?![a-zа-яёўқғҳ'])|(?<![a-zа-яёўқғҳ'])moy(?![a-zа-яёўқғҳ'])|масл|oil/,
  help: /^(ёрдам|yordam|help|помощь|savol|савол|\?)$/,
};
function period(t, today) {
  const m = t.match(/(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2,4}))?/);
  if (m) { const y = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : today.slice(0, 4); const d = `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; return { from: d, to: d, name: dm(d) }; }
  if (/кечаги|(?<![a-zа-яёўқғҳ'])кеча(?![a-zа-яёўқғҳ'])|kecha|вчера/.test(t)) { const d = addD(today, -1); return { from: d, to: d, name: "кеча, " + dm(d) }; }
  if (/ўтган ой|утган ой|o'tgan oy|otgan oy|прошл\w* месяц/.test(t)) { const [y, mo] = today.split("-").map(Number); const f = new Date(Date.UTC(y, mo - 2, 1)).toISOString().slice(0, 10), e = new Date(Date.UTC(y, mo - 1, 0)).toISOString().slice(0, 10); return { from: f, to: e, name: "ўтган ой" }; }
  if (/ўтган ҳафта|утган хафта|o'tgan hafta|otgan hafta|прошл\w* недел/.test(t)) return { from: addD(today, -13), to: addD(today, -7), name: "ўтган ҳафта" };
  if (/ҳафта|хафта|hafta|недел|7 кун|7 kun/.test(t)) return { from: addD(today, -6), to: today, name: "охирги 7 кун" };
  if (/(?<![a-zа-яёўқғҳ'])ой(?![a-zа-яёўқғҳ'])|ойда|ойлик|(?<![a-zа-яёўқғҳ'])oy(?![a-zа-яёўқғҳ'])|oyda|oylik|месяц|30 кун|30 kun/.test(t)) return { from: today.slice(0, 8) + "01", to: today, name: "шу ой" };
  if (/йил|yil|год/.test(t)) return { from: today.slice(0, 5) + "01-01", to: today, name: "шу йил" };
  if (/ҳаммаси|хаммаси|hammasi|жами|jami|всего|бошидан|boshidan/.test(t)) return { from: "2000-01-01", to: today, name: "бошидан бери" };
  if (/бугун|bugun|сегодня/.test(t)) return { from: today, to: today, name: "бугун" };
  return null;
}
function findCars(t, V) {
  const out = [];
  const digits = [...t.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]);
  for (const v of V) {
    const pl = String(v.plate || "").replace(/\s/g, ""), pd = (pl.match(/\d{3}/g) || []);
    const nm = lo([v.name, v.brand, v.model].filter(Boolean).join(" "));
    if (digits.some((d) => pd.includes(d))) { out.push(v); continue; }
    const words = nm.split(/\s+/).filter((w) => w.length >= 4 && !/^(byd|авто)$/.test(w));
    if (words.some((w) => t.includes(w))) out.push(v);
  }
  return out;
}
export function answer(text, D, today) {
  const t = lo(text).trim();
  if (!t || t.startsWith("/") || t.length > 300) return null;
  const V = D.vehicles.filter((v) => !v.void);
  const vn = (v) => `${[v.name || [v.brand, v.model].filter(Boolean).join(" ")].join("")} ${v.plate || ""}`.trim();
  if (R.help.test(t)) return help();
  const cars = findCars(t, V);
  const has = (k) => R[k].test(t);
  const intents = ["money", "exp", "km", "who", "debt", "where", "oil"].filter(has);
  const isQ = /\?|қанча|канча|qancha|неча|necha|сколько|(?<![a-zа-яёўқғҳ'])ким(?![a-zа-яёўқғҳ'])|(?<![a-zа-яёўқғҳ'])kim(?![a-zа-яёўқғҳ'])|кто|қаерда|qayerda|где|қандай|qanday|нима|nima/.test(t);
  if (!cars.length && !intents.length) return null;
  if (!cars.length && /(?<!\d)\d{3}(?!\d)/.test(t) && intents.length) return `«${t.match(/(?<!\d)(\d{3})(?!\d)/)[1]}» рақамли машина топилмади. Бор машиналар: ${V.map((v) => String(v.plate || "").replace(/\s/g, " ")).join(", ")}`;
  if (!cars.length && !isQ && !period(t, today)) return null;
  if (cars.length && !intents.length && !isQ && t.replace(/\d|\s/g, "").length > 12) return null;
  const P = period(t, today);
  const rentals = D.rentals.filter((r) => !r.void), ops = D.ops.filter((o) => !o.void);
  const ropen = (r) => (r.daily ? !r.end : (r.to || "9") >= today);
  const rtotal = (r) => { if (!r.daily) return +r.total || 0; if (r.from > today) return 0; const n = Math.round((Date.parse(r.end || today) - Date.parse(r.from)) / 864e5) + (r.end ? 0 : 1); const off = Math.floor(n / 30) * (+r.offDays || 0); return Math.max(1, n - off) * r.daily; };
  const rv = Object.fromEntries(rentals.map((r) => [r.id, r.vehicle]));
  const opCar = (o) => o.vehicle || rv[o.rental] || "";
  const isIn = (o) => o.kind === "in" && o.type !== "Депозит";
  const inP = (o, p) => o.date >= p.from && o.date <= p.to;
  const L = [];
  const list = cars.length ? cars : null;
  const want = intents.length ? intents : (cars.length ? ["sum"] : []);
  if (!list) {
    // умумий савол: бутун бизнес бўйича
    const p = P || { from: today, to: today, name: "бугун" };
    if (want.includes("money") || want.includes("exp")) {
      const I = ops.filter((o) => isIn(o) && inP(o, p)), O = ops.filter((o) => o.kind === "out" && !o.capex && inP(o, p));
      const ic = I.filter((o) => opCar(o)), ia = I.filter((o) => o.contract);
      L.push(`📊 <b>${p.name}</b>`, `Кирим: <b>${num(sumA(I))}</b> сўм (авто ${num(sumA(ic))}, квартира ${num(sumA(ia))})`, `Харажат: <b>${num(sumA(O))}</b> сўм`, `Соф: <b>${num(sumA(I) - sumA(O))}</b> сўм`);
      const byCar = {}; for (const o of ic) byCar[opCar(o)] = (byCar[opCar(o)] || 0) + (+o.amount || 0);
      const top = Object.entries(byCar).sort((a, b) => b[1] - a[1]);
      if (top.length) { L.push("", "Машиналар бўйича:"); for (const [id, s] of top) { const v = V.find((x) => x.id === id); L.push(`• ${v ? vn(v) : id}: ${num(s)}`); } }
    }
    if (want.includes("km")) {
      const p2 = P || { from: addD(today, -1), to: addD(today, -1), name: "кеча" };
      L.push(L.length ? "" : "", `🛣 <b>Юрган масофа, ${p2.name}</b>`);
      for (const v of V) { const k = kmSum(v, p2); L.push(`• ${vn(v)}: ${k == null ? "GPS маълумоти йўқ" : num(k) + " км"}`); }
    }
    if (want.includes("who")) { L.push(L.length ? "" : "", "🚗 <b>Ким нимани минаяпти</b>"); for (const v of V) { const r = rentals.find((r) => r.vehicle === v.id && r.from <= today && ropen(r)); L.push(`• ${vn(v)}: ${r ? `${r.tenant} (${dm(r.from)} дан)` : "бўш"}`); } }
    if (want.includes("debt")) {
      L.push(L.length ? "" : "", "❗ <b>Қарздорлар (авто)</b>"); let any = false;
      for (const r of rentals) { const paid = sumA(ops.filter((o) => o.rental === r.id)); const d = Math.max(0, rtotal(r) - paid); if (d > 0) { any = true; const v = V.find((x) => x.id === r.vehicle); L.push(`• ${r.tenant} (${v ? vn(v) : ""}): ${num(d)} сўм`); } }
      if (!any) L.push("Қарздор йўқ ✅");
    }
    return L.filter((x, i, a) => !(x === "" && (i === 0 || a[i - 1] === ""))).join("\n").trim() || null;
  }
  for (const v of list) {
    const r = rentals.find((r) => r.vehicle === v.id && r.from <= today && ropen(r));
    const vo = ops.filter((o) => opCar(o) === v.id);
    const B = [`🚗 <b>${vn(v)}</b>`];
    for (const w of want) {
      if (w === "money" || w === "sum") {
        const p = P || (w === "sum" ? { from: today.slice(0, 8) + "01", to: today, name: "шу ой" } : { from: today.slice(0, 8) + "01", to: today, name: "шу ой" });
        const I = vo.filter((o) => isIn(o) && inP(o, p));
        B.push(`💰 Тушум (${p.name}): <b>${num(sumA(I))}</b> сўм${I.length ? ` · ${I.length} та тўлов` : ""}`);
        if (w === "money" && I.length && I.length <= 8) for (const o of I.sort((a, b) => a.date.localeCompare(b.date))) B.push(`   ${dm(o.date)} — ${num(o.amount)}${o.method ? " (" + o.method + ")" : ""}`);
      }
      if (w === "exp" || w === "sum") {
        const p = P || { from: today.slice(0, 8) + "01", to: today, name: "шу ой" };
        const O = vo.filter((o) => o.kind === "out" && inP(o, p));
        if (w === "exp" || O.length) B.push(`🧾 Харажат (${p.name}): <b>${num(sumA(O.filter((o) => !o.capex)))}</b> сўм${O.some((o) => o.capex) ? ` + таннархга ${num(sumA(O.filter((o) => o.capex)))}` : ""}`);
        if (w === "exp") for (const o of O.sort((a, b) => a.date.localeCompare(b.date)).slice(-8)) B.push(`   ${dm(o.date)} — ${o.type || ""}: ${num(o.amount)}${o.note ? " · " + String(o.note).slice(0, 40) : ""}`);
      }
      if (w === "km" || w === "sum") {
        const p = P || { from: addD(today, -1), to: addD(today, -1), name: "кеча" };
        const k = kmSum(v, p);
        B.push(`🛣 Юрган (${p.name}): <b>${k == null ? "GPS маълумоти йўқ" : num(k) + " км"}</b>`);
        if (w === "km" && k != null && p.from !== p.to && p.to >= addD(p.from, 1) && Date.parse(p.to) - Date.parse(p.from) <= 13 * 864e5) for (let d = p.from; d <= p.to; d = addD(d, 1)) if (v.kmLog?.[d] != null) B.push(`   ${dm(d)} — ${num(v.kmLog[d])} км`);
        if (w === "km" && +v.mileage) B.push(`Умумий пробег: ${num(v.mileage)} км`);
      }
      if (w === "who" || w === "sum") B.push(r ? `👤 Минаяпти: <b>${r.tenant}</b> · ${dm(r.from)} дан${r.daily ? ` · ${num(r.daily)} сўм/кун` : ""}${r.phone ? ` · ${r.phone}` : ""}` : "👤 Ҳозир бўш, ҳеч ким минмаяпти");
      if (w === "debt" || w === "sum") { if (r) { const d = rtotal(r) - sumA(ops.filter((o) => o.rental === r.id)); B.push(d > 0 ? `❗ Қарзи: <b>${num(d)}</b> сўм` : `✅ Қарзи йўқ${d < 0 ? ` (олдиндан ${num(-d)})` : ""}`); } else if (w === "debt") B.push("Ҳозир ижарада эмас."); }
      if (w === "oil" || w === "sum") { if (+v.oilKm && +v.mileage) { const l = v.oilKm - v.mileage; B.push(`🛢 Мойгача: ${l <= 0 ? `<b>${num(-l)} км ўтиб кетди</b>` : num(l) + " км қолди"}`); } else if (w === "oil") B.push("🛢 Мой маълумоти киритилмаган."); }
      if (w === "where") B.push(v.gpsLat ? `📍 Охирги жойи (${v.gpsTime ? String(v.gpsTime).slice(0, 16).replace("T", " ") : "?"}): https://yandex.uz/maps/?pt=${v.gpsLon},${v.gpsLat}&z=16&l=map` : "📍 GPS жойи маълум эмас (иловада GPS ни янгиланг).");
    }
    L.push([...new Set(B)].join("\n"));
  }
  return L.join("\n\n");
  function kmSum(v, p) { let s = 0, any = false; for (let d = p.from; d <= p.to; d = addD(d, 1)) { if (v.kmLog?.[d] != null) { any = true; s += +v.kmLog[d] || 0; } if (d > today) break; } return any ? s : null; }
  function sumA(a) { return a.reduce((s, o) => s + (+o.amount || 0), 0); }
}
export function help() {
  return "🤖 <b>Менга шундай савол беринг:</b>\n• кеча 821 қанча пул берди\n• 260 бу ҳафта неча км юрди\n• 358 ни ким минаяпти\n• 332 қарзи қанча\n• 821 харажатлари шу ой\n• 260 қаерда\n• бугун қанча пул тушди\n• кеча ҳамма машиналар неча км юрди\n• ким қарздор\n\nМашинани рақамининг 3 та сони билан ёзинг (821, 260…). Давр: бугун, кеча, ҳафта, ой, ўтган ой ёки сана (05.12).";
}
