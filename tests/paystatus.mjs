// Master update A1 (28.12): paystatus.js — машина бугун учун тўладими (конфетти шарти).
// Иловадаги ҳақиқий rentDays (index.html дан кесиб олинади) ва rdebt (web/src/calc.ts, calcsame.js index.html билан бир хиллигини текширади).
// Фақат сунъий маълумот. Ишга тушириш: node --experimental-strip-types tests/paystatus.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const Pay = require(path.join(ROOT, 'paystatus.js'));
const { makeCalc } = await import(path.join(ROOT, 'web/src/calc.ts'));

// index.html дан айнан ўша функцияларни оламиз (нусха кўчирмаймиз, иловадаги код синалади)
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const cut = (re, what) => {
  const m = html.match(re);
  assert.ok(m, 'index.html да топилмади: ' + what);
  return m[0];
};
const SRC = [
  cut(/const bonSet=r=>[^\n]*/, 'bonSet'),
  cut(/const pauseMap=\(r,upto\)=>[^\n]*/, 'pauseMap'),
  cut(/function rentDays\(r\)\{[\s\S]*?return\{st,pays,al,dl\}\}/, 'rentDays'),
].join('\n');

function ctxFor(D, today) {
  const C = makeCalc(D, today);
  const box = {
    today,
    offD: C.offD,
    offSet: C.offSet,
    rdaily: C.rdaily,
    calAdd: C.calAdd,
    rentalPayments: (id) => C.ops().filter((o) => o.rental === id && !o.void && o.type !== 'Депозит' && o.kind !== 'out'),
  };
  vm.createContext(box);
  vm.runInContext(SRC + '\n;this.rentDays=rentDays;', box);
  return {
    today,
    vehicles: C.list('vehicles'),
    rentals: C.list('rentals'),
    ops: C.list('ops'),
    rentDays: (r) => box.rentDays(r),
    rdebt: C.rdebt,
  };
}
const st = (D, today, v = 'v1') => Pay.carState(ctxFor(D, today), v);
const pay = (id, rental, date, amount, extra = {}) => ({
  [id]: { kind: 'in', type: 'Автомобиль ижараси', rental, vehicle: 'v1', amount, date, method: 'Карта', ...extra },
});
const base = (rental = {}, ops = {}) => ({
  vehicles: { v1: { name: 'Тест 1', plate: '01 T 001 TT', status: 'Ижарада' }, v2: { name: 'Тест 2', plate: '01 T 002 TT', status: 'Бўш' } },
  drivers: { d1: { name: 'Тест ҳайдовчи' } },
  rentals: { r1: { vehicle: 'v1', driver: 'd1', tenant: 'Тест ҳайдовчи', from: '2026-12-10', daily: 400000, offDays: 0, ...rental } },
  ops,
  settings: {},
});

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log('✅ ' + name);
};

// 1. Бугунгача ҳаммаси тўланган → paid
ok('бугунгача тўлиқ тўланган → тўланди', () => {
  const D = base({ from: '2026-12-20' }, { ...pay('p1', 'r1', '2026-12-20', 400000), ...pay('p2', 'r1', '2026-12-21', 400000) });
  assert.equal(st(D, '2026-12-21').state, 'paid');
});

// 2. Эганинг 1-жавоби: кечаги қарз бор, бугун бир кунлик тўлади → кечани ёпади, бугун 🟠
ok('кечаги қарз + бугун 1 кунлик тўлов → қисман (🟠), конфетти йўқ', () => {
  const D = base({ from: '2026-12-20' }, pay('p1', 'r1', '2026-12-21', 400000));
  const c = st(D, '2026-12-21');
  assert.equal(c.state, 'part');
  assert.equal(c.paidToday, 400000);
});

// 3. Бир неча кунга олдиндан → ўша кунларда paid, кейинги кунда due
ok('3 кунга олдиндан тўлов → 3 кун тўланди, 4-кун тўланмаган', () => {
  const D = base({ from: '2026-12-20' }, pay('p1', 'r1', '2026-12-20', 1200000));
  assert.equal(st(D, '2026-12-20').state, 'paid');
  assert.equal(st(D, '2026-12-21').state, 'paid');
  assert.equal(st(D, '2026-12-22').state, 'paid');
  assert.equal(st(D, '2026-12-23').state, 'due');
});

// 4. Бугун қисман тўлов
ok('бугун ярим тўлов → қисман', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 150000));
  assert.equal(st(D, '2026-12-21').state, 'part');
});

// 5. Ҳеч нарса тўланмаган
ok('тўлов йўқ → тўланмаган', () => {
  assert.equal(st(base({ from: '2026-12-21' }), '2026-12-21').state, 'due');
});

// 6. Тўлов бекор қилинса
ok('тўлов бекор қилинса (void) → тўланмаган', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 400000, { void: true }));
  assert.equal(st(D, '2026-12-21').state, 'due');
});

// 7. Тўлов суммаси камайтириб тузатилса
ok('сумма тузатилиб камайса → қисман', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 300000, { amountWas: 400000 }));
  assert.equal(st(D, '2026-12-21').state, 'part');
});

// 8. Харажат киритилиши тўланганликни ўчирмайди ва тушумга қўшилмайди
ok('харажат тўланган ҳолатни ва тушумни ўзгартирмайди', () => {
  const D0 = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 400000));
  const D1 = base({ from: '2026-12-21' }, {
    ...pay('p1', 'r1', '2026-12-21', 400000),
    e1: { kind: 'out', type: 'Мой алмаштириш', vehicle: 'v1', rental: 'r1', amount: 250000, date: '2026-12-21' },
  });
  assert.equal(st(D1, '2026-12-21').state, 'paid');
  const a = Pay.daySummary(ctxFor(D0, '2026-12-21')), b = Pay.daySummary(ctxFor(D1, '2026-12-21'));
  assert.equal(b.income, a.income);
  assert.equal(b.income, 400000);
});

// 9. Депозит тўлов ҳисобланмайди
ok('депозит (залог) кунлик тўлов эмас', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 400000, { type: 'Депозит' }));
  assert.equal(st(D, '2026-12-21').state, 'due');
  assert.equal(Pay.daySummary(ctxFor(D, '2026-12-21')).income, 0);
});

// 10. Дам олиш куни, таъмир, танаффус → тўлаши шарт эмас
ok('дам олиш куни → тўлаши шарт эмас', () => {
  const c = st(base({ from: '2026-12-20', offDates: ['2026-12-21'] }), '2026-12-21');
  assert.equal(c.need, false);
  assert.equal(c.why, 'off');
});
ok('таъмирдаги кун → тўлаши шарт эмас', () => {
  const c = st(base({ from: '2026-12-20', pauses: [{ from: '2026-12-21', to: '', why: 'Таъмир' }] }), '2026-12-22');
  assert.equal(c.need, false);
  assert.equal(c.why, 'repair');
});
ok('танаффус (бошқа сабаб) → тўлаши шарт эмас', () => {
  const c = st(base({ from: '2026-12-20', pauses: [{ from: '2026-12-21', to: '2026-12-23', why: 'Бошқа' }] }), '2026-12-22');
  assert.equal(c.why, 'pause');
});

// 11. Бўш, қайтарилган, бекор қилинган, ойлик ижара → тўлаши шарт эмас
ok('бўш машина → тўлаши шарт эмас', () => {
  assert.equal(st(base(), '2026-12-21', 'v2').need, false);
});
ok('машина топширилган куни ва кейин → тўлаши шарт эмас', () => {
  const D = base({ from: '2026-12-10', end: '2026-12-21' });
  assert.equal(st(D, '2026-12-21').need, false);
  assert.equal(st(D, '2026-12-20').need, true);
});
ok('бекор қилинган ижара → тўлаши шарт эмас', () => {
  assert.equal(st(base({ void: true }), '2026-12-21').need, false);
});
ok('кунлик эмас (умумий суммали) ижара → тўлаши шарт эмас', () => {
  assert.equal(st(base({ daily: 0, total: 5000000, to: '2027-01-10' }), '2026-12-21').need, false);
});

// 12. 00:00 да кун алмашиши (Тошкент санаси ташқаридан берилади)
ok('23:59 да тўланган, 00:00 дан кейин янги кун → тўланмаган', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 400000));
  assert.equal(st(D, '2026-12-21').state, 'paid');
  assert.equal(st(D, '2026-12-22').state, 'due');
});

// 13. 2-ойдан нарх (daily2)
ok('2-ойдан арзон нарх: янги нархда тўлиқ тўлов → тўланди', () => {
  const D = base({ from: '2026-11-01', daily: 450000, daily2: 400000, daily2From: '2026-12-21' }, {});
  // 01.11–20.12 гача ҳаммаси ёпилган, 21.12 янги нархда
  const days = 50, ops = {};
  ops.old = { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', vehicle: 'v1', amount: days * 450000, date: '2026-12-20' };
  ops.today = { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', vehicle: 'v1', amount: 400000, date: '2026-12-21' };
  D.ops = ops;
  assert.equal(st(D, '2026-12-21').state, 'paid');
});

// 14. Шу ҳайдовчининг шу машинадаги аввалги ижарасида қарз қолса → бугун тўлиқ эмас
ok('аввалги ижарада қарз қолган → бугун тўланди деб чиқмайди', () => {
  const D = base({ from: '2026-12-20' }, { ...pay('p1', 'r1', '2026-12-20', 400000), ...pay('p2', 'r1', '2026-12-21', 400000) });
  D.rentals.r0 = { vehicle: 'v1', driver: 'd1', tenant: 'Тест ҳайдовчи', from: '2026-12-15', end: '2026-12-20', daily: 400000, offDays: 0 };
  assert.equal(st(D, '2026-12-21').state, 'part');
  D.ops = { ...D.ops, ...pay('p0', 'r0', '2026-12-19', 2000000) };
  assert.equal(st(D, '2026-12-21').state, 'paid');
});

// 15. Кун якуни: ҳамма тўлаганда катта байрам шарти
ok('ҳамма тўлаши шарт машина тўлади → allPaid, сони ва тушум', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 400000));
  D.vehicles.v3 = { name: 'Тест 3', plate: '01 T 003 TT' };
  D.rentals.r3 = { vehicle: 'v3', driver: 'd1', tenant: 'Бошқа', from: '2026-12-21', daily: 300000, offDays: 0 };
  D.ops.p3 = { kind: 'in', type: 'Автомобиль ижараси', rental: 'r3', vehicle: 'v3', amount: 300000, date: '2026-12-21' };
  const s = Pay.daySummary(ctxFor(D, '2026-12-21'));
  assert.equal(s.required, 2);
  assert.equal(s.paid, 2);
  assert.equal(s.allPaid, true);
  assert.equal(s.income, 700000);
  assert.equal(s.cars.v2.need, false); // бўш машина ҳисобга кирмайди
});
ok('биттаси қисман → байрам йўқ', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 100000));
  const s = Pay.daySummary(ctxFor(D, '2026-12-21'));
  assert.equal(s.allPaid, false);
  assert.equal(s.part, 1);
});
ok('тўлаши шарт машина 0 та → байрам йўқ', () => {
  const D = base({ from: '2026-12-20', offDates: ['2026-12-21'] });
  const s = Pay.daySummary(ctxFor(D, '2026-12-21'));
  assert.equal(s.required, 0);
  assert.equal(s.allPaid, false);
});
ok('бекор қилинган машина рўйхатга кирмайди', () => {
  const D = base({ from: '2026-12-21' }, pay('p1', 'r1', '2026-12-21', 400000));
  D.vehicles.v9 = { name: 'Ўчирилган', void: true };
  D.rentals.r9 = { vehicle: 'v9', driver: 'd1', from: '2026-12-01', daily: 300000, offDays: 0 };
  const s = Pay.daySummary(ctxFor(D, '2026-12-21'));
  assert.equal(s.required, 1);
  assert.equal(s.cars.v9, undefined);
});

// 16. Кўп машина: тезлик (14+ машина, 60 кунлик тарих)
ok('20 машина, 60 кунлик тарих → 1 сониядан тез', () => {
  const D = { vehicles: {}, drivers: {}, rentals: {}, ops: {}, settings: {} };
  for (let i = 0; i < 20; i++) {
    D.vehicles['v' + i] = { name: 'Т' + i };
    D.rentals['r' + i] = { vehicle: 'v' + i, driver: 'd' + i, from: '2026-10-23', daily: 400000, offDays: 2 };
    for (let k = 0; k < 60; k++) {
      const d = new Date(Date.parse('2026-10-23T00:00:00Z') + k * 864e5).toISOString().slice(0, 10);
      D.ops['o' + i + '_' + k] = { kind: 'in', type: 'Автомобиль ижараси', rental: 'r' + i, vehicle: 'v' + i, amount: 400000, date: d };
    }
  }
  const t0 = performance.now();
  const s = Pay.daySummary(ctxFor(D, '2026-12-21'));
  const ms = performance.now() - t0;
  assert.equal(Object.keys(s.cars).length, 20);
  assert.ok(ms < 1000, 'секин: ' + Math.round(ms) + ' мс');
  console.log('   20 машина: ' + Math.round(ms) + ' мс');
});

console.log('Ҳаммаси ўтди: ' + n + ' та');

// Exercise the actual browser bridge with TypeScript on, off, and absent.
const typed = await import(path.join(ROOT, 'web/src/payment-status.ts'));
const today = '2027-01-01';
const vehicles = [{id:'a'}, {id:'b'}];
const rentals = vehicles.map(({id}) => ({id, vehicle:id, from:today, daily:80000}));
const payments = [['a',100000],['a',50000],['b',80000]].map(([rental,amount]) => ({rental,amount,date:today}));
const states = ['paid','part','due','pause','pauserep','off'];
let comparisons = 0;
for (const file of ['paystatus.js','legacy/paystatus.js']) {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT,file),'utf8'), {window});
  const calls = {carState:0, daySummary:0, openRental:0};
  const paymentStatus = Object.fromEntries(Object.keys(calls).map(k=>[k,(...args)=>{
    calls[k]++;
    return typed[k](...args);
  }]));
  for (const a of states) for (const b of states) for (let n=0;n<=3;n++) {
    const ctx = {today,vehicles,rentals,ops:payments.slice(0,n),rdebt:()=>0,
      rentDays:r=>({st:{[today]:r.id==='a'?a:b}})};
    const before=JSON.stringify(ctx);
    const expected=Pay.daySummary(ctx);
    assert.equal(expected.income,[0,100000,150000,230000][n]);
    assert.equal(expected.required,[a,b].filter(s=>['paid','part','due'].includes(s)).length);
    for (const mode of ['missing','on','off']) {
      window.RPR=mode==='missing'?undefined:{off:mode==='off',paymentStatus};
      const counts={...calls};
      for (const k of Object.keys(calls)) {
        const result=window.RPPay[k](ctx,'a');
        assert.deepEqual(structuredClone(result),Pay[k](ctx,'a'));
        assert.equal(calls[k]-counts[k],Number(mode==='on'));
      }
      assert.equal(JSON.stringify(ctx),before);
      comparisons++;
    }
  }
}
console.log(comparisons,'payment bridge scenarios passed');
