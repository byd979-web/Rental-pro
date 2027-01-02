// Rental Pro — паспорт / ID карта MRZ (икки ёки уч қаторли ICAO 9303) ўқувчи.
// Расмдан ўқилган матндан Ф.И.Ш., ҳужжат рақами, ЖШШИР, туғилган сана ва муддатни ажратиб олади. Назорат рақамлари текширилади.
const W = [7, 3, 1];
const val = (c) => c === '<' ? 0 : /[0-9]/.test(c) ? +c : c.charCodeAt(0) - 55;
export const check = (s) => [...s].reduce((a, c, i) => a + val(c) * W[i % 3], 0) % 10;
const fixDigits = (s) => s.replace(/O/g, '0').replace(/[IL]/g, '1').replace(/Z/g, '2').replace(/S/g, '5').replace(/B/g, '8').replace(/G/g, '6').replace(/Q/g, '0');
const fixAlpha = (s) => s.replace(/0/g, 'O').replace(/1/g, 'I').replace(/5/g, 'S').replace(/8/g, 'B').replace(/2/g, 'Z');
const okChk = (s, d) => String(check(fixDigits(s))) === fixDigits(d);
function ymd(s, kind) {
    s = fixDigits(s);
    if (!/^\d{6}$/.test(s))
        return '';
    const yy = +s.slice(0, 2), mm = s.slice(2, 4), dd = s.slice(4, 6);
    if (+mm < 1 || +mm > 12 || +dd < 1 || +dd > 31)
        return '';
    const cur = new Date().getFullYear() % 100;
    const y = kind === 'exp' ? 2000 + yy : (yy > cur ? 1900 + yy : 2000 + yy);
    return `${y}-${mm}-${dd}`;
}
function names(f) { const [sur, ...rest] = f.replace(/<+$/, '').split('<<'); return { surname: (sur || '').replace(/</g, ' ').trim(), given: rest.join(' ').replace(/</g, ' ').trim() }; }
function docNo(s) { const n = s.replace(/</g, ''); const m = n.match(/^([A-Z]{2})(\d{7})$/); return m ? m[1] + ' ' + m[2] : n; }
const pinfl = (...ss) => { for (const s of ss) {
    const m = fixDigits(s.replace(/</g, '')).match(/\d{14}/);
    if (m)
        return m[0];
} return ''; };
// Матндан MRZ қаторларини топиш: узун, фақат A-Z 0-9 < белгили қаторлар
function parseMRZLegacy(text) {
    const lines = String(text || '').toUpperCase().split(/\r?\n/).map(l => l.replace(/[^A-Z0-9<]/g, '').replace(/([LKCSI])\1{3,}/g, m => '<'.repeat(m.length))).filter(l => l.length >= 26);
    // TD3 (паспорт): 2 қатор x 44
    for (let i = 0; i + 1 < lines.length; i++) {
        const a = lines[i], b = lines[i + 1];
        if (a.length >= 40 && b.length >= 40 && /^[P][A-Z<]/.test(a)) {
            const A = a.slice(0, 44).padEnd(44, '<'), B = b.slice(0, 44).padEnd(44, '<');
            const nm = names(A.slice(5));
            const r = { type: 'passport', country: A.slice(2, 5), ...nm, number: docNo(B.slice(0, 9).replace(/</g, '')),
                birth: ymd(B.slice(13, 19), 'birth'), sex: B[20], expiry: ymd(B.slice(21, 27), 'exp'), pinfl: pinfl(B.slice(28, 42), B) };
            r.valid = okChk(B.slice(0, 9), B[9]) && okChk(B.slice(13, 19), B[19]) && okChk(B.slice(21, 27), B[27]);
            if (r.number || r.surname)
                return r;
        }
    }
    // TD1 (ID карта): 3 қатор x 30
    for (let i = 0; i + 2 < lines.length; i++) {
        const a = lines[i], b = lines[i + 1], c = lines[i + 2];
        if (a.length >= 28 && b.length >= 28 && c.length >= 20 && /^[IAC][A-Z<]/.test(a)) {
            const A = a.slice(0, 30).padEnd(30, '<'), B = b.slice(0, 30).padEnd(30, '<'), C = c.slice(0, 30).padEnd(30, '<');
            const nm = names(C);
            const r = { type: 'id', country: A.slice(2, 5), ...nm, number: docNo(A.slice(5, 14).replace(/</g, '')),
                birth: ymd(B.slice(0, 6), 'birth'), sex: B[7], expiry: ymd(B.slice(8, 14), 'exp'), pinfl: pinfl(A.slice(15), B.slice(18), A + B) };
            r.valid = okChk(A.slice(5, 14), A[14]) && okChk(B.slice(0, 6), B[6]) && okChk(B.slice(8, 14), B[14]);
            if (r.number || r.surname)
                return r;
        }
    }
    return null;
}
// ID карта ОЛД томони (MRZ йўқ): Familiyasi/Surname, Ismi/Given name, Tug'ilgan sanasi, Karta raqami
function parseFrontLegacy(text) {
    const T = String(text || '').replace(/\r/g, ''), lines = T.split('\n').map(l => l.trim()).filter(Boolean);
    const up = (l) => /^[A-Z'ʻ‘`-]{2,}(\s[A-Z'ʻ‘`-]{2,})*$/.test(l.replace(/[.,]/g, ''));
    const after = (re) => {
        const i = lines.findIndex(l => re.test(l));
        if (i < 0)
            return '';
        const same = lines[i].replace(/^.*?(surname|given name\(?s?\)?|name\(s\))[\s\/):]*/i, '').trim();
        if (same && up(same))
            return same;
        for (let j = i + 1; j < Math.min(i + 3, lines.length); j++)
            if (up(lines[j]) && !/(SURNAME|GIVEN|PATRONYMIC|BIRTH|ISSUE|EXPIRY|SEX|CITIZEN)/.test(lines[j]))
                return lines[j];
        return '';
    };
    const surname = after(/familiya|surname/i), given = after(/ismi|given\s*name/i);
    const nm = T.toUpperCase().match(/\b([A-Z]{2})\s?(\d{7})\b/);
    const dates = [...T.matchAll(/(\d{2})[.,](\d{2})[.,](\d{4})/g)].map(m => ({ i: m.index, v: `${m[3]}-${m[2]}-${m[1]}` }));
    const bi = T.search(/birth|tug.?ilgan/i);
    const birth = (bi >= 0 ? dates.find(d => d.i > bi) : null)?.v || (dates[0]?.v || '');
    const ei = T.search(/expiry|amal\s*qilish/i);
    const expiry = (ei >= 0 ? dates.find(d => d.i > ei) : null)?.v || '';
    if (!(nm || surname))
        return null;
    if (!surname && !nm)
        return null;
    return { type: 'front', country: 'UZB', surname, given, number: nm ? nm[1] + ' ' + nm[2] : '', birth, expiry, pinfl: '', valid: false };
}
const cap = (s) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const fullNameLegacy = (r) => cap([r.surname, r.given].filter(Boolean).join(' '));
// Modern typed parser shares the same OCR transport; preserve the old parser when disabled.
const typedIdentity = () => typeof window !== 'undefined' && window.RPR && !window.RPR.off && window.RPR.identityDocument;
export function parseMRZ(text) { const t = typedIdentity(); return t ? t.parseMRZ(text) : parseMRZLegacy(text); }
export function parseFront(text) { const t = typedIdentity(); return t ? t.parseFront(text) : parseFrontLegacy(text); }
export function fullName(r) { const t = typedIdentity(); return t ? t.fullName(r) : fullNameLegacy(r); }
// ---- Расмни тайёрлаш ва OCR ----
let worker = null, loading = null;
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('OCR юкланмади')); document.head.append(s); }); }
async function getWorker(progress) {
    if (worker)
        return worker;
    if (!loading)
        loading = (async () => {
            const base = new URL('vendor/tess/', document.baseURI).href;
            if (!window.Tesseract)
                await loadScript(base + 'tesseract.min.js');
            const w = await Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, workerBlobURL: false,
                logger: m => { if (m.status && progress)
                    progress(m.status, m.progress || 0); } });
            await w.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
            worker = w;
            return w;
        })();
    return loading;
}
async function toCanvas(file, crop, width, mode, rot) {
    const bmp = await createImageBitmap(file);
    const r90 = rot === 90 || rot === 270, BW = r90 ? bmp.height : bmp.width, BH = r90 ? bmp.width : bmp.height;
    const full = document.createElement('canvas');
    full.width = BW;
    full.height = BH;
    const fg = full.getContext('2d');
    fg.translate(BW / 2, BH / 2);
    fg.rotate(rot * Math.PI / 180);
    fg.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
    const sy = Math.floor(BH * crop), sh = BH - sy;
    const sc = width / BW, c = document.createElement('canvas');
    c.width = width;
    c.height = Math.round(sh * sc);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(full, 0, sy, BW, sh, 0, 0, c.width, c.height);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data, n = c.width * c.height;
    const Y = new Float32Array(n);
    let lo = 255, hi = 0;
    for (let i = 0, j = 0; i < d.length; i += 4, j++) {
        const y = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
        Y[j] = y;
        if (y < lo)
            lo = y;
        if (y > hi)
            hi = y;
    }
    const k = 255 / Math.max(40, hi - lo);
    if (mode === 'adapt') {
        // жойий (локал) чегара: ёруғлик нотекис бўлса ҳам ишлайди
        const w = c.width, h = c.height, R = Math.max(12, Math.round(w / 40)), I = new Float64Array((w + 1) * (h + 1));
        for (let y = 0; y < h; y++) {
            let row = 0;
            for (let x = 0; x < w; x++) {
                row += Y[y * w + x];
                I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row;
            }
        }
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
                const m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
                const v = Y[y * w + x] < m - 12 ? 0 : 255, p = (y * w + x) * 4;
                d[p] = d[p + 1] = d[p + 2] = v;
                d[p + 3] = 255;
            }
    }
    else {
        for (let i = 0, j = 0; i < d.length; i += 4, j++) {
            let y = Math.max(0, Math.min(255, (Y[j] - lo) * k));
            if (mode === 'bin')
                y = y > 150 ? 255 : y < 90 ? 0 : y;
            d[i] = d[i + 1] = d[i + 2] = y;
            d[i + 3] = 255;
        }
    }
    g.putImageData(im, 0, 0);
    return c;
}
// Расм файлидан MRZ ўқиш. Бир нечта кесим, ўлчам, ишлов ва бурилишни синайди.
export async function remoteText(file, crop = 0, width = 1800, rot = 0) {
    const sb = window.RPDB && window.RPDB.sb;
    if (!sb)
        return null;
    const { data: { session } } = await sb.auth.getSession();
    if (!session)
        return null;
    const c = await toCanvas(file, crop, width, 'gray', rot);
    const img = c.toDataURL('image/jpeg', .85).split(',')[1];
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
    try {
        const r = await fetch(window.RP_CONFIG.url + '/functions/v1/rp-scan', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + session.access_token, apikey: window.RP_CONFIG.key }, body: JSON.stringify({ image: img }) });
        if (!r.ok)
            return null;
        const j = await r.json();
        return j.text || '';
    }
    catch {
        return null;
    }
    finally {
        clearTimeout(to);
    }
}
async function remote(file) {
    const sb = window.RPDB && window.RPDB.sb;
    if (!sb)
        return null;
    const { data: { session } } = await sb.auth.getSession();
    if (!session)
        return null;
    for (const [crop, width, rot] of [[.4, 1600, 0], [.0, 1800, 0], [.0, 1800, 90], [.0, 1800, 270]]) {
        const c = await toCanvas(file, crop, width, 'gray', rot);
        const img = c.toDataURL('image/jpeg', .85).split(',')[1];
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
        try {
            const r = await fetch(window.RP_CONFIG.url + '/functions/v1/rp-scan', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + session.access_token, apikey: window.RP_CONFIG.key }, body: JSON.stringify({ image: img }) });
            if (!r.ok)
                return null;
            const j = await r.json();
            const p = parseMRZ(j.text);
            if (p && (p.valid || p.number))
                return { ...p, raw: j.text };
            const fr = crop === 0 ? parseFront(j.text) : null;
            if (fr && fr.surname && fr.number)
                return { ...fr, raw: j.text };
        }
        catch {
            return null;
        }
        finally {
            clearTimeout(to);
        }
    }
    return null;
}
export const preload = () => getWorker().catch(() => { });
export async function scanDocument(file, progress) {
    const fast = await remote(file);
    if (fast)
        return fast;
    const w = await getWorker(progress);
    const tries = [[.58, 1300, 'adapt', 0], [.5, 1300, 'bin', 0], [.35, 1600, 'adapt', 0], [.0, 1800, 'adapt', 0], [.0, 1800, 'adapt', 90], [.0, 1800, 'adapt', 270], [.0, 1800, 'adapt', 180]];
    const t0 = Date.now();
    for (const [crop, width, mode, rot] of tries) {
        if (Date.now() - t0 > 14000)
            break;
        const c = await toCanvas(file, crop, width, mode, rot);
        const { data } = await w.recognize(c);
        const r = parseMRZ(data.text);
        if (r && (r.valid || r.number))
            return { ...r, raw: data.text };
    }
    return null;
}
if (typeof window !== "undefined")
    window.RPIdentityDoc = { preload, scanDocument, fullName };
