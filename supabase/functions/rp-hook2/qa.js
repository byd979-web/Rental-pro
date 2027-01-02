// Ходимлар ботга оддий тилда савол беради (ўзбек кирилл/лотин, рус): «кеча 821 қанча пул берди», «260 бу ҳафта неча км юрди», «358 ни ким минаяпти», «ҳисобот».
// AI ишлатилмайди: машина, давр ва нима сўралганини қоидалар билан аниқлайди. Тушунмаса null қайтаради (хабар одатдагидек ботга ўтади).
// Қарз ҳисоби index.ts даги rtotal ва rentPayment билан (D.calc): бу файлда алоҳида формула йўқ.
const dueOf = (r, today) => r.from <= today && (r.daily || (r.to || r.end || "9") < today);
const debtOf = (r, D, ops, today) => D.calc.rtotal(r, today) - ops.reduce((s, o) => s + (o.rental === r.id && D.calc.rentPayment(o) ? +o.amount || 0 : 0), 0);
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
    report: /ҳисобот|хисобот|hisobot|отч[её]т|report/,
    help: /^(ёрдам|yordam|help|помощь|savol|савол|\?)$/,
};
function period(t, today) {
    const m = t.match(/(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2,4}))?/);
    if (m) {
        const y = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : today.slice(0, 4);
        const d = `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
        return { from: d, to: d, name: dm(d) };
    }
    if (/кечаги|(?<![a-zа-яёўқғҳ'])кеча(?![a-zа-яёўқғҳ'])|kecha|вчера/.test(t)) {
        const d = addD(today, -1);
        return { from: d, to: d, name: "кеча, " + dm(d) };
    }
    if (/ўтган ой|утган ой|o'tgan oy|otgan oy|прошл\w* месяц/.test(t)) {
        const [y, mo] = today.split("-").map(Number);
        const f = new Date(Date.UTC(y, mo - 2, 1)).toISOString().slice(0, 10), e = new Date(Date.UTC(y, mo - 1, 0)).toISOString().slice(0, 10);
        return { from: f, to: e, name: "ўтган ой" };
    }
    if (/ўтган ҳафта|утган хафта|o'tgan hafta|otgan hafta|прошл\w* недел/.test(t))
        return { from: addD(today, -13), to: addD(today, -7), name: "ўтган ҳафта" };
    if (/ҳафта|хафта|hafta|недел|7 кун|7 kun/.test(t))
        return { from: addD(today, -6), to: today, name: "охирги 7 кун" };
    if (/(?<![a-zа-яёўқғҳ'])ой(?![a-zа-яёўқғҳ'])|ойда|ойлик|(?<![a-zа-яёўқғҳ'])oy(?![a-zа-яёўқғҳ'])|oyda|oylik|месяц|30 кун|30 kun/.test(t))
        return { from: today.slice(0, 8) + "01", to: today, name: "шу ой" };
    if (/йил|yil|год/.test(t))
        return { from: today.slice(0, 5) + "01-01", to: today, name: "шу йил" };
    if (/ҳаммаси|хаммаси|hammasi|жами|jami|всего|бошидан|boshidan/.test(t))
        return { from: "2000-01-01", to: today, name: "бошидан бери" };
    if (/бугун|bugun|сегодня/.test(t))
        return { from: today, to: today, name: "бугун" };
    return null;
}
function findCars(t, V) {
    const out = [];
    const digits = [...t.matchAll(/(?<!\d)(\d{3})(?!\d)/g)].map((x) => x[1]);
    for (const v of V) {
        const pl = String(v.plate || "").replace(/\s/g, ""), pd = (pl.match(/\d{3}/g) || []);
        const nm = lo([v.name, v.brand, v.model].filter(Boolean).join(" "));
        if (digits.some((d) => pd.includes(d))) {
            out.push(v);
            continue;
        }
        const words = nm.split(/\s+/).filter((w) => w.length >= 4 && !/^(byd|авто)$/.test(w));
        if (words.some((w) => t.includes(w)))
            out.push(v);
    }
    return out;
}
export function answer(text, D, today) {
    const t = lo(text).trim();
    if (!t || t.startsWith("/") || t.length > 300)
        return null;
    const V = D.vehicles.filter((v) => !v.void);
    const vn = vname;
    if (R.help.test(t))
        return help();
    if (R.report.test(t) && !findCars(t, V).length)
        return report(D, V, period(t, today) || { from: addD(today, -1), to: addD(today, -1), name: "кеча, " + dm(addD(today, -1)) }, today);
    const cars = findCars(t, V);
    const has = (k) => R[k].test(t);
    const intents = ["money", "exp", "km", "who", "debt", "where", "oil"].filter(has);
    const isQ = /\?|қанча|канча|qancha|неча|necha|сколько|(?<![a-zа-яёўқғҳ'])ким(?![a-zа-яёўқғҳ'])|(?<![a-zа-яёўқғҳ'])kim(?![a-zа-яёўқғҳ'])|кто|қаерда|qayerda|где|қандай|qanday|нима|nima/.test(t);
    if (!cars.length && !intents.length)
        return null;
    if (!cars.length && /(?<!\d)\d{3}(?!\d)/.test(t) && intents.length)
        return `«${t.match(/(?<!\d)(\d{3})(?!\d)/)[1]}» рақамли машина топилмади. Бор машиналар: ${V.map((v) => String(v.plate || "").replace(/\s/g, " ")).join(", ")}`;
    if (!cars.length && !isQ && !period(t, today))
        return null;
    if (cars.length && !intents.length && !isQ && t.replace(/\d|\s/g, "").length > 12)
        return null;
    const P = period(t, today);
    const rentals = D.rentals.filter((r) => !r.void), ops = D.ops.filter((o) => !o.void);
    const ropen = (r) => (r.daily ? !r.end : (r.to || r.end || "9") >= today);
    const rv = Object.fromEntries(rentals.map((r) => [r.id, r.vehicle]));
    const opCar = (o) => o.vehicle || rv[o.rental] || "";
    const isIn = (o) => o.kind === "in" && o.type !== "Депозит";
    const inP = (o, p) => o.date >= p.from && o.date <= p.to;
    const L = [];
    const list = cars.length ? cars : null;
    let want = intents.length ? intents : (cars.length ? ["sum"] : []);
    if (!cars.length && want.includes("debt"))
        want = want.filter((w) => w !== "who");
    if (!list) {
        // умумий савол: бутун бизнес бўйича
        const p = P || { from: today, to: today, name: "бугун" };
        if (want.includes("money") || want.includes("exp")) {
            const I = ops.filter((o) => isIn(o) && inP(o, p)), O = ops.filter((o) => o.kind === "out" && !o.capex && inP(o, p));
            const ic = I.filter((o) => opCar(o)), ia = I.filter((o) => o.contract);
            L.push(`📊 <b>${p.name}</b>`, `Кирим: <b>${num(sumA(I))}</b> сўм (авто ${num(sumA(ic))}, квартира ${num(sumA(ia))})`, `Харажат: <b>${num(sumA(O))}</b> сўм`, `Соф: <b>${num(sumA(I) - sumA(O))}</b> сўм`);
            const cx = sumA(ops.filter((o) => o.kind === "out" && o.capex && inP(o, p)));
            if (cx)
                L.push(`Машина таннархига қўшилган (харажатга кирмаган): ${num(cx)} сўм`);
            const byCar = {};
            for (const o of ic)
                byCar[opCar(o)] = (byCar[opCar(o)] || 0) + (+o.amount || 0);
            const top = Object.entries(byCar).sort((a, b) => b[1] - a[1]);
            if (top.length) {
                L.push("", "Машиналар бўйича:");
                for (const [id, s] of top) {
                    const v = V.find((x) => x.id === id);
                    L.push(`• ${v ? vn(v) : id}: ${num(s)}`);
                }
            }
        }
        if (want.includes("km")) {
            const p2 = P || { from: addD(today, -1), to: addD(today, -1), name: "кеча" };
            L.push(L.length ? "" : "", `🛣 <b>Юрган масофа, ${p2.name}</b>`);
            for (const v of V) {
                const k = kmSum(v, p2);
                L.push(`• ${vn(v)}: ${k == null ? "GPS маълумоти йўқ" : num(k) + " км"}`);
            }
        }
        if (want.includes("who")) {
            L.push(L.length ? "" : "", "🚗 <b>Ким нимани минаяпти</b>");
            for (const v of V) {
                const r = rentals.find((r) => r.vehicle === v.id && r.from <= today && ropen(r));
                L.push(`• ${vn(v)}: ${r ? `${r.tenant} (${dm(r.from)} дан)` : "бўш"}`);
            }
        }
        if (want.includes("debt")) {
            L.push(L.length ? "" : "", "❗ <b>Қарздорлар (авто)</b>");
            let any = false;
            let all = 0;
            for (const r of rentals.filter((r) => dueOf(r, today))) {
                const d = debtOf(r, D, ops, today);
                if (d > 0) {
                    any = true;
                    all += d;
                    const v = V.find((x) => x.id === r.vehicle);
                    L.push(`• ${r.tenant} (${v ? vn(v) : ""}): ${num(d)} сўм${ropen(r) ? "" : " · ижараси тугаган"}`);
                }
            }
            if (any)
                L.push(`Жами: <b>${num(all)}</b> сўм`);
            if (!any)
                L.push("Қарздор йўқ ✅");
        }
        return L.filter((x, i, a) => !(x === "" && (i === 0 || a[i - 1] === ""))).join("\n").trim() || null;
    }
    for (const v of list) {
        const r = rentals.find((r) => r.vehicle === v.id && r.from <= today && ropen(r));
        const vo = ops.filter((o) => opCar(o) === v.id);
        const B = [`🚗 <b>${vn(v)}</b>`];
        for (const w of want) {
            if (w === "money" || w === "sum") {
                const p = P || { from: today.slice(0, 8) + "01", to: today, name: "шу ой" };
                const I = vo.filter((o) => isIn(o) && inP(o, p));
                B.push(`💰 Тушум (${p.name}): <b>${num(sumA(I))}</b> сўм${I.length ? ` · ${I.length} та тўлов` : ""}`);
                if (w === "money" && I.length && I.length <= 8)
                    for (const o of I.sort((a, b) => a.date.localeCompare(b.date)))
                        B.push(`   ${dm(o.date)} — ${num(o.amount)}${o.method ? " (" + o.method + ")" : ""}`);
            }
            if (w === "exp" || w === "sum") {
                const p = P || { from: today.slice(0, 8) + "01", to: today, name: "шу ой" };
                const O = vo.filter((o) => o.kind === "out" && inP(o, p));
                if (w === "exp" || O.length)
                    B.push(`🧾 Харажат (${p.name}): <b>${num(sumA(O.filter((o) => !o.capex)))}</b> сўм${O.some((o) => o.capex) ? ` + таннархга ${num(sumA(O.filter((o) => o.capex)))}` : ""}`);
                if (w === "exp")
                    for (const o of O.sort((a, b) => a.date.localeCompare(b.date)).slice(-8))
                        B.push(`   ${dm(o.date)} — ${o.type || ""}: ${num(o.amount)}${o.note ? " · " + String(o.note).slice(0, 40) : ""}`);
            }
            if (w === "km" || w === "sum") {
                const p = P || { from: addD(today, -1), to: addD(today, -1), name: "кеча" };
                const k = kmSum(v, p);
                B.push(`🛣 Юрган (${p.name}): <b>${k == null ? "GPS маълумоти йўқ" : num(k) + " км"}</b>`);
                if (w === "km" && k != null && p.from !== p.to && p.to >= addD(p.from, 1) && Date.parse(p.to) - Date.parse(p.from) <= 13 * 864e5)
                    for (let d = p.from; d <= p.to; d = addD(d, 1))
                        if (v.kmLog?.[d] != null)
                            B.push(`   ${dm(d)} — ${num(v.kmLog[d])} км`);
                if (w === "km" && +v.mileage)
                    B.push(`Умумий пробег: ${num(v.mileage)} км`);
            }
            if (w === "who" || w === "sum")
                B.push(r ? `👤 Минаяпти: <b>${r.tenant}</b> · ${dm(r.from)} дан${r.daily ? ` · ${num(r.daily)} сўм/кун` : ""}${r.phone ? ` · ${r.phone}` : ""}` : "👤 Ҳозир бўш, ҳеч ким минмаяпти");
            if (w === "debt" || w === "sum") {
                if (r) {
                    const d = debtOf(r, D, ops, today);
                    B.push(d > 0 ? `❗ Қарзи: <b>${num(d)}</b> сўм` : `✅ Қарзи йўқ${d < 0 ? ` (олдиндан ${num(-d)})` : ""}`);
                }
                else if (w === "debt")
                    B.push("Ҳозир ижарада эмас.");
            }
            if (w === "oil" || w === "sum") {
                if (+v.oilKm && +v.mileage) {
                    const l = v.oilKm - v.mileage;
                    B.push(`🛢 Мойгача: ${l <= 0 ? `<b>${num(-l)} км ўтиб кетди</b>` : num(l) + " км қолди"}`);
                }
                else if (w === "oil")
                    B.push("🛢 Мой маълумоти киритилмаган.");
            }
            if (w === "where")
                B.push(v.gpsLat ? `📍 Охирги жойи (${v.gpsTime ? String(v.gpsTime).slice(0, 16).replace("T", " ") : "?"}): https://yandex.uz/maps/?pt=${v.gpsLon},${v.gpsLat}&z=16&l=map` : "📍 GPS жойи маълум эмас (иловада GPS ни янгиланг).");
        }
        L.push([...new Set(B)].join("\n"));
    }
    return L.join("\n\n");
    function kmSum(v, p) { let s = 0, any = false; for (let d = p.from; d <= p.to; d = addD(d, 1)) {
        if (v.kmLog?.[d] != null) {
            any = true;
            s += +v.kmLog[d] || 0;
        }
        if (d > today)
            break;
    } return any ? s : null; }
    function sumA(a) { return a.reduce((s, o) => s + (+o.amount || 0), 0); }
}
export function help() {
    return "🤖 <b>Менга шундай савол беринг:</b>\n• кеча 821 қанча пул берди\n• 260 бу ҳафта неча км юрди\n• 358 ни ким минаяпти\n• 332 қарзи қанча\n• 821 харажатлари шу ой\n• 260 қаерда\n• бугун қанча пул тушди\n• кеча ҳамма машиналар неча км юрди\n• ким қарздор\n• ҳисобот (ҳамма машиналар)\n\n🧾 Харажат чеки: расмни изоҳ билан юборинг, масалан «821 мой 350000».\n\nМашинани рақамининг 3 та сони билан ёзинг (821, 260…). Давр: бугун, кеча, ҳафта, ой, ўтган ой ёки сана (05.12).";
}
const DOCS = [["insuranceUntil", "Суғурта"], ["liabilityUntil", "Жавобгарлик"], ["inspectionUntil", "Техкўрик"], ["licenseUntil", "Лицензия"], ["proxyUntil", "Ишончнома"]];
function vname(v) {
    const n = (v.name || [v.brand, v.model].filter(Boolean).join(" ")).split(/\s+/).filter((w, i, a) => a.findIndex((x) => x.toLowerCase() === w.toLowerCase()) === i).join(" ");
    return `${n} ${v.plate || ""}`.trim();
}
function report(D, V, p, today) {
    const rentals = D.rentals.filter((r) => !r.void), ops = D.ops.filter((o) => !o.void), fines = (D.fines || []).filter((f) => !f.void && !f.paid);
    const ropen = (r) => (r.daily ? !r.end : (r.to || r.end || "9") >= today);
    const rv = Object.fromEntries(rentals.map((r) => [r.id, r.vehicle]));
    const opCar = (o) => o.vehicle || rv[o.rental] || "";
    const inP = (o) => o.date >= p.from && o.date <= p.to;
    const sumA = (a) => a.reduce((s, o) => s + (+o.amount || 0), 0);
    const kmSum = (v) => { let s = 0, any = false; for (let d = p.from; d <= p.to && d <= today; d = addD(d, 1))
        if (v.kmLog?.[d] != null) {
            any = true;
            s += +v.kmLog[d] || 0;
        } return any ? s : null; };
    let TI = 0, TO = 0, TK = 0, TD = 0, TC = 0, busy = 0;
    const L = [`📊 <b>ҲИСОБОТ · ${p.name}</b>`, `🚘 Машиналар: ${V.length} та`, ""];
    const warnAll = [];
    // Ижараси тугаган, лекин қарзи қолганлар ҳам жами қарзга киради (PDF даги жами билан бир хил).
    const left = rentals.filter((r) => dueOf(r, today) && !(ropen(r) && V.some((v) => v.id === r.vehicle))).reduce((s, r) => s + Math.max(0, debtOf(r, D, ops, today)), 0);
    for (const v of V) {
        const r = rentals.find((r) => r.vehicle === v.id && r.from <= today && ropen(r));
        const vo = ops.filter((o) => opCar(o) === v.id && inP(o));
        const inc = sumA(vo.filter((o) => o.kind === "in" && o.type !== "Депозит")), exp = sumA(vo.filter((o) => o.kind === "out" && !o.capex));
        const km = kmSum(v);
        const debt = r ? Math.max(0, debtOf(r, D, ops, today)) : 0;
        TI += inc;
        TO += exp;
        TK += km || 0;
        TD += debt;
        TC += sumA(vo.filter((o) => o.kind === "out" && o.capex));
        if (r)
            busy++;
        const W = [];
        if (+v.oilKm && +v.mileage) {
            const l = v.oilKm - v.mileage;
            if (l <= 0)
                W.push(`🛢 мой ${num(-l)} км ўтиб кетди`);
            else if (l <= 500)
                W.push(`🛢 мойгача ${num(l)} км`);
        }
        for (const [k, n] of DOCS)
            if (v[k]) {
                const d = Math.round((Date.parse(v[k]) - Date.parse(today)) / 864e5);
                if (d < 0)
                    W.push(`📄 ${n} муддати ўтган`);
                else if (d <= 15)
                    W.push(`📄 ${n} ${d} кунда тугайди`);
            }
        const vf = fines.filter((f) => f.vehicle === v.id);
        if (vf.length)
            W.push(`🚨 ${vf.length} та штраф, ${num(sumA(vf))} сўм`);
        L.push(`${r ? "🟢" : "⚪️"} <b>${vname(v)}</b>`);
        L.push(r ? `   👤 ${r.tenant}` : "   👤 бўш турибди");
        L.push(`   💰 ${num(inc)} сўм${exp ? `  ·  🧾 −${num(exp)}` : ""}  ·  🛣 ${km == null ? "GPS йўқ" : num(km) + " км"}`);
        if (debt > 0)
            L.push(`   ❗ қарзи ${num(debt)} сўм`);
        for (const w of W)
            L.push("   " + w);
        if (W.length)
            warnAll.push(v);
        L.push("");
    }
    L.push("━━━━━━━━━━━━━━", `💰 Кирим: <b>${num(TI)}</b> сўм`, `🧾 Харажат: <b>${num(TO)}</b> сўм`, `📈 Соф: <b>${num(TI - TO)}</b> сўм`, ...(TC ? [`🏷 Машина таннархига қўшилган (харажатга кирмаган): ${num(TC)} сўм`] : []), `🛣 Жами юрган: <b>${num(TK)}</b> км`, `🚗 Ижарада: ${busy}/${V.length}`, TD + left ? `❗ Жами қарз: <b>${num(TD + left)}</b> сўм${left ? ` (шундан ижараси тугаганларники ${num(left)})` : ""}` : "✅ Қарз йўқ");
    if (warnAll.length)
        L.push(`⚠️ Эътибор керак: ${warnAll.length} та машина`);
    L.push("", "<i>Бошқа давр: «ҳисобот бугун», «ҳисобот ҳафта», «ҳисобот ой», «ҳисобот ўтган ой»</i>");
    return L.join("\n");
}
// Эрталабки огоҳлантириш: мой вақти, тугаётган/ўтган ҳужжатлар, эҳтиёт қисмлар, тўланмаган штрафлар. Ҳеч нарса бўлмаса null.
export function alerts(D, today) {
    const V = D.vehicles.filter((v) => !v.void), fines = (D.fines || []).filter((f) => !f.void && !f.paid);
    const red = [], yel = [];
    for (const v of V) {
        const n = vname(v);
        if (+v.oilKm && +v.mileage) {
            const l = v.oilKm - v.mileage;
            if (l <= 0)
                red.push(`🛢 ${n}: мой алмаштириш вақти <b>${num(-l)} км</b> ўтиб кетди`);
            else if (l <= 500)
                yel.push(`🛢 ${n}: мойгача ${num(l)} км қолди`);
        }
        for (const [k, t] of DOCS)
            if (v[k]) {
                const d = Math.round((Date.parse(v[k]) - Date.parse(today)) / 864e5);
                if (d < 0)
                    red.push(`📄 ${n}: ${t} муддати <b>${-d} кун</b> олдин тугаган (${dm(v[k])})`);
                else if (d <= 15)
                    yel.push(`📄 ${n}: ${t} ${d === 0 ? "бугун" : d + " кундан кейин"} тугайди (${dm(v[k])})`);
            }
        for (const p of Object.values(v.parts && typeof v.parts === "object" ? v.parts : {})) {
            if (!p || p.void)
                continue;
            const byKm = +p.everyKm && +v.mileage && +p.lastKm >= 0 ? (+p.lastKm || 0) + +p.everyKm - v.mileage : null;
            const byD = +p.everyDays && p.lastDate ? Math.round((Date.parse(p.lastDate) + p.everyDays * 864e5 - Date.parse(today)) / 864e5) : null;
            if ((byKm != null && byKm <= 0) || (byD != null && byD <= 0))
                red.push(`🔧 ${n}: ${p.name || "эҳтиёт қисм"} алмаштириш вақти келди`);
            else if ((byKm != null && byKm <= 500) || (byD != null && byD <= 14))
                yel.push(`🔧 ${n}: ${p.name || "эҳтиёт қисм"} яқинда алмаштирилади`);
        }
        const vf = fines.filter((f) => f.vehicle === v.id);
        if (vf.length)
            yel.push(`🚨 ${n}: ${vf.length} та тўланмаган штраф, ${num(vf.reduce((s, f) => s + (+f.amount || 0), 0))} сўм`);
    }
    if (!red.length && !yel.length)
        return null;
    const L = [`🔔 <b>Эрталабки назорат · ${dm(today)}</b>`];
    if (red.length)
        L.push("", "🔴 <b>Шошилинч</b>", ...red);
    if (yel.length)
        L.push("", "🟡 <b>Яқинда</b>", ...yel);
    L.push("", "<i>Тўлиқ ҳисобот учун ботга «ҳисобот» деб ёзинг.</i>");
    return L.join("\n");
}
