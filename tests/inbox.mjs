// 44-иш (docs/BOT-PLAN.md 3.5, 4.2): чек ва PDF йўқолмаслиги, тез жавоб, қайта уриниш, бир марта ўқиш, ўқилмаган чекни қўлда тўлдириш, тунги захира.
// Учала функциянинг ҳақиқий коди (rp-hook2 → rp-hook → rp-bot) бирга ишлайди. База, Telegram, OCR ва омбор сохта, ҳамма исм, рақам ва чек ўйлаб топилган.
// Ишга тушириш: node tests/inbox.mjs. Жадвал ва ҳуқуқлар ҳақиқий PostgreSQL'да: bash tests/inbox-sql.sh
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), F = path.join(root, 'supabase', 'functions');
let fails = 0, n = 0; const documentRPC=[]; const ok = (c, t) => { n++; console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const quiet = console.error; console.error = (...a) => { if (process.env.V) quiet(...a); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpin-')), H = {};
const src = (fn, tail = '') => inlineTs(fs.readFileSync(path.join(F, fn, 'index.ts'), 'utf8')).replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;')
  .replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '').replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, x) => (x ? 'const {' + x + '} = globalThis.__safe;' : ''))
  .replace(/"\.\.\/_shared\/(\w+)\.js"/g, (_m, x) => JSON.stringify(pathToFileURL(path.join(F, '_shared', x + '.js')).href)).replace(/"\.\/(\w+)\.js"/g, (_m, x) => JSON.stringify(pathToFileURL(path.join(F, fn, x + '.js')).href)) + tail;
const FN = { 'rp-hook2': '\n(globalThis as any).__i={inPay};', 'rp-hook': '\n(globalThis as any).__h={payOnly};', 'rp-bot': '\n(globalThis as any).__b={sumDay,runBackup};' };
for (const [fn, tail] of Object.entries(FN)) fs.writeFileSync(path.join(tmp, fn + '.ts'), src(fn, tail));
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, ...Object.keys(FN).map((x) => path.join(tmp, x + '.ts'))]);

// 1000: эга, 2000: Муҳаммадали, 4000: Бекзод, 7xxx: ҳайдовчилар
const OWNER = '1000', MA = '2000', BEK = '4000', OUID = 'u-owner';
const iso = (k) => new Date(Date.now() + 5 * 36e5 - k * 864e5).toISOString().slice(0, 10), dm = (d) => d.split('-').reverse().join('.');
const T = {}, fault = {}; let nid = 1, clock = 0, files = {}, ocr = {}, nat = {}, reads = [], pdfs = 0, sent = [], store = new Map(), binStore=new Map(), bg = [], calls = [], events = [];
const doc = (coll, id, data) => T.rp_docs.push({ user_id: OUID, coll, id, data });
function reset(mode = 'approvers', fwd = '') {
  for (const k of Object.keys(fault)) delete fault[k];
  store = new Map(); binStore=new Map(); reads = []; pdfs = 0; bg = []; events = [];
  Object.assign(T, {
    rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true, note: 'Эга' }, { tg_id: MA, role: 'user', shared: true, can_approve: true, note: 'Синов Иш юритувчи' }, { tg_id: BEK, role: 'user', shared: true, can_approve: true, note: 'Синов Инвестор' }, { tg_id: '5000', role: 'user', shared: true, can_approve: false, note: 'Синов Кузатувчи' }],
    rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }, { key: 'receipt_approvers', value: MA }, ...(mode ? [{ key: 'bot_inbox', value: mode }] : []), ...(fwd ? [{ key: 'bot_fwd', value: fwd }] : [])],
    rp_inbox: [], rp_tenant_chats: [], rp_receipts: [], rp_driver_tg: [], rp_docs: [], rp_ocrlog: [], rp_profiles: [],
  });
  doc('investors', 'i1', { name: 'Sinov Investor', share: 100, basis: 'net', since: iso(300) });
  doc('vehicles', 'v260', { plate: '01 260 XXA', name: 'Test Car' }); doc('drivers', 'd1', { name: 'Birinchi Sinov', phone: '+998 90 000 00 01' });
  doc('rentals', 'r260', { vehicle: 'v260', driver: 'd1', tenant: 'Birinchi Sinov', from: iso(20), daily: 100000, offDays: 0 });
}
const uniq = { rp_receipts: (a, b) => a.tg_unique === b.tg_unique || a.id === b.id, rp_docs: (a, b) => a.coll === b.coll && a.id === b.id, rp_inbox: (a, b) => a.chat_id === b.chat_id && a.message_id === b.message_id || a.id === b.id };
function q(t) {
  const f = []; let mode = 'select', lim = 0, val, start = null, end = null;
  const rows = () => { const x = (T[t] ||= []).filter((r) => f.every((g) => g(r))); return start != null ? x.slice(start, end + 1) : lim ? x.slice(0, lim) : x; };
  const run = () => {
    if (fault.missing === t) return { data: null, error: { code: '42P01', message: `relation "${t}" does not exist` } };
    if (fault.throw === t + ':' + mode) { fault.throw = ''; throw Error('server error'); }
    if (fault[t + ':' + mode] > 0) { fault[t + ':' + mode]--; return { data: null, error: { message: 'connection lost' } }; }
    if (mode === 'insert') { if ((T[t] ||= []).some((r) => uniq[t]?.(r, val))) return { data: null, error: { code: '23505', message: 'duplicate' } }; const r = { ...(t === 'rp_receipts' ? { status: 'pending' } : {}), id: 'x' + nid++, created_at: new Date(Date.now() + clock++).toISOString(), ...structuredClone(val) }; T[t].push(r); events.push('insert ' + t); return { data: [structuredClone(r)], error: null }; }
    const d = rows();
    if (mode === 'update') { if (t === 'rp_inbox' && ['done', 'manual'].includes(val.status) && val.upd !== null) throw Error('тугаган ишда хабар матни қолди'); d.forEach((r) => Object.assign(r, structuredClone(val))); }
    return { data: structuredClone(d), error: null, count: d.length };
  };
  const one = () => { const r = run(); return Promise.resolve({ ...r, data: r.data ? r.data[0] || null : null }); };
  const b = {
    select: () => b, order: () => b, range(a, z) { start = a; end = z; return b; }, limit(k) { lim = k; return b; },
    eq(k, v) { f.push((r) => String(r[k]) === String(v)); return b; }, neq(k, v) { f.push((r) => r[k] !== v); return b; }, is(k, v) { f.push((r) => (r[k] ?? null) === v); return b; }, in(k, v) { f.push((r) => v.includes(r[k])); return b; }, gte(k, v) { f.push((r) => r[k] >= v); return b; }, lte(k, v) { f.push((r) => r[k] <= v); return b; }, like: () => b,
    contains(k, v) { f.push((r) => Object.entries(v).every(([a, c]) => r[k]?.[a] === c)); return b; },
    insert(v) { mode = 'insert'; val = v; return b; }, update(v) { mode = 'update'; val = v; return b; }, delete() { mode = 'delete'; return b; },
    upsert(xs) { for (const x of [].concat(xs)) { const i = (T[t] ||= []).findIndex((y) => t === 'rp_config' ? y.key === x.key : y.id === x.id && y.coll === x.coll); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push(x); } return Promise.resolve({ error: null }); },
    single: one, maybeSingle: one, then: (a, c) => Promise.resolve().then(run).then(a, c),
  };
  return b;
}
const bucket = {
  upload: async (p, b) => { if (fault.upload > 0) { fault.upload--; return { error: { message: 'storage down' } }; } store.set(p, b.length ?? b.size); if (b instanceof Blob) store.set('blob:' + p, await b.text()); else binStore.set(p,new Uint8Array(b)); events.push('upload ' + p); return { error: null }; },
  info: async (p) => ({ data: { size: fault.short ? 1 : store.get(p) } }), download: async (p) => ({ data: store.has(p) ? new Blob([store.get('blob:' + p) ?? binStore.get(p) ?? 'x'.repeat(store.get(p))]) : null }), list: async () => ({ data: [] }), remove: async () => ({}),
};
globalThis.__mock = { createClient: () => ({ from: q, rpc: async (x,a) => { if(x==='rp_document_card_notice'){documentRPC.push(a);return {data:2,error:null};} return /^rp_payout_/.test(x) ? { data: null, error: { code: 'PGRST202', message: 'Could not find the function public.' + x } } : { data: x === 'rp_user_ids' ? [OUID] : 'TOKEN', error: null }; }, storage: { from: () => bucket }, auth: { admin: { getUserById: async () => ({ data: { user: { id: OUID, email: `tg${OWNER}@users.rentalpro.app`, user_metadata: { tg_id: OWNER } } } }), listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } } }) };
globalThis.EdgeRuntime = { waitUntil: (p) => { bg.push(p); } };
let cur = ''; globalThis.Deno = { env: { get: (k) => k === 'SUPABASE_URL' ? 'https://base' : '' }, serve: (h) => { H[cur] = h; } };
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('/file/bot')) { if (fault.file > 0) { fault.file--; return new Response('bad', { status: 502 }); } return new Response(files[url.split('/').pop()]); }
  if (url.includes('ocr.space')) { const k = (await o.body.get('file').text()).slice(0, 40).trim(), eng = o.body.get('OCREngine'); reads.push(eng); const v = fault.ocr?.includes(eng) ? 'ERR' : (ocr[k + ':' + eng] ?? ocr[k] ?? ''); return new Response(JSON.stringify(v === 'ERR' ? { IsErroredOnProcessing: true, ErrorMessage: 'E500' } : { ParsedResults: [{ ParsedText: v }] })); }
  if (url.includes('/rp-pdf')) { pdfs++; const k = new TextDecoder().decode(o.body).slice(0, 40).trim(); return Response.json({ text: nat[k] || '', locked: false }); }
  const own = /\/functions\/v1\/([\w-]+)/.exec(url)?.[1];
  if (own) { calls.push(own + (o.headers['x-inbox'] ? ':inbox' : '')); if (own === 'rp-group') return Response.json({ handled: false }); if (o.headers['x-inbox'] && fault.kick > 0) { fault.kick--; throw Error('worker gone'); } if (fault.down === own) return new Response('boom', { status: 500 }); return await H[own](new Request(url, { method: 'POST', headers: o.headers, body: o.body })); }
  const m = url.split('/').pop(), body = JSON.parse(o.body || '{}'), id = 900 + nid++; sent.push({ m, id, ...body }); events.push(m);
  if (fault.tg === m) return new Response(JSON.stringify({ ok: false }));
  return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'p/' + body.file_id } : { message_id: id } }));
};
for (cur of Object.keys(FN)) await import(pathToFileURL(path.join(tmp, cur + '.js')).href);
const { inPay } = globalThis.__i, { payOnly } = globalThis.__h, { sumDay, runBackup } = globalThis.__b;
const drain = async () => { while (bg.length) await bg.shift(); };
let quick = [];
// Telegram'дан келган хабар: олдин тез жавоб (quick), кейин орқадаги иш
const post = async (upd, wait = true) => { sent = []; calls = []; const r = await H['rp-hook2'](new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); quick = [...sent]; if (wait) await drain(); return Object.assign([...sent], { status: r.status }); };
const cron = async (secret = 'C') => { sent = []; for (const r of T.rp_inbox) if (r.status !== 'done' && r.status !== 'manual') r.next_at = new Date(Date.now() - 1000).toISOString(); const r = await H['rp-hook2'](new Request('https://x/', { method: 'POST', headers: { 'x-cron-secret': secret }, body: '{"job":"inbox"}' })); await drain(); return Object.assign([...sent], { status: r.status }); };
let mid = 1, no = 7420031000, fc = 0;
const click = ({ sum = '300 000', id = String(no++), d = iso(0), t = '07:35', st = 'Успешно' } = {}) => `O click\nPerevod P2P\nСумма\n${sum} сум\nКомиссия\n0 сум\nНомер платежа\n${id}\nВремя проведения\n${t}${d ? ' ' + dm(d) : ''}\nКарта списания\n561468******2604\nСтатус\n${st}\nКарта получателя\n561468****7244`;
const file = (txt, { native = '', pad = 0, e1 } = {}) => { const id = 'F' + fc++, b = (native !== '' || txt === 'PDF' ? '%PDF-1.4 ' : 'BYTES-') + id; files[id] = b.padEnd(pad); ocr[b] = txt; if (e1 !== undefined) ocr[b + ':1'] = e1; if (native) nat[b] = native; return id; };
const base = (from) => ({ message_id: mid++, from: { id: +from, first_name: 'S' }, chat: { id: +from, type: 'private' } });
const photo = (txt, { from = MA, extra = {}, ...o } = {}) => { const f = file(txt, o); return { message: { ...base(from), photo: [{ file_id: f, file_unique_id: 'U' + f, file_size: 1000 }], ...extra } }; };
const pdf = (txt, { from = MA, extra = {}, size = 5000, ...o } = {}) => { const f = file(txt, { native: ' ', ...o }); return { message: { ...base(from), document: { file_id: f, file_unique_id: 'U' + f, file_size: size, file_name: 'chek.pdf', mime_type: 'application/pdf' }, ...extra } }; };
const user = (id, name = 'Aka Test') => ({ forward_origin: { type: 'user', date: 1, sender_user: { id: +id, is_bot: false, first_name: name } } });
const says = (s) => s.filter((x) => x.m === 'sendMessage').map((x) => x.text).join('\n'), cards = (s) => s.filter((x) => /^(sendPhoto|sendDocument)$/.test(x.m)), edits = (s) => s.filter((x) => x.m === 'editMessageText').map((x) => x.text).join('\n');
const kb = (x) => (x?.reply_markup?.inline_keyboard || []).flat(), btn = (x, re) => kb(x).find((b) => re.test(b.text))?.callback_data;
const press = (x, re, from = MA) => { const data = typeof re === 'string' ? re : btn(x, re); if (!data) throw Error('тугма йўқ: ' + re); return post({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: x.chat_id }, message_id: x.message_id || x.id } } }); };
const alert = (s) => s.find((x) => x.m === 'answerCallbackQuery')?.text || '';
const reply = (x, text, from = MA) => post({ message: { ...base(from), text, reply_to_message: { message_id: x.message_id || x.id } } });
const last = () => T.rp_receipts.at(-1), box = () => T.rp_inbox.at(-1), money = () => T.rp_docs.filter((r) => r.coll === 'ops' || r.coll === 'payouts');
const inv = (s) => s.find((x) => x.m === 'sendMessage' && /Инвестор ҳисобига/.test(x.text));

// ---- 0) калит ўчиқ ёки навбат ишламайди: эски йўл
reset(''); let s = await post(photo(click()));
ok(T.rp_inbox.length === 0 && inv(s) && last().status === 'pending' && /Чек ўқилмоқда/.test(says(s)), '1. калит ўчиқ: навбат йўқ, чек аввалгидек ёзилади');
const oldReads = reads.length;
reset(); T.rp_config.find((x) => x.key === 'bot_inbox').value = 'ha'; await post(photo(click())); ok(T.rp_inbox.length === 0 && T.rp_receipts.length === 1, '2. калитда нотаниш сўз: эски йўл');
reset(); fault.missing = 'rp_inbox'; s = await post(photo(click())); ok(inv(s) && T.rp_receipts.length === 1, '3. жадвал ҳали қўйилмаган бўлса ҳам чек йўқолмайди: эски йўл');
reset(); fault['rp_inbox:insert'] = 1; s = await post(photo(click())); ok(inv(s) && T.rp_receipts.length === 1 && T.rp_inbox.length === 0, '4. навбатга ёзиб бўлмади: эски йўл');
reset(); await post(photo(click(), { from: BEK })); ok(T.rp_inbox.length === 0 && T.rp_receipts.length === 1, '5. approvers режимида Бекзод: эски йўл');
reset('all'); await post(photo(click(), { from: BEK })); ok(T.rp_inbox.length === 1 && T.rp_receipts.length === 1, '6. all режимида Бекзод ҳам навбатда');
reset('all'); await post(photo(click(), { from: '7001' })); ok(T.rp_inbox.length === 0 && T.rp_receipts.length === 0, '7. бегона ёки ҳайдовчи: навбатга кирмайди, аввалги йўл');
reset(); await post({ message: { ...photo(click()).message, chat: { id: -500, type: 'supergroup' } } }); ok(T.rp_inbox.length === 0, '8. гуруҳдаги файл навбатга кирмайди');
reset(); await post({ message: { ...base(MA), text: '/yordam' } }); ok(T.rp_inbox.length === 0 && sent.length > 0, '9. оддий матн навбатга кирмайди, жавоби дарров');

// ---- 1) тез жавоб ва бир марта ўқиш
reset(); s = await post(photo(click()), false);
ok(s.status === 200 && quick.length === 1 && /Олдим, ўқияпман/.test(quick[0].text) && box().status !== 'done' && T.rp_receipts.length === 0, '10. дарров «Олдим, ўқияпман», Telegram ўқиш тугашини кутмайди');
await drain(); s = sent;
ok(box().status === 'done' && box().upd === null && box().done_at && /Ўқилди/.test(edits(s)), '11. иш тугади: навбатда хабар матни қолмади');
ok(reads.join() === '2' && oldReads >= 4, `12. чек бир марта ўқилди (эски йўлда ${oldReads} марта)`);
ok(inv(s) && last().amount === 300000 && last().paid_date === iso(0) && last().txn && last().id === box().id && !/Чек ўқилмоқда/.test(says(s)), '13. карточка чиқди: сумма, сана, операция рақами ўқилган');
ok(store.has(`${OUID}/receipts/${last().id}.jpg`) && events.findIndex((e) => /^upload .*receipts/.test(e)) < events.indexOf('insert rp_receipts'), '14. файл чек ёзувидан олдин сақланди');
ok(money().length === 0, '15. тасдиқланмагунча пул ёзилмайди');

// ---- 2) такрор
{ reset(); const u = photo(click()); await post(u); await post(u); ok(T.rp_inbox.length === 1 && T.rp_receipts.length === 1, '16. Telegram бир хабарни икки марта етказди: битта иш, битта чек'); }
{ reset(); const u = photo(click()); await post(u); s = await post({ message: { ...u.message, message_id: mid++ } }); ok(T.rp_receipts.length === 1 && /АВВАЛ ЮБОРИЛГАН/.test(says(s)), '17. ўша расм қайта ташланди: «аввал юборилган»'); }
{ reset(); fault.kick = 1; const u = photo(click()); await post(u); const id = box().id, h = { 'x-inbox': id, 'x-telegram-bot-api-secret-token': 'S' }; await Promise.all([1, 2, 3, 4].map(() => H['rp-hook2'](new Request('https://x/', { method: 'POST', headers: h, body: '{}' })))); await drain(); ok(T.rp_receipts.length === 1 && reads.length === 1 && box().tries === 1, '18. бир ишни 4 та ишловчи бир вақтда олди: биттаси ишлади'); }

// ---- 3) узилиш ва қайта уриниш
reset(); fault.kick = 1; await post(photo(click())); ok(T.rp_receipts.length === 0 && box().status === 'new', '19. сервер хабарни олгач узилди: хабар навбатда турибди');
s = await cron(); ok(box().status === 'done' && T.rp_receipts.length === 1 && inv(s), '20. дақиқалик иш уни топиб, ишлаб берди');
s = await cron(); ok(T.rp_receipts.length === 1 && s.length === 0, '21. тугаган иш қайта ишланмайди');
reset(); fault.kick = 9; await post(photo(click())); Object.assign(box(), { status: 'work', tries: 1, next_at: new Date(Date.now() + 2e5).toISOString() }); fault.kick = 0;
{ const id = box().id; await H['rp-hook2'](new Request('https://x/', { method: 'POST', headers: { 'x-inbox': id, 'x-telegram-bot-api-secret-token': 'S' }, body: '{}' })); await drain(); ok(box().tries === 1 && !T.rp_receipts.length, '22. ишланаётган хабарга бошқа ишловчи тегмайди'); }
await cron(); ok(box().status === 'done' && box().tries === 2 && T.rp_receipts.length === 1, '23. ўқиш ярмида узилган иш 5 дақиқадан кейин қайта ишланди');
reset(); fault.ocr = '2'; ocr = { ...ocr }; await post(photo(click())); ok(box().status === 'done' && last()?.amount === 300000 && reads.slice(0, 2).join() === '2,1', '24. биринчи ўқувчи ишламади: иккинчиси ўқиди');
reset(); fault.ocr = '12'; s = await post(photo(click())); ok(box().status === 'new' && box().error === 'ocr' && !T.rp_receipts.length && /ўзим яна уринаман/.test(edits(s)) && !/қайта юборинг/i.test(says(s)), '25. иккала ўқувчи ишламади: «қайта юборинг» дейилмайди, бот ўзи қайта уринади');
ok([...store.keys()].some((k) => k.includes('/receipts/' + box().id)), '26. файл шу пайтнинг ўзида сақланди');
fault.ocr = ''; s = await cron(); ok(box().status === 'done' && last().amount === 300000 && box().tries === 2, '27. ўқувчи тикланди: иккинчи уринишда чек ёзилди');
reset(); fault.file = 1; await post(photo(click())); ok(box().status === 'new' && box().error === 'telegram-file', '28. Telegram файлни бермади: навбатда қолди'); await cron(); ok(T.rp_receipts.length === 1, '29. кейинги уринишда олинди');
reset(); fault.upload = 1; s = await post(photo(click())); ok(!T.rp_receipts.length && box().status === 'new', '30. файл сақланмади: чек ёзилмайди, навбатда қолади'); await cron(); ok(T.rp_receipts.length === 1 && store.size > 0, '31. омбор тикланди: файл ҳам, чек ҳам сақланди');
reset(); fault.short = true; await post(photo(click())); ok(!T.rp_receipts.length && box().status === 'new', '32. омборда файл чала: сақланган деб олинмайди');
reset(); fault['rp_receipts:insert'] = 1; await post(photo(click())); ok(box().status === 'new' && !T.rp_receipts.length, '33. чек ёзуви хатоси: навбатда қолади'); await cron(); ok(T.rp_receipts.length === 1 && [...store.keys()].filter((k) => k.includes('/receipts/')).length === 1, '34. қайта уринишда битта чек, битта файл');
reset(); fault.down = 'rp-bot'; await post(photo(click())); ok(box().status === 'new', '35. чек боти ишламай турибди: навбатда қолади'); fault.down = ''; await cron(); ok(T.rp_receipts.length === 1, '36. бот тикланди: чек ёзилди');
reset(); fault.down = 'rp-hook'; await post(photo(click())); fault.down = ''; await cron(); ok(T.rp_receipts.length === 1 && box().status === 'done', '37. ўртадаги функция узилса ҳам чек йўқолмайди');
reset(); fault.throw = 'rp_ocrlog:insert'; await post(photo(click())); ok(box().status === 'new' && !T.rp_receipts.length, '37а. ўртадаги функция ичида хато: навбат буни «тугади» деб олмайди'); await cron(); ok(T.rp_receipts.length === 1, '37б. кейинги уринишда ёзилди');
{ reset(); await post(photo(click())); const r = last(); delete r.flags.cardMid; Object.assign(box(), { status: 'work', upd: photo(click()).message && { message: { ...base(MA), message_id: r.flags.mid, photo: [{ file_id: r.tg_file_id, file_unique_id: r.tg_unique, file_size: 1000 }] } }, done_at: null }); s = await cron(); ok(T.rp_receipts.length === 1 && inv(s), '38. чек ёзилиб, карточкаси чиқмай узилган: карточка қайта чиқди, иккинчи чек йўқ'); }
ok((await cron('wrong')).status === 403, '39. бегона калит билан навбатни юргизиб бўлмайди');
{ const r = await H['rp-hook2'](new Request('https://x/', { method: 'POST', headers: { 'x-inbox': box().id, 'x-telegram-bot-api-secret-token': 'X' }, body: '{}' })); ok(r.status === 403, '40. бегона калит билан ишни бошлаб бўлмайди'); }

// ---- 4) ўқиб бўлмади: қўлда
reset(); fault.ocr = '12'; await post(photo(click(), { extra: { caption: 'sement' } })); await cron(); s = await cron(); let c = cards(s)[0];
ok(box().status === 'manual' && box().tries === 3 && c && /ўқиб бўлмади/.test(c.caption) && /500000 29\.12/.test(c.caption) && /Тўлов ҳали ёзилмади/.test(c.caption), '41. 3 уринишдан кейин: чек расми билан «сумма ва санани ёзинг»');
ok(last().status === 'pending' && last().amount == null && last().contract_id === 'fwd:' && store.has(`${OUID}/receipts/${last().id}.jpg`), '42. ўқилмаган чек сақланган, ҳисобга кирмаган');
s = await reply(c, 'билмадим'); ok(/500000 29\.12/.test(says(s)) && last().amount == null, '43. тушунарсиз жавоб: ҳеч нарса ўзгармайди');
s = await reply(c, `450 000 ${dm(iso(1)).slice(0, 5)}`); ok(last().amount === 450000 && last().paid_date === iso(1) && inv(s) && last().contract_id === 'payout:i1' && !last().flags.manual, '44. «450 000 кеча»: чек одатдаги карточкага ўтди');
ok(money().length === 0 && last().status === 'pending', '45. қўлда ёзилгани ҳам тасдиқсиз пулга айланмайди');
s = await press(inv(s), /Тасдиқ|Ёз|✅/); ok(money().length === 1 && money()[0].data.amount === 450000 && money()[0].data.date === iso(1), '46. тасдиқлангач бир марта ёзилди');
reset(); s = await post(photo('Perevod\nKvitansiya\nУспешно\nхира расм')); c = cards(s)[0]; ok(c && /суммаси ўқилмади/.test(c.caption) && box().status === 'done', '47. ўқилди, лекин суммаси чиқмади: чек рад этилмайди, қўлда сўралади');
c = { ...c, id: last().flags.cardMid }; s = await reply(c, '250000'); { const e = s.find((x) => x.m === 'editMessageCaption'); ok(last().amount === 250000 && last().contract_id === 'fwd:' && /Сана керак/.test(e.caption) && btn(e, /Кеча/), '48. фақат сумма ёзилди: сана сўралади, Бугун/Кеча тугмаси чиқди'); s = await press({ ...e, chat_id: +MA, message_id: e.message_id }, /Кеча/); }
ok(last().paid_date === iso(1) && inv(s), '49. «Кеча» босилди: карточка тайёр');
reset(); s = await post(photo('Perevod\nKvitansiya\nУспешно')); c = cards(s)[0]; s = await press(c, /Бекор/, '7001'); await press(c, /Бекор/, '5000'); ok(last().status === 'pending' && /рухсат|ҳуқуқ/i.test(alert(sent)), '50. бегона одам ҳам, тасдиқ ҳуқуқи йўқ ходим ҳам бекор қила олмайди'); await reply(c, '300000', '5000'); ok(last().amount == null, '50а. улар сумма ҳам ёза олмайди');
s = await press(c, /Бекор/); ok(last().status === 'rejected' && money().length === 0, '51. бекор қилинди: пул ёзилмади, чек тарихда қолди');
s = await reply(c, '300000 ' + dm(iso(0)).slice(0, 5)); ok(last().status === 'rejected' && last().amount == null, '52. бекор қилинган чек жавоб билан тирилмайди');
{ reset(); await post(photo(click({ sum: '300 000', d: iso(1) }))); s = await post(photo('Perevod\nKvitansiya\nУспешно')); s = await reply(cards(s)[0], '300000 ' + dm(iso(1)).slice(0, 5)); ok(/ўхшаш чек/.test(inv(s)?.text || ''), '53. қўлда ёзилган сумма ва сана бошқа чекка ўхшаса, огоҳлантиради'); }
reset(); fault.ocr = '12'; await post(photo(click())); await cron(); await cron(); s = await press(cards(sent)[0], /ҳужжат/); ok(last().status === 'rejected' && last().flags.why === 'doc' && /ҳужжат деб қабул қилдим/.test(says(s)), '54. «Бу чек эмас, ҳужжат»: ҳужжат йўлига ўтди, тўлов эмас');
reset(); fault.ocr = '12'; fault.tg = 'sendPhoto'; await post(photo(click())); await cron(); s = await cron(); ok(s.some((x) => x.m === 'sendDocument') && box().status === 'manual', '55. расм бўлиб кетмаса, файл бўлиб кетади');
reset(); fault.ocr = '12'; await post(photo(click())); fault.down = 'rp-bot'; for (let i = 0; i < 7; i++) await cron(); s = await cron(); ok(box().status === 'manual' && /қайта ташланг/.test(edits(s)), '56. ҳеч нарса ишламаса, бот абадий уринмайди ва одамга айтади');

// ---- 5) йўналтирилган чек (43-иш) навбат билан бирга
reset('approvers', 'approvers'); s = await post(photo(click(), { extra: user('7001') })); c = cards(s)[0]; ok(last().origin_tg === '7001' && btn(c, /260/) && reads.length === 1, '57. йўналтирилган чек: навбат орқали ҳам ҳайдовчи сўралади, бир марта ўқилди');
reset('approvers', 'approvers'); fault.ocr = '12'; await post(photo(click(), { extra: user('7001') })); await cron(); s = await cron(); ok(cards(s)[0] && /Сумма ўқилмади/.test(cards(s)[0].caption) && last().flags.fwd && box().status === 'manual', '58. йўналтирилган чек ўқилмаса ҳам ҳайдовчи карточкаси чиқади');

// ---- 6) PDF
reset(); s = await post(pdf('бузуқ', { native: click({ sum: '720 000' }) })); ok(last()?.amount === 720000 && last().flags.ext === 'pdf' && reads.length === 0, '59. PDF чек: ичидаги матндан ўқилди, OCR сарфланмади');
reset(); s = await post(pdf(click({ sum: '81 000' }))); ok(last()?.amount === 81000 && reads[0] === '2', '60. сканер PDF (матни йўқ): OCR ўқиди');
reset(); s = await post(pdf('бузуқ', { native: click({ sum: '905 000' }), size: 2500000, pad: 2500000 })); ok(last()?.amount === 905000, '61. 1 МБ дан катта PDF чек ҳам ўқилди (эски йўлда рад этиларди)');
reset(); fault.ocr = '12'; await post(pdf('x')); ok(box().status === 'new', '62. PDF ўқилмади: навбатда қолади');
reset(); await post(pdf('PASPORT\nPASSPORT\nSURNAME\nTESTOV', { native: 'Pasport / Passport surname testov given names ali 300 000 so‘m muvaffaqiyatli' })); ok(!T.rp_receipts.length && reads.includes('2'), '63. паспорт PDF чек деб олинмайди, аввалгидек OCR билан ўқилади');
reset(); await post(photo('SUG‘URTA POLISI\nСтраховой полис ОСАГО\nСерия AAA № 0000001\n01 260 XXA\nдо ' + dm(iso(-200)))); ok(!T.rp_receipts.length && box().status === 'done' && reads.includes('1'), '64. полис расми: ҳужжат йўли, иккинчи ўқиш ҳам ишлади');

// ---- 7) бир йўла кўп файл
reset(); { const g = { extra: { media_group_id: 'G1' } }; const U = Array.from({ length: 10 }, (_, i) => photo(click({ sum: `${100 + i} 000`, t: `1${i}:00` }), g)); let acks = 0; for (const u of U) { const x = await post(u); acks += x.filter((y) => /олдим/i.test(y.text || '')).length; } ok(T.rp_receipts.length === 10 && new Set(T.rp_receipts.map((r) => r.amount)).size === 10 && acks === 1, '65. бир йўла 10 та чек: ҳаммаси ёзилди, «олдим» битта'); }

// ---- 8) ҳайдовчининг ўзи юборган чек (эски йўл): файл олдин сақланади
reset(''); T.rp_tenant_chats.push({ chat_id: 7001, user_id: OUID, phone9: '900000001' }); s = await post(photo(click(), { from: '7001' })); ok(last()?.contract_id === 'r:r260' && events.findIndex((e) => /^upload .*receipts/.test(e)) < events.indexOf('insert rp_receipts'), '66. ҳайдовчи чеки: аввал файл, кейин ёзув');
reset(''); T.rp_tenant_chats.push({ chat_id: 7001, user_id: OUID, phone9: '900000001' }); fault.upload = 1; s = await post(photo(click(), { from: '7001' })); ok(!T.rp_receipts.length && /сақлаб бўлмади/.test(says(s)), '67. файл сақланмаса, ҳайдовчига айтилади ва чек ёзилмайди');

// ---- 9) матн қоидалари
const Y = +iso(0).slice(0, 4);
for (const [t, w] of [['500000', { sum: 500000 }], ['1 500 000 сўм', { sum: 1500000 }], [`29.11 500 000`, { sum: 500000, day: 1 }], ['500000, 29.11', { sum: 500000, day: 1 }], [`29.11.${Y - 1}`, { day: 1 }], ['260', {}], ['ҳа', {}], ['500000 45.99', {}], ['100', {}]]) { const r = sumDay(t, iso(0)); ok(r.sum === w.sum && !!r.day === !!w.day, `68. «${t}» → ${JSON.stringify(r)}`); }
ok(inPay(click()) && !inPay('Жарима қарори 300 000 сўм тўланди') && !inPay('Паспорт') && payOnly(click()) && !payOnly('SUG‘URTA POLISI Страховой полис'), '69. чек ва ҳужжат матни ажратилади');

// ---- 10) тунги захира
reset(); await post(photo(click())); T.rp_receipts[0].user_id = OUID; T.rp_tenant_chats.push({ chat_id: 7001, user_id: OUID, phone9: '900000001' });
fault.missing = 'rp_driver_tg'; await runBackup().catch(() => 0);
{ const k = [...store.keys()].find((x) => /^blob:.*\/tables\//.test(x)), b = k && JSON.parse(store.get(k)); ok(b?.tables.rp_receipts.length === 1 && b.tables.rp_tenant_chats.length === 1 && !b.tables.rp_driver_tg && k.endsWith(iso(0) + '.json'), '70. тунги захирада чеклар ва ҳайдовчи чатлари бор, қўйилмаган жадвал халақит бермайди'); }

// 48B-2: actual bot fallback path (no upstream OCR necessary for explicit doc caption).
reset('');T.rp_config.push({key:'bot_docstore_draft',value:'draft'},{key:'bot_docnotice_draft',value:'draft'});
const direct=async upd=>{sent=[];const r=await H['rp-bot'](new Request('https://x/',{method:'POST',headers:{'x-telegram-bot-api-secret-token':'S'},body:JSON.stringify(upd)}));await drain();return {...r,messages:sent};};
const m48=photo('NOT A RECEIPT',{extra:{caption:'260 техпаспорт'}});
await direct(m48);const d48=T.rp_docs.find(r=>r.coll==='documents'&&r.data.link==='v:v260');
ok(!!d48?.data.sha256&&documentRPC.at(-1)?.p_doc===d48.id&&documentRPC.at(-1)?.p_actor===MA,'48B explicit fallback saves correct car and queues notice');
const before48=T.rp_docs.filter(r=>r.coll==='documents').length, q48=documentRPC.length;fault['rp_docs:insert']=1;
await direct(photo('ANOTHER FILE',{extra:{caption:'260 техпаспорт'}}));ok(T.rp_docs.filter(r=>r.coll==='documents').length===before48&&documentRPC.length===q48,'48B fallback insert failure not claimed saved');
// 47C direct driver receipt: private reviewer IDs only, no raw observers or owner fallback.
reset('');T.rp_config.push({key:'bot_direct_receipt_draft',value:'draft'});T.rp_config.find(r=>r.key==='receipt_approvers').value=MA+',2001,'+OWNER+',9999';T.rp_allowed.push({tg_id:'2001',role:'user',shared:true,can_approve:true,note:'Manzul'});T.rp_tenant_chats.push({chat_id:7001,user_id:OUID,phone9:'900000001'});
const directDriver=photo(click(),{from:'7001'});let dir47=await post(directDriver);let review47=cards(dir47);
ok(review47.length===2&&review47.every(c=>[MA,'2001'].includes(String(c.chat_id)))&&last()?.flags?.noticeDirect===true&&last()?.flags?.noticeUniqueTarget===true,'47C raw receipt only verified approvers, direct metadata');
const owner47=await press(review47[0],/Қабул/,OWNER);ok(money().length===0&&/фақат|ҳуқуқ/i.test(alert(owner47)),'47C owner not permitted to approve');
const repeat47={message:{...directDriver.message,message_id:mid++}};dir47=await post(repeat47);ok(cards(dir47).every(c=>[MA,'2001'].includes(String(c.chat_id)))&&T.rp_receipts.length===1,'47C exact resend no other raw chats and no ledger repeat');
T.rp_tenant_chats.push({chat_id:7002,user_id:'other-workspace',phone9:'900000002'});const cross47={message:{...directDriver.message,message_id:mid++,from:{id:7002},chat:{id:7002,type:'private'}}};dir47=await post(cross47);ok(!cards(dir47).length,'47C cross-workspace duplicate no raw disclosure');
T.rp_config.find(r=>r.key==='receipt_approvers').value=OWNER;dir47=await post(photo(click(),{from:'7001'}));ok(!cards(dir47).length,'47C empty eligible approver list no owner fallback');
console.log(fails ? `${fails} та FAIL / ${n}` : `✅ Навбат: ${n} та текширув ўтди`); process.exit(fails ? 1 : 0);
