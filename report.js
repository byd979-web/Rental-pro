// Rental Pro — тез ҳисоботлар (кунлик / ҳафталик / ойлик): чек (80 мм) ва A4 кўринишида чоп этиш, графиклар, печат.
// Классик скрипт: иловадаги ops(), list(), state(), num(), esc() ва бошқа умумий функциялардан фойдаланади.
const REPCSS = `
.rp-sheet{background:#fff;color:#000;font-family:'Courier New',ui-monospace,Menlo,monospace;font-size:12px;line-height:1.38;margin:0 auto}
.rp-sheet.rcpt{width:80mm;padding:3mm}
.rp-sheet.a4{width:210mm;max-width:100%;padding:14mm;font-family:system-ui,'Golos Text',Arial,sans-serif;font-size:13px}
.rp-sheet h3{margin:2px 0;text-align:center;font-size:16px;letter-spacing:.5px}
.rp-sheet .ctr{text-align:center}.rp-sheet .ln{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.rp-sheet .ln span:last-child{white-space:nowrap;font-weight:700}
.rp-sheet hr{border:0;border-top:1px dashed #000;margin:6px 0}.rp-sheet hr.d{border-top:2px solid #000}
.rp-sheet .big{font-size:15px;font-weight:800}.rp-sheet .sec{font-weight:800;margin-top:4px;text-transform:uppercase}.rp-sheet .m{color:#444;font-size:11px}
.rp-sheet .stamp{display:block;margin:4px auto;color:#1c3f9e;transform:rotate(-8deg);opacity:.92}
.rp-sheet.rcpt .stamp{color:#000}
.rp-sheet svg.chart{display:block;width:100%;height:auto;margin:4px 0}
.rp-sheet .sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:10px;gap:10px}
.rp-sheet table{width:100%;border-collapse:collapse;margin:6px 0}.rp-sheet th,.rp-sheet td{border-bottom:1px solid #ccc;padding:4px 6px;text-align:left}.rp-sheet td:last-child,.rp-sheet th:last-child{text-align:right}
.rp-sheet .cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}.rp-sheet .lg{display:flex;align-items:center;gap:6px;font-size:12px}.rp-sheet .lg i{width:10px;height:10px;border-radius:2px;display:inline-block}
.rp-sheet .kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.rp-sheet .kpi div{border:1px solid #ccc;border-radius:10px;padding:10px;text-align:center}.rp-sheet .kpi b{display:block;font-size:18px}

.rp-sheet.rcpt{font-family:'Roboto Mono','DejaVu Sans Mono',ui-monospace,Menlo,monospace;color:#1a1a1a;font-size:12.5px;line-height:1.4;padding:5mm 4mm}
.rp-sheet.rcpt .br{font-size:24px;font-weight:800;letter-spacing:.28em;margin:4px 0 6px;padding-left:.28em}
.rp-sheet.rcpt .stars{letter-spacing:.35em;font-size:11px;font-weight:700}.rp-sheet.rcpt .per{font-size:20px;font-weight:800;margin:8px 0 2px}
.rp-sheet.rcpt .ln{display:flex;align-items:baseline;gap:0}.rp-sheet.rcpt .ln i{flex:1;border-bottom:1.5px dotted #8a8a8a;margin:0 5px;transform:translateY(-3px);min-width:8px}
.rp-sheet.rcpt .ln span:first-child{white-space:normal}.rp-sheet.rcpt .ln span:last-child{white-space:nowrap;font-weight:700}
.rp-sheet.rcpt .ln.bold span{font-weight:800}.rp-sheet.rcpt .ln.big{font-size:14px;margin-top:6px}
.rp-sheet.rcpt hr{border:0;margin:9px 0}.rp-sheet.rcpt hr.dash{border-top:1.5px dashed #9a9a9a}.rp-sheet.rcpt hr.dbl{border-top:4px double #1a1a1a}
.rp-sheet.rcpt .lbl{font-weight:800;letter-spacing:.08em;margin-top:6px}.rp-sheet.rcpt .huge{font-size:34px;font-weight:800;line-height:1.1;margin:2px 0}.rp-sheet.rcpt .unit{font-weight:800;font-size:15px}
.rp-sheet.rcpt .mut{color:#777;font-size:11.5px}.rp-sheet.rcpt .h{font-weight:800;letter-spacing:.06em;text-align:center;margin:6px 0 8px}
.rp-sheet.rcpt .cat{margin:6px 0}.rp-sheet.rcpt .cm{color:#777;font-size:11px;margin:1px 0 3px}.rp-sheet.rcpt .cb{height:6px;border:1px solid #1a1a1a;border-radius:3px;overflow:hidden}.rp-sheet.rcpt .cb b{display:block;height:100%;background:repeating-linear-gradient(45deg,#1a1a1a 0 2px,transparent 2px 5px)}
.rp-sheet.rcpt .box{display:inline-block;border:2px solid #1a1a1a;padding:6px 14px;font-size:20px;font-weight:800}
.rp-sheet.rcpt .feat{border:3px double #1a1a1a;padding:10px;text-align:center}.rp-sheet.rcpt .ft{font-weight:800;letter-spacing:.05em;font-size:11.5px}.rp-sheet.rcpt .fv{font-size:28px;font-weight:800;margin:4px 0}.rp-sheet.rcpt .fv small{font-size:13px}
.rp-sheet.rcpt .ins{margin:3px 0}
.rp-sheet.rcpt .stamp.ring{margin:6px auto;color:#2c4cc4;transform:rotate(-11deg);opacity:.9;mix-blend-mode:multiply}
.rp-sheet.rcpt .sign{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;margin:10px 0 4px;color:#555}
.rp-sheet.rcpt .code{letter-spacing:.3em;font-size:12px}.rp-sheet.rcpt .thanks{font-weight:800;letter-spacing:.06em;margin-top:8px}
.rp-sheet.rcpt .tot{margin:2px 0}
@media print{.rp-sheet.rcpt .stamp.ring{color:#000}.rp-sheet.rcpt .mut{color:#444}}
`;
const dmy = (d) => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '';
const addD = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const brandName = () => { const n = D.settings.brand?.name; return n && n !== 'Rental Pro' ? String(n) : 'Манзил Рент'; };
let repMode = 'rcpt', repKind = 'd', repHTML = { rcpt: '', a4: '' }, repTitle = '';
function repRange(k) {
    const typed = window.RPR && !window.RPR.off && window.RPR.quickReport;
    if (typed)
        return typed.repRange(k, today, rf, rt, ops);
    if (k === 'd')
        return [today, today, 'Кунлик ҳисобот'];
    if (k === 'w')
        return [addD(today, -6), today, 'Ҳафталик ҳисобот'];
    if (k === 'm')
        return [today.slice(0, 8) + '01', today, '1 ойлик ҳисобот'];
    const all = ops().map(o => o.date).sort();
    return [rf || all[0] || today, rt || today, 'Давр бўйича ҳисобот'];
}
function repData(from, to) {
    const typed = window.RPR && !window.RPR.off && window.RPR.quickReport;
    if (typed)
        return typed.repData(from, to, { D, today, ops, isIn, sum, homeLbl, vname, roomsOf, list, state });
    const O = ops().filter(o => o.date >= from && o.date <= to);
    const inc = O.filter(isIn), dep = O.filter(o => o.kind === 'in' && o.type === 'Депозит'), out = O.filter(o => o.kind === 'out');
    const grp = (a, f) => Object.entries(a.reduce((m, o) => { const k = f(o) || '—'; const e = m[k] || (m[k] = { v: 0, n: 0 }); e.v += +o.amount || 0; e.n++; return m; }, {})).map(([k, e]) => [k, e.v, e.n]).sort((a, b) => b[1] - a[1]);
    const where = (o) => {
        const p = o.property || D.contracts[o.contract]?.property;
        if (p && D.properties[p])
            return o.type === 'Коммунал' ? homeLbl(p) : D.properties[p].name;
        const v = o.vehicle || D.rentals[o.rental]?.vehicle;
        return v && D.vehicles[v] ? vname(v) : '';
    };
    const assetOf = (o) => { const v = o.vehicle || D.rentals[o.rental]?.vehicle; if (v && D.vehicles[v])
        return { g: 'car', k: v, n: vname(v) }; const p = o.property || D.contracts[o.contract]?.property; if (p && D.properties[p])
        return o.type === 'Коммунал' ? { g: 'home', k: 'h' + roomsOf(p)[0].id, n: homeLbl(p) + ' (коммунал)' } : { g: 'home', k: p, n: D.properties[p].name }; return { g: 'other', k: '-', n: 'Умумий (машина/уйга боғланмаган)' }; };
    const assets = {};
    for (const o of O) {
        if (o.kind === 'in' && o.type === 'Депозит')
            continue;
        const a = assetOf(o), key = a.g + ':' + a.k, e = assets[key] || (assets[key] = { ...a, inc: 0, out: 0, exp: [] });
        if (o.kind === 'in')
            e.inc += +o.amount || 0;
        else {
            e.out += +o.amount || 0;
            e.exp.push(o);
        }
    }
    const byAsset = Object.values(assets).sort((a, b) => (b.inc + b.out) - (a.inc + a.out));
    const debtors = [];
    for (const c of list('contracts')) {
        try {
            const s = state(c);
            if (s.debt > 0)
                debtors.push({ c, s });
        }
        catch { }
    }
    debtors.sort((a, b) => b.s.debt - a.s.debt);
    // давр бўйича қатор: ≤62 кун бўлса кунлик, акс ҳолда ойлик
    const days = Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1, series = [];
    if (days <= 62) {
        for (let i = 0; i < days; i++) {
            const d = addD(from, i);
            series.push({ k: d, label: d.slice(8, 10) + '.' + d.slice(5, 7), in: 0, out: 0 });
        }
    }
    else {
        let m = from.slice(0, 7);
        while (m <= to.slice(0, 7)) {
            series.push({ k: m, label: m.slice(5, 7) + '.' + m.slice(2, 4), in: 0, out: 0 });
            const [y, mo] = m.split('-').map(Number);
            m = mo === 12 ? (y + 1) + '-01' : y + '-' + String(mo + 1).padStart(2, '0');
        }
    }
    const idx = new Map(series.map((s, i) => [s.k, i]));
    for (const o of O) {
        const s = series[idx.get(days <= 62 ? o.date : o.date.slice(0, 7))];
        if (!s)
            continue;
        if (isIn(o))
            s.in += +o.amount || 0;
        else if (o.kind === 'out')
            s.out += +o.amount || 0;
    }
    const pf = addD(from, -days), pt = addD(from, -1), prevOut = sum(ops().filter(o => o.kind === 'out' && o.date >= pf && o.date <= pt));
    const soon = [];
    for (const c of list('contracts')) {
        try {
            const st = state(c);
            if (st.next && st.next >= today && st.next <= addD(today, 7) && st.left > 0)
                soon.push({ c, s: st });
        }
        catch { }
    }
    soon.sort((a, b) => a.s.next.localeCompare(b.s.next));
    const biggest = out.slice().sort((a, b) => b.amount - a.amount)[0] || null;
    return { O, inc, dep, out, tin: sum(inc), tout: sum(out), tdep: sum(dep), byIn: grp(inc, o => o.type), byOut: grp(out, o => o.type), byWhere: grp(inc, where), byAsset, debtors, series, days, prevOut, soon, biggest };
}
const short = (n) => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n));
function barSVG(series, mono) {
    const w = 640, h = 190, L = 34, T = 10, B = 26, max = Math.max(1, ...series.flatMap(s => [s.in, s.out])), n = series.length, gw = (w - L - 6) / n, bw = Math.max(2.5, Math.min(16, gw / 2.5)), ch = h - T - B;
    const cIn = mono ? '#000' : 'var(--g,#138a5b)', cOut = mono ? '#fff' : 'var(--r,#c9363e)', st = mono ? ' stroke="#000" stroke-width="1.2"' : '';
    let g = '';
    for (let i = 0; i <= 3; i++) {
        const y = T + ch - ch * i / 3;
        g += `<line x1="${L}" x2="${w}" y1="${y}" y2="${y}" stroke="${mono ? '#888' : '#cfd6e2'}" stroke-width="${mono ? .6 : 1}" ${mono ? 'stroke-dasharray="2 3"' : ''}/><text x="${L - 4}" y="${y + 3}" font-size="9" text-anchor="end" fill="${mono ? '#000' : '#667'}">${short(max * i / 3)}</text>`;
    }
    const every = Math.ceil(n / 9);
    series.forEach((s, i) => {
        const x = L + i * gw + gw / 2, hi = ch * s.in / max, ho = ch * s.out / max;
        g += `<rect x="${x - bw - .5}" y="${T + ch - hi}" width="${bw}" height="${hi}" rx="1.5" fill="${cIn}"/><rect x="${x + .5}" y="${T + ch - ho}" width="${bw}" height="${ho}" rx="1.5" fill="${cOut}"${st}/>`;
        if (i % every === 0)
            g += `<text x="${x}" y="${h - 8}" font-size="9" text-anchor="middle" fill="${mono ? '#000' : '#667'}">${s.label}</text>`;
    });
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Кирим ва чиқим графиги">${g}</svg>`;
}
const PAL = ['#2f9be0', '#d9ad58', '#42c78f', '#8a6cff', '#ff7a8a', '#5fe0e0', '#9aa6bd'], GRAY = ['#000', '#444', '#777', '#999', '#bbb', '#ddd', '#eee'];
function donutHTML(items, mono) {
    if (!items.length)
        return '<p class="m">Маълумот йўқ.</p>';
    let top = items.slice(0, 6);
    const rest = items.slice(6).reduce((s, x) => s + x[1], 0);
    if (rest)
        top.push(['Бошқа', rest]);
    const tot = top.reduce((s, x) => s + x[1], 0) || 1, C = 2 * Math.PI * 38, col = mono ? GRAY : PAL;
    let off = 0, segs = '';
    top.forEach(([k, v], i) => { const len = C * v / tot; segs += `<circle cx="50" cy="50" r="38" fill="none" stroke="${col[i % col.length]}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}"${mono ? ' stroke="#000"' : ''}/>`; off += len; });
    const lg = top.map(([k, v], i) => `<div class="lg"><i style="background:${col[i % col.length]}${mono ? ';border:1px solid #000' : ''}"></i><span>${esc(k)}: <b>${num(v)}</b> (${Math.round(100 * v / tot)}%)</span></div>`).join('');
    return `<div style="display:flex;gap:12px;align-items:center"><svg viewBox="0 0 100 100" width="110" height="110" style="transform:rotate(-90deg);flex:none">${segs}</svg><div>${lg}</div></div>`;
}
function emblem(tx, ty, sc) {
    const P = [[48, 101], [20, 97], [5, 70], [18, 33]], bz = (t) => { const u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(k => c[0] * P[0][k] + c[1] * P[1][k] + c[2] * P[2][k] + c[3] * P[3][k]); };
    let leaves = '';
    for (let i = 0; i < 9; i++) {
        const t = .18 + i * .1, [x, y] = bz(t), [x2, y2] = bz(t + .02), ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
        leaves += `<ellipse cx="${x - 3}" cy="${y}" rx="1.7" ry="4.2" transform="rotate(${ang - 90 - 40} ${x} ${y})"/><ellipse cx="${x + 3}" cy="${y}" rx="1.7" ry="4.2" transform="rotate(${ang - 90 + 40} ${x} ${y})"/>`;
    }
    const [ex, ey] = bz(1);
    leaves += `<ellipse cx="${ex}" cy="${ey - 3}" rx="1.7" ry="4.4"/>`;
    const wr = `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M${P[0]} C${P[1]} ${P[2]} ${P[3]}"/></g>${leaves}`;
    let sun = '';
    for (let k = -4; k <= 4; k++) {
        const a = k * 20 * Math.PI / 180;
        sun += `<line x1="${50 + 24 * Math.sin(a)}" y1="${60 - 24 * Math.cos(a)}" x2="${50 + 31 * Math.sin(a)}" y2="${60 - 31 * Math.cos(a)}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    return `<g transform="translate(${tx} ${ty}) scale(${sc})" fill="currentColor" stroke="none">
 ${wr}<g transform="translate(100 0) scale(-1 1)">${wr}</g>${sun}
 <path d="M50 4l3.1 6.4 7 1-5.1 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-4.9 7-1z" transform="translate(0 -1)"/>
 <path fill-rule="evenodd" d="M50 36L22 60h6v26h44V60h6zM50 59a5.5 5.5 0 0 1 2.6 10.3L54 79h-8l1.4-9.7A5.5 5.5 0 0 1 50 59z"/>
 <rect x="62" y="38" width="6" height="11"/>
 <path d="M30 100Q50 107 70 100L74 105Q50 113 26 105Z"/></g>`;
}
function humoBody() { return `<path d="M46 30C34 22 18 20 2 24L10 28 3 33 13 36 7 42 18 43 14 49 28 46 30 52 40 44Z"/><path d="M54 30C66 22 82 20 98 24L90 28 97 33 87 36 93 42 82 43 86 49 72 46 70 52 60 44Z"/><ellipse cx="50" cy="38" rx="6" ry="10"/><circle cx="50" cy="24" r="4.6"/><path d="M54 23L61 25.5 54 28Z"/><path d="M47 20L44 14 50 18 54 13 53 20Z"/><path d="M45 46L39 64 47 58 50 68 53 58 61 64 55 46Z"/>`; }
function inkFilter(id) { return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="${Math.floor(Math.random() * 90) + 1}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 2.05" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`; }
function stampSVG(size) {
    const id = 'st' + Math.random().toString(36).slice(2, 7), nm = esc(brandName().toUpperCase());
    return `<svg class="stamp" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true" style="transform:rotate(-7deg)"><defs>${inkFilter(id + 'f')}<path id="${id}t" d="M 24,60 A 36,36 0 0 1 96,60"/><path id="${id}b" d="M 16,60 A 44,44 0 0 0 104,60"/></defs><g filter="url(#${id}f)">
 <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" stroke-width="1.5"/>
 <text font-size="${nm.length > 12 ? 8.5 : 11}" font-weight="800" letter-spacing="1" fill="currentColor" text-anchor="middle"><textPath href="#${id}t" startOffset="50%">${nm}</textPath></text>
 <text font-size="8.5" font-weight="700" letter-spacing="1.5" fill="currentColor" text-anchor="middle"><textPath href="#${id}b" startOffset="50%">ИЖАРА БОШҚАРУВИ</textPath></text>
 ${emblem(42.5, 27, .35)}<text x="60" y="79" font-size="6.6" font-weight="900" text-anchor="middle" fill="currentColor">МАНЗУЛ</text><text x="60" y="86.5" font-size="4.6" font-weight="800" text-anchor="middle" fill="currentColor" textLength="27" lengthAdjust="spacingAndGlyphs">ТАСДИҚЛАНДИ</text></g></svg>`;
}
const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const periodText = (a, b) => a === b ? dmy(a) : dmy(a) + ' — ' + dmy(b);
const WD = ['Як', 'Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша'];
const pct = (v, t) => t ? Math.round(100 * v / t) : 0;
// Олдинги даврга нисбатан: 100% дан ошса «N баравар кўп» деб ёзилади (2000% ўрнига «21 баравар кўп»)
const chgTxt = (cur, prev) => { if (!prev)
    return ''; const r = cur / prev; if (r >= 2)
    return '↑ ' + (r >= 10 ? Math.round(r) : String(Math.round(r * 10) / 10).replace('.', ',')) + ' баравар КЎП'; const c = Math.round(100 * (cur - prev) / prev); return (c >= 0 ? '↑ ' : '↓ ') + Math.abs(c) + '% ' + (c >= 0 ? 'КЎП' : 'КАМ'); };
const rcptNo = (from, to, d) => { let h = 0; for (const ch of from + to + d.tin + '|' + d.tout + '|' + d.O.length)
    h = (h * 31 + ch.charCodeAt(0)) >>> 0; return from.slice(5, 7) + from.slice(8) + '-' + String(h % 100000).padStart(5, '0'); };
function barcodeSVG(code) {
    let x = 0, bars = '';
    const seed = [...code].map(c => c.charCodeAt(0));
    for (let i = 0; i < 46; i++) {
        const w = 1 + ((seed[i % seed.length] + i * 7) % 4);
        if (i % 2 === 0)
            bars += `<rect x="${x}" y="0" width="${w}" height="50" fill="currentColor"/>`;
        x += w + 1;
    }
    return `<svg viewBox="0 0 ${x} 50" preserveAspectRatio="none" style="width:70%;height:46px;display:block;margin:6px auto 2px">${bars}</svg>`;
}
function rhythmSVG(series, weekly) {
    const w = 520, h = 150, T = 8, B = 22, n = series.length, gw = w / n, bw = Math.max(3, Math.min(46, gw * .72)), ch = h - T - B, max = Math.max(1, ...series.map(s => s.out)), top = series.reduce((m, s, i) => s.out > series[m].out ? i : m, 0), id = 'h' + Math.random().toString(36).slice(2, 6);
    let g = `<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#faf8f2"/><line x1="0" y1="0" x2="0" y2="5" stroke="#1a1a1a" stroke-width="2.2"/></pattern></defs>`;
    const every = weekly ? 1 : Math.ceil(n / 10);
    series.forEach((s, i) => {
        const x = i * gw + (gw - bw) / 2, hh = Math.max(s.out ? 3 : 0, ch * s.out / max);
        g += `<rect x="${x}" y="${T + ch - hh}" width="${bw}" height="${hh}" fill="${i === top && s.out ? '#1a1a1a' : `url(#${id})`}" stroke="#1a1a1a" stroke-width="1.4"/>`;
        if (i % every === 0) {
            const lab = weekly ? WD[new Date(s.k + 'T00:00:00Z').getUTCDay()] : s.label.slice(0, 2);
            g += `<text x="${x + bw / 2}" y="${h - 6}" font-size="13" text-anchor="middle" fill="#555" ${i === top ? 'font-weight="800"' : ''}>${lab}</text>`;
        }
    });
    g += `<line x1="0" x2="${w}" y1="${T + ch}" y2="${T + ch}" stroke="#1a1a1a" stroke-width="2"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="Харажат ритми">${g}</svg>`;
}
function ringStamp(period, size) {
    const id = 'rs' + Math.random().toString(36).slice(2, 6), nm = esc(brandName().toUpperCase()), txt = `${nm} · ${esc(period)} · ҲИСОБОТ · `;
    return `<svg class="stamp ring" viewBox="0 0 160 160" width="${size}" height="${size}" aria-hidden="true" style="transform:rotate(-8deg)"><defs>${inkFilter(id + 'f')}<path id="${id}" d="M 80,80 m -62,0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0"/></defs><g filter="url(#${id}f)">
 <circle cx="80" cy="80" r="76" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="80" cy="80" r="52" fill="none" stroke="currentColor" stroke-width="2.4"/>
 <text font-size="12.5" font-weight="800" letter-spacing="1.2" fill="currentColor"><textPath href="#${id}" textLength="388" lengthAdjust="spacing">${txt}${txt}</textPath></text>
 ${emblem(52, 24, .56)}
 <text x="80" y="102" font-size="13" font-weight="900" letter-spacing=".4" text-anchor="middle" fill="currentColor">МАНЗУЛ</text>
 <text x="80" y="113" font-size="7" font-weight="800" text-anchor="middle" fill="currentColor" textLength="64" lengthAdjust="spacingAndGlyphs">ТАСДИҚЛАНДИ</text></g></svg>`;
}
function receiptHTML(title, from, to, d, kind) {
    const ln = (a, b, cls = '') => `<div class="ln ${cls}"><span>${a}</span><i></i><span>${b}</span></div>`;
    const kindWord = { d: 'КУН ЧЕКИ', w: 'ҲАФТА ЧЕКИ', m: 'ОЙ ЧЕКИ', c: 'ДАВР ЧЕКИ' }[kind] || 'ЧЕК';
    const dtitle = from === to ? dmy(from) : dmy(from) + ' — ' + dmy(to);
    const cats = d.byOut.map(([k, v, n]) => `<div class="cat">${ln(esc(k), num(v))}<div class="cm">${n} та амал · ${pct(v, d.tout)}%</div><div class="cb"><b style="width:${Math.max(2, pct(v, d.tout))}%"></b></div></div>`).join('');
    const incs = d.byIn.map(([k, v, n]) => ln(esc(k) + ` <small>(${n})</small>`, num(v))).join('');
    const dailyList = d.days === 1 ? d.out.slice().sort((a, b) => b.amount - a.amount).slice(0, 12).map(o => ln(esc(String(o.note || o.type).slice(0, 22)), num(o.amount))).join('') : '';
    const assetSec = (g, title) => {
        const A = (d.byAsset || []).filter(a => a.g === g);
        if (!A.length)
            return '';
        const ti = A.reduce((s, a) => s + a.inc, 0), to = A.reduce((s, a) => s + a.out, 0);
        return `<div class="h">${title}</div>` + A.map(a => `<div class="cat">${ln(esc(String(a.n).slice(0, 26)), (a.inc - a.out < 0 ? '−' : '') + num(Math.abs(a.inc - a.out)), 'bold')}<div class="cm">кирим ${num(a.inc)} · харажат ${num(a.out)}</div>${a.exp.slice().sort((x, y) => y.amount - x.amount).slice(0, 8).map(o => ln('<small>' + esc(String(o.type + (o.note ? ' · ' + o.note : '')).slice(0, 28)) + '</small>', '−' + num(o.amount))).join('')}${a.exp.length > 8 ? `<div class="cm">…яна ${a.exp.length - 8} та харажат</div>` : ''}</div>`).join('') + ln('ЖАМИ: кирим / харажат', num(ti) + ' / ' + num(to), 'bold') + '<hr class="dash">';
    };
    const totalDebt = d.debtors.reduce((s, r) => s + cents(r.s.debt), 0) / 100;
    const chg = d.prevOut ? Math.round(100 * (d.tout - d.prevOut) / d.prevOut) : null;
    const topCat = d.byOut[0];
    const dayMax = d.days > 1 ? d.series.reduce((m, x) => x.out > m.out ? x : m, d.series[0]) : null;
    return `<div class="ctr"><div class="br">${esc(brandName().toUpperCase())}</div><div class="stars">* * * ${kindWord} * * *</div><div class="per">${dtitle}</div></div><hr class="dash">
 <div class="meta">${ln('ЧЕК №', rcptNo(from, to, d))}${ln('ДАВР', from === to ? dmy(from) : dmy(from).slice(0, 5) + ' — ' + dmy(to).slice(0, 5))}${ln('ЧОП ЭТИЛДИ', stamp())}${ln('АМАЛЛАР', String(d.O.length))}</div><hr class="dbl">
 <div class="ctr lbl">${d.tout ? 'ЖАМИ ЧИҚИМ' : 'ЖАМИ КИРИМ'}</div><div class="ctr huge">${num(d.tout || d.tin)}</div><div class="ctr unit">сўм</div>
 ${d.days > 1 && d.tout ? `<div class="ctr mut">кунига ўртача ${num(d.tout / d.days)} сўм</div>` : ''}<hr class="dash">
 <div class="tot">${ln('КИРИМ', num(d.tin))}${ln('ЧИҚИМ', num(d.tout))}${ln(d.tin >= d.tout ? 'ФОЙДА' : 'ЗАРАР', num(Math.abs(d.tin - d.tout)), 'bold')}</div>
 ${d.tdep ? `<div class="mut">Депозит (ҳисобга кирмайди): ${num(d.tdep)}</div>` : ''}<hr class="dash">
 ${chg !== null && d.tout ? `<div class="ctr"><span class="box">${chgTxt(d.tout, d.prevOut)}</span></div><div class="ctr mut" style="margin-top:4px">олдинги даврга нисбатан (${num(d.prevOut)})</div><hr class="dash">` : ''}
 ${incs ? `<div class="h">КИРИМ ТУРЛАРИ</div>${incs}<hr class="dash">` : ''}
 ${assetSec('car', '🚗 АВТО БЎЙИЧА')}${assetSec('home', '🏠 КВАРТИРАЛАР БЎЙИЧА')}${assetSec('other', 'БОШҚА / УМУМИЙ')}
 ${cats ? `<div class="h">НИМАГА ХАРАЖАТ БЎЛДИ</div>${cats}<hr class="dash">` : ''}
 ${dailyList ? `<div class="h">ХАРАЖАТ ТАФСИЛОТИ</div>${dailyList}<hr class="dash">` : ''}
 ${d.biggest ? `<div class="feat"><div class="ft">★ ЭНГ КАТТА ХАРАЖАТ ★</div><div class="fv">${num(d.biggest.amount)} <small>сўм</small></div><div class="mut">${esc(d.biggest.note || d.biggest.type)} · ${dmy(d.biggest.date).slice(0, 5)}</div></div><hr class="dash">` : ''}
 ${d.days > 1 && d.tout ? `<div class="h">${d.days === 7 ? 'ҲАФТА РИТМИ' : 'ХАРАЖАТ РИТМИ'}</div>${rhythmSVG(d.series, d.days === 7)}<div class="ins">▸ Энг қизғин кун: ${dayMax.k.length > 7 ? dmy(dayMax.k) : dayMax.k.slice(5, 7) + '.' + dayMax.k.slice(0, 4)} — ${num(dayMax.out)} сўм</div>${topCat ? `<div class="ins">▸ Харажатнинг ${pct(topCat[1], d.tout)}% и «${esc(topCat[0])}» га кетди</div>` : ''}<hr class="dash">` : (topCat ? `<div class="ins">▸ Харажатнинг ${pct(topCat[1], d.tout)}% и «${esc(topCat[0])}» га кетди</div><hr class="dash">` : '')}
 ${d.byWhere.length ? `<div class="h">КИРИМ ОБЪЕКТЛАР БЎЙИЧА</div>${d.byWhere.slice(0, 8).map(([k, v]) => ln(esc(k), num(v))).join('')}<hr class="dash">` : ''}
 <div class="h">КВАРТИРА ҚАРЗДОРЛАРИ${d.debtors.length ? ` (${d.debtors.length})` : ''}</div>
 ${d.debtors.length ? d.debtors.slice(0, 15).map(r => `<div class="cat">${ln(esc(String(r.c.tenant).slice(0, 24)), usdT(r.s.debt), 'bold')}<div class="cm">${esc(D.properties[r.c.property]?.name || '')} · ${r.s.days} кун кечиккан</div></div>`).join('') + ln('ЖАМИ ҚАРЗ', usdT(totalDebt), 'bold big') : '<div class="mut">Қарздор йўқ ✓</div>'}<hr class="dash">
 ${d.soon.length ? `<div class="h">ЯҚИН 7 КУНДА ТЎЛОВ</div>${d.soon.slice(0, 8).map(r => ln(esc(String(r.c.tenant).slice(0, 18)) + ` <small>${dmy(r.s.next).slice(0, 5)}</small>`, usdT(r.s.left))).join('')}<hr class="dash">` : ''}
 <div class="ctr">${ringStamp(kind === 'd' ? 'КУНЛИК' : kind === 'w' ? 'ҲАФТАЛИК' : kind === 'm' ? 'ОЙЛИК' : 'ДАВР', 138)}</div>
 <div class="sign"><span>Кассир: ________</span><span>Раҳбар: ________</span></div><hr class="dash">
 <div class="ctr">${barcodeSVG(rcptNo(from, to, d))}<div class="code">${rcptNo(from, to, d)}</div></div>
 <div class="ctr thanks">РАҲМАТ! ${esc(brandName().toUpperCase())}</div><div class="ctr mut">ижара бошқаруви</div>`;
}
function a4HTML(title, from, to, d) {
    const rows = (a) => a.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${num(v)} сўм</td></tr>`).join('') || '<tr><td colspan="2" class="m">Маълумот йўқ</td></tr>';
    const opsT = d.O.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60).map(o => `<tr><td>${dmy(o.date)}</td><td>${esc(o.type)}${o.note ? ' · ' + esc(o.note) : ''}</td><td>${esc(D.contracts[o.contract]?.tenant || D.rentals[o.rental]?.tenant || '')}</td><td>${o.kind === 'in' ? '+' : '−'}${num(o.amount)}</td></tr>`).join('');
    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:14px"><div><h3 style="text-align:left;font-size:24px;margin:0">${esc(brandName())}</h3><div class="m" style="font-size:13px">${esc(title)} · ${periodText(from, to)}</div><div class="m">Чоп этилди: ${stamp()}</div></div>${stampSVG(110)}</div>
 <div class="kpi"><div>Кирим<b style="color:#138a5b">${num(d.tin)}</b></div><div>Чиқим<b style="color:#c9363e">${num(d.tout)}</b></div><div>Соф фойда<b>${num(d.tin - d.tout)}</b></div></div>
 ${d.days > 1 ? `<h4>Кирим ва чиқим динамикаси</h4>${barSVG(d.series, false)}<div class="m"><span style="color:#138a5b">■</span> кирим &nbsp; <span style="color:#c9363e">■</span> чиқим (сўм)</div>` : ''}
 <div class="cols"><div><h4>Кирим турлари</h4>${donutHTML(d.byIn, false)}<table>${rows(d.byIn)}</table></div><div><h4>Чиқим турлари</h4>${donutHTML(d.byOut, false)}<table>${rows(d.byOut)}</table></div></div>
 ${(() => { const T = { car: '🚗 Автомобиллар бўйича', home: '🏠 Квартиралар бўйича', other: 'Бошқа / умумий' }; return ['car', 'home', 'other'].map(g => { const A = (d.byAsset || []).filter(a => a.g === g); if (!A.length)
        return ''; return `<h4>${T[g]}</h4><table><tr><th>Номи</th><th>Кирим</th><th>Харажат</th><th>Соф</th></tr>${A.map(a => `<tr><td><b>${esc(a.n)}</b></td><td>${num(a.inc)}</td><td>${num(a.out)}</td><td><b>${num(a.inc - a.out)}</b></td></tr>${a.exp.slice().sort((x, y) => y.amount - x.amount).slice(0, 15).map(o => `<tr><td class="m" colspan="3">&nbsp;&nbsp;↳ ${dmy(o.date).slice(0, 5)} · ${esc(o.type)}${o.note ? ' · ' + esc(o.note) : ''}</td><td class="m">−${num(o.amount)}</td></tr>`).join('')}`).join('')}</table>`; }).join(''); })()}
 ${d.byWhere.length ? `<h4>Объект / авто бўйича кирим</h4><table>${rows(d.byWhere.slice(0, 12))}</table>` : ''}
 ${d.debtors.length ? `<h4>Қарздорлар (${d.debtors.length})</h4><table>${d.debtors.slice(0, 20).map(r => `<tr><td>${esc(r.c.tenant)} · ${esc(D.properties[r.c.property]?.name || '')}</td><td>${usdT(r.s.debt)} · ${r.s.days} кун</td></tr>`).join('')}</table>` : ''}
 <h4>Операциялар (${d.O.length})</h4><table><tr><th>Сана</th><th>Тури</th><th>Ким</th><th>Сумма</th></tr>${opsT || '<tr><td colspan="4" class="m">Операция йўқ</td></tr>'}</table>
 <div class="sign"><span>Раҳбар: ______________</span><span>Кассир: ______________</span></div>`;
}
// ---- Принтер экрани: чек тирқишдан босқичма-босқич чиқади ----
const soundOn = () => { try {
    return localStorage.getItem('rp-sound') !== '0';
}
catch {
    return true;
} };
let sndCtx = null, hapT = 0, feedT = 0;
function printSound(dur) {
    if (!soundOn())
        return;
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC)
            return;
        sndCtx = sndCtx || new AC();
        const c = sndCtx;
        if (c.state === 'suspended')
            c.resume();
        const t0 = c.currentTime + .03, N = Math.floor(c.sampleRate * (dur + .6));
        const buf = c.createBuffer(1, N, c.sampleRate), dat = buf.getChannelData(0);
        for (let i = 0; i < N; i++)
            dat[i] = Math.random() * 2 - 1;
        // Фақат принтернинг ўз овози: бир текис, тез-тез «зз-зз-зз» босиш шовқини (ғижир ва бип йўқ)
        const src = c.createBufferSource();
        src.buffer = buf;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1900;
        bp.Q.value = .9;
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3600;
        const g = c.createGain();
        g.gain.value = 0;
        src.connect(bp);
        bp.connect(lp);
        lp.connect(g);
        g.connect(c.destination);
        const rate = 26, steps = Math.floor(dur * rate);
        for (let i = 0; i < steps; i++) {
            const t = t0 + i / rate;
            g.gain.setValueAtTime(.05, t);
            g.gain.setValueAtTime(.012, t + .45 / rate);
        }
        g.gain.setValueAtTime(0, t0 + dur);
        src.start(t0);
        src.stop(t0 + dur + .05);
        // охирида қоғоз узилиши (қисқа)
        const tr = c.createBufferSource();
        tr.buffer = buf;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2200;
        const tg = c.createGain();
        tg.gain.setValueAtTime(.045, t0 + dur + .05);
        tg.gain.exponentialRampToValueAtTime(.001, t0 + dur + .2);
        tr.connect(hp);
        hp.connect(tg);
        tg.connect(c.destination);
        tr.start(t0 + dur + .05);
        tr.stop(t0 + dur + .25);
    }
    catch (e) {
        console.warn('sound', e);
    }
}
function printHaptic(dur) {
    clearInterval(hapT);
    return; // тебраниш ўчирилган (15.12)
    const tgw = window.Telegram && Telegram.WebApp, hf = tgw && tgw.HapticFeedback;
    let n = 0;
    if (!hf && navigator.vibrate) {
        try {
            navigator.vibrate(Array.from({ length: Math.floor(dur * 8) }, () => [14, 110]).flat());
        }
        catch { }
        return;
    }
    if (!hf)
        return;
    hapT = setInterval(() => { try {
        hf.impactOccurred('light');
    }
    catch { } if (++n > dur * 9)
        clearInterval(hapT); }, 110);
}
const PRCSS = `
#repov{position:fixed;inset:0;z-index:90;background:#101216;display:flex;flex-direction:column;color:#eee}#repov[hidden]{display:none}
.pr-top{flex:none;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 12px;background:#23262d;border-radius:0 0 26px 26px;box-shadow:0 8px 30px #0008;position:relative;z-index:3}
.pr-dot{width:12px;height:12px;border-radius:50%;background:#5ee08a;box-shadow:0 0 12px #5ee08a;animation:prblink 1.2s infinite}@keyframes prblink{50%{opacity:.35}}
.pr-name{font-weight:700;letter-spacing:.32em;font-size:14px;color:#aab;flex:1;text-transform:uppercase}
.pr-top button{background:none;border:0;color:#cfd3dc;font-size:20px;min-height:40px;width:40px;padding:0;border-radius:50%}
.pr-slot{flex:none;height:12px;margin:-1px 14px 0;background:#000;border-radius:0 0 8px 8px;box-shadow:inset 0 -3px 6px #000,0 2px 0 #2c2f37;position:relative;z-index:3}
.pr-scroll{flex:1;overflow:hidden;position:relative;z-index:1;-webkit-overflow-scrolling:touch;padding:0 16px}
.pr-scroll.done{overflow:auto}
.pr-paper{max-width:420px;margin:0 auto;background:#faf8f2;position:relative;transform:translateY(-105%);box-shadow:0 14px 40px #000a;padding-bottom:20px}
.pr-paper.in{animation:rpfeed var(--dur,3s) steps(var(--steps,60),end) forwards}
.pr-paper.static{transform:none}
@keyframes rpfeed{from{transform:translateY(-105%)}to{transform:translateY(0)}}
.pr-paper::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:14px;background:linear-gradient(-45deg,#101216 8px,transparent 0) 0 100%/16px 16px repeat-x,linear-gradient(45deg,#101216 8px,transparent 0) 0 100%/16px 16px repeat-x}
.pr-paper .rp-sheet{width:auto;margin:0;box-shadow:none;background:transparent}
.pr-end{height:40px}
.pr-actions{flex:none;display:grid;gap:10px;padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(0deg,#101216 70%,transparent);position:relative;z-index:3;max-width:452px;width:100%;margin:0 auto}
.pr-actions button{min-height:52px;border-radius:26px;font-size:16px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px}
.pr-actions .pri{background:#fff;color:#101216;border:0}.pr-actions .sec{background:transparent;color:#eee;border:1.5px solid #ffffff44}
.pr-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pr-row button{min-height:46px!important;font-size:14px!important;padding:0 6px}
#repov.a4{background:#e4e9f2;color:#000}#repov.a4 .pr-paper{max-width:210mm;transform:none;animation:none;box-shadow:0 12px 40px #0b1b3b33}#repov.a4 .pr-paper::after{display:none}
#repov.a4 .pr-scroll{overflow:auto}
html.repopen body{overflow:hidden}
@media (prefers-reduced-motion:reduce){.pr-paper.in{animation:none;transform:none}}
@media print{html.repopen body>*:not(#repov){display:none!important}html.repopen body{overflow:visible}
 #repov{position:static;background:#fff;display:block;color:#000}.pr-top,.pr-slot,.pr-actions,.pr-end{display:none!important}
 .pr-scroll{overflow:visible;padding:0}.pr-paper,.pr-paper.in{transform:none!important;animation:none!important;box-shadow:none;max-width:none;margin:0;background:#fff}.pr-paper::after{display:none}}
`;
function repEnsure() {
    let ov = document.getElementById('repov');
    if (ov)
        return ov;
    const st = document.createElement('style');
    st.textContent = REPCSS + PRCSS;
    document.head.append(st);
    ov = document.createElement('div');
    ov.id = 'repov';
    ov.hidden = true;
    ov.innerHTML = `<div class="pr-top"><span class="pr-dot"></span><span class="pr-name"></span><button type="button" data-rp="snd" aria-label="Овоз"></button><button type="button" data-rp="close" aria-label="Ёпиш">✕</button></div><div class="pr-slot"></div>
 <div class="pr-scroll"><div class="pr-paper"><div id="repdoc" class="rp-sheet rcpt"></div></div><div class="pr-end"></div></div>
 <div class="pr-actions"><button type="button" class="pri" data-rp="share">⤴ Чекни улашиш</button>
 <div class="pr-row"><button type="button" class="sec" data-rp="again">↻ Қайта</button><button type="button" class="sec" data-rp="print">🖨 Принтер</button><button type="button" class="sec" data-rp="mode"></button></div></div>`;
    document.body.append(ov);
    return ov;
}
function repLabels() {
    const ov = document.getElementById('repov');
    if (!ov)
        return;
    ov.querySelector('.pr-name').textContent = brandName();
    ov.querySelector('[data-rp=snd]').textContent = soundOn() ? '🔊' : '🔇';
    ov.querySelector('[data-rp=mode]').textContent = repMode === 'rcpt' ? '📄 A4' : '🧾 Чек';
}
function repShow(animate) {
    const ov = repEnsure(), doc = ov.querySelector('#repdoc'), paper = ov.querySelector('.pr-paper'), scroll = ov.querySelector('.pr-scroll');
    clearTimeout(feedT);
    doc.className = 'rp-sheet ' + repMode;
    doc.innerHTML = repHTML[repMode];
    ov.classList.toggle('a4', repMode === 'a4');
    repLabels();
    paper.classList.remove('in', 'static');
    scroll.classList.remove('done');
    scroll.scrollTop = 0;
    paper.style.removeProperty('--dur');
    if (repMode === 'a4' || !animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        paper.classList.add('static');
        scroll.classList.add('done');
        return;
    }
    const h = paper.offsetHeight, dur = Math.min(10, 3 + h / 420), steps = Math.max(24, Math.round(dur * 16));
    paper.style.setProperty('--dur', dur + 's');
    paper.style.setProperty('--steps', steps);
    void paper.offsetWidth;
    paper.classList.add('in');
    printSound(dur);
    printHaptic(dur);
    feedT = setTimeout(() => scroll.classList.add('done'), dur * 1000 + 150);
}
function openReport(k) {
    const [from, to, title] = repRange(k), d = repData(from, to);
    repKind = k;
    repTitle = title;
    repData_ = d;
    repRange_ = [from, to];
    repHTML = { rcpt: receiptHTML(title, from, to, d, k), a4: a4HTML(title, from, to, d) };
    repMode = 'rcpt';
    const ov = repEnsure();
    ov.hidden = false;
    document.documentElement.classList.add('repopen');
    repShow(true);
}
let repData_ = null, repRange_ = null;
function repText() {
    const d = repData_, [from, to] = repRange_;
    if (!d)
        return '';
    const L = [`🧾 ${brandName()} · ${repTitle}`, from === to ? dmy(from) : dmy(from) + ' — ' + dmy(to), '', `Кирим: ${num(d.tin)} сўм`, `Чиқим: ${num(d.tout)} сўм`, `${d.tin >= d.tout ? 'Фойда' : 'Зарар'}: ${num(Math.abs(d.tin - d.tout))} сўм`];
    if (d.byOut.length) {
        L.push('', 'Нимага харажат:');
        d.byOut.slice(0, 8).forEach(([k, v, n]) => L.push(`• ${k}: ${num(v)} (${pct(v, d.tout)}%)`));
    }
    for (const [g, tt] of [['car', '🚗 Авто бўйича'], ['home', '🏠 Квартиралар бўйича'], ['other', 'Бошқа']]) {
        const A = (d.byAsset || []).filter(a => a.g === g);
        if (!A.length)
            continue;
        L.push('', tt + ':');
        for (const a of A) {
            L.push(`• ${a.n}: кирим ${num(a.inc)}, харажат ${num(a.out)}, соф ${num(a.inc - a.out)}`);
            a.exp.slice().sort((x, y) => y.amount - x.amount).slice(0, 6).forEach(o => L.push(`   − ${num(o.amount)} · ${o.type}${o.note ? ' · ' + String(o.note).slice(0, 40) : ''}`));
        }
    }
    if (d.debtors.length) {
        L.push('', `Қарздорлар (${d.debtors.length}):`);
        d.debtors.slice(0, 12).forEach(r => L.push(`• ${r.c.tenant}: ${usdT(r.s.debt)}, ${r.s.days} кун`));
        L.push(`Жами қарз: ${usdT(d.debtors.reduce((s, r) => s + cents(r.s.debt), 0) / 100)}`);
    }
    return L.join('\n');
}
async function repShare() {
    const text = repText(), tgw = window.Telegram && Telegram.WebApp;
    try {
        if (tgw && document.documentElement.classList.contains('tg')) {
            tgw.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent('https://t.me/manzul_rentbot') + '&text=' + encodeURIComponent(text));
            return;
        }
        if (navigator.share) {
            await navigator.share({ title: repTitle, text });
            return;
        }
        await navigator.clipboard.writeText(text);
        msg('Ҳисобот нусхаланди. Хоҳлаган жойга қўйинг.', true);
    }
    catch (e) {
        if (e && e.name !== 'AbortError')
            msg('Улашиб бўлмади.');
    }
}
function repPrint() {
    let st = document.getElementById('pgstyle');
    if (!st) {
        st = document.createElement('style');
        st.id = 'pgstyle';
        document.head.append(st);
    }
    st.textContent = repMode === 'rcpt' ? '@page{size:80mm auto;margin:0}' : '@page{size:A4;margin:10mm}';
    if (document.documentElement.classList.contains('tg'))
        return repFile();
    window.print();
}
async function repFile() {
    try {
        const dl = await window.claude?.use('downloads');
        if (!dl)
            throw 0;
        const page = repMode === 'rcpt' ? '@page{size:80mm auto;margin:0}' : '@page{size:A4;margin:10mm}';
        const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(repTitle)}</title><style>:root{--g:#138a5b;--r:#c9363e}body{margin:0;background:#fff}${REPCSS}${page}.rp-sheet{margin:0 auto}@media screen{.rp-sheet.rcpt{max-width:420px}}</style></head><body><div class="rp-sheet ${repMode}">${repHTML[repMode]}</div><script>setTimeout(function(){print()},500)<\/script></body></html>`;
        await dl.save({ filename: `hisobot-${repKind}-${today}.html`, data: html });
        msg('Файл тайёр. Очилган саҳифадан чоп этинг (Telegram’да браузерда очилади).', true);
    }
    catch {
        msg('Файлни сақлаб бўлмади.');
    }
}
function repClose() { const ov = document.getElementById('repov'); if (ov)
    ov.hidden = true; document.documentElement.classList.remove('repopen'); clearTimeout(feedT); clearInterval(hapT); }
document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-rep],[data-rp]');
    if (!b)
        return;
    if (b.dataset.rep) {
        openReport(b.dataset.rep);
        return;
    }
    const a = b.dataset.rp;
    if (a === 'close')
        repClose();
    else if (a === 'mode') {
        repMode = repMode === 'rcpt' ? 'a4' : 'rcpt';
        repShow(false);
    }
    else if (a === 'again')
        repShow(true);
    else if (a === 'print')
        repPrint();
    else if (a === 'share')
        repShare();
    else if (a === 'snd') {
        try {
            localStorage.setItem('rp-sound', soundOn() ? '0' : '1');
        }
        catch { }
        ;
        repLabels();
        if (soundOn())
            printSound(.8);
    }
});
addEventListener('keydown', e => { if (e.key === 'Escape')
    repClose(); });
// Ҳисоботлар саҳифасидаги график (танланган давр бўйича)
function repCharts() {
    const [from, to] = repRange('c'), d = repData(from, to);
    if (!d.O.length)
        return '';
    return card('График (' + periodText(from, to) + ')', (d.days > 1 ? barSVG(d.series, false) + '<small><span class="g">■</span> кирим &nbsp; <span class="r">■</span> чиқим</small>' : '') + '<h2 style="margin-top:12px">Кирим турлари</h2>' + donutHTML(d.byIn, false) + '<h2 style="margin-top:12px">Чиқим турлари</h2>' + donutHTML(d.byOut, false));
}
// Structured screen-only chart data. Same repData and geometry as print/legacy chart;
// the existing print/PDF/mono functions are unchanged.
function reportChartsData() {
    const [from, to] = repRange('c'), d = repData(from, to);
    const typed = window.RPR && !window.RPR.off && window.RPR.quickReport;
    if (typed)
        return typed.chartsData(from, to, d, num);
    if (!d.O.length)
        return null;
    const series = d.series, w = 640, h = 190, L = 34, T = 10, B = 26, max = Math.max(1, ...series.flatMap(s => [s.in, s.out])), n = series.length, gw = (w - L - 6) / n, bw = Math.max(2.5, Math.min(16, gw / 2.5)), ch = h - T - B, every = Math.ceil(n / 9);
    const grid = Array.from({ length: 4 }, (_, i) => { const y = T + ch - ch * i / 3; return { y, ty: y + 3, label: short(max * i / 3) }; });
    const bars = series.map((s, i) => { const x = L + i * gw + gw / 2, hi = ch * s.in / max, ho = ch * s.out / max; return { ix: x - bw - .5, iy: T + ch - hi, ih: hi, ox: x + .5, oy: T + ch - ho, oh: ho, x, label: i % every === 0 ? s.label : null }; });
    const donut = (items) => { let top = items.slice(0, 6); const rest = items.slice(6).reduce((s, x) => s + x[1], 0); if (rest)
        top.push(['Бошқа', rest]); const tot = top.reduce((s, x) => s + x[1], 0) || 1, C = 2 * Math.PI * 38; let off = 0; return top.map(([k, v], i) => { const len = C * v / tot, seg = { label: k, amount: num(v), pct: Math.round(100 * v / tot), color: PAL[i % PAL.length], dash: len + ' ' + (C - len), offset: -off }; off += len; return seg; }); };
    return { title: 'График (' + periodText(from, to) + ')', bar: d.days > 1 ? { w, h, l: L, bw, grid, bars } : null, incoming: donut(d.byIn), outgoing: donut(d.byOut) };
}
