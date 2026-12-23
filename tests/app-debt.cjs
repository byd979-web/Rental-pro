// Иловадаги жами қарз ва инвестор панели: қарз ҳар ижара бўйича, ҳамма жойда бир хил; даромадга эски ижаралар тушуми ҳам киради.
// Илованинг ҳақиқий коди, ҳамма маълумот ўйлаб топилган. Ишга тушириш: node tests/app-debt.cjs (аввал web/ да npm ci)
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const ts = require('../web/node_modules/typescript');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const script = 'const $=' + read('index.html').split('<script>\nconst $=')[1].split('render();(window.RP?RP.ready')[0];
const stub = new Proxy(function () { return stub; }, { get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : stub });
const env = { Element: class {}, history: stub, MutationObserver: stub, requestAnimationFrame() {}, Image: stub, document: stub, window: { addEventListener() {}, matchMedia: stub }, location: { search: '', href: 'http://localhost' }, navigator: { userAgent: '' }, matchMedia: stub, localStorage: { getItem: () => null }, sessionStorage: stub, console, setTimeout() {}, setInterval() {}, clearTimeout() {}, clearInterval() {}, addEventListener() {}, URL, URLSearchParams, Intl, fetch: async () => ({}) };
const app = vm.runInNewContext(script + '\n;({D,rDue,rdebt,carEcon,homeData,investPage,setDay:d=>{today=d;ym=d.slice(0,7)}})', env, { timeout: 5000 });
const { makeCalc } = vm.runInNewContext(ts.transpileModule(read('web/src/calc.ts'), { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS } }).outputText + ';exports', { exports: {} });
const { D } = app, T = '2026-12-23'; app.setDay(T);
let n = 0; const eq = (a, b, t) => { assert.equal(a, b, t); n++; console.log('ok ' + t + ' (' + a + ')'); };
const rent = (id, vehicle, x) => { D.rentals[id] = { vehicle, driver: 'd_' + id, tenant: 'Синов ' + id, offDays: 0, daily: 0, ...x }; };
let k = 0; const pay = (vehicle, rental, date, amount, x = {}) => { D.ops['p' + ++k] = { kind: 'in', type: 'Автомобиль ижараси', vehicle, rental, date, amount, ...x }; };
D.vehicles.A = { name: 'Синов А', plate: '01 T 001 TT', buyDate: '2026-01-01', buyPrice: 100000000 }; D.vehicles.B = { name: 'Синов Б', plate: '01 T 002 TT' };
rent('old', 'A', { from: '2026-02-01', end: '2026-02-20', total: 1600000 }); // эски ижара: қолган қарзи жами суммага, фақат end
rent('free', 'A', { from: '2026-03-01', end: '2026-05-01' });                 // нархи ёзилмаган эски ижара
rent('cur', 'A', { from: '2026-12-14', daily: 300000 });                      // 10 кун = 3 000 000
rent('adv', 'B', { from: '2026-12-01', end: '2026-12-11', daily: 200000 });   // 2 000 000, ортиқча тўлаган
rent('bcur', 'B', { from: '2026-12-22', daily: 200000 });                     // 400 000
rent('fixnow', 'B', { from: '2026-12-20', to: '2026-12-30', total: 900000 }); // тугамаган, жами суммага: ҳали қарз эмас
pay('A', '', '2026-04-01', 50000000); pay('A', 'free', '2026-04-02', 1000000); pay('A', 'cur', '2026-12-15', 1200000);
pay('B', 'adv', '2026-12-05', 2500000); pay('A', 'cur', '2026-12-14', 5000000, { type: 'Депозит' }); pay('A', 'cur', '2026-12-16', 700000, { void: true });
const want = 1600000 + 1800000 + 400000;
eq(app.rDue(D.rentals.old), true, 'end ёзилган эски ижара қарзи жамига киради');
eq(app.rDue({ from: T, daily: 0, end: '2026-12-30' }), false, 'тугамаган ижара жамига кирмайди');
eq(app.homeData().debt, want, 'бош саҳифа: жами қарз');
eq(makeCalc(D, T).totals6().qarz, want, 'React ҳисоби: жами қарз');
const a = app.carEcon({ ...D.vehicles.A, id: 'A' }), b = app.carEcon({ ...D.vehicles.B, id: 'B' });
eq(a.debt + b.debt, want, 'машиналар бўйича қарз йиғиндиси бош саҳифадаги билан бир хил');
eq(b.debt, 400000, 'бир ҳайдовчининг ортиқча тўлови бошқасининг қарзини ёпмайди');
eq(a.earned, 1600000 + 3000000 + 51000000, 'даромад: ҳисобланган ҳақ + нархи ёзилмаган эски ижаралар тушуми');
eq(a.pct, 56, 'таннарх қопланиши фоизи');
assert(app.investPage().replace(/[\s\u00a0\u202f]/g, '').includes(want.toLocaleString('ru-RU').replace(/[\s\u00a0\u202f]/g, '')), 'инвестор панели');
// Б машинанинг нархи ёзилмаган: унинг даромади умумий «Таннарх қопланди» фоизига қўшилмайди
D.vehicles.B.price = 1; pay('B', '', '2026-05-01', 90000000);
eq(app.investPage().replace(/<[^>]+>/g, ' ').match(/нархи ёзилган 1 та машина\)\s+(\d+)%/)?.[1], '56', 'умумий қопланиш фақат нархи ёзилган машиналар бўйича');
console.log('✅ ' + n + ' та текширув ўтди');
