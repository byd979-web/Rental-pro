// Инвесторга берилган пул чеки (v295): расм, скриншот, PDF, такрор, нотўғри инвестор, сақлашда хато ва қайта уриниш.
// Ботнинг ҳақиқий коди сохта база, сохта Telegram ва сохта OCR билан ишлайди. Ҳамма исм, рақам ва чек ўйлаб топилган.
// Ишга тушириш: node tests/payout.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
function build(name, tail = '') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rprc-')), fn = path.join(root, 'supabase', 'functions', name);
  let src = fs.readFileSync(path.join(fn, 'index.ts'), 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '').replace(/"\.\.\/_shared\/(doctype|pdf|change)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href))
    .replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '')) + tail;
  for (const f of ['parse.js', 'qa.js']) src = src.replace(`"./${f}"`, JSON.stringify(pathToFileURL(path.join(fn, f)).href));
  fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);
  return pathToFileURL(path.join(tmp, 'bot.js')).href;
}
const OWNER = '1000', DRV = '5000', OUID = 'u-owner';
const iso = (n) => new Date(Date.now() + 5 * 36e5 - n * 864e5).toISOString().slice(0, 10), dm = (d) => d.split('-').reverse().join('.');
const T = {}; let nid = 1, files = {}, ocr = {}, ocrCalls = 0;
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
  const f = []; let mode = 'select', lim = 0, val;
  const rows = () => { const x = (T[t] ||= []).filter((r) => f.every((g) => g(r))); return lim ? x.slice(0, lim) : x; };
  const run = () => {
    if (t === 'rp_docs' && mode === 'insert') { if (docFail > 0) { docFail--; return { data: null, error: { message: 'connection lost' } }; } if (T[t].some((r) => r.coll === val.coll && r.id === val.id)) return { data: null, error: { code: '23505', message: 'duplicate key' } }; T[t].push(val); return { data: [val], error: null }; }
    if (t === 'rp_receipts' && mode === 'update' && val.status === 'approved' && recFail > 0) { recFail--; return { data: null, error: { message: 'connection lost' } }; }
    if (mode === 'insert') { if (t === 'rp_receipts' && T[t].some((r) => r.tg_unique && r.tg_unique === val.tg_unique)) return { data: null, error: { message: 'duplicate' } }; const r = { ...(t === 'rp_receipts' ? { status: 'pending' } : {}), id: 'rc' + String(nid++).padStart(6, '0') + '-x', created_at: new Date().toISOString(), ...val }; (T[t] ||= []).push(r); return { data: [r], error: null }; }
    const d = rows();
    if (mode === 'update') d.forEach((r) => Object.assign(r, val));
    return { data: d, error: null, count: d.length };
  };
  const one = () => { const r = run(); return Promise.resolve({ ...r, data: r.data ? r.data[0] || null : null }); };
  const b = {
    select: () => b, order: () => b, range: () => b, limit(n) { lim = n; return b; },
    eq(k, v) { f.push((r) => String(r[k]) === String(v)); return b; }, in(k, v) { f.push((r) => v.includes(r[k])); return b; }, gte(k, v) { f.push((r) => r[k] >= v); return b; },
    contains(k, v) { f.push((r) => Object.entries(v).every(([a, c]) => r[k]?.[a] === c)); return b; },
    insert(v) { mode = 'insert'; val = v; return b; }, update(v) { mode = 'update'; val = v; return b; },
    upsert(x) { const i = (T[t] ||= []).findIndex((y) => t === 'rp_config' ? y.key === x.key : y.id === x.id && y.coll === x.coll); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push(x); return Promise.resolve({ error: null }); },
    single: one, maybeSingle: one, then: (a, c) => Promise.resolve(run()).then(a, c),
  };
  return b;
}
// Базадаги функцияларнинг қисқа нусхаси: шартлари supabase/sql/2026-12-23-investor-payout.sql билан бир хил (ҳақиқий SQL tests/payout-sql.sh да синалади).
let rpcFail = 0, failNoted = 0, noSql = process.argv[2] === 'nosql', docFail = 0, recFail = 0;
const live = (coll) => T.rp_docs.filter((r) => r.coll === coll && !r.data.void);
async function rpc(name, a) {
  if (noSql && /^rp_payout_/.test(name)) return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.' + name } };
  if (name === 'rp_payout_fail') { failNoted++; const r = T.rp_receipts.find((x) => x.id === a.p_receipt); if (r && r.status === 'pending') r.status = 'error'; return { data: null, error: null }; }
  if (!/^rp_payout_/.test(name)) return { data: 'TOKEN', error: null };
  if (rpcFail > 0) { rpcFail--; return { data: null, error: { message: 'connection lost' } }; }
  const r = T.rp_receipts.find((x) => x.id === a.p_receipt), no = (code) => ({ data: { ok: false, code }, error: null });
  if (!T.rp_allowed.some((x) => x.tg_id === a.p_actor && (x.role === 'owner' || x.can_approve))) return no('forbidden');
  if (name === 'rp_payout_reject') { if (!['pending', 'error'].includes(r.status)) return no(r.status); r.status = 'rejected'; return { data: { ok: true, code: 'rejected' }, error: null }; }
  if (r.status === 'approved') return { data: { ok: true, code: 'already' }, error: null };
  if (r.status === 'rejected') return no('rejected');
  if (!live('investors').some((x) => x.id === a.p_investor)) return no('no_investor');
  if (r.flags.state === 'bad') return no('not_paid');
  if (r.txn && live('payouts').some((x) => x.data.txn === r.txn)) return no('duplicate');
  if (!a.p_force && live('payouts').some((x) => x.data.investor === a.p_investor && x.data.amount === r.amount && x.data.date === r.paid_date && !(r.txn && x.data.txn) && !(r.paid_time && x.data.time && x.data.time !== r.paid_time))) return no('maybe');
  T.rp_docs.push({ user_id: OUID, coll: 'payouts', id: 'po_' + r.id, data: { investor: a.p_investor, amount: r.amount, date: r.paid_date, txn: r.txn || undefined, receipt: r.id } });
  r.status = 'approved'; return { data: { ok: true, code: 'written' }, error: null };
}
globalThis.__mock = { createClient: () => ({ from: q, rpc, storage: { from: () => ({ upload: async () => ({ error: null }) }) }, auth: { admin: { getUserById: async () => ({ data: { user: { user_metadata: { tg_id: OWNER } } } }), listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) }, getUser: async () => ({ data: {} }) } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let sent = [];
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('/file/bot')) return new Response(files[url.split('/').pop()] || url);
  if (url.includes('ocr.space')) { ocrCalls++; const e = o.body.get('OCREngine'), txt = await o.body.get('file').text(), r = ocr[txt] || {}; const v = e === '1' ? r.two ?? r.one : r.one; return new Response(JSON.stringify(v === 'ERR' ? { IsErroredOnProcessing: true, ErrorMessage: 'E500' } : { ParsedResults: [{ ParsedText: v || '' }] })); }
  const m = url.split('/').pop(), body = JSON.parse(o.body || '{}'); sent.push({ m, ...body });
  return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'p/' + body.file_id } : { message_id: 900 + sent.length } }));
};
await import(build('rp-bot', '\nglobalThis.__p={parseReceipt,parseTransfer,isPayDoc,matchInvestor,invBalance,loadUser,payKind,payFor,isPaidService,cashHold};'));
const bot = handler, { parseReceipt, parseTransfer, isPayDoc, matchInvestor, invBalance, loadUser, payKind, payFor, isPaidService, cashHold } = globalThis.__p;
const post = async (upd, h = bot) => { sent = []; await h(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
let mid = 1;
const base = (inv) => { reset(); T.rp_docs = [...inv.map((i) => ({ user_id: OUID, coll: 'investors', id: i.id, data: { share: 100, basis: 'gross', since: iso(30), ...i } })), { user_id: OUID, coll: 'ops', id: 'o1', data: { kind: 'in', amount: 5000000, date: iso(2), type: 'Автомобиль ижараси', vehicle: 'v1' } }]; };
const A = { id: 'inv-a', name: 'Alisher Sinov', payCards: '8071' }, B = { id: 'inv-b', name: 'Botir Sinov', payCards: '7244' };
const send = (fid, text, { cap = '', file = '', from = OWNER, m = mid++, two } = {}) => {
  files[fid] = 'BYTES-' + fid; ocr['BYTES-' + fid] = { one: text, two };
  const mime = { pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png' }[file];
  return post({ message: { message_id: m, from: { id: +from, first_name: 'S' }, chat: { id: +from, type: 'private' }, ...(cap ? { caption: cap } : {}), ...(file ? { document: { file_id: fid, file_unique_id: 'U' + fid, file_size: 1000, file_name: 'x.' + file, mime_type: mime } } : { photo: [{ file_id: fid, file_unique_id: 'U' + fid, file_size: 1000 }] }) } });
};
const press = (data, from = OWNER) => post({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: +from }, message_id: 7, text: 'x' } } });
const txt = (s) => s.filter((x) => /sendMessage|editMessageText/.test(x.m)).map((x) => x.text).join('\n'), kb = (s) => s.flatMap((x) => x.reply_markup?.inline_keyboard || []).flat().map((b) => b.callback_data).filter(Boolean);
const pays = () => live('payouts'), last = () => T.rp_receipts[T.rp_receipts.length - 1];
const slip = ({ sum = '700 000', id = 'aa11bb22-0001', t = '14:20', to = 'ALISHER S.', card = '8071', st = 'Успешно', d = iso(0) } = {}) => `Hamkor Bank\n${sum} сум\n${st}\nВид транзакции:\nПеревод на карту\nОтправитель:\nTEST T.\nИсточник:\n9860 16•••••• 7322\nПолучатель:\n${to}\nКарта получателя:\n5614 68.. ...• ${card}\nСумма комиссии:\n2 530 сум\nID транзакции:\n${id}\nДата:\n${dm(d)} ${t}`;

// 1. Ўқиш
const T1 = slip(), P1 = parseReceipt(T1), R1 = parseTransfer(T1, P1);
ok(P1.amount === 700000 && P1.time === '14:20' && /aa11bb22/i.test(P1.txn || ''), 'чекдан сумма, вақт ва транзакция рақами ўқилди');
ok(R1.currency === 'UZS' && R1.toCard === '8071' && /ALISHER/.test(R1.toName) && R1.fromCard === '7322' && R1.state === 'ok' && R1.dir === 'out', 'валюта, қабул қилувчи, карталар, ҳолат ва йўналиш ўқилди: ' + JSON.stringify(R1));

// 2. Расм, PDF, JPG, PNG: ҳаммаси бир босишда ёзилади
for (const [n, file] of [['расм', ''], ['PDF', 'pdf'], ['JPG файл', 'jpg'], ['PNG файл', 'png']]) {
  base([A, B]); const s = await send('f' + n, slip(), { file }), k = kb(s);
  ok(T.rp_receipts.length === 1 && last().contract_id === 'payout:inv-a' && last().status === 'pending' && !pays().length, n + ': чек тайёрланди, ҳали ҳисобга ёзилмади');
  ok(k[0] === 'rc:ok:' + last().id && k.every((x) => Buffer.byteLength(x) <= 64), n + ': бир босишли тасдиқ тугмаси бор');
  await press(k[0]); ok(pays().length === 1 && pays()[0].id === 'po_' + last().id && pays()[0].data.amount === 700000 && last().status === 'approved', n + ': тасдиқдан кейин инвестор ҳисобига ёзилди, ID тўлиқ');
  await press(k[0]); ok(pays().length === 1, n + ': қайта босилганда иккинчи марта ёзилмади');
  ok(!live('ops').some((x) => x.data.kind === 'out'), n + ': харажатга ёзилмади');
}

// 3. Ҳужжатлар чек деб олинмайди
const docs = {
  'паспорт': 'PASSPORT\nP<UZBSINOV<<TEST<<<<<<<<<<<<\nAA0000000<0UZB9001011M3001011\n700 000',
  'гувоҳнома': "HAYDOVCHILIK GUVOHNOMASI\nDRIVING LICENCE\n1. SINOV\n4a. 01.01.2020",
  'техпаспорт': "TRANSPORT VOSITASINI QAYD ETISH GUVOHNOMASI\nDavlat raqami 01 A 000 AA\nVIN LGX00000000000000\nKUZOV",
  'полис': "SUG'URTA POLISI OSAGO\nSug'urta mukofoti 384 000 so'm\nTo'landi\n01.01.2026 dan 31.12.2026",
  'жарима': "Qaror raqami RX00000000\nJarima 440 000 so'm\nTo'lov muddati\nMa'muriy jarima",
};
for (const [n, t] of Object.entries(docs)) for (const file of ['', 'pdf', 'jpg']) {
  base([A]); await send('d' + n + file, t, { file }); ok(!T.rp_receipts.length && !pays().length, n + (file ? ' (' + file + ' файл)' : ' (расм)') + ': чек деб олинмади');
}

// 4. Инвесторни аниқлаш
base([A, B]); let s = await send('w1', slip({ card: '7244', to: 'BOTIR S.' })); ok(last().contract_id === 'payout:inv-b', 'иккинчи инвесторнинг картаси: айнан ўша танланди');
base([A, B]); s = await send('w2', slip({ card: '9999', to: 'NOMALUM N.' })); ok(last().contract_id === 'payout:' && !kb(s).some((x) => /^rc:ok/.test(x)) && kb(s).length === 3, 'нотаниш қабул қилувчи: биринчи инвестор олинмади, танлаш ойнаси чиқди');
await press(kb(s)[1]); const kk = kb(sent); ok(last().contract_id === 'payout:inv-b' && !pays().length && kk[0] === 'rc:ok:' + last().id, 'танлангандан кейин ҳам алоҳида тасдиқ сўралади'); await press(kk[0]); ok(pays()[0]?.data.investor === 'inv-b', 'танланган инвесторга ёзилди');
base([A]); s = await send('w3', slip({ card: '9999', to: 'NOMALUM N.' })); ok(last().contract_id === 'payout:', 'инвестор битта бўлса ҳам бегона картага ўтган пул унга ёзилмайди');
base([A, B]); s = await send('w4', slip({ card: '7244', to: '' }), { cap: 'Alisher' }); ok(last().contract_id === 'payout:', 'изоҳ ва карта ҳар хил инвесторни кўрсатса танлаш сўралади');
base([]); s = await send('w5', slip()); await press('rc:ok:' + last().id); ok(!live('investors').length && !pays().length && last().status !== 'approved', 'инвестор йўқ: янги инвестор яратилмади, чек тасдиқланмади');
base([A]); s = await send('w6', slip()); T.rp_docs.find((x) => x.id === 'inv-a').data.void = true; await press('rc:ok:' + last().id); ok(!pays().length && last().status === 'pending', 'инвестор бекор қилинган: ёзилмади');
base([A]); s = await send('w7', slip({ st: 'Ошибка. Платеж отклонен' })); ok(!kb(s).some((x) => /^rc:ok/.test(x)), 'ўтмаган тўлов: ёзиш тугмаси чиқмади');
base([A]); s = await send('w8', slip({ sum: '700.00', id: 'usd1' }).replace(/сум\n/, 'USD\n')); ok(!pays().length && !T.rp_receipts.some((r) => r.status === 'approved'), 'доллар чеки сўм бўлиб ёзилмади');

// 5. Такрор
base([A]); s = await send('t1', slip()); const id1 = last().id; await press('rc:ok:' + id1);
await send('t1', slip()); ok(T.rp_receipts.length === 1 && pays().length === 1, 'айнан ўша файл қайта юборилди: янги ёзув йўқ');
await send('t2', slip(), { file: 'pdf' }); ok(T.rp_receipts.length === 1 && pays().length === 1, 'ўша тўловнинг PDF нусхаси: янги ёзув йўқ');
await send('t3', '22:41\n' + slip()); ok(T.rp_receipts.length === 1, 'ўша тўловнинг бошқа скриншоти: янги ёзув йўқ');
s = await send('t4', slip({ id: 'cc33dd44-0002', t: '18:05' })); ok(T.rp_receipts.length === 2, 'сумма ва сана бир хил, транзакция бошқа: алоҳида чек бўлиб олинди');
await press('rc:ok:' + last().id); ok(pays().length === 2, 'транзакция рақами бошқа: иккинчи ҳақиқий тўлов тўсилмади');
base([A]); T.rp_docs.push({ user_id: OUID, coll: 'payouts', id: 'hand1', data: { investor: 'inv-a', amount: 700000, date: iso(0) } }); s = await send('t5', slip()); await press('rc:ok:' + last().id); ok(pays().length === 1 && /аввал ёзилган/.test(txt(sent)), 'қўлда киритилган бир хил тўлов: огоҳлантирилди, ўзи ёзилмади'); ok(kb(sent).includes('rc:fo:' + last().id), '«бошқа тўлов» тугмаси чиқди'); await press('rc:fo:' + last().id); ok(pays().length === 2 && last().status === 'approved', 'одам тасдиқлагач иккинчи тўлов ёзилди');
base([A]); files.r1 = 'BYTES-r1'; ocr['BYTES-r1'] = { one: slip() }; const m = mid++; await Promise.all([send('r1', slip(), { m }), send('r1', slip(), { m })]); ok(T.rp_receipts.length === 1, 'Telegram хабарни икки марта етказди: битта чек');

// 6. Сақлашда хато ва қайта уриниш
base([A]); s = await send('e1', slip()); rpcFail = docFail = 2; await press('rc:ok:' + last().id);
ok(!pays().length && last().status === 'error' && /САҚЛАНМАДИ/.test(txt(sent)) && !/✅ <b>/.test(txt(sent)), 'база хатоси: «тасдиқланган» деб кўрсатилмади, чек «хато» ҳолатида'); ok(kb(sent)[0] === 'rc:ok:' + last().id, 'қайта уриниш тугмаси чиқди');
await press(kb(sent)[0]); ok(pays().length === 1 && last().status === 'approved', 'қайта уриниш ишлади, битта ёзув');
base([A]); s = await send('e2', slip()); rpcFail = 1; docFail = noSql ? 1 : 0; await press('rc:ok:' + last().id); ok(pays().length === 1 && last().status === 'approved', 'интернет бир марта узилди: ўзи қайта уриниб, битта ёзди');

if (noSql) { // базада функциялар йўқ: қадамма-қадам ёзиш ўртасида узилса
  base([A]); s = await send('n1', slip()); recFail = 2; await press('rc:ok:' + last().id); ok(pays().length === 1 && last().status === 'error' && /якунланмади/.test(txt(sent)), 'пул ёзилди, чек ҳолати ёзилмади: тасдиқланган деб кўрсатилмади');
  await press('rc:no:' + last().id); ok(last().status === 'error' && pays().length === 1, 'пули ёзилган чек рад этилмади');
  await press('rc:ok:' + last().id); ok(pays().length === 1 && last().status === 'approved', 'қайта уриниш якунлади, битта ёзув'); ok(live('audit').length === 1 && live('audit')[0].data.actor === OWNER, 'аудит ёзуви битта');
  base([A]); s = await send('n2', slip()); await Promise.all([press('rc:ok:' + last().id), press('rc:ok:' + last().id), press('rc:ok:' + last().id)]); ok(pays().length === 1 && last().status === 'approved', 'бир вақтда уч марта тасдиқ: битта ёзув');
  base([A]); s = await send('n3', slip()); await press('rc:no:' + last().id); await press('rc:ok:' + last().id); ok(!pays().length && last().status === 'rejected' && live('audit').length === 1, 'рад этилган чек кейин ёзилмади');
}
// 7. Ҳуқуқ
base([A]); T.rp_allowed.push({ tg_id: '7000', role: 'member', can_approve: false }); await send('p1', slip()); await press('rc:ok:' + last().id, '7000'); ok(!pays().length, 'ҳуқуқи йўқ ходим тасдиқлай олмайди'); await press('rc:ok:' + last().id, '9999'); ok(!pays().length && last().status === 'pending', 'бегона одам тасдиқлай олмайди');

// 8. Автоматик ёзиш: ташқи банк тасдиғи йўқ, шунинг учун ёқилган бўлса ҳам ўзи ёзмайди
base([A]); T.rp_config.push({ key: 'payout_auto', value: '1' }); s = await send('au', slip()); ok(!pays().length && last().status === 'pending' && kb(s)[0] === 'rc:ok:' + last().id, 'автоматик режим: фақат расмга ишониб ёзилмади, бир босишли тасдиқ сўралди');

// 9. Сервер ва илова қолдиғи бир хил
base([A]); s = await send('b1', slip()); await press('rc:ok:' + last().id); const u = await loadUser(OUID), bal = invBalance(u, { ...u.all.find((r) => r.coll === 'investors').data, id: 'inv-a' });
ok(bal.paid === 700000 && bal.kept === 4300000, 'қолдиқ: 5 000 000 − 700 000 = ' + bal.kept);

// v314. Чек тури ўзи аниқланади, нимага деб сўралмайди
const svc = (what, name, sum = '340 000', id = 'SV-778812-01') => `Click\nЧек об оплате\n${sum} сум\nУспешно\n${what}: ${name}\n${dm(iso(0))} 12:10\nНомер транзакции: ${id}`;
const kindOf = (t, n = '') => payKind(t, parseTransfer(t, parseReceipt(t)), n);
ok(kindOf(svc('Услуга', 'Госуслуги my.gov.uz')) === 'dav' && kindOf(svc('Услуга', 'Штраф ГАИ')) === 'jar' && kindOf(svc('Поставщик', 'STROY MARKET')) === 'qur' && kindOf(svc('Услуга', 'Электроэнергия')) === 'kom' && kindOf(svc('Мерчант', 'KORZINKA')) === 'bsh' && kindOf(slip()) === 'pul', 'чек тури: давлат хизмати, жарима, қурилиш, коммунал, бошқа, инвесторга пул');
ok(kindOf(slip(), 'цементга') === 'qur', 'изоҳдаги сўз чекдаги турдан устун');
ok(payFor(svc('Назначение платежа', 'Налог 31234567890123 имущество')) === 'Налог имущество', 'чекдан шахсий рақам сақланмайди: ' + payFor(svc('Назначение платежа', 'Налог 31234567890123 имущество')));
const unpaid = 'Сформировано постановление\nштраф со скидкой 50 процентов\nСкидка 50% сгорит через 13\n220 000 сум\nОплатить\n' + dm(iso(0));
ok(!isPaidService(unpaid, parseReceipt(unpaid)), 'ҳали тўланмаган жарима экрани чек эмас');
for (const [n, k, w] of [['Электроэнергия', 'kom', 'Коммунал'], ['Штраф ГАИ', 'jar', 'Жарима'], ['STROY MARKET', 'qur', 'Қурилиш моллари']]) for (const file of ['', 'pdf']) {
  base([A]); s = await send('k' + k + file, svc('Услуга', n), { file });
  ok(last()?.flags.kind === k && last().contract_id === 'payout:inv-a' && kb(s)[0] === 'rc:ok:' + last().id && txt(s).includes(w) && !/[Нн]имага/.test(txt(s)), w + (file ? ' (PDF)' : '') + ': тури ёзилди, савол йўқ, бир босишда ёзилади');
  await press('rc:ok:' + last().id); ok(pays().length === 1 && pays()[0].data.amount === 340000, w + ': инвестор ҳисобига бир марта ёзилди');
}
// Олдинги қатлам (rp-hook) ҳам бундай чекни ҳужжат деб ушлаб қолмасин
const lpSrc = fs.readFileSync(path.join(root, 'supabase/functions/rp-hook/index.ts'), 'utf8').match(/function looksPay\([\s\S]*?\n\}/)[0].replace('(t: string): boolean', '(t)'), looksPay = eval('(' + lpSrc + ')');
ok(looksPay(svc('Услуга', 'Штраф ГАИ')) && looksPay(svc('Услуга', 'Госуслуги my.gov.uz')) && looksPay(svc('Поставщик', 'STROY MARKET')) && !looksPay(unpaid) && !Object.values(docs).some(looksPay), 'rp-hook: хизмат чеки пул ботига ўтади, ҳужжат ва тўланмаган жарима ўтмайди');
base([A]); s = await send('kp', slip()); ok(/айтилмаган/.test(txt(s)) && kb(s)[0] === 'rc:ok:' + last().id, 'сўзсиз сўралган пул: сабаби айтилмаган, савол берилмайди, ёзса бўлади');
s = await press('rc:kd:' + last().id); ok(kb(s).length === 15 && kb(s).every((x) => Buffer.byteLength(x) <= 64), 'турини ўзгартириш рўйхати');
s = await press('rc:k-qur:' + last().id); ok(last().flags.kind === 'qur' && !pays().length && kb(s)[0] === 'rc:ok:' + last().id, 'тури ўзгарди, ҳали ёзилмади');
// Инвестор гапи: карточкага жавоб
const reply = (t, to, from = OWNER) => post({ message: { message_id: mid++, from: { id: +from }, chat: { id: +from, type: 'private' }, text: t, reply_to_message: { message_id: to } } });
s = await reply('Уйга цемент олдим', last().flags.cardMid); ok(last().flags.note === 'Уйга цемент олдим' && /сақланди/.test(txt(s)), 'тасдиқдан олдин: инвестор гапи сақланди');
await press('rc:ok:' + last().id);
if (noSql) {
  ok(pays()[0].data.reason === 'Уйга цемент олдим' && pays()[0].data.what === 'Қурилиш моллари', 'гапи ва тури тўловга ёзилди');
  s = await reply('Ғишт ҳам олдим', last().flags.cardMid); ok(pays()[0].data.reason === 'Ғишт ҳам олдим' && pays()[0].data.amount === 700000 && pays()[0].data.history.length === 1, 'тасдиқдан кейин ҳам: гапи янгиланди, сумма ўзгармади, эскиси тарихда');
}
base([A]); await send('kx', slip()); s = await reply('бегона гап', 12345); ok(!last().flags.note, 'бошқа хабарга ёзилган жавоб чекка ёпишмайди');
// Битта пул икки марта айрилмайди
base([A]); doc('ops', 'e1', { kind: 'out', type: 'Уста / таъмир', amount: 340000, date: iso(1), vehicle: 'v1' }); await send('dup1', svc('Услуга', 'Электроэнергия'));
s = await press('rc:ok:' + last().id); ok(!pays().length && /харажатга аввал ёзилган/.test(txt(s)) && kb(s).join() === ['rc:fo:' + last().id, 'rc:no:' + last().id].join(), 'худди шу сумма харажатда бор: ёзишдан олдин огоҳлантирди');
await press('rc:fo:' + last().id); ok(pays().length === 1, 'бошқа тўлов деб тасдиқланса ёзилади');
base([A]); doc('vehicles', 'v1', { plate: '01X000XX', name: 'Test' }); doc('fines', 'f1', { vehicle: 'v1', driverName: 'Sinov Haydovchi', amount: 680000, date: iso(3), paid: false }); await send('dup2', svc('Услуга', 'Штраф ГАИ'));
ok(kb(sent).filter((x) => /^rc:q/.test(x)).length === 1 && /01X000XX/.test(txt(sent)) && /Sinov Haydovchi/.test(txt(sent)), 'машинамиз жаримасига мос чек: ҳайдовчининг қарзига ёзиш тугмаси чиқди');
s = await press('rc:ok:' + last().id); ok(!pays().length && kb(s).some((x) => /^rc:q/.test(x)), 'эски тугма босилса ҳам инвесторга ўтиб кетмади');
const D1 = (c, i) => T.rp_docs.find((x) => x.coll === c && x.id === i)?.data, qb = kb(s).find((x) => /^rc:q/.test(x)), fx = () => T.rp_docs.filter((x) => x.coll === 'ops' && x.data.fine === 'f1');
s = await press(qb); ok(!pays().length && fx().length === 1 && fx()[0].id === 'finex_f1_0' && fx()[0].data.kind === 'out' && fx()[0].data.amount === 340000 && D1('fines', 'f1').payer === 'owner' && D1('fines', 'f1').paidAmount === 340000 && D1('fines', 'f1').paidPct === 50 && D1('fines', 'f1').payOp === 'finex_f1_0' && last().status === 'approved', 'бир босишда: харажат бир марта, жарима ёпилди, ҳайдовчига 340 000 қарз, инвесторга ёзилмади');
ok(/Sinov Haydovchiга шу сумма қарз ёзилди/.test(txt(s)), 'жавобида қарз кимга ёзилгани кўринди');
await press(qb); ok(fx().length === 1 && !pays().length, 'қайта босилса иккинчи марта ёзилмади');
base([A]); doc('vehicles', 'v1', { plate: '01X000XX', name: 'Test' }); doc('fines', 'f1', { vehicle: 'v1', driverName: 'Sinov Haydovchi', amount: 680000, date: iso(3), paid: false }); await send('dup3', svc('Услуга', 'Штраф ГАИ'));
await press('rc:fo:' + last().id); ok(pays().length === 1 && !D1('fines', 'f1').paid && !fx().length, 'инвесторнинг ўз жаримаси: инвесторга ёзилди, ҳайдовчининг жаримасига тегилмади');
base([A]); doc('vehicles', 'v1', { plate: '01X000XX', name: 'Test' }); doc('fines', 'f1', { vehicle: 'v1', driverName: 'Sinov Haydovchi', amount: 680000, date: iso(3), paid: false }); await send('dup4', svc('Услуга', 'Штраф ГАИ'));
s = kb(sent).find((x) => /^rc:q/.test(x)); recFail = 1; await press(s); recFail = 0; await press(s); ok(fx().length === 1 && last().status === 'approved' && D1('fines', 'f1').paid, 'ўртада узилса: қайта босганда якунланди, харажат битта');
base([A]); doc('vehicles', 'v1', { plate: '01X000XX', name: 'Test' }); doc('fines', 'f1', { vehicle: 'v1', driverName: 'Sinov Haydovchi', amount: 680000, date: iso(3), paid: false }); doc('ops', 'eh', { kind: 'out', type: 'Бошқа', note: 'Жарима тўланди', vehicle: 'v1', amount: 340000, date: iso(1) }); await send('dup6', svc('Услуга', 'Штраф ГАИ'));
await press(kb(sent).find((x) => /^rc:q/.test(x))); ok(D1('fines', 'f1').payer === 'owner' && !fx().length && T.rp_docs.filter((x) => x.coll === 'ops' && x.data.kind === 'out').length === 1, 'шу чиқим аввал қўлда ёзилган бўлса, харажат такрор ёзилмади, қарз ёзилди');
base([A]); doc('fines', 'f2', { vehicle: 'v1', amount: 680000, date: iso(3), paid: false, needsCheck: true }); await send('dup5', svc('Услуга', 'Штраф ГАИ')); ok(!kb(sent).some((x) => /^rc:q/.test(x)), 'ҳайдовчиси тасдиқланмаган жарима таклиф қилинмади');
// v316. Жарима чеки «жарима» сўзисиз ёки комиссия билан келса ҳам инвесторга ўтиб кетмайди
const fineBase = (o = {}) => { base([A]); doc('vehicles', 'v1', { plate: '01X000XX', name: 'Test' }); doc('fines', 'f1', { vehicle: 'v1', driverName: 'Sinov Haydovchi', amount: 440000, date: iso(5), paid: false, ...o }); };
for (const n of ['ГАИ', 'МИБ', 'YHXBB', 'ЙҲХХ', 'Safe Road', 'МЖТК', "Yo'l harakati xavfsizligi", "Ma'muriy huquqbuzarlik", 'Paynet xizmat']) { fineBase(); s = await send('g' + n, svc('Услуга', n, '220 000')); ok(kb(s).some((x) => /^rc:q/.test(x)) && !kb(s).some((x) => /^rc:ok/.test(x)), 'жарима чеки «' + n + '»: ҳайдовчи қарзи сўралади'); }
ok(kindOf(svc('Услуга', 'Магазин ГАИДА')) === 'bsh' && kindOf(svc('Мерчант', 'AMIBEL')) === 'bsh', 'ўхшаш сўзлар жарима эмас');
fineBase(); s = await send('fee1', svc('Услуга', 'Штраф', '222 200')); await press(kb(s).find((x) => /^rc:q/.test(x))); ok(!pays().length && fx().length === 1 && D1('fines', 'f1').paidAmount === 222200, 'комиссия билан (222 200): шу жаримага ёзилди');
fineBase(); s = await send('fee2', svc('Услуга', 'Штраф', '260 000')); ok(!kb(s).some((x) => /^rc:q/.test(x)) && /мос тўланмаган жарима йўқ/.test(txt(s)), 'мос келмайдиган сумма: инвесторга ёзишдан олдин огоҳлантиради');
fineBase(); s = await send('p2p', slip({ sum: '220 000' })); ok(kb(s)[0] === 'rc:ok:' + last().id, 'картага ўтказма суммаси тасодифан мос келса ҳам инвесторга пул');
// v317: расмдан «тўланган» деб ўқилган, ким тўлагани белгиланмаган жаримага чек келса, ўшанга ёзилади
fineBase({ paid: true, paidSeen: iso(0), paidDate: iso(0) }); await send('seen1', svc('Услуга', 'Штраф ГАИ').replace('340 000', '220 000')); { const b = kb(sent).find((x) => /^rc:q/.test(x)); ok(!!b, 'расмдан тўланган деб ўқилган жарима ҳам чекка мос келади'); if (b) { await press(b); await press(b); ok(D1('fines', 'f1').payer === 'owner' && D1('fines', 'f1').paidAmount === 220000 && fx().length === 1 && !pays().length, 'чек ўша жаримага бир марта ёзилди, инвесторга эмас'); } }
for (const [sum, t] of [['220 000', ''], ['222 200', ' (комиссия билан)']]) { fineBase({ paid: true, payer: 'owner', paidDate: iso(0), paidAmount: 220000, payOp: 'finex_f1_0' }); doc('ops', 'finex_f1_0', { kind: 'out', type: 'Жарима', fine: 'f1', vehicle: 'v1', amount: 220000, date: iso(0) }); await send('old' + sum, svc('Услуга', 'Штраф', sum).replace(dm(iso(0)), dm(iso(4)))); s = await press('rc:ok:' + last().id); ok(!pays().length && /харажатга аввал ёзилган/.test(txt(s)), 'иловада «Мен тўладим» босилган, чеки 4 кун эски' + t + ': икки марта айрилмади'); }
fineBase({ paid: true, payer: 'driver', paidDate: iso(0), paidAmount: 220000 }); await send('drv', svc('Услуга', 'Штраф', '220 000')); s = await press('rc:ok:' + last().id); ok(!pays().length && /Ҳайдовчи тўлади/.test(txt(s)), 'иловада «Ҳайдовчи тўлади» турган жарима чеки: огоҳлантирди');
// v316. Рўйхатдан ўтказиш, нотариус, суғурта: битта савол, кейин машина харажатига
const cars = () => { base([A]); doc('vehicles', 'v1', { plate: '01A001AA', name: 'Eski', buyDate: iso(200) }); doc('vehicles', 'v2', { plate: '01B002BB', name: 'Yangi', buyDate: iso(2) }); doc('settings', 'cash-1', { amount: 1000000, date: iso(1), time: '10:00', ts: 1 }); }, cx = () => T.rp_docs.filter((x) => x.coll === 'ops' && x.id.startsWith('cx_'));
for (const [n, k, ty] of [['Госуслуги my.gov.uz', 'dav', 'Рўйхатдан ўтказиш'], ['Нотариус', 'not', 'Нотариус / ишончнома'], ['Ishonchnoma', 'not', 'Нотариус / ишончнома'], ['Страхование ОСАГО', 'sug', 'Суғурта (ОСАГО)']]) {
  cars(); s = await send('car' + n, svc('Услуга', n)); const id = last().id;
  ok(last().flags.kind === k && /Янги олинган машина ҳужжатигами/.test(txt(s)) && kb(s)[0] === 'rc:nc:' + id && !kb(s).some((x) => /^rc:ok/.test(x)), n + ': битта савол берилди');
  s = await press('rc:nc:' + id); ok(kb(s).every((x) => Buffer.byteLength(x) <= 64) && /01B002BB/.test(s.flatMap((x) => x.reply_markup?.inline_keyboard || []).flat()[0].text), n + ': энг янги машина биринчи');
  const vb = kb(s)[0]; s = await press(vb); await press(vb);
  ok(!pays().length && cx().length === 1 && cx()[0].data.vehicle === 'v2' && cx()[0].data.capex === true && cx()[0].data.type === ty && cx()[0].data.amount === 340000 && last().status === 'approved' && /660 000 сўм/.test(txt(s).replace(/[\u00a0\u202f]/g, ' ')), n + ': янги машина таннархига бир марта ёзилди, қўлдаги пулдан айрилди');
}
cars(); await send('oc1', svc('Услуга', 'Страхование ОСАГО')); s = await press('rc:oc:' + last().id); s = await press(kb(s)[1]); ok(cx().length === 1 && cx()[0].data.vehicle === 'v1' && cx()[0].data.capex === false && !pays().length, '«Олдинги машинамизга»: оддий харажат, таннархга кирмайди');
cars(); await send('nn1', svc('Услуга', 'Госуслуги my.gov.uz')); s = await press('rc:nn:' + last().id); ok(kb(s)[0] === 'rc:ok:' + last().id, '«Инвестор учун»: одатдаги тасдиқ'); await press('rc:ok:' + last().id); ok(pays().length === 1 && !cx().length, 'инвесторга ёзилди, машинага ёзилмади');
cars(); await send('br1', svc('Услуга', 'Нотариус')); s = await press('rc:nc:' + last().id); recFail = 1; const vb2 = kb(s)[0]; await press(vb2); recFail = 0; await press(vb2); ok(cx().length === 1 && last().status === 'approved', 'ўртада узилса: қайта босганда якунланди, харажат битта');
cars(); doc('ops', 'e9', { kind: 'out', type: 'Нотариус / ишончнома', amount: 340000, date: iso(0), vehicle: 'v2' }); await send('tw1', svc('Услуга', 'Нотариус')); s = await press('rc:nc:' + last().id); const vb3 = kb(s)[0]; s = await press(vb3); ok(!cx().length && /аввал ёзилган/.test(txt(s)), 'иловада қўлда ёзилган бўлса: икки марта ёзмасдан огоҳлантирди'); await press(vb3); ok(cx().length === 1, 'бошқа тўлов деб тасдиқланса ёзилди');
ok(looksPay(svc('Услуга', 'Страхование ОСАГО полис')) && !looksPay('ПОЛИС ОСАГО № 1234567\nСтраховая премия 384 000 сум\nоплачен') , 'rp-hook: суғурта тўлови чеки пул ботига, полиснинг ўзи ҳужжатга');
// Қўлдаги пул
base([A]); await send('h1', slip()); s = await press('rc:ok:' + last().id); ok(/ҳали киритилмаган/.test(txt(s)), 'пул санаб ёзилмаган: тахминий рақам кўрсатилмади');
base([A]); doc('settings', 'cash-1', { amount: 9000000, date: iso(5), time: '10:00', ts: 1 }); doc('settings', 'cash-2', { amount: 5000000, date: iso(3), time: '10:00', ts: 2 });
doc('ops', 'e2', { kind: 'out', type: 'Мой', amount: 40000, date: iso(1) }); doc('ops', 'e3', { kind: 'in', type: 'Депозит', amount: 3000000, date: iso(1) }); doc('ops', 'e4', { kind: 'in', type: 'Ижара', amount: 777, date: iso(4) });
await send('h2', slip()); s = await press('rc:ok:' + last().id); ok(/9 260 000 сўм/.test(txt(s).replace(/[\u00a0\u202f]/g, ' ')), 'қўлдаги пул: 5 000 000 + 5 000 000 − 40 000 − 700 000 = 9 260 000, залог ва санашдан олдингиси кирмади');
base([A]); T.rp_docs = T.rp_docs.filter((x) => x.id !== 'o1'); doc('settings', 'cash-3', { amount: 5000000, date: iso(0), time: '00:00', ts: 5 });
doc('ops', 'k1', { kind: 'in', type: 'Ижара', amount: 300000, date: iso(0), ts: 9, inCash: 'cash-3' }); doc('ops', 'k2', { kind: 'in', type: 'Ижара', amount: 200000, date: iso(0), ts: 9 }); doc('ops', 'k3', { kind: 'out', type: 'Бошқа', note: 'Машина сотиб олинди', capex: true, amount: 60000000, date: iso(0), ts: 9 }); doc('ops', 'k4', { kind: 'out', type: 'Рўйхатдан ўтказиш', capex: true, amount: 100000, date: iso(0), ts: 9 });
ok(cashHold(await loadUser(OUID)) === 5100000, 'санашда бор пул қўшилмади, машина сотиб олиш айрилмади, рўйхатдан ўтказиш айрилди');
// v318. Коммунал чеки: лицевой счёт бўйича уй
const bill = ({ lbl = 'Лицевой счёт', acc = '1234567890', srv = 'Электроэнергия', sum = '150 000', d = iso(0), t = '14:20', id = '900000111', st = 'Успешно', tail = '' } = {}) => `Payme\nОплата услуг\nПоставщик: ${srv}\n${lbl}: ${acc}\nСумма: ${sum} сум\n${st}\nНомер чека: ${id}\nДата: ${dm(d)} ${t}\n${tail}`;
const homes = () => { base([A]); T.rp_docs.push(...[['p1', 'UyA', { accSvet: '1234567890', accGaz: '55501234567' }], ['p2', 'UyB', { accSvet: '1234567891', accSuv: '40512' }], ['p3', 'UyC', {}]].map(([id, name, x]) => ({ user_id: OUID, coll: 'properties', id, data: { name, ...x } }))); doc('settings', 'cash-1', { amount: 1000000, date: iso(9), time: '10:00', ts: 1 }); T.rp_docs = T.rp_docs.filter((x) => x.id !== 'o1'); };
const kx = () => T.rp_docs.filter((x) => x.coll === 'ops' && x.id.startsWith('kx_')), kxl = () => kx().filter((x) => !x.data.void), N = (s) => txt(s).replace(/[\u00a0\u202f]/g, ' ');
homes(); s = await send('a1', bill());
ok(kxl().length === 1 && kx()[0].data.property === 'p1' && kx()[0].data.type === 'Коммунал' && kx()[0].data.util === 'svet' && kx()[0].data.amount === 150000 && kx()[0].data.date === iso(0) && kx()[0].data.time === '14:20' && last().status === 'approved' && last().contract_id === 'apt:p1' && !pays().length, 'свет чеки: ўзи UyA га ёзилди, инвесторга эмас');
ok(/UyA: Свет тўланди/.test(N(s)) && /850 000 сўм/.test(N(s)) && cashHold(await loadUser(OUID)) === 850000, 'қўлдаги пулдан айрилди, хабарда қолгани бор');
ok(kb(s).length === 1 && kb(s).every((x) => Buffer.byteLength(x) <= 64), 'битта тугма: хато бўлса тузатиш');
await send('a1', bill()); await send('a1b', bill()); ok(kxl().length === 1 && T.rp_receipts.length === 1, 'шу чек яна юборилса (ўша расм ҳам, янги скриншот ҳам): иккинчи марта ёзилмади');
await send('a2', bill({ id: '900000222', d: iso(0), t: '15:41' })); ok(kxl().length === 2, 'шу уйга шу куни шу суммада бошқа чек: алоҳида тўлов');
homes(); await send('m1', bill({ d: iso(31), id: '700000001', lbl: 'Номер лицевого счета' })); await send('m2', bill({ id: '700000002', lbl: 'Номер лицевого счета' })); ok(kxl().length === 2, 'ҳар ой бир хил лицевой счёт: кейинги ой чеки такрор деб ушланмади');
for (const [n, o, p, u] of [['газ', { srv: 'Худудгаз', acc: '55501234567' }, 'p1', 'gaz'], ['сув, қисқа рақам', { srv: 'Suv ta’minoti', acc: '40512', lbl: 'Shaxsiy hisob raqami' }, 'p2', 'suv'], ['туман кодисиз', { srv: 'Природный газ', acc: '01234567' }, 'p1', 'gaz'], ['ноллар билан', { acc: '001234567891' }, 'p2', 'svet'], ['ёрлиғи ўқилмаган', { lbl: 'Hisob', acc: '1234567891' }, 'p2', 'svet'], ['орасида бўшлиқ', { lbl: 'Счёт', acc: '12345 67891' }, 'p2', 'svet'], ['хизмат номи ўқилмаган', { srv: 'XYZ' }, 'p1', 'svet']])
  for (const file of ['', 'pdf']) { homes(); await send('k' + n + file, bill(o), { file }); ok(kxl().length === 1 && kx()[0].data.property === p && kx()[0].data.util === u && kx()[0].data.amount === 150000, n + (file ? ' (PDF)' : '') + ': ' + p + ', ' + u); }
ok(parseReceipt('Payme\nУспешно\nЛицевой счёт: 87654321\nСумма: 90 000\n' + dm(iso(0)) + ' 10:00').amount === 90000, 'лицевой счёт сумма деб олинмади');
ok(parseReceipt(bill({ lbl: 'Номер лицевого счета', id: '' }).replace('Номер чека: \n', '')).txn === null, 'лицевой счёт тўлов рақами деб олинмади');
ok(parseReceipt(bill({ tail: 'Задолженность: 730 000 сум' })).amount === 150000, 'қарз қолдиғи сумма деб олинмади');
// Ўзи ёзмайдиган ҳоллар
for (const [n, o, re] of [['нотаниш рақам', { acc: '9999999999' }, /ҳеч бир квартирага ёзилмаган/], ['бир рақами бошқа', { acc: '1234567899' }, /ҳеч бир квартирага ёзилмаган/], ['ҳолати аниқ эмас', { st: '' }, /UyA/], ['тўлов ўтмаган', { st: 'Отклонен' }, /ЎТМАГАН/], ['эски чек', { d: iso(90) }, /UyA/]]) {
  homes(); s = await send('n' + n, bill(o)); ok(!kx().length && !pays().length && T.rp_receipts.length === 1 && last().contract_id.startsWith('apt:') && re.test(N(s)), n + ': ўзи ёзмади'); if (n === 'тўлов ўтмаган') ok(kb(s).length === 1 && kb(s)[0].startsWith('rc:no'), n + ': фақат бекор қилиш');
}
homes(); T.rp_docs.find((x) => x.id === 'p3').data.accSvet = '1234567890'; s = await send('two', bill()); ok(!kx().length && /бир нечта уйга/.test(N(s)), 'бир рақам икки уйда: сўради');
homes(); doc('ops', 'e1', { kind: 'out', type: 'Коммунал', amount: 150000, date: iso(1), property: 'p1' }); s = await send('tw', bill()); ok(!kx().length && /аввал ёзилганга ўхшайди/.test(N(s)), 'қўлда ёзилган бўлса: икки марта ёзмасдан сўради');
s = await press(kb(s)[0]); ok(!kx().length && kb(s).length === 2, 'яна бир марта аниқлаштирди'); await press(kb(s)[0]); ok(kxl().length === 1, 'бошқа тўлов деб тасдиқланса ёзилди');
homes(); doc('ops', 'e1', { kind: 'out', type: 'Коммунал', amount: 150000, date: iso(0), property: 'p2' }); await send('tw2', bill()); ok(kxl().length === 1, 'бошқа уйнинг шу суммадаги харажати халақит бермайди');
// Танлаш, тузатиш, бекор қилиш
homes(); s = await send('pk', bill({ acc: '9999999999' })); ok(kb(s).length === 6 && kb(s).every((x) => Buffer.byteLength(x) <= 64), 'ҳамма уй тугма бўлиб чиқди'); const p3 = kb(s)[2]; await press(p3); await press(p3); ok(kxl().length === 1 && kx()[0].data.property === 'p3', 'танланган уйга бир марта ёзилди');
s = await press('rc:hu:' + last().id); ok(!kxl().length && kx().length === 1 && last().status === 'pending' && cashHold(await loadUser(OUID)) === 1000000, '«Хато»: ёзув бекор (ўчирилмади), пул қайтди');
await press('rc:hu:' + last().id); await press(kb(s)[1]); ok(kxl().length === 1 && kxl()[0].data.property === 'p2' && kx().length === 2 && last().contract_id === 'apt:p2', 'бошқа уйга қайта ёзилди');
s = await press('rc:hu:' + last().id); await press('rc:no:' + last().id); ok(!kxl().length && last().status === 'rejected', 'бекор қилинди'); await press(kb(s)[0]); ok(!kxl().length, 'бекор қилингандан кейин эски тугма ишламайди');
homes(); s = await send('inv', bill({ acc: '9999999999' })); s = await press('rc:hi:' + last().id); ok(last().contract_id === 'payout:inv-a' && kb(s)[0] === 'rc:ok:' + last().id && !pays().length, '«Инвестор учун»: алоҳида тасдиқ сўралди'); s = await press('rc:kd:' + last().id); s = await press('rc:k-kom:' + last().id); ok(last().contract_id === 'apt:' && /Қайси уйники/.test(N(s)), 'турини «Коммунал» қилса, яна уй сўралди');
s = await press('rc:kd:' + last().id); ok(/Тўлов нима учун/.test(N(s))); s = await press('rc:k-pul:' + last().id); await press('rc:ok:' + last().id); ok(pays().length === 1 && !kx().length, 'инвесторга ўтказилса, уйга ёзилмади');
// Узилиш
homes(); recFail = 1; s = await send('br', bill()); recFail = 0; ok(kxl().length === 1 && last().status === 'pending' && /Охиригача сақланмади/.test(N(s)), 'ўртада узилди'); await press(kb(s)[0]); ok(kxl().length === 1 && last().status === 'approved', 'қайта босганда якунланди, харажат битта');
homes(); docFail = 1; s = await send('br2', bill()); docFail = 0; ok(!kx().length && last().status === 'pending'); await press(kb(s)[0]); ok(kxl().length === 1 && last().status === 'approved', 'ёзув сақланмаган бўлса, қайта босганда ёзилди');
// v321. Битта уйнинг хоналари: лицевой счёт битта, чек битта, пул бир марта
const rooms = (X = {}) => { base([A]); for (const [id, name, x] of [['a2', 'Асака 2', X], ['a1', 'Асака 1', X], ['a3', 'асака 3', {}], ['m1', '8 март 1', { accSvet: '7654321001' }], ['m2', '8 март 2', { accSvet: '7654321001' }], ['d1', 'Домрабад 1', {}]]) doc('properties', id, { name, type: 'Уй', ...x }); doc('settings', 'cash-1', { amount: 1000000, date: iso(1), time: '10:00', ts: 1 }); };
for (const [n, acc, id, nm] of [['рақам ҳамма хонада', '1234567890', 'a1', 'Асака'], ['бошқа уй', '7654321001', 'm1', '8 март']]) { rooms({ accSvet: '1234567890' }); s = await send('h' + n, bill({ acc })); ok(kxl().length === 1 && kx()[0].data.property === id && kx()[0].data.amount === 150000 && last().status === 'approved' && new RegExp(nm + ': Свет тўланди').test(N(s)) && /та хонага битта тўлов/.test(N(s)) && cashHold(await loadUser(OUID)) === 850000, 'битта уй, бир нечта хона: ' + n + ', саволсиз ва бир марта ёзилди'); }
rooms({}); T.rp_docs.find((x) => x.id === 'a3').data.accSvet = '1234567890'; await send('h3', bill()); ok(kxl().length === 1 && kx()[0].data.property === 'a1', 'рақам фақат битта хонада ёзилган бўлса ҳам уйга ёзилди');
rooms({}); s = await send('h4', bill({ acc: '9999999999' })); { const L = s.flatMap((x) => x.reply_markup?.inline_keyboard || []).flat().map((x) => x.text).filter((x) => /^🏠/.test(x)); ok(L.length === 3 && L.includes('🏠 Асака') && L.includes('🏠 8 март') && L.includes('🏠 Домрабад 1'), 'танлашда хоналар эмас, уйлар: ' + L.join(', ')); }
rooms({ accSvet: '1234567890' }); doc('ops', 'e1', { kind: 'out', type: 'Коммунал', amount: 150000, date: iso(0), property: 'a2' }); s = await send('h5', bill()); ok(!kx().length && /аввал ёзилганга ўхшайди/.test(N(s)), 'шу тўлов бошқа хонага қўлда ёзилган: такрор ёзилмади, сўради');
// Бошқа чеклар ўзгармади
homes(); await send('p2p', slip()); ok(last().contract_id === 'payout:inv-a' && !kx().length, 'картага ўтказма: аввалгидек инвестор чеки');
homes(); await send('cap', bill(), { cap: 'инвесторга перевод 1234567890' }); ok(kxl().length === 1, 'изоҳ халақит бермади');
ok(looksPay(bill()) && looksPay(bill({ srv: 'Hududgaz', st: "Muvaffaqiyatli" })), 'rp-hook: коммунал чеки (PDF ҳам) пул ботига ўтади');
// v323. Солиқ, чиқинди, иссиқлик ва ҳар хил тўлов иловалари (ҳаммаси ўйлаб топилган намуна)
const CAD = '10:01:02:03:04:0005', yr = iso(0).slice(0, 4), dl = (d) => { const [y, m, x] = d.split('-'); return `${x}.${m}.${y}`; };
const tHomes = () => { rooms({ accSvet: '1234567890', accNalog: CAD, accChiq: '778899001', accIssiq: '660011223' }); Object.assign(T.rp_docs.find((x) => x.id === 'd1').data, { accNalog: '10:01:02:03:04:0006' }); };
const taxes = {
  'Click, русча': `CLICK\nНалог на имущество физических лиц\nКадастровый номер: ${CAD}\nИНН: 301 234 567\nСумма: 412 000 сум\nУспешно оплачено\nНомер платежа: 3344556677\n${dl(iso(0))} 14:20:11`,
  'Payme, лотинча': `Payme\nTo'lov cheki\nMol-mulk solig'i\nKadastr raqami: ${CAD}\nJShShIR: 31234567890123\nSumma: 412 000 so'm\nTo'landi\nChek raqami: 900000777\nSana: ${dl(iso(0))} 14:20`,
  "Xazna": `Xazna\nYer solig'i\n${CAD.replace(/:/g, ' : ')}\n412 000,00 UZS\nMuvaffaqiyatli\nTranzaksiya: 55667788\n${dl(iso(0))} 14:20`,
  'номи танилмаган илова': `ЯНГИ БАНК\nМол-мулк солиғи\nКадастр рақами\n${CAD}\nТўлов суммаси 412 000 сўм\nТўлов муваффақиятли бажарилди, тўланди\nКвитанция № 88990011\n${dl(iso(0))} 14:20`,
};
for (const [n, t] of Object.entries(taxes)) for (const file of ['', 'pdf']) {
  tHomes(); s = await send('tx' + n + file, t, { file });
  const k = kx()[0]?.data || {};
  ok(kxl().length === 1 && k.property === 'a1' && k.util === 'nalog' && k.year === yr && k.amount === 412000 && k.date === iso(0) && k.type === 'Коммунал' && last().status === 'approved' && !pays().length && cashHold(await loadUser(OUID)) === 588000, `солиқ, ${n}${file ? ' (PDF)' : ''}: уйга бир марта, ${yr} йилга ёзилди, қўлдаги пулдан айрилди`);
  ok(looksPay(t), `rp-hook: солиқ чеки (${n}) пул ботига ўтади`);
  ok(!/31234567890123|301 ?234 ?567/.test(last().ocr + N(s) + JSON.stringify(k)), `${n}: шахсий солиқ рақами сақланмади`);
}
const tax = taxes['Click, русча'], no2 = (t, id, sum) => t.replace('3344556677', id).replace('412 000', sum);
tHomes(); await send('t1', tax); s = await send('t2', no2(tax, '3344556699', '100 000')); ok(kxl().length === 1 && /аввал ҳам ёзилган/.test(N(s)) && /412 000/.test(N(s)), 'шу йил солиғи иккинчи марта келса: ўзи ёзмади, аввалгисини кўрсатди');
s = await press(kb(s)[0]); s = await press(kb(s)[0]); ok(kxl().length === 2 && /солиғи: 512 000 сўм/.test(N(s)), 'бўлиб тўланса, тасдиқдан кейин ёзилди ва йиллик жами чиқди');
tHomes(); doc('ops', 'm1x', { kind: 'out', type: 'Коммунал', util: 'nalog', amount: 300000, date: iso(20), property: 'a3' }); s = await send('t3', tax); if (iso(20).slice(0, 4) === yr) ok(!kx().length && /аввал ҳам ёзилган/.test(N(s)), 'иловада қўлда белгиланган солиқ (йили ёзилмаган, бошқа хонада) ҳам ҳисобга олинди');
tHomes(); await send('t4', tax.replace('физических лиц', `физических лиц за ${+yr - 1} год`)); ok(kx()[0]?.data.year === String(+yr - 1), 'чекда қайси йил учун экани ёзилса, ўша йил');
tHomes(); s = await send('t5', tax.replace(CAD, '10:09:09:09:09:0009')); ok(!kx().length && last().contract_id === 'apt:' && /Қайси уйники/.test(N(s)) && !/янги машина/i.test(N(s)), 'нотаниш кадастр: қайси уй деб сўради, машина ҳужжати деб эмас');
tHomes(); await send('t6', tax.replace(CAD, '99:01:02:03:04:0005')); ok(!kx().length, 'кадастрнинг фақат охири мос келса: ўзи ёзмади');
tHomes(); s = await send('pt', tax); ok(kb(s)[0] === 'rc:hp:' + last().id && !kx()[0].data.part, 'солиқ аввал тўлиқ деб ёзилади, «Бир қисми» тугмаси бор'); s = await press(kb(s)[0]); await press('rc:hp:' + last().id); ok(kxl().length === 1 && kx()[0].data.part === '1' && kx()[0].data.amount === 412000 && /бир қисми тўланди/.test(N(s)), '«Бир қисми»: part белгиси, сумма ўзгармади, икки марта босилса ҳам бир хил');
s = await press('rc:hf:' + last().id); ok(!('part' in kx()[0].data) && kxl().length === 1, 'қайтадан «Тўлиқ» қилинди'); await press('rc:hu:' + last().id); await press('rc:hp:' + last().id); ok(!kxl().length && !kx().some((x) => x.data.part), 'бекор қилинган ёзувга белги қўйилмайди');
tHomes(); s = await send('pt2', bill()); ok(!kb(s).some((x) => x.startsWith('rc:hp')), 'светда «Бир қисми» тугмаси йўқ');
// Кадастр йўқ, лекин изоҳда уй номи бор
const bare = tax.replace(`Кадастровый номер: ${CAD}\n`, '');
for (const [cap, id] of [['Асака солиқ', 'a1'], ["asaka solig'i", 'a1'], ['Asakaga nalog', 'a1'], ['домрабад', 'd1'], ['Domrobod nalog', 'd1']]) { tHomes(); s = await send('c' + cap, bare, { cap }); ok(kxl().length === 1 && kx()[0].data.property === id && kx()[0].data.util === 'nalog' && /Изоҳдаги уй номи/.test(N(s)), `изоҳ «${cap}»: ўша уйга ёзилди`); }
tHomes(); s = await send('c0', bare); ok(!kx().length && /изоҳга уй номини/.test(N(s)), 'изоҳ ҳам, кадастр ҳам йўқ: сўради');
tHomes(); s = await send('c1', tax, { cap: 'Домрабад' }); ok(!kx().length && kb(s).filter((x) => /^rc:h[0-9a-f]{10}/.test(x)).length === 3 && /битта уйни кўрсатмаяпти/.test(N(s)), 'изоҳ ва кадастр бошқа-бошқа уй: сўради');
tHomes(); s = await send('c2', bare, { cap: 'asakabank' }); ok(!kx().length, '«asakabank» уй номи деб олинмади');
tHomes(); await send('c3', bill({ acc: '9999999999', d: `${yr}-03-08` }), { cap: '8 mart svet' }); ok(!kx().length, '«8 март» март ойида сана ҳам бўлиши мумкин: ўзи ёзмади');
tHomes(); await send('c4', bill({ acc: '9999999999' }), { cap: '8 mart svet' }); { const m = +iso(0).slice(5, 7); ok(m >= 2 && m <= 4 ? !kx().length : kx()[0]?.data.property === 'm1', '«8 mart svet» изоҳи: 8 март уйига'); }
// Қолган хизматлар ва электрон чек
for (const [n, srv, acc, u] of [['чиқинди', 'Тоза ҳудуд', '778899001', 'chiq'], ['иссиқлик', "Issiqlik manbai", '660011223', 'issiq']]) { tHomes(); await send('u' + n, bill({ srv, acc })); ok(kxl().length === 1 && kx()[0].data.util === u && kx()[0].data.property === 'a1' && !kx()[0].data.year, n + ': ўз турида ёзилди'); }
tHomes(); s = await send('e1', bill({ srv: 'Водоснабжение', acc: '9999999999', tail: 'Электронный чек\nСолиқ тўловчи: SINOV MCHJ\nofd.soliq.uz/check' })); ok(last().flags.util === 'suv', '«Электронный чек» ва «Солиқ тўловчи» ёзуви: сув чеки сув бўлиб қолди');
s = await press('rc:kd:' + last().id); ok(kb(s).length === 15); s = await press('rc:u-nalog:' + last().id); ok(last().flags.util === 'nalog' && last().flags.year === yr && last().contract_id === 'apt:', 'тури тугма билан «Солиқ» қилинди'); s = await press('rc:u-gaz:' + last().id); await press(kb(s)[0]); ok(kxl().length === 1 && kx()[0].data.util === 'gaz' && !kx()[0].data.year, 'тури «Газ» қилиниб, танланган уйга ёзилди');
tHomes(); await send('v1', slip()); s = await press('rc:kd:' + last().id); s = await press('rc:u-suv:' + last().id); ok(last().contract_id === 'apt:' && last().flags.util === 'suv' && last().flags.kind === 'kom' && /Қайси уйники/.test(N(s)), 'инвестор чеки «Сув»га ўзгартирилса, уй сўралди');
// Уйники бўлмаган солиқ аввалгидек
for (const [n, x] of [['даромад солиғи', 'Даромад солиғи'], ['транспорт', 'Транспортный налог'], ['ҚҚС', 'Налог НДС']]) { tHomes(); s = await send('z' + n, svc('Услуга', x)); ok(!kx().length && !String(last().contract_id).startsWith('apt:'), n + ': уй солиғи деб олинмади'); }
{ const p = parseReceipt(tax); ok(p.amount === 412000 && p.time === '14:20' && p.txn === '3344556677', 'кадастр ва СТИР сумма, вақт ёки тўлов рақами деб олинмади: ' + JSON.stringify(p)); }
base([A]);
const reviewers=['8101','8102'];
T.rp_allowed.push(...reviewers.map(tg_id=>({tg_id,shared:true,role:'user',person:'muhammadali',can_approve:true})));
T.rp_config.push({key:'receipt_roles_v1',value:'1'});
s=await send('a6p',slip());
ok(reviewers.every(id=>kb(s.filter(x=>String(x.chat_id)===id)).includes('rc:ok:'+last().id))&&!kb(s.filter(x=>String(x.chat_id)===OWNER)).length,'A6 payout routes');
await press('rc:ok:'+last().id,OWNER);
ok(!pays().length && last().status==='pending','A6 owner cannot confirm payout');
await press('rc:ok:'+last().id,reviewers[1]);
await press('rc:ok:'+last().id,reviewers[0]);
ok(pays().length===1 && last().status==='approved','A6 payout once');
console.log(fails ? `\n${fails} та хато` : '\n✅ Инвестор чеки: ҳаммаси жойида'); process.exit(fails ? 1 : 0);
