// v181 (16.12): бот ҳужжатни хатосиз киритади: ЖШШИР туғилган санага, MRZ ва VIN назорат рақамига текширилади; ким юборгани кўринади; икки киши бир вақтда юборса ҳужжатлар аралашмайди.
// Ботнинг ҳақиқий коди (rp-hook2) сохта база ва сохта Telegram билан ишга туширилади. Ишга тушириш: node tests/docbot.mjs
// Ҳақиқий мижоз маълумоти ишлатилмайди: ҳамма исм, рақам ва ID ўйлаб топилган.
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) }; const SAFE_RE = /^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m; const SAFE_FN = (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };

// ---- ботни JS га ўгириш (TypeScript турлари олиб ташланади) ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpbot-'));
const fn = path.join(root, 'supabase', 'functions', 'rp-hook2');
let src = inlineTs(fs.readFileSync(path.join(fn, 'index.ts'), 'utf8'))
  .replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href)).replace(SAFE_RE, SAFE_FN)
  .replace('"./parse.js"', JSON.stringify(pathToFileURL(path.join(fn, 'parse.js')).href))
  .replace('"./qa.js"', JSON.stringify(pathToFileURL(path.join(fn, 'qa.js')).href));
fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);

// ---- сохта база ----
const OWNER = '1000', STAFF = '2000', STRANGER = '3000', OUID = 'u-owner', SUID = 'u-staff';
const T = { rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }, { tg_id: STAFF, role: 'user', shared: true, can_write: true, can_approve: true }], rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }], rp_docs: [], rp_ocrlog: [], rp_profiles: [{ tg_id: OWNER, name: 'Test Ega' }, { tg_id: STAFF, name: 'Test Xodim' }] };
const keyOf = (t, r) => t === 'rp_config' ? r.key : t === 'rp_docs' ? [r.user_id, r.coll, r.id].join('|') : null;
function q(t) {
  const f = []; let mode = 'select', lim = 0;
  const rows = () => { let x = (T[t] ||= []).filter((r) => f.every(([k, v, op]) => op === 'neq' ? r[k] !== v : op === 'in' ? v.includes(r[k]) : op === 'contains' ? Object.entries(v).every(([x,y])=>r[k]?.[x]===y) : r[k] === v)); return lim ? x.slice(0, lim) : x; };
  const b = {
    select() { return b; }, eq(k, v) { f.push([k, v]); return b; }, neq(k, v) { f.push([k, v, 'neq']); return b; }, in(k, v) { f.push([k, v, 'in']); return b; }, contains(k,v){ f.push([k,v,'contains']); return b; }, limit(n) { lim = n; return b; }, order() { return b; },
    maybeSingle() { return Promise.resolve({ data: rows()[0] || null }); },
    delete() { mode = 'delete'; return b; },
    update(v) { mode = 'update'; b._v = v; return b; },
    upsert(r) { for (const x of [].concat(r)) { const k = keyOf(t, x); const i = (T[t] ||= []).findIndex((y) => k && keyOf(t, y) === k); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push({ ...x }); } return Promise.resolve({ error: null }); },
    insert(r) { if(t==='rp_docs' && r.coll==='documents' && docWriteFail)return Promise.resolve({error:{message:'write failed'}}); if(t==='rp_docs' && (T[t]||[]).some(x=>keyOf(t,x)===keyOf(t,r)))return Promise.resolve({error:{code:'23505'}}); (T[t] ||= []).push(...[].concat(r)); return Promise.resolve({ error: null }); },
    then(res, rej) { if (mode === 'update') { for (const r of rows()) Object.assign(r, b._v); return Promise.resolve({ error: null }).then(res, rej); } if (mode === 'delete') { const d = rows(); T[t] = T[t].filter((r) => !d.includes(r)); return Promise.resolve({ error: null }).then(res, rej); } return Promise.resolve({ data: rows(), error: null }).then(res, rej); },
  };
  return b;
}
const uploads = [], storedBytes=new Map(); let docWriteFail=false, fileBytes=new Uint8Array([1,2,3,4]);
const ingressRPC=[], ingressSeen=new Set(), ingressEvents=[], documentRPC=[], driverRPC=[];let driverCreateFail=false;
globalThis.__mock = { createClient: () => ({ from: q, rpc: async (name,args) => { if(name==='rp_driver_create_notice'){driverRPC.push(args);if(driverCreateFail)return {data:{ok:false,code:'exists'},error:null};if(T.rp_docs.some(r=>r.user_id===args.p_uid&&r.coll==='drivers'&&r.id===args.p_id))return {data:{ok:false,code:'exists'},error:null};T.rp_docs.push({user_id:args.p_uid,coll:'drivers',id:args.p_id,data:args.p_data});return {data:{ok:true,code:'created',notices:2},error:null};} if(name==='rp_document_card_notice'){documentRPC.push(args);return {data:2,error:null};} if(name==='rp_notice_ingress'){ ingressRPC.push(args); ingressEvents.push('ingress'); const k=args.p_actor+':'+args.p_mid; if(args.p_actor!==STAFF || ingressSeen.has(k)) return {data:0,error:null}; ingressSeen.add(k); return {data:2,error:null}; } return { data:'TOKEN' }; }, storage: { from: () => ({ upload: async (p,bytes) => { uploads.push(p); if(storedBytes.has(p))return {error:{code:'23505'}};storedBytes.set(p,new Uint8Array(bytes));return { error: null }; }, download: async p => ({ data: new Blob([storedBytes.get(p)||new Uint8Array([37, 80, 68, 70])]) }) }) }, auth: { getUser: async (j) => ({ data: { user: j === 'JWT-OWNER' ? { email: `tg${OWNER}@users.rentalpro.app` } : null } }), admin: { listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }, { id: SUID, email: `tg${STAFF}@users.rentalpro.app` }] } }) } } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };

// ---- сохта Telegram ва OCR ----
const PASS = 'OZBEKISTON RESPUBLIKASI\nPASPORT / PASSPORT\nFAMILIYASI / SURNAME\nTESTOV\nISMI / GIVEN NAMES\nALI\nOTASINING ISMI\nVALIYEVICH\nTUG\'ILGAN SANASI / DATE OF BIRTH\n01.02.1990\nBERILGAN SANASI / DATE OF ISSUE\n05.06.2020\nAMAL QILISH MUDDATI / DATE OF EXPIRY\n04.06.2030\nPASPORT RAQAMI / PASSPORT NO\nAA0000001\nJSHSHIR / PINFL 30102900000011';
let sent = [], forwarded = 0, OCR = PASS, group = [], gAns = () => Response.json({ handled: false });
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('api.ocr.space')) { ingressEvents.push('ocr'); return new Response(JSON.stringify({ ParsedResults: [{ ParsedText: OCR }] })); }
  if (url.includes('/file/bot')) return new Response(fileBytes);
  if (url.includes('api.telegram.org')) { const m = url.split('/').pop(); const body = typeof o.body === 'string' ? JSON.parse(o.body || '{}') : {}; sent.push({ m, ...body }); return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'x.jpg' } : {} })); }
  if (url.includes('/functions/v1/rp-group')) { group.push(o.body); return gAns(); } // Transport гуруҳи (rp-group)
  if (url.includes('/functions/v1/')) { forwarded++; return new Response('ok'); }
  return new Response('{}');
};
await import(pathToFileURL(path.join(tmp, 'bot.js')).href);
const call = async (upd, h = {}) => { sent = []; forwarded = 0; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S', ...h }, body: JSON.stringify(upd) })); return sent; };
const photo = (from, caption) => ({ message: { message_id: 1, from: { id: +from }, chat: { id: +from, type: 'private' }, photo: [{ file_id: 'F1', file_size: 1000 }], ...(caption ? { caption } : {}) } });
const GRP = -500;
const gphoto = (from, thread, caption) => ({ message: { message_id: 3, from: { id: +from }, chat: { id: GRP, type: 'supergroup', is_forum: true }, ...(thread ? { is_topic_message: true, message_thread_id: thread } : {}), photo: [{ file_id: 'G1', file_size: 1000 }], ...(caption ? { caption } : {}) } });
const toGroup = (s) => s.filter((x) => String(x.chat_id) === String(GRP));
const press = (from, data) => ({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: +from }, message_id: 5 } } });
const docs = (coll) => T.rp_docs.filter((r) => r.coll === coll);
const pend = () => T.rp_config.filter((r) => r.key.startsWith('pend:'));


const say = (s) => s.filter((x) => x.m === 'sendMessage').map((x) => x.text || '').join('\n');
const drv = (n) => docs('drivers').find((r) => r.data.name === n);
const lic = (sur, giv, born, pin, no) => `O'ZBEKISTON RESPUBLIKASI\nHAYDOVCHILIK GUVOHNOMASI\nDRIVING LICENCE\n1. ${sur}\n2. ${giv}\n3. ${born}\n4a. 10.01.2020 4b. 09.01.2030\n4c. TEST IIB YHXB\n4d. ${pin}\n5. ${no}\n8. TOSHKENT SH. TEST TUMANI, SINOV KO'CHASI 1\n9. B`;
const back = `CATEGORY / TOIFA\nDATE OF ISSUE PER CATEGORY\n9 B 10.01.2020\nISSUING AUTHORITY\nLICENCE NUMBER\nAA0000009`;

// 0) Transport гуруҳи (v324): гуруҳ хабари ва «gp:» тугмаси rp-group га боради, у ҳал қилмаса аввалги йўл ишлайди
{
  gAns = () => Response.json({ handled: true }); let g = await call(gphoto(STAFF)); ok(group.length >= 1 && !g.length && !forwarded, 'rp-group: гуруҳ хабарини у ҳал қилса, бошқаси ишламайди');
  group = []; await call(press(STAFF, 'gp:v:0:0')); ok(group.length === 1 && /gp:v/.test(group[0]) && !forwarded, 'rp-group: тугма унга берилади');
  group = []; await call(press(OWNER, 'rc:ok:x')); await new Promise((r) => setTimeout(r)); ok(group.join() === '{"ping":true}' && forwarded === 1, 'rp-group: чек тасдиқлангач хабар берилади, тасдиқ аввалгидек ботда');
  { const o = OCR; OCR = ''; group = []; await call(gphoto(STAFF), { 'x-group-done': '1' }); ok(!group.length && forwarded === 1, 'rp-group қайтарган файл унга қайта берилмайди, аввалги йўлда ўқилади'); OCR = o; }
  gAns = () => { throw new Error('down'); }; await call(press(OWNER, 'rc:ok:x')); ok(forwarded === 1, 'rp-group ишламаса ҳам чек боти ишлайверади');
  gAns = () => new Response('Not found', { status: 404 }); g = await call({ message: { message_id: 1, from: { id: +STAFF }, chat: { id: GRP, type: 'supergroup' }, text: 'salom' } }); ok(!g.length && !forwarded, 'rp-group ҳали ўрнатилмаган бўлса, аввалгидек жим');
  { const fresh = { message: { message_id: 2, date: Math.floor(Date.now() / 1000), from: { id: +STAFF }, chat: { id: GRP, type: 'supergroup' }, text: 'salom' } }, st = async (u) => { group = []; forwarded = 0; return (await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(u) }))).status; };
    let k = 0; gAns = () => k++ ? Response.json({ handled: true }) : new Response('', { status: 502 }); ok(await st(fresh) === 200 && group.length === 2, 'rp-group бир марта узилса, қайта уринилади');
    gAns = () => new Response('', { status: 502 }); ok(await st(fresh) === 503 && !forwarded, 'rp-group жавоб бермаса, Telegram хабарни қайта юборади (йўқолмайди)');
    ok(await st({ message: { ...fresh.message, date: fresh.message.date - 900 } }) === 200, '10 дақиқадан кейин қайта сўралмайди'); }
  gAns = () => Response.json({ handled: false });
}

// 1) ЖШШИР туғилган санага тўғри келмаса — ёзилмайди, нима ўқилмагани айтилади, ким юборгани кўринади
OCR = lic('SINOVOV', 'BIRINCHI', '01.02.1990', '30102910000011', 'AF 0000001');
let s = await call(photo(STAFF));
let d1 = drv('Sinovov Birinchi');
ok(d1 && !d1.data.pinfl && d1.data.license === 'AF 0000001' && d1.data.birth === '1990-02-01', 'ЖШШИР санага мос келмади: ёзилмади, гувоҳнома ва туғилган сана ёзилди');
ok(/Аниқ ўқилмади, ёзилмади: ЖШШИР/.test(say(s)), 'бот қайси майдон ўқилмаганини айтди');
ok(/📨 Юборган: Test Xodim/.test(say(s)), 'жавобда ким юборгани ёзилди');
ok(/TOSHKENT|Toshkent/.test(d1.data.home || ''), 'прописка гувоҳномадан олинди');

// 2) Тўғри ЖШШИР ёзилади
OCR = lic('SINOVOV', 'IKKINCHI', '05.03.1985', '30503850000022', 'AF 0000002');
s = await call(photo(OWNER));
ok(drv('Sinovov Ikkinchi')?.data.pinfl === '30503850000022' && !/Аниқ ўқилмади/.test(say(s)), 'тўғри ЖШШИР ёзилди, огоҳлантириш йўқ');
ok(/📨 Юборган: Test Ega/.test(say(s)), 'эга юборганда ҳам исми кўринди');

// 3) Икки киши бир вақтда: ходим олд томонни юборди, кейин эга ўзиникини; ходимнинг орқа томони ходимнинг ҳайдовчисига уланади
OCR = lic('XODIMOV', 'UCHINCHI', '07.07.1991', '30707910000033', 'AF 0000003');
await call(photo(STAFF));
OCR = lic('EGAYEV', 'TORTINCHI', '08.08.1992', '30808920000044', 'AF 0000004');
await call(photo(OWNER));
OCR = back;
s = await call(photo(STAFF));
ok(/Xodimov Uchinchi/.test(say(s)), 'ходимнинг орқа томони ходим юборган ҳайдовчига уланди (эганикига эмас)');
s = await call(photo(OWNER));
ok(/Egayev Tortinchi/.test(say(s)), 'эганинг орқа томони эга юборган ҳайдовчига уланди');

// 4) Паспорт MRZ: назорат рақами нотўғри бўлса MRZ даги рақам олинмайди
const { parseDriverDoc, mrzDigit, pinflOk } = await import(pathToFileURL(path.join(fn, 'parse.js')).href);
ok(mrzDigit('L898902C3') === 6 && mrzDigit('740812') === 2 && mrzDigit('120415') === 9, 'MRZ назорат рақами ICAO намунасидагидек ҳисобланади');
const no = 'AB1234567', cd = mrzDigit(no), b = '900201', bc = mrzDigit(b), u = '300604', uc = mrzDigit(u);
const mrz = (c) => `PASSPORT\nP<UZBSINOVOV<<BESHINCHI<<<<<<<<<<<<<<<<<<<<\n${no}${c}UZB${b}${bc}M${u}${uc}30102900000011<<00`;
const good = parseDriverDoc(mrz(cd)), bad = parseDriverDoc(mrz((cd + 1) % 10));
ok(good && good.passport === 'AB 1234567' && good.birth === '1990-02-01', 'MRZ тўғри: паспорт рақами ва туғилган сана олинди');
ok(bad && bad.passport !== 'AB 1234567' && bad.unclear?.includes('passport'), 'MRZ назорат рақами хато: рақам олинмади, «ўқилмади» деб белгиланди');
ok(pinflOk('30102900000011', '1990-02-01') && !pinflOk('30102900000011', '1991-02-01') && !pinflOk('70102900000011') && !pinflOk('3010290000001'), 'ЖШШИР текшируви: сана, 1-рақам ва узунлик');

// 4б) Саналар (16.12): йўқ сана олинмайди, ўтган тоифа санаси муддат эмас, эски муддат янгисини босиб кетмайди
{
  const { realDate } = await import(pathToFileURL(path.join(fn, 'parse.js')).href);
  ok(!realDate('37', '08', '2033') && !realDate('30', '02', '2026') && realDate('29', '02', '2024'), 'йўқ сана (37.08, 30.02) сана деб олинмайди');
  ok(!parseDriverDoc(back)?.until, 'гувоҳнома орқасидаги ўтган тоифа санаси муддат деб олинмайди');
  ok(!parseDriverDoc(back.replace('10.01.2020', '37.08.2033'))?.until, 'орқа томондаги йўқ сана муддат деб олинмайди');
  ok(parseDriverDoc(back.replace('10.01.2020', '10.01.2035'))?.until === '2035-01-10', 'орқа томондаги келажакдаги сана муддат бўлиб олинади');
  const d2 = drv('Sinovov Ikkinchi');
  d2.data.licenseUntil = '2031-05-05';
  OCR = lic('SINOVOV', 'IKKINCHI', '05.03.1985', '30503850000022', 'AF 0000002');
  await call(photo(OWNER));
  ok(drv('Sinovov Ikkinchi').data.licenseUntil === '2031-05-05', 'карточкадаги кейинроқ муддат олдинроқ сана билан алмашмади');
  drv('Sinovov Ikkinchi').data.licenseUntil = '2028-01-01';
  await call(photo(OWNER));
  // 27.12 (эга: «Сўрасин»): бор муддат ўзи алмашмайди, юборган одамдан «✅ Ҳа / ❌ Йўқ» билан сўралади
  let q = sent.find((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
  ok(drv('Sinovov Ikkinchi').data.licenseUntil === '2028-01-01' && q && /Гувоҳнома муддати: 01\.01\.2028 → <b>09\.01\.2030<\/b>/.test(q.text), 'бор муддат ўзи алмашмади, сўралди: ' + (q?.text || '').slice(0, 160));
  const yes = q.reply_markup.inline_keyboard[0][0].callback_data, no = q.reply_markup.inline_keyboard[0][1].callback_data;
  await call(press('555', yes)); ok(drv('Sinovov Ikkinchi').data.licenseUntil === '2028-01-01', 'бегона одам боса олмайди');
  await call(press(OWNER, no)); ok(drv('Sinovov Ikkinchi').data.licenseUntil === '2028-01-01' && sent.some((x) => x.m === 'editMessageText' && /Ўзгармади/.test(x.text)), '«Йўқ»: ҳеч нарса ўзгармади');
  await call(press(OWNER, yes)); ok(drv('Sinovov Ikkinchi').data.licenseUntil === '2028-01-01' && sent.some((x) => x.m === 'answerCallbackQuery' && /Аввал/.test(x.text)), 'жавоб берилган саволни қайта босиб бўлмайди');
  await call(photo(OWNER)); q = sent.find((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
  await call(press(OWNER, q.reply_markup.inline_keyboard[0][0].callback_data));
  const dd = drv('Sinovov Ikkinchi').data, hh = dd.history?.at(-1);
  ok(dd.licenseUntil === '2030-01-09' && hh?.before?.licenseUntil === '2028-01-01' && hh.src === 'bot' && sent.some((x) => x.m === 'editMessageText' && /Алмаштирилди/.test(x.text)), '«Ҳа»: янги муддат ёзилди, эскиси тарихда');
  drv('Sinovov Ikkinchi').data.licenseUntil = '2029-02-02'; await call(photo(OWNER)); q = sent.find((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
  drv('Sinovov Ikkinchi').data.licenseUntil = '2029-03-03'; await call(press(OWNER, q.reply_markup.inline_keyboard[0][0].callback_data));
  ok(drv('Sinovov Ikkinchi').data.licenseUntil === '2029-03-03' && sent.some((x) => /орада бошқа қиймат/.test(x.text || '')), 'орада бошқа одам ўзгартирган бўлса, «Ҳа» унга тегмайди');
}

// 4б2) 21-иш (30.12, эга «Ҳа, тузат»): муддат олдинроқ ёки рақам бошқача бўлса ҳам бот индамай қолмайди
{
  const ask = () => sent.filter((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
  const D = () => drv('Sinovov Ikkinchi').data, yesBtn = (x) => x.reply_markup.inline_keyboard[0][0].callback_data;
  const LIC = lic('SINOVOV', 'IKKINCHI', '05.03.1985', '30503850000022', 'AF 0000002');
  OCR = LIC; D().licenseUntil = '2031-05-05'; await call(photo(OWNER));
  ok(D().licenseUntil === '2031-05-05' && ask().length === 1 && /05\.05\.2031 → <b>09\.01\.2030/.test(ask()[0].text), 'гувоҳнома муддати олдинроқ: ўзи алмашмади, сўралди');
  await call(press(OWNER, yesBtn(ask()[0]))); ok(D().licenseUntil === '2030-01-09', '«Ҳа»: олдинроқ муддат ёзилди');
  await call(photo(OWNER)); ok(!ask().length, 'ҳаммаси мос бўлса, бот савол бермайди');
  OCR = LIC.replace('0000002', '0000009'); await call(photo(OWNER));
  ok(D().license === 'AF 0000002' && ask().length === 1 && /Гувоҳнома рақами: …002 → <b>…009<\/b>/.test(ask()[0].text) && !/AF ?0000009/.test(ask()[0].text), 'гувоҳнома рақами бошқача: сўралди, рақамнинг фақат охирги 3 таси кўринди');
  await call(press(OWNER, yesBtn(ask()[0]))); ok(D().license === 'AF 0000009' && D().history.at(-1).before.license === 'AF 0000002', '«Ҳа»: янги рақам ёзилди, эскиси тарихда'); D().license = 'AF 0000002';
  OCR = LIC.replace('05.03.1985', '06.03.1985').replace('30503850000022', '30603850000022').replace('9. B', '9. B, C'); D().licenseUntil = '2029-01-01'; await call(photo(OWNER));
  ok(!ask().length && D().licenseUntil === '2029-01-01' && /бошқа одамники бўлиши мумкин/.test(say(sent)), 'туғилган санаси бошқа: алмаштириш таклиф қилинмади, огоҳлантирилди');
  OCR = LIC.replace('09.01.2030', '09.01.2025').replace('10.01.2020', '10.01.2015'); D().licenseUntil = '2030-01-09'; await call(photo(OWNER));
  ok(!ask().length && D().licenseUntil === '2030-01-09' && /муддати ўтган \(09\.01\.2025\)/.test(say(sent)), 'муддати ўтган эски ҳужжат: таклиф қилинмади, айтилди');
  // паспорт: MRZ назорат рақами тўғри бўлсагина рақам таклиф қилинади
  const pn = 'AB7654321', mz = (n, c, e) => `PASSPORT\nP<UZBSINOVOV<<IKKINCHI<<<<<<<<<<<<<<<<<<<<\n${n}${c}UZB850305${mrzDigit('850305')}M${e}${mrzDigit(e)}30503850000022<<00`;
  D().passport = 'AB 1111111'; D().passportUntil = '2035-06-11'; D().issued = '2025-06-12';
  OCR = mz(pn, mrzDigit(pn), '350511'); await call(photo(OWNER, 'паспорт ҳайдовчи'));
  ok(D().passport === 'AB 1111111' && ask().length === 1 && /Паспорт муддати: 11\.06\.2035 → <b>11\.05\.2035/.test(ask()[0].text) && /Паспорт рақами: …111 → <b>…321/.test(ask()[0].text), 'паспорт рақами ва муддати бошқача: битта саволда сўралди ' + (ask()[0]?.text || say(sent)).slice(0, 200));
  OCR = mz(pn, (mrzDigit(pn) + 1) % 10, '350611'); await call(photo(OWNER, 'паспорт ҳайдовчи')); ok(!ask().length, 'назорат рақами хато ўқилса, рақам таклиф қилинмайди');
  // Telegram скриншоти: устидаги «11.06.2025, 07:42» берилган сана деб олинмайди
  const card = parseDriverDoc("11.06.2025,07:42\nO'ZBEKISTON RESPUBLIKASI\nSHAXS GUVOHNOMASI\nFAMILIYASI / SURNAME\nSINOVOV\nTUG'ILGAN SANASI\n05.03.1985\nDATE OF ISSUE\n12.05.2025\nDATE OF EXPIRY\n11.05.2035\nAE7654321");
  ok(card?.issued === '2025-05-12' && card.until === '2035-05-11', 'скриншот вақти ҳужжат санаси деб олинмади');
  // гуруҳдан: савол фақат ташлаган одамга шахсий боради
  OCR = LIC; D().licenseUntil = '2031-05-05'; const gs = await call(gphoto(STAFF, 77)); const gq = ask();
  ok(toGroup(gs).length === 0 && gq.length === 1 && String(gq[0].chat_id) === STAFF, 'гуруҳга ҳеч нарса ёзилмади, савол ташлаган ходимга шахсий борди');
  delete D().passport; delete D().passportUntil; delete D().issued; D().licenseUntil = '2030-01-09';
}

// 4в) Гуруҳ (16.12): бот гуруҳга ҳеч нарса ёзмайди; паспорт сўралмасдан ҳайдовчига; муаммо бўлса ташлаган одамга шахсий хабар
{
  OCR = PASS;
  let g = await call(gphoto(STAFF, 0));
  ok(toGroup(g).length === 0 && !g.some((x) => /who:/.test(JSON.stringify(x.reply_markup || ''))), 'гуруҳ: паспортдан кейин гуруҳга ҳеч нарса ёзилмади, «ким?» тугмаси чиқмади');
  ok(!!drv('Testov Ali Valiyevich'), 'гуруҳ: паспорт сўралмасдан ҳайдовчи карточкасига сақланди');
  OCR = lic('GURUHOV', 'BIRINCHI', '01.02.1990', '30102910000011', 'AF 0000011');
  g = await call(gphoto(STAFF, 0));
  ok(toGroup(g).length === 0 && !!drv('Guruhov Birinchi'), 'гуруҳ: гувоҳнома сақланди, гуруҳга ёзилмади');
  { const gd = T.rp_docs.find((r) => r.coll === 'drivers' && r.data.name === 'Guruhov Birinchi')?.data; ok(gd?.lastBy === 'Test Xodim' && Math.abs(Date.now() - (+gd.lastAt || 0)) < 60000, 'ким ўзгартирди: ҳайдовчи карточкасига ташлаган ходимнинг исми ва вақти ёзилди'); }
  ok(g.some((x) => x.m === 'sendMessage' && String(x.chat_id) === STAFF && /Аниқ ўқилмади/.test(x.text || '')), 'гуруҳ: ноаниқ жой бўлса, ташлаган ходимга шахсий хабар келди');
  OCR = lic('GURUHOV', 'IKKINCHI', '06.04.1986', '30604860000033', 'AF 0000012');
  g = await call(gphoto(OWNER, 0));
  ok(g.filter((x) => x.m === 'sendMessage').length === 0, 'гуруҳ: ҳаммаси тўғри сақланса, ҳеч кимга хабар юборилмади');
  g = await call({ message: { message_id: 4, from: { id: +STAFF }, chat: { id: GRP, type: 'supergroup' }, text: 'salom' } });
  ok(g.length === 0 && forwarded === 0, 'гуруҳ: оддий ёзишмага жавоб берилмади, бошқа ботга ҳам ўтмади');
  OCR = PASS;
  g = await call(gphoto(STRANGER, 0));
  ok(g.length === 0 && forwarded === 0, 'гуруҳ: рухсати йўқ одам ташлаган ҳужжат ўқилмади');
}

// 4б) Ишончнома: ичида исм ва ЖШШИР бор, лекин ҳайдовчи ҳужжати эмас, кейинги қатламга ўтади
{ const o = OCR, n = docs('drivers').length; OCR = PASS + "\nISHONCHNOMA avtotransport vositasini boshqarish uchun berildi"; await call(photo(OWNER)); ok(forwarded === 1 && docs('drivers').length === n, 'ишончнома ҳайдовчи паспорти деб олинмайди'); OCR = o; }

// 5) VIN назорат рақами (rp-hook): хато ўқилган VIN ёзилмайди
const hook = fs.readFileSync(path.join(root, 'supabase', 'functions', 'rp-hook', 'index.ts'), 'utf8');
const seg = hook.slice(hook.indexOf('const VIN_W'), hook.indexOf('// «Byd Byd E2»'));
fs.writeFileSync(path.join(tmp, 'vin.ts'), seg + '\nexport { findVin, vinUnclear, vinOk, vinShape, vinCD };\n');
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'vin.ts')]);
const V = await import(pathToFileURL(path.join(tmp, 'vin.js')).href);
const mk = (s17) => s17.slice(0, 8) + V.vinCD(s17) + s17.slice(9);
const cn = mk('LGXCE4CB0N2000001');
ok(V.findVin('VIN ' + cn) === cn && V.vinOk(cn), 'тўғри VIN (хитой) топилди');
ok(V.findVin('VIN 1M8GDM9AXKP042788') === '1M8GDM9AXKP042788', 'маълум намуна VIN ўтди');
const cnBad = cn.slice(0, 12) + (cn[12] === '3' ? '8' : '3') + cn.slice(13);
ok(V.findVin('VIN ' + cnBad) === '' && V.vinUnclear('VIN ' + cnBad), 'битта белгиси хато ўқилган хитой VIN ёзилмайди, «аниқ ўқилмади» дейилади');
ok(V.vinShape(cnBad) && !V.vinOk(cnBad), 'карточкадаги эски VIN ўчирилмайди (шакли тўғри), лекин янги тўғри ўқилгани билан алмаштирилади');
ok(V.findVin('TEXPASPORT AVTOMOTOTRANSPORT') === '', 'оддий сўз VIN деб олинмайди');

// 5б) Иловадаги техпаспорт ўқувчи (vdoc.js): VIN назорат рақами текширилади, хато ўқилгани ёзилмайди
{
  const vsrc = fs.readFileSync(path.join(root, 'vdoc.js'), 'utf8').replace(/^import \{remoteText\} from [^\n]+\n/m, 'const remoteText = async () => "";\n');
  fs.writeFileSync(path.join(tmp, 'vdoc.mjs'), vsrc);
  const VD = await import(pathToFileURL(path.join(tmp, 'vdoc.mjs')).href);
  ok(VD.vinCD('LGXCE4CB0N2000001') === V.vinCD('LGXCE4CB0N2000001'), 'илова ва бот VIN назорат рақамини бир хил ҳисоблайди');
  const okVin = mk('LGXCE4CB0N2000077');
  const r1 = VD.parseVehicleDoc(`TEXPASPORT\n01 A 777 AA\nVIN ${okVin}\nAAF 0000077`);
  ok(r1.vin === okVin && !r1.vinBad && r1.techpass === 'AAF 0000077', 'илова: тўғри VIN ва техпаспорт рақами олинди');
  const r2 = VD.parseVehicleDoc(`TEXPASPORT\n01 A 777 AA\nVIN ${cnBad}`);
  ok(!r2.vin && r2.vinBad, 'илова: битта белгиси хато хитой VIN ёзилмайди, «аниқ ўқилмади» дейилади');
  const r3 = VD.parseVehicleDoc(`TEXPASPORT\n01 A 777 AA\nVIN ${okVin}\nAA 123456`);
  ok(!r3.techpass, 'илова: нотўғри шаклдаги техпаспорт рақами олинмади');
}

// 6) Олдин ташланган ҳужжатлардан бўш жойларни тўлдириш (ҳайдовчилар): аввал фақат рўйхат, рақам қайтмайди
const cron = async (job) => { const r = await handler(new Request('https://x/', { method: 'POST', headers: { 'x-cron-secret': 'C' }, body: JSON.stringify(job) })); return await r.json(); };
T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'drivers');
T.rp_docs.push({ user_id: OUID, coll: 'drivers', id: 'rf1', data: { name: 'Toldirov Beshinchi', birth: '1993-04-09', pinfl: '123', license: 'AF 0000005', phone: '+998900000005' } });
T.rp_docs.push({ user_id: OUID, coll: 'drivers', id: 'rf2', data: { name: 'Boshqa Oltinchi', birth: '1988-01-01', home: 'Eski Manzil' } });
const iso = (m) => new Date(Date.UTC(2026, 11, 16, 8, m)).toISOString();
T.rp_ocrlog = [
  { id: 1, ts: iso(0), tg_id: STAFF, kind: 'driverdoc:lic', t2: lic('TOLDIROV', 'BESHINCHI', '09.04.1993', '30904930000055', 'AF 0000005'), t1: '' },
  { id: 2, ts: iso(1), tg_id: OWNER, kind: 'driverdoc:lic', t2: lic('NOMALUM', 'ODAM', '02.02.1980', '30202800000066', 'AF 0000066'), t1: '' },
  { id: 3, ts: iso(2), tg_id: OWNER, kind: 'driverdoc:lic', t2: lic('BOSHQA', 'OLTINCHI', '05.05.1975', '30505750000077', 'AF 0000077'), t1: '' },
];
const snap = JSON.stringify(T.rp_docs);
let rf = await cron({ job: 'refill' });
const r1 = rf.drivers?.find((x) => x.name === 'Toldirov Beshinchi');
ok(r1 && r1.fill.includes('прописка') && r1.fix.includes('ЖШШИР') && !r1.fill.includes('гувоҳнома рақами'), 'рўйхат: прописка бўш — тўлдирилади, хато ЖШШИР — алоҳида «тузатиш» рўйхатида, бор гувоҳнома тегилмайди');
ok(rf.unmatched === 1 && rf.conflict === 1 && !rf.drivers.some((x) => x.name === 'Boshqa Oltinchi'), 'бегона ҳужжат уланмади, туғилган санаси бошқа бўлса ҳеч нарса олинмади');
ok(!/\d{7,}/.test(JSON.stringify(rf)) && JSON.stringify(T.rp_docs) === snap, 'рўйхатда рақамлар йўқ ва базага ҳеч нарса ёзилмади');
rf = await cron({ job: 'refill', apply: true });
let t5 = T.rp_docs.find((r) => r.id === 'rf1').data;
ok(/Toshkent/i.test(t5.home || '') && t5.pinfl === '123' && t5.license === 'AF 0000005' && t5.phone === '+998900000005', '«ёз» буйруғи: фақат бўш жой тўлди, хато ЖШШИР рухсатсиз алмашмади, бошқа маълумот ўзгармади');
ok(T.rp_docs.find((r) => r.id === 'rf2').data.home === 'Eski Manzil', 'бошқа ҳайдовчининг маълумоти ўзгармади');
ok(!('lastBy' in t5), 'ким ўзгартирди: автоматик тўлдиришда исм ёзилмади (ҳеч ким ташламаган)');
await cron({ job: 'refill', apply: true, fix: true });
ok(T.rp_docs.find((r) => r.id === 'rf1').data.pinfl === '30904930000055', 'рухсат билан хато ЖШШИР тўғриси билан алмашди');

// 7) Олдин ташланган техпаспортлардан (rp-hook): VIN, двигател; хато VIN рухсатсиз алмашмайди
{
  let hsrc = hook.replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href)).replace(SAFE_RE, SAFE_FN);
  fs.writeFileSync(path.join(tmp, 'hook.ts'), hsrc);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'hook.ts')]);
  const prev = handler;
  await import(pathToFileURL(path.join(tmp, 'hook.js')).href);
  const hcron = async (job) => { const r = await handler(new Request('https://x/', { method: 'POST', headers: { 'x-cron-secret': 'C' }, body: JSON.stringify(job) })); return await r.json(); };
  const vinA = mk('LGXCE4CB0N2000011'), vinB = mk('LGXCE4CB0N2000022'), vinOld = cnBad;
  T.rp_docs.push({ user_id: OUID, coll: 'vehicles', id: 'va', data: { name: 'Byd Song', plate: '01 A 111 AA', year: '2023' } });
  T.rp_docs.push({ user_id: OUID, coll: 'vehicles', id: 'vb', data: { name: 'Byd Yuan', plate: '01 B 222 BB', vin: vinOld } });
  const front = (pl, v) => `TEXPASPORT\n${pl}\nVIN ${v}\n2. BYD SONG PLUS\n3. OQ\n4. SINOV EGA`;
  T.rp_ocrlog = [
    { id: 11, ts: iso(10), tg_id: STAFF, kind: 'techpass', t2: front('01 A 111 AA', vinA), t1: '' },
    { id: 12, ts: iso(12), tg_id: STAFF, kind: 'techback', t2: 'DVIGATEL\n14. ABC123456\n16. ELEKTR\nAAF 0000011', t1: '' },
    { id: 13, ts: iso(14), tg_id: OWNER, kind: 'techpass', t2: front('01 B 222 BB', vinB), t1: '' },
  ];
  const s0 = JSON.stringify(T.rp_docs);
  let hr = await hcron({ job: 'refill' });
  const ca = hr.cars?.find((x) => /111/.test(x.name)), cb = hr.cars?.find((x) => /222/.test(x.name));
  ok(ca && ca.fill.includes('VIN') && ca.fill.includes('двигател рақами') && !ca.fill.includes('йили'), 'машиналар рўйхати: бўш VIN ва двигател тўлдирилади, бор йил тегилмайди');
  ok(cb && cb.fix.includes('VIN') && !cb.fill.includes('VIN'), 'хато VIN алоҳида «тузатиш» рўйхатида');
  ok(JSON.stringify(T.rp_docs) === s0 && !/[A-Z0-9]{17}/.test(JSON.stringify(hr)), 'рўйхатда VIN йўқ ва базага ҳеч нарса ёзилмади');
  await hcron({ job: 'refill', apply: true });
  const va = T.rp_docs.find((r) => r.id === 'va').data, vb = T.rp_docs.find((r) => r.id === 'vb').data;
  ok(va.vin === vinA && va.engine === 'ABC123456' && va.year === '2023' && vb.vin === vinOld, '«ёз»: бўш жойлар тўлди, хато VIN рухсатсиз алмашмади');
  await hcron({ job: 'refill', apply: true, fix: true });
  ok(T.rp_docs.find((r) => r.id === 'vb').data.vin === vinB, 'рухсат билан хато VIN тўғриси билан алмашди');
  // техпаспорт рақами фақат тўғри шаклда (3 ҳарф + 7 рақам) олинади
  const vinC = mk('LGXCE4CB0N2000033'), vinD = mk('LGXCE4CB0N2000044');
  T.rp_docs.push({ user_id: OUID, coll: 'vehicles', id: 'vc', data: { name: 'Byd Han', plate: '01 C 333 CC', vin: vinC } });
  T.rp_docs.push({ user_id: OUID, coll: 'vehicles', id: 'vd', data: { name: 'Byd Tang', plate: '01 D 444 DD', vin: vinD } });
  T.rp_ocrlog = [
    { id: 21, ts: iso(20), tg_id: STAFF, kind: 'techback', t2: `DVIGATEL\nVIN ${vinC}\n14. ABC333333\n16. ELEKTR\nAB 123456`, t1: '' },
    { id: 22, ts: iso(22), tg_id: STAFF, kind: 'techback', t2: `DVIGATEL\nVIN ${vinD}\n14. ABC444444\n16. ELEKTR\nAAF 0000044`, t1: '' },
  ];
  hr = await hcron({ job: 'refill' });
  const cc = hr.cars?.find((x) => /333/.test(x.name)), cdd = hr.cars?.find((x) => /444/.test(x.name));
  ok((cc?.fill || []).includes('двигател рақами') && !(cc?.fill || []).includes('техпаспорт рақами') && !(cc?.fix || []).includes('техпаспорт рақами'), 'нотўғри шаклдаги техпаспорт рақами (2 ҳарф + 6 рақам) олинмади');
  ok((cdd?.fill || []).includes('техпаспорт рақами'), 'тўғри шаклдаги техпаспорт рақами олинди');
  // гуруҳ мавзуси: техпаспорт ташланса мавзу машинага уланади, кейинги файллар ўша машинага сақланади, гуруҳга ҳеч нарса ёзилмайди
  const vinE = mk('LGXCE4CB0N2000055');
  OCR = front('01 E 555 EE', vinE);
  let gs = await call(gphoto(STAFF, 77));
  const ve = T.rp_docs.find((r) => r.coll === 'vehicles' && /555/.test(r.data.plate || ''));
  ok(toGroup(gs).length === 0 && !!ve, 'гуруҳ: техпаспортдан машина очилди, гуруҳга ҳеч нарса ёзилмади');
  ok(ve?.data?.lastBy === 'Test Xodim' && +ve?.data?.lastAt > 0, 'ким ўзгартирди: машина карточкасига ташлаган ходимнинг исми ёзилди');
  ok(T.rp_config.find((r) => r.key === `topic:${GRP}:77`)?.value === ve?.id, 'гуруҳ: мавзу шу машинага уланди');
  const nDocs = () => T.rp_docs.filter((r) => r.coll === 'documents' && r.data.link === 'v:' + ve?.id).length;
  const before = nDocs();
  OCR = 'SALOM DUNYO';
  gs = await call(gphoto(STAFF, 77));
  ok(nDocs() === before + 1 && gs.filter((x) => x.m === 'sendMessage').length === 0 && forwarded === 0, 'гуруҳ: мавзуга ташланган бошқа файл ўша машинага сақланди, ҳеч кимга хабар йўқ');
  for (const r of T.rp_docs) if (r.coll === 'documents' && r.data.link === 'v:' + ve?.id && /^Ҳужжат/.test(r.data.name || '')) r.data.void = true; // бир хил сохта файл қайта сақланиши учун
  gs = await call(gphoto(STAFF, 0, 'sugurta 555'));
  ok(nDocs() === before + 2 && toGroup(gs).length === 0, 'гуруҳ: изоҳдаги рақам бўйича машинага сақланди');
  gs = await call(gphoto(STAFF, 0));
  ok(toGroup(gs).length === 0 && forwarded === 0 && gs.some((x) => x.m === 'sendMessage' && String(x.chat_id) === STAFF && /сақланмади/.test(x.text || '')), 'гуруҳ: машинаси топилмаса ҳеч нарса ёзилмади, ташлаган ходимга шахсий хабар келди');
  OCR = front('01 F 666 FF', mk('LGXCE4CB0N2000066'));
  const ps = await call(photo(OWNER));
  ok(ps.some((x) => x.m === 'sendMessage' && /📨 Юборган: Test Ega/.test(x.text || '')), 'шахсий чатда: эганинг исми ёзилди');
  // 27.12 (эга: «Сўрасин»): бор машинанинг ранги бошқача ўқилса, ўзи алмашмайди, сўралади. Бўш жой ўзи тўлади
  const vf = () => T.rp_docs.find((r) => r.coll === 'vehicles' && /666/.test(r.data.plate || '')).data;
  vf().color = 'Oq'; const c0 = vf().color; delete vf().owner;
  OCR = front('01 F 666 FF', mk('LGXCE4CB0N2000066')).replace('3. OQ', '3. QORA');
  let ss = await call(photo(OWNER)), qq = ss.find((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
  ok(c0 && vf().color === c0 && qq && String(qq.chat_id) === OWNER && /Ранги: .+ → <b>/.test(qq.text) && !/Эгаси/.test(qq.text), 'техпаспорт: бор ранг ўзи алмашмади, сўралди: ' + (qq?.text || '').slice(0, 120));
  ok(!!vf().owner, 'бўш жой (эгаси) сўралмасдан тўлдирилди');
  ss = await call(press(OWNER, qq.reply_markup.inline_keyboard[0][0].callback_data));
  ok(vf().color !== c0 && vf().history?.at(-1)?.before?.color === c0, '«Ҳа»: янги ранг ёзилди, эскиси тарихда');
  // гуруҳдан: савол гуруҳга эмас, ташлаган ходимга шахсий чатда
  const ve2 = () => T.rp_docs.find((r) => r.coll === 'vehicles' && /555/.test(r.data.plate || '')).data; ve2().color = 'Oq'; const e0 = ve2().color;
  OCR = front('01 E 555 EE', vinE).replace('3. OQ', '3. QIZIL');
  gs = await call(gphoto(STAFF, 77));
  qq = gs.find((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
  ok(toGroup(gs).length === 0 && qq && String(qq.chat_id) === STAFF && ve2().color === e0, 'гуруҳ: ранг ўзи алмашмади, савол ташлаган ходимга шахсий чатда, гуруҳга ҳеч нарса ёзилмади');
  // 48B flagged real car path: preserve equal-length different bytes, verify metadata.
  T.rp_config.push({key:'bot_docstore_draft',value:'draft'});
  OCR='SALOM YANGI HUJJAT';fileBytes=new Uint8Array([61,62,63,64]);
  const nd=()=>docs('documents').filter(r=>r.data.link==='v:'+ve.id&&!r.data.void&&r.data.sha256);
  const bp=nd().length;await call(gphoto(STAFF,77));ok(nd().length===bp+1&&storedBytes.has(OUID+'/'+nd().at(-1).data.asset),'48B actual vehicle file verified by stored bytes and row');
  fileBytes=new Uint8Array([71,72,73,74]);await call(gphoto(STAFF,77));ok(nd().length===bp+2,'48B car equal-size file kept separately');
  await call(gphoto(STAFF,77));ok(nd().length===bp+2,'48B car exact repeat not duplicated');
  T.rp_config.find(r=>r.key==='bot_docstore_draft').value='off';
  fileBytes=new Uint8Array([1,2,3,4]);handler = prev;
}

fs.rmSync(tmp, { recursive: true, force: true });
// 48A: actual upstream webhook, before queue/OCR. SQL authorization/dedupe tested separately.
T.rp_config.push({key:'bot_notice_ingress_draft',value:'draft'});
let ings=photo(STAFF,'260 лицензия 1234567890123456'); ings.message.message_id=800;
ingressEvents.length=0; await call(ings);
ok(ingressRPC.at(-1)?.p_kind==='license' && ingressRPC.at(-1)?.p_plate_hint==='260' && !JSON.stringify(ingressRPC.at(-1)).includes('1234567890123456'),'48 ingress caption type and verified candidate only; no raw caption');
ok(ingressEvents[0]==='ingress','48 ingress ahead of OCR or downstream route');
await call(ings); ok(ingressSeen.size===1,'48 duplicate update stable actor/message key');
ings=photo(STAFF,'260 лицензия суғурта 509'); ings.message.message_id=801; await call(ings);
ok(ingressRPC.at(-1)?.p_kind==='file' && ingressRPC.at(-1)?.p_plate_hint==='','48 ambiguous type and car not guessed');
ings=photo(STAFF,'260 тилхат'); ings.message.message_id=802; await call(ings);
ok(ingressRPC.at(-1)?.p_kind==='tilxat','48 explicit handwritten tilxat classification hint');
const before48=ingressRPC.length; await call(gphoto(STAFF,2,'260 лицензия'));
ok(ingressRPC.length===before48,'48 no notification ingress from other chats');
T.rp_config.find(r=>r.key==='bot_notice_ingress_draft').value='off';
ings=photo(STAFF,'260 ишончнома');ings.message.message_id=803;await call(ings);
ok(ingressRPC.length===before48,'48 disabled preserves existing route');
// 48B: actual driver file route with new storage flag, verified row or accurate failure.
T.rp_config.find(r=>r.key==='bot_docstore_draft').value='draft';T.rp_config.push({key:'bot_docnotice_draft',value:'draft'});
OCR=PASS.replace('TESTOV','SAFESTOREOV').replace('ALI','HASAN').replace('AA0000001','AA0000999').replace('30102900000011','30102900000099');
fileBytes=new Uint8Array([31,32,33,34]);
let z48=await call(photo(STAFF,'ҳайдовчи паспорт'));
let nd48=docs('drivers').find(r=>r.data.name.includes('Safestoreov')||r.data.name.toUpperCase().includes('SAFESTOREOV'));
if(nd48){const dl=()=>docs('documents').filter(r=>r.data.link==='d:'+nd48.id&&!r.data.void); const base48=dl().length;
 ok(dl().some(r=>r.data.sha256&&storedBytes.has(OUID+'/'+r.data.asset)),'48B actual driver file verified by bytes+row');
 ok(documentRPC.at(-1)?.p_actor===STAFF&&documentRPC.at(-1)?.p_link==='d:'+nd48.id&&documentRPC.at(-1)?.p_result==='new'&&!JSON.stringify(documentRPC.at(-1)).includes('passport'),'48B verified driver card result queues safe notice');
 fileBytes=new Uint8Array([41,42,43,44]);z48=await call(photo(STAFF,'ҳайдовчи паспорт'));ok(dl().length===base48+1,'48B same size different file preserved');
 z48=await call(photo(STAFF,'ҳайдовчи паспорт'));ok(dl().length===base48+1,'48B exact content retry not duplicated');
 const nrpc=documentRPC.length;docWriteFail=true;fileBytes=new Uint8Array([51,52,53,54]);z48=await call(photo(STAFF,'ҳайдовчи паспорт'));docWriteFail=false;
 ok(dl().length===base48+1 && /ҳужжат файли сақланмади/i.test(say(z48)),'48B failed row no false saved message');
 ok(documentRPC.length===nrpc,'48B failed row no observer success');
}else ok(false,'48B synthetic driver route resolved');
if(nd48){const old=nd48.data; T.rp_docs.push({user_id:OUID,coll:'drivers',id:'duplicate-test-name',data:{name:old.name,passport:'ZZ9999999'}}); const all0=docs('documents').length; OCR=OCR.replace('AA0000999','AA0000888').replace('30102900000099','30102900000088');fileBytes=new Uint8Array([81,82,83,84]);const q48=await call(photo(STAFF,'ҳайдовчи паспорт'));ok(docs('documents').length===all0&&/Автоматик боғланмади/.test(say(q48)),'48B ambiguous name no guessed association');}
// 48C actual private staff saveDriver path uses atomic insert RPC, no flag/actor fallback on failed create.
T.rp_config.push({key:'bot_driver_notice_draft',value:'draft'},{key:'receipt_approvers',value:STAFF+',2001'});
OCR=PASS.replace('TESTOV','NEWNOTICEOV').replace('ALI','UMID').replace('AA0000001','AA0000761').replace('30102900000011','30102900000761');
fileBytes=new Uint8Array([91,92,93,94]);const n48c=docs('drivers').length;
let x48c=await call(photo(STAFF,'ҳайдовчи паспорт'));
ok(driverRPC.length===1&&driverRPC[0].p_actor===STAFF&&driverRPC[0].p_uid===OUID&&driverRPC[0].p_mid>0&&docs('drivers').length===n48c+1,'48C private staff new driver uses atomic RPC');
ok(/Янги ҳайдовчи қўшилди/.test(say(x48c)),'48C only verified insert reports new');
await call(photo(STAFF,'ҳайдовчи паспорт'));ok(driverRPC.length===1&&docs('drivers').length===n48c+1,'48C repeated existing driver does not create new notice');
OCR=PASS.replace('TESTOV','NEWFAILOV').replace('ALI','JASUR').replace('AA0000001','AA0000762').replace('30102900000011','30102900000762');
driverCreateFail=true;fileBytes=new Uint8Array([95,96,97,98]);x48c=await call(photo(STAFF,'ҳайдовчи паспорт'));driverCreateFail=false;
ok(driverRPC.length===2&&docs('drivers').length===n48c+1&&!/Янги ҳайдовчи қўшилди/.test(say(x48c)),'48C rejected insert cannot fall back to overwrite or false success');
T.rp_config.find(r=>r.key==='bot_driver_notice_draft').value='off';
OCR=PASS.replace('TESTOV','NEWOFFOV').replace('ALI','JASUR').replace('AA0000001','AA0000763').replace('30102900000011','30102900000763');
fileBytes=new Uint8Array([95,96,97,99]);await call(photo(STAFF,'ҳайдовчи паспорт'));
ok(driverRPC.length===2&&docs('drivers').length===n48c+2,'48C flag off old driver path preserved');
// Қабул текшируви (01.01.2027): «bot_docstore_draft» ўчиқ бўлса, туғилган сана ёки ЖШШИР карточкадагидан бошқа ҳужжат ҳам жонли ботдагидек сақланади ва огоҳлантирилади.
{
  const flag = T.rp_config.find((r) => r.key === 'bot_docstore_draft'), put = (id, name, no) => T.rp_docs.push({ user_id: OUID, coll: 'drivers', id, data: { name, birth: '1985-03-04', passport: no, phone: '' } });
  const text = (sur, no) => PASS.replace('TESTOV', sur).replace('VALIYEVICH', '').replace('AA0000001', no).replace('30102900000011', '30102900000' + no.slice(-3));
  const of = (id) => docs('documents').filter((r) => r.data.link === 'd:' + id && !r.data.void), card = (id) => docs('drivers').find((r) => r.id === id).data;
  flag.value = 'off'; put('dal1', 'Begonov Ali', 'AA0000551'); OCR = text('BEGONOV', 'AA0000551'); fileBytes = new Uint8Array([11, 12, 13, 14, 15]);
  const up0 = uploads.length, a = say(await call(photo(STAFF, 'ҳайдовчи паспорт')));
  ok(of('dal1').length === 1 && uploads.length === up0 + 1, 'калит ўчиқ: туғилган санаси бошқа ҳужжат расми йўқолмайди, карточкага сақланади');
  ok(/Ҳайдовчи ҳужжати ўқилди/.test(a) && /бошқа одамники бўлиши мумкин/.test(a), 'калит ўчиқ: сақланди, лекин «бошқа одамники бўлиши мумкин» деб огоҳлантирди');
  ok(card('dal1').birth === '1985-03-04' && card('dal1').passport === 'AA0000551' && card('dal1').passportUntil === '2030-06-04', 'калит ўчиқ: бор туғилган сана алмашмайди, бўш муддат жонлидагидек тўлади');
  flag.value = 'draft'; put('dal2', 'Yotov Ali', 'AA0000552'); OCR = text('YOTOV', 'AA0000552'); fileBytes = new Uint8Array([21, 22, 23, 24, 25]);
  const was = JSON.stringify(card('dal2')), b = say(await call(photo(STAFF, 'ҳайдовчи паспорт')));
  ok(!of('dal2').length && JSON.stringify(card('dal2')) === was && /Ҳужжат боғланмади/.test(b), 'калит ёқиқ: бундай ҳужжат ўзи боғланмайди, карточка ўзгармайди');
  flag.value = 'off';
}
await import('./docstore.mjs');
console.log(fails ? `\n${fails} та муаммо` : '\nҲаммаси ўтди');
process.exit(fails ? 1 : 0);
