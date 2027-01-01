// Ойлик PDF ҳисобот сервернинг CPU чегарасига сиғадими (01.01.2027 да тўхтаган эди). Ишга тушириш: node tests/pdfreport-cpu.mjs
// Ҳамма маълумот ўйлаб топилган, ҳеч кимга юборилмайди. pdf-lib ўрнида сохта кутубхона: у матн териш (layout) ишини санайди ва чизилган ҳамма нарсани ёзиб олади.
// 1) янги код чизган ҳар бир матн, жой, ранг ва чизиқ эски усул билан айнан бир хил; 2) матн териш иши камида 4 баравар кам.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ts = createRequire(path.join(ROOT, 'web', 'package.json'))('typescript');
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) bad++; };
const SRC = fs.readFileSync(path.join(ROOT, 'supabase/functions/rp-pdfreport/pdfs.ts'), 'utf8');

// ---- сохта pdf-lib ва fontkit: кенглик ҳарфга боғлиқ, «АУ» каби жуфтликлар яқинлашади (kerning) ----
let work = 0, calls = 0, log = [];
const adv = (c) => 380 + (c.codePointAt(0) * 37) % 420, kern = (a, b) => ((a.codePointAt(0) * 31 + b.codePointAt(0)) % 11 === 0 ? -60 : 0);
const fontkit = { create: () => ({ layout(t) { const g = [...t]; work += g.length; calls++; let w = 0; g.forEach((c, i) => { w += adv(c) + (i ? kern(g[i - 1], c) : 0); }); return { w }; } }) };
const PDFDocument = { create: async () => { let fk; const pages = []; return {
  registerFontkit: (k) => { fk = k; },
  embedFont: async (b) => { const f = fk.create(b); return { id: b[0], widthOfTextAtSize: (t, s) => f.layout(t, undefined).w * s / 1000, draw: (t) => f.layout(t, undefined).w }; },
  addPage: (s) => { const n = pages.length; log.push(['page', n, s]); const p = { drawText: (t, o) => log.push(['t', n, t, o.x, o.y, o.size, o.font.id, o.color, o.font.draw(t)]), drawRectangle: (o) => log.push(['r', n, o]), drawLine: (o) => log.push(['l', n, o]) }; pages.push(p); return p; },
  getPages: () => pages, save: async () => new Uint8Array([pages.length]) }; } };
globalThis.__pdf = { PDFDocument, rgb: (...a) => a.join(), fontkit };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pdfcpu-'));
const load = async (name, src) => { const t = src.replace(/^import \{[^}]*\} from "npm:pdf-lib[^"]*";$/m, 'const { PDFDocument, rgb } = globalThis.__pdf;').replace(/^import fontkit from "npm:[^"]+";$/m, 'const { fontkit } = globalThis.__pdf;');
  const f = path.join(dir, name + '.mjs'); fs.writeFileSync(f, ts.transpileModule(t, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText); return import(pathToFileURL(f).href); };
const now = await load('new', SRC);
// Эски усул: ҳар сафар қайта териш ва охиридан биттадан қисқартириш
const slow = (t, max, width) => { while (t.length > 1 && width(t) > max) t = t.slice(0, -1); return t; };
globalThis.__slow = slow;
const OLD = SRC.replace('pdf.registerFontkit(fontkitOnce as any)', 'pdf.registerFontkit(fontkit as any)').replace('t = fitText(t,', 't = globalThis.__slow(t,');
ok(OLD.includes('registerFontkit(fontkit as any)') && OLD.includes('__slow('), 'солиштириш учун эски усул тузилди');
const old = await load('old', OLD);

// ---- сунъий маълумот: 21 та машина, декабрдагидек катталик ----
let seed = 11; const rnd = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
const AB = 'абвгдежзийклмнопрстуфхцчшъэюяўқғҳ АУТВ 0123456789.,«»()+-', word = (n) => Array.from({ length: n }, () => AB[rnd(AB.length)]).join('');
const day = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const make = (from, n) => { const days = Array.from({ length: n }, (_, i) => day(from, i)), to = days[n - 1];
  const vehicles = Array.from({ length: 21 }, (_, v) => { const ops = Array.from({ length: Math.round((v < 14 ? 17 : 0) * n / 31) }, (_, i) => ({ date: days[rnd(n)], kind: i % 6 ? 'in' : 'out', type: ['Автомобиль ижараси', 'Депозит', 'Ремонт'][rnd(3)], amount: 50000 * (1 + rnd(20)), note: word([0, 27, 44, 47, 52, 100, 196][rnd(7)]) }));
    return { name: 'Синов машина ' + v, plate: `01 T ${100 + v} TT`, busy: v % 3 > 0, driver: v % 3 ? word(24) : '', kmLog: v % 7 ? Object.fromEntries(days.map((d) => [d, rnd(400)])) : {}, odo: rnd(200000), oilKm: rnd(200000), oilDate: day(to, rnd(60) - 20), ins: day(to, rnd(300)), lia: '', proxy: day(to, rnd(30) - 5), inc: rnd(9e6), out: rnd(3e6), ops, buy: 1e8, capex: rnd(1e7), cost: 1.1e8, incAll: rnd(9e7), outAll: rnd(3e7), roi: 0.3 }; });
  return { from, to, days, today: day(to, 1), rate: 12000, props: 13, vehicles, debts: Array.from({ length: 25 }, (_, i) => ({ who: word(30), phone: '90 000 00 00', what: word(35), amt: rnd(5e6), days: rnd(90), u: i > 22 })), fines: Array.from({ length: 7 }, () => ({ date: days[rnd(n)], veh: word(28), who: word(25), amt: 220000, place: word(97) })), alerts: Array.from({ length: 20 }, () => ({ what: 'Суғурта', who: word(40), d: day(to, rnd(60) - 10) })) }; };
const run = async (m, d) => { work = calls = 0; log = []; await m.buildPdf(d, { r: new Uint8Array([1]), b: new Uint8Array([2]) }); return { work, calls, log: JSON.stringify(log), pages: log.filter((x) => x[0] === 'page').length, texts: log.filter((x) => x[0] === 't').length }; };
for (const [t, from, n] of [['ойлик (31 кун)', '2026-12-01', 31], ['февраль (28 кун)', '2027-02-01', 28], ['7 кунлик', '2026-12-25', 7]]) {
  const d = make(from, n), a = await run(old, d), b = await run(now, d);
  ok(a.log === b.log && a.texts > 500, `${t}: ${b.pages} бет, ${b.texts} та ёзув эскиси билан айнан бир хил`);
  ok(b.work * 4 <= a.work, `${t}: матн териш иши ${a.work} → ${b.work} ҳарф (${(a.work / b.work).toFixed(1)} баравар кам)`);
}
// ---- қисқартириш: тасодифий матн, ҳар хил кенглик, эмодзи ва чегара ҳолатлари ----
{ const W = (s) => { const g = [...s]; return g.reduce((w, c, i) => w + adv(c) + (i ? kern(g[i - 1], c) : 0), 0); }; let diff = 0, k = 0;
  for (let i = 0; i < 4000; i++) { const s = word(rnd(220)) + (i % 9 ? '' : '🚗🔧' + word(5)), max = rnd(70000) - 2000; k++; if (slow(s, max, W) !== now.fitText(s, max, W)) diff++; }
  for (const s of ['', 'А', 'АБ', ' ', '🚗']) for (const max of [-6, 0, 500, 1e6]) { k++; if (slow(s, max, W) !== now.fitText(s, max, W)) diff++; }
  ok(diff === 0, `матнни устунга сиғдириш: ${k} та ҳолатда эскиси билан бир хил` + (diff ? `, фарқ ${diff}` : '')); }
console.log(bad ? `❌ ойлик PDF синови: ${bad} та хато` : '✅ ойлик PDF синови ўтди'); process.exit(bad ? 1 : 0);
