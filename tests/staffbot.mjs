// 1-босқич (15.12): ходимлар ботда эгадек ишлайди ва бот паспорт/ID келганда «Ҳайдовчи ёки Квартира ижарачиси?» деб сўрайди.
// Ботнинг ҳақиқий коди (rp-hook2) сохта база ва сохта Telegram билан ишга туширилади. Ишга тушириш: node tests/staffbot.mjs
// Ҳақиқий мижоз маълумоти ишлатилмайди: ҳамма исм, рақам ва ID ўйлаб топилган.
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) }; const SAFE_RE = /^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m; const SAFE_FN = (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };

// ---- ботни JS га ўгириш (TypeScript турлари олиб ташланади) ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpbot-'));
const fn = path.join(root, 'supabase', 'functions', 'rp-hook2');
let src = inlineTs(fs.readFileSync(path.join(fn, 'index.ts'), 'utf8'))
  .replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '').replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href)).replace(SAFE_RE, SAFE_FN)
  .replace('"./parse.js"', JSON.stringify(pathToFileURL(path.join(fn, 'parse.js')).href))
  .replace('"./qa.js"', JSON.stringify(pathToFileURL(path.join(fn, 'qa.js')).href));
fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);

// ---- сохта база ----
const OWNER = '1000', STAFF = '2000', STRANGER = '3000', OUID = 'u-owner', SUID = 'u-staff';
const T = { rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }, { tg_id: STAFF, role: 'user', shared: true, can_write: true, can_approve: true }], rp_config: [{ key: 'webhook_secret', value: 'S' }], rp_docs: [], rp_ocrlog: [] };
const keyOf = (t, r) => t === 'rp_config' ? r.key : t === 'rp_docs' ? [r.user_id, r.coll, r.id].join('|') : null;
function q(t) {
  const f = []; let mode = 'select', lim = 0;
  const gv = (r, k) => k.includes('->>') ? String(r[k.split('->>')[0]]?.[k.split('->>')[1]] ?? '') : r[k], rows = () => { let x = (T[t] ||= []).filter((r) => f.every(([k, v, op]) => op === 'neq' ? gv(r, k) !== v : op === 'in' ? v.includes(gv(r, k)) : gv(r, k) === v)); return lim ? x.slice(0, lim) : x; };
  const b = {
    select() { return b; }, eq(k, v) { f.push([k, v]); return b; }, neq(k, v) { f.push([k, v, 'neq']); return b; }, in(k, v) { f.push([k, v, 'in']); return b; }, limit(n) { lim = n; return b; }, order() { return b; }, range() { return b; },
    maybeSingle() { return Promise.resolve({ data: rows()[0] || null }); },
    delete() { mode = 'delete'; return b; },
    update(v) { mode = 'update'; b._v = v; return b; },
    upsert(r) { for (const x of [].concat(r)) { const k = keyOf(t, x); const i = (T[t] ||= []).findIndex((y) => k && keyOf(t, y) === k); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push({ ...x }); } return Promise.resolve({ error: null }); },
    insert(r) { (T[t] ||= []).push(...[].concat(r)); return Promise.resolve({ error: null }); },
    then(res, rej) { if (mode === 'update') { for (const r of rows()) Object.assign(r, b._v); return Promise.resolve({ error: null }).then(res, rej); } if (mode === 'delete') { const d = rows(); T[t] = T[t].filter((r) => !d.includes(r)); return Promise.resolve({ error: null }).then(res, rej); } return Promise.resolve({ data: rows(), error: null }).then(res, rej); },
  };
  return b;
}
const uploads = [];
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), storage: { from: () => ({ upload: async (p) => { uploads.push(p); return { error: null }; }, download: async () => ({ data: new Blob([new Uint8Array([37, 80, 68, 70])]) }) }) }, auth: { getUser: async (j) => ({ data: { user: j === 'JWT-OWNER' ? { email: `tg${OWNER}@users.rentalpro.app` } : null } }), admin: { listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }, { id: SUID, email: `tg${STAFF}@users.rentalpro.app` }] } }) } } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };

// ---- сохта Telegram ва OCR ----
const PASS = 'OZBEKISTON RESPUBLIKASI\nPASPORT / PASSPORT\nFAMILIYASI / SURNAME\nTESTOV\nISMI / GIVEN NAMES\nALI\nOTASINING ISMI\nVALIYEVICH\nTUG\'ILGAN SANASI / DATE OF BIRTH\n01.02.1990\nBERILGAN SANASI / DATE OF ISSUE\n05.06.2020\nAMAL QILISH MUDDATI / DATE OF EXPIRY\n04.06.2030\nPASPORT RAQAMI / PASSPORT NO\nAA0000001\nJSHSHIR / PINFL 30102900000011';
let sent = [], forwarded = 0;
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('api.ocr.space')) return new Response(JSON.stringify({ ParsedResults: [{ ParsedText: PASS }] }));
  if (url.includes('/file/bot')) return new Response(new Uint8Array([1, 2, 3, 4]));
  if (url.includes('api.telegram.org')) { const m = url.split('/').pop(); const body = typeof o.body === 'string' ? JSON.parse(o.body || '{}') : {}; sent.push({ m, ...body }); return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'x.jpg' } : {} })); }
  if (url.includes('/functions/v1/rp-group')) return Response.json({ handled: false }); // Transport гуруҳи ҳали уланмаган
  if (url.includes('/functions/v1/')) { forwarded++; return new Response('ok'); }
  return new Response('{}');
};
await import(pathToFileURL(path.join(tmp, 'bot.js')).href);
const call = async (upd) => { sent = []; forwarded = 0; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
const photo = (from, caption) => ({ message: { message_id: 1, from: { id: +from }, chat: { id: +from, type: 'private' }, photo: [{ file_id: 'F1', file_size: 1000 }], ...(caption ? { caption } : {}) } });
const press = (from, data) => ({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: +from }, message_id: 5 } } });
const docs = (coll) => T.rp_docs.filter((r) => r.coll === coll);
const pend = () => T.rp_config.filter((r) => r.key.startsWith('pend:'));

// 1) Ходим паспорт юборади: бот сўрайди, ҳали ҳеч нарса ёзилмайди
let s = await call(photo(STAFF));
let ask = s.find((x) => x.m === 'sendMessage' && x.reply_markup);
ok(ask && /Бу кимнинг ҳужжати/.test(ask.text), 'ходим паспорт юборса бот «Бу кимнинг ҳужжати?» деб сўрайди');
const btns = ask ? ask.reply_markup.inline_keyboard[0].map((b) => b.text) : [];
ok(btns.join('|') === '🚗 Ҳайдовчи|🏠 Квартира ижарачиси', 'тугмалар: ' + btns.join(', '));
ok(docs('drivers').length === 0 && docs('contracts').length === 0 && pend().length === 1, 'жавобгача ҳайдовчи ҳам, шартнома ҳам ўзгармайди');
ok(forwarded === 0, 'паспорт чек сифатида кейинги ботга узатилмайди');

// 2) «Ҳайдовчи» — эганинг ҳисобига ҳайдовчи сифатида ёзилади
const id1 = ask.reply_markup.inline_keyboard[0][0].callback_data;
s = await call(press(STAFF, id1));
ok(docs('drivers').length === 1 && docs('drivers')[0].user_id === OUID, 'ходим «Ҳайдовчи»ни босди: ҳайдовчи эганинг ҳисобига қўшилди');
ok(docs('drivers')[0].data.name === 'Testov Ali Valiyevich', 'ҳайдовчи исми паспортдан олинди');
ok(pend().length === 0, 'кутиб турган ёзув ўчирилди');
s = await call(press(STAFF, id1));
ok(s.some((x) => x.m === 'answerCallbackQuery' && /аллақачон/.test(x.text)) && docs('drivers').length === 1, 'тугмани иккинчи марта босса такрор ёзилмайди');

// 3) «Квартира ижарачиси» — исм бўйича шартнома топилади, фақат бўш майдонлар тўлдирилади
T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'drivers' && r.coll !== 'documents');
T.rp_docs.push({ user_id: OUID, coll: 'contracts', id: 'c1', data: { tenant: 'Testov Ali', property: 'p1', start: '2026-09-01', rent: 500, phone: '900000000' } });
T.rp_docs.push({ user_id: OUID, coll: 'contracts', id: 'c2', data: { tenant: 'Boshqa Odam', property: 'p2', start: '2026-10-01', rent: 400, passport: 'ZZ 9999999' } });
s = await call(photo(OWNER));
ask = s.find((x) => x.m === 'sendMessage' && x.reply_markup);
s = await call(press(OWNER, ask.reply_markup.inline_keyboard[0][1].callback_data));
const c1 = docs('contracts').find((r) => r.id === 'c1').data, c2 = docs('contracts').find((r) => r.id === 'c2').data;
ok(c1.passport === 'AA 0000001' && c1.pinfl === '30102900000011' && c1.passportUntil === '2030-06-04', 'квартира: паспорт маълумоти мос шартномага ёзилди');
ok(c1.tenant === 'Testov Ali' && c1.rent === 500 && c1.phone === '900000000', 'шартномадаги бор маълумот (исм, нарх, телефон) ўзгармади');
ok(c2.passport === 'ZZ 9999999' && !c2.pinfl, 'бошқа шартномага тегилмади');
ok(docs('drivers').length === 0, 'квартира танланса ҳайдовчи қўшилмайди');
ok(docs('documents').some((r) => r.data.link === 'c:c1' && r.data.kind === 'Паспорт'), 'паспорт расми шартнома карточкасига сақланди');

// 4) Шартнома исмдан топилмаса — рўйхатдан танлатади
T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'documents');
docs('contracts').find((r) => r.id === 'c1').data = { tenant: 'Kimdir Boshqa', property: 'p1', start: '2026-09-01', rent: 500 };
s = await call(photo(OWNER));
ask = s.find((x) => x.m === 'sendMessage' && x.reply_markup);
s = await call(press(OWNER, ask.reply_markup.inline_keyboard[0][1].callback_data));
const pick = s.find((x) => x.m === 'sendMessage' && /қайси шартномага/.test(x.text || ''));
ok(pick && pick.reply_markup.inline_keyboard.length === 2, 'мос шартнома топилмаса, очиқ шартномалар тугма бўлиб чиқади');
s = await call(press(OWNER, pick.reply_markup.inline_keyboard[1][0].callback_data));
ok(docs('contracts').find((r) => r.id === 'c2').data.pinfl === '30102900000011' && docs('contracts').find((r) => r.id === 'c2').data.passport === 'ZZ 9999999', 'танланган шартномага ёзилди, ундаги паспорт рақами алмаштирилмади');
ok(pend().length === 0, 'танлангандан кейин кутиб турган ёзув ўчди');

// 5) Изоҳда «квартира» ёки «ҳайдовчи» деб ёзилса — сўрамайди
T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'documents');
docs('contracts').find((r) => r.id === 'c1').data = { tenant: 'Testov Ali', property: 'p1', start: '2026-09-01', rent: 500 };
docs('contracts').find((r) => r.id === 'c2').data = { tenant: 'Boshqa Odam', property: 'p2', start: '2026-10-01', rent: 400, passport: 'ZZ 9999999' };
s = await call(photo(OWNER, 'квартира'));
ok(!s.some((x) => x.reply_markup) && docs('contracts').find((r) => r.id === 'c1').data.pinfl === '30102900000011', 'изоҳда «квартира»: сўрамасдан шартномага ёзди');
s = await call(photo(OWNER, 'ҳайдовчи паспорти'));
ok(!s.some((x) => x.reply_markup) && docs('drivers').length === 1, 'изоҳда «ҳайдовчи»: аввалгидек тўғри ҳайдовчига ёзди');

// 5б) Икки шартнома бир хил одамга мос келса — тахмин қилмайди, танлатади
docs('contracts').find((r) => r.id === 'c2').data.pinfl = '30102900000011';
s = await call(photo(OWNER, 'квартира'));
ok(s.some((x) => /қайси шартномага/.test(x.text || '')), 'икки шартнома мос келса бот тахмин қилмасдан танлатади');

// 6) Рухсати йўқ одам: ҳеч нарса ёзилмайди, тугма ишламайди
const before = JSON.stringify(T.rp_docs);
s = await call(photo(STRANGER));
ok(!s.some((x) => x.reply_markup) && forwarded === 1 && JSON.stringify(T.rp_docs) === before, 'бегона одам юборса: сўралмайди, ёзилмайди, аввалгидек кейинги ботга узатилади');
T.rp_config.push({ key: 'pend:zz', value: JSON.stringify({ p: { name: 'X' }, fid: 'F1', mime: 'image/jpeg' }) });
s = await call(press(STRANGER, 'who:d:zz'));
ok(s.some((x) => x.m === 'answerCallbackQuery' && /Рухсат йўқ/.test(x.text)) && JSON.stringify(T.rp_docs) === before, 'бегона одам тугма боса олмайди');

// 7) Бошқа ботлар: ходим эгадек ишлайди (rp-hook ва rp-bot)
const hook = fs.readFileSync(path.join(root, 'supabase', 'functions', 'rp-hook', 'index.ts'), 'utf8');
ok(/if \(al && \(al\.role === "owner" \|\| al\.can_approve\)\)/.test(hook) && /uidOf\(String\(own\?\.tg_id \|\| m\.from\.id\)\)/.test(hook), 'rp-hook: ходим юборган техпаспорт/штраф/полис эганинг ҳисобига ёзилади');
const rb = fs.readFileSync(path.join(root, 'supabase', 'functions', 'rp-bot', 'index.ts'), 'utf8');
ok(/if \(rl === "owner" \|\| await canApprove\(from\)\) return await handleOwnerReceipt\(m, rp\);/.test(rb), 'rp-bot: ходим юборган чек ҳам эгадек ёзилади');
ok(/if \(rl !== "owner"\) return tg\("answerCallbackQuery", \{ callback_query_id: q\.id, text: "Фақат бош админ" \}\);/.test(rb), 'rp-bot: кимга кириш рухсати бериш эгада қолди');

// 9) Шартнома хабари: залог долларда кўринади (15.12). Сохта ижара, сохта ҳайдовчи ва сохта Telegram.
T.rp_docs.push({ user_id: OUID, coll: 'drivers', id: 'dz1', data: { name: 'Testov Ali', phone: '+998 90 000 00 01' } },
  { user_id: OUID, coll: 'vehicles', id: 'vz1', data: { plate: '01 Z 000 ZZ', brand: 'Test', model: 'Car' } },
  { user_id: OUID, coll: 'rentals', id: 'rz1', data: { driver: 'dz1', vehicle: 'vz1', tenant: 'Testov Ali', from: '2026-12-01', daily: 300000, deposit: 0, depositUsd: 116.89 } },
  { user_id: OUID, coll: 'rentals', id: 'rz2', data: { driver: 'dz1', vehicle: 'vz1', tenant: 'Testov Ali', from: '2026-12-01', daily: 300000, deposit: 2400000 } });
(T.rp_tenant_chats ||= []).push({ phone9: '900000001', chat_id: 777 });
const rsend = async (id, jwt) => { sent = []; const r = await handler(new Request('https://x/', { method: 'POST', headers: { authorization: 'Bearer ' + jwt }, body: JSON.stringify({ job: 'rentsend', id, asset: 'a.pdf' }) })); return { res: await r.json(), sent }; };
let rs = await rsend('rz1', 'JWT-OWNER');
let rm = rs.sent.find((x) => x.m === 'sendMessage');
ok(rs.res.ok && rm && rm.text.includes('🔒 Залог: $ 116,89') && !/сўм<\/|Депозит/.test(rm.text.split('Залог')[1] || ''), 'шартнома хабарида залог долларда: ' + (rm ? rm.text.split('\n').find((l) => l.includes('Залог')) : rs.res.error));
ok(rm && rm.chat_id === 777 && rs.sent.some((x) => x.m === 'sendDocument'), 'хабар фақат сохта ҳайдовчининг чатига кетди');
rs = await rsend('rz2', 'JWT-OWNER'); rm = rs.sent.find((x) => x.m === 'sendMessage');
ok(rm && rm.text.replace(/\s/g, ' ').includes('🔒 Залог: 2 400 000 сўм'), 'эски сўмдаги залог ҳам кўринади');
rs = await rsend('rz1', 'JWT-BAD');
ok(!rs.res.ok && rs.sent.length === 0, 'бегона одам шартнома юбора олмайди');

fs.rmSync(tmp, { recursive: true, force: true });
// v317) Катта таъмир: инвестор тўлаган
{
  T.rp_docs.push({ user_id: OUID, coll: 'vehicles', id: 'vx', data: { plate: '01 A 821 AA', name: 'Test Car' } });
  const px = () => docs('ops').filter((r) => r.id.startsWith('bx_')), kbs = (s) => s.flatMap((x) => x.reply_markup?.inline_keyboard || []).flat().map((b) => b.callback_data);
  let n0 = px().length; s = await call(photo(STAFF, '821 таъмир 350000')); let k = kbs(s);
  ok(k.length === 3 && /^ex:ok:/.test(k[0]) && /^ex:iv:/.test(k[2]) && /Тўлади: Мухаммадали/.test(JSON.stringify(s)), 'оддий таъмир: Мухаммадали тўлайди, «Инвестор тўлаган» тугмаси бор');
  await call(press(STAFF, k[0])); ok(px().length === n0 + 1 && !('payer' in px()[n0].data), 'оддий харажат аввалгидек ёзилди');
  s = await call(photo(STAFF, '821 таъмир 4000000')); k = kbs(s); await call(press(STAFF, k[2])); await call(press(STAFF, k[2])); ok(px().length === n0 + 2 && px()[n0 + 1].data.payer === 'investor' && px()[n0 + 1].data.amount === 4000000, '«Инвестор тўлаган»: белги билан бир марта ёзилди');
  s = await call({ message: { message_id: 1, from: { id: +STAFF }, chat: { id: +STAFF, type: 'private' }, text: '821 таъмир 5 000 000 инвестор' } }); k = kbs(s);
  ok(/^ex:iv:/.test(k[0]) && /5 000 000/.test(JSON.stringify(s).replace(/\u00a0|\u202f/g, ' ')) && px().length === n0 + 2, 'чексиз, матн билан: тасдиқ сўралади, ҳали ёзилмаган');
  await call(press(STAFF, k[0])); ok(px().length === n0 + 3 && px()[n0 + 2].data.payer === 'investor' && px()[n0 + 2].data.amount === 5000000, 'тасдиқдан кейин инвестор тўлаган деб ёзилди');
  s = await call({ message: { message_id: 1, from: { id: +STAFF }, chat: { id: +STAFF, type: 'private' }, text: '821 таъмирга инвестор қанча берди 2026?' } }); ok(!kbs(s).some((x) => /^ex:/.test(x)), 'савол харажат деб олинмайди');
  // 29.12 (эга): «инвестор» сўзисиз оддий матн ҳам харажат бўлади, ёзилган матннинг ҳаммаси изоҳида сақланади
  const txt = (t) => call({ message: { message_id: 1, from: { id: +STAFF }, chat: { id: +STAFF, type: 'private' }, text: t } }), pend = () => T.rp_docs.filter((r) => r.coll === 'pending' && r.data.src === 'text');
  const long = '821 мотор таъмири 5 000 000 сўм кетди. Уста Анвар, поршенлар алмаштирилди, ' + 'тафсилот '.repeat(40);
  const p0 = pend().length; s = await txt(long); k = kbs(s); ok(/^ex:ok:/.test(k[0]) && pend().length === p0 + 1 && pend().at(-1).data.amount === 5000000 && pend().at(-1).data.type === 'Таъмирлаш' && pend().at(-1).data.note === long.replace(/[ \t]+/g, ' ').trim() && px().length === n0 + 3, 'оддий матн: тасдиқ сўралади, тўлиқ матни сақланди, ҳали ҳисобга ёзилмади');
  await call(press(STAFF, k[0])); ok(px().length === n0 + 4 && px()[n0 + 3].data.amount === 5000000 && px()[n0 + 3].data.note.includes('поршенлар') && !('payer' in px()[n0 + 3].data), '«✅ Ёзиш»дан кейин машинанинг харажатига матни билан ёзилди');
  s = await txt('821 ишончнома нотариусга 450 000 кетди'); ok(pend().at(-1).data.type === 'Нотариус / ишончнома' && pend().at(-1).data.amount === 450000, 'нотариус ҳам ўз тури билан');
  for (const t of ['821 ижара 400 000 тўлади', '821 жарима 220 000', 'инвесторга 5 000 000 бердим 821', '821 мойга қанча кетди', '999 таъмир 300 000']) { const n = pend().length; s = await txt(t); ok(pend().length === n && !kbs(s).some((x) => /^ex:/.test(x)), 'харажат эмас: ' + t); }
}
// Transport гуруҳидаги харажат чеки: rp-group беради, «✅ Ёзиш» босилгунча ҳисобга ёзилмайди
{
  T.rp_docs.push({ user_id: OUID, coll: 'vehicles', id: 'vz', data: { plate: '01 A 821 AA', name: 'Test Car 2' } });
  const G = -100777, px = () => T.rp_docs.filter((r) => r.id.startsWith('px_g')), bx = () => docs('ops').filter((r) => r.id.startsWith('bx_g'));
  let mid = 50, last;
  const exp = async (caption, o = {}) => { sent = []; const r = await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S', 'x-group-done': '1' }, body: JSON.stringify({ message: { message_id: o.mid || ++mid, from: { id: +STAFF }, chat: { id: o.chat || G, type: 'supergroup' }, caption }, expense: { uid: OUID, car: 'vz', num: '821', fid: 'F1', mime: 'image/jpeg', by: STAFF, date: '2026-12-25', ...o } }) })); last = await r.json(); return last.expense; };
  ok(await exp('-1 885 000 2 balon orqa') === 'ok' && px().length === 1 && px()[0].data.amount === 1885000 && px()[0].data.type === 'Шина' && px()[0].data.vehicle === 'vz' && !px()[0].data.twin && bx().length === 0, 'гуруҳ чеки: сумма ва тури изоҳдан, кутилмоқда, ҳисобга ёзилмади');
  await exp('-1 885 000 2 balon orqa', { mid: 51 }); ok(px().length === 1, 'қайта уриниш иккинчи ёзув қўшмайди');
  await exp('-1 885 000 balon'); ok(px().length === 2 && px()[1].data.twin === '2026-12-25', 'шу сумма яна ташланса, огоҳлантирилади');
  await exp('821 350 000 moy'); ok(px()[2]?.data.amount === 350000, 'машина рақами суммага қўшилмайди'); await exp('821 moy 420000'); ok(px()[3]?.data.amount === 420000, 'рақам, тури, сумма');
  await exp('-90 000 moy', { chat: -100888, mid: 51 }); ok(px().length === 5, 'бошқа гуруҳдаги бир хил рақамли хабар аралашмайди');
  const n = px().length; for (const c of ['-400 000 ijara', '400 000 тўлов', '-5 000 000 investorga', '-170 000 жарима', 'moy', '+400 000']) if (await exp(c) !== 'no') ok(false, 'харажат эмас: ' + c); ok(px().length === n, 'ижара, инвестор, жарима ва суммасиз изоҳ харажат деб олинмайди');
  const tap = (from, data) => ({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: G }, message_id: 900 } } }), id = px()[0].id;
  s = await call(tap(STRANGER, 'ex:ok:' + id)); ok(bx().length === 0 && s.some((x) => x.show_alert), 'бегона одам боса олмайди');
  s = await call(tap(STAFF, 'ex:ok:' + id)); await call(tap(STAFF, 'ex:ok:' + id)); ok(bx().length === 1 && bx()[0].data.amount === 1885000 && bx()[0].data.vehicle === 'vz' && !s.some((x) => x.m === 'sendMessage'), '«Ёзиш»: бир марта ёзилди, гуруҳга ортиқча хабар ёзилмади');
  s = await call(tap(STAFF, 'ex:no:' + px()[1].id)); ok(bx().length === 1 && px()[1].data.done === 'no' && !s.some((x) => x.m === 'sendMessage'), '«Бекор»: ёзилмади');
}
console.log(fails ? `\n${fails} та FAIL` : '\nҲаммаси ўтди');
process.exitCode = fails ? 1 : 0;
