// Чек текшируви (23.12): сумма, вақт ва тўлов рақами тўғри ўқиладими, эски ёки такрорий чек ва чек эмас расм ушланадими,
// кам тўласа ҳайдовчига «яна қанча» тўғри айтиладими. Ботнинг ҳақиқий коди сохта база, сохта Telegram ва сохта OCR билан ишлайди.
// Ишга тушириш: node tests/receipt.mjs. Ҳамма исм, рақам ва чек ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
function build(name, tail = '') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rprc-')), fn = path.join(root, 'supabase', 'functions', name);
  let src = fs.readFileSync(path.join(fn, 'index.ts'), 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '').replace(/"\.\.\/_shared\/(doctype|pdf|change|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href))
    .replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '')) + tail;
  for (const f of ['parse.js', 'qa.js']) src = src.replace(`"./${f}"`, JSON.stringify(pathToFileURL(path.join(fn, f)).href));
  fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);
  return pathToFileURL(path.join(tmp, 'bot.js')).href;
}
const OWNER = '1000', DRV = '5000', OUID = 'u-owner';
const iso = (n) => new Date(Date.now() + 5 * 36e5 - n * 864e5).toISOString().slice(0, 10), dm = (d) => d.split('-').reverse().join('.');
const T = {}; let nid = 1, files = {}, ocr = {}, ocrCalls = 0, failReceiptRange = -1;
function reset() {
  Object.assign(T, {
    rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }], rp_config: [{ key: 'webhook_secret', value: 'S' }],
    rp_tenant_chats: [{ user_id: OUID, phone9: '901112233', chat_id: +DRV }], rp_receipts: [],
    rp_docs: [
      { user_id: OUID, coll: 'drivers', id: 'd1', data: { name: 'Sinov Haydovchi', phone: '+998 90 111 22 33' } },
      { user_id: OUID, coll: 'vehicles', id: 'v1', data: { plate: '01X000XX', name: 'Test Car' } },
      { user_id: OUID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', driver: 'd1', tenant: 'Sinov Haydovchi', from: iso(4), daily: 100000, offDays: 0 } },
    ],
  });
}
const doc = (coll, id, data) => T.rp_docs.push({ user_id: OUID, coll, id, data });
function q(t) {
  const f = []; let mode = 'select', lim = 0, val, start = null, end = null;
  const rows = () => { const x = (T[t] ||= []).filter((r) => f.every((g) => g(r))); return start != null ? x.slice(start, end + 1) : lim ? x.slice(0, lim) : t === "rp_receipts" ? x.slice(0, 1000) : x; };
  const run = () => {
    if (mode === 'insert') { if (t === 'rp_receipts' && T[t].some((r) => r.tg_unique && r.tg_unique === val.tg_unique)) return { data: null, error: { message: 'duplicate' } }; const r = { id: 'rc' + String(nid++).padStart(6, '0') + '-x', created_at: new Date().toISOString(), ...val }; (T[t] ||= []).push(r); return { data: [r], error: null }; }
    if (t === 'rp_receipts' && start != null && start === failReceiptRange) return { data: null, error: { message: 'synthetic storage error' } };
    const d = rows();
    if (mode === 'update') d.forEach((r) => Object.assign(r, val));
    return { data: d, error: null, count: d.length };
  };
  const one = () => { const r = run(); return Promise.resolve({ ...r, data: r.data ? r.data[0] || null : null }); };
  const b = {
    select: () => b, order: () => b, range(a, z) { start = a; end = z; return b; }, limit(n) { lim = n; return b; },
    eq(k, v) { f.push((r) => String(r[k]) === String(v)); return b; }, in(k, v) { f.push((r) => v.includes(r[k])); return b; }, gte(k, v) { f.push((r) => r[k] >= v); return b; },
    contains(k, v) { f.push((r) => Object.entries(v).every(([a, c]) => r[k]?.[a] === c)); return b; },
    insert(v) { mode = 'insert'; val = v; return b; }, update(v) { mode = 'update'; val = v; return b; },
    upsert(xs) { for (const x of [].concat(xs)) { const i = (T[t] ||= []).findIndex((y) => t === 'rp_config' ? y.key === x.key : y.id === x.id && y.coll === x.coll); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push(x); } return Promise.resolve({ error: null }); },
    single: one, maybeSingle: one, then: (a, c) => Promise.resolve(run()).then(a, c),
  };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), storage: { from: () => ({ upload: async () => ({ error: null }) }) }, auth: { admin: { getUserById: async () => ({ data: { user: { user_metadata: { tg_id: OWNER } } } }), listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) }, getUser: async () => ({ data: {} }) } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let sent = [], pdfReads = 0, nativePdf = {};
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.endsWith('/rp-pdf')) { pdfReads++; const v = nativePdf[new TextDecoder().decode(o.body)]; return v === 'ERROR' ? new Response('{}', { status: 503 }) : Response.json(v || { text: '', locked: false }); }
  if (url.includes('/file/bot')) return new Response(files[url.split('/').pop()] || url);
  if (url.includes('ocr.space')) { ocrCalls++; const e = o.body.get('OCREngine'), txt = await o.body.get('file').text(), r = ocr[txt] || {}; const v = e === '1' ? r.two ?? r.one : r.one; return new Response(JSON.stringify(v === 'ERR' ? { IsErroredOnProcessing: true, ErrorMessage: 'E500' } : { ParsedResults: [{ ParsedText: v || '' }] })); }
  const m = url.split('/').pop(), body = JSON.parse(o.body || '{}'); sent.push({ m, ...body });
  return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'p/' + body.file_id } : { message_id: 900 + sent.length } }));
};
await import(build('rp-bot', '\nglobalThis.__p={parseReceipt,sameReceipt,txnRel,notReceipt,driverDebt,loadUser,targetsFor,findSame};'));
const bot = handler, { parseReceipt, txnRel, notReceipt } = globalThis.__p;
await import(build('rp-hook2')); const hook2 = handler;
const post = async (upd, h = bot) => { sent = []; await h(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
let mid = 1;
const send = (fid, text, two) => { files[fid] = 'BYTES-' + fid; ocr['BYTES-' + fid] = { one: text, two }; return post({ message: { message_id: mid++, from: { id: +DRV, first_name: 'S' }, chat: { id: +DRV, type: 'private' }, photo: [{ file_id: fid, file_unique_id: 'U' + fid, file_size: 1000 }] } }); };
const press = (data) => post({ callback_query: { id: 'q', from: { id: +OWNER }, data, message: { chat: { id: +OWNER }, message_id: 7, caption: 'x' } } });
const toDrv = (s) => s.filter((x) => x.m === 'sendMessage' && String(x.chat_id) === DRV && !/текширилмоқда…/.test(x.text)).map((x) => x.text).join('\n');
const toOwn = (s) => s.find((x) => (x.m === 'sendPhoto' || x.m === 'sendDocument') && String(x.chat_id) === OWNER) || {};
const btns = (x) => (x.reply_markup?.inline_keyboard || []).flat().map((b) => b.callback_data || 'app');
const ops = () => T.rp_docs.filter((r) => r.coll === 'ops');
const last = () => T.rp_receipts[T.rp_receipts.length - 1];
// чек намуналари
const hamkor = ({ sum = '300 000', id = 'beae71a9-ded5-4246-961d-6b\n43cae0b225', d = iso(0), t = '17:37', clock = '' } = {}) => `${clock}\n® Hamkor Bank\n${sum} сум\nУспешно\nВид транзакции:\nПеревод на карту\nОтправитель:\nSINOV S.\nИсточник:\n9860 16•••••• 7322\nПолучатель:\nTEST T.\nКарта получателя:\n5614 68.. ...• 8071\nСумма комиссии:\n2 530 сум\nID транзакции:\n${id}\nДата:\n${dm(d)} ${t}`;
const click = ({ sum = '300 000', no = '5420031884', d = iso(0), t = '07:35' } = {}) => `O click\nPerevod P2P\nСумма\n${sum} сум\nКомиссия\n0 сум\nНомер платежа\n${no}\nВремя проведения\n${t} ${dm(d)}\nКарта списания\n561468******2604\nСтатус\nУспешно\nКарта получателя\n561468****7244\nTo'landi\n${dm(iso(0))}, 22:26:06\n+998 71 231 08 80`;

// ---- 1) ўқиш
let P = parseReceipt(hamkor({ clock: '21:05', d: '2026-12-17' }));
ok(P.amount === 300000 && P.conf === 'high', 'банк чеки: сумма 300 000');
ok(P.date === '2026-12-17' && P.time === '17:37', 'вақт чекдан олинади, телефон соатидан (21:05) эмас: ' + P.time);
ok(P.txn === 'BEAE71A9-DED5-4246-961D-6B43CAE0B225', 'узун тўлов рақами тўлиқ: ' + P.txn);
P = parseReceipt('506 000 сум Успешно Перевод на карту Источник: 9860 16•••••• 7322 Карта получателя: 5614 68.. ...• 8071 Дата: 16.12.2026 16:47');
ok(P.amount === 506000, 'карта рақами сумма деб ўқилмайди: ' + P.amount);
P = parseReceipt(click({ d: '2026-11-13' }));
ok(P.amount === 300000 && P.txn === '5420031884' && P.time === '07:35' && P.date === '2026-11-13' && P.card === '2604' && P.ok, 'Click чеки аввалгидек тўғри');
ok(parseReceipt('21:10\n300 000 сум\nУспешно\n17.12.2026').time === null, 'чекда вақт бўлмаса, телефон соати ёзилмайди');
ok(parseReceipt('Сумма комиссии 2 530 сум Успешно').amount === null, 'фақат комиссия кўринса, у сумма деб олинмайди');
ok(parseReceipt('To‘lov 9 dekabr 2026 220 000 so‘m').amount === 220000, '«9 dekabr 2026» даги йил сумма эмас');
ok(txnRel('421a8ael-5125-4ecb-87d1-b713leldc227', '421A8AE1-5125-4ECB-87D1-B7131E1DC227') === 'same', 'l/1 фарқи: бир хил рақам');
ok(txnRel('5635BF8A-AE9A-4B5B-', '5635bf8a-ae9a-4b5b-a324-610a78f9c4cb') === 'same' && txnRel('5420031884', '5420031885') === 'diff', 'қисман ўқилган рақам танилади, бошқа рақам бошқа');
ok(notReceipt('Дата постановления Жарима 220 000 сум', parseReceipt('Жарима 220 000 сум')) === 'fine', 'жарима қарори чек эмас');

// ---- 2) кам тўлов: қарз 5 кун × 100 000 = 500 000
reset(); let s = await send('A', hamkor());
ok(/Кам тўладингиз/.test(toDrv(s)) && /Чекда: 300 000/.test(toDrv(s)) && /Қарзингиз: 500 000/.test(toDrv(s)) && /Яна тўлашингиз керак: 200 000/.test(toDrv(s)), 'кам тўлов: «яна 200 000 сўм»');
ok(btns(toOwn(s)).some((x) => x.startsWith('rc:ok')) && ops().length === 0, 'эгага «Қабул» тугмаси борди, пул ҳали ёзилмади');
ok(ocrCalls === 1, 'аниқ чек бир марта ўқилади (тез)');
s = await send('B', click({ sum: '150 000' }));
ok(/Олдинги текширилаётган чекларингиз: 300 000/.test(toDrv(s)) && /Яна тўлашингиз керак: 50 000/.test(toDrv(s)), 'иккинчи чек: олдингиси ҳисобга олинади, яна 50 000');
s = await send('C', click({ sum: '50 000', no: '5420039999', t: '08:00' }));
ok(/Чек юборилди/.test(toDrv(s)) && !/Кам/.test(toDrv(s)), 'тўлиқ ёпилса «кам» дейилмайди');
s = await press('rc:ok:' + T.rp_receipts[0].id);
ok(ops().length === 1 && ops()[0].data.amount === 300000 && ops()[0].data.rental === 'r1' && toDrv(s) === '', 'эга қабул қилди: 300 000 ёзилди, ҳайдовчига хабар йўқ');
ok(/Қолган қарз: 200 000/.test(s.find((x) => x.m === 'editMessageCaption').caption), 'эгага қолган қарз 200 000');

// жарима ва олдинги ижара: қарз «💰 Баланс» билан бир хил
reset(); doc('fines', 'f1', { vehicle: 'v1', driver: 'd1', date: iso(1), amount: 220000 }); doc('rentals', 'r0', { vehicle: 'v1', driver: 'd1', tenant: 'Sinov Haydovchi', from: iso(20), end: iso(10), daily: 90000, offDays: 0 }); doc('ops', 'o1', { kind: 'in', rental: 'r0', amount: 700000, date: iso(12) });
s = await post({ message: { message_id: mid++, from: { id: +DRV }, chat: { id: +DRV, type: 'private' }, text: '💰 Баланс' } }, hook2);
const bal = /Қарзингиз: ([\d\s]+) сўм/.exec(s.map((x) => x.text || '').join('\n'))?.[1].trim().replace(/\s/g, ' ');
s = await send('D', hamkor());
const got = /Қарзингиз: ([\d\s]+) сўм/.exec(toDrv(s))?.[1].trim().replace(/\s/g, ' ');
ok(bal && bal === got && bal === '810 000', `қарз «Баланс» билан бир хил: ${bal} = ${got}`);
ok(/жарима: 110 000/.test(toDrv(s)) && /Яна тўлашингиз керак: 510 000/.test(toDrv(s)), 'жарима чегирмаси билан (50%: 110 000) алоҳида кўрсатилди, яна 510 000');
for (const [n, w] of [[15, 110000], [16, 154000], [30, 154000], [31, 220000]]) { // v332: қарордан 15 кун кейин ҳам 50%, 16-кундан 70%, 31-кундан 100% (иловадаги fineNow билан бир хил)
  reset(); doc('fines', 'f1', { vehicle: 'v1', driver: 'd1', date: iso(n), amount: 220000 });
  const { driverDebt, loadUser, targetsFor } = globalThis.__p, u = await loadUser(T.rp_docs[0].user_id), d = driverDebt(u, iso(0), ['901112233'], targetsFor(u, iso(0), null).find((x) => x.id === 'r1'));
  const t = (await post({ message: { message_id: mid++, from: { id: +DRV }, chat: { id: +DRV, type: 'private' }, text: '💰 Баланс' } }, hook2)).map((x) => x.text || '').join('\n');
  ok(d.fine === w && d.debt === 500000 + w && t.replace(/\s/g, '').includes('Қарзингиз:' + (500000 + w) + 'сўм'), `жарима қарордан ${n} кун кейин: ${w}, иккала ботда бир хил`);
}

// v303: жаримани ким тўлади. Ҳайдовчи ўзи тўласа қарз йўқ, биз тўласак тўланган сумма қарз; қайтарган пули ижарага кирмайди
const fdoc = (id, x) => doc('fines', id, { vehicle: 'v1', driver: 'd1', date: iso(2), amount: 220000, paid: true, paidDate: iso(1), paidAmount: 110000, ...x });
const balOf = async () => { const t = (await post({ message: { message_id: mid++, from: { id: +DRV }, chat: { id: +DRV, type: 'private' }, text: '💰 Баланс' } }, hook2)).map((x) => x.text || '').join('\n'); return { t, v: /Қарзингиз: ([\d\s]+) сўм/.exec(t)?.[1].replace(/\D/g, '') }; };
const botDebt = async (id) => { const { driverDebt, loadUser, targetsFor } = globalThis.__p, uid = T.rp_docs[0].user_id, u = await loadUser(uid), row = targetsFor(u, iso(0), null).find((x) => x.id === 'r1'); return driverDebt(u, iso(0), ['901112233'], row); };
reset(); fdoc('f1', { payer: 'driver' });
let b1 = await balOf(); ok(b1.v === '500000' && !/жарима/.test(b1.t) && (await botDebt()).debt === 500000, 'ҳайдовчи ўзи тўлаган жарима қарз эмас');
reset(); fdoc('f1', { payer: 'owner' });
b1 = await balOf(); ok(b1.v === '610000' && /Сиз учун тўланган жарима: 110\s000/.test(b1.t) && (await botDebt()).debt === 610000, 'биз тўлаган жарима: тўланган 110 000 қарз, иккала ботда бир хил');
s = await send('F1', hamkor({ sum: '110 000' }));
ok(btns(toOwn(s)).some((x) => x.startsWith('rc:fine:')) && /Жарима пули/.test(toOwn(s).caption), 'чек келганда «Жарима пули» тугмаси бор');
await press('rc:fine:' + last().id);
ok(ops().length === 1 && ops()[0].data.fine === 'f1' && !ops()[0].data.rental && ops()[0].data.amount === 110000 && (await botDebt()).debt === 500000 && (await balOf()).v === '500000', '«Жарима пули»: жарима қарзи ёпилди, ижарага ёзилмади');
await press('rc:fine:' + last().id); ok(ops().length === 1, 'икки марта босилса ҳам битта ёзув');
reset(); fdoc('f1', { payer: 'owner' }); await send('F2', hamkor()); await press('rc:fine:' + last().id);
ok(ops().length === 2 && ops().find((o) => o.data.fine)?.data.amount === 110000 && ops().find((o) => o.data.rental === 'r1')?.data.amount === 190000, 'ортиқча пул ижарага ёзилади: 110 000 + 190 000');
reset(); fdoc('f1', { payer: 'owner' }); await send('F3', hamkor({ sum: '110 000' })); doc('ops', 'fineb_f1_0', { kind: 'in', type: 'Жарима қайтими', vehicle: 'v1', fine: 'f1', amount: 110000, date: iso(0) });
await press('rc:ok:' + last().id); ok(ops().length === 1, 'иловада ёзилган жарима пули чекдан иккинчи марта ёзилмайди');
reset(); fdoc('f1', { payer: 'owner', paidAmount: 110000 }); doc('ops', 'fineb_f1_0', { kind: 'in', type: 'Жарима қайтими', vehicle: 'v1', fine: 'f1', amount: 110000, date: iso(0) }); { const x = await send('F5', hamkor({ sum: '110 000', d: iso(3) })), B = btns(toOwn(x)), n = ops().length; ok(/жарима қарзи учун аввал ёзилган/.test(toOwn(x).caption) && B.some((y) => y.startsWith('rc:was')) && !B.some((y) => y.startsWith('rc:ok')) && !/ҳисобга олинган/.test(toDrv(x)), 'жарима қарзи иловада ёпилган, чеки бошқа санада: эгадан сўралади'); await press('rc:ok:' + last().id); ok(ops().length === n, 'эски «Қабул» босилса ҳам ижарага иккинчи марта ёзилмади'); await press('rc:was:' + last().id); ok(ops().length === n && last().status === 'approved', '«такрор ёзилмасин»: ёзув қўшилмади'); }
reset(); fdoc('f1', { paid: true }); ok(!btns(toOwn(await send('F4', hamkor()))).some((x) => x.startsWith('rc:fine:')) && (await botDebt()).debt === 500000, 'эски, белгиланмаган тўланган жарима аввалгидек қарз эмас');

// ---- 3) эски чек қайта юборилди
reset(); await send('E', hamkor({ clock: '17:40' })); await press('rc:ok:' + last().id);
s = await send('E2', hamkor({ clock: '21:05', id: 'beae7la9-ded5-4246-961d-6b' }));
ok(/аввал юборилган/.test(toDrv(s)) && /ҚАЙТА ЮБОРИЛГАН ЧЕК/.test(toOwn(s).caption) && !btns(toOwn(s)).length, 'янги скриншот қилинган эски чек ушланди, иккала томонга хабар, «Қабул» йўқ');
ok(last().status === 'rejected' && ops().length === 1, 'такрорий чек ёзилмади');
s = await send('E', hamkor());
ok(/аввал юборилган/.test(toDrv(s)) && ops().length === 1, 'айнан ўша расм ҳам ушланади');
s = await send('F', hamkor({ id: 'aaaa1111-bbbb-4222-8333-cccc44445555', t: '18:01' }));
ok(btns(toOwn(s)).some((x) => x.startsWith('rc:ok')), 'шу куни шу суммада бошқа вақтдаги янги тўлов такрорий деб рад этилмайди');
reset(); await send('G', click()); await press('rc:no:' + last().id);
s = await send('G2', click() + '\n ');
ok(/РАД ЭТИЛГАН/.test(toOwn(s).caption) && btns(toOwn(s)).some((x) => x.startsWith('rc:ok')), 'рад этилган чек яна келса, эгага айтилади, қарор эгада');
// Telegram битта хабарни икки марта етказса
reset(); files.R = 'BYTES-R'; ocr['BYTES-R'] = { one: click() }; const upd = { message: { message_id: 7777, from: { id: +DRV }, chat: { id: +DRV, type: 'private' }, photo: [{ file_id: 'R', file_unique_id: 'UR', file_size: 1 }] } };
await post(upd); s = await post(upd);
ok(s.length === 0 && T.rp_receipts.length === 1, 'Telegram хабарни қайта етказса, «такрорий» деб айбланмайди');

// ---- 4) чек эмас, хато, эски
reset(); s = await send('H', '5:00 1 . 4G RAJAB OYI 30 KUNLIK TAQVIMI 10-DEKABR 2026 - 8-YANVAR 2027 9202');
ok(/тўлов чекига ўхшамайди/.test(toDrv(s)) && /Чек эмас/.test(toOwn(s).caption) && !btns(toOwn(s)).length && last().status === 'rejected', 'тақвим расми чек деб қабул қилинмади');
reset(); T.rp_allowed.push({ tg_id: '4000', role: 'user', shared: true, can_approve: true }); T.rp_config.push({ key: 'gps_alert_to', value: '4000' });
{ const inv = (x) => x.filter((y) => String(y.chat_id) === '4000');
  await new Promise((r) => setTimeout(r, 0));
  let x = await send('H', '5:00 1 . 4G RAJAB OYI 30 KUNLIK TAQVIMI 10-DEKABR 2026 - 8-YANVAR 2027 9202'); ok(inv(x).length === 1 && /Чек эмас/.test(inv(x)[0].caption) && /Чек эмас/.test(toOwn(x).caption), 'v323: «чек эмас» огоҳлантириши Бекзодга ҳам боради');
  x = await send('E', hamkor({ clock: '17:40' })); ok(!inv(x).length && btns(toOwn(x)).length > 0, 'тасдиқлаш тугмали чек фақат эгада'); await press('rc:ok:' + last().id);
  x = await send('E2', hamkor({ clock: '21:05', id: 'beae7la9-ded5-4246-961d-6b' })); ok(inv(x).length === 1 && /ҚАЙТА ЮБОРИЛГАН/.test(inv(x)[0].caption), 'v323: қайта юборилган чек огоҳлантириши Бекзодга ҳам'); }
reset(); s = await send('I', ''); ok(/ёзув ўқилмади/.test(toDrv(s)) && last().status === 'rejected', 'ёзувсиз расм: тиниқ скриншот сўралди');
s = await send('J', 'ERR', 'ERR'); ok(/админ текширади/.test(toDrv(s)) && last().status === 'pending' && !btns(toOwn(s)).some((x) => x.startsWith('rc:ok')), 'ўқиш хизмати ишламаса, чек йўқолмайди: эгага боради');
s = await send('K', click({ no: '5420031111' }).replace('Успешно', 'Ошибка').replace("To'landi", ''));
ok(/ўтмагани/.test(toDrv(s)) && !btns(toOwn(s)).some((x) => x.startsWith('rc:ok')), 'ўтмаган тўлов: ҳайдовчига айтилади, «Қабул» йўқ');
s = await send('L', click({ no: '5420032222', d: iso(12) })); ok(/Чек эски/.test(toDrv(s)) && /12 кун олдин/.test(toDrv(s)), 'эски сана айтилади');
reset(); s = await send('M', '596 000\nУспешно\n' + dm(iso(0)), hamkor({ sum: '506 000' }));
ok(last().amount === 506000 && last().flags.sure, 'биринчи ўқиш ноаниқ: иккинчисидан тўғри сумма олинди');
reset(); s = await send('N', '596 000 сум\nперевод', '506 000 сум\nперевод Успешно');
ok(/Иккинчи ўқишда бошқа сумма/.test(toOwn(s).caption) && !/Яна тўлашингиз/.test(toDrv(s)), 'икки ўқишда сумма ҳар хил: эгага айтилади, ҳайдовчига тахминий қарз ёзилмайди');

// ---- 5) Hisobchi/Excel'дан аввал ёзилган тўлов
reset(); doc('ops', 'hx_1', { kind: 'in', rental: 'r1', amount: 300000, date: iso(0) });
s = await send('O', click()); let b = btns(toOwn(s));
ok(/иловада аввал ёзилган/.test(toOwn(s).caption) && b.some((x) => x.startsWith('rc:was')) && b.some((x) => x.startsWith('rc:add')) && !b.some((x) => x.startsWith('rc:ok')), 'аввал ёзилган тўлов эгага айтилди, икки танлов');
ok(/аввал ҳисобга олинган/.test(toDrv(s)) && /Қарзингиз: <b>200 000/.test(toDrv(s)), 'ҳайдовчига: ҳисобга олинган, қарз 200 000 (икки марта айрилмади)');
await press('rc:was:' + last().id); ok(ops().length === 1 && last().status === 'approved', '«такрор ёзилмасин»: иккинчи ёзув йўқ');
reset(); await send('Q', click()); doc('ops', 'xl_1', { kind: 'in', rental: 'r1', amount: 300000, date: iso(0) });
s = await press('rc:ok:' + last().id);
ok(ops().length === 1 && last().status === 'pending' && s.some((x) => x.m === 'answerCallbackQuery' && x.show_alert), 'чекдан кейин Excel’дан ёзилган бўлса, «Қабул» икки марта ёздирмайди');
await press('rc:add:' + last().id); ok(ops().length === 2 && last().status === 'approved', '«бошқа тўлов» танланса қўшилади');

// ---- 6) квартира
reset(); T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'rentals' && r.coll !== 'drivers'); doc('properties', 'p1', { name: 'Uy' });
doc('contracts', 'c1', { property: 'p1', tenant: 'Sinov Ijarachi', phone: '901112233', start: iso(5), rent: 200, day: +iso(5).slice(8) });
doc('settings', 'rate-' + iso(0), { rate: 12000 });
s = await send('S', click({ sum: '1 200 000' }));
ok(/Яна тўлашингиз керак: \$ 100 \(1 200 000 сўм\)/.test(toDrv(s)), 'квартира: $ 200 дан $ 100 тўланди, яна $ 100 (1 200 000 сўм)');
s = await press('rc:ok:' + last().id);
{ const o = ops().at(-1).data; ok(o.amount === 1200000 && o.usd === 100 && o.usdRate === 12000 && o.contract === 'c1', 'тасдиқда сўм, курс ва $ ёзувда қолади ' + JSON.stringify([o.amount, o.usd, o.usdRate])); }
ok(s.some((x) => /= \$ 100 \(курс 12.000\)/.test(x.caption || '') && /Қолган қарз: \$ 100/.test(x.caption)), 'эгага: $ 100, курс, қолган қарз $ 100');

// ---- 7) A6 (29.12): ҳайдовчи чекини фақат Муҳаммадали ва Manzul тасдиқлайди
{
  const M1 = '2001', M2 = '2002', BEK = '4000';
  const pressAs = (who, data) => post({ callback_query: { id: 'q', from: { id: +who }, data, message: { chat: { id: +who }, message_id: 7, caption: 'x' } } });
  const toId = (s, id) => s.find((x) => (x.m === 'sendPhoto' || x.m === 'sendDocument') && String(x.chat_id) === id) || {};
  const setup = () => { reset(); T.rp_allowed.push({ tg_id: M1, role: 'user', shared: true, can_approve: true }, { tg_id: M2, role: 'user', shared: true, can_approve: true }, { tg_id: BEK, role: 'user', shared: true, can_approve: true }); };
  setup(); T.rp_config.push({ key: 'receipt_approvers', value: M1 + ',' + M2 });
  s = await send('A6a', hamkor({ sum: '100 000' }));
  ok(btns(toId(s, M1)).some((x) => x.startsWith('rc:ok')) && btns(toId(s, M2)).some((x) => x.startsWith('rc:ok')), 'A6: тугмали чек Муҳаммадали ва Manzul аккаунтларига борди');
  ok(!!toOwn(s).caption && !btns(toOwn(s)).some((x) => x.startsWith('rc:')) && /Муҳаммадали тасдиқлайди/.test(toOwn(s).caption), 'A6: эгага тугмасиз нусха, «Муҳаммадали тасдиқлайди»');
  ok(!btns(toId(s, BEK)).length, 'A6: Бекзодга тугмали чек бормади');
  const id = last().id;
  s = await press('rc:ok:' + id);
  ok(last().status === 'pending' && ops().length === 0 && s.some((x) => x.m === 'answerCallbackQuery' && /Муҳаммадали тасдиқлайди/.test(x.text || '')), 'A6: эга «Қабул»ни босса, ўтмайди, пул ёзилмайди');
  s = await pressAs(BEK, 'rc:ok:' + id);
  ok(last().status === 'pending' && ops().length === 0, 'A6: Бекзод «Қабул»ни босса, ўтмайди');
  s = await pressAs(M2, 'rc:ok:' + id);
  ok(last().status === 'approved' && last().decided_by === M2 && ops().length === 1 && ops()[0].data.amount === 100000, 'A6: Manzul аккаунти қабул қилди, ким қабул қилгани ёзилди, пул бир марта ёзилди');
  s = await pressAs(M1, 'rc:ok:' + id);
  ok(ops().length === 1 && s.some((x) => x.m === 'answerCallbackQuery' && /Аллақачон/.test(x.text || '')), 'A6: иккинчи аккаунт яна босса, иккинчи марта ёзилмайди');
  s = await send('A6b', hamkor({ sum: '50 000', id: 'aaaa1111-2222-3333-4444-5555\n66667777' }));
  s = await pressAs(M1, 'rc:no:' + last().id);
  ok(last().status === 'rejected' && last().decided_by === M1, 'A6: Муҳаммадали рад этди, ким рад этгани ёзилди');
  // калит йўқ: аввалги тартиб (фақат эга)
  setup(); s = await send('A6c', hamkor({ sum: '100 000' }));
  ok(btns(toOwn(s)).some((x) => x.startsWith('rc:ok')) && !toId(s, M1).caption, 'A6: калит бўлмаса аввалгидек: тугмали чек фақат эгада');
  s = await pressAs(M1, 'rc:ok:' + last().id); ok(last().status === 'pending', 'A6: калит бўлмаса Муҳаммадали ҳам қабул қила олмайди (аввалги қоида)');
  s = await press('rc:ok:' + last().id); ok(last().status === 'approved' && last().decided_by === OWNER, 'A6: калит бўлмаса эга қабул қилади, ким қабул қилгани ёзилади');
  // рўйхатда бўлмаган ID калитда бўлса ҳисобга олинмайди
  setup(); T.rp_config.push({ key: 'receipt_approvers', value: '9999' }); s = await send('A6d', hamkor({ sum: '100 000' }));
  ok(btns(toOwn(s)).some((x) => x.startsWith('rc:ok')), 'A6: калитдаги ID ходимлар рўйхатида бўлмаса, аввалги тартиб қолади');
}

// No outstanding balance: the expected amount follows today's tariff.
reset();
const simulated=await globalThis.__p.loadUser(OUID);
const contract=simulated.rentals[0];
contract.from=iso(0);
contract.daily=300000;
contract.prices=[{from:iso(0),daily:420000}];
simulated.ops.push({kind:'in',rental:contract.id,amount:420000,date:iso(0)});
const price=globalThis.__p.targetsFor(simulated,iso(0),null).find(x=>x.key==='r:'+contract.id);
ok(price?.debt===0&&price.left===420000,'paid rental expects current daily rate');


// P0 complete receipt-history scan and failed-query safety (all synthetic records).
reset();
const target = parseReceipt(click({ no: '9999990001' }));
T.rp_receipts = Array.from({ length: 1300 }, (_, i) => ({ id: 'hist' + String(i).padStart(5, '0'), user_id: OUID, status: 'approved', amount: 100000, txn: String(1000000000 + i), paid_date: iso(1), ocr: '' }));
T.rp_receipts.push({ id: 'hist99999', user_id: OUID, status: 'approved', amount: target.amount, txn: target.txn, paid_date: target.date, paid_time: target.time, ocr: '' });
const historyHit = await globalThis.__p.findSame(OUID, target);
ok(historyHit?.sure && historyHit.hit.id === 'hist99999', 'receipt history: match beyond 1000 records');
ok(await globalThis.__p.findSame(OUID, target, 'hist99999') === null, 'receipt history: skip currently reviewed receipt');
failReceiptRange = 500;
let stopped = false;
try { await globalThis.__p.findSame(OUID, target); } catch { stopped = true; }
ok(stopped, 'receipt history: failed later page is not treated as no duplicate');
const countBefore = T.rp_receipts.length;
const failedHistory = await send('history-fail', click({ no: '9999990002' }));
ok(T.rp_receipts.length === countBefore && failedHistory.some(x => x.m === 'sendMessage' && /қайта юборинг/i.test(x.text || '')), 'receipt history failure: no record created, sender can retry');
failReceiptRange = -1;
const pending = await send('history-approval', click({ no: '9999990003' }));
const pendingId = last().id;
ok(last().status === 'pending', 'receipt history: new distinct receipt awaits review');
failReceiptRange = 500;
const failedDecision = await press('rc:ok:' + pendingId);
ok(last().status === 'pending' && !ops().length && failedDecision.some(x => x.m === 'answerCallbackQuery' && /қайта урининг/i.test(x.text || '')), 'receipt approval: failed history check leaves pending state and balance unchanged');
failReceiptRange = -1;

// Native PDF receipt: mock the parser, OCR, Telegram and database; no external calls.
const sendPdf = (fid, payload, found, size = payload.length) => {
  files[fid] = payload; nativePdf[payload] = found;
  return post({ message: { message_id: mid++, from: { id: +DRV }, chat: { id: +DRV, type: 'private' },
    document: { file_id: fid, file_unique_id: 'U' + fid, file_name: fid+'.pdf', mime_type: 'application/pdf', file_size: size } } });
};
const pdfFixture = (tag, n = 128) => '%PDF-1.7\n'+tag+'\n'+' '.repeat(n)+'\n%%EOF';
reset();
let nr = pdfReads, no = ocrCalls;
let big = pdfFixture('large', 1100000);
let pdfSent = await sendPdf('PDF-big', big, { text: click({no:'9999997101'}), locked:false });
ok(T.rp_receipts.length === 1 && last().status === 'pending' && last().amount === 300000 && btns(toOwn(pdfSent)).some(x=>x.startsWith('rc:ok')) && !ops().length, 'large text PDF: correct amount pending, never credited by receipt upload');
ok(pdfReads === nr+1 && ocrCalls === no, 'large text PDF: native extraction once, no OCR');
const beforePdf = T.rp_receipts.length;
await send('PDF-as-photo', click({no:'9999997101'}));
ok(T.rp_receipts.length === beforePdf+1 && last().status==='rejected' && T.rp_receipts.filter(x=>x.status==='pending').length===1 && !ops().length, 'same transaction PDF and photo: no duplicate payment or pending receipt');
reset(); nr = pdfReads; no = ocrCalls;
pdfSent = await sendPdf('PDF-fake','Not a PDF', {text:click(),locked:false});
ok(!T.rp_receipts.length && !toOwn(pdfSent).m && pdfReads === nr && ocrCalls === no, 'invalid PDF header: no parsing, no receipt or forwarding');
reset(); nr=pdfReads; no=ocrCalls;
pdfSent = await sendPdf('PDF-locked',pdfFixture('locked'),{text:'',locked:true});
ok(!T.rp_receipts.length && !toOwn(pdfSent).m && pdfReads===nr+1 && ocrCalls===no && /парол/i.test(toDrv(pdfSent)), 'locked PDF: request readable original, never OCR or forward');
reset(); nr=pdfReads; no=ocrCalls;
pdfSent = await sendPdf('PDF-uncertain',pdfFixture('uncertain',1100000),{text:'Сумма комиссии 2500 сум',locked:false});
ok(!T.rp_receipts.length && !toOwn(pdfSent).m && pdfReads===nr+1 && ocrCalls===no, 'large uncertain PDF: no inferred amount or forwarding');
reset(); nr=pdfReads; no=ocrCalls;
const scan = pdfFixture('scan');
ocr[scan]={one:click({no:'9999997102'})};
pdfSent=await sendPdf('PDF-scan',scan,{text:'',locked:false});
ok(T.rp_receipts.length===1 && last().amount===300000 && pdfReads===nr+1 && ocrCalls===no+1 && !ops().length, 'small scanned PDF: existing OCR fallback then pending review');
reset(); nr=pdfReads; no=ocrCalls;
pdfSent=await sendPdf('PDF-overcap',pdfFixture('overcap',5000000),{text:click(),locked:false},100);
ok(!T.rp_receipts.length && !toOwn(pdfSent).m && pdfReads===nr && ocrCalls===no, 'actual PDF size limit: no parsing or receipt');
reset(); nr=pdfReads; no=ocrCalls;
pdfSent=await sendPdf('PDF-outage',pdfFixture('outage',1100000),'ERROR');
ok(!T.rp_receipts.length && !toOwn(pdfSent).m && pdfReads===nr+1 && ocrCalls===no, 'large PDF extraction outage: fail closed and request retry');

reset(); nr=pdfReads; no=ocrCalls;
const partial = pdfFixture('conflict');
ocr[partial]={one:click({sum:'300 000',no:'9999997103'})};
pdfSent=await sendPdf('PDF-conflict',partial,{text:'Сумма 200 000 сум',locked:false});
ok(!T.rp_receipts.length && !ops().length && !toOwn(pdfSent).m && pdfReads===nr+1 && ocrCalls===no+1, 'native and OCR amounts disagree: no pending record or forwarding');
reset(); nr=pdfReads; no=ocrCalls;
const bad = pdfFixture('failed',1100000);
pdfSent=await sendPdf('PDF-failed',bad,{text:click().replace('Успешно','Отклонено').replace('To\'landi','Не оплачено'),locked:false});
ok(!T.rp_receipts.length && !ops().length && !toOwn(pdfSent).m && pdfReads===nr+1 && ocrCalls===no, 'unsuccessful large PDF: no payment approval');
reset(); nr=pdfReads; no=ocrCalls;
pdfSent=await sendPdf('PDF-cap-reported',pdfFixture('reported'),{text:click(),locked:false},5000001);
ok(!T.rp_receipts.length && !toOwn(pdfSent).m && pdfReads===nr && ocrCalls===no, 'reported PDF oversize: no parsing or forwarding');

console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Чек текшируви: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
