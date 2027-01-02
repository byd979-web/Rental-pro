// Чиройли Excel (.xlsx): дашборд, ҳар бир машина учун варақ, иконкалар, рангли кўрсаткичлар.
// ExcelJS ташқаридан берилади. Охирида data_* варақлари яширин, тиклаш учун.
const C = { ink: 'FF0F172A', ink2: 'FF1E293B', gold: 'FFF1A33C', goldL: 'FFFEF3C7', grn: 'FF16A34A', grnL: 'FFDCFCE7', red: 'FFDC2626', redL: 'FFFEE2E2', yel: 'FFCA8A04', yelL: 'FFFEF9C3', blu: 'FF2563EB', bluL: 'FFDBEAFE', gray: 'FFF1F5F9', gray2: 'FFE2E8F0', mut: 'FF64748B', wh: 'FFFFFFFF' };
const fill = (a) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: a } });
const thin = { style: 'thin', color: { argb: C.gray2 } };
const box = { top: thin, left: thin, bottom: thin, right: thin };
const NUM = '#,##0', USD = '$#,##0.00', DT = 'dd.mm.yyyy';
const dt = (s) => { if (!s)
    return null; const d = new Date(String(s).slice(0, 10) + 'T00:00:00Z'); return isNaN(d) ? null : d; };
const L = (n) => { let s = ''; while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
} return s; };
export async function buildWorkbook(ExcelJS, x) {
    const { D, today, rate, vname, state, rtotal, rdebt } = x;
    const typed = typeof window !== 'undefined' && window.RPR && !window.RPR.off && window.RPR.excelReport ? window.RPR.excelReport.createExcelReportHelpers(D, today, rate) : null;
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Rent Manzul';
    wb.created = new Date();
    const live = typed ? typed.live : (t) => Object.entries(D[t] || {}).filter(([, v]) => !v.void).map(([id, v]) => ({ id, ...v }));
    const sum = typed ? typed.sum : (a) => a.reduce((s, o) => s + (+o.amount || 0), 0);
    const isIn = typed ? typed.isIn : (o) => o.kind === 'in' && o.type !== 'Депозит';
    const O = typed ? typed.O : live('ops').sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const usdOf = typed ? typed.usdOf : (o) => { const r = +o.usdRate || rate(o.date); return r ? Math.round(o.amount / r * 100) / 100 : null; };
    const who = typed ? typed.who : (o) => D.contracts[o.contract]?.tenant || D.rentals[o.rental]?.tenant || '';
    const vehicles = live('vehicles'), rentals = live('rentals'), contracts = live('contracts'), drivers = live('drivers'), props = live('properties');
    const busy = typed ? typed.busy : (v) => rentals.some(r => r.vehicle === v.id && r.from <= today && (r.daily ? !r.end : (r.to || '9') >= today));
    const driverOf = typed ? typed.driverOf : (v) => { const r = rentals.filter(r => r.vehicle === v.id && r.from <= today && (r.daily ? !r.end : (r.to || '9') >= today))[0]; return r ? r.tenant : ''; };
    // v189: ишончнома/жавобгарлик санаси фақат машина ижарада бўлса
    const pk = typed ? typed.pk : (v, k) => (k === 'proxyUntil' || k === 'liabilityUntil') && !busy(v) ? '' : v[k];
    const light = (d) => { if (!d)
        return { t: '—', c: C.mut }; const left = Math.round((Date.parse(d) - Date.parse(today)) / 864e5); return left < 0 ? { t: '🔴 ' + left * -1 + ' кун ўтган', c: C.red } : left <= 14 ? { t: '🟡 ' + left + ' кун қолди', c: C.yel } : { t: '🟢 ' + left + ' кун', c: C.grn }; };
    const stat = typed ? typed.stat : (v) => { const o = O.filter(o => o.vehicle === v.id), inc = sum(o.filter(isIn)), capx = sum(o.filter(o => o.kind === 'out' && o.capex)), out = sum(o.filter(o => o.kind === 'out' && !o.capex)), buy = +v.buyPrice || 0, cost = buy + capx; return { o, inc, capx, out, buy, cost, net: inc - out, roi: cost ? (inc - out) / cost : null }; };
    // ---------- умумий ёрдамчилар ----------
    const sheet = (name, color, cols) => { const ws = wb.addWorksheet(name.slice(0, 31), { properties: { tabColor: { argb: color } }, views: [{ showGridLines: false }] }); ws.columns = cols.map(w => ({ width: w })); return ws; };
    const banner = (ws, title, sub, n) => {
        ws.mergeCells(1, 1, 1, n);
        const c = ws.getCell(1, 1);
        c.value = title;
        c.font = { name: 'Calibri', size: 22, bold: true, color: { argb: C.wh } };
        c.fill = fill(C.ink);
        c.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        ws.getRow(1).height = 42;
        ws.mergeCells(2, 1, 2, n);
        const s = ws.getCell(2, 1);
        s.value = sub;
        s.font = { size: 11, color: { argb: C.gold }, italic: true };
        s.fill = fill(C.ink);
        s.alignment = { vertical: 'middle', indent: 1 };
        ws.getRow(2).height = 22;
        for (let i = 1; i <= n; i++) {
            ws.getCell(3, i).fill = fill(C.gold);
        }
        ws.getRow(3).height = 4;
    };
    const head = (ws, r, labels, c0 = 1) => { labels.forEach((t, i) => { const c = ws.getCell(r, c0 + i); c.value = t; c.font = { bold: true, color: { argb: C.wh }, size: 11 }; c.fill = fill(C.ink2); c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; c.border = box; }); ws.getRow(r).height = 30; };
    const body = (ws, r, vals, fmts = [], band = false, c0 = 1) => { vals.forEach((v, i) => { const c = ws.getCell(r, c0 + i); c.value = v; c.border = box; c.alignment = { vertical: 'middle', wrapText: typeof v === 'string' && v.length > 28 }; if (fmts[i])
        c.numFmt = fmts[i]; if (band)
        c.fill = fill(C.gray); }); };
    const card = (ws, r, c, w, icon, label, val, fmt, color, bg) => {
        ws.mergeCells(r, c, r, c + w - 1);
        ws.mergeCells(r + 1, c, r + 1, c + w - 1);
        ws.mergeCells(r + 2, c, r + 2, c + w - 1);
        const a = ws.getCell(r, c), b = ws.getCell(r + 1, c), d = ws.getCell(r + 2, c);
        a.value = icon + '  ' + label;
        a.font = { size: 11, bold: true, color: { argb: C.mut } };
        b.value = val;
        b.font = { size: 20, bold: true, color: { argb: color } };
        if (fmt)
            b.numFmt = fmt;
        d.value = '';
        for (let i = 0; i < w; i++)
            for (let j = 0; j < 3; j++) {
                const cc = ws.getCell(r + j, c + i);
                cc.fill = fill(bg);
                cc.border = { left: i === 0 ? { style: 'medium', color: { argb: color } } : undefined, right: i === w - 1 ? thin : undefined, top: j === 0 ? thin : undefined, bottom: j === 2 ? thin : undefined };
            }
        a.alignment = { vertical: 'middle', indent: 1 };
        b.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        ws.getRow(r).height = 22;
        ws.getRow(r + 1).height = 34;
        ws.getRow(r + 2).height = 6;
    };
    const bar = (ws, ref, color) => ws.addConditionalFormatting({ ref, rules: [{ type: 'dataBar', gradient: false, showValue: true, cfvo: [{ type: 'num', value: 0 }, { type: 'max' }], color: { argb: color }, priority: 1 }] });
    const tcol = (c, v) => { c.font = { ...(c.font || {}), bold: true, color: { argb: v > 0 ? C.grn : v < 0 ? C.red : C.mut } }; };
    // ---------- 1. Дашборд ----------
    const inc = sum(O.filter(isIn)), out = sum(O.filter(o => o.kind === 'out' && !o.capex)), capex = sum(O.filter(o => o.kind === 'out' && o.capex));
    const debtC = contracts.map(c => ({ c, s: state(c) })).filter(x => x.s.debt > 0), debtR = rentals.map(r => ({ r, d: rdebt(r) })).filter(x => x.d > 0);
    const debt = debtR.reduce((s, x) => s + x.d, 0), debtU = debtC.reduce((s, x) => s + Math.round(x.s.debt * 100), 0) / 100, U2 = '"$ "#,##0.00'; // v300: квартира қарзи долларда, сўмга қўшилмайди
    const ds = sheet('📊 Дашборд', C.gold, [3, 17, 17, 17, 17, 17, 17, 17, 17, 3]);
    banner(ds, '🏠 Rent Manzul — Дашборд', 'Ҳисобот санаси: ' + today.split('-').reverse().join('.') + '  ·  1 $ = ' + Math.round(rate(today) || 0).toLocaleString('ru') + ' сўм', 10);
    card(ds, 5, 2, 2, '💰', 'КИРИМ', inc, NUM, C.grn, C.grnL);
    card(ds, 5, 4, 2, '💸', 'ЧИҚИМ', out, NUM, C.red, C.redL);
    card(ds, 5, 6, 2, '📈', 'СОФ ФОЙДА', inc - out, NUM, inc - out >= 0 ? C.blu : C.red, C.bluL);
    card(ds, 5, 8, 2, '⚠️', debtU ? 'ҚАРЗДОРЛИК · КВАРТИРА $ ' + debtU.toLocaleString('ru') : 'ҚАРЗДОРЛИК', debt, NUM, debt || debtU ? C.red : C.grn, debt || debtU ? C.redL : C.grnL);
    card(ds, 9, 2, 2, '🚗', 'АВТОЛАР', vehicles.length, '0', C.ink2, C.gray);
    card(ds, 9, 4, 2, '🔑', 'ИЖАРАДА', vehicles.filter(busy).length, '0', C.grn, C.grnL);
    card(ds, 9, 6, 2, '🏢', 'КВАРТИРАЛАР', props.length, '0', C.ink2, C.gray);
    card(ds, 9, 8, 2, '🧾', 'ШАРТНОМАЛАР', contracts.length, '0', C.ink2, C.gray);
    let r = 13;
    const sec = (t) => { ds.mergeCells(r, 2, r, 9); const c = ds.getCell(r, 2); c.value = t; c.font = { size: 14, bold: true, color: { argb: C.ink } }; c.fill = fill(C.goldL); c.alignment = { vertical: 'middle', indent: 1 }; ds.getRow(r).height = 26; r++; };
    sec('🚗 Автолар самарадорлиги');
    head(ds, r, ['Авто', 'Рақами', 'Ҳолат', 'Даромад', 'Харажат', 'Соф фойда', 'Таннарх қопланиши', 'Пробег (км)'], 2);
    r++;
    const r0 = r;
    vehicles.forEach((v, i) => { const s = stat(v); body(ds, r, [v.name, v.plate, busy(v) ? '🟢 Ижарада' : '⚪ Бўш', s.inc, s.out, s.net, s.roi == null ? null : s.roi, +v.mileage || null], [null, null, null, NUM, NUM, NUM, '0%', NUM], i % 2 === 1, 2); tcol(ds.getCell(r, 7), s.net); r++; });
    if (vehicles.length) {
        bar(ds, `H${r0}:H${r - 1}`, 'FF60A5FA');
        bar(ds, `E${r0}:E${r - 1}`, 'FF86EFAC');
    }
    r++;
    sec('📅 Охирги 6 ой');
    head(ds, r, ['Ой', 'Кирим', 'Чиқим', 'Соф', '', '', '', ''], 2);
    r++;
    const months = [];
    {
        let [y, m] = today.split('-').map(Number);
        for (let i = 0; i < 6; i++) {
            months.unshift(`${y}-${String(m).padStart(2, '0')}`);
            m--;
            if (m < 1) {
                m = 12;
                y--;
            }
        }
    }
    const m0 = r;
    months.forEach((m, i) => { const o = O.filter(o => String(o.date).startsWith(m)), a = sum(o.filter(isIn)), b = sum(o.filter(o => o.kind === 'out' && !o.capex)); body(ds, r, [m.slice(5) + '.' + m.slice(0, 4), a, b, a - b], [null, NUM, NUM, NUM], i % 2 === 1, 2); tcol(ds.getCell(r, 5), a - b); r++; });
    bar(ds, `C${m0}:C${r - 1}`, 'FF86EFAC');
    bar(ds, `D${m0}:D${r - 1}`, 'FFFCA5A5');
    r++;
    sec('⏰ Яқин муддатлар ва огоҳлантиришлар');
    head(ds, r, ['Нима', 'Қайси', 'Муддат', 'Ҳолат', '', '', '', ''], 2);
    r++;
    const alerts = [];
    for (const v of vehicles)
        for (const [k, l] of [['insuranceUntil', 'Суғурта'], ['liabilityUntil', 'Жавобгарлик'], ['proxyUntil', 'Ишончнома'], ['inspectionUntil', 'Техкўрик'], ['tintUntil', 'Тонировка'], ['licenseUntil', 'Лицензия'], ['oilDate', 'Мой алмаштириш']])
            if (pk(v, k))
                alerts.push({ what: l, who: vname(v.id), d: v[k] });
    for (const d of drivers)
        if (d.licenseUntil)
            alerts.push({ what: 'Ҳайдовчилик гувоҳномаси', who: d.name, d: d.licenseUntil });
    alerts.sort((a, b) => a.d.localeCompare(b.d)).slice(0, 14).forEach((a, i) => { const lt = light(a.d); body(ds, r, [a.what, a.who, dt(a.d), lt.t], [null, null, DT, null], i % 2 === 1, 2); ds.getCell(r, 5).font = { bold: true, color: { argb: lt.c } }; r++; });
    if (!alerts.length) {
        body(ds, r, ['Муддатлар киритилмаган', '', '', ''], [], false, 2);
        r++;
    }
    ds.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
    // ---------- 2. Автолар жадвали ----------
    const vs = sheet('🚗 Автолар', C.blu, [22, 14, 14, 18, 16, 16, 16, 16, 12, 14, 18, 18, 18, 18, 18]);
    banner(vs, '🚗 Автопарк', 'Ҳар бир машина: ҳолат, даромад, харажат, фойда ва ҳужжат муддатлари', 15);
    head(vs, 5, ['Авто', 'Рақами', 'Ҳолат', 'Ҳайдовчи', 'Даромад', 'Харажат', 'Таннарх', 'Соф фойда', 'Қопланиш', 'Пробег (км)', 'Суғурта', 'Тонировка', 'Ишончнома', 'Мой', 'Техкўрик'], 1);
    vehicles.forEach((v, i) => {
        const s = stat(v), rr = 6 + i;
        body(vs, rr, ['🚗 ' + v.name, v.plate, busy(v) ? '🟢 Ижарада' : '⚪ Бўш', driverOf(v), s.inc, s.out, s.cost || null, s.net, s.roi == null ? null : s.roi, +v.mileage || null, '', '', '', ''], [null, null, null, null, NUM, NUM, NUM, NUM, '0%', NUM], i % 2 === 1);
        tcol(vs.getCell(rr, 8), s.net);
        [['insuranceUntil', 11], ['tintUntil', 12], ['proxyUntil', 13], ['inspectionUntil', 15], ['oilDate', 14]].forEach(([k, c]) => { const l = light(pk(v, k)); const cc = vs.getCell(rr, c); cc.value = l.t; cc.font = { bold: true, color: { argb: l.c } }; cc.border = box; });
        vs.getRow(rr).height = 24;
    });
    if (vehicles.length) {
        bar(vs, `I6:I${5 + vehicles.length}`, 'FF60A5FA');
        bar(vs, `E6:E${5 + vehicles.length}`, 'FF86EFAC');
    }
    vs.views = [{ showGridLines: false, state: 'frozen', ySplit: 5, xSplit: 2 }];
    // ---------- 3. Ҳар бир машина учун алоҳида варақ ----------
    const used = new Set();
    for (const v of vehicles) {
        const s = stat(v);
        let nm = ('🚗 ' + (v.plate || v.name)).replace(/[\\\/?*\[\]:]/g, '').slice(0, 28), k = 2;
        while (used.has(nm))
            nm = nm.slice(0, 25) + ' ' + k++;
        used.add(nm);
        const ws = sheet(nm, busy(v) ? C.grn : C.mut, [3, 16, 14, 16, 16, 16, 16, 30, 3]);
        banner(ws, '🚗 ' + vname(v.id), (busy(v) ? '🟢 Ижарада' : '⚪ Бўш') + (driverOf(v) ? '  ·  Ҳайдовчи: ' + driverOf(v) : ''), 9);
        card(ws, 5, 2, 2, '💰', 'ДАРОМАД', s.inc, NUM, C.grn, C.grnL);
        card(ws, 5, 4, 2, '💸', 'ХАРАЖАТ', s.out, NUM, C.red, C.redL);
        card(ws, 5, 6, 2, '📈', 'СОФ ФОЙДА', s.net, NUM, s.net >= 0 ? C.blu : C.red, C.bluL);
        card(ws, 9, 2, 2, '🏷️', 'ТАННАРХ', s.cost || null, NUM, C.ink2, C.gray);
        card(ws, 9, 4, 2, '🎯', 'ҚОПЛАНИШ', s.roi == null ? null : s.roi, '0%', C.gold, C.goldL);
        card(ws, 9, 6, 2, '🛣️', 'ПРОБЕГ (км)', +v.mileage || null, NUM, C.ink2, C.gray);
        let q = 13;
        const kv = (i, a, b, f) => { body(ws, q, [a, '', b, ''], [null, null, f], i % 2 === 1, 2); ws.mergeCells(q, 2, q, 3); ws.mergeCells(q, 4, q, 5); ws.getCell(q, 2).font = { bold: true, color: { argb: C.mut } }; ws.getCell(q, 4).alignment = { horizontal: 'left', vertical: 'middle' }; q++; };
        ws.mergeCells(q, 2, q, 8);
        const t0 = ws.getCell(q, 2);
        t0.value = '📋 Маълумотлар';
        t0.font = { size: 13, bold: true };
        t0.fill = fill(C.goldL);
        ws.getRow(q).height = 24;
        q++;
        [['Рақами', v.plate], ['Сотиб олинган сана', dt(v.buyDate)], ['Сотиб олинган нарх (сўм)', +v.buyPrice || null], ['Сотиб олинган нарх ($)', +v.buyUsd || null], ['Сотувчи', v.seller || ''], ['VIN / кузов', v.vin || ''], ['Техпаспорт', v.techpass || ''], ['Суғурта', light(v.insuranceUntil).t], ['Жавобгарлик', light(v.liabilityUntil).t], ['Ишончнома', light(v.proxyUntil).t], ['Техкўрик', light(v.inspectionUntil).t], ['Тонировка', light(v.tintUntil).t], ['Лицензия', light(v.licenseUntil).t], ['Мой алмаштириш', light(v.oilDate).t]].forEach(([a, b], i) => { kv(i, a, b, b instanceof Date ? DT : typeof b === 'number' ? NUM : null); });
        q++;
        ws.mergeCells(q, 2, q, 8);
        const t1 = ws.getCell(q, 2);
        t1.value = '💰 Кирим-чиқимлар (' + s.o.length + ')';
        t1.font = { size: 13, bold: true };
        t1.fill = fill(C.goldL);
        ws.getRow(q).height = 24;
        q++;
        head(ws, q, ['Сана', '', 'Тури', 'Тоифа', 'Сумма (сўм)', 'Сумма ($)', 'Изоҳ'], 2);
        const h = q;
        q++;
        s.o.forEach((o, i) => { const isI = isIn(o); body(ws, q, [dt(o.date), '', o.kind === 'in' ? '⬆️ Кирим' : '⬇️ Чиқим', o.type || '', (isI ? 1 : -1) * (+o.amount || 0), usdOf(o), (o.capex ? '[таннархга қўшилган] ' : '') + (o.note || '')], [DT, null, null, null, NUM, USD, null], i % 2 === 1, 2); ws.mergeCells(q, 2, q, 3); const c = ws.getCell(q, 6); c.font = { bold: true, color: { argb: isI ? C.grn : C.red } }; q++; });
        if (!s.o.length) {
            body(ws, q, ['Ёзув йўқ'], [], false, 2);
        }
        ws.views = [{ showGridLines: false }];
        ws.pageSetup = { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
    }
    // ---------- 4. Кирим-чиқим ----------
    const os = sheet('💰 Кирим-чиқим', C.grn, [13, 14, 22, 16, 14, 14, 22, 22, 22, 40]);
    banner(os, '💰 Кирим ва чиқим', 'Ҳамма операциялар, янгилари тепада', 10);
    head(os, 5, ['Сана', 'Тури', 'Тоифа', 'Сумма (сўм)', 'Сумма ($)', 'Усули', 'Ижарачи', 'Объект', 'Авто', 'Изоҳ']);
    O.forEach((o, i) => { const rr = 6 + i, isI = isIn(o); body(os, rr, [dt(o.date), o.kind === 'in' ? '⬆️ Кирим' : '⬇️ Чиқим', o.type || '', (o.kind === 'in' ? 1 : -1) * (+o.amount || 0), usdOf(o), o.method || '', who(o), D.properties[o.property]?.name || D.properties[D.contracts[o.contract]?.property]?.name || '', o.vehicle ? vname(o.vehicle) : '', o.note || ''], [DT, null, null, NUM, USD], i % 2 === 1); os.getCell(rr, 4).font = { bold: true, color: { argb: o.kind === 'in' ? C.grn : C.red } }; });
    os.views = [{ showGridLines: false, state: 'frozen', ySplit: 5 }];
    if (O.length)
        os.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5 + O.length, column: 10 } };
    // ---------- 5. Қарзлар ----------
    const qs = sheet('⚠️ Қарзлар', C.red, [26, 18, 24, 16, 12, 16, 16]);
    banner(qs, '⚠️ Қарздорлик', 'Тўланмаган ижаралар', 7);
    head(qs, 5, ['Ижарачи', 'Телефон', 'Объект / авто', 'Қарз (авто сўм, уй $)', 'Кун', 'Қарз санаси', 'Кейинги тўлов']);
    let qq = 6;
    debtC.sort((a, b) => b.s.debt - a.s.debt).forEach((x, i) => { body(qs, qq, ['🏠 ' + x.c.tenant, x.c.phone || '', D.properties[x.c.property]?.name || '', x.s.debt, x.s.days, dt(x.s.since), dt(x.s.next)], [null, null, null, U2, '0', DT, DT], i % 2 === 1); qs.getCell(qq, 4).font = { bold: true, color: { argb: C.red } }; qq++; });
    debtR.forEach((x, i) => { body(qs, qq, ['🚗 ' + x.r.tenant, x.r.phone || '', vname(x.r.vehicle), x.d, null, dt(x.r.from), null], [null, null, null, NUM, '0', DT, DT], (qq % 2) === 1); qs.getCell(qq, 4).font = { bold: true, color: { argb: C.red } }; qq++; });
    if (qq === 6) {
        body(qs, 6, ['✅ Қарздор йўқ'], []);
    }
    else if (debtR.length)
        bar(qs, `D${6 + debtC.length}:D${qq - 1}`, 'FFFCA5A5');
    qs.views = [{ showGridLines: false, state: 'frozen', ySplit: 5 }];
    // ---------- Штрафлар ----------
    const fl = live('fines').sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (fl.length) {
        const fs = sheet('🚨 Штрафлар', C.red, [13, 26, 24, 26, 16, 14, 14]);
        banner(fs, '🚨 Штрафлар', 'Жарималар ва тўлов ҳолати', 7);
        head(fs, 5, ['Сана', 'Авто', 'Ҳайдовчи', 'Қаерда', 'Сумма (сўм)', 'Ҳолат', 'Тўланган сана']);
        fl.forEach((f, i) => { body(fs, 6 + i, [dt(f.date), vname(f.vehicle), f.driverName || '', f.place || f.note || '', +f.amount || 0, f.paid ? '🟢 Тўланган' : '🔴 Тўланмаган', dt(f.paidDate)], [DT, null, null, null, NUM, null, DT], i % 2 === 1); fs.getCell(6 + i, 6).font = { bold: true, color: { argb: f.paid ? C.grn : C.red } }; });
        fs.views = [{ showGridLines: false, state: 'frozen', ySplit: 5 }];
    }
    // ---------- 6. Шартномалар ----------
    const cs = sheet('🏠 Шартномалар', C.blu, [26, 18, 24, 16, 10, 13, 13, 16]);
    banner(cs, '🏠 Квартира ижараси', 'Шартномалар ва тўлов ҳолати', 8);
    head(cs, 5, ['Ижарачи', 'Телефон', 'Объект', 'Ойлик ($)', 'Тўлов куни', 'Бошланиш', 'Тугаш', 'Ҳолат']);
    contracts.forEach((c, i) => { const s = state(c), rr = 6 + i; body(cs, rr, ['👤 ' + c.tenant, [c.phone, c.phone2, c.phone3, c.phone4].filter(Boolean).join(', '), D.properties[c.property]?.name || '', +c.rent || 0, +c.day || null, dt(c.start), dt(c.end), s.debt > 0 ? '🔴 Қарз $ ' + s.debt.toLocaleString('ru') : '🟢 Тўланган'], [null, null, null, U2, '0', DT, DT], i % 2 === 1); cs.getCell(rr, 8).font = { bold: true, color: { argb: s.debt > 0 ? C.red : C.grn } }; });
    cs.views = [{ showGridLines: false, state: 'frozen', ySplit: 5 }];
    // ---------- 7. Ҳайдовчилар ----------
    const hs = sheet('👤 Ҳайдовчилар', C.mut, [26, 18, 18, 18]);
    banner(hs, '👤 Ҳайдовчилар', '', 4);
    head(hs, 5, ['Исм', 'Телефон', 'Гувоҳнома муддати', 'Ҳолат']);
    drivers.forEach((d, i) => { const l = light(d.licenseUntil); body(hs, 6 + i, ['👤 ' + d.name, d.phone || '', dt(d.licenseUntil), l.t], [null, null, DT], i % 2 === 1); hs.getCell(6 + i, 4).font = { bold: true, color: { argb: l.c } }; });
    // ---------- яширин data_ варақлар (тиклаш учун) ----------
    for (const t of Object.keys(D)) {
        const rows = Object.entries(D[t] || {}).map(([id, v]) => { const r = { id }; for (const k in v)
            r[k] = v[k] !== null && typeof v[k] === 'object' ? JSON.stringify(v[k]) : v[k]; return r; });
        if (!rows.length)
            continue;
        const keys = [...new Set(rows.flatMap(r => Object.keys(r)))];
        keys.splice(keys.indexOf('id'), 1);
        keys.unshift('id');
        const ws = wb.addWorksheet('data_' + t, { state: 'hidden' });
        ws.addRow(keys);
        rows.forEach(r => ws.addRow(keys.map(k => r[k] === undefined ? null : r[k])));
    }
    return wb;
}
export function loadXlsx() { return import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs'); }
if (typeof window !== 'undefined')
    window.RPExcelModule = { buildWorkbook, loadXlsx };
