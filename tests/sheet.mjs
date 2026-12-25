// 7-босқич (25.12): Google жадвал. 1) Сервер (rp-sheet) фақат керакли майдонларни юборади, паспорт ва телефон юборилмайди.
// 2) Жадвал скрипти (tools/google-sheet/Code.gs) ойлик варақни «Учет бизнеса» каби тўлдиради. Ҳамма маълумот ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import os from 'os'; import vm from 'vm'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
// ---- 1) сервер ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpsh-'));
let src = fs.readFileSync(path.join(root, 'supabase/functions/rp-sheet/index.ts'), 'utf8')
  .replace('import "../_shared/safe.ts";', '').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;');
fs.writeFileSync(path.join(tmp, 'f.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'f.ts')]);
const DOCS = [
  { coll: 'vehicles', id: 'v1', data: { name: 'Seagull', plate: '01 E 808 RB' } },
  { coll: 'rentals', id: 'r1', data: { vehicle: 'v1', tenant: 'Тест Ҳайдовчи', passport: 'AA0000000', phone: '+998000000000' } },
  { coll: 'contracts', id: 'c1', data: { property: 'p1', tenant: 'Ижарачи', pinfl: '00000000000000', phone: '+998111111111' } },
  { coll: 'properties', id: 'p1', data: { name: 'Чилонзор 5' } },
  { coll: 'ops', id: 'o1', data: { date: '2026-12-03', kind: 'in', amount: 300000, method: 'Банк картаси', vehicle: 'v1', rental: 'r1' } },
  { coll: 'ops', id: 'o2', data: { date: '2026-12-03', kind: 'in', amount: 100000, method: 'Нақд', vehicle: 'v1' } },
  { coll: 'ops', id: 'o3', data: { date: '2026-12-05', kind: 'out', amount: 1885000, method: 'Нақд', vehicle: 'v1', type: 'Шина', note: '2 балон' } },
  { coll: 'ops', id: 'o4', data: { date: '2026-12-06', kind: 'out', amount: 50000, method: 'Банк картаси', type: 'Такси' } },
  { coll: 'ops', id: 'o5', data: { date: '2026-12-07', kind: 'in', amount: 999000, method: 'Нақд', vehicle: 'v1', void: true } },
  { coll: 'ops', id: 'o6', data: { date: '2026-12-10', kind: 'in', amount: 5000000, method: 'Ўтказма', contract: 'c1' } },
  { coll: 'payouts', id: 'po1', data: { date: '2026-12-09', amount: 500000, method: 'Ўтказма', investor: 'i1' } },
  { coll: 'investors', id: 'i1', data: { name: 'Инвестор А' } },
];
globalThis.__mock = { createClient: () => ({}) }; globalThis.Deno = { env: { get: () => '' }, serve: () => {} };
const mod = await import(pathToFileURL(path.join(tmp, 'f.js')).href);
const P = mod.payload(DOCS, '2026-12-25T00:00:00Z'), J = JSON.stringify(P);
ok(P.ops.length === 6 && P.payouts.length === 1, 'ҳамма кирим, чиқим ва инвестор ўтказмаси юборилди');
ok(!/AA0000000|\+998|00000000000000/.test(J), 'паспорт, ЖШШИР ва телефон юборилмади');
ok(P.ops.find((o) => o.id === 'o5').void === true, 'бекор қилинган ёзув «бекор» белгиси билан борди');
// ---- 2) жадвал скрипти ----
const sheets = {};
const mkSheet = (name) => { const s = { name, cells: {}, clear() { this.cells = {}; }, getRange(r, c, h = 1, w = 1) { const self = this; return { setValues(v) { if (v.length !== h || v.some((x) => x.length !== w)) throw new Error('shape ' + name); v.forEach((row, i) => row.forEach((x, j) => { self.cells[(r + i) + ':' + (c + j)] = x; })); return this; }, setNumberFormat() { return this; }, setFontWeight() { return this; } }; }, setFrozenRows() {}, setFrozenColumns() {} }; sheets[name] = s; return s; };
const ss = { getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => mkSheet(n) };
const ctx = { SpreadsheetApp: { getActiveSpreadsheet: () => ss }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  ContentService: { createTextOutput: (t) => ({ t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } }, Utilities: { formatDate: () => '25.12.2026 05:00' } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, 'tools/google-sheet/Code.gs'), 'utf8'), ctx);
const res = ctx.doPost({ postData: { contents: J } });
ok(/"ok":true/.test(res.t), 'скрипт «ok» деб жавоб берди: ' + res.t);
const D = sheets['Декабрь 26'];
ok(!!D, '«Декабрь 26» варағи очилди («Учет бизнеса» каби ном)');
ok(D.cells['1:2'] === 'Seagull 808' && D.cells['2:2'] === 'Карта' && D.cells['2:3'] === 'Нал' && D.cells['2:4'] === 'Сумма', '1–2 қатор: машина номи, Карта / Нал / Сумма');
ok(D.cells['5:2'] === 300 && D.cells['5:3'] === 100 && D.cells['5:4'] === '=B5+C5', '3 декабрь: картадан 300, налдан 100 (минг), Сумма формула');
ok(!Object.values(D.cells).includes(999), 'бекор қилинган 999 минг жадвалга тушмади');
ok(D.cells['1:5'] === 'Уй: Чилонзор 5' && D.cells['12:5'] === 5000, 'уйнинг тўлови ўз устунида');
ok(D.cells['34:1'] === 'Итог' && D.cells['34:2'] === '=SUM(B3:B33)', 'пастда «Итог» қатори');
const exRow = Object.entries(D.cells).find(([, v]) => v === 1885);
ok(!!exRow && D.cells[exRow[0].replace(/:\d+$/, ':3')] === '05.12 Шина 2 балон (нал)', 'машина харажати шу машина остида: 1885 минг, «05.12 Шина 2 балон (нал)»');
const R = sheets['Расходы'];
ok(R && R.cells['2:3'] === 50 && R.cells['2:5'] === 'Такси', '«Расходы»: машинага боғланмаган харажат (такси 50 минг, карта)');
const G = sheets['Год'];
ok(G && G.cells['14:2'] === 100 && G.cells['14:3'] === 5300 && G.cells['14:4'] === 1885 && G.cells['14:5'] === 50, '«Год»: декабр кирим нал 100, карта 5 300; чиқим нал 1 885, карта 50');
ok(sheets['Инвестор'].cells['2:3'] === 500, '«Инвестор»: 500 минг ўтказма');
ok(Object.keys(sheets['Ҳамма ёзувлар'].cells).filter((k) => k.endsWith(':10')).length === 7, '«Ҳамма ёзувлар»: 6 ёзув ва сарлавҳа');
const bad = ctx.doPost({ postData: { contents: '{"app":"other"}' } });
ok(/"ok":false/.test(bad.t), 'бошқа маълумот келса жадвал ўзгармайди');
console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Google жадвал: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
