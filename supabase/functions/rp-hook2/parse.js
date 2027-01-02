// Ҳайдовчи ҳужжатини таниш (паспорт / ID карта / ҳайдовчилик гувоҳномаси олди ва орқа томони). Тоза JS: Deno ва Node иккаласида ишлайди.
export const VEHICLE_RE = /TRANSPORT VOSITASI|VEHICLE LICEN|DAVLAT RAQAM|STATE NUMBER|KUZOV|SHASSI|DVIGATEL|TEXPASPORT|ТЕХПАСПОРТ|ГОС\. ?НОМЕР|SUG'?URTA|СТРАХОВ|ПОЛИС|JARIMA|ЖАРИМА|ШТРАФ|SAFE ?ROAD|LITSENZIYA VARAQASI|ЛИЦЕНЗИОННАЯ КАРТОЧКА|YEAR OF MANUFACTURE|ISHLAB CHIQARILGAN/;
const MONEY_RE = /\d ?(СУМ|СЎМ|SO'M|SUM|UZS)\b|СУММА|SUMMA|КОМИССИЯ|PEREVOD|ПЕРЕВОД|ОПЛАТА|УСПЕШНО|P2P/;
const LAB = /ISM|FAMILIYA|FAMILYA|SURNAME|NAME|OTASI|PATRONYM|SANA|DATE|BIRTH|JINS|SEX|FUQARO|NATIONAL|CITIZEN|BERILGAN|AMAL|PASSPORT|PASPORT|PASPOR|KARTA|CARD|PLACE|JOYI|AUTHORITY|ISSUED|EXPIRY|VALID|NUMBER|RAQAM|SIGNATURE|IMZO|UZBEKISTAN|O'ZBEKISTON|RESPUBLIKA|REPUBLIC|VODITEL|HAYDOV|LICEN|DRIVING|CATEGORY|KATEGOR|MUDDAT|TUG|JSHSHIR|PINFL|MILLAT|TOMONIDAN|ФАМИЛИЯ|ИМЯ|ОТЧЕСТВО|ГРАЖДАН|ДАТА|ВОДИТЕЛ|УДОСТОВЕР/;
export const cap = (s) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_a, b, c) => b + c.toUpperCase());
const clean = (s) => s.replace(/[‘’`ʻ]/g, "'").replace(/[^A-Z' -]/g, " ").replace(/\s+/g, " ").trim();
const okName = (s) => /^[A-Z' -]{2,30}$/.test(s) && !LAB.test(s);
function afterLabel(lines, re, max = 6) {
    const i = lines.findIndex((l) => re.test(l));
    if (i < 0)
        return "";
    for (let k = i + 1; k <= i + max && k < lines.length; k++) {
        const l = clean(lines[k]);
        if (okName(l))
            return l;
    }
    return "";
}
function fieldNo(lines, n) {
    const re = new RegExp("^" + n + "(?:[ \\t]*[.)][ \\t]*|[ \\t]+(?=[A-Z'])|$)");
    const i = lines.findIndex((l) => re.test(l));
    if (i < 0)
        return [];
    const first = lines[i].replace(re, "").trim();
    const out = [];
    if (first)
        out.push(first);
    for (let k = i + 1; k < lines.length && out.length < 3; k++) {
        if (/^\d{1,2}[a-z]?([.) ]|$)/i.test(lines[k]))
            break;
        out.push(lines[k]);
    }
    return out;
}
// гувоҳнома олд томонидаги 9-майдон: фақат берилган тоифалар ёзилади («9. B, BE, C, CE»)
const CAT_RE = /^(A1|A|B1|B|BE|C1E|C1|CE|C|D1E|D1|DE|D|M|TM|TB)$/;
export function licCats(lines) {
    for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/^9\s*[.):]?\s*(.*)$/);
        if (!m)
            continue;
        let rest = m[1].trim() || (lines[i + 1] || "");
        rest = rest.split(/\s[-–—]\s|\bDL\b|\bDL(?=\d)|\d/)[0];
        const toks = rest.replace(/[.,;/]/g, " ").split(/\s+/).filter(Boolean);
        if (!toks.length || !toks.every((t) => CAT_RE.test(t)))
            continue;
        return [...new Set(toks)].join(", ");
    }
    return "";
}
// гувоҳнома олди: 8-майдон — доимий яшаш жойи, 4c — гувоҳномани берган идора
const HOME_STOP = /^9\b|^9[.):]|HAYDOVCH|VODITEL|ВОДИТЕЛ|DRIV|DRING|^DL ?\d|LICEN|RESPUBLIKASI|VILOYATI$|^<|^\d{1,2}[a-z]?[.)]\s/;
export function licHome(lines) {
    const i = lines.findIndex((l) => /^8\s*[.):]?(\s|$)/.test(l) && !/YASHASH|ПРОЖИВ|RESIDENCE/.test(l));
    if (i < 0)
        return "";
    const out = [];
    const first = lines[i].replace(/^8\s*[.):]?\s*/, "").trim();
    if (first)
        out.push(first);
    for (let k = i + 1; k < lines.length && out.length < 4; k++) {
        const l = lines[k];
        if (/^\d{1,3}\s+[A-Z]/.test(l) && !/^9\b/.test(l) && !/^[1-9]\s*[.)]/.test(l)) {
            out.push(l);
            continue;
        }
        if (HOME_STOP.test(l))
            break;
        out.push(l);
    }
    const v = out.join(" ").replace(/\s+/g, " ").replace(/[,\s]+$/, "").trim();
    return v.length >= 6 && /[A-Z]{3}/.test(v) ? cap(v) : "";
}
export function licIssuer(lines) {
    for (const l of lines) {
        const m = l.match(/^4\s*[CС]\s*[.):]?\s*(.+)$/);
        if (m && /[A-Z]{2}/.test(m[1]) && !/BERILGAN|ВЫДАН|ISSUING/.test(m[1]))
            return m[1].replace(/\(.*$/, "").replace(/\s+/g, " ").trim();
    }
    return "";
}
// паспорт / ID: «KIM TOMONIDAN BERILGAN» ёки «Berilgan joyi / Place of issue» дан кейинги қаторлар
const ISS_STOP = /ERKAK|AYOL|TUG.?ILGAN|SHAXSIY|SIGNATURE|IMZO|<|JINSI|SEX|SANA|DATE|AMAL|MILLAT|FUQARO|^\d|PINFL|JSHSHIR/;
export function idIssuer(lines) {
    const i = lines.findIndex((l) => /KIM TOMONIDAN|BERILGAN JOYI|PLACE OF (ISSUE|GIVEN)|КЕМ ВЫДАН|AUTHORITY/.test(l));
    if (i < 0)
        return "";
    const out = [];
    for (let k = i + 1; k < lines.length && out.length < 3; k++) {
        if (ISS_STOP.test(lines[k]))
            break;
        out.push(lines[k]);
    }
    const v = out.join(" ").replace(/\s+/g, " ").trim();
    return v.length >= 3 ? v : "";
}
const iso = (d, m, y) => `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
// caption: «паспорт», «гувоҳнома» ва ҳ.к. ёзилган бўлса — ҳужжат эканига ишора
export const CAP_HINT = /паспорт|passport|pasport|id ?карт|id ?kart|гувоҳнома|гувохнома|guvohnoma|prava|права|водител|haydovchi|ҳайдовчи|хайдовчи/i;
// v181: текширувлар. ЖШШИР 14 рақам, 1-рақами 3–6, 2–7 рақамлари туғилган сана (ККООЙЙ).
export function pinflOk(p, birth) {
    const x = String(p || "");
    if (!/^\d{14}$/.test(x) || !/^[3-6]/.test(x))
        return false;
    const dd = +x.slice(1, 3), mm = +x.slice(3, 5);
    if (dd < 1 || dd > 31 || mm < 1 || mm > 12)
        return false;
    if (birth && /^\d{4}-\d{2}-\d{2}$/.test(birth)) {
        const b = String(birth), cent = /^[34]/.test(x) ? "19" : "20";
        return x.slice(1, 7) === b.slice(8, 10) + b.slice(5, 7) + b.slice(2, 4) && b.slice(0, 2) === cent;
    }
    return true;
}
// MRZ назорат рақами (ICAO 9303: 7-3-1)
export function mrzDigit(str) {
    let t = 0;
    const W = [7, 3, 1];
    for (let i = 0; i < str.length; i++) {
        const c = str[i];
        const v = c === "<" ? 0 : /\d/.test(c) ? +c : /[A-Z]/.test(c) ? c.charCodeAt(0) - 55 : -1;
        if (v < 0)
            return -1;
        t += v * W[i % 3];
    }
    return t % 10;
}
// тақвимда бор санами (31.02, 37-кун ва ҳоказо ўтмайди)
export const realDate = (d, m, y) => { const D = new Date(Date.UTC(+y, +m - 1, +d)); return D.getUTCFullYear() === +y && D.getUTCMonth() === +m - 1 && D.getUTCDate() === +d; };
export function parseDriverDoc(raw, hint = false) {
    const U = String(raw || "").replace(/[く«‹]/g, "<").toUpperCase().replace(/[‘’`´ʻʼ]/g, "'");
    const flat = U.replace(/\s+/g, " ");
    if (!flat.trim())
        return null;
    if (VEHICLE_RE.test(flat))
        return null;
    if (MONEY_RE.test(flat) && !hint)
        return null;
    const lines = U.split(/\n/).map((l) => l.trim()).filter(Boolean);
    const mrzLines = lines.map((l) => l.replace(/\s/g, "")).filter((l) => /<</.test(l) || /^(P|I[A-Z]?|A[CD])<?UZB/.test(l) || (/^[A-Z0-9<]{28,44}$/.test(l) && /<{2,}|\d{6}[0-9<][MF<]\d{6}/.test(l)));
    const hasMrz = mrzLines.length > 0;
    const kindLic = /HAYDOVCHILIK|DRIVING LICEN|DRIVER'?S LICEN|ВОДИТЕЛЬСК|VODITELSK/.test(flat);
    // гувоҳноманинг орқа томони: майдон номлари бор, лекин исм-рақам йўқ
    const licBack = !kindLic && /(FAMILY NAME|GIVEN NAMES?|LICEN[CS]E NUMBER|НОМЕР УДОСТОВЕР|HAYDOVCHINING RASMI|ФОТО ВЛАДЕЛЬЦА|DATE OF ISSUE PER CATEGORY|PER CATEGORY|OWNER'S PHOTO|ISSUING AUTHOR)/.test(flat) && /(CATEGOR|TOIFA|TOLFA|TOLTS|KATEGOR|КАТЕГОР|LICEN[CS]E NUMBER|НОМЕР УДОСТОВЕР|OWNER'S PHOT)/.test(flat) && !/<</.test(flat);
    const kindId = !licBack && (hasMrz || /JSHSHIR|PINFL|ПИНФЛ|FUQAROLIGI|CITIZENSHIP|ГРАЖДАНСТВО|PASPORT|PASSPORT|ПАСПОРТ|ID ?KARTA|SHAXSNI TASDIQLOVCHI|SHAXS GUVOHNOMASI|PERSONAL NUMBER|DATE OF BIRTH|TUG'?ILGAN|FAMILIYASI|SURNAME/.test(flat));
    if (licBack) {
        const out = { kind: "licback" };
        const ser = flat.match(/\b([A-Z]{3}) ?(\d{7})\b/);
        if (ser)
            out.serial = ser[1] + ser[2];
        const dts = [...flat.matchAll(/(\d{2})[./-](\d{2})[./-](\d{4})/g)].filter((x) => realDate(x[1], x[2], x[3])).map((x) => iso(x[1], x[2], x[3])).filter((d) => +d.slice(0, 4) >= 1950 && +d.slice(0, 4) <= 2070).sort();
        // орқа томонда тоифалар санаси ҳам бор: энг кечки сана бугундан олдин бўлса, бу муддат эмас (тоифа санаси) — олинмайди
        const today = new Date().toISOString().slice(0, 10);
        if (dts.length && dts[dts.length - 1] >= today)
            out.until = dts[dts.length - 1];
        return out;
    }
    if (!kindLic && !kindId)
        return null;
    const out = { kind: kindLic ? "lic" : "id" };
    const pins = [...new Set([...flat.matchAll(/(?<!\d)(\d{14})(?!\d)/g)].map((x) => x[1]))];
    const nums = [...flat.matchAll(/\b([A-Z]{2}) ?(\d{7})\b/g)].map((x) => x[1] + " " + x[2]);
    const mrzJoin = mrzLines.join(" ").replace(/\s/g, "");
    const mrzNo0 = mrzJoin.match(/(?:^|[^A-Z])([A-Z]{2}\d{7})(\d)[A-Z]{3}\d{6}/) || mrzJoin.match(/(?:UZB|ID)([A-Z]{2}\d{7})(\d)/);
    const mrzNo = mrzNo0 && mrzDigit(mrzNo0[1]) === +mrzNo0[2] ? mrzNo0 : null; // назорат рақами тўғри келмаса MRZ рақами олинмайди
    const unclear = [];
    if (kindLic) {
        if (nums[0])
            out.license = nums[0];
        else {
            const f5 = fieldNo(lines, 5).join(" ").replace(/\s+/g, " ").match(/\b([A-Z]{2}) ?(\d{7})(?!\d)/);
            if (f5)
                out.license = f5[1] + " " + f5[2];
        }
    }
    else {
        if (mrzNo)
            out.mrzNo = mrzNo[1].slice(0, 2) + " " + mrzNo[1].slice(2);
        const p = mrzNo ? mrzNo[1].slice(0, 2) + " " + mrzNo[1].slice(2) : nums[0];
        if (p)
            out.passport = p;
    }
    let sur = "", giv = "", pat = "";
    for (const l of mrzLines) {
        const m = l.match(/^(?:P<[A-Z]{3})?([A-Z]{2,})<<([A-Z<]+?)<*$/);
        if (m) {
            sur = m[1];
            giv = m[2].replace(/</g, " ").trim();
            break;
        }
    }
    if (kindLic) {
        const f1 = fieldNo(lines, 1).map(clean).filter(okName), f2 = fieldNo(lines, 2).map(clean).filter(okName);
        if (!sur) {
            sur = f1[0] || "";
            giv = f2[0] || "";
        }
        pat = pat || f2[1] || "";
    }
    if (!pat)
        pat = afterLabel(lines, /OTASINING|PATRONYM|ОТЧЕСТВО|FATHER/);
    if (!sur) {
        sur = afterLabel(lines, /FAMILIYA|SURNAME|ФАМИЛИЯ/);
        giv = afterLabel(lines, /\bISMI?\b|GIVEN NAME|^ИМЯ/);
    }
    const name = [sur, giv, pat].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    if (name && /^[A-Z' -]{4,70}$/.test(name))
        out.name = cap(name);
    const dts = [];
    // Telegram скриншотининг ўз санаси («11.06.2025, 07:42») ҳужжат санаси эмас
    const doc = flat.replace(/\d{2}[./-]\d{2}[./-]\d{4},? ?\d{1,2}:\d{2}(?!\d)/g, " ");
    for (const x of doc.matchAll(/(\d{2})[./-](\d{2})[./-](\d{4})/g)) {
        const y = +x[3];
        if (y >= 1930 && y <= 2070 && realDate(x[1], x[2], x[3]))
            dts.push(iso(x[1], x[2], x[3]));
    }
    let mrzDates = null;
    for (const l of mrzLines) {
        const m = l.match(/(\d{6})(\d)[MF<](\d{6})(\d)/);
        const mm = m && mrzDigit(m[1]) === +m[2] && mrzDigit(m[3]) === +m[4] ? [m[0], m[1].slice(0, 2), m[1].slice(2, 4), m[1].slice(4, 6), m[3].slice(0, 2), m[3].slice(2, 4), m[3].slice(4, 6)] : null;
        if (mm && +mm[2] <= 12 && +mm[3] <= 31 && +mm[5] <= 12 && +mm[6] <= 31) {
            mrzDates = mm;
            break;
        }
    }
    if (mrzDates) {
        const yy = +mrzDates[1], by = yy > (new Date().getFullYear() % 100) ? 1900 + yy : 2000 + yy;
        out.birth = iso(mrzDates[3], mrzDates[2], String(by));
        out.until = iso(mrzDates[6], mrzDates[5], String(2000 + +mrzDates[4]));
    }
    const uniq = [...new Set(dts)].sort();
    if (!out.birth) {
        const b = uniq.find((d) => +d.slice(0, 4) <= new Date().getFullYear() - 16);
        if (b)
            out.birth = b;
    }
    if (out.birth) {
        const age = new Date().getFullYear() - +out.birth.slice(0, 4);
        if (age < 17 || age > 90) {
            delete out.birth;
            unclear.push("birth");
        }
    }
    const pin = pins.find((x) => pinflOk(x, out.birth));
    if (pin)
        out.pinfl = pin;
    else if (pins.length)
        unclear.push("pinfl");
    const rest = uniq.filter((d) => d !== out.birth);
    if (!out.until && rest.length)
        out.until = rest[rest.length - 1];
    const iss = rest.filter((d) => d !== out.until && d < (out.until || "9"));
    if (iss.length)
        out.issued = iss[iss.length - 1];
    if (kindLic) {
        const c = licCats(lines);
        if (c)
            out.cat = c;
        const h = licHome(lines);
        if (h)
            out.home = h;
        const ib = licIssuer(lines);
        if (ib)
            out.licIssuer = ib;
    }
    if (kindId) {
        const ib = idIssuer(lines);
        if (ib)
            out.issuedBy = ib;
    }
    if (kindId)
        out.side = hasMrz ? "mrz" : "front";
    if (out.issued && out.until && out.issued >= out.until) {
        delete out.issued;
    }
    if (mrzNo0 && !mrzNo && !out.passport)
        unclear.push("passport");
    if (unclear.length)
        out.unclear = unclear;
    const strong = (kindLic && (out.license || out.pinfl)) || (kindId && (out.passport || out.pinfl || hasMrz)) || (hint && (out.name || out.passport || out.license));
    return strong ? out : null;
}
