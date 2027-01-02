// rp-pdfreport (PDF ҳисобот бот) синови: фақат ўйлаб топилган маълумот, ҳеч кимга юборилмайди.
// 1) ботдаги қарз (rtotal) иловадаги rtotal билан бир хил; 2) «ОСАГО» йўқ, «Жавобгарлик» бор;
// 3) топширилган машинада ишончнома/жавобгарлик чиқмайди, ижарадаги ҳайдовчиники чиқади.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) }; const SAFE_RE = /^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m; const SAFE_FN = (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(ROOT, 'web', 'package.json'));
const ts = require('typescript');
const FN = path.join(ROOT, 'supabase/functions/rp-pdfreport');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('❌ ' + m); } };
for (const f of ['index.ts', 'pdfs.ts']) { const t = fs.readFileSync(path.join(FN, f), 'utf8'); ok(!/["'`]ОСАГО["'`]/.test(t), f + ': «ОСАГО» деган ёзув қолган'); }
ok(/"Жавобгарлик", light\(v\.lia\)/.test(fs.readFileSync(path.join(FN, 'pdfs.ts'), 'utf8')), 'pdfs.ts: машина саҳифасида «Жавобгарлик» йўқ');

// Ботни ишга тушириш (Supabase, Telegram ва PDF ўрнига сохта функциялар)
let src = fs.readFileSync(path.join(FN, 'index.ts'), 'utf8')
  .replace(/^import \{ createClient \}.*$/m, 'const { createClient } = globalThis.__stub;').replace(SAFE_RE, SAFE_FN)
  .replace(/^import \{ buildPdf, fetchFonts \}.*$/m, 'const { buildPdf, fetchFonts } = globalThis.__stub;');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }, reportDiagnostics: true });
const tmp = path.join(fs.mkdtempSync('/tmp/pdfr-'), 'index.mjs'); fs.writeFileSync(tmp, js.outputText);
const day = (b, n) => new Date(Date.parse(b + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const TODAY = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
function gen(seed) {
  let x = seed; const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; const pick = (a) => a[Math.floor(rnd() * a.length)];
  const D = { vehicles: {}, drivers: {}, rentals: {}, ops: {}, permits: {}, settings: {}, properties: {}, contracts: {}, fines: {} };
  for (let v = 0; v < 6; v++) D.vehicles['tv' + v] = { name: 'Тест машина ' + v, plate: '01 T ' + (100 + v) + ' TT', liabilityUntil: day(TODAY, 3 + v), proxyUntil: day(TODAY, 5 + v) };
  for (let d = 0; d < 8; d++) D.drivers['td' + d] = { name: 'Тест ҳайдовчи ' + d };
  let k = 0;
  for (let i = 0; i < 40; i++) {
    const from = day(TODAY, -Math.floor(rnd() * 150)), daily = pick([300000, 350000, 400000, 450000, 500000]), id = 'tr' + i;
    const r = { vehicle: 'tv' + Math.floor(rnd() * 6), driver: 'td' + Math.floor(rnd() * 8), tenant: 'Тест ҳайдовчи', from, daily };
    if (rnd() < 0.6) r.end = day(from, 5 + Math.floor(rnd() * 90)); if (r.end && r.end > TODAY) r.end = TODAY;
    if (rnd() < 0.5) { r.daily2 = daily - 50000; if (rnd() < 0.3) r.daily2From = day(from, 20 + Math.floor(rnd() * 20)); }
    if (rnd() < 0.4) r.prices = [{ from: day(from, Math.floor(rnd() * 60)), daily: pick([200000, 300000, 450000]) }, ...(rnd() < 0.5 ? [{ from: day(from, Math.floor(rnd() * 90)), daily: pick([250000, 400000]) }] : [])]; // v333: ходим нархи
    const oc = rnd(); if (oc < 0.3) r.offDates = Array.from({ length: Math.floor(rnd() * 6) }, () => day(from, Math.floor(rnd() * 60))).sort(); else if (oc < 0.5) r.offDays = pick(['', 0, 1, 2, 3, 4]);
    if (rnd() < 0.1) { r.daily = 0; r.total = pick([1000000, 5000000]); r.to = day(from, 30); delete r.end; }
    D.rentals[id] = r;
    D.ops['dep'+i] = { kind:'in', type:'Депозит', rental:id, amount:12345, date:from };
    D.ops['cost'+i] = { kind:'out', type:'Ремонт', rental:id, amount:10000, date:from };
    for (let j = 0; j < Math.floor(rnd() * 8); j++) D.ops['to' + (k++)] = { kind: 'in', type: 'Автомобиль ижараси', rental: id, vehicle: r.vehicle, amount: pick([300000, 350000, 1000000]), date: day(from, j * 7) };
    if (rnd() < 0.5) D.permits['tp' + i] = { kind: pick(['proxy', 'liab']), vehicle: r.vehicle, driver: r.driver, until: day(TODAY, 1 + Math.floor(rnd() * 40)) };
  }
  return D;
}
// Иловадаги формулалар (index.html дан айнан олинади)
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const grab = (re) => { const m = html.match(re); if (!m) throw new Error('index.html: топилмади ' + re); return m[0]; };
// Exercise the same bridge as the browser, including the no-React fallback.
const calcSource = fs.readFileSync(path.join(ROOT, 'web/src/calc.ts'), 'utf8');
const compiled = ts.transpileModule(calcSource, {compilerOptions: {target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS}}).outputText;
const {makeRentalRates} = vm.runInNewContext(compiled + ';exports', {exports:{}});
const appSrc = [/function typedRates\(\)[^\n]*/, /const autoOff=\(n,days\)=>\{[\s\S]*?\n\};/, /const offD=r=>[^\n]*/, /const offSet=r=>[^\n]*/, /const calAdd\s*=\s*\(s,\s*n\)\s*=>[^\n]*/, /const monAdd=d=>[^\n]*/, /const d2From=r=>[^\n]*/, /const plist=r=>[^\n]*/, /const rdaily=\(r,d=today\)=>[^\n]*/, /const pauseMap=[^\n]*/, /const pauseCost=[^\n]*/, /const rtotal=r=>[^\n]*/, /const rtotal0=r=>[^\n]*\n[^\n]*/, /const ropen=r=>[^\n]*/].map(grab).join('\n');
let pdfData = null;
globalThis.__stub = {
  fetchFonts: async () => ({ r: new Uint8Array(), b: new Uint8Array() }),
  buildPdf: async (d) => { pdfData = d; return new Uint8Array([1]); },
  createClient: () => null,
};
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let DATA;
const q = (rows) => { const o = { _r: rows, select() { return o; }, eq(k, v) { if (k === 'key') o._r = [{ value: 'TESTSECRET' }]; return o; }, in(k, v) { if (k === 'coll') o._r = o._r.filter((x) => v.includes(x.coll)); return o; }, maybeSingle() { return Promise.resolve({ data: o._r[0] }); }, order() { return o; }, range(a, b) { return Promise.resolve({ data: o._r.slice(a, b + 1) }); }, then(f) { return Promise.resolve({ data: [{ tg_id: '1' }] }).then(f); } }; return o; };
const admin = { from: (t) => t === 'rp_docs' ? q(Object.entries(DATA).flatMap(([coll, m]) => Object.entries(m).map(([id, data]) => ({ coll, id, data })))) : q([]), rpc: async (n) => ({ data: n === 'rp_user_ids' ? ['u1'] : 'tok' }) };
globalThis.__stub.createClient = () => admin;
globalThis.fetch = async () => ({ json: async () => ({ ok: true }) });
await import(pathToFileURL(tmp).href);
let n = 0;
for (const seed of [1, 2, 3, 4, 5, 6]) {
  DATA = gen(seed); pdfData = null;
  const res = await handler(new Request('http://x/', { method: 'POST', headers: { 'x-cron-secret': 'TESTSECRET' }, body: '{}' }));
  const j = await res.json(); ok(j.sent === 1 && pdfData, 'тасодифий ' + seed + ': PDF тузилмади ' + JSON.stringify(j));
  if (!pdfData) continue;
  // 1) қарз: иловадаги rtotal − тўловлар
  const ctx = { window: {}, today: TODAY, Math, Date, Set, Array, String, Number }; vm.createContext(ctx); vm.runInContext(appSrc + '\nthis.rtotal=rtotal;this.ropen=ropen;', ctx);
  const api = makeRentalRates(TODAY);
  const linked = { ...ctx, RPR: {off:false, rentalRates: () => api} };
  linked.window = linked;
  vm.createContext(linked);
  vm.runInContext(appSrc + '\nthis.rtotal=rtotal;this.ropen=ropen;this.api=typedRates();', linked);
  ok(linked.api === api, 'TypeScript ижара ҳисоби уланди');
  for (const [id, r] of Object.entries(DATA.rentals)) {
    ok(linked.rtotal(r) === ctx.rtotal(r), 'TypeScript ва захира жами: '+seed+' '+id);
    ok(linked.ropen(r) === ctx.ropen(r), 'TypeScript ва захира ҳолати: '+seed+' '+id);
  }
  const want = []; for (const [id, r] of Object.entries(DATA.rentals)) { const paid = Object.values(DATA.ops).filter((o) => o.rental === id && o.kind !== 'out' && o.type !== 'Депозит').reduce((s, o) => s + o.amount, 0); const x = Math.max(0, ctx.rtotal(r) - paid); if (x > 0) want.push(x); n++; }
  const got = pdfData.debts.map((d) => d.amt);
  ok(JSON.stringify(want.sort((a, b) => a - b)) === JSON.stringify(got.sort((a, b) => a - b)), 'тасодифий ' + seed + ': қарз иловадан фарқ қилади ' + want.reduce((s, x) => s + x, 0) + ' ≠ ' + got.reduce((s, x) => s + x, 0));
  // 2-3) муддатлар
  const openR = (vid, did) => Object.values(DATA.rentals).some((r) => r.vehicle === vid && (!did || r.driver === did) && r.from <= TODAY && ctx.ropen(r));
  for (const a of pdfData.alerts) ok(a.what !== 'ОСАГО', 'тасодифий ' + seed + ': «ОСАГО» чиқди');
  const all = pdfData.alerts.length < 20 ? pdfData.alerts : null;
  for (const [vid, v] of Object.entries(DATA.vehicles)) {
    const vs = pdfData.vehicles.find((x) => x.plate === v.plate);
    if (!openR(vid)) { ok(!vs.lia && !vs.proxy, 'тасодифий ' + seed + ': бўш машина ' + v.plate + ' да ишончнома/жавобгарлик чиқди'); if (all) ok(!all.some((a) => a.who.includes(v.plate) && /Ишончнома|Жавобгарлик/.test(a.what)), 'тасодифий ' + seed + ': бўш машина ' + v.plate + ' муддатларда чиқди'); }
  }
  for (const p of Object.values(DATA.permits)) if (all) {
    const shown = all.some((a) => a.d === p.until && a.who.startsWith(DATA.drivers[p.driver].name + ' · ') && a.who.includes(DATA.vehicles[p.vehicle].plate));
    ok(shown === openR(p.vehicle, p.driver), 'тасодифий ' + seed + ': ҳайдовчи ишончномаси нотўғри (' + (shown ? 'топширилган бўлса ҳам чиқди' : 'ижарада бўлса ҳам чиқмади') + ')');
  }
}
console.log(bad ? `❌ PDF бот синови: ${bad} та муаммо` : `✅ PDF бот синови: ${n} та ижара қарзи иловадаги билан бир хил, «ОСАГО» йўқ, топширилган машинада ишончнома/жавобгарлик чиқмайди`);
process.exit(bad ? 1 : 0);
