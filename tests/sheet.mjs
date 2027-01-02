// Google жадвал (v2, 25.12): «Учет бизнеса» кўринишидаги жадвалда скрипт фақат пул катакларини ёзади.
// 1) Сервер (rp-sheet) фақат керакли майдонларни юборади. 2) Code.gs: декабрдан бошлаб ёзади, эски ой ва формулаларга тегмайди.
// Жадвал тузилиши ўйлаб топилган (ҳақиқий рақам йўқ). REF=файл.json берилса, ўша тузилиш устида синалади.
import fs from 'fs'; import path from 'path'; import os from 'os'; import vm from 'vm'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
// ---- 1) сервер ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpsh-'));
const src = fs.readFileSync(path.join(root, 'supabase/functions/rp-sheet/index.ts'), 'utf8')
  .replace('"../_shared/sheet-target.ts"','"../_shared/sheet-target.js"').replace('import "../_shared/safe.ts";', '').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname|sheet-target)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href));
fs.writeFileSync(path.join(tmp, 'f.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'f.ts')]);
const DOCS = [
  { coll: 'vehicles', id: 'v1', data: { name: 'Seagull', plate: '01 E 808 RB' } },
  { coll: 'vehicles', id: 'v2', data: { name: 'Byd E2', plate: '01 B 509 GD' } },
  { coll: 'rentals', id: 'r1', data: { vehicle: 'v1', tenant: 'Тест', passport: 'AA0000000', phone: '+998000000000' } },
  { coll: 'contracts', id: 'c1', data: { property: 'p1', tenant: 'Ижарачи', pinfl: '00000000000000' } },
  { coll: 'properties', id: 'p1', data: { name: 'Чилонзор 5' } },
  { coll: 'ops', id: 'o1', data: { date: '2026-12-03', kind: 'in', amount: 300000, method: 'Банк картаси', vehicle: 'v1' } },
  { coll: 'ops', id: 'o2', data: { date: '2026-12-03', kind: 'in', amount: 100000, method: 'Нақд', vehicle: 'v1' } },
  { coll: 'ops', id: 'o3', data: { date: '2026-12-05', kind: 'out', amount: 1885000, method: 'Нақд', vehicle: 'v1', type: 'Шина', note: '2 балон' } },
  { coll: 'ops', id: 'o4', data: { date: '2026-12-06', kind: 'out', amount: 50000, method: 'Банк картаси', type: 'Такси' } },
  { coll: 'ops', id: 'o5', data: { date: '2026-12-07', kind: 'in', amount: 999000, method: 'Нақд', vehicle: 'v1', void: true } },
  { coll: 'ops', id: 'o6', data: { date: '2026-12-08', kind: 'in', amount: 450000, method: 'Банк картаси', vehicle: 'v2' } },
  { coll: 'ops', id: 'o7', data: { date: '2026-11-02', kind: 'in', amount: 777000, method: 'Банк картаси', vehicle: 'v1' } },
  { coll: 'ops', id: 'o8', data: { date: '2027-01-02', kind: 'in', amount: 200000, method: 'Банк картаси', vehicle: 'v1' } },
  { coll: 'payouts', id: 'po1', data: { date: '2026-12-09', amount: 500000, method: 'Ўтказма', investor: 'i1', to:'Синов Али', reason:'Цемент учун', note:'Чек (бот) №TEST', instruction:'Бекзод ака айтди, Синов Алига цемент учун',txn:'TEST-123' } },
  { coll: 'investors', id: 'i1', data: { name: 'Инвестор А' } },
];
const uid='synthetic-owner', u1='https://script.google.com/macros/s/SYNTHETIC000000000001/exec',u2='https://script.google.com/macros/s/SYNTHETIC000000000002/exec',u3='https://script.google.com/macros/s/SYNTHETIC000000000003/exec';
let config={}, posted=[], writes=[], tick='2026-12-31T10:00:00Z', changeOnLoad=false, changeOnSend=false, ack={}, failWrite='', failRead='';
const admin={from(table){let col='',id='',head=false;let b={select(c,o){col=c;head=!!o?.head;return b},eq(k,v){if(k==='key')id=v;else if(k==='user_id'&&v!==uid)throw Error('wrong owner');return b},in(){return b},order(){return b},limit(){return b},range(){return b},
async maybeSingle(){return failRead===id?{error:'read failed'}:{data:config[id]===undefined?null:{value:config[id]}}},
async upsert({key,value}){if(failWrite===key)return {error:'write failed'};config[key]=value;writes.push(key);return {}},
then(res){if(table!=='rp_docs')throw Error(table);if(col==='updated_at')return Promise.resolve({data:[{updated_at:tick}]}).then(res);
if(head)return Promise.resolve({count:DOCS.length}).then(res);
if(changeOnLoad){tick='2026-12-31T10:01:00Z';changeOnLoad=false}
return Promise.resolve({data:DOCS}).then(res)}};return b}};
globalThis.fetch=async(url,o)=>{posted.push({url,body:o.body});if(changeOnSend){tick='2026-12-31T10:02:00Z';changeOnSend=false}let a=ack[url]||{ok:true,text:'{"ok":true}'};return {ok:a.ok,text:async()=>a.text}};
function reset(urls=[u1,u2]){config={sheet_cfg:JSON.stringify({uid,urls})};posted=[];writes=[];tick='2026-12-31T10:00:00Z';changeOnLoad=false;changeOnSend=false;ack={};failWrite='';failRead=''}
globalThis.__mock = { createClient: () => admin }; globalThis.Deno = { env: { get: () => '' }, serve: () => {} };
const mod = await import(pathToFileURL(path.join(tmp, 'f.js')).href);
const P = mod.payload(DOCS, '2026-12-25T00:00:00Z'), J = JSON.stringify(P);
ok(P.payouts[0].amount===500000&&P.payouts[0].investor==='i1'&&P.payouts[0].note.includes('Синов Али')&&P.payouts[0].note.includes('Цемент учун'),'confirmed payout preserves exact recipient, purpose, investor and amount');
ok(P.payouts[0].note.includes('Бекзод ака айтди, Синов Алига цемент учун')&&P.payouts[0].note.includes('TEST-123'),'V57 Sheets exact original instruction and operation ID');
ok(P.ops.length === 8 && P.payouts.length === 1, 'ҳамма кирим, чиқим ва инвестор ўтказмаси юборилди');
ok(!/AA0000000|\+998|00000000000000/.test(J), 'паспорт, ЖШШИР ва телефон юборилмади');
// Actual server run contract, synthetic inputs only. No Google network.
reset();await mod.run();ok(posted.length===2&&posted[0].body===posted[1].body&&!!config.sheet_sig,'two distinct targets get identical snapshot');
posted=[];await mod.run();ok(posted.length===0,'confirmed unchanged snapshot does not resend');
// A new payment, an amount edit, and a void must deliver the same updated snapshot
// to both mock endpoints; only the selected operation is affected.
{
 const row={coll:'ops',id:'sync-create-edit-void',data:{date:'2027-01-03',kind:'in',amount:300000,method:'Нақд',vehicle:'v1'}};
 DOCS.push(row);
 try{
  for(const [amount,voided,stamp] of [[300000,false,'10:03:00'],[200000,false,'10:04:00'],[200000,true,'10:05:00']]){
   row.data.amount=amount;row.data.void=voided;tick='2026-12-31T'+stamp+'Z';posted=[];await mod.run();
   const a=posted.length===2?JSON.parse(posted[0].body):null,b=posted.length===2?JSON.parse(posted[1].body):null;
   const find=x=>x?.ops.find(o=>o.id===row.id);
   ok(!!a&&!!b&&posted[0].body===posted[1].body&&find(a)?.amount===amount&&!!find(a)?.void===voided&&a.ops.find(o=>o.id==='o1')?.amount===300000,'both sheets receive selected operation '+(voided?'void':amount)+' only');
  }
 }finally{DOCS.pop()}
}

config.sheet_cfg=JSON.stringify({uid,urls:[u1,u3]});posted=[];await mod.run();ok(posted.length===2,'changed target cannot inherit earlier success');
reset([u1,u1]);await mod.run();ok(!posted.length&&!config.sheet_sig,'duplicate target never counts twice');
reset([u1,'https://example.invalid/unknown']);await mod.run();ok(!posted.length&&!config.sheet_sig,'invalid target never silently dropped');
reset();ack[u2]={ok:true,text:'{"error":{"ok":true}}'};await mod.run();ok(!config.sheet_sig&&JSON.parse(config.sheet_log).sent===1,'nested ok is not an acknowledgment');
reset();ack[u2]={ok:true,text:'<html>"ok":true</html>'};await mod.run();ok(!config.sheet_sig&&JSON.parse(config.sheet_log).sent===1,'HTML is not an acknowledgment');
reset();ack[u2]={ok:true,text:'{"ok":true,"error":"busy"}'};await mod.run();ok(!config.sheet_sig&&JSON.parse(config.sheet_log).sent===1,'error with ok true not accepted');
reset();ack[u2]={ok:false,text:'{"ok":true}'};await mod.run();ok(!config.sheet_sig,'HTTP error not accepted');
reset();changeOnLoad=true;await mod.run();ok(!posted.length&&!config.sheet_sig,'changed paginated snapshot not sent');
reset();changeOnSend=true;await mod.run();ok(!config.sheet_sig,'mid-send edit does not mark new state synchronized');
reset();failWrite='sheet_log';try{await mod.run()}catch{}ok(!config.sheet_sig,'log write failure cannot mark synchronized');
reset();failRead='sheet_cfg';let rejected=false;try{await mod.run()}catch{rejected=true}ok(rejected&&!posted.length,'read failure not silently reported as no sheet');
reset();await mod.run();ok(!JSON.stringify(config.sheet_log).includes(u1)&&!JSON.stringify(config.sheet_log).includes(u2),'target URLs not in log');
reset();ack[u2]={ok:true,text:'{"ok":false,"error":"busy"}'};await mod.run();ack={};posted=[];await mod.run();ok(posted.length===2&&!!config.sheet_sig,'partial failure retried, both confirmed');
// ---- 2) жадвалнинг сохта нусхаси ----
const CARS = ['Yuan Up', 'Seagull 808', 'Hongqi 889', 'Seagull 332'];
function synth() {
  const mk = (cars, label, dates) => {
    const W = 1 + cars.length * 3 + 3, g = Array.from({ length: 50 }, () => Array(W).fill(null));
    g[0][0] = label; cars.forEach((c, i) => { g[0][1 + i * 3] = c; g[1][1 + i * 3] = 'Карта'; g[1][2 + i * 3] = 'Нал'; g[1][3 + i * 3] = 'Сумма'; });
    const T = 1 + cars.length * 3; g[0][T] = 'Итог карта'; g[0][T + 1] = 'Итог Нал'; g[0][T + 2] = 'Общий Итог';
    for (let d = 0; d < 31; d++) { g[2 + d][0] = dates + String(d + 1).padStart(2, '0'); cars.forEach((_, i) => { g[2 + d][1 + i * 3] = 111; g[2 + d][3 + i * 3] = `=+C${3 + d}+B${3 + d}`; }); }
    g[33][0] = 'Итог'; g[34][2] = 'ESKI_XARAJAT';
    return g;
  };
  const R = Array.from({ length: 30 }, () => Array(130).fill(null)); R[0][0] = 'октябрь'; R[1][123] = 'ESKI_DEKABR'; R[1][114] = 'NOYABR_QOLADI';
  const G = Array.from({ length: 16 }, () => Array(20).fill(null)); G[0][0] = 2025; G[0][9] = 2026; G[2][10] = '=Январь!W34';
  return { 'Ноябрь 26': mk(CARS, 'Ноябрь', '2026-11-'), 'Декабрь 26': mk(CARS, 'Декабрь', '2026-12-'), 'Расходы': R, 'Год': G, 'Осмотр': [['QOLDA']] };
}
const REF = process.env.REF ? JSON.parse(fs.readFileSync(process.env.REF, 'utf8')) : synth();
const sheets = [];
function Sheet(name, grid) {
  const s = { name, g: grid.map((r) => r.slice()), fmt: 0 };
  const cell = (r, c) => { while (s.g.length < r) s.g.push([]); const row = s.g[r - 1]; while (row.length < c) row.push(null); return row; };
  s.getName = () => s.name; s.setName = (n) => { s.name = n; return s; }; s.getIndex = () => sheets.indexOf(s) + 1;
  s.getLastColumn = () => Math.max(...s.g.map((r) => { let i = r.length; while (i && (r[i - 1] == null || r[i - 1] === '')) i--; return i; }));
  s.getLastRow = () => { let i = s.g.length; while (i && !s.g[i - 1].some((x) => x != null && x !== '')) i--; return i; };
  s.insertColumnsBefore = (c, n) => { s.g.forEach((r) => { while (r.length < c - 1) r.push(null); r.splice(c - 1, 0, ...Array(n).fill(null)); }); };
  s.copyTo = () => { const n = Sheet(s.name + ' copy', s.g); return n; };
  s.getRange = (r, c, h = 1, w = 1) => ({
    getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => (cell(r + i, c + j), s.g[r + i - 1][c + j - 1] ?? ''))),
    setValues(v) { if (v.length !== h || v.some((x) => x.length !== w)) throw new Error('shape ' + s.name); v.forEach((row, i) => row.forEach((x, j) => { cell(r + i, c + j)[c + j - 1] = x; })); return this; },
    setValue(x) { cell(r, c)[c - 1] = x; return this; }, setFormula(x) { cell(r, c)[c - 1] = x; return this; }, setFormulas(v) { return this.setValues(v); },
    clearContent() { for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) cell(r + i, c + j)[c + j - 1] = null; return this; },
    setNumberFormat() { return this; }, copyFormatToRange() { s.fmt++; return this; },
  });
  sheets.push(s); return s;
}
for (const [n, g] of Object.entries(REF)) Sheet(n, g);
const at = (n, a1) => { const s = sheets.find((x) => x.name === n), m = a1.match(/^([A-Z]+)(\d+)$/); let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64; return (s.g[+m[2] - 1] || [])[c - 1] ?? ''; };
const ss = { getSheetByName: (n) => sheets.find((x) => x.name === n) || null, setActiveSheet(s) { this.a = s; }, moveActiveSheet(i) { const s = this.a; sheets.splice(sheets.indexOf(s), 1); sheets.splice(i - 1, 0, s); } };
const before = JSON.stringify(sheets.find((x) => x.name === 'Ноябрь 26').g), osmotr = JSON.stringify(REF['Осмотр'] || null);
const ctx = { SpreadsheetApp: { getActiveSpreadsheet: () => ss }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  ContentService: { createTextOutput: (t) => ({ t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } } };
const candidate=process.env.RP_TEST_SHEET_CANDIDATE==='1';
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, candidate?'tools/google-sheet/Code.v4.candidate.gs':'tools/google-sheet/Code.gs'), 'utf8'), ctx);
const res = ctx.doPost({ postData: { contents: J } });
ok(/"ok":true/.test(res.t), 'скрипт «ok» деб жавоб берди: ' + res.t);
ok(JSON.stringify(sheets.find((x) => x.name === 'Ноябрь 26').g) === before, 'ноябр (эски ой) ўзгармади: 777 минг ёзилмади');
ok(osmotr === JSON.stringify(REF['Осмотр'] || null) && !sheets.some((x) => /Ҳамма|Инвестор|Лист/.test(x.name)), '«Осмотр»га тегилмади, ортиқча варақ очилмади');
const D = 'Декабрь 26';
ok(at(D, 'E5') === 300 && at(D, 'F5') === 100, '3 декабрь Seagull 808: карта 300, нал 100 (минг)');
ok(String(at(D, 'G5')).startsWith('=') , 'Сумма устунидаги формула қолди');
ok(at(D, 'E3') === '' && at(D, 'B3') === '', 'Rental Pro\'да йўқ кун бўш (эски 111 ўчди)');
ok(at(D, 'G3') === '=+F3+E3' && at(D, 'G33') === '=+F33+E33', 'ҳар кун «Сумма» формуласи бор (нусхада йўқ кунларда ҳам)');
if (process.env.REF) ok(at(D, 'Y3') === '=+X3+W3', 'BYD E2 738: 1-декабр «Сумма» формуласи қўшилди (нусхада йўқ эди)');
ok(at(D, 'E35') === 1885 && /^05\.12 Шина 2 балон \(нал\)$/.test(at(D, 'F35')), 'машина харажати шу машина остида');
const hdr = sheets.find((x) => x.name === D).g[0], ix = hdr.indexOf('E2 509');
ok(ix > 0 && hdr[ix + 3] === 'Итог карта', 'янги машина (E2 509) «Итог карта» олдига қўшилди');
const colOf = (n) => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
ok(at(D, colOf(ix) + '10') === 450, '8 декабрь E2 509: карта 450');
const T = colOf(ix + 3); ok(new RegExp(colOf(ix) + '10').test(String(at(D, T + '10'))), '«Итог карта» формуласига янги машина ҳам қўшилди');
ok(new RegExp(colOf(ix + 1) + '34').test(String(at(D, colOf(ix + 4) + '34'))), '«Итог нал» жами қаторига ҳам янги машина қўшилди');
const Rd = sheets.find((x) => x.name === 'Расходы').g;
ok(Object.prototype.toString.call(Rd[1][123]) === '[object Date]' && Rd[1][124] === 1885 && Rd[1][128] === 'Seagull 808', '«Расходы» декабр блоки: Rental Pro чиқимлари (эски ёзув ўрнига)');
ok(Rd[3][125] === 500 && /Инвестор/.test(Rd[3][128]), 'инвесторга ўтказма ҳам «Расходы»да');
ok(Rd[1][114] === (REF['Расходы'][1][114]), 'ноябр блоки ўзгармади');
const G = sheets.find((x) => x.name === 'Год').g;
ok(/Декабрь 26/.test(G[13][10]) && /Расходы/.test(G[13][12]), '«Год»: декабр қатори формула билан');
ok(G[2][10] === REF['Год'][2][10], '«Год»: январ формуласи ўзгармади');
const J27 = sheets.find((x) => x.name === 'Январь 27');
ok(!!J27 && sheets.indexOf(J27) === sheets.findIndex((x) => x.name === D) + 1, '«Январь 27» декабрдан нусха олиниб, ундан кейин очилди');
ok(J27 && J27.g[0][0] === 'Январь' && J27.g[3][4] === 200 && J27.g[2][4] === '', 'январь: 2-кун 200, қолган кунлар бўш');
// Editing a recorded 300,000 to 200,000 updates the same date and leaves cash/expense untouched.
let edited=structuredClone(P);edited.ops.find(o=>o.id==='o1').amount=200000;
ctx.build_(ss,edited);
ok(at(D,'E5')===200&&at(D,'F5')===100&&at(D,'E35')===1885,'edit amount updates the original card payment only');
ctx.build_(ss,P);
// A single void must not clear other operations or historical manually maintained sheets.
let after=structuredClone(P); after.ops.find(o=>o.id==='o1').void=true;
ctx.build_(ss, after);
ok(at(D,'E5')===''&&at(D,'F5')===100&&at(D,'E35')===1885,'void exact card receipt leaves same-day cash and other expense intact');
ok(Rd[3][125]===500&&/Синов Али/.test(Rd[3][127])&&/Цемент учун/.test(Rd[3][127]),'payout comments show exact payee and purpose, amount and investor unchanged');
after.ops.find(o=>o.id==='o8').void=true;
ctx.build_(ss,after);
if(candidate)ok(at('Январь 27','E4')===''&&at(D,'F5')===100,'last void-only month clears old receipt without clearing another month');
else console.log('Known Apps Script gap: last void-only month; tested separately with the uninstalled V4 candidate.');
ok(JSON.stringify(sheets.find((x)=>x.name==='Ноябрь 26').g)===before,'void does not modify historical November sheet');
// Кунлик Excel: калитсиз ёки нотўғри калит билан жадвал берилмайди; тўғри калит билан .xlsx қайтади
let fetched = null;
Object.assign(ctx, { ScriptApp: { getOAuthToken: () => 'tok' }, Utilities: { base64Encode: (b) => Buffer.from(b).toString('base64') },
  UrlFetchApp: { fetch: (u, o) => { fetched = { u, o }; return { getResponseCode: () => 200, getBlob: () => ({ getBytes: () => [0x50, 0x4b, 1, 2] }) }; } } });
ss.getId = () => 'SHEETID'; ss.getName = () => 'Rental Pro ҳисоб (автомат)';
ctx.SpreadsheetApp.flush = () => {};
const ex0 = ctx.doPost({ postData: { contents: JSON.stringify({ app: 'rental-pro', export: true, key: 'x' }) } });
ok(/"error":"key"/.test(ex0.t) && !fetched, 'калит бўш бўлса (GitHub нусхаси) жадвал Excel бўлиб берилмайди');
vm.runInContext("EXPORT_KEY = 'k-1234567890abcdefghijkl';", ctx);
const ex1 = ctx.doPost({ postData: { contents: JSON.stringify({ app: 'rental-pro', export: true, key: 'wrong' }) } });
ok(/"error":"key"/.test(ex1.t) && !fetched, 'нотўғри калит билан жадвал берилмайди');
const ex2 = JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ app: 'rental-pro', export: true, key: 'k-1234567890abcdefghijkl' }) } }).t);
ok(ex2.ok && ex2.b64 === 'UEsBAg==' && /SHEETID\/export\?format=xlsx$/.test(fetched.u) && fetched.o.headers.Authorization === 'Bearer tok', 'тўғри калит билан шу жадвал .xlsx бўлиб қайтди');
const bad = ctx.doPost({ postData: { contents: '{"app":"other"}' } });
ok(/"ok":false/.test(bad.t), 'бошқа маълумот келса жадвал ўзгармайди');
console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Google жадвал (Учет кўриниши): ҳаммаси жойида');
process.exit(fails ? 1 : 0);
