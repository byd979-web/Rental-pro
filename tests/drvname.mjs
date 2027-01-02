// 54-иш: скриншот бўлиб келган ҳайдовчи чеки чекдаги исмдан танилади, комиссия қўшилмайди, инвесторга деб таклиф қилинмайди (калит rp_config «bot_drvname»).
// Ботнинг ҳақиқий коди сохта база, Telegram ва OCR билан. Ҳамма исм, рақам ва чек ўйлаб топилган. Ишга тушириш: node tests/drvname.mjs
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, n = 0; const ok = (c, t) => { n++; console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
function build() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rptg-')), fn = path.join(root, 'supabase', 'functions', 'rp-bot');
  const src = inlineTs(fs.readFileSync(path.join(fn, 'index.ts'), 'utf8')).replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt)\.js"/g, (_m, x) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', x + '.js')).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '')
    .replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, x) => (x ? 'const {' + x + '} = globalThis.__safe;' : '')) + '\nglobalThis.__p={partiesOf,nameFit,nameKey,creditOf,txnLine,isStaffName};';
  fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);
  return pathToFileURL(path.join(tmp, 'bot.js')).href;
}
// 1000 — эга, 2000 — Муҳаммадали, 2001 — унинг Manzul аккаунти, 4000 — Бекзод, 7xxx — ҳайдовчилар
const OWNER = '1000', MA = '2000', MZ = '2001', BEK = '4000', OUID = 'u-owner';
const iso = (k) => new Date(Date.now() + 5 * 36e5 - k * 864e5).toISOString().slice(0, 10), dm = (d) => d.split('-').reverse().join('.');
const T = {}; let nid = 1, files = {}, ocr = {}, clock = 0, rpcFail = 0, updFail = 0, photoFail = 0;
const doc = (coll, id, data) => T.rp_docs.push({ user_id: OUID, coll, id, data });
function reset(mode = 'approvers') {
  Object.assign(T, {
    rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true, note: 'Эга' }, { tg_id: MA, role: 'user', shared: true, can_approve: true, note: 'Мухторбек' }, { tg_id: MZ, role: 'user', shared: true, can_approve: true, note: 'Синов Манзул' }, { tg_id: BEK, role: 'user', shared: true, can_approve: true, note: 'Синов Инвестор' }],
    rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'receipt_approvers', value: `${MA}, ${MZ}` }, ...(mode ? [{ key: 'bot_drvname', value: mode }] : [])],
    rp_tenant_chats: [], rp_receipts: [], rp_driver_tg: [], rp_docs: [],
  });
  doc('investors', 'i1', { name: 'Sinov Investor', share: 100, basis: 'net', since: iso(300) });
  for (const [v, p] of [['v260', '01 260 XXA'], ['v509', '01 509 XXA'], ['v821', '01 821 XXA'], ['v056', '01 056 XXA']]) doc('vehicles', v, { plate: p, name: 'Test Car' });
  for (const [d, nm, ph] of [['d1', 'Birinchi Sinov', '+998 90 000 00 01'], ['d2', 'Ikkinchi Sinov', '+998 90 000 00 02'], ['d3', 'Uchinchi Sinov', '+998 90 000 00 03']]) doc('drivers', d, { name: nm, phone: ph });
  // d1: 260 да 20 кундан бери. d2: 509 дан 10 кун олдин 821 га ўтган (шу куни алмашган). d3: 056 ни 15 кун олдин топширган, қайта олмаган.
  doc('rentals', 'r260', { vehicle: 'v260', driver: 'd1', tenant: 'Birinchi Sinov', from: iso(20), daily: 100000, offDays: 0 });
  doc('rentals', 'r509', { vehicle: 'v509', driver: 'd2', tenant: 'Ikkinchi Sinov', from: iso(40), end: iso(10), daily: 100000, offDays: 0 });
  doc('rentals', 'r821', { vehicle: 'v821', driver: 'd2', tenant: 'Ikkinchi Sinov', from: iso(10), daily: 100000, offDays: 0 });
  doc('rentals', 'r056', { vehicle: 'v056', driver: 'd3', tenant: 'Uchinchi Sinov', from: iso(50), end: iso(15), daily: 100000, offDays: 0 });
  for (const [r, a, k] of [['r260', 2000000, 19], ['r509', 3000000, 12], ['r821', 900000, 5], ['r056', 3500000, 16]]) doc('ops', 'p_' + r, { kind: 'in', type: 'Автомобиль ижараси', rental: r, amount: a, date: iso(k), time: '01:00' });
}
function q(t) {
  const has=(a,b)=>Object.entries(b).every(([k,v])=>v && typeof v==="object"?a?.[k] && has(a[k],v):a?.[k]===v);
  const f = []; let mode = 'select', lim = 0, val, start = null, end = null, desc = null;
  const rows = () => { let x = (T[t] ||= []).filter((r) => f.every((g) => g(r))); if (desc) x = [...x].sort((a, b) => desc[1] * String(a[desc[0]]).localeCompare(String(b[desc[0]]))); return start != null ? x.slice(start, end + 1) : lim ? x.slice(0, lim) : x; };
  const run = () => {
    if (t === 'rp_receipts' && mode === 'update' && updFail > 0) { updFail--; return { data: null, error: { message: 'connection lost' } }; }
    if (mode === 'insert') { if (T[t].some((r) => t === 'rp_receipts' && r.tg_unique === val.tg_unique || t === 'rp_docs' && r.coll === val.coll && r.id === val.id)) return { data: null, error: { code: '23505', message: 'duplicate' } }; const r = { status: 'pending', id: 'x' + nid++, created_at: new Date(Date.now() + clock++).toISOString(), ...structuredClone(val) }; T[t].push(r); return { data: [structuredClone(r)], error: null }; }
    const d = rows();
    if (mode === 'update') d.forEach((r) => Object.assign(r, structuredClone(val)));
    return { data: structuredClone(d), error: null, count: d.length };
  };
  const one = () => { const r = run(); return Promise.resolve({ ...r, data: r.data ? r.data[0] || null : null }); };
  const b = {
    select: () => b, order(k, o) { if (t !== 'rp_docs') desc = [k, o?.ascending === false ? -1 : 1]; return b; }, range(a, z) { start = a; end = z; return b; }, limit(k) { lim = k; return b; },
    eq(k, v) { f.push((r) => String(r[k]) === String(v)); return b; }, is(k, v) { f.push((r) => (r[k] ?? null) === v); return b; }, in(k, v) { f.push((r) => v.includes(r[k])); return b; }, gte(k, v) { f.push((r) => r[k] >= v); return b; },
    contains(k, v) { f.push((r) => has(r[k],v)); return b; },
    insert(v) { mode = 'insert'; val = v; return b; }, update(v) { mode = 'update'; val = v; return b; },
    upsert(xs) { for (const x of [].concat(xs)) { const i = (T[t] ||= []).findIndex((y) => t === 'rp_config' ? y.key === x.key : y.id === x.id && y.coll === x.coll); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push(x); } return Promise.resolve({ error: null }); },
    single: one, maybeSingle: one, then: (a, c) => Promise.resolve(run()).then(a, c),
  };
  return b;
}
// Базадаги rp_driver_tg_set нинг қисқа нусхаси; асл SQL tests/tgid-sql.sh да синалади
async function rpc(name, a) {
  if (/^rp_payout_/.test(name)) return { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.' + name } };
  if(name==="rp_notice_claim") {
    const n=(T.noticeQueue||[]).find(x=>x.status==="new");
    if(!n)return {data:null,error:null};
    n.status="sending";return {data:{id:n.id,user:OUID,recipient:n.to,message:n.message,claim:"c-"+n.id},error:null};
  }
  if(name==="rp_notice_observer")return {data:a.p_tg===OWNER||a.p_tg===BEK,error:null};
  if(name==="rp_notice_finish") {
    const n=T.noticeQueue.find(x=>x.id===a.p_id);
    if(!n||n.status!=="sending"||a.p_claim!=="c-"+n.id)return {data:false,error:null};
    n.status=a.p_outcome;n.msg=a.p_msg;n.retry=a.p_retry;return {data:true,error:null};
  }
  if(name==="rp_choice_commit") {
    const r=T.rp_receipts.find(x=>x.id===a.p_receipt), reject=code=>({data:{ok:false,code},error:null});
    if(!r || ![MA,MZ].includes(a.p_actor))return reject("forbidden");
    if(r.status==="approved")return {data:{ok:true,code:"already"},error:null};
    if(r.status!=="pending" || r.flags.choiceRev!==a.p_rev)return reject("stale");
    const k=r.flags.choiceKind, id=(k==="rent"?"rc_":k==="payout"?"po_":"cx_")+r.id;
    doc(k==="payout"?"payouts":"ops",id,{amount:r.amount,receipt:r.id,kind:k==="expense"?"out":"in",payer:r.flags.choicePayer,investor:k==="payout"?r.flags.choiceTarget:undefined,to:r.flags.choiceRecipient,reason:r.flags.choicePurpose});
    r.status="approved"; r.decided_by=a.p_actor;return {data:{ok:true,code:"written",id},error:null};
  }
  if (name !== 'rp_driver_tg_set') return { data: 'TOKEN', error: null };
  if (rpcFail > 0) { rpcFail--; return { data: null, error: { message: 'connection lost' } }; }
  const no = (code) => ({ data: { ok: false, code }, error: null });
  if (![MA, MZ].includes(a.p_actor)) return no('forbidden');
  if (T.rp_allowed.some((x) => x.tg_id === a.p_tg)) return no('staff');
  if (a.p_driver && !T.rp_docs.some((d) => d.coll === 'drivers' && d.id === a.p_driver && !d.data.void)) return no('no_driver');
  const cur = T.rp_driver_tg.find((x) => x.tg_id === a.p_tg && !x.unlinked_at);
  if ((cur?.driver || '') === a.p_driver) return { data: { ok: true, code: 'same' }, error: null };
  if ((cur?.driver || '') !== (a.p_expect || '')) return no('changed');
  const at = new Date(Date.now() + clock++).toISOString();
  if (cur) Object.assign(cur, { unlinked_at: at, unlinked_by: a.p_actor, reason: a.p_reason });
  if (a.p_driver) T.rp_driver_tg.push({ id: 'l' + nid++, user_id: a.p_user, tg_id: a.p_tg, driver: a.p_driver, tg_name: a.p_name, linked_at: at, linked_by: a.p_actor, receipt: a.p_receipt, unlinked_at: null });
  return { data: { ok: true, code: 'ok' }, error: null };
}
let uploads = [];
globalThis.__mock = { createClient: () => ({ from: q, rpc, storage: { from: () => ({ upload: async (p) => { uploads.push(p); return { error: null }; } }) }, auth: { admin: { listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let sent = [];
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('/file/bot')) return new Response(files[url.split('/').pop()] || url);
  if (url.includes('ocr.space')) { const v = ocr[await o.body.get('file').text()] ?? ''; return new Response(JSON.stringify(v === 'ERR' ? { IsErroredOnProcessing: true, ErrorMessage: 'E500' } : { ParsedResults: [{ ParsedText: v }] })); }
  const m = url.split('/').pop(), body = JSON.parse(o.body || '{}'), id = 900 + nid++; sent.push({ m, id, ...body });
  if(m==="sendMessage" && body.text==="47 MOCK 429")return new Response(JSON.stringify({ok:false,error_code:429,parameters:{retry_after:7}}));
  if(m==="sendMessage" && body.text==="47 MOCK LOST")throw new Error("network reset");
  if(m==="sendMessage" && body.text==="47 MOCK BLOCKED")return new Response(JSON.stringify({ok:false,error_code:403}));
  if (m === 'sendPhoto' && photoFail > 0) { photoFail--; return new Response(JSON.stringify({ ok: false })); }
  return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'p/' + body.file_id } : { message_id: id } }));
};
await import(build());
const { partiesOf, nameFit, nameKey, creditOf, txnLine, isStaffName } = globalThis.__p;
const post = async (upd) => { sent = []; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
let mid = 1, no = 5420031000;
const click = ({ sum = '300 000', id = String(no++), d = iso(0), t = '07:35', st = 'Успешно' } = {}) => `O click\nPerevod P2P\nСумма\n${sum} сум\nКомиссия\n0 сум\nНомер платежа\n${id}\nВремя проведения\n${t}${d ? ' ' + dm(d) : ''}\nКарта списания\n561468******2604\nСтатус\n${st}\nКарта получателя\n561468****7244`;
const user = (id, name = 'Aka Test') => ({ type: 'user', date: 1, sender_user: { id: +id, is_bot: false, first_name: name } });
const upd = (fid, txt, origin, { from = MA, extra = {} } = {}) => { files[fid] = 'BYTES-' + fid; ocr['BYTES-' + fid] = txt; return { message: { message_id: mid++, from: { id: +from, first_name: 'S' }, chat: { id: +from, type: 'private' }, ...(origin ? { forward_origin: origin } : {}), photo: [{ file_id: fid, file_unique_id: 'U' + fid, file_size: 1000 }], ...extra } }; };
let fc = 0; const fwd = (txt, origin, o = {}) => post(upd('F' + fc++, txt, origin, o));
const card = (s) => [...s].reverse().find((x) => /^(sendPhoto|sendDocument|editMessageCaption)$/.test(x.m)) || {};
const kb = (x) => (x.reply_markup?.inline_keyboard || []).flat();
const btn = (x, re) => kb(x).find((b) => re.test(b.text))?.callback_data;
const press = (x, re, from = MA) => { const data = typeof re === 'string' ? re : btn(x, re); if (!data) throw Error('тугма йўқ: ' + re + ' / ' + kb(x).map((b) => b.text).join(' | ')); return post({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: x.chat_id }, message_id: x.message_id || x.id, caption: String(x.caption || '').replace(/<[^>]+>/g, '') } } }); };
const alert = (s) => s.find((x) => x.m === 'answerCallbackQuery')?.text || '';
const reply = (x, text, from = MA) => post({ message: { message_id: mid++, from: { id: +from }, chat: { id: +from, type: 'private' }, text, reply_to_message: { message_id: x.message_id || x.id } } });
const ops = () => T.rp_docs.filter((r) => r.coll === 'ops' && r.id.startsWith('rc_')), pays = () => T.rp_docs.filter((r) => r.coll === 'payouts');
const RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const ru = (d) => `${+d.slice(8)} ${RU[+d.slice(5, 7) - 1]} ${d.slice(0, 4)} г.`;
// Биринчи ҳақиқий чекдаги тартиб: аввал ҳамма ёрлиқ, кейин ҳамма қиймат, жами сумма комиссия билан. Исм ва рақамлар ўйлаб топилган.
const column = ({ from = 'SINOV BIRINCHI SINOVICH', to = 'Muxtorbek T', d = iso(1), t = '21:25', all = '201 400', fee = '1 400', net = '200 000', id = String(no++) + '77', st = 'Операция выполнена' } = {}) =>
  `Перевод отправлен\nДетали перевода\n${all} сум\n${ru(d)} ${t}\n• ${st}\nИсходящий перевод\nСкачать чек\nОтправитель\nИмя отправителя\nПолучатель\nИмя получателя\nНомер транзакции\nКомиссия\nСумма\nПолучателю зачислится\n****2604\n${from}\n****7244\n${to}\n${id}\n${fee} сум\n${all} сум\n${net} сум`;
const inline = ({ from = 'BIRINCHI S.', to = 'MUXTORBEK T.', d = iso(0), sum = '300 000', id = String(no++) } = {}) =>
  `Вид транзакции: Перевод на карту\nУспешно\n${dm(d)} 10:15:00\nСумма: ${sum} UZS\nОтправитель:\n${from}\nИсточник:\n5614 68** **** 2604\nПолучатель:\n${to}\nКарта получателя: 5614 68** **** 7244\nID транзакции: ${id}`;
const rec = () => T.rp_receipts.at(-1), cap = (s) => String(card(s).caption || ''), all = (s) => s.map((x) => `${x.caption || ''}${x.text || ''}`).join('\n');

console.log('— исмларни ўқиш');
{
  const p = (t) => { const x = partiesOf(t); return x.from + '|' + x.to; };
  ok(p(column()) === 'SINOV BIRINCHI SINOVICH|Muxtorbek T', 'устун: аввал ёрлиқлар, кейин исмлар');
  ok(p(inline()) === 'BIRINCHI S.|MUXTORBEK T.', 'ёрлиқ ва исм остма-ост');
  ok(p('Отправитель: SINOV BIRINCHI\nПолучатель: MUXTORBEK T') === 'SINOV BIRINCHI|MUXTORBEK T', 'ёрлиқ ва исм бир қаторда');
  ok(p('ФИО отправителя\nBIRINCHI S.\nКарта получателя\n5614\nФИО получателя\nMUXTORBEK T.') === 'BIRINCHI S.|MUXTORBEK T.', 'Click: ФИО отправителя / получателя');
  ok(p('Отправили перевод\nСо счёта: ТВС Birinchi Sinov\n*2604\nНа счёт: MUXTORBEK T\n*7244') === '|MUXTORBEK T', 'номаълум «Со счёта» жўнатувчи деб олинмайди');
  ok(p('Отправитель\nПолучатель\nНомер\n****1\nMUXTORBEK T') === '|', 'исм битта, ёрлиқ иккита: кимники экани тахмин қилинмайди');
  ok(p('Юборувчи: Синов Биринчи\nҚабул қилувчи: Мухторбек Т') === 'Синов Биринчи|Мухторбек Т', 'ўзбекча ёрлиқлар');
  ok(p('Отправитель\nСкачать чек\nСумма перевода') === '|', 'тугма ва ёрлиқ исм эмас');
}
console.log('— исмни солиштириш');
ok(nameKey('Мухаммадали') === nameKey('Muxammadali') && nameKey('Мухаммадали') === nameKey('MUHAMMADALI'), 'кирилл ва лотин ёзуви бир хил');
ok(nameKey('Қодиржон') === nameKey('QODIRJON') && nameKey('Қодиржон') === nameKey('Kodirdjon'), 'қ/q/k, ж/j/dj бир хил');
ok(nameFit('SINOV BIRINCHI SINOVICH', 'Биринчи Синов') === 'full' && nameFit('BIRINCHI SINOV', 'Sinov Birinchi Sinovich') === 'full', 'сўз тартиби ва отасининг исми фарқ қилмайди');
ok(nameFit('BIRINCHI S.', 'Birinchi Sinov') === 'short' && nameFit('BIRINCHI T.', 'Birinchi Sinov') === '', 'қисқа исмда фамилия ҳарфи мос бўлиши керак');
ok(nameFit('IKKINCHI SINOV', 'Birinchi Sinov') === '', 'фамилияси бир хил бошқа одам эмас');
ok(nameFit('BIRINCH1 SINOV', 'Birinchi Sinov') === 'full', 'OCR битта ҳарфда адашса ҳам танийди');
ok(isStaffName('MUXTORBEK T', ['Мухторбек']) && !isStaffName('BIRINCHI S', ['Мухторбек']), 'ходимнинг исми');
console.log('— комиссия ва тўлов рақами');
ok(creditOf(column(), 201400)?.sum === 200000 && creditOf(column(), 201400)?.fee === 1400, '201 400 дан 1 400 комиссия ажралади');
ok(creditOf(column({ fee: '0', net: '201 400' }), 201400) === null && creditOf('Сумма 300 000 сум', 300000) === null, 'комиссия бўлмаса ҳеч нарса айрилмайди');
ok(creditOf('Комиссия\n50 000 сум\n300 000 сум\n250 000 сум', 300000) === null, '5% дан катта фарқ комиссия эмас');
ok(txnLine('Номер транзакции\n123456789012') === '123456789012' && txnLine('Номер транзакции\n998901234567') === null && txnLine('123456789012') === null, 'тўлов рақами: телефон ёки ёрлиқсиз сон олинмайди');

console.log('— калит ўчиқ: аввалги йўл');
reset('');
{ const s = await fwd(column()); const r = rec(); ok(/^payout:/.test(r.contract_id) && Number(r.amount) === 201400 && !r.origin_type && !r.flags.fwd && !r.txn, 'калит ўчиқ бўлса ҳеч нарса ўзгармайди'); ok(/Инвестор|Sinov Investor/.test(all(s)), 'инвестор карточкаси чиқади'); }

console.log('— биринчи ҳақиқий чекдаги ҳолат');
reset();
{
  const txt = column(), s = await fwd(txt), r = rec();
  ok(r.contract_id === 'r:r260' && r.flags.drv === 'd1' && r.flags.how === 'name' && r.origin_type === 'name', 'ҳайдовчи исмидан танилди, ижараси топилди');
  ok(Number(r.amount) === 200000 && r.flags.gross === 201400 && r.flags.fee === 1400, 'комиссия қўшилмади: 200 000');
  ok(!!r.txn && r.paid_date === iso(1), 'тўлов рақами ва санаси олинди');
  ok(/200 000 сўм/.test(cap(s)) && /Комиссия 1 400/.test(cap(s)) && /чекдаги исмидан танилди/.test(cap(s)) && /260/.test(cap(s)) && /Ижара пули/.test(cap(s)), 'карточкада сумма, комиссия, ҳайдовчи ва машина');
  ok(/SINOV BIRINCHI SINOVICH/.test(cap(s)) && /Muxtorbek T/.test(cap(s)) && !/⚠️ Пул/.test(cap(s)) && !/инвестор/i.test(all(s)), 'ким кимга ўтказгани кўринади, инвестор сўралмайди');
  ok(!!btn(card(s), /Тасдиқлаш/) && !!btn(card(s), /Бошқа ҳайдовчи/) && !!btn(card(s), /екор/), 'тугмалар: тасдиқлаш, бошқа ҳайдовчи, бекор');
  ok(ops().length === 0 && pays().length === 0, 'тасдиқдан олдин пул ёзилмайди');
  const no1 = await press(card(s), /Тасдиқлаш/, BEK); ok(ops().length === 0, 'Бекзод тасдиқлай олмайди');
  await press(card(s), /Тасдиқлаш/); const o = ops();
  ok(o.length === 1 && o[0].data.amount === 200000 && o[0].data.rental === 'r260' && o[0].data.date === iso(1) && pays().length === 0, 'тасдиқдан кейин 200 000 ижарага ёзилди, инвесторга эмас');
  await press(card(s), /Тасдиқлаш/); ok(ops().length === 1, 'иккинчи босиш такрор ёзмайди');
  const s2 = await fwd(txt); ok(T.rp_receipts.length === 1 && /АВВАЛ ЁЗИЛГАН/.test(all(s2)) && ops().length === 1, 'шу чек қайта ташланса, комиссияли сумма билан ҳам такрор деб танилади');
}
console.log('— тасдиқланмаган чек қайта ташланса');
reset();
{ const u1 = upd('SAME', column(), null); await post(u1); const u2 = structuredClone(u1); u2.message.message_id = mid++; const s = await post(u2); ok(T.rp_receipts.length === 1 && !!btn(card(s), /Тасдиқлаш/), 'карточкаси қайта чиқади, янги ёзув йўқ'); }

console.log('— қисқа исм: сўралади');
reset();
{
  const s = await fwd(inline()); ok(rec().contract_id === 'fwd:' && /Шу ҳайдовчи тўлаганми/.test(cap(s)) && /Birinchi Sinov/.test(cap(s)) && !btn(card(s), /Тасдиқлаш/), 'ўзи ҳал қилмайди, «шу ҳайдовчими» деб сўрайди');
  ok(!/Telegram/.test(cap(s)), 'Telegram ҳақида ортиқча гап йўқ');
  const s2 = await press(card(s), /Ҳа, шу ҳайдовчи/); ok(rec().contract_id === 'r:r260' && !!btn(card(s2), /Тасдиқлаш/) && ops().length === 0, '«Ҳа» босилгач тайёр карточка');
  ok(T.rp_driver_tg.length === 0, 'Telegram аккаунт боғланмайди');
}
console.log('— пул ходимга тушган, жўнатувчи номаълум');
reset();
{
  const s = await fwd(inline({ from: 'NOTANISH ODAM' })); ok(rec().contract_id === 'fwd:' && /Қайси машинанинг ҳайдовчиси/.test(cap(s)) && !!btn(card(s), /260/), 'қайси машина эканини сўрайди');
  const s2 = await press(card(s), /260/); const s3 = btn(card(s2), /Ҳа, шу/) ? await press(card(s2), /Ҳа, шу/) : s2; ok(rec().contract_id === 'r:r260', 'машина танлангач ижараси топилди');
}
reset();
{ const s = await fwd(column({ from: 'NOTANISH ODAM' })); await press(card(s), /чеки эмас/); const r = rec(); ok(/^payout:/.test(r.contract_id) && Number(r.amount) === 201400 && !r.flags.gross && !r.flags.fee, '«Ҳайдовчининг чеки эмас»: инвестор йўлида чекдаги жами сумма қайтади'); }

console.log('— аввалги йўлда қоладиганлар');
const old = async (txt, t, o) => { reset(); await fwd(txt, null, o); ok(String(rec()?.contract_id).startsWith('payout:') && !rec().flags.fwd, t); };
await old(inline({ from: 'MUXTORBEK T.', to: 'SINOV INVESTOR' }), 'инвесторга ўтказма');
await old(inline({ from: 'BIRINCHI SINOV', to: 'SINOV INVESTOR' }), 'ҳайдовчи инвесторга тўғридан-тўғри ўтказган');
await old(inline({ from: 'MUXTORBEK T.', to: 'BIRINCHI SINOV' }), 'ходим ҳайдовчига пул қайтарган: ижара тўлови эмас');
await old(inline({ from: 'MUXTORBEK T.', to: 'NOTANISH ODAM' }), 'ходим бегона одамга тўлаган');
await old(inline({ from: 'BIRINCHI SINOV', to: 'BIRINCHI S.' }), 'ҳайдовчи ўзининг картасига ўтказган');
await old(click(), 'исмсиз чек');
await old(inline({ from: 'BIRINCHI SINOV' }), 'изоҳда бошқа сабаб ёзилган', { extra: { caption: 'цемент' } });

console.log('— адашмаслик');
reset();
{ const s = await fwd(inline({ from: 'BIRINCHI SINOV', to: 'NOTANISH ODAM' })); ok(rec().contract_id === 'r:r260' && /⚠️ Пул Муҳаммадалига/.test(cap(s)), 'олувчи ходим эмас: карточкада огоҳлантириш'); }
reset(); doc('drivers', 'd4', { name: 'Birinchi Sinov', phone: '+998 90 000 00 04' });
{ await fwd(inline({ from: 'BIRINCHI SINOV' })); ok(rec().flags.nameDrv === 'd1', 'бир исмли иккитадан шу куни машина минган олинади'); }
reset(); doc('drivers', 'd4', { name: 'Birinchi Sinov', phone: '+998 90 000 00 04' }); doc('rentals', 'r56b', { vehicle: 'v056', driver: 'd4', tenant: 'Birinchi Sinov', from: iso(9), daily: 100000, offDays: 0 });
{ const s = await fwd(inline({ from: 'BIRINCHI SINOV' })); ok(rec().contract_id === 'fwd:' && !rec().flags.drv && /2 та ҳайдовчи мос/.test(cap(s)), 'иккаласи ҳам машинада бўлса, танланмайди, сўралади'); }
reset();
{ const s = await fwd(inline({ from: 'UCHINCHI SINOV' })); ok(rec().contract_id === 'fwd:' && rec().flags.drv === 'd3' && /ижараси йўқ эди/.test(cap(s)) && !btn(card(s), /Тасдиқлаш/), 'шу куни ижараси йўқ: ўзи ёзмайди, сўрайди'); }
reset();
{ await fwd(inline({ from: 'IKKINCHI SINOV', d: iso(12) })); ok(rec().contract_id === 'r:r509', 'машина алмашган: чек санасидаги машинага'); }
reset();
{ const s = await fwd(column({ st: 'Ошибка. Перевод отклонён' })); ok(!btn(card(s), /✅ Тасдиқлаш/) && ops().length === 0, 'ўтмаган тўловни тасдиқлаб бўлмайди'); }
reset();
{ await fwd(column(), null, { from: BEK }); ok(!rec()?.flags?.fwd, 'калит фақат Муҳаммадали ва Manzul учун: бошқаларда аввалги йўл'); }
console.log(`\n${n - fails}/${n} ўтди`); process.exit(fails ? 1 : 0);
