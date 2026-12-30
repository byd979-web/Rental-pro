// Transport гуруҳи (rp-group): ҳақиқий код сохта база ва сохта Telegram билан. Ишга тушириш: node tests/group.mjs
// Ҳақиқий мижоз маълумоти ишлатилмайди: ҳамма исм ва рақам ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpgroup-')), fn = path.join(root, 'supabase/functions/rp-group');
fs.writeFileSync(path.join(tmp, 'g.ts'), fs.readFileSync(path.join(fn, 'index.ts'), 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace('import "../_shared/safe.ts";', '').replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href)).replace('"./view.js"', JSON.stringify(pathToFileURL(path.join(fn, 'view.js')).href)));
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'g.ts')]);
const V = await import(pathToFileURL(path.join(fn, 'view.js')).href);

const day = (n) => new Date(Date.now() + 5 * 3600e3 + n * 864e5).toISOString().slice(0, 10), T = day(0), iso = (n) => new Date(Date.now() + n * 864e5).toISOString();
const OWNER = '1000', STAFF = '2000', DRIVER = '5000', UID = 'u1', CHAT = '-1001';
const doc = (coll, id, data) => ({ user_id: UID, coll, id, data, updated_at: iso(-1) });
const DB = {
  rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }, { tg_id: STAFF, role: 'user', can_approve: true }], rp_profiles: [{ tg_id: STAFF, name: 'Manzul' }],
  rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }], rp_receipts: [],
  rp_docs: [doc('vehicles', 'v1', { name: 'BYD Song', plate: '01 A 111 AA', price: 400000, mileage: 9800, oilKm: 10000, insuranceUntil: day(5) }), doc('vehicles', 'v2', { name: 'BYD E2', plate: '01 B 222 BB', price: 300000 }), doc('vehicles', 'v9', { name: 'Eski', plate: '01 C 999 CC', void: true }),
    doc('drivers', 'd1', { name: 'Синов Ҳайдовчи', phone: '900000001', passport: 'AA0000001', pinfl: '30102900000011' }), doc('rentals', 'r1', { vehicle: 'v1', driver: 'd1', from: day(-4), daily: 400000, offDays: 0, depositUsd: 300 }),
    doc('ops', 'o1', { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', amount: 1200000, date: day(-1) }), doc('ops', 'o2', { kind: 'in', type: 'Депозит', rental: 'r1', amount: 3600000, date: T }), doc('ops', 'o3', { kind: 'out', type: 'Шина', vehicle: 'v1', amount: 250000, date: T, note: '<b>синов' }),
    doc('properties', 'p2', { name: 'Глинки 2' }), doc('properties', 'p1', { name: 'Глинки 1', accSvet: '1234567' }), doc('contracts', 'c1', { property: 'p1', tenant: 'Синов Ижарачи', rent: 150, start: day(-40), day: +day(-40).slice(8), phone: '900000002' }),
    doc('investors', 'i1', { name: 'Синов Инвестор' }), doc('fines', 'f1', { vehicle: 'v1', amount: 340000, date: day(-2), driverName: 'Синов Ҳайдовчи' }),
    doc('documents', 't1', { link: 'v:v1', kind: 'Техпаспорт', asset: 'as1', ts: 2, name: 'a.jpg', date: day(-9) }), doc('documents', 't2', { link: 'v:v1', kind: 'Техпаспорт (орқа)', asset: 'as2', ts: 1, name: 'b.jpg' }), doc('documents', 'ps', { link: 'd:d1', kind: 'Паспорт', asset: 'as3', ts: 3, name: 'c.jpg' })],
};
const files = new Map(['u1/as1', 'u1/as2', 'u1/as3', 'u1/as5'].map((k) => [k, new Uint8Array(8)]));
let maxRows = 1000, sigErr = false, reads = {};
function q(t) {
  const f = []; let mode = 'select', v, lim = 0, rng = null, ord = [], cnt = false, ret = false;
  const get = (r, k) => k.includes('->>') ? r[k.split('->>')[0]]?.[k.split('->>')[1]] : r[k];
  const rows = () => (DB[t] ||= []).filter((r) => f.every((x) => x(r)));
  const run = () => { if (mode === 'select') reads[t] = (reads[t] || 0) + 1;
    if (mode === 'insert') { const L = [].concat(v); if (t === 'rp_config' && L.some((x) => DB[t].some((y) => y.key === x.key))) return { error: { message: 'dup' } }; DB[t].push(...L.map((x) => ({ updated_at: new Date().toISOString(), ...x }))); return { error: null }; }
    if (mode === 'upsert') { for (const x of [].concat(v)) { const i = DB[t].findIndex((y) => t === 'rp_config' ? y.key === x.key : y.coll === x.coll && y.id === x.id); if (i >= 0) DB[t][i] = { ...DB[t][i], ...x }; else DB[t].push({ ...x }); } return { error: null }; }
    if (mode === 'update') { const L = rows(); for (const r of L) Object.assign(r, v); return { data: ret ? L : null, error: null }; }
    if (mode === 'delete') { const L = rows(); DB[t] = DB[t].filter((r) => !L.includes(r)); return { error: null }; }
    let L = rows(); const count = L.length; for (const [k, a] of [...ord].reverse()) L = [...L].sort((x, y) => String(get(x, k)).localeCompare(String(get(y, k))) * (a ? 1 : -1));
    if (rng) L = L.slice(rng[0], rng[1] + 1); if (lim) L = L.slice(0, lim); return { data: structuredClone(L.slice(0, maxRows)), error: null, ...(cnt ? { count } : {}) };
  };
  const b = { select(_c, o) { cnt = !!o?.count; ret = true; return b; }, eq(k, x) { f.push((r) => String(get(r, k)) === String(x)); return b; }, in(k, L) { f.push((r) => L.includes(get(r, k))); return b; }, like(k, p) { f.push((r) => String(r[k]).startsWith(p.slice(0, -1))); return b; }, gte(k, x) { f.push((r) => r[k] != null && String(r[k]) >= x); return b; }, not(k, _op, _x) { f.push((r) => r[k] != null); return b; },
    limit(n) { lim = n; return b; }, range(a, z) { rng = [a, z]; return b; }, order(k, o) { ord.push([k, o?.ascending !== false]); return b; }, insert(x) { mode = 'insert'; v = x; return b; }, upsert(x) { mode = 'upsert'; v = x; return b; }, update(x) { mode = 'update'; v = x; return b; }, delete() { mode = 'delete'; return b; },
    maybeSingle() { const r = run(); return Promise.resolve({ data: r.data?.[0] || null, error: null }); }, then(a, z) { return Promise.resolve().then(run).then(a, z); } };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), auth: { admin: { listUsers: async () => ({ data: { users: [{ id: UID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } }, storage: { from: () => ({ upload: async (p, b) => { files.set(p, b); return { error: null }; }, download: async (p) => ({ data: files.has(p) ? new Blob([files.get(p)], { type: 'image/jpeg' }) : null }), createSignedUrl: async (p) => ({ data: (files.has(p) || /receipts/.test(p)) && !sigErr ? { signedUrl: 'https://signed/' + p } : null }) }) } }) };
let handler; globalThis.Deno = { env: { get: (k) => k === 'SUPABASE_URL' ? 'https://db' : '' }, serve: (h) => { handler = h; } };

// ---- сохта Telegram ----
let calls = [], mid = 100, thr = 10, forum = false, rights = false, fail = {}, OCR = '', size = 50, waits = [], fill = 1, hookSaves = '', PDFT = { text: '', locked: false }, expAns = 'no';
globalThis.EdgeRuntime = { waitUntil: (p) => waits.push(p) };
const inGroup = new Map(), threads = new Set(), msgs = new Map(), tgMethods = (m) => calls.filter((c) => c.m === m);
globalThis.fetch = async (url, o = {}) => {
  url = String(url); if (url.endsWith('/functions/v1/rp-pdf')) { calls.push({ m: 'PDF', key: o.headers['x-telegram-bot-api-secret-token'] }); return Response.json(PDFT); }
  if (url.includes('ocr.space')) { calls.push({ m: 'OCR' }); return Response.json({ ParsedResults: [{ ParsedText: OCR }] }); }
  if (url.includes('/file/bot')) return new Response(new Uint8Array(size).fill(fill));
  if (url.endsWith('/functions/v1/rp-hook2')) { const m = JSON.parse(o.body).message; calls.push({ m: 'HOOK2', skip: o.headers['x-group-done'], msg: m }); if (hookSaves) { DB.rp_docs.push(doc('documents', 'hk' + size, { link: hookSaves, kind: 'Паспорт', asset: 'hk' + size, name: `Паспорт_${size}.jpg` })); files.set('u1/hk' + size, new Uint8Array(size).fill(fill)); } if (JSON.parse(o.body).expense) { calls.at(-1).expense = JSON.parse(o.body).expense; return Response.json({ expense: expAns }); } return new Response('ok'); }
  if (url.endsWith('/functions/v1/rp-group')) { calls.push({ m: 'SELF', b: o.body }); return handler(new Request('https://x/', { method: 'POST', headers: o.headers, body: o.body })); }
  const m = url.split('/').pop(), b = o.body instanceof FormData ? Object.fromEntries(o.body) : JSON.parse(o.body || '{}'); calls.push({ m, ...b });
  if (fail[m]) { const r = fail[m](b); if (r) return Response.json(r); }
  const good = (result) => Response.json({ ok: true, result });
  if (m === 'getForumTopicIconStickers') return good([{ emoji: '🚗', custom_emoji_id: 'car' }, { emoji: '🏠', custom_emoji_id: 'home' }]);
  if (m === 'getChat') return good({ id: b.chat_id, title: 'Transport', is_forum: forum }); if (m === 'getMe') return good({ id: 1 });
  if (m === 'getChatMember') return good({ can_manage_topics: rights, can_pin_messages: rights }); if (m === 'getFile') return good({ file_path: 'x' });
  if (m === 'createForumTopic') { threads.add(++thr); return good({ message_thread_id: thr }); }
  if (/^(send|copyMessage)/.test(m)) { if (b.message_thread_id && !threads.has(+b.message_thread_id)) return Response.json({ ok: false, description: 'Bad Request: message thread not found' }); msgs.set(++mid, b); return good({ message_id: mid, ...(m === 'sendPhoto' ? { photo: [{ file_id: 'PH' + mid }] } : m === 'sendDocument' ? { document: { file_id: 'DC' + mid } } : {}) }); }
  if (m === 'forwardMessage') { const x = inGroup.get(+b.message_id); return x ? good({ message_id: 880000 + +b.message_id, chat: { id: +b.chat_id }, ...x }) : Response.json({ ok: false, error_code: 400, description: 'Bad Request: message to forward not found' }); }
  if (/^editMessage/.test(m)) { if (!msgs.has(+b.message_id) && +b.chat_id < 0) return Response.json({ ok: false, description: 'Bad Request: message to edit not found' }); return good({ message_id: b.message_id, ...(m === 'editMessageMedia' ? { photo: [{ file_id: 'PX' }] } : {}) }); }
  return good(true);
};
await import(pathToFileURL(path.join(tmp, 'g.js')).href);
const settle = async () => { while (waits.length) await waits.shift(); };
const post = async (body, h = { 'x-telegram-bot-api-secret-token': 'S' }) => { calls = []; const r = await handler(new Request('https://x/', { method: 'POST', headers: h, body: JSON.stringify(body) })); const j = await r.json().catch(() => null); await settle(); return { s: r.status, j }; };
const cron = (b = {}) => post(b, { 'x-cron-secret': 'C' });
const get = (k) => { const r = DB.rp_config.find((x) => x.key === k); return r ? JSON.parse(r.value) : null; }, grp = () => get('grp');
const full = async () => { let all = []; for (let i = 0; i < 12; i++) { const r = await cron(); all.push(...calls); if (!r.j.more) return all; } return all; };
const press = (data, message_id, from = STAFF, chat = CHAT) => post({ callback_query: { id: 'q', from: { id: +from }, data, message: { message_id, chat: { id: +chat } } } });
const msg = (x, from = STAFF) => post({ message: { message_id: 9000 + Math.floor(Math.random() * 900), from: { id: +from }, chat: { id: +CHAT, type: 'supergroup', title: 'Transport' }, ...x } });
const money = () => JSON.stringify(DB.rp_docs.filter((r) => !['documents', 'gnotes'].includes(r.coll)));

// 1) Кириш ва улаш
ok((await post({}, {})).s === 403 && (await post({}, { 'x-cron-secret': 'no' })).s === 403, 'калитсиз кириб бўлмайди');
ok((await cron()).j.off && !calls.length, 'эга улагунча гуруҳга ҳеч нарса ёзилмайди');
await msg({ text: 'salom' }); ok(!calls.length, 'ходим ёзса, улаш таклифи чиқмайди');
await msg({ text: 'salom' }, OWNER); ok(!calls.length, 'оддий гапга таклиф чиқмайди');
await msg({ text: 'улаш' }); ok(!calls.length, 'ходим «улаш» деса ҳам таклиф йўқ');
await msg({ text: 'Улаш' }, OWNER); ok(calls.length === 1 && calls[0].chat_id == OWNER && /улашга|тартиблашга/.test(calls[0].text), 'эга ёзса, таклиф эганинг шахсий чатига боради');
const reg = calls[0].reply_markup.inline_keyboard[0][0].callback_data;
await press(reg, 5, STAFF, STAFF); ok(!grp(), 'ходим улай олмайди');
await press(reg, 5, OWNER, OWNER); ok(!grp() && calls.some((c) => /Темы.*Управление темами.*Закрепление/s.test(c.text || '')), '«Темы» ва ҳуқуқлар ёқилмаган бўлса, нимаси етишмаётгани айтилади');
forum = rights = true;
DB.rp_receipts.push({ id: 'R1', user_id: UID, contract_id: 'r:r1', chat_id: DRIVER, tg_file_id: 'FR1', status: 'pending', amount: 400000, paid_date: T, paid_time: '10:15', flags: { ext: 'jpg' }, created_at: iso(0) },
  { id: 'R0', user_id: UID, contract_id: 'r:r1', chat_id: DRIVER, tg_file_id: 'FR0', status: 'approved', amount: 400000, paid_date: day(-30), flags: {}, created_at: iso(-30) }, { id: 'RX', user_id: UID, contract_id: 'r:r1', chat_id: DRIVER, tg_file_id: 'FRX', status: 'rejected', amount: 1, flags: {}, created_at: iso(-3) });
const before = money();
await press(reg, 5, OWNER, OWNER);
ok(calls.some((c) => c.chat_id == OWNER && /аллақачон борми/.test(c.text || '')) && !calls.some((c) => +c.chat_id < 0 && /^(send|create)/.test(c.m)), 'улангач аввал бор мавзулар сўралади, гуруҳга ёзилмайди');
await cron(); ok(!calls.length, 'жавоб берилмагунча мавзу очилмайди');
await press('gp:t:go', 6, STAFF, STAFF); ok(grp().hold, 'ходим бошлата олмайди');
await press('gp:t:go', 6, OWNER, OWNER); let all = [...calls, ...await full()];

// 2) Мавзулар ва карточкалар
const names = all.filter((c) => c.m === 'createForumTopic').map((c) => c.name);
ok(names.join('|') === 'Аниқланмаган|Инвесторлар|Глинки|BYD Song · 111|BYD E2 · 222|Бугунги ҳолат', 'мавзулар: ' + names.join(', '));
ok(all.filter((c) => c.m === 'pinChatMessage').length === 6 && all.every((c) => c.m !== 'pinChatMessage' || c.disable_notification), 'ҳар мавзуда битта қадалган карточка, овозсиз');
const g = grp(), S = g.topics, cardOf = (k) => all.find((c) => c.message_thread_id === S[k].th && /^send/.test(c.m) && c.reply_markup), cc = cardOf('c:v1'), hc = cardOf('h:p1');
ok(cc.m === 'sendPhoto' && cc.photo.endsWith('cars/01A111AA.jpg') && /Ижарада/.test(cc.caption) && /Синов Инвестор/.test(cc.caption) && /Синов Ҳайдовчи/.test(cc.caption) && /400 000 сўм/.test(cc.caption), 'машина карточкаси: расм, ҳолат, инвестор, ҳайдовчи, ижара');
ok(/Ижара қарзи: <b>800 000 сўм<\/b>, 2 кунлик/.test(cc.caption), 'қарз: 5 кун × 400 000 − 1 200 000 = 800 000 (депозит қўшилмаган)');
ok(/170 000 сўм \(50%\)/.test(cc.caption) && /200 км/.test(cc.caption) && /Суғурта/.test(cc.caption), 'карточкада жарима, мой ва суғурта муддати');
ok(cc.reply_markup.inline_keyboard.flat().map((b) => b.text.replace(/^[^А-Яа-яЎҚҒҲ]+/u, '')).join() === 'Техпаспорт,Суғурта, техкўрик,Ишончнома,Жавобгарлик,Лицензия,Шартномалар,Ҳайдовчилар,Ҳайдовчи ҳужжатлари,Тўловлар,Квитанциялар,Харажатлар,Бошқа ҳужжатлар,Умумий суҳбат', 'машинада ўн учта тугма, бир қаторда иккитадан');
ok(/1 та хона ижарада, 1 та бўш/.test(hc.caption) && /\$150/.test(hc.caption) && !/сўм/.test(hc.caption), 'уй карточкаси долларда, хоналари билан');
const nc = cardOf('now'); ok(/Ижарада <b>1<\/b> · Бўш <b>1<\/b>/.test(nc.text) && /Бугун тушди: <b>0 сўм<\/b>, 0 та/.test(nc.text) && /Тасдиқ кутаётган чек: <b>1 та/.test(nc.text), '«Бугунги ҳолат»: депозит тушумга қўшилмаган'); ok(/Ҳужжат файли йўқ \(2 та машина\)/.test(nc.text) && /BYD Song · 111: Суғурта, Лицензия, Ишончнома\n/.test(nc.text) && /BYD E2 · 222: Техпаспорт, Суғурта, Лицензия\n/.test(nc.text), '«Нима етишмайди»: техпаспорти бор машинада қолганлари, бўш машинадан ишончнома сўралмайди');
ok(DB.rp_config.find((r) => r.key === `topic:${CHAT}:${S['c:v1'].th}`)?.value === 'v1', 'мавзуга ташланган ҳужжат шу машинага боғланади');
ok(all.length < 60 && money() === before, 'пул, ижара, жарима ёзувларига тегилмади');
{ const r = await cron({ dry: true, uid: UID }); ok(!calls.length && r.j.cards.length === 6, 'dry: гуруҳга ёзмасдан ҳамма карточкани кўрсатади'); }
await cron(); ok(!calls.length, 'ўзгариш бўлмаса, гуруҳга ҳеч нарса ёзилмайди');

// 3) Чек нусхалари
const cp = (id) => get('grc:' + id), last = (f) => [...calls].reverse().find(f);
const r1 = all.find((c) => c.photo === 'FR1');
ok(r1 && r1.message_thread_id === S['c:v1'].th && /Тасдиқ кутилмоқда/.test(r1.caption) && /Ҳали ҳисобга қўшилмади/.test(r1.caption) && /Синов Ҳайдовчи/.test(r1.caption), 'ҳайдовчи чеки машинасининг мавзусига «кутилмоқда» бўлиб тушди');
ok(!all.some((c) => c.photo === 'FR0' || c.photo === 'FRX'), 'қарор чиққан чек мавзуга ташланмайди');
ok(all.filter((c) => c.message_thread_id === S['c:v1'].th && /Жарима/.test(c.text || '') && /Тўланмаган/.test(c.text)).length === 0, 'жарима фақат карточкада, мавзуда алоҳида хабар йўқ');
const r1mid = cp('R1').mid; DB.rp_receipts[0].status = 'approved'; DB.rp_docs.push(doc('ops', 'rc_R1', { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', amount: 400000, date: T, receipt: 'R1' }));
await post({ ping: true });
ok(calls.some((c) => c.m === 'deleteMessage' && c.message_id === r1mid) && cp('R1').del && !tgMethods('sendPhoto').length, 'тасдиқлангач чек хабари мавзудан олинди');
ok(calls.some((c) => c.message_id === S.now.card && /400 000 сўм<\/b>, 1 та/.test(c.text || '')) && calls.some((c) => c.message_id === S['c:v1'].card && /қарзи: <b>400 000/.test(c.caption || '')), 'карточка ва «Бугунги ҳолат» дарров янгиланди');
DB.rp_docs.find((r) => r.id === 'rc_R1').data.void = true; await post({ ping: true });
ok(!calls.some((c) => c.message_id === r1mid), 'олинган хабарга қайта тегилмайди');
DB.rp_receipts.push({ id: 'R2', user_id: UID, contract_id: 'payout:', chat_id: STAFF, tg_file_id: 'FR2', status: 'pending', amount: 90000, paid_date: T, flags: { kind: 'kom', util: 'svet', note: 'свет' }, created_at: iso(0) });
await cron(); const u2 = cp('R2'); ok(u2?.k === 'unk' && /Мухаммадали/.test(msgs.get(u2.mid).caption), 'уйи ноаниқ чек «Аниқланмаган»да, ташлаган одами ёзилган');
Object.assign(DB.rp_receipts.at(-1), { contract_id: 'apt:p2', status: 'approved' }); await cron();
ok(cp('R2').k === 'h:p1' && cp('R2').del && calls.some((c) => c.m === 'deleteMessage' && c.message_id === u2.mid), 'аниқлангач «Аниқланмаган»дан олинди, уйининг «Квитанциялар»ида туради');
DB.rp_receipts.push({ id: 'R3', user_id: UID, contract_id: 'payout:i1', chat_id: STAFF, tg_file_id: 'FR3', status: 'approved', amount: 5e6, paid_date: T, flags: { kind: 'pul' }, created_at: iso(0) }); await cron(); ok(cp('R3').k === 'inv', 'инвестор чеки «Инвесторлар»да');
fail.sendPhoto = (b) => b.photo === 'FR4' ? { ok: false, description: 'Bad Request: wrong file' } : null; DB.rp_receipts.push({ id: 'R4', user_id: UID, contract_id: 'car:v2', chat_id: STAFF, tg_file_id: 'FR4', status: 'pending', amount: 1e5, paid_date: T, flags: { kind: 'sug' }, created_at: iso(0) }); await cron(); ok(cp('R4') && calls.some((c) => c.document === 'FR4'), 'файл бўлиб юборилган чек ҳам кўчади'); fail = {};
DB.rp_docs.push(doc('pending', 'px_1', { kind: 'expense', vehicle: 'v2', type: 'Мой алмаштириш', amount: 350000, date: T, asset: 'as1', by: STAFF, ts: Date.now() }), doc('pending', 'px_2', { kind: 'expense', vehicle: 'v2', type: 'Шина', amount: 5, date: T, asset: 'as2', by: STAFF, ts: Date.now(), done: 'no' }));
await post({ ping: true }); ok(cp('px_1')?.k === 'c:v2' && !cp('px_2'), 'тасдиқ кутаётган харажат чеки машинасида, ёзилмагани кўчмади'); ok(calls.some((c) => /ex:ok:px_1/.test(JSON.stringify(c.reply_markup || ''))), 'нусхасида «✅ Ёзиш» тугмаси бор');
DB.rp_docs.push(doc('pending', 'px_t', { kind: 'expense', vehicle: 'v2', type: 'Таъмирлаш', amount: 5e6, date: T, asset: '', src: 'text', note: 'мотор очилди, поршенлар алмаштирилди', by: STAFF, ts: Date.now() })); await post({ ping: true });
ok(cp('px_t')?.k === 'c:v2' && calls.some((c) => c.m === 'sendMessage' && /поршенлар алмаштирилди/.test(c.text || '') && /ex:ok:px_t/.test(JSON.stringify(c.reply_markup || ''))), 'ботга матн билан ёзилган харажат ҳам машина мавзусига тушди, матни ва «✅ Ёзиш» билан'); DB.rp_docs = DB.rp_docs.filter((r) => r.id !== 'px_t');
{ const mid0 = cp('px_1').mid; sigErr = true; DB.rp_docs.find((r) => r.id === 'px_1').data.done = 'ok'; await post({ ping: true }); ok(!calls.some((c) => c.m === 'deleteMessage') && calls.some((c) => c.message_id === mid0 && /Тасдиқланди/.test(c.caption)), 'расми сақланмаган бўлса, хабар олинмайди, ҳолати янгиланади'); sigErr = false; await cron({ force: true }); ok(calls.some((c) => c.m === 'deleteMessage' && c.message_id === mid0), 'расми бор бўлгач олинди'); }
await cron(); ok(!calls.length, 'иккинчи марта ёзилмайди');

// 4) Тугмалар
const C = S['c:v1'].card;
// 29.12 (эга): «‹ ›» стрелкалар йўқ, бир босишда ҳаммаси мавзуга чиқади, ҳар бири ўз изоҳи билан
const inTh = (th) => calls.filter((c) => /^send/.test(c.m) && c.message_thread_id == th), K = (c) => JSON.stringify(c?.reply_markup || '');
await press('gp:v:0:0', C); let e = last((c) => /^editMessage/.test(c.m) && c.message_id === C);
const gi = (a) => get('gfi:' + a)?.fid;
{ const L = inTh(S['c:v1'].th), mg = L.find((c) => c.m === 'sendMediaGroup'); ok(e && /Техпаспорт/.test(e.caption || e.media?.caption) && !/‹|›|1 \/ 2/.test(K(e)) && /gp:v:m:0/.test(K(e)), '«Техпаспорт»: карточкада рўйхат, стрелка йўқ, фақат «← Орқага»');
  ok(L[0]?.m === 'sendMessage' && /Техпаспорт/.test(L[0].text) && /gp:x:/.test(K(L[0])) && mg?.media.length === 2 && mg.media.every((x) => x.type === 'photo' && /^📷 Техпаспорт/.test(x.caption) && / · 111/.test(x.caption)) && /gp:x:/.test(K(L.at(-1))), 'бир босишда иккала расм ҳам мавзуга чиқди, изоҳида тури ва машина рақами'); }
await press('gp:v:0:1', C); ok(/Техпаспорт/.test(last((c) => /^editMessage/.test(c.m) && c.message_id === C)?.caption || '') && inTh(S['c:v1'].th).some((c) => c.m === 'sendMediaGroup'), 'эски карточкадаги «›» тугмаси ҳам ўша бўлимни очади');
await press('gp:v:2:0', C); e = last((c) => /^editMessage/.test(c.m) && c.message_id === C); { const cap = e?.caption || e?.media?.caption || ''; ok(/ҳозиргача/.test(cap) && /🟢 <b>/.test(cap) && calls.some((c) => c.m === 'deleteMessage'), '«Ҳайдовчилар»: рўйхат рангли белги билан, олдинги бўлимнинг нусхалари олинди'); }
ok(!/AA0000001|30102900000011/.test(JSON.stringify(calls)), 'паспорт рақами кўрсатилмайди');
await press('gp:v:5:0', C); e = last((c) => c.m === 'editMessageCaption'); ok(/250 000 сўм/.test(e.caption) && /&lt;b&gt;синов/.test(e.caption), '«Харажатлар» рўйхати, белгилар хавфсиз');
await post({ ping: true }); ok(!calls.some((c) => c.message_id === C), 'бўлим очиқ турганда синхронлаш уни ёпмайди');
await press('gp:v:m:0', C); ok(/Ижарада/.test(last((c) => /editMessage/.test(c.m)).caption) && !get('grv:' + C), '«Орқага» карточкани қайтаради');
await press('gp:v:1:0', C); ok(/Расми ҳали йўқ/.test(JSON.stringify(calls)) && /5 кун қолди/.test(JSON.stringify(calls)), '«Суғурта»: муддати кўринди, расми йўқлиги айтилди');
const gv = DB.rp_config.find((r) => r.key === 'grv:' + C); gv.value = JSON.stringify({ at: Date.now() - 700000, m: false }); await cron(); ok(calls.some((c) => c.message_id === C && /Ижарада/.test(JSON.stringify(c))) && !get('grv:' + C), '10 дақиқадан кейин карточка ўзи бошига қайтади');
// Тез тугмалар (25.12): бўлимлар олдиндан тайёр, расмлар олдиндан Telegram'га юкланган
{ ok(get('grw:' + C)?.V?.[5]?.text && get('grw:' + C).k === 'c:v1', 'cron карточканинг ҳамма бўлимини олдиндан тайёрлади');
  reads = {}; await press('gp:v:5:0', C); ok((reads.rp_docs || 0) <= 1 && /250 000 сўм/.test(last((c) => c.m === 'editMessageCaption')?.caption || ''), 'тайёр бўлим: база қайта ўқилмади, «Харажатлар» тўғри');
  DB.rp_docs.push(doc('ops', 'o9', { kind: 'out', type: 'Мой', vehicle: 'v1', amount: 777000, date: T })); reads = {};
  await press('gp:v:5:0', C); ok((reads.rp_docs || 0) > 1 && /777 000 сўм/.test(last((c) => c.m === 'editMessageCaption')?.caption || ''), 'тайёрлангандан кейин ўзгарса, янгидан ўқилади, янги харажат кўринди');
  DB.rp_docs = DB.rp_docs.filter((r) => r.id !== 'o9'); await cron({ force: true }); await press('gp:v:m:0', C);
  for (const a of ['as1', 'as2', 'as3']) DB.rp_config = DB.rp_config.filter((r) => r.key !== 'gfi:' + a);
  await cron({ force: true }); const sent = calls.filter((c) => /^send(Photo|Document)$/.test(c.m)), dels = calls.filter((c) => c.m === 'deleteMessage').length; const r = await cron({ preload: true });
  ok(sent.length && sent.every((c) => String(c.chat_id) === OWNER && String(c.disable_notification) === 'true') && dels === sent.length && get('gfi:as1')?.fid && get('gfi:as3')?.fid, 'расмлар эганинг чатига овозсиз юкланди ва дарров ўчирилди');
  ok(r.j.need === 0 && !calls.some((c) => /^send/.test(c.m)), 'ҳаммаси юкланди, қайта юборилмайди');
  await cron({ force: true }); reads = {}; await press('gp:v:0:0', C); const e2 = inTh(S['c:v1'].th).find((c) => c.m === 'sendMediaGroup');
  ok(e2?.media[0].media === get('gfi:as1').fid && (reads.rp_docs || 0) <= 1 && !calls.some((c) => c.m === 'upload'), 'тайёр расм: Telegram нусхаси билан дарров чиқди'); await press('gp:v:m:0', C);
  DB.rp_config.push({ key: 'grf:000000000001', value: '{}' }); const r2 = await cron({ preload: true }); ok(r2.j.busy && !calls.some((c) => /^send/.test(c.m)), 'файл ташланаётганда олдиндан юклаш кутади'); DB.rp_config = DB.rp_config.filter((r) => r.key !== 'grf:000000000001');
}
await press('gp:v:4:0', C, DRIVER); ok(calls.length === 1 && /Рухсат/.test(calls[0].text), 'бегона одамга тугма ишламайди');
await press('gp:v:3:0', S['h:p1'].card); ok(/Свет: <b>|Свет: тўланмаган/.test(JSON.stringify(calls)), 'уйда «Коммунал»'); await press('gp:v:m:0', S['h:p1'].card);

// 5) Архив: эски файл ҳисобга ёзилмайди
const m0 = money(), rc0 = DB.rp_receipts.length, old = Math.floor(Date.now() / 1000) - 40 * 86400, D = () => DB.rp_docs.filter((r) => r.coll === 'documents'), ph = (x) => ({ photo: [{ file_id: 'A', file_size: 1 }], ...x });
size = 51; let r = await msg(ph({ caption: '111 суғурта', forward_origin: { date: old } })); let d = D().at(-1).data;
ok(r.j.handled && d.link === 'v:v1' && d.kind === 'Суғурта' && d.arch && d.date === new Date(old * 1000 + 5 * 3600e3).toISOString().slice(0, 10) && calls.some((c) => c.m === 'setMessageReaction'), 'эски полис машинасига ўз санаси билан сақланди');
ok(!calls.some((c) => /copyMessage|deleteMessage/.test(c.m)), 'мавзудан ташқаридаги хабар жойида қолади, нусхаси мавзуни тўлдирмайди');
let nD = D().length; await msg(ph({ caption: '111 суғурта', forward_origin: { date: old } })); ok(D().length === nD, 'такрор файл иккинчи марта сақланмайди');
size = 52; OCR = 'Muvaffaqiyatli\n350 000 so\'m\nPayme'; await msg(ph({ forward_date: old })); ok(D().length === nD && DB.rp_config.some((r) => r.key.startsWith('gra:')), 'эгаси ноаниқ эски чек ҳеч қаерга ёзилмади, сўралади');
const askId = [...msgs].find(([, c]) => /қайси машина/.test(c.caption || ''))?.[0], ask = msgs.get(askId), btn = ask?.reply_markup.inline_keyboard.flat().find((b) => b.text === 'Глинки'); ok(ask?.message_thread_id === S.unk.th && btn, '«Аниқланмаган»да машина ва уй тугмалари чиқди');
await press(btn.callback_data, askId); d = D().at(-1).data; ok(d.link === 'p:p1' && d.kind === 'Чек' && !DB.rp_config.some((r) => r.key.startsWith('gra:')), 'тугма босилгач уйига «Чек» бўлиб сақланди'); ok(calls.some((c) => c.m === 'deleteMessage' && c.message_id === askId), 'жавоб берилган савол олинди'); await press(btn.callback_data, askId); ok(D().at(-1).data === d || D().filter((x) => x.data.link === 'p:p1').length === 1, 'иккинчи босиш такрор ёзмайди');
size = 53; OCR = 'TEXNIK PASPORT 01 B 222 BB'; await msg(ph({ forward_date: old })); d = D().at(-1).data; ok(d.link === 'v:v2' && d.kind === 'Техпаспорт', 'изоҳсиз техпаспорт расмдаги рақам бўйича топилди');
size = 54; OCR = 'HAYDOVCHILIK GUVOHNOMASI'; nD = D().length; r = await msg(ph({ forward_date: old })); ok(r.j.handled && calls.some((c) => c.m === 'HOOK2' && c.skip === '1') && D().length === nD, 'ҳайдовчи гувоҳномаси аввалги йўлга (ҳайдовчи карточкасига) берилади');
size = 55; OCR = ''; await msg(ph({ caption: 'Глинки кадастр', media_group_id: 'M1', forward_date: old })); size = 56; await msg(ph({ media_group_id: 'M1', forward_date: old })); ok(D().slice(-2).every((x) => x.data.link === 'p:p1') && D().at(-2).data.kind === 'Кадастр', 'альбомнинг изоҳсиз расми ҳам ўша уйга');
ok(money() === m0 && DB.rp_receipts.length === rc0, 'архивга ташлаш пул, жарима ва чекларга тегмади');
r = await msg(ph({ caption: '111 chek' })); ok(r.j.handled && calls.length === 2 && calls[1].chat_id == STAFF && /ҳисобга ёзилмади/.test(calls[1].text), 'янги чек гуруҳга ташланса, ботга ташлаш кераклиги айтилади');
r = await msg(ph({ caption: '111 суғурта' })); ok(r.j.handled && calls.some((c) => c.m === 'HOOK2' && c.msg.caption === '111 суғурта'), 'янги ҳужжат аввалги йўлда ўқилади');
size = 57; await msg(ph({ is_topic_message: true, message_thread_id: S['h:p1'].th, caption: 'расм' })); ok(calls.some((c) => c.m === 'editMessageMedia' && c.message_id === S['h:p1'].card && /signed/.test(c.media.media)), 'уйга ташланган расм карточканинг расми бўлди');
await msg(ph({}), DRIVER); ok(!calls.length, 'ходим бўлмаган одамнинг файли олинмайди');

// 5а) Мавзуга ташланган файл: сақлангандан кейин хабари олинади, «Бошқа ҳужжатлар»да туради, тугмани тўсмайди
{ const inC = (x, from) => msg(ph({ is_topic_message: true, message_thread_id: S['c:v1'].th, forward_date: old, ...x }), from), del = (id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id); OCR = 'nomalum matn'; fail = {};
  size = 201; await inC({ message_id: 7001 }); let d = D().at(-1).data; ok(d.link === 'v:v1' && d.kind === 'Ҳужжат' && del(7001), 'мавзудаги файл сақланди, хабари олинди');
  nD = D().length; await inC({ message_id: 7002 }); ok(D().length === nD && del(7002), 'айнан ўша файл: қайта ёзилмайди, хабари олинади');
  fill = 2; await inC({ message_id: 7003 }); ok(D().length === nD + 1 && del(7003), 'ҳажми бир хил, лекин бошқа файл: алоҳида сақланади'); fill = 1;
  await press('gp:v:6:0', C); let e = last((c) => /^editMessage/.test(c.m) && c.message_id === C), sp = inTh(S['c:v1'].th).filter((c) => c.m === 'sendPhoto'); ok(e && /Бошқа ҳужжатлар/.test(e.caption) && /📷 <b>Ҳужжат<\/b>/.test(e.caption) && sp.length >= 1 && !calls.some((c) => c.m === 'upload'), 'тури ноаниқ файллар «Бошқа ҳужжатлар»да: ҳаммаси бирданига чиқди'); ok(sp.every((c) => c.photo === 'A' && /gp:k:/.test(K(c))), 'Telegram\'даги нусхаси билан, ҳар бирининг тагида тури тугмалари');
  await press('gp:v:0:0', C); const m1 = inTh(S['c:v1'].th).find((c) => c.m === 'sendMediaGroup')?.media[0].media; await press('gp:v:0:0', C); ok(m1 && !/^https/.test(m1) && inTh(S['c:v1'].th).find((c) => c.m === 'sendMediaGroup')?.media[0].media === m1 && !calls.some((c) => c.m === 'upload'), 'иккинчи очишда расм қайта юкланмайди');
  { const M = msgs.get(C); await press('gp:v:m:0', C); await post({ callback_query: { id: 'q', from: { id: +STAFF }, data: 'gp:v:2:0', message: { message_id: C, chat: { id: +CHAT }, caption: 'БОШИ', caption_entities: [{ type: 'bold', offset: 0, length: 4 }] } } }); const lim = maxRows; await press('gp:v:m:0', C); ok(calls.some((c) => c.caption === 'БОШИ' && c.caption_entities?.length === 1 && c.reply_markup) && !get('grv:' + C), '«Орқага»: карточка боши ҳисобсиз, дарров қайтади'); }
  size = 202; hookSaves = 'd:d1'; OCR = 'HAYDOVCHILIK GUVOHNOMASI'; await inC({ message_id: 7004 }); ok(del(7004), 'паспорт ҳайдовчисига тушгач, расми мавзуда қолмайди');
  size = 203; hookSaves = ''; await inC({ message_id: 7005 }); ok(!del(7005), 'сақлангани тасдиқланмаса, хабар ўчирилмайди');
  size = 204; OCR = ''; fail.deleteMessage = () => ({ ok: false, error_code: 400, description: "Bad Request: message can't be deleted" }); await inC({ message_id: 7006 }); ok(calls.filter((c) => c.chat_id === OWNER && /Удаление сообщений/.test(c.text || '')).length === 1 && D().at(-1).data.name.includes('_204.'), 'ўчириш ҳуқуқи йўқ бўлса, файл сақланади ва эгага айтилади'); size = 205; await inC({ message_id: 7007 }); ok(!calls.some((c) => c.chat_id === OWNER), 'бу бир марта айтилади'); fail = {};
  await msg({ message_id: 7008, text: 'салом' }); await msg({ is_topic_message: true, message_thread_id: S.inv.th, message_id: 7010, text: 'салом' }); ok(!calls.length && !DB.rp_docs.some((x) => x.coll === 'gnotes'), 'умумий чатдаги ва бошқа мавзулардаги ёзишмага тегилмайди');
  await inC({ message_id: 7009, forward_date: undefined, caption: '-500 000 мой' }); ok(!del(7009), 'ҳисобга ёзилмаган чек ўчирилмайди');
  // навбат: узилиб қолган файлни кейинги айланиш давом эттиради, жавоб эса ўқишни кутмайди
  DB.rp_config.push({ key: 'grp:flock', value: Date.now() + '-x' }); size = 206; await inC({ message_id: 7010 }); ok(DB.rp_config.some((r) => r.key === 'grf:000000007010') && !del(7010), 'навбат банд бўлса, файл йўқолмайди'); DB.rp_config = DB.rp_config.filter((r) => r.key !== 'grp:flock'); await cron(); ok(del(7010) && !DB.rp_config.some((r) => /^grf:/.test(r.key)), 'кейинги айланиш навбатни тугатади');
  ok(money() === m0, 'ҳисобга тегилмади'); }
{ const F = Object.fromEntries(['contracts', 'ops', 'properties', 'rentals', 'drivers', 'vehicles', 'fines', 'settings', 'permits', 'tasks', 'documents', 'investors', 'payouts', 'pending'].map((c) => [c, Object.fromEntries(DB.rp_docs.filter((r) => r.coll === c).map((r) => [r.id, r.data]))])), part = (N) => Object.fromEntries(Object.entries(F).map(([k, v]) => [k, ['vehicles', 'properties', ...N].includes(k) ? v : {}])), J = JSON.stringify;
  const t = V.topicsOf(F).find((t) => t.kind === 'home'); F.receipts = DB.rp_receipts; ok(V.CAR_BTN.every((_, n) => J(V.carView(F, 'v1', n, T)) === J(V.carView({ ...part(V.NEED.car[n]), receipts: F.receipts }, 'v1', n, T))) && V.HOME_BTN.every((_, n) => J(V.homeView(F, t, n, T)) === J(V.homeView({ ...part(V.NEED.home[n]), receipts: F.receipts }, t, n, T))), 'тугма фақат керакли бўлимни юклайди, натижаси тўлиқ юклагандагидек');
  ok(!V.carView({ ...F, documents: { a: { link: 'v:v1', kind: 'Паспорт', asset: 'x' } } }, 'v1', 6, T).files.length, 'паспорт «Бошқа ҳужжатлар»да чиқмайди'); }

// 5б) PDF: очиб ўқилади, номига қараб ўз тугмасига тушади (матнлар ўйлаб топилган)
{ const pdf = (x) => msg({ document: { file_id: 'PF' + x.message_id, mime_type: 'application/pdf' }, is_topic_message: true, message_thread_id: S['c:v1'].th, ...x }), del = (id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id), lastD = () => D().at(-1).data, m1 = money();
  PDFT = { text: "ISHONCHNOMA № AI1 avtotransport vositasini boshqarish uchun berildi Amal qilish muddati: 05.03.2027 Transport vositasini qayd etish guvohnomasining seriyasi 01A111AA AAG", locked: false };
  size = 301; await pdf({ message_id: 7101 }); ok(lastD().kind === 'Ишончнома' && lastD().link === 'v:v1' && lastD().until === '2027-03-05' && !lastD().arch && del(7101) && !calls.some((c) => c.m === 'HOOK2' || c.m === 'OCR') && calls.find((c) => c.m === 'PDF').key === 'S', 'янги ишончнома PDF: техпаспорт эмас, «Ишончнома» бўлиб сақланди, хабари олинди');
  // 27.12: ўқилган сана машина карточкасига (ҳозирги ҳайдовчига) ҳам ёзилади, юборган одамга шахсий хабар
  { const pm = DB.rp_docs.filter((r) => r.coll === 'permits' && r.data.vehicle === 'v1' && r.data.kind === 'proxy'); ok(pm.length === 1 && pm[0].data.driver === 'd1' && pm[0].data.until === '2027-03-05' && /^Бот/.test(pm[0].data.by) && calls.some((c) => c.m === 'sendMessage' && /карточкага ёзилди/.test(c.text || '') && /05\.03\.2027/.test(c.text || '')), 'ишончнома санаси карточкага ўзи ёзилди, юборганга айтилди');
    DB.rp_docs = DB.rp_docs.filter((r) => r !== pm[0]); }
  size = 302; PDFT.text = PDFT.text.replace('01A111AA', '01B222BB'); await pdf({ message_id: 7102, forward_date: old }); ok(lastD().link === 'v:v2' && lastD().arch && calls.some((c) => c.m === 'sendMessage' && c.chat_id == STAFF && /222/.test(c.text)), 'бошқа машинанинг мавзусига адашиб ташланган PDF ўз машинасига тушди ва айтилди');
  size = 303; PDFT = { text: '', locked: true }; await pdf({ message_id: 7103 }); ok(lastD().kind === 'Ҳужжат' && calls.some((c) => /парол/.test(c.text || '')) && !calls.some((c) => c.m === 'OCR'), 'паролли PDF: файл сақланди, ўқилмагани айтилди');
  size = 304; PDFT = { text: 'POLIS OSAGO 01A111AA 2027 sugurta polisi matni uzun', locked: false }; nD = D().length; await pdf({ message_id: 7104 }); ok(calls.some((c) => c.m === 'HOOK2') && D().length === nD, 'янги полис PDF аввалги йўлда ўқилади (муддати ёзилади)');
  size = 305; PDFT = { text: '', locked: false }; OCR = 'LITSENZIYA VARAQASI LICENCE CERTIFICATE 01A111AA 29.10.2026 dan 28.10.2027 -gacha'; await pdf({ message_id: 7105 }); ok(lastD().kind === 'Лицензия' && lastD().until === '2027-10-28', 'матни йўқ PDF OCR билан ўқилди');
  // тугмалар
  await press('gp:v:m:0', C); await press('gp:v:8:0', C); let e = last((c) => /^editMessage/.test(c.m) && c.message_id === C), pd = calls.find((c) => c.m === 'sendDocument'); ok(/Ишончнома/.test(e.caption) && /05.03.2027/.test(e.caption) && /^📄 Ишончнома PDF/.test(pd?.caption || ''), '«Ишончнома» тугмаси: файл ва ҳужжатдаги муддати');
  await press('gp:v:9:0', C); ok(/28.10.2027/.test(last((c) => /^editMessage/.test(c.m) && c.message_id === C).caption), '«Лицензия» тугмаси');
  await press('gp:v:7:0', C); ok(/Жавобгарлик/.test(JSON.stringify(calls)) && /Муддати ёзилмаган/.test(JSON.stringify(calls)), '«Жавобгарлик» бўш бўлса, шундай дейилади');
  DB.rp_docs.push(doc('permits', 'pm1', { kind: 'liab', driver: 'd1', vehicle: 'v1', until: day(20) }), doc('documents', 'dp1', { link: 'd:d1', kind: 'Паспорт', asset: 'as1', ts: 5, name: 'p_1.jpg', date: T }), doc('documents', 'dp2', { link: 'd:d1', kind: 'Гувоҳнома', asset: 'as2', ts: 4, name: 'p_2.jpg', date: T }));
  await press('gp:v:7:0', C); ok(/Синов Ҳайдовчи<\/b>: .*20 кун қолди/.test(JSON.stringify(calls)), '«Жавобгарлик»: ҳозирги ҳайдовчининг муддати');
  // «🪪 Ҳайдовчи ҳужжатлари» (эга, 26.12): тепада ҳозирги ҳайдовчи ва битта расм, варақлаш йўқ, учта тугма
  const n1 = DB.rp_docs.filter((r) => r.coll === 'documents' && r.data.link === 'd:d1' && r.data.asset && !r.data.void).length;
  await press('gp:v:11:0', C); e = last((c) => c.m === 'editMessageMedia'); const kb11 = e.reply_markup.inline_keyboard.map((R) => R.map((b) => b.text).join('|'));
  ok(/🟢 <b>Синов Ҳайдовчи/.test(e.media.caption) && /Паспорт/.test(e.media.caption) && e.media.caption.includes(`Ҳужжатлари: ${n1} та`) && e.media.caption.includes(`🗓 ${V.dmy(day(-4))} дан, <b>5 кун</b>`) && !/AA0000001|30102900000011/.test(e.media.caption) && kb11.join() === '📂 Ҳамма ҳужжатлари,🚖 Автопарк ҳайдовчилари,🗂 Чиқиб кетган ҳайдовчилар,← Орқага', '«Ҳайдовчи ҳужжатлари»: ҳозирги ҳайдовчи, битта паспорт расми, ‹ › йўқ, учта тугма ва «Орқага»');
  DB.rp_docs.push(doc('documents', 'fx1', { link: 'd:d1', kind: 'Фото', asset: 'as2', ts: 0, name: 'f_9.jpg', date: day(-9) })); await press('gp:v:m:0', C); await press('gp:v:11:0', C); e = last((c) => c.m === 'editMessageMedia'); ok(/📎 Фото/.test(e.media.caption), 'тепада аввал ҳайдовчининг юз расми («Фото»), эски бўлса ҳам'); DB.rp_docs = DB.rp_docs.filter((r) => r.id !== 'fx1');
  { const th = S['c:v1'].th, nDoc = D().length, sent = () => calls.filter((c) => /^send/.test(c.m) && c.message_thread_id == th), Z = () => DB.rp_config.filter((x) => x.key.startsWith('grz:')), m3 = money();
    await press('gp:s:a', C); let L = sent(); const bk = (c) => c?.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data === 'gp:x:' + th; ok(bk(L[0]) && bk(L.at(-1)) && L.at(-1).m === 'sendMessage' && L.filter(bk).length === 2, 'ҳужжатларнинг биринчи ва охирги хабарида «← Орқага»'); L = L.slice(0, -1); ok(L.length === 2 && L[0].m === 'sendMessage' && /Синов Ҳайдовчи/.test(L[0].text) && L[1].m === 'sendMediaGroup' && L[1].media.length === n1 && L[1].media.every((x) => x.type === 'photo' && /Синов Ҳайдовчи/.test(x.caption)) && L.every((c) => c.disable_notification), '«📂 Ҳамма ҳужжатлари»: аввал исми, кейин ҳамма ҳужжати битта альбомда');
    ok(Z().length === 3 && !DB.rp_config.some((x) => x.key.startsWith('grq:')), 'юборилганлар ёзиб қўйилди, навбат тугади');
    { const ids = Z().map((x) => +x.key.slice(4)), bm = ids.at(-1); await press('gp:x:' + th, bm); ok(ids.every((id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id)) && !Z().length && calls.some((c) => /^editMessage/.test(c.m) && c.message_id === C && (c.reply_markup?.inline_keyboard || []).flat().some((b) => b.callback_data === 'gp:v:11:0')), 'ҳужжатлар тагидаги «← Орқага»: ҳаммаси олинди, карточка бошига қайтди'); await press('gp:v:11:0', C); await press('gp:s:a', C); }
    const ids = Z().map((x) => +x.key.slice(4)); await press('gp:v:m:0', C); ok(ids.every((id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id)) && !Z().length, '«Орқага» босилганда юборилган ҳужжатлар дарров олинди');
    ok(D().length === nDoc && money() === m3, 'файллар базада қолди, ҳисобга тегилмади');
    // автопарк: ҳар ҳайдовчи алоҳида, аралашмайди; чиқиб кетганлар алоҳида
    DB.rp_docs.push(doc('drivers', 'd2', { name: 'Иккинчи Ҳайдовчи' }), doc('rentals', 'r2', { vehicle: 'v2', driver: 'd2', from: day(-3), daily: 300000 }), doc('documents', 'k1', { link: 'd:d2', kind: 'Гувоҳнома', asset: 'as2', ts: 9, name: 'g.jpg', date: T }), doc('documents', 'k2', { link: 'd:d2', kind: 'Шартнома', asset: 'as5', ts: 8, name: 's.pdf', date: T }),
      doc('drivers', 'd3', { name: 'Кетган Ҳайдовчи', ownerNotes: [{ id: 'n1', date: day(-4), text: 'Қарзини бермай кетди, телефони ўчиқ', ts: 1 }] }), doc('ops', 'o9', { kind: 'in', type: 'Автомобиль ижараси', rental: 'r3', amount: 1000000, date: day(-10) }), doc('rentals', 'r3', { vehicle: 'v2', driver: 'd3', from: day(-30), end: day(-5), daily: 300000 }), doc('documents', 'k3', { link: 'd:d3', kind: 'Паспорт', asset: 'as3', ts: 7, name: 'h.jpg', date: T }), doc('drivers', 'd4', { name: 'Ҳужжатсиз Одам' }));
    await press('gp:v:11:0', C); await press('gp:s:f', C); L = sent().slice(0, -1); const who = L.map((c) => c.m === 'sendMessage' ? (c.text.match(/👤 <b>([^<]+)/) || ['', 'бош'])[1] : c.m + ':' + (c.caption || c.media?.[0]?.caption || '').split(':')[0]);
    let cur = ''; const mixed = who.slice(1).some((w) => w.includes(':') ? w.split(':')[1] !== cur : !(cur = w)); ok(who[0] === 'бош' && !mixed && who.filter((w) => !w.includes(':')).sort().join() === 'Иккинчи Ҳайдовчи,Синов Ҳайдовчи,бош' && who.join().includes('Иккинчи Ҳайдовчи,sendPhoto:Иккинчи Ҳайдовчи,sendDocument:Иккинчи Ҳайдовчи') && who.join().includes('Синов Ҳайдовчи,sendMediaGroup:Синов Ҳайдовчи') && L.filter((c) => /👤/.test(c.text || '')).every((c) => /🗓 .* дан, <b>\d+ кун<\/b>/.test(c.text)) && L[0].text.includes(`2 та ҳайдовчи, ${n1 + 2} та ҳужжат`) && !/Кетган/.test(JSON.stringify(L)), '«🚖 Автопарк»: ижарадаги 2 ҳайдовчи, ҳар бири исми билан, ҳужжатлари аралашмади (расм ва PDF алоҳида)');
    // 29.12 (эга): PDF гуруҳга ҳужжат номи билан тушади, «hujjat.pdf» эмас; кейингиси учун янги нусхаси сақланади
    { const P = calls.filter((c) => c.m === 'sendDocument' && c.document && typeof c.document === 'object').map((c) => c.document.name); ok(P.some((n) => /^Шартнома_Иккинчи Ҳайдовчи_\d\d\.\d\d\.\d{4}\.pdf$/.test(n)) && !P.includes('hujjat.pdf'), 'гуруҳда PDF номи: ' + P.join(', ')); ok(get('gfi:as5')?.n === 1, 'янги номли нусха сақланди (n:1)'); }
    await press('gp:s:o', C); L = sent().slice(0, -1); ok(Z().length === 4 && L.length === 3 && /Кетган Ҳайдовчи/.test(L[1].text) && /🏁 <b>Ишдан кетган/.test(L[1].text) && L[1].text.includes(`${V.dmy(day(-30))} – ${V.dmy(day(-5))}, 25 кун`) && /💰 Қарзи: <b>[\d ]+ сўм/.test(L[1].text) && /📝 .*Қарзини бермай кетди/.test(L[1].text) && /Ҳужжати йўқ: Ҳужжатсиз Одам/.test(L[0].text) && L[2].m === 'sendPhoto' && !/Синов|Иккинчи/.test(JSON.stringify(L)), '«🗂 Чиқиб кетганлар»: фақат ижарада бўлмаганлар, қачондан қачонгача, неча кун, қарзи ва изоҳи; янги тугма олдингиларини олади');
    // 10 дақиқа ўтса cron ўзи олади
    for (const x of Z()) x.value = JSON.stringify({ ...JSON.parse(x.value), at: Date.now() - 601000 }); const old3 = Z().map((x) => +x.key.slice(4)); await cron(); ok(!Z().length && old3.every((id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id)), '10 дақиқадан кейин мавзудан ўзи олинди');
    // Telegram «кутинг» деса, тартиби бузилмай давом этади
    let once = true; fail.sendMediaGroup = () => once ? (once = false, { ok: false, error_code: 429, parameters: { retry_after: 1 } }) : null; await press('gp:s:a', C); L = sent(); ok(L.filter((c) => c.m === 'sendMediaGroup').length === 2 && Z().length === 3, '429 бўлса кутиб, ўша альбом қайта юборилди');
    // юбориш пайтида «Орқага» босилса (навбат йўқолса), кейинги юборилган ҳам дарров олинади ва тўхтайди
    await press('gp:v:m:0', C); await press('gp:v:11:0', C); fail.sendMediaGroup = () => { DB.rp_config = DB.rp_config.filter((x) => !x.key.startsWith('grq:')); return null; }; await press('gp:s:f', C); L = sent();
    const ai = calls.findIndex((c) => c.m === 'sendMediaGroup'), z5 = Z().length; ok(calls.slice(ai + 1).some((c) => c.m === 'deleteMessage') && !calls.slice(ai + 1).some((c) => /^send/.test(c.m)) && !DB.rp_config.some((x) => x.key.startsWith('grq:')) && z5 === L.length - 1, '«Орқага» юбориш пайтида босилса, ўша пайт юборилгани дарров олинди ва тўхтади');
    await press('gp:v:m:0', C); ok(!Z().length, '«Орқага»дан кейин юбориш тўхтади, юборилгани олинди');
    delete fail.sendMediaGroup; await press('gp:v:m:0', C); await press('gp:v:2:0', C); ok(/👤 Ҳайдовчилар/.test(last((c) => /^editMessage/.test(c.m)).caption || last((c) => /^editMessage/.test(c.m)).media?.caption || ''), '«👤 Ҳайдовчилар» аввалгидек');
    await press('gp:v:m:0', C); DB.rp_docs = DB.rp_docs.filter((r) => !['d2', 'r2', 'k1', 'k2', 'd3', 'r3', 'k3', 'd4', 'o9'].includes(r.id)); ok(money() === m3, 'учта тугма пул ва ижарага тегмади'); }
  await press('gp:v:10:0', C); { const A = inTh(S['c:v1'].th).flatMap((c) => c.media || (c.photo || c.document ? [{ media: c.photo || c.document, caption: c.caption }] : [])), f1 = A.find((x) => x.media === 'FR1'); ok(A.length === 3 && f1 && /Бекор қилинган/.test(f1.caption) && /400 000 сўм/.test(f1.caption) && /3 та чек/.test(last((c) => /^editMessage/.test(c.m) && c.message_id === C).caption), '«Квитанциялар»: ҳамма чек бирданига, ҳар бири ҳолати билан'); }
  await press('gp:v:7:0', S['h:p1'].card); e = inTh(S['h:p1'].th).flatMap((c) => c.media || [{ media: c.photo, caption: c.caption }]).find((x) => x.media === 'FR2'); ok(e && /Свет/.test(e.caption), 'уйда ҳам «Квитанциялар»'); await press('gp:v:m:0', S['h:p1'].card);
  await press('gp:v:6:0', C); e = inTh(S['c:v1'].th).find((c) => c.m === 'sendPhoto' && /Жавобгарлик/.test(K(c))); const mv = e?.reply_markup.inline_keyboard.flat().find((b) => /Жавобгарлик/.test(b.text)); ok(mv && mv.callback_data.length <= 64, '«Бошқа ҳужжатлар»: ҳар файл тагида турини танлаш тугмалари');
  const was6 = D().filter((x) => x.data.kind === 'Жавобгарлик').length; await post({ callback_query: { id: 'q', from: { id: +STAFF }, data: mv.callback_data, message: { message_id: mid, message_thread_id: S['c:v1'].th, chat: { id: +CHAT } } } }); const mm = D().filter((x) => x.data.kind === 'Жавобгарлик'); ok(mm.length === was6 + 1 && mm.at(-1).data.kindOld && calls.some((c) => /тугмасига ўтди/.test(c.text || '')), 'бир босишда ўз тугмасига ўтди, аввалги тури сақланди');
  ok(!/_\d+\.\w+$/.test(mm.at(-1).data.kindOld ? (mm.at(-1).data.name || '') : '') || mm.at(-1).data.name.startsWith('Жавобгарлик_'), 'тури ўзгарганда номи ҳам: ' + mm.at(-1).data.name);
  await press('gp:v:m:0', C); DB.rp_docs = DB.rp_docs.filter((r) => !['pm1', 'dp1', 'dp2'].includes(r.id));
  // аввал сақланганларни тўғрилаш
  DB.rp_docs.push(doc('documents', '0000000bad', { link: 'v:v1', kind: 'Техпаспорт', asset: 'as1', ts: 1, name: 'Техпаспорт_9.pdf', date: T })); PDFT = { text: "YO'L HARAKATI QOIDABUZARLIGI BO'YICHA JAVOBGARLIK BOSHQA SHAXSGA O'TKAZILGANLIGI 01A111AA 2026-04-05 19:25 dan 2026-05-05 23:55 sanagacha", locked: false };
  const one = () => D().find((x) => x.id === '0000000bad').data; let q = await cron({ resort: true, n: 1 }); ok(q.j.out[0].now === 'Жавобгарлик' && one().kind === 'Техпаспорт', 'қайта саралаш: аввал фақат рўйхат'); await cron({ resort: true, n: 1, apply: true }); ok(one().kind === 'Жавобгарлик' && one().kindOld === 'Техпаспорт' && one().until === '2026-05-05', 'қайта саралаш: ўз тугмасига ўтди');
  DB.rp_docs = DB.rp_docs.filter((r) => r.id !== '0000000bad'); ok(money() === m1, 'PDF ва тугмалар пул, ижара ва муддат ёзувларига тегмади'); PDFT = { text: '', locked: false }; OCR = ''; await cron(); }

// 5b) расмнинг тури ичига қараб: техкўрик талони, ID картанинг орқаси, тилхат, заказ-наряд
{ const inC = (x) => msg(ph({ is_topic_message: true, message_thread_id: S['c:v1'].th, forward_date: old, ...x })), del = (id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id), lastD = () => D().at(-1).data, view = (n) => V.carView({ ...Object.fromEntries(['vehicles', 'drivers', 'rentals', 'permits', 'ops', 'fines', 'properties', 'contracts', 'investors', 'settings', 'acts'].map((c) => [c, Object.fromEntries(DB.rp_docs.filter((r) => r.coll === c).map((r) => [r.id, r.data]))])), documents: { z: lastD() } }, 'v1', n, T).files.length, m2 = money();
  size = 401; OCR = "TEXNIK KO'RIKDAN O'TGANLIGI TO'G'RISIDA TALON 01A111AA texnik pasport raqami. Navbatdagi texnik ko'rik sanasi: 12.08.2027"; await inC({ message_id: 7201 }); ok(lastD().kind === 'Техкўрик' && lastD().link === 'v:v1' && lastD().until === '2027-08-12' && del(7201) && view(1) === 1 && view(0) === 0, 'техкўрик талони техпаспорт деб олинмайди');
  const MRZ = 'PERSONAL NUMBER\nIUUZBAA00000019<<<<\n0001010M3001010UZB\n'; size = 402; OCR = MRZ + 'HAYDOVCHI<<SINOV<<<<'; await inC({ message_id: 7202 }); ok(lastD().kind === 'Паспорт (орқа)' && lastD().link === 'd:d1' && del(7202) && view(11) === 1 && view(6) === 0, 'ID картанинг орқаси ўз ҳайдовчисига сақланди');
  size = 403; OCR = MRZ + 'BEGONA<<ODAM<<<<'; await inC({ message_id: 7203 }); ok(lastD().kind === 'Ҳужжат' && lastD().link === 'v:v1' && view(6) === 1, 'рўйхатда йўқ одамнинг картаси бошқа ҳайдовчига ёзилмайди');
  size = 404; OCR = 'TILXAT men avtomobilni qabul qilib oldim'; await inC({ message_id: 7204 }); ok(lastD().kind === 'Тилхат' && view(3) === 1 && view(6) === 0, 'тилхат «Шартномалар»да'); size = 405; OCR = 'ЗАКАЗ-НАРЯД № 1 замена масла'; await inC({ message_id: 7205 }); ok(/^Сервис/.test(lastD().kind) && view(6) === 1 && money() === m2, 'заказ-наряд «Бошқа ҳужжатлар»да, харажатга ёзилмади');
  DB.rp_docs.push(doc('documents', '0000000bk', { link: 'v:v1', kind: 'Ҳужжат', asset: 'as1', ts: 1, name: 'Ҳужжат_9.jpg', date: T })); OCR = MRZ + 'HAYDOVCHI<<SINOV<<<<'; await cron({ resort: true, n: 1, apply: true }); const o = D().find((x) => x.id === '0000000bk').data; ok(o.link === 'd:d1' && o.linkOld === 'v:v1' && o.kind === 'Паспорт (орқа)' && o.kindOld === 'Ҳужжат', 'қайта саралаш: картанинг орқаси ҳайдовчисига ўтди, эски жойи ёзиб қўйилди');
  DB.rp_docs = DB.rp_docs.filter((r) => r.id !== '0000000bk'); OCR = ''; }

// 5c) чек тагидаги ёзув чек билан бирга, матн ва овоз «Изоҳлар»да, хабарлар ўзи олинади
{ const at = { is_topic_message: true, message_thread_id: S['c:v1'].th }, inC = (x, from) => msg({ ...at, ...x }, from), pic = (x) => inC({ ...ph({}), forward_date: old, ...x }), del = (id) => calls.some((c) => c.m === 'deleteMessage' && c.message_id === id), lastD = () => D().at(-1).data, N = () => DB.rp_docs.filter((r) => r.coll === 'gnotes'), m3 = money(); OCR = 'nomalum matn'; fail = {};
  size = 501; await pic({ message_id: 7401, caption: 'мой алмаштирдик' }); ok(lastD().note === 'мой алмаштирдик' && del(7401), 'расм тагидаги ёзув файл билан сақланди');
  size = 502; await pic({ message_id: 7402, caption: '-600 000 мой' }); ok(lastD().kind === 'Чек' && lastD().note === '-600 000 мой' && lastD().arch && money() === m3, 'эски чек: изоҳи бор, ҳисобга ёзилмади');
  await press('gp:v:10:0', C); let e; const hit = calls.filter((c) => /^send/.test(c.m) && c.message_thread_id == S['c:v1'].th).flatMap((c) => c.media || [{ caption: c.caption }]).some((x) => /-600 000 мой/.test(x.caption || '') && /Архив, ҳисобга қўшилмаган/.test(x.caption)); ok(hit, 'эски чек «Квитанциялар»да, нимага кетгани билан'); await press('gp:v:m:0', C);
  size = 503; await pic({ message_id: 7403 }); nD = D().length; await pic({ message_id: 7404, caption: '-250 000 балон ямаш' }); ok(D().length === nD && lastD().note === '-250 000 балон ямаш' && lastD().kind === 'Чек' && lastD().kindOld === 'Ҳужжат' && del(7404), 'аввал изоҳсиз сақланган файл қайта ташланса, изоҳи қўшилади, такрор ёзилмайди');
  size = 504; await pic({ message_id: 7405, media_group_id: 'M9', caption: 'фильтр' }); size = 505; await pic({ message_id: 7406, media_group_id: 'M9' }); ok(lastD().note === 'фильтр', 'бирга юборилган расмларнинг ҳаммасига изоҳ ёзилди');
  await inC({ message_id: 7410, text: '<b>1 000 000</b> моторга кетди', forward_origin: { type: 'user', date: old, sender_user: { id: +STAFF } } }); let x = N().at(-1); ok(N().length === 1 && x.data.link === 'v:v1' && x.data.ts === old * 1000 && x.data.by === 'Мухаммадали' && del(7410) && money() === m3, 'ёзма хабар сақланди: ким, қачон; ҳисобга ёзилмади; мавзу тоза');
  await inC({ message_id: 7411, text: '<b>1 000 000</b> моторга кетди', forward_origin: { type: 'user', date: old, sender_user: { id: +STAFF } } }); ok(N().length === 1 && del(7411), 'ўша хабар қайта ташланса, такрор ёзилмайди');
  const voice = { file_id: 'VF1', file_unique_id: 'VU1', duration: 72, mime_type: 'audio/ogg' }; size = 61; await inC({ message_id: 7412, voice }); x = N().at(-1); ok(x.data.t === 'voice' && files.has('u1/' + x.data.asset) && del(7412), 'овозли хабар: аввал файли сақланди, кейин хабари олинди');
  await press('gp:v:12:0', C); e = last((c) => /^editMessage/.test(c.m)); const cap = e.caption || e.media?.caption, kb = JSON.stringify(e.reply_markup); ok(/1:12/.test(cap) && /&lt;b&gt;1 000 000/.test(cap) && cap.indexOf('1:12') < cap.indexOf('моторга') && kb.includes('gp:p:' + x.id) && ('gp:p:' + x.id).length <= 64, '«Изоҳлар»: янгиси биринчи, овозга ▶️ тугмаси');
  await press('gp:p:' + x.id, C); const v1 = mid; ok(calls.some((c) => c.m === 'sendVoice' && c.voice === 'VF1' && c.message_thread_id === S['c:v1'].th), '▶️ овозли хабарни мавзуга вақтинча чиқаради'); await press('gp:p:' + x.id, C); ok(del(v1), 'иккинчиси чиқса, олдингиси олинади'); const v2 = mid; await press('gp:v:m:0', C); ok(del(v2) && !DB.rp_config.some((r) => r.key.startsWith('grx:')), '«Орқага» босилса, овозли хабар ўзи олинади');
  await press('gp:v:12:0', C); fail.sendVoice = (b) => b.voice === 'VF1' ? { ok: false, description: 'Bad Request: wrong file identifier' } : null; await press('gp:p:' + x.id, C); ok(calls.filter((c) => c.m === 'sendVoice').length === 2, 'Telegram нусхаси эскирса, базадаги файл юборилади'); const v3 = mid; fail = {}; DB.rp_config.find((r) => r.key === 'grx:' + v3).value = JSON.stringify({ at: Date.now() - 700000, th: S['c:v1'].th, chat: +CHAT }); await cron(); ok(del(v3), '10 дақиқадан кейин ўзи олинади'); await press('gp:v:m:0', C);
  await press('gp:p:' + x.id, C, DRIVER); ok(!calls.some((c) => c.m === 'sendVoice'), 'бегона одам эшита олмайди');
  await inC({ message_id: 7413, text: 'бегона' }, DRIVER); ok(N().length === 2 && !del(7413), 'ходим бўлмаган одамнинг ёзуви олинмайди');
  // ҳуқуқ йўқ: сақланади, рухсат берилгач ўзи ўчади
  fail.deleteMessage = () => ({ ok: false, error_code: 400, description: "Bad Request: message can't be deleted" }); await inC({ message_id: 7414, text: 'ремонт қилинди' }); ok(N().length === 3 && DB.rp_config.some((r) => r.key === 'grd:7414'), 'ўчириш ҳуқуқи йўқ: сақланди, рўйхатга олинди'); fail = {}; await cron(); ok(del(7414) && !DB.rp_config.some((r) => r.key.startsWith('grd:')), 'рухсат берилгач, қолган хабарларни ўзи ўчиради');
  { const rt = { message_id: 7300, caption: '📄 Жарима PDF · 111 · 16.12.2026 даги жарима\nбошқа қатор' }; await inC({ message_id: 7415, text: 'бу қанақа жарима?', reply_to_message: rt }); const y = N().at(-1).data; ok(y.re === '📄 Жарима PDF · 111 · 16.12.2026 даги жарима' && y.reMid === 7300 && del(7415), 'жавоб: нимага ёзилгани ҳам сақланди');
    const nv = V.noteView({ gnotes: { a: { link: 'v:v1', text: 'бу қанақа жарима?', re: y.re, ts: 1, date: T } } }, ['v:v1'], 'И'); ok(/↩️ Жавоб: <i>📄 Жарима PDF · 111/.test(nv.text), '«Изоҳлар»да нимага жавоб экани кўринади'); }
  const long = V.noteView({ gnotes: { a: { link: 'v:v1', text: 'я'.repeat(2500), ts: 1, date: T }, ...Object.fromEntries([...Array(9)].map((_, i) => ['q' + i, { link: 'v:v1', t: 'voice', dur: 5, ts: 2, date: T }])) } }, ['v:v1'], 'И'); ok(V.plain(long.text).length <= 1024 && long.more.every((p) => V.plain(p.text).length <= 4000 && p.play.length <= 8) && long.more.map((p) => p.text).join('').match(/я/g).length === 2500 && long.more.flatMap((p) => p.play).length === 9, 'узун изоҳ кесилмайди, ҳаммаси мавзуга чиқади, ҳар овозга ▶️');
  ok(money() === m3, 'изоҳлар пул ёзувларига тегмади'); await cron(); }

// 5d) бирданига 100 та хабар: биттаси ҳам йўқолмайди, охирида битта ҳисобот
{ const at = { is_topic_message: true, message_thread_id: S['c:v1'].th }, D1 = D().length, N = () => DB.rp_docs.filter((r) => r.coll === 'gnotes' && !r.data.void).length, n1 = N(), m4 = money(), real = Date.now; let skew = 0; OCR = 'nomalum matn'; fail = {}; const rep = () => calls.filter((c) => c.m === 'sendMessage' && String(c.chat_id) === STAFF && /та хабар келди/.test(c.text));
  await cron(); const old1 = DB.rp_config.filter((r) => r.key.startsWith('grs:')); DB.rp_config = DB.rp_config.filter((r) => !old1.includes(r));
  Date.now = () => real() + (skew += 200); // вақт тез ўтади: битта айланиш 80 сонияга сиғмайди
  size = 9000; const all = []; for (let i = 0; i < 100; i++) all.push({ message_id: 7600 + i, from: { id: +STAFF }, chat: { id: +CHAT, type: 'supergroup' }, ...at, ...(i % 4 === 3 ? { text: 'изоҳ рақами ' + i, forward_date: old } : { photo: [{ file_id: 'B' + i, file_size: 1 }], forward_date: old }) });
  const f0 = globalThis.fetch; globalThis.fetch = (u, o) => { if (/\/file\/bot/.test(u)) size++; return f0(u, o); };
  calls = []; const R = await Promise.all(all.map((message) => handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify({ message }) })))); ok(R.every((r) => r.status === 200), '100 та хабар дарров қабул қилинди'); await settle(); globalThis.fetch = f0; Date.now = real;
  ok(calls.some((c) => c.m === 'SELF' && c.b === '{"drain":true}'), 'вақт тугаса, навбатни ўзи давом эттиради'); ok(D().length === D1 + 75 && N() === n1 + 25 && !DB.rp_config.some((r) => r.key.startsWith('grf:')), '75 та файл ва 25 та изоҳнинг ҳаммаси сақланди'); ok(new Set(calls.filter((c) => c.m === 'deleteMessage').map((c) => c.message_id)).size === 100 && money() === m4, 'ҳамма хабар мавзудан олинди, пулга тегилмади');
  const back = () => { const r = DB.rp_config.find((r) => r.key === 'grs:' + STAFF), x = JSON.parse(r.value); x.at = Date.now() - 60000; r.value = JSON.stringify(x); };
  DB.rp_config.find((r) => r.key === 'grs:' + STAFF).value = JSON.stringify({ ...get('grs:' + STAFF), at: Date.now() }); await cron(); ok(!rep().length, 'ташлаш тугамагунча ҳисобот бормайди');
  back(); DB.rp_config.push({ key: 'grf:000000000001', value: JSON.stringify({ m: { chat: { id: +CHAT }, from: { id: +STAFF }, message_id: 1, ...at, text: 'охиргиси' } }) }); DB.rp_config.push({ key: 'grp:flock', value: Date.now() + '-z' }); await cron(); ok(!rep().length, 'навбат тугамагунча ҳисобот бормайди');
  DB.rp_config = DB.rp_config.filter((r) => r.key !== 'grp:flock'); await cron(); back(); await cron(); const t = rep(); ok(t.length === 1 && /101 та хабар келди/.test(t[0].text) && /Янги файл сақланди: <b>75</.test(t[0].text) && /сақланди: <b>26</.test(t[0].text), 'битта ҳисобот: 101 та келди, 75 файл, 26 изоҳ'); await cron(); ok(!rep().length, 'ҳисобот такрорланмайди');
  size = 9050; await msg({ ...at, message_id: 7800, photo: [{ file_id: 'Z', file_size: 1 }], forward_date: old }); ok(D().length === D1 + 75 && get('grs:' + STAFF).n.dup === 1, 'такрор файл ёзилмади, такрор деб саналди'); back(); await cron(); ok(!rep().length && !get('grs:' + STAFF), 'битта файлда ҳисобот бормайди');
  // қўлда ҳайдовчисига ёки бошқа тугмага ўтказилган файл қайта ташланса: такрор йўқ, жойи ва тури ўзгармайди, фақат изоҳи қўшилади
  for (const [k, link, kind, h] of [[9010, 'd:d1', 'Тилхат', 'қарз тилхати'], [9011, 'v:v1', 'Техкўрик', '-90 000 талон'], [9012, 'd:d1', 'Паспорт (орқа)', '']]) {
    const d = D().find((r) => r.data.name.includes('_' + k + '.')), c0 = D().length; Object.assign(d.data, { link, kind, kindOld: 'Ҳужжат', ...(link[0] === 'd' ? { linkOld: 'v:v1' } : {}) }); size = k; OCR = 'техпаспорт';
    await msg({ ...at, message_id: 7810 + k, photo: [{ file_id: 'Q' + k, file_size: 1 }], forward_date: old, caption: h || undefined }); const e = D().find((r) => r.id === d.id).data;
    ok(D().length === c0 && e.link === link && e.kind === kind && (e.note || '') === h && calls.some((c) => c.m === 'deleteMessage' && c.message_id === 7810 + k) && !calls.some((c) => c.m === 'OCR'), `«${kind}» қайта ташланди: такрор ёзилмади, ўз жойида, изоҳи қўшилди`); }
  DB.rp_config = DB.rp_config.filter((r) => !r.key.startsWith('grs:'));
  // мавзуда туриб қолган хабарларни қайта ўқиш
  const nD = D().length, n2 = N(), org = { type: 'user', date: old, sender_user: { id: +STAFF } }; inGroup.set(7901, { photo: [{ file_id: 'R1', file_size: 1 }], caption: 'мой ва фильтр', forward_origin: org }); inGroup.set(7902, { voice: { file_id: 'RV', file_unique_id: 'RVU', duration: 5 }, forward_origin: org }); inGroup.set(7903, { text: 'бот хабари', forward_origin: { type: 'user', date: old, sender_user: { id: 1, is_bot: true } } }); size = 9050;
  const rc = { key: 'c:v1', from: 7900, to: 7905 }; let r = await cron({ recover: rc }); ok(r.j.out.filter((x) => x.t).length === 2 && D().length === nD && N() === n2 && !calls.some((c) => c.m === 'deleteMessage' && String(c.chat_id) === CHAT), 'қайта ўқиш: синовда ҳеч нарса ёзилмайди');
  ok(calls.filter((c) => c.m === 'forwardMessage').every((c) => String(c.chat_id) === OWNER) && [887901, 887902, 887903].every((id) => calls.some((c) => c.m === 'deleteMessage' && String(c.chat_id) === OWNER && c.message_id === id)), 'эганинг чатидаги нусха дарров ўчирилади');
  size = 9050; await cron({ recover: { ...rc, apply: true } }); ok(D().length === nD && D().some((d) => d.data.note === 'мой ва фильтр') && N() === n2 + 1 && calls.some((c) => c.m === 'deleteMessage' && String(c.chat_id) === CHAT && c.message_id === 7901) && calls.some((c) => c.m === 'deleteMessage' && String(c.chat_id) === CHAT && c.message_id === 7902), 'изоҳи қўшилди, овози сақланди, такрор файл ёзилмади'); ok(!calls.some((c) => c.m === 'deleteMessage' && String(c.chat_id) === CHAT && c.message_id === 7903) && money() === m4, 'бот хабарига ва ҳисобга тегилмади');
  ok((await post({ recover: rc })).j?.out === undefined, 'қайта ўқишни ташқаридан чақириб бўлмайди'); DB.rp_config = DB.rp_config.filter((r) => !r.key.startsWith('grs:')); }

// 6) Узилиш ва хатолар
threads.delete(S['c:v2'].th); DB.rp_docs.find((x) => x.id === 'v2').data.price = 310000; DB.rp_receipts.push({ id: 'R5', user_id: UID, contract_id: 'car:v2', chat_id: STAFF, tg_file_id: 'FR5', status: 'pending', amount: 2e5, paid_date: T, flags: { kind: 'sug' }, created_at: iso(0) });
await full(); ok(grp().topics['c:v2'].th !== S['c:v2'].th && cp('R5').th === grp().topics['c:v2'].th, 'мавзу ўчирилган бўлса, қайта очилади ва чек йўқолмайди');
DB.rp_docs.find((x) => x.id === 'v2').data.price = 320000; fail.editMessageCaption = () => ({ ok: false, error_code: 429, parameters: { retry_after: 20 }, description: 'Too Many Requests' }); await post({ ping: true }); const n429 = calls.length; fail = {}; await cron(); ok(n429 === 1 && !calls.length && grp().wait > Date.now(), 'Telegram «кутинг» деса, тўхтайди');
{ const x = grp(); x.wait = 0; DB.rp_config.find((r) => r.key === 'grp').value = JSON.stringify(x); } await cron(); ok(calls.some((c) => /320 000/.test(c.caption || '')), 'кейин ўзи давом этади');
DB.rp_config.push({ key: 'grp:lock', value: Date.now() + '-x' }); await post({ ping: true }); ok(!calls.length && DB.rp_config.some((r) => r.key === 'grp:dirty'), 'иккита синхронлаш бирга ёзмайди'); DB.rp_config = DB.rp_config.filter((r) => r.key !== 'grp:lock'); await cron(); ok(!DB.rp_config.some((r) => /^grp:(lock|dirty)$/.test(r.key)), 'кейинги айланиш қулфни бўшатади');
DB.rp_docs.find((x) => x.id === 'v2').data.void = true; await post({ ping: true }); await full(); ok(grp().topics['c:v2'].closed, 'ўчирилган машина мавзуси ёпилади, ичи сақланади');
fail.editMessageCaption = () => ({ ok: false, error_code: 400, description: 'Bad Request: not enough rights' }); DB.rp_docs.find((x) => x.id === 'v1').data.oilKm = 9900; await post({ ping: true }); ok(calls.some((c) => c.m === 'sendMessage' && c.chat_id === OWNER && /ёза олмаяпти/.test(c.text)), 'ҳуқуқи олинса, эгага айтади'); fail = {};
// 7) Узун рўйхат ва 1000 чегараси
const big = { vehicles: { v: { name: 'X', plate: '01A111AA' } }, ops: Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['o' + i, { kind: 'out', type: 'Бошқа', vehicle: 'v', amount: 1000 + i, date: T, note: 'узун изоҳ '.repeat(9) }])) };
{ const x = V.carView(big, 'v', 5, T); ok(V.plain(x.text).length <= 1024 && /Ҳаммаси \(40 та\) пастда/.test(x.text) && x.more.every((m) => V.plain(m.text).length <= 4000) && x.more.map((m) => m.text).join('').split(V.SEP).length === 40 - x.more.length + 1 && x.more.reduce((a, m) => a + (m.text.match(/📦 <b>Бошқа<\/b>/g) || []).length, 0) === 40, 'узун рўйхат: карточка чегарадан ошмайди, 40 таси ҳам мавзуга, ҳар бири ўз блокида белгиси билан'); }
for (let i = 0; i < 1500; i++) DB.rp_docs.push(doc('ops', 'z' + String(i).padStart(4, '0'), { kind: 'in', type: 'Ижара', amount: 1000, date: T })); { const x = grp(); x.wait = 0; DB.rp_config.find((r) => r.key === 'grp').value = JSON.stringify(x); } await post({ ping: true });
ok(calls.some((c) => /1 500 000 сўм<\/b>, 1500 та/.test(c.text || '')), '1000 дан кўп ёзув ҳам тўлиқ ўқилади');
// Гуруҳда олдиндан бор мавзулар: янгиси такрор очилмайди, номи ўзгармайди
{ DB.rp_config = DB.rp_config.filter((r) => /secret/.test(r.key)); fail = {}; waits = [];
  delete DB.rp_docs.find((r) => r.id === 'v2').data.void;
  DB.rp_docs.push(doc('vehicles', 'v3', { name: 'BYD Song', plate: '01 C 333 CC', price: 1 }));
  const inT = (th, name, x = {}) => msg({ is_topic_message: true, message_thread_id: th, text: '+', reply_to_message: { message_id: th, forum_topic_created: { name } }, ...x }), key = (th) => get(`grt:${CHAT}:${th}`);
  for (const t of [501, 502, 503, 504, 505]) threads.add(t);
  await inT(501, 'Song 111'); ok(key(501)?.name === 'Song 111' && !calls.length, 'улашдан олдин ҳам мавзу номи эслаб қолинади');
  await inT(501, 'Song 111', { from: { id: 5000 } }); await msg({ text: 'ulash' }, OWNER);
  await press(calls[0].reply_markup.inline_keyboard[0][0].callback_data, 5, OWNER, OWNER); await press('gp:t:yes', 6, OWNER, OWNER);
  ok(/«Song 111» → BYD Song · 111/.test(calls.at(-1).text) && /BYD E2 · 222/.test(calls.at(-1).text), 'рўйхат: топилгани ва ҳали кўринмагани');
  await inT(502, 'E2'); ok(/«E2» → BYD E2 · 222/.test(calls.at(-1).text) && calls.at(-1).m === 'editMessageText', 'рақамсиз, лекин ягона номдаги машина топилди, рўйхат ўша хабарда янгиланди');
  await inT(503, 'BYD Song'); ok(/номаълум[^]*«BYD Song»/.test(calls.at(-1).text), 'икки машинага тўғри келадиган ном тахмин қилинмайди');
  await inT(504, 'Мойка ва бошқалар'); await inT(505, 'Глинки');
  await press('gp:t:go', 6, OWNER, OWNER); ok(grp().hold && /Аввал танланг/.test(calls[0].text), 'номаълум мавзу қолса, бошланмайди');
  await press('gp:t:f:503', 6, OWNER, OWNER); ok(calls.at(-1).reply_markup.inline_keyboard.flat().every((b) => b.callback_data.length <= 64), 'кимники экани тугма билан сўралди');
  await press('gp:t:k:503:c:v3', 7, OWNER, OWNER); await press('gp:t:k:504:no', 7, OWNER, OWNER);
  await inT(506, 'Eski 111'); ok((calls.at(-1).text.match(/номаълум[^]*/)?.[0] || '').includes('«Song 111»') && /«Eski 111»/.test(calls.at(-1).text), 'битта машинага икки мавзу: иккаласи сўралади');
  await press('gp:t:k:506:no', 7, OWNER, OWNER);
  const m0 = money(); await press('gp:t:go', 6, OWNER, OWNER); const A = [...calls, ...await full()], S2 = grp().topics;
  ok(S2['c:v1'].th === 501 && S2['c:v2'].th === 502 && S2['c:v3'].th === 503 && S2['h:p1'].th === 505, 'карточкалар бор мавзуларга уланди');
  ok(A.filter((c) => c.m === 'createForumTopic').map((c) => c.name).join('|') === 'Аниқланмаган|Инвесторлар|Бугунги ҳолат', 'фақат йўқ мавзулар очилди');
  ok(!A.some((c) => /editForumTopic|closeForumTopic|deleteForumTopic/.test(c.m)) && !A.some((c) => [504, 506].includes(+c.message_thread_id)), 'бор мавзунинг номи ўзгармади, бегона мавзуга ёзилмади');
  ok(A.some((c) => c.m === 'sendPhoto' && +c.message_thread_id === 501 && c.reply_markup) && money() === m0 && !grp().hold, 'карточка эски мавзуда чиқди, ҳисобга тегилмади');
  DB.rp_docs.find((r) => r.id === 'v3').data.void = true; await post({ ping: true }); await full(); ok(!tgMethods('closeForumTopic').length, 'машина ўчирилса ҳам, одам очган мавзу ёпилмайди');
}

// Ҳақиқий гуруҳдаги мавзу номлари (фақат номи ва давлат рақами)
{ const cars = { a: ['Hongqi', '01 Y 889 KC'], b: ['Hongqi', '01 Y 358 ED'], b2: ['Hongqi', '01 Y 285 ED'], c: ['Seagull', '01 E 808 RB'], d: ['Byd Song', '01Z056QY'], e: ['Byd Song', '01 V 260 ED'], f: ['Seagul', '01 T 008 PB'], g: ['Byd E2', '01 X 821 FD'], h: ['Byd E2', '01 B 509 GD'], y: ['Yuan Up', '01 A 188 UB'] };
  const D = { vehicles: Object.fromEntries(Object.entries(cars).map(([k, [name, plate]]) => [k, { name, plate }])), properties: { u: { name: 'Асака 1' }, u2: { name: 'Асака 2' } } };
  const want = { 'Hongqi 889': 'c:a', 'Hongqi Y358ED': 'c:b', 'Seagull 808': 'c:c', 'Song Plus 01Z056QY': 'c:d', 'Song Plus 260': 'c:e', 'Seagull 01T008PB': 'c:f', 'E2 821 asfalt': 'c:g', 'Yuan Up': 'c:y', 'Hongqi': '', 'Song Plus': '', 'Изменения': '', 'Asaka': 'h:u' };
  const bad = Object.entries(want).filter(([n, k]) => V.topicKey(D, n) !== k).map(([n]) => n + '=' + V.topicKey(D, n)); ok(!bad.length, 'ҳақиқий мавзу номлари тўғри танилди ' + bad.join());
  ok(V.keyFrom(D, '-1 260 000 2 balon orqa') === '' && V.keyFrom(D, '821 -1 260 000 balon') === 'c:g', 'суммадаги сон машина рақами деб олинмайди');
}
// Чек изоҳи «-1 885 000 2 balon orqa» ва гуруҳ номидан ёзиш
{ const th = grp().topics['c:v1'].th, docs = () => DB.rp_docs.filter((r) => r.coll === 'documents').length, ph = { is_topic_message: true, message_thread_id: th, photo: [{ file_id: 'N1', file_size: 9 }] }, n0 = docs(), m0 = money();
  let r = await msg({ ...ph, caption: '-1 885 000 2 balon orqa' }); ok(r.j.handled && calls.length === 2 && calls[1].chat_id == STAFF && /ҳисобга ёзилмади/.test(calls[1].text) && docs() === n0, 'суммали чек: ёзилмагани ташлаган одамга айтилади');
  r = await msg({ ...ph, caption: 'Сугурта 1 260 000' }); ok(calls.some((c) => c.m === 'HOOK2'), 'суммаси бор суғурта полиси аввалгидек ўқилади');
  const an = { from: { id: 1087968824, is_bot: true }, sender_chat: { id: +CHAT } };
  r = await msg({ ...ph, ...an, caption: '-1 885 000 balon' }); ok(calls[1].chat_id == OWNER, 'гуруҳ номидан ташланса, эгага айтилади');
  expAns = 'ok'; r = await msg({ ...ph, message_id: 7301, caption: '-1 885 000 2 balon orqa' }); ok(calls[0].expense?.car === 'v1' && calls[0].expense.num === '111' && calls[0].expense.date === T && calls.some((c) => c.m === 'deleteMessage' && c.message_id === 7301) && !calls.some((c) => c.chat_id == STAFF) && docs() === n0 && money() === m0, 'харажат чеки: машинаси мавзусидан, «Ёзиш» кутади, асл хабари олинади');
  expAns = 'no';
  size = 77; r = await msg({ ...ph, ...an }); ok(r.j.handled && docs() === n0 + 1 && DB.rp_docs.at(-1).data.link === 'v:v1' && money() === m0, 'гуруҳ номидан ташланган ҳужжат шу машинага сақланади');
  r = await msg({ ...ph, from: { id: 77, is_bot: true }, sender_chat: { id: -100555 } }); ok(docs() === n0 + 1, 'бошқа канал ёки бот файли олинмайди');
  DB.rp_config = DB.rp_config.filter((r) => /secret/.test(r.key)); await msg({ ...an, text: 'улаш', is_topic_message: true, message_thread_id: 501, reply_to_message: { forum_topic_created: { name: 'Song 111' } } });
  ok(calls.length === 1 && calls[0].chat_id == OWNER && get(`grt:${CHAT}:501`)?.name === 'Song 111', 'гуруҳ номидан ёзилса ҳам таклиф эгага боради, мавзу танилади');
}

// Синов гуруҳидан ҳақиқийсига ўтиш
{ const C2 = '-1002', two = (x) => msg({ chat: { id: +C2, type: 'supergroup', title: 'Transport 2.0' }, ...x }, OWNER);
  await press('gp:reg:' + CHAT, 5, OWNER, OWNER); await press('gp:t:go', 6, OWNER, OWNER); await full(); const D0 = JSON.stringify(DB.rp_docs), n1 = DB.rp_config.filter((r) => /^grc:/.test(r.key)).length;
  ok(String(grp().chat) === CHAT && n1 > 0, 'синов гуруҳи уланди');
  calls = []; await two({ text: 'salom' }); await post({ ping: true }); ok(!calls.some((c) => String(c.chat_id) === C2) && String(grp().chat) === CHAT, 'иккинчи гуруҳга ҳеч нарса ёзилмайди');
  await two({ text: 'улаш' }); ok(/Transport 2\.0[^]*Ҳозир <b>Transport<\/b> уланган/.test(calls[0].text), 'ўтиш олдидан қайси гуруҳ уланганини айтади');
  await press('gp:reg:' + C2, 5, OWNER, OWNER); ok(String(grp().chat) === C2 && !Object.keys(grp().topics).length && !DB.rp_config.some((r) => /^gr[cvqm]:/.test(r.key)), 'янги гуруҳ тоза бошланади');
  await press('gp:t:go', 6, OWNER, OWNER); const A = [...calls, ...await full()];
  ok(A.filter((c) => /^(send|copy|edit|create|pin|delete)/.test(c.m) && +c.chat_id < 0).every((c) => String(c.chat_id) === C2) && DB.rp_config.filter((r) => /^grc:/.test(r.key)).length === n1, 'ҳамма нусха янги гуруҳда қайта чиқди, эскисига тегилмади');
  ok(JSON.stringify(DB.rp_docs) === D0, 'ўтишда ҳисоб ва ҳужжатлар ўзгармади');
}

// 20-иш: 🆕 янги ҳужжат белгиси. Мавзудаги карточканинг ўз тугмасида чиқади, ходим очса йўқолади
{ const C2 = '-1002'; OCR = ''; PDFT = { text: '', locked: false }; fail = {}; await full();
  const T1 = () => grp().topics['c:v1'], labels = (kb) => (kb?.inline_keyboard || []).flat().map((b) => b.text), nw = (kb) => labels(kb).filter((t) => t.startsWith('🆕'));
  const last = (id) => [...calls].reverse().find((c) => /^editMessage/.test(c.m) && c.message_id === id && c.reply_markup)?.reply_markup;
  const tap = (data, id, kb, from = STAFF) => post({ callback_query: { id: 'q', from: { id: +from }, data, message: { message_id: id, message_thread_id: T1().th, chat: { id: +C2 }, caption: 'боши', reply_markup: kb } } });
  const add = (id, x) => DB.rp_docs.push({ ...doc('documents', id, { asset: id, name: id + '_77.jpg', date: T, ts: Date.now() + 5, ...x }), updated_at: new Date(Date.now() + 1000).toISOString() });
  const id = T1().card, base = V.kbMain('car'), keep = JSON.stringify(DB.rp_docs.filter((r) => r.coll !== 'documents')), n0 = DB.rp_docs.length;
  ok(+get('gns0') > 0 && !DB.rp_config.some((r) => /^gns:/.test(r.key) && /as1/.test(r.value)), 'аввалдан бор ҳужжатлар янги ҳисобланмайди');
  await new Promise((r) => setTimeout(r, 10));
  // янги суғурта тушди: фақат шу машинанинг фақат шу тугмаси белгиланади
  add('nw1', { link: 'v:v1', kind: 'Суғурта' }); let L = await full(); let kb = [...L].reverse().find((c) => c.message_id === id && c.reply_markup)?.reply_markup;
  ok(nw(kb).join() === '🆕 🛡 Суғурта, техкўрик' && labels(kb).length === labels(base).length, 'янги ҳужжатда ўз тугмасининг олдида 🆕: ' + nw(kb).join());
  ok(!L.some((c) => c.message_id !== id && nw(c.reply_markup).length), 'бошқа машина ва уйларнинг карточкасида белги йўқ');
  ok(L.filter((c) => /^send/.test(c.m) && +c.chat_id < 0).length === 0, 'мавзуга алоҳида хабар ёзилмайди');
  await full(); ok(!calls.some((c) => /^editMessage/.test(c.m) && c.message_id === id), 'белги турганда карточка қайта-қайта ёзилмайди');
  // иккинчи бўлимга ҳам, кейин биттаси очилади: фақат очилгани йўқолади
  add('nw2', { link: 'v:v1', kind: 'Лицензия' }); L = await full(); kb = [...L].reverse().find((c) => c.message_id === id && c.reply_markup)?.reply_markup; ok(nw(kb).length === 2, 'икки бўлимда икки белги');
  await tap('gp:v:0:0', id, kb); await tap('gp:v:m:0', id, null); ok(nw(last(id)).length === 2, 'белгисиз бўлим очилса, 🆕 қолади');
  await tap('gp:v:1:0', id, last(id)); await tap('gp:v:m:0', id, null); ok(nw(last(id)).join() === '🆕 🚕 Лицензия', 'очилган бўлимнинг белгиси йўқолди, иккинчиси турибди: ' + nw(last(id)).join());
  kb = last(id); add('nw3', { link: 'v:v1', kind: 'Суғурта', ts: Date.now() + 50 }); L = await full(); kb = [...L].reverse().find((c) => c.message_id === id && c.reply_markup)?.reply_markup; ok(nw(kb).length === 2, 'кўрилган бўлимга яна янги ҳужжат тушса, 🆕 қайтади');
  // ҳайдовчининг ҳужжати ва чек ҳам, архивга ташланган эски файл эса йўқ
  for (const n of ['1', '9']) { await tap(`gp:v:${n}:0`, id, kb); await tap('gp:v:m:0', id, null); kb = last(id); } ok(!nw(kb).length, 'ҳаммаси очилди: белги қолмади');
  add('nw4', { link: 'd:' + (V.carDriver(Object.fromEntries(['vehicles', 'drivers', 'rentals'].map((c) => [c, Object.fromEntries(DB.rp_docs.filter((r) => r.coll === c).map((r) => [r.id, r.data]))])), 'v1', T)?.d), kind: 'Паспорт' }); add('nw5', { link: 'v:v1', kind: 'Техпаспорт', arch: true, ts: Date.parse('2026-01-05') });
  DB.rp_receipts.push({ id: 'nwrc', user_id: UID, contract_id: 'r:' + DB.rp_docs.find((r) => r.coll === 'rentals' && r.data.vehicle === 'v1' && !r.data.void).id, chat_id: 5000, tg_file_id: 'F1', status: 'approved', amount: 1, paid_date: T, flags: {}, created_at: new Date(Date.now() + 60).toISOString(), decided_at: new Date(Date.now() + 60).toISOString() });
  L = await full(); kb = [...L].reverse().find((c) => c.message_id === id && c.reply_markup)?.reply_markup; ok(nw(kb).sort().join() === ['🆕 🧾 Квитанциялар', '🆕 🪪 Ҳайдовчи ҳужжатлари'].sort().join(), 'ҳайдовчи ҳужжати ва янги чек белгиланади, архивдаги эски файл йўқ: ' + nw(kb).join());
  await tap('gp:v:10:0', id, kb, DRIVER); await tap('gp:v:m:0', id, null, DRIVER); ok(!get('gns:c:v1')?.[10], 'ходим бўлмаган одам белгини олиб ташлай олмайди');
  // тест рўйхати бўлимлар билан бир хилми: ҳар тугмадаги энг янги файл
  const all = Object.fromEntries(['vehicles', 'properties', 'drivers', 'rentals', 'permits', 'ops', 'fines', 'contracts', 'investors', 'settings', 'documents', 'pending', 'payouts', 'gnotes'].map((c) => [c, Object.fromEntries(DB.rp_docs.filter((r) => r.coll === c).map((r) => [r.id, r.data]))])); all.receipts = DB.rp_receipts;
  let bad = []; for (const t of V.topicsOf(all).filter((t) => t.kind === 'car' || t.kind === 'home')) { const N = V.newestIn(all, t, T); for (let n = 0; n < (t.kind === 'car' ? 13 : 9); n++) { if (t.kind === 'car' && n === 11) continue; const v = t.kind === 'car' ? V.carView(all, t.id, n, T) : V.homeView(all, t, n, T), mx = Math.max(0, ...v.files.map((f) => +(f.at ?? f.ts) || 0)); if ((N[n] || 0) !== mx) bad.push([t.key, n, N[n], mx]); } }
  ok(!bad.length, 'белги ҳисоби бўлимдаги файллар билан бир хил ' + JSON.stringify(bad));
  // уй мавзуси: белги ва «← Орқага»
  const hk = Object.keys(grp().topics).find((k) => k.startsWith('h:')), hs = grp().topics[hk]; add('nw6', { link: 'p:p1', kind: 'Кадастр', ts: Date.now() + 90 }); L = await full(); kb = [...L].reverse().find((c) => c.message_id === hs.card && c.reply_markup)?.reply_markup; ok(nw(kb).join() === '🆕 📄 Кадастр', 'уй мавзусида ҳам ишлайди');
  await post({ callback_query: { id: 'q', from: { id: +STAFF }, data: 'gp:v:0:0', message: { message_id: hs.card, message_thread_id: hs.th, chat: { id: +C2 }, caption: 'боши', reply_markup: kb } } });
  await post({ callback_query: { id: 'q', from: { id: +STAFF }, data: 'gp:x:' + hs.th, message: { message_id: 1, message_thread_id: hs.th, chat: { id: +C2 } } } }); ok(last(hs.card) && !nw(last(hs.card)).length && !calls.some((c) => /Эскирган/.test(c.text || '')), 'уйда ҳужжатлар тагидаги «← Орқага» ишлайди');
  ok(JSON.stringify(DB.rp_docs.filter((r) => r.coll !== 'documents')) === keep && DB.rp_docs.length === n0 + 6, 'белги ҳужжат, тўлов ва бошқа ёзувларга тегмайди'); }

console.log(fails ? `\n${fails} та хато` : '\nҲаммаси ўтди'); process.exit(fails ? 1 : 0);
