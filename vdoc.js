// Автомобиль ҳужжати (техпаспорт) расмидан маълумот ажратиш.
import { remoteText } from './mrz.js?v403';
const BR = ['CHEVROLET', 'DAEWOO', 'RAVON', 'KIA', 'HYUNDAI', 'TOYOTA', 'LADA', 'VAZ', 'ISUZU', 'BYD', 'CHERY', 'HAVAL', 'JETOUR', 'GEELY', 'CHANGAN', 'FORD', 'HONDA', 'NISSAN', 'MERCEDES', 'BMW', 'AUDI', 'VOLKSWAGEN', 'LEXUS', 'MAZDA', 'MITSUBISHI', 'RENAULT', 'SKODA', 'SUZUKI', 'PEUGEOT', 'OPEL', 'TESLA', 'JAC', 'FAW', 'GAZ', 'UAZ', 'LIFAN', 'DONGFENG', 'FOTON', 'HOWO', 'MAN', 'SCANIA', 'VOLVO'];
const MODELS = ['NEXIA', 'LACETTI', 'GENTRA', 'COBALT', 'SPARK', 'MATIZ', 'DAMAS', 'LABO', 'TRACKER', 'ONIX', 'MALIBU', 'EQUINOX', 'TAHOE', 'TRAVERSE', 'CAPTIVA', 'EPICA', 'ORLANDO', 'TRAILBLAZER', 'MONZA', 'ACCENT', 'ELANTRA', 'SONATA', 'TUCSON', 'CERATO', 'RIO', 'SPORTAGE', 'CAMRY', 'COROLLA', 'GRANTA', 'VESTA', 'NIVA'];
// VIN назорат рақами (9-белги). Хитой (L…) ва Шимолий Америка (1–5…) VIN ларида у мажбурий.
const VW = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], VV = (c) => /\d/.test(c) ? +c : +'12345678_12345_7_923456789'['ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(c)];
export const vinCD = (v) => { let t = 0; for (let i = 0; i < 17; i++)
    t += VV(v[i]) * VW[i]; const r = t % 11; return r === 10 ? 'X' : String(r); };
export const vinCDok = (v) => /^[A-HJ-NPR-Z0-9]{17}$/.test(v) && v[8] === vinCD(v);
const cap = (s) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (a, b, c) => b + c.toUpperCase());
function parseVehicleDocLegacy(text) {
    const T = String(text || '').toUpperCase().replace(/[‘’`´]/g, "'"), flat = T.replace(/\s+/g, ' ');
    const out = {};
    // давлат рақами
    let m = flat.match(/\b(\d{2})\s?([A-Z])\s?(\d{3})\s?([A-Z]{2})\b/);
    if (m)
        out.plate = `${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
    else {
        m = flat.match(/\b(\d{2})\s?(\d{3})\s?([A-Z]{3})\b/);
        if (m)
            out.plate = `${m[1]} ${m[2]} ${m[3]}`;
    }
    // VIN / кузов
    const noSp = flat.replace(/[^A-Z0-9 ]/g, ' ');
    {
        const r = (noSp.match(/[A-HJ-NPR-Z0-9]{17}/g) || []).filter(x => /[A-Z]/.test(x) && /\d/.test(x));
        const g = r.find(vinCDok) || r.find(x => !/^[L1-5]/.test(x));
        if (g)
            out.vin = g;
        else if (r.length)
            out.vinBad = true;
    }
    // йил (санадаги йилларни ҳисобга олмаймиз)
    const dated = flat.replace(/\d{1,2}[./-]\d{1,2}[./-]\d{4}/g, ' ');
    const cy = new Date().getFullYear() + 1;
    const lab = dated.match(/(?:YILI|YIL|ГОД|ВЫПУСК\w*|ISHLAB\s*CHIQ\w*)\D{0,25}((?:19|20)\d{2})\b/);
    const any = [...dated.matchAll(/\b((?:19[89]\d|20[0-3]\d))\b/g)].map(x => +x[1]).filter(y => y <= cy);
    if (lab && +lab[1] <= cy)
        out.year = +lab[1];
    else if (any.length)
        out.year = any[0];
    // марка ва модель
    const toks = flat.replace(/[^A-Z0-9' -]/g, ' ').split(/\s+/).filter(Boolean);
    const bi = toks.findIndex(t => BR.includes(t));
    if (bi >= 0) {
        const rest = [];
        for (let j = bi + 1; j < toks.length && rest.length < 2; j++) {
            const t = toks[j];
            if ((/^[A-Z][A-Z0-9-]{1,}$/.test(t) || /^\d{1,2}$/.test(t)) && !/^(DAVLAT|RAQAMI|MODEL|MARKA|RANGI|YILI)$/.test(t))
                rest.push(t);
            else
                break;
        }
        out.name = cap([toks[bi], ...rest].join(' '));
    }
    else {
        const mi = toks.findIndex(t => MODELS.includes(t));
        if (mi >= 0)
            out.name = cap(toks.slice(mi, mi + 2).filter((t, k) => k === 0 || /^[A-Z0-9-]{1,4}$/.test(t)).join(' '));
    }
    if (!out.name) {
        const mm = flat.match(/(?:MARKA|MODEL|RUSUM|МАРКА|МОДЕЛЬ)\w*\s*[:/-]?\s*([A-Z][A-Z0-9 -]{2,20})/);
        if (mm)
            out.name = cap(mm[1].trim());
    }
    // техпаспорт рақами
    const rest2 = flat.replace(out.plate || '§', '').replace(out.vin || '§', '');
    const tp = rest2.match(/\b([A-Z]{3})\s?(\d{7})\b/) || rest2.match(/\b([A-Z]{2})\s?(\d{7})\b/);
    if (tp)
        out.techpass = tp[1] + ' ' + tp[2];
    return out;
}
// The modern app owns parsing; older clients retain the same local fallback.
export function parseVehicleDoc(text) {
    const typed = typeof window !== 'undefined' && window.RPR && !window.RPR.off && window.RPR.vehicleDocument;
    return typed ? typed.parseVehicleDoc(text) : parseVehicleDocLegacy(text);
}
export async function scanVehicleDoc(file) {
    for (const rot of [0, 90, 270]) {
        const t = await remoteText(file, 0, 1800, rot);
        if (t === null)
            throw new Error('Сервер билан боғланиб бўлмади');
        const r = parseVehicleDoc(t);
        if (r.plate || r.vin || r.name)
            return { ...r, raw: t };
    }
    return null;
}
// Lazy type=module bridge works in both normal and compiled legacy pages.
if (typeof window !== "undefined")
    window.RPVehicleDoc = { scanVehicleDoc };
