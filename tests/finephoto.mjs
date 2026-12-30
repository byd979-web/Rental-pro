// Жарима расми (rp-hook): ўзбекча E-jarima саҳифаси жарима бўлиб ёзилади, тўлов чеки деб кетмайди. Ишга тушириш: node tests/finephoto.mjs
// Ботнинг ҳақиқий коди сохта база, сохта Telegram ва сохта OCR билан ишлайди. Ҳақиқий мижоз маълумоти йўқ: рақам, сана ва манзил ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpfine-'));
const src = fs.readFileSync(path.join(root, 'supabase', 'functions', 'rp-hook', 'index.ts'), 'utf8')
  .replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href))
  .replace(/^import "\.\.\/_shared\/safe\.ts";$/m, '') + '\n(globalThis as any).__t = { parseFine, fullPlate, looksFine, fineSure, rentersOn, cropScale, nearPlate, pngGray, grayPng, grayParts };\n';
fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);

const OWNER = '1000', UID = 'u-owner';
const T = {
  rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }], rp_ocrlog: [], rp_profiles: [],
  rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }],
  rp_docs: [
    { user_id: UID, coll: 'vehicles', id: 'v1', data: { name: 'Test', plate: '01 A 777 AA' } },
    { user_id: UID, coll: 'vehicles', id: 'v2', data: { name: 'Test2', plate: '01 B 555 BB' } },
    { user_id: UID, coll: 'rentals', id: 'r0', data: { vehicle: 'v1', from: '2026-02-01', end: '2026-10-01', daily: 0, tenant: 'Эски Ҳайдовчи' } }, // эски ёзув: кунлик нарх 0
    { user_id: UID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', from: '2026-12-01', daily: 300000, tenant: 'Тест Ҳайдовчи', driver: 'd1' } },
  ],
};
function q(t) {
  const f = []; let lim = 0;
  const rows = () => { const x = (T[t] ||= []).filter((r) => f.every((p) => p(r))); return lim ? x.slice(0, lim) : x; };
  const b = {
    select: () => b, order: () => b, range: () => b, eq: (k, v) => { f.push((r) => r[k] === v); return b; }, neq: (k, v) => { f.push((r) => r[k] !== v); return b; }, in: (k, v) => { f.push((r) => v.includes(r[k])); return b; }, limit: (n) => { lim = n; return b; },
    maybeSingle: async () => ({ data: rows()[0] || null }),
    upsert: async (r) => { const i = T[t].findIndex((y) => t === 'rp_docs' ? y.coll === r.coll && y.id === r.id : y.key === r.key); if (i >= 0) T[t][i] = r; else T[t].push(r); return { error: null }; },
    update: (v) => { if (T.__err) return { eq() { return this; }, then: (a) => a({ error: { message: 'узилди' } }) }; setTimeout(() => 0); b.__up = v; return b; }, delete: () => b,
    insert: async (r) => { if (t === 'rp_docs' && T[t].some((y) => y.coll === r.coll && y.id === r.id)) return { error: { code: '23505', message: 'duplicate' } }; T[t].push(...[].concat(r)); return { error: null }; },
    then: (a, z) => { if (b.__up) rows().forEach((r) => Object.assign(r, b.__up)); return Promise.resolve({ data: rows(), error: null }).then(a, z); },
  };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), storage: { from: () => ({ upload: async () => ({ error: null }) }) }, auth: { admin: { listUsers: async () => ({ data: { users: [{ id: UID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let sent = [], forwarded = 0, OCR = '';
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('api.ocr.space')) return new Response(JSON.stringify({ ParsedResults: [{ ParsedText: OCR }] }));
  if (url.includes('/file/bot')) return new Response(new Uint8Array([1, 2, 3, 4]));
  if (url.includes('api.telegram.org')) { const m = url.split('/').pop(); sent.push({ m, ...(typeof o.body === 'string' ? JSON.parse(o.body) : {}) }); return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'x.jpg' } : {} })); }
  if (url.includes('/functions/v1/rp-group')) return Response.json({ handled: false }); // Transport гуруҳи ҳали уланмаган
  if (url.includes('/functions/v1/')) { forwarded++; return new Response('ok'); }
  return new Response('{}');
};
await import(pathToFileURL(path.join(tmp, 'bot.js')).href);
const { parseFine, fullPlate, looksFine, fineSure, rentersOn, cropScale } = globalThis.__t;
const photo = async (text) => { OCR = text; sent = []; forwarded = 0; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify({ message: { message_id: 1, from: { id: +OWNER }, chat: { id: +OWNER, type: 'private' }, photo: [{ file_id: 'F', file_size: 9 }] } }) })); return sent.filter((x) => x.m === 'sendMessage').map((x) => x.text).join('\n'); };
const fines = () => T.rp_docs.filter((r) => r.coll === 'fines').map((r) => r.data);

// OCR хатолари билан ўзбекча саҳифа: рақамда вилоят коди йўқ, сумма «UZS», сана ўзбекча
const UZ = (o = {}) => ["SB26000000001", o.st || "To'lanmagan", o.ch ?? "50% chegirma tugashiga:\n05\n02\nkun\n50% chegirma\n24 dekabr gacha", (o.now || "220 000") + " UZS", "Qoidabuzarlik sanasi\nQaror gabul gilingan sana\nModda\nDaviat raqami\nInvoys raqami\nE- Jarima\n9 dekabr 2026\n13 kun oldin\n9 dekabr 2026\n128° -modda, 1-qism", o.plate || "A 777 AA", "SB26000000001\n0,5 bail\nQoidabuzarlik tavsifi\nТест қоидабузарлик\nBatafsil ~\nQoidabuzarlik manzili\nTEST KO'CHASI, 1-UY\nShikoyat qilish", o.end ?? "220 000 UZS 440 000", "To lash"].join('\n');

let f = parseFine(UZ());
ok(f && f.plate === 'A777AA' && f.amount === 440000 && f.shown === 220000 && f.date === '2026-12-09' && f.paid === false && f.ref === 'SB26000000001', 'ўзбекча жарима: рақам, тўлиқ сумма 440 000, 50% 220 000, сана, рақами: ' + JSON.stringify(f));
f = parseFine(UZ({ end: '' })); ok(f.amount === 440000 && f.shown === 220000, 'чизилган сумма ўқилмаса ҳам тўлиқ сумма 440 000');
f = parseFine(UZ({ ch: '30% chegirma', now: '308 000', end: '308 000 UZS 440 000' })); ok(f.amount === 440000 && !f.shown, '30% чегирма, иккала сумма ҳам бор: 440 000');
f = parseFine(UZ({ ch: '30% chegirma', now: '308 000', end: '' })); ok(f.amount === 440000, '30% чегирма, фақат чегирмали сумма: 440 000');
f = parseFine(UZ({ ch: '', now: '440 000', end: '' })); ok(f.amount === 440000 && !f.shown, 'чегирмасиз: 440 000');
f = parseFine(UZ({ st: "To'langan" })); ok(f.paid === true, 'тўланган ҳолати ўқилади');
f = parseFine(UZ({ plate: '01 A 777 AA' })); ok(f.plate === '01A777AA', 'тўлиқ рақам ўзгармайди');
ok(parseFine("To'lov muvaffaqiyatli\n450 000 UZS\n9 dekabr 2026\nPaynet") === null, 'оддий тўлов чеки жарима эмас');
ok(parseFine("Jarima to'lovi\n01 A 777 AA\n220 000 UZS\n9 dekabr 2026") === null, 'жарима тўланган чек аввалгидек чек бўлиб қолади');
// русча саҳифа аввалгидек
f = parseFine('Госномер 01 A 777 AA Сумма штрафа 220 000 сум Дата 9 декабря 2026 128, часть 1 Не оплачено Описание нарушения Тест Подробнее 12345678901234');
ok(f.plate === '01A777AA' && f.amount === 220000 && f.date === '2026-12-09' && f.ref === '12345678901234' && !f.paid, 'русча жарима аввалгидек ўқилади');
// рақамни тўлдириш
ok(fullPlate([{ plate: '01 A 777 AA' }, { plate: '01 B 555 BB' }], 'A777AA') === '01 A 777 AA', 'вилоят коди рўйхатдан тўлдирилади');
ok(fullPlate([{ plate: '01 A 777 AA' }, { plate: '10 A 777 AA' }], 'A777AA') === 'A777AA', 'икки машина мос келса тахмин қилинмайди');

// бот билан бошидан охиригача
let t = await photo(UZ());
ok(forwarded === 0 && fines().length === 1, 'расм чек ботига ўтмайди, битта жарима ёзилади');
ok(fines()[0]?.vehicle === 'v1' && fines()[0].amount === 440000 && fines()[0].date === '2026-12-09' && fines()[0].driverName === 'Тест Ҳайдовчи' && fines()[0].driver === 'd1' && !fines()[0].needsCheck && !fines()[0].paid, 'машина, сумма, сана ва ҳайдовчи тўғри');
ok(/Иловага ёзилди/.test(t), 'жавоб: иловага ёзилди');
t = await photo(UZ()); ok(fines().length === 1 && /аввал ёзилган/.test(t), 'такрор юборилса иккинчи марта ёзилмайди');
t = await photo(UZ({ plate: 'xx' })); ok(forwarded === 0 && fines().length === 1 && /жарима расми/.test(t), 'рақам ўқилмаса: чек деб олинмайди, огоҳлантиради');
t = await photo("To'lov muvaffaqiyatli\n450 000 UZS\nPaynet"); ok(forwarded === 1 && fines().length === 1, 'тўлов чеки аввалгидек чек ботига ўтади');
// Telegram сиққан скриншот: сўзлар бузилган
const BAD = "02-08\nSB20000000088\n50% chenirme\nYama karish .\n220 000 U23\nV dekabr 2020\nT2u-mocia. 1-01m\n01 A 777 AA\nкайдозчиларининг фалгиланган\nNatafall\nGaldabuzorlii manzii!\nTEST KOCHASI\nShiknyat gilish\n220 000 UZS\nCheginna yana 1 kan amal ailadi\nTo lash";
const n0 = fines().length;
t = await photo(BAD); ok(forwarded === 0 && fines().length === n0 && /«Файл» қилиб юборинг/.test(t), 'сиқилган жарима скриншоти: чек деб олинмайди, нотўғри сана ёзилмайди, файл сўралади');
ok(looksFine(BAD) && !looksFine("To'lov muvaffaqiyatli\nQoidabuzarlik uchun jarima\nSB26000000001\n220 000 UZS"), 'жаримани тўлаган чек жарима расми эмас');
for (const [n, c] of Object.entries({ Click: "Перевод успешно\n450 000 сум\n20.12.2026 18:51", Payme: "O'tkazma\n400 000 so'm\nChegirma 0\n21 dekabr 2026", Paynet: "PAYNET\nChek\n300 000 UZS\nHumo\n22.12.2026", Bank: "Квитанция\nСумма 500 000 UZS\nСтатус: Проведено" })) ok(!looksFine(c), n + ' чеки жарима деб олинмайди');
// ишонч: сана ёки тўлиқ сумма ноаниқ бўлса ёзилмайди
ok(fineSure(parseFine(UZ()), '2026-12-23') && !fineSure({ ...parseFine(UZ()), date: '' }, '2026-12-23'), 'санаси ўқилмаган жарима ишончсиз');
ok(!fineSure(parseFine(UZ({ ch: '', end: '' })), '2026-12-23') && fineSure(parseFine(UZ({ ch: '', now: '440 000', end: '' })), '2027-01-20'), 'чегирма даврида фақат битта сумма ўқилса ишончсиз, 30 кундан кейин ишончли');
ok(fullPlate([{ plate: '01 A 777 QC' }], '01A7770C') === '01 A 777 QC', 'Q ҳарфи 0 бўлиб ўқилса ҳам рақам топилади');
// ўша куни ким минган
const R = [{ vehicle: 'v', from: '2026-01-01', end: '2026-03-01', daily: 0, tenant: 'A' }, { vehicle: 'v', from: '2026-03-02', daily: 1000, tenant: 'B' }, { vehicle: 'w', from: '2026-01-01', daily: 1000, tenant: 'C' }];
const who = (d) => rentersOn(R, 'v', d).map((r) => r.tenant).join();
ok(who('2026-02-01') === 'A' && who('2026-12-15') === 'B' && who('2025-12-01') === '', 'жарима ўша куни минган ҳайдовчига тушади, эскиси аралашмайди');
// рақамда ўхшаш белги хато ўқилса (358 → 350): фақат битта машина мос келса олинади
const np = globalThis.__t.nearPlate, CARS = [{ plate: '01 Y 358 ED' }, { plate: '01 Y 285 ED' }, { plate: '01 A 332 QC' }];
ok(np(CARS, 'Y350ED')?.plate === '01 Y 358 ED' && np(CARS, 'Y350ED').miss === 1 && np(CARS, 'Y350CD')?.miss === 2, '350 деб ўқилган 358 топилади');
ok(!np(CARS, 'Y417ED') && !np(CARS, '01Z999ZZ') && !np([{ plate: '01 Y 358 ED' }, { plate: '01 Y 359 ED' }, { plate: '01 Y 350 CD' }], 'Y350ED'), 'бегона рақам ёки икки машина мос келса тахмин қилинмайди');
ok(!fineSure({ ...parseFine(UZ()), ref: 'SB28016113616' }, '2026-12-23') && fineSure({ ...parseFine(UZ()), ref: 'SB26016113616' }, '2026-12-23'), 'қарор рақами йили санага тўғри келмаса расм хира деб олинади');
const n1 = fines().length;
t = await photo(UZ({ plate: 'A 717 AA' }).replaceAll('SB26000000001', 'SB26000000002')); ok(fines().length === n1, '1 ва 7 алмашса аввалги жарима такрор ёзилмайди');
t = await photo(UZ({ plate: 'B 556 BB' }).replaceAll('SB26000000001', 'SB26000000003')); ok(fines().at(-1).vehicle === 'v2' && /🔎 Расмда рақам «B556BB»/.test(t), 'ўхшаш рақам машинага ёзилади ва огоҳлантирилади');
// катта PNG скриншот: 5 хил фильтр ва 3 хил ранг тури тўғри ўқилади, ҳажми кичраяди
{
  const zl = await import('zlib'), W = 7, H = 11, px = (x, y) => [(x * 37 + y * 11) & 255, (x * 5 + y * 90) & 255, (x * y * 13) & 255];
  const crc = (d) => { let c = -1; for (const v of d) { c ^= v; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return (c ^ -1) >>> 0; };
  const ck = (ty, d) => { const h = Buffer.alloc(4), e = Buffer.alloc(4), m = Buffer.concat([Buffer.from(ty), d]); h.writeUInt32BE(d.length); e.writeUInt32BE(crc(m)); return Buffer.concat([h, m, e]); };
  const mk = (ct, dep) => {
    const n = { 2: 3, 6: 4 }[ct], by = dep / 8, bp = n * by, L = W * bp, rows = []; let prev = Buffer.alloc(L);
    for (let y = 0; y < H; y++) {
      const cur = Buffer.alloc(L); for (let x = 0; x < W; x++) for (let c = 0; c < n; c++) { cur[x * bp + c * by] = c === 3 ? 255 : px(x, y)[c]; if (by === 2) cur[x * bp + c * by + 1] = 77; }
      const f = y % 5, o = Buffer.alloc(L + 1); o[0] = f;
      for (let i = 0; i < L; i++) { const a = i >= bp ? cur[i - bp] : 0, u = prev[i], c = i >= bp ? prev[i - bp] : 0, p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); o[i + 1] = cur[i] - [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]; }
      rows.push(o); prev = cur;
    }
    const hd = Buffer.alloc(13); hd.writeUInt32BE(W); hd.writeUInt32BE(H, 4); hd[8] = dep; hd[9] = ct;
    return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ck('IHDR', hd), ck('IDAT', zl.deflateSync(Buffer.concat(rows))), ck('IEND', Buffer.alloc(0))]));
  };
  for (const [ct, dep] of [[2, 8], [6, 8], [6, 16]]) {
    const gr = await globalThis.__t.pngGray(mk(ct, dep)), g = Buffer.from(await globalThis.__t.grayPng(gr.rows, gr.W, gr.H)), n = g.readUInt32BE(33), d = zl.inflateSync(g.subarray(41, 41 + n)); let bad = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [a, b, c] = px(x, y), w = ((a * 77 + b * 150 + c * 29) >> 8) >> 4, v = d[y * 5 + 1 + (x >> 1)]; if ((x & 1 ? v & 15 : v >> 4) !== w) bad++; }
    const pt = (await globalThis.__t.grayParts({ rows: gr.rows, W: 7, H })).map((x) => Buffer.from(x));
    ok(pt.length === 1 && pt[0].readUInt32BE(20) === 11, 'калта расм бўлинмайди');
    const lh = 40, lr = new Uint8Array(5 * lh).map((_, i) => i % 5 ? i & 255 : 0), lp = (await globalThis.__t.grayParts({ rows: lr, W: 7, H: lh })).map((x) => Buffer.from(x)), hs = lp.map((x) => x.readUInt32BE(20));
    ok(hs.join() === '13,13,13,7' && zl.inflateSync(lp[3].subarray(41, 41 + lp[3].readUInt32BE(33))).equals(Buffer.from(lr.subarray(33 * 5))), 'узун расм бўлакларга тўғри бўлинади, охири йўқолмайди: ' + hs);
    ok(!bad && g.readUInt32BE(16) === W && crc(g.subarray(37, 41 + n)) === g.readUInt32BE(41 + n), `PNG тури ${ct}, ${dep} бит: ҳар бир нуқта тўғри`);
  }
}
{
  const whole = UZ().replace(/\n9 dekabr 2026/g, '').replace('\nA 777 AA', ''), part = "Qoidabuzarlik sanasi\n5 dekabr 2026\nQaror qabul qilingan sana\n6 dekabr 2026\nDavlat raqami\n01\nA 777 AA\nInvoys raqami\nSB26000000009";
  ok(parseFine(whole) === null || !fineSure(parseFine(whole), '2026-12-23'), 'рақам ва сана тушиб қолган матн ишончсиз');
  const m = parseFine(part + '\n' + whole); ok(m && m.plate === '01A777AA' && m.date === '2026-12-05' && m.amount === 440000 && fineSure(m, '2026-12-23'), 'бўлак ва бутун расм матни бирга: рақам, сана ва сумма тўлиқ');
}
// v317: «Qaror to'langan» расми. Иловадаги жарима тўланган бўлади, ким тўлагани битта босишда ёзилади
{
  const now = new Date(Date.now() + 5 * 3600e3), day = (n) => new Date(now - n * 864e5).toISOString().slice(0, 10), OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], uzd = (d) => `${+d.slice(8)} ${OY[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
  const R = (d, ref) => `13:28\n←\n${ref}\nv Qaror to'langan\nQoidabuzarlik sanasi\nQaror gabul qilingan sana\nModda\nDavlat raqami\n${uzd(d)}\n8 kun oldin\n${uzd(d)}\n7 kun oldin\n1283-modda, 1-qism\n01 A 777 AA\nInvoys raqami\nYHXXga yuborilgan sana\nE-Jarima\nJarima miqdori\n${ref}\n0.5 ball\n440 000 UZS`;
  const yy = (d) => 'SB' + d.slice(2, 4), F = (id) => T.rp_docs.find((r) => r.coll === 'fines' && r.id === id)?.data, OPS = () => T.rp_docs.filter((r) => r.coll === 'ops').map((r) => ({ id: r.id, ...r.data }));
  const base = (n, o = {}, more = []) => { T.rp_docs = T.rp_docs.filter((r) => r.coll === 'vehicles'); T.rp_docs.push({ user_id: UID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', from: '2020-01-01', daily: 300000, tenant: 'Тест Ҳайдовчи', driver: 'd1' } }, { user_id: UID, coll: 'fines', id: 'f_x', data: { vehicle: 'v1', date: day(n), amount: 440000, driverName: 'Тест Ҳайдовчи', driver: 'd1', paid: false, note: 'Бот орқали', ...o } }, ...more.map(([coll, id, data]) => ({ user_id: UID, coll, id, data }))); return R(day(n), yy(day(n)) + '000000777'); };
  const kbd = () => (sent.find((x) => x.reply_markup)?.reply_markup.inline_keyboard || []).flat().map((x) => x.callback_data);
  const tap = async (data, from = OWNER) => { sent = []; forwarded = 0; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify({ callback_query: { id: 'q', from: { id: +from }, data, message: { message_id: 5, chat: { id: +from } } } }) })); return sent.map((x) => x.text).join('\n'); };
  let t = await photo(base(8));
  ok(F('f_x').paid === true && !F('f_x').payer && F('f_x').paidDate === day(0) && /000000777$/.test(F('f_x').ref) && fines().length === 1 && /Тўланган деб ўқилди/.test(t) && !/🔴/.test(t), 'аввал ёзилган жарима: тўланган бўлди, янгиси қўшилмади');
  ok(kbd().join() === 'fp:d:f_x,fp:o:f_x' && !OPS().length, 'ким тўлагани сўралади, пул ҳали ёзилмайди');
  t = await tap('fp:o:f_x', '555'); ok(!F('f_x').payer && !OPS().length && forwarded === 0, 'бегона одам боса олмайди');
  t = await tap('fp:o:f_x'); let o = OPS();
  ok(o.length === 1 && o[0].id === 'finex_f_x_0' && o[0].kind === 'out' && o[0].amount === 220000 && o[0].fine === 'f_x' && F('f_x').payer === 'owner' && F('f_x').paidAmount === 220000 && F('f_x').paidPct === 50 && F('f_x').payOp === 'finex_f_x_0' && F('f_x').wasPaid && !('id' in F('f_x')), '«Мен тўладим»: 220 000 харажат ва ҳайдовчига қарз');
  await tap('fp:o:f_x'); t = await tap('fp:d:f_x'); ok(OPS().length === 1 && F('f_x').payer === 'owner' && /Аввал белгиланган/.test(t), 'қайта босилса иккинчи марта ёзилмайди');
  t = await photo(R(day(8), yy(day(8)) + '000000777')); ok(/аввалдан тўланган/.test(t) && !kbd().length && OPS().length === 1, 'расм қайта юборилса: аввалдан тўланган, савол йўқ');
  await photo(base(8)); await tap('fp:d:f_x'); ok(F('f_x').payer === 'driver' && F('f_x').paidAmount === 220000 && !OPS().length, '«Ҳайдовчи тўлади»: қарз ҳам, харажат ҳам йўқ');
  await photo(base(20)); ok(kbd().join() === 'fp:d:f_x', '15 кундан ўтган: суммаси ноаниқ, «Мен тўладим» ботда чиқмайди'); t = await tap('fp:o:f_x'); ok(!OPS().length && !F('f_x').payer, 'эски тугма босилса ҳам тахминий сумма ёзилмайди');
  await photo(base(8, { needsCheck: true })); ok(F('f_x').paid && !kbd().length, 'ҳайдовчиси тасдиқланмаган: тўланган бўлади, қарз сўралмайди');
  for (const [c, d] of [['payouts', { amount: 220000, date: day(3) }], ['ops', { kind: 'out', type: 'Жарима', vehicle: 'v1', amount: 220000, date: day(3) }]]) { await photo(base(8, {}, [[c, 'z1', d]])); const n = OPS().length; t = await tap('fp:o:f_x'); ok(OPS().length === n && !F('f_x').payer && /Икки марта/.test(t), c + ': шу пул аввал ёзилган, иккинчи марта айрилмайди'); }
  await photo(base(8)); T.__err = 1; t = await tap('fp:o:f_x'); delete T.__err; ok(OPS().length === 1 && !F('f_x').payer && /яна босинг/.test(t), 'ярмида узилди: хабар берилди'); await tap('fp:o:f_x'); ok(OPS().length === 1 && F('f_x').payer === 'owner', 'қайта босилди: харажат битта, қарз ёзилди');
  t = await photo(base(8, { ref: 'SB26999999999' })); ok(!F('f_x').paid && /рақами бошқа/.test(t), 'қарор рақами бошқа бўлса, ўзи ёпилмайди');
  base(8); T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'fines'); t = await photo(R(day(8), yy(day(8)) + '000000778')); ok(fines().length === 1 && fines()[0].paid && kbd().length === 2 && !/тўланса/.test(t), 'янги, лекин тўланган жарима: тўланган ҳолида ёзилади ва ким тўлагани сўралади');
  t = await photo(base(8).replace("v Qaror to'langan", "Qaror to'lanmagan\n50% chegirma").replace('440 000 UZS', '220 000 UZS 440 000')); ok(!F('f_x').paid && /аввал ёзилган/.test(t), 'тўланмаган жарима расми тўланган қилиб қўймайди');
}
// 17-иш: MIB иловасининг русча экрани. Рақам ва сана йўқ: чек деб кетмайди, тахмин билан ёзилмайди (ўйлаб топилган қарор рақами)
{
  const MIB = (ref, o = {}) => `23:57\n${ref}\n50%\n30%\nБез скидки\nMIB\nСкидка 50% заканчивается через\n14 дней : 16 часов : 38 минут\nНарушение\nПревышение водителями транспортных средств\nустановленной скорости движения\nСтатья нарушения\nШтрафные баллы\nСтоимость штрафа\n440 000 сум\n${o.st || 'К оплате:\n220 000 сум'}\nОбновить\nОплатит друг\nОплатить`;
  const keep = T.rp_docs; T.rp_docs = T.rp_docs.filter((r) => r.coll === 'vehicles'); const n0 = JSON.stringify(T.rp_docs);
  let t = await photo(MIB('ST26000000901'));
  ok(forwarded === 0 && !fines().length && JSON.stringify(T.rp_docs) === n0, 'русча MIB экрани: чек ботига ўтмайди, ҳеч нарса ёзилмайди');
  ok(/440 000/.test(t.replace(/\s/g, ' ')) && /220 000/.test(t.replace(/\s/g, ' ')) && /рақами ва сана йўқ/.test(t) && /PDF/.test(t), 'нима юбориш кераклиги айтилади');
  T.rp_docs.push({ user_id: UID, coll: 'fines', id: 'f_ST26000000901', data: { vehicle: 'v1', date: '2026-12-20', amount: 440000, ref: 'ST26000000901', driverName: 'Тест Ҳайдовчи' } }); const n1 = JSON.stringify(T.rp_docs);
  t = await photo(MIB('ST26000000901')); ok(/аввал ёзилган/.test(t) && /01 A 777 AA/.test(t) && /Тест Ҳайдовчи/.test(t) && JSON.stringify(T.rp_docs) === n1, 'иловада бор бўлса: машинаси ва ҳайдовчиси айтилади, ёзув ўзгармайди');
  t = await photo(MIB('ST26000000902')); ok(!/аввал ёзилган/.test(t), 'бошқа рақамли жарима билан адашмайди');
  t = await photo('Успешно\nОплата штрафа\nСтоимость штрафа\n440 000 сум\nК оплате:\n220 000 сум\nКвитанция'); ok(forwarded === 1, 'тўланган чек аввалгидек чек ботига ўтади');
  T.rp_docs = keep;
}
// 26.12: Road24 «Jarima solish to'g'risidagi qaror». Ичида «transport vositasi» ва рақам бор: техпаспорт деб олинмайди, жарима бўлиб ёзилади (ўйлаб топилган матн)
{
  const DEC = (o = {}) => `23:58\nRoad24\n${o.ref || 'ST26000000555'} - raqamli Jarima solish to'g'risidagi qaror.\n${o.hd ?? '20,12.2026'}\nTEST SHAHRI\nMen, TEST SHAHRI YHXX INSPEKTORI TEST TESTOV\nmaxsus avtomatlashtirilgan foto va video moslamalari orqali qayd etilgan\nANIQLADIM:\n2026-yil 19-dekabr kuni soat 10:15 da${o.sys ? ' (hodisa tizimga\\nkelib tushgan vaqti: ' + o.sys + ')' : ''}\nTEST KO'CHASI\nTESTOV TEST TESTOVICH (01.01.1990)\nmas. Test 1, dom 2, kv. 3\nTEST CAR\nrusumli.\n${o.plate || '01A777AA'}\ndavlat ragam belgili transport vositasida 60km/h tezlik chegaralangan joyda 82km/h tezlikda harakatlanib kelgan, bu bilan MJtKning 128' moddasi 1-qismida nazarda tutilgan huquqbuzarlik sodir etgan.\nQAROR QILAMAN:\nTEST CAR rusumli, ${o.plate || '01A777AA'} davlat ragam belgili transport vositasi mulkdori TESTOV TEST\n(01.01.1990)ga MJtKning 128' moddasi 1-qismiga asosan ${o.sum || '440.000'} ( to'rt yuz qirq ming so'm 00 tiyin)\nmiqdorida jarima belgilansin.\nXABARNOMA\nBank kod 00000\nPut migdon\n440,000\n440,600\n(tort yuz girg ming so'm 00 syin)\nPut migdor\n440,000\n(tort yuz qirq ming so'm 00 tyin)`;
  let d = parseFine(DEC());
  ok(d && d.plate === '01A777AA' && d.amount === 440000 && d.date === '2026-12-20' && d.ref === 'ST26000000555' && !d.paid && d.sure && fineSure(d, '2026-12-26'), 'Road24 қарори: рақам, 440 000 (хато ўқилган 440 600 олинмайди), қарор санаси, рақами: ' + JSON.stringify(d));
  ok(parseFine(DEC({ hd: '' })).date === '2026-12-19', 'қарор санаси ўқилмаса, ҳодиса куни олинади, туғилган сана эмас');
  ok(looksFine(DEC()) && looksFine(DEC({ sum: 'xxx' }).replace(/440[.,]\d00/g, '')), 'қарор жарима деб танилади, суммаси ўқилмаса ҳам');
  T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'fines' && r.coll !== 'documents');
  const v0 = JSON.stringify(T.rp_docs.find((r) => r.id === 'v1').data);
  t = await photo(DEC());
  ok(fines().length === 1 && fines()[0].vehicle === 'v1' && fines()[0].amount === 440000 && fines()[0].date === '2026-12-20' && fines()[0].driver === 'd1' && forwarded === 0, 'бот орқали: жарима ёзилди, машина ва ҳайдовчи тўғри: ' + t.slice(0, 200));
  ok(JSON.stringify(T.rp_docs.find((r) => r.id === 'v1').data) === v0 && !T.rp_docs.some((r) => r.coll === 'documents' && /Техпаспорт/.test(r.data?.kind || '')) && !/Техпаспорт/.test(t), 'машина маълумоти ўзгармади, техпаспорт деб сақланмади');
  t = await photo(DEC()); ok(fines().length === 1 && /аввал ёзилган/.test(t), 'иккинчи одам ҳам юборса, такрор ёзилмайди');
  // v332 (эга 29.12): PDF'даги «tizimga kelib tushgan vaqti» ўқилади; аввал нотўғри санага ёзилган тўланмаган жарима PDF бўйича ўзи тузатилади, сўралмайди
  ok(parseFine(DEC({ sys: '2026-12-19 12:00:05' })).sysAt === '2026-12-19T12:00:05+05:00' && parseFine(DEC()).sysAt === '', 'PDF: тизимга келиб тушган вақти ўқилди');
  { const f0 = T.rp_docs.find((r) => r.coll === 'fines'); f0.data = { ...f0.data, date: '2026-12-19' }; }
  t = await photo(DEC({ sys: '2026-12-19 12:00:05' }));
  { const f1 = fines()[0]; ok(fines().length === 1 && f1.date === '2026-12-20' && f1.dateWas === '2026-12-19' && f1.sysAt === '2026-12-19T12:00:05+05:00' && /PDF бўйича янгиланди/.test(t) && !/Ҳа|Йўқ/.test(t), 'аввалги жарима санаси ва вақти PDF бўйича тузатилди, сўралмади: ' + t.replace(/<[^>]+>/g, '').slice(0, 220)); }
  t = await photo(DEC({ sys: '2026-12-19 12:00:05' })); ok(fines().length === 1 && /аввал ёзилган/.test(t) && !/янгиланди/.test(t), 'учинчи марта: ўзгариш йўқ, такрор ёзилмайди');
  { const f0 = T.rp_docs.find((r) => r.coll === 'fines'); f0.data = { ...f0.data, date: '2026-12-18', paid: true, paidAmount: 220000 }; }
  t = await photo(DEC({ sys: '2026-12-19 13:00:00' })); ok(fines()[0].date === '2026-12-18' && fines()[0].sysAt === '2026-12-19T12:00:05+05:00', 'тўланган жаримага тегилмайди (пул ҳисоби ўзгармайди)');
  T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'fines');
  t = await photo(DEC({ sys: '2026-12-19 12:00:05' })); ok(fines().length === 1 && fines()[0].sysAt === '2026-12-19T12:00:05+05:00', 'янги жаримага келиб тушган вақти ёзилди');
  // 29.12 (эга): «O'sha kuni kim mingan bo'lsa, shunga yozilishi kerak» — ҳайдовчи ҳодиса кунига қараб, қарор кунига эмас
  ok(parseFine(DEC()).vdate === '2026-12-19' && parseFine(DEC()).date === '2026-12-20', 'ҳодиса куни (19.12) ва қарор санаси (20.12) алоҳида ўқилди');
  { const R1 = T.rp_docs.find((r) => r.id === 'r1'), was = { ...R1.data }; R1.data = { ...R1.data, end: '2026-12-19' }; T.rp_docs.push({ user_id: UID, coll: 'rentals', id: 'r9', data: { vehicle: 'v1', from: '2026-12-20', daily: 300000, tenant: 'Янги Ҳайдовчи', driver: 'd9' } });
    T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'fines'); await photo(DEC({ ref: 'ST26000000777' }));
    ok(fines()[0]?.driver === 'd1' && fines()[0]?.vdate === '2026-12-19', 'жарима ҳодиса куни ҳайдаган d1 га ёзилди (20.12 дан бошқа ҳайдовчи): ' + fines()[0]?.driver);
    R1.data = was; T.rp_docs = T.rp_docs.filter((r) => r.id !== 'r9' && r.coll !== 'fines'); await photo(DEC({ sys: '2026-12-19 12:00:05' })); }
  // 29.12: жарима тури ва модда (128' → OCR «1283» ҳам) номга ва карточкага ёзилади
  ok(fines()[0].vtype === 'тезлик 82 (60 ўрнига)', 'жарима тури ўқилди: ' + fines()[0].vtype);
  ok(parseFine(DEC().replace(/128' moddasi/g, '1283 moddasi')).place === 'MJtK 128³-модда 1-қисм', '«1283 moddasi» 128³ деб ўқилди, 283 эмас: ' + parseFine(DEC().replace(/128' moddasi/g, '1283 moddasi')).place);
  ok(parseFine(DEC().replace('60km/h tezlik chegaralangan joyda 82km/h tezlikda harakatlanib kelgan, bu bilan', "Xaydovchi svetoforning tagiqlovchi ishorasiga bo ysunmagan O'zbekiston Respublikasi")).vtype === 'қизил чироқ', 'қизил чироқ жаримаси танилди');
}
const cs = globalThis.__t.cropScale, im = { width: 2, height: 4, data: new Uint8Array(32).map((_, i) => i % 4 === 3 ? 255 : Math.floor(i / 8) * 80) };
const c1 = cs(im, 1, 2, 1), c3 = cs(im, 1, 2, 3);
ok(c1.width === 2 && c1.height === 2 && c1.data[0] === 80 && c1.data[8] === 160 && c3.width === 6 && c3.height === 6 && c3.data[0] === 80 && c3.data[c3.data.length - 4] === 160, 'расм бўлаги тўғри кесилади ва катталашади');
if (fails) { console.log(fails + ' та хато'); process.exit(1); }
console.log('Жарима расми: ҳаммаси ўтди');
process.exit(0);
