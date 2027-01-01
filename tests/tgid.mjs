// 43-иш (docs/BOT-PLAN.md 3.1–3.4): йўналтирилган чекдан ҳайдовчини Telegram ID орқали таниш, боғлаш, тузатиш, тарих ва операция санасидаги машина.
// Ботнинг ҳақиқий коди сохта база, сохта Telegram ва сохта OCR билан ишлайди. Ҳамма исм, рақам, ID ва чек ўйлаб топилган.
// Ишга тушириш: node tests/tgid.mjs. Базадаги функция (rp_driver_tg_set) ҳақиқий PostgreSQL'да: bash tests/tgid-sql.sh
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, n = 0; const ok = (c, t) => { n++; console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
function build() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rptg-')), fn = path.join(root, 'supabase', 'functions', 'rp-bot');
  const src = inlineTs(fs.readFileSync(path.join(fn, 'index.ts'), 'utf8')).replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt)\.js"/g, (_m, x) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', x + '.js')).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '')
    .replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, x) => (x ? 'const {' + x + '} = globalThis.__safe;' : '')) + '\nglobalThis.__p={originOf,rentAt,driversOn,saidOf,driverDebt,loadUser,choiceRentProjection,rdailyNow,rentPayment,rtotal};';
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
    rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true, note: 'Эга' }, { tg_id: MA, role: 'user', shared: true, can_approve: true, note: 'Синов Иш юритувчи' }, { tg_id: MZ, role: 'user', shared: true, can_approve: true, note: 'Синов Манзул' }, { tg_id: BEK, role: 'user', shared: true, can_approve: true, note: 'Синов Инвестор' }],
    rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'receipt_approvers', value: `${MA}, ${MZ}` }, ...(mode ? [{ key: 'bot_fwd', value: mode }] : [])],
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
    n.status="sending";return {data:{id:n.id,user:OUID,recipient:n.to,message:n.message,claim:"c-"+n.id,event:n.event},error:null};
  }
  if(name==="rp_notice_observer")return {data:a.p_tg===OWNER||a.p_tg===BEK,error:null};
  if(name==="rp_notice_finish") {
    const n=T.noticeQueue.find(x=>x.id===a.p_id);
    if(!n||n.status!=="sending"||a.p_claim!=="c-"+n.id)return {data:false,error:null};
    n.status=a.p_outcome;n.msg=a.p_msg;n.retry=a.p_retry;return {data:true,error:null};
  }
  if(name==="rp_choice_review"||name==="rp_choice_resend_review") {
    const r=T.rp_receipts.find(x=>x.id===a.p_receipt), deny=()=>({data:{ok:false},error:null});
    if(!r||![MA,MZ].includes(a.p_actor)||!["pending","error","rejected"].includes(r.status)||!((r.contract_id||"").startsWith("payout:")||(r.status==="rejected"&&r.flags.choiceDraft))||Number(r.flags.choiceRev||0)!==a.p_rev||r.flags.auto||r.flags.choiceLedger||T.rp_docs.some(d=>d.data.receipt===r.id))return deny();
    if(name==="rp_choice_resend_review"&&![OWNER,MA,MZ].includes(String(r.flags.noticeSubmitter||r.chat_id)))return deny();
    const f=r.flags;r.flags={...f,choiceKind:"",choiceTarget:"",choiceDraft:true,textFlow:T.rp_config.some(x=>x.key==="bot_choice_text_draft"&&x.value==="draft"),choiceRev:a.p_rev+1,reviewHistory:[...(f.reviewHistory||[]),{status:r.status,decided_by:r.decided_by,contract:r.contract_id}],kind:"bsh",what:"Тоифа танланмаган"};r.status="pending";r.contract_id="choice:";r.decided_at=null;r.decided_by=null;return {data:{ok:true},error:null};
  }
  if(name==="rp_choice_commit") {
    const r=T.rp_receipts.find(x=>x.id===a.p_receipt), reject=code=>({data:{ok:false,code},error:null});
    if(!r || ![MA,MZ].includes(a.p_actor))return reject("forbidden");
    if(r.status==="approved")return {data:{ok:true,code:"already"},error:null};
    if(r.status!=="pending" || r.flags.choiceRev!==a.p_rev)return reject("stale");
    const k=r.flags.choiceKind, id=(k==="rent"||k==="home"?"rc_":k==="payout"?"po_":"cx_")+r.id;
    if(k==="rent"&&T.rp_config.some(x=>x.key==="bot_choice_text_only_draft"&&x.value==="draft")&&r.origin_type==="user"&&r.origin_tg&&!r.flags.choiceAuto&&!r.flags.choiceLinked){
      const driver=T.rp_docs.find(d=>d.coll==="rentals"&&d.id===r.flags.choiceTarget)?.data.driver, existing=T.rp_driver_tg.find(x=>x.tg_id===r.origin_tg&&!x.unlinked_at);
      if(existing&&existing.driver!==driver)return reject("link_conflict");
      if(!existing)T.rp_driver_tg.push({user_id:OUID,tg_id:r.origin_tg,driver,unlinked_at:null});
      r.flags.choiceLinked=true;r.flags.choiceAuto=true;
    }
    doc(k==="payout"?"payouts":"ops",id,{amount:r.amount,receipt:r.id,txn:r.txn,kind:k==="expense"?"out":"in",payer:r.flags.choicePayer,rental:k==="rent"?r.flags.choiceTarget:undefined,date:r.paid_date,investor:k==="payout"?r.flags.choiceTarget:undefined,to:r.flags.choiceRecipient,reason:r.flags.choicePurpose,instruction:r.flags.choiceInstruction});
    if(k==="home"){const c=T.rp_docs.find(d=>d.coll==="contracts"&&d.id===r.flags.choiceTarget);const o=T.rp_docs.at(-1);Object.assign(o.data,{contract:c.id,property:c.data.property,type:"Ижара",usdRate:r.flags.choiceHomeRate,usd:Math.round(r.amount*100/r.flags.choiceHomeRate)/100});r.contract_id="c:"+c.id;}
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
let failHomeRate=false;
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('cbu.uz'))return Response.json(failHomeRate?[]:[{Rate:12000}]);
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
const { originOf, rentAt, driversOn, saidOf } = globalThis.__p;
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
const last = () => T.rp_receipts[T.rp_receipts.length - 1], links = () => T.rp_driver_tg.filter((x) => !x.unlinked_at);
const cap = (x) => String(x.caption || ''), says = (s) => s.filter((x) => x.m === 'sendMessage').map((x) => x.text).join('\n');
const linkD1 = async (tgId = '7001') => { let c = card(await fwd(click(), user(tgId))); c = card(await press(c, /260/)); return card(await press(c, /Ҳа, боғла/)); };

// ---- 0) калит ўчиқ: ҳеч нарса ўзгармайди
reset(''); let s = await fwd(click(), user('7001'));
ok(/Инвестор/.test(says(s)) && last().contract_id.startsWith('payout:') && last().origin_tg === undefined && !last().flags.fwd, 'калит ўчиқ: йўналтирилган чек аввалги инвестор карточкасига боради');
reset(); s = await fwd(click(), null); ok(last().contract_id.startsWith('payout:') && !last().flags.fwd, 'ўзи юборган (йўналтирилмаган) чек аввалгидек');
s = await fwd(click(), user('7001'), { from: BEK }); ok(last().contract_id.startsWith('payout:'), 'approvers режимида Бекзод йўналтирса, аввалги йўл');

// ---- 1) биринчи чек: боғлаш
reset(); s = await fwd(click({ sum: '300 000' }), user('7001', 'Taksi Aka')); let c = card(s);
ok(c.m === 'sendPhoto' && String(c.chat_id) === MA && /ҳали танилмаган/.test(cap(c)) && /Taksi Aka/.test(cap(c)) && /300 000 сўм/.test(cap(c)), 'биринчи чек: расми билан савол, Telegram исми ва сумма кўринади');
ok(['260', '821'].every((x) => btn(c, new RegExp(x))) && !btn(c, /509|056/), 'фақат ҳозир ижарадаги машиналар: 260 ва 821');
ok(last().contract_id === 'fwd:' && last().origin_tg === '7001' && last().origin_type === 'user' && last().status === 'pending' && uploads.length > 0, 'чек саволдан олдин сақланди');
ok(!btn(c, /Тасдиқлаш/), 'ҳайдовчи танланмагунча «Тасдиқлаш» йўқ');
s = await press(c, `rc:ok:${last().id}`); ok(ops().length === 0 && last().status === 'pending' && /ўзгарган/.test(alert(s)), 'қўлда ясалган «қабул» буйруғи ҳам пул ёзмайди');
c = card(await press(c, /260/)); ok(/Birinchi Sinov/.test(cap(c)) && /Шу одамнинг Telegram/.test(cap(c)) && links().length === 0, '260 босилди: ҳайдовчиси кўрсатилди, ҳали боғланмади');
c = card(await press(c, /Ҳа, боғла/));
ok(links().length === 1 && links()[0].driver === 'd1' && links()[0].linked_by === MA && links()[0].tg_name === 'Taksi Aka' && links()[0].receipt === last().id, '«Ҳа, боғла»: аккаунт ҳайдовчига боғланди (машинага эмас), ким ва қайси чек орқали экани ёзилди');
ok(last().contract_id === 'r:r260' && /Машина: <b>260<\/b>/.test(cap(c)) && /Birinchi Sinov/.test(cap(c)) && /Telegram орқали/.test(cap(c)) && /банк тасдиғи эмас/.test(cap(c)), 'тайёр карточка: ҳайдовчи, 260, огоҳлантириш');
ok(ops().length === 0, 'тасдиқланмагунча пул ёзилмайди');
s = await press(c, /Тасдиқлаш/); ok(ops().length === 1 && ops()[0].data.amount === 300000 && ops()[0].data.rental === 'r260' && ops()[0].data.vehicle === 'v260' && ops()[0].data.date === iso(0) && last().status === 'approved' && last().decided_by === MA, 'тасдиқланди: 300 000 ижарага бир марта ёзилди');
await press(c, /Тасдиқлаш/); await press(c, /Тасдиқлаш/, MZ); ok(ops().length === 1, 'икки марта ва Manzul ҳам босса: битта ёзув');

// ---- 2) кейинги чек: савол йўқ
s = await fwd(click({ sum: '150 000', t: '09:10' }), user('7001')); c = card(s);
ok(btn(c, /Тасдиқлаш/) && /Telegram орқали танилди/.test(cap(c)) && last().contract_id === 'r:r260', 'кейинги чек: ҳайдовчи ва машина ўзи топилди, савол йўқ');
s = await press(c, /Тасдиқлаш/, BEK); ok(ops().length === 1 && /Муҳаммадали/.test(alert(s)), 'Бекзод босса: рад, пул ёзилмади');
await press(c, /Тасдиқлаш/, OWNER); ok(ops().length === 1, 'эга босса ҳам пул ёзилмади');
await press(c, /Тасдиқлаш/, MZ); ok(ops().length === 2, 'Manzul тасдиқлай олади');

// ---- 3) фақат шу чек учун
reset(); c = card(await fwd(click(), user('7001'))); c = card(await press(c, /260/)); c = card(await press(c, /Фақат шу чек/));
ok(links().length === 0 && last().contract_id === 'r:r260' && /сиз танладингиз/.test(cap(c)), '«Фақат шу чек учун»: боғланмади, карточка чиқди');
c = card(await fwd(click({ t: '10:00' }), user('7001'))); ok(/ҳали танилмаган/.test(cap(c)), 'кейинги чекда яна сўралади');

// ---- 4) бир йўла 5 та чек: битта савол
reset(); const S = []; for (let i = 0; i < 5; i++) S.push(await fwd(click({ sum: `${100 + i} 000`, t: `1${i}:00` }), user('7001')));
ok(S.filter((x) => /танилмаган/.test(cap(card(x)))).length === 1 && S.slice(1).every((x) => /Яна бир чек сақланди/.test(says(x))) && T.rp_receipts.length === 5, '5 та чек: савол битта, бештаси ҳам сақланди');
c = card(await press(card(S[0]), /260/)); s = await press(c, /Ҳа, боғла/);
ok(T.rp_receipts.every((r) => r.contract_id === 'r:r260') && s.filter((x) => x.m === 'sendPhoto').length === 4 && new Set(s.filter((x) => /sendPhoto|editMessageCaption/.test(x.m)).map((x) => /(\d{3} 000) сўм/.exec(cap(x))[1])).size === 5, 'битта жавоб ҳаммасига: 5 та тайёр карточка, ҳар бирида ўз суммаси');
reset(); const S2 = []; for (let i = 0; i < 3; i++) S2.push(await fwd(click({ sum: `${100 + i} 000`, t: `1${i}:00` }), user('7001')));
c = card(await press(card(S2[0]), /260/)); s = await press(c, /Фақат шу чек/); ok(s.some((x) => x.m === 'sendPhoto' && /101 000/.test(cap(x)) && /танилмаган/.test(cap(x))), '«фақат шу чек»: навбатдагиси ўз саволи билан чиқди');
s = await press(card(s), /Бекор қилиш/); ok(s.some((x) => x.m === 'sendPhoto' && /102 000/.test(cap(x))) && ops().length === 0, 'бекор қилинса ҳам навбатдагиси йўқолмайди');
reset(); { const A = [0, 1, 2, 3].map((i) => upd('P' + i, click({ sum: `${200 + i} 000`, t: `1${i}:30` }), user('7001'))); sent = []; await Promise.all(A.map((x) => handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(x) })))); const Q = sent.filter((x) => x.m === 'sendPhoto'); ok(Q.length >= 1 && T.rp_receipts.length === 4, 'бир вақтда келган 4 та: ҳаммаси сақланди, савол бор'); c = card(await press(Q[0], /260/)); await press(c, /Ҳа, боғла/); ok(T.rp_receipts.every((r) => r.contract_id === 'r:r260'), 'бир вақтда келганларнинг ҳаммаси ечилди'); }

// ---- 5) жўнатувчи ноаниқ
for (const [nm, o, re] of [['яширилган', { type: 'hidden_user', sender_user_name: 'Birinchi Sinov' }, /яширилган/], ['бот', { type: 'user', sender_user: { id: 777000777, is_bot: true, first_name: 'Bank Bot' } }, /бот юборган/], ['канал', { type: 'channel', chat: { id: -100, title: 'Kanal' } }, /каналдан/], ['ходимнинг ўзи', user(MA), /ходимимиз/], ['гуруҳ', { type: 'chat', sender_chat: { title: 'Guruh' } }, /гуруҳдан/]]) {
  reset(); c = card(await fwd(click(), o)); const a1 = re.test(cap(c)) && /Қайси машинанинг/.test(cap(c)) && last().origin_tg === null;
  c = card(await press(c, /260/)); const a2 = !btn(c, /боғла/i) && btn(c, /Ҳа, шу ҳайдовчи/);
  c = card(await press(c, /Ҳа, шу ҳайдовчи/)); ok(a1 && a2 && links().length === 0 && T.rp_driver_tg.length === 0 && last().contract_id === 'r:r260' && btn(c, /Тасдиқлаш/), `${nm}: сўради, ҳеч ким боғланмади, чек ёзишга тайёр`);
}
reset(); c = card(await fwd(click(), { type: 'yangi_tur' })); ok(/яширилган/.test(cap(c)) && last().origin_tg === null, 'Telegram номаълум тур юборса: тахмин қилинмайди');

// ---- 6) боғланишни тузатиш, узиш, тарих
reset(); c = await linkD1(); await press(c, /Тасдиқлаш/); const old = ops()[0].data.rental;
c = card(await fwd(click({ t: '11:00' }), user('7001'))); const c2 = card(await fwd(click({ t: '12:00' }), user('7001')));
c = card(await press(c, /Бошқа ҳайдовчи/)); ok(/Боғланиш тарихи/.test(cap(c)) && /Birinchi Sinov/.test(cap(c)) && /Синов Иш юритувчи/.test(cap(c)), 'тарих: кимга, қачон, ким боғлагани кўринади');
c = card(await press(c, /821/)); ok(/Ikkinchi Sinov/.test(cap(c)) && /ҳозир <b>Birinchi Sinov<\/b>/.test(cap(c)) && btn(c, /Боғланишни ўзгартириш/) && btn(c, /Фақат шу чек/), 'бошқа машина танланса: фақат шу чекми ёки боғланиш ҳамми, сўрайди');
const stale = c; c = card(await press(c, /Боғланишни ўзгартириш/));
ok(links().length === 1 && links()[0].driver === 'd2' && T.rp_driver_tg.length === 2 && T.rp_driver_tg[0].unlinked_by === MA, 'боғланиш ўзгарди, эскиси тарихда қолди');
ok(T.rp_receipts.filter((r) => r.status === 'pending').every((r) => r.contract_id === 'r:r821') && ops()[0].data.rental === old, 'кутаётган чеклари янги ҳайдовчига ўтди, тасдиқланган тўлов ўзгармади');
s = await press(c2, /Тасдиқлаш/); ok(ops().length === 1 && /ўзгарган/.test(alert(s)) && /Ikkinchi/.test(cap(card(s))), 'эски карточкадаги «Тасдиқлаш» ўтмайди, янгиланган карточка чиқади');
s = await press(stale, /Боғланишни ўзгартириш/); ok(T.rp_driver_tg.length === 2, 'эскирган тугма боғланишни иккинчи марта ўзгартирмайди');
c = card(await press(c, /Бошқа ҳайдовчи/)); c = card(await press(c, /узиш/)); ok(links().length === 0 && T.rp_driver_tg.length === 2 && /ҳеч кимга боғланмаган/.test(cap(c)) && !btn(c, /узиш/), 'боғланиш узилди, тарихи ўчмади');
s = await press(c, /821/, BEK); ok(/Муҳаммадали/.test(alert(s)) && links().length === 0, 'ҳуқуқсиз одам боғлай олмайди');
reset(); await linkD1('7001'); await linkD1('7002'); ok(links().length === 2 && links().every((x) => x.driver === 'd1'), 'битта ҳайдовчига иккинчи аккаунт (оила аъзоси) ҳам боғланади');
reset(); await linkD1(); T.rp_docs.find((d) => d.id === 'd1').data.void = true; c = card(await fwd(click({ t: '13:00' }), user('7001'))); ok(/рўйхатдан ўчирилган/.test(cap(c)) && last().contract_id === 'fwd:', 'боғланган ҳайдовчи ўчирилган бўлса: сўрайди');

// ---- 7) машина алмаштириш: пул эски машинага тушмайди
const linkD2 = async () => { let x = card(await fwd(click({ t: '06:00' }), user('7022'))); x = card(await press(x, /821/)); return card(await press(x, /Ҳа, боғла/)); };
reset(); await linkD2(); c = card(await fwd(click({ d: iso(3), t: '09:00' }), user('7022'))); ok(last().contract_id === 'r:r821', 'алмашгандан кейинги чек: янги машина 821');
c = card(await fwd(click({ d: iso(25), t: '09:00' }), user('7022'))); ok(last().contract_id === 'r:r509' && /509/.test(cap(c)), 'эски даврдаги санали чек: ўша кунги машина 509');
c = card(await fwd(click({ d: iso(10), t: '09:00' }), user('7022'))); ok(last().contract_id === 'fwd:' && /машина алмашган/.test(cap(c)) && btn(c, /509/) && btn(c, /821/) && !btn(c, /Тасдиқлаш/), 'алмашган куннинг ўзи: иккаласи тугма, бот ўзи танламайди');
c = card(await press(c, /509/)); ok(last().contract_id === 'r:r509' && btn(c, /Тасдиқлаш/), 'алмашган кун: танлангани ёзилади');
reset(); T.rp_docs.find((d) => d.id === 'p_r509').data.amount = 2800000; await linkD2(); c = card(await fwd(click({ t: '09:30' }), user('7022')));
ok(last().contract_id === 'r:r821' && /Эски машинада қарзи бор: 509, 200 000/.test(cap(c)) && btn(c, /Эски машина қарзига/), 'эски машинада қарз қолса: янгисига таклиф, эскиси учун тугма');
c = card(await press(c, /Эски машина қарзига/)); ok(last().contract_id === 'r:r509' && btn(c, /821/), 'эски қарзга фақат одам босса ўтади, қайтиш тугмаси бор');
await press(c, /Тасдиқлаш/); ok(ops()[0].data.rental === 'r509' && ops()[0].data.vehicle === 'v509', 'эски машина қарзига ёзилди');

// ---- 8) ижараси йўқ сана ва ўша машинада янги давр
reset(); c = card(await fwd(click(), user('7033'))); c = card(await press(c, /Бошқа машиналар/)); ok(btn(c, /056/) && btn(c, /509/), '«Бошқа машиналар»: бўш турганлари ҳам');
c = card(await press(c, /056/)); ok(/Uchinchi Sinov/.test(cap(c)), 'топширилган машинанинг охирги ҳайдовчиси'); c = card(await press(c, /Ҳа, боғла/)); ok(last().contract_id === 'r:r056' && /бу ижара очиқ эмас/.test(cap(c)), 'ижараси тугаган: одам танлаган, карточкада огоҳлантириш');
c = card(await fwd(click({ t: '14:00' }), user('7033'))); ok(last().contract_id === 'fwd:' && /ижараси йўқ эди/.test(cap(c)) && btn(c, /056/), 'кейинги чекида ижараси йўқ: охиргисини кўрсатиб сўрайди');
reset(); T.rp_docs.find((d) => d.id === 'r260').data.end = iso(5); doc('rentals', 'r260b', { vehicle: 'v260', driver: 'd1', tenant: 'Birinchi Sinov', from: iso(5), daily: 100000, offDays: 0 }); T.rp_docs.find((d) => d.id === 'p_r260').data.amount = 1400000;
c = await linkD1(); c = card(await fwd(click({ d: iso(5), t: '15:00' }), user('7001'))); ok(last().contract_id === 'r:r260b' && /олдинги даврида қарзи бор: 100 000/.test(cap(c)), 'ўша машинада янги давр: саволсиз янгиси олинади, олдинги қарз айтилади');

// ---- 9) санаси ёки суммаси ўқилмаган
reset(); await linkD1(); c = card(await fwd(click({ d: '', t: '' }), user('7001'))); ok(/қайси куни қилинган/.test(cap(c)) && !btn(c, /Тасдиқлаш/) && last().paid_date === null, 'санаси ўқилмаган: келган куни деб олинмайди, сўралади');
c = card(await press(c, /Кеча/)); ok(last().paid_date === iso(1) && last().contract_id === 'r:r260' && last().flags.dayBy === MA, '«Кеча» босилди: сана ва ким қўйгани сақланди'); await press(c, /Тасдиқлаш/); ok(ops().at(-1).data.date === iso(1), 'пул танланган сана билан ёзилди');
c = card(await fwd(click({ d: iso(-3), t: '16:00' }), user('7001'))); ok(/келажакдаги сана/.test(cap(c)) && !btn(c, /Тасдиқлаш/), 'келажакдаги сана: сўралади');
s = await reply(c, dm(iso(4))); ok(last().paid_date === iso(4) && last().contract_id === 'r:r260' && /Сана/.test(says(s)), '«Жавоб» билан сана ёзса бўлади');
c = card(await fwd(click({ sum: '' , t: '17:00' }).replace(' сум\nКомиссия', '\nКомиссия'), user('7001'))); ok(last().amount === null && last().status === 'pending' && /Сумма ўқилмади/.test(cap(c)) && !btn(c, /Тасдиқлаш/), 'суммаси ўқилмаган чек ҳам сақланади, тасдиқлаш тугмаси йўқ');
c = card(await reply(c, '250 000')); ok(last().amount === 250000 && last().flags.sumBy === MA && btn(c, /Тасдиқлаш/), 'сумма «Жавоб» билан ёзилди');
await reply(c, '999 000'); ok(last().amount === 250000, 'бор суммани «Жавоб» билан алмаштириб бўлмайди');
c = card(await fwd('ERR', user('7001'))); ok(last().status === 'pending' && /Сумма ўқилмади/.test(cap(c)), 'ўқиш хизмати ишламаса: чек йўқолмайди');
c = card(await fwd(click({ st: 'Отклонено' }), user('7001'))); ok(/ўтмагани/.test(cap(c)) && !btn(c, /Тасдиқлаш/), 'ўтмаган тўловда «Тасдиқлаш» йўқ');

// ---- 10) «Жавоб» билан машина
reset(); c = card(await fwd(click(), user('7001'))); s = await reply(c, '260'); ok(/Birinchi Sinov/.test(cap(card(s))) && /260 танланди/.test(says(s)), 'жавобга 260 ёзса, ҳайдовчиси чиқди'); s = await reply(c, '777'); ok(/топилмади/.test(says(s)), 'йўқ рақам: айтади'); await reply(c, '260', BEK); ok(last().contract_id === 'fwd:', 'бошқа одам жавоби ҳеч нарсани ўзгартирмади');

// ---- 11) такрор
reset(); await linkD1(); c = card(await fwd(click({ id: '7777000111', t: '10:10' }), user('7001'))); await press(c, /Тасдиқлаш/); s = await fwd(click({ id: '7777000111', t: '10:10' }) + '\n21:05', user('7001')); ok(/АВВАЛ ЁЗИЛГАН/.test(says(s)) && ops().length === 1, 'шу операция рақамли чек иккинчи марта ёзилмайди');
s = await fwd(click({ id: '7777000222', t: '10:40' }), user('7001')); await press(card(s), /Тасдиқлаш/); ok(ops().length === 2, 'бир хил суммали икки рост тўлов: иккаласи ҳам ёзилади');
reset(); await linkD1(); doc('ops', 'qolda', { kind: 'in', type: 'Автомобиль ижараси', rental: 'r260', amount: 170000, date: iso(0) }); c = card(await fwd(click({ sum: '170 000', t: '10:50' }), user('7001'))); ok(/аввал ёзилган/.test(cap(c)) && !btn(c, /^✅ Тасдиқлаш/) && btn(c, /бошқа тўлов/), 'иловада қўлда ёзилган тўлов: огоҳлантиради'); await press(c, /такрор ёзилмасин/); ok(ops().length === 0 && last().status === 'approved', '«такрор ёзилмасин»: ёзув қўшилмади');
reset(); { const x = upd('SAME', click(), user('7001')); c = card(await post(x)); s = await post({ message: { ...x.message, message_id: mid++ } }); ok(T.rp_receipts.length === 1 && /танилмаган/.test(cap(card(s))), 'кутаётган чек яна йўналтирилса: янги ёзув йўқ, карточкаси қайта чиқади'); }

// ---- 12) ҳайдовчининг чеки эмас
reset(); c = card(await fwd(click(), user('7001'))); s = await press(c, /чеки эмас/); ok(last().contract_id === 'payout:i1' || last().contract_id === 'payout:', 'инвестор карточкасига ўтди'); { const p = s.find((x) => x.m === 'sendMessage' && x.reply_markup); ok(p && !kb(card(s)).length, 'эски карточка ёпилди, инвестор карточкаси чиқди'); let z = p; if (!btn(z, /^✅/)) z = (await press(z, /Sinov Investor/)).find((x) => x.m === 'editMessageText'); await press(z, /^✅/); ok(pays().length === 1 && ops().length === 0 && last().status === 'approved', 'инвесторга бир марта ёзилди, ижарага эмас'); s = await press(c, /260/); ok(/инвестор|кўриб чиқилган/.test(alert(s)) && last().contract_id.startsWith('payout:'), 'эски карточка тугмаси энди ишламайди'); }
reset(); s = await fwd(click(), user('7001'), { extra: { caption: 'цемент 300000' } }); ok(last().contract_id.startsWith('payout:') && last().flags.kind === 'qur', 'изоҳда «цемент»: аввалгидек инвестор йўли');

// ---- 13) ботга ўзи уланган ҳайдовчи таклиф қилинади
reset(); T.rp_tenant_chats.push({ user_id: OUID, phone9: '900000001', chat_id: 7001 }); c = card(await fwd(click(), user('7001'))); ok(/Birinchi Sinov/.test(cap(c)) && btn(c, /Ҳа, боғла/) && links().length === 0, 'ботга уланган ҳайдовчи: ўзи таклиф қилинади, лекин тасдиқсиз боғланмайди');

// ---- 14) бошқа ходим йўналтирса (all режими)
reset('all'); s = await fwd(click(), user('7001'), { from: BEK }); ok(/Муҳаммадали тасдиғини кутяпти/.test(says(s)) && s.filter((x) => x.m === 'sendPhoto').map((x) => String(x.chat_id)).sort().join() === [MA, MZ].join() , 'Бекзод йўналтирса: карточка Муҳаммадали ва Manzul да, Бекзодга «кутяпти»');
{ const [m1, m2] = s.filter((x) => x.m === 'sendPhoto'); await press(m1, /260/); let x = card(await press(m1, `fw:${btn(card(await press(m1, /260/)), /Ҳа, боғла/).split(':')[1]}:${last().id}`)); const y = x; await press(m2, /821/, MZ); ok(last().contract_id === 'r:r260', 'Manzul бошқа машинани босиб қўйса, тасдиқсиз чек ўзгармайди'); await press(y, /Тасдиқлаш/); ok(ops().length === 1 && ops()[0].data.rental === 'r260', 'кўрилган карточка бўйича ёзилди'); }

// ---- 15) узилиш
reset(); c = card(await fwd(click(), user('7001'))); c = card(await press(c, /260/)); rpcFail = 1; s = await press(c, /Ҳа, боғла/); ok(/Сақланмади/.test(alert(s)) && links().length === 0 && last().status === 'pending', 'боғлашда узилиш: ҳеч нарса ёзилмади, чек жойида'); await press(c, /Ҳа, боғла/); ok(links().length === 1 && last().contract_id === 'r:r260', 'қайта босилса ишлайди');
c = card(await fwd(click({ t: '18:00' }), user('7001'))); c = card(await press(c, /Бошқа ҳайдовчи/)); updFail = 1; s = await press(c, /821/); ok(/Сақланмади/.test(alert(s)) && last().contract_id === 'r:r260', 'сақлашда узилиш: айтади, чек аввалги ҳолатида');
reset(); photoFail = 1; s = await fwd(click(), user('7001')); ok(/Чек сақланди, лекин/.test(says(s)) && T.rp_receipts.length === 1, 'карточка юборилмаса: чек сақланган, нима қилиш айтилади');

// ---- 15б) жарима қарзи ва PDF: аввалги қоидалар йўналтирилган чекда ҳам ишлайди
reset(); await linkD1(); doc('fines', 'f1', { vehicle: 'v260', driver: 'd1', date: iso(2), amount: 220000, paid: true, paidDate: iso(1), paidAmount: 110000, payer: 'owner' });
c = card(await fwd(click({ sum: '150 000', t: '19:00' }), user('7001'))); await press(c, /Жарима пули/); ok(ops().length === 2 && ops().find((o) => o.data.fine)?.data.amount === 110000 && ops().find((o) => o.data.rental === 'r260')?.data.amount === 40000, '«Жарима пули»: 110 000 жарима қарзига, 40 000 ижарага');
files.PDF1 = 'BYTES-PDF1'; ocr['BYTES-PDF1'] = click({ t: '19:30' }); s = await post({ message: { message_id: mid++, from: { id: +MA }, chat: { id: +MA, type: 'private' }, forward_origin: user('7001'), document: { file_id: 'PDF1', file_unique_id: 'UPDF1', file_size: 1000, mime_type: 'application/pdf', file_name: 'chek.pdf' } } }); c = card(s); ok(c.m === 'sendDocument' && btn(c, /Тасдиқлаш/) && last().contract_id === 'r:r260', 'PDF чек ҳам танилди, карточкаси PDF билан');

reset(); await linkD1(); T.rp_docs.find((d) => d.id === 'd1').data.name = 'Жуда Узун Исм '.repeat(80); c = card(await fwd(click({ t: '20:00' }), user('7001'))); ok(cap(c).length <= 1024 && !/<[^>]*$/.test(cap(c)) && (cap(c).match(/<b>/g) || []).length === (cap(c).match(/<\/b>/g) || []).length && btn(c, /Тасдиқлаш/), 'жуда узун исм: матн Telegram чегарасидан ошмайди, тег ўртасидан кесилмайди');

// ---- 16) тоза ҳисоб
ok(originOf({ forward_from: { id: 7001, first_name: 'A' } }).id === '7001' && originOf({ forward_sender_name: 'X' }).type === 'hidden' && originOf({ text: 'x' }) === null, 'эски Telegram майдонлари ва оддий хабар');
const R = [{ id: 'a', vehicle: 'x', driver: 'd', from: '2026-12-01', end: '2026-12-10' }, { id: 'b', vehicle: 'y', driver: 'd', from: '2026-12-10' }, { id: 'v', vehicle: 'z', driver: 'd', from: '2026-12-05', void: true }];
ok(rentAt(R, 'd', '2026-12-09').list[0].id === 'a' && rentAt(R, 'd', '2026-12-10').how === 'pick' && rentAt(R, 'd', '2026-12-11').list[0].id === 'b' && rentAt(R, 'd', '2026-11-30').how === 'none' && rentAt(R, 'q', '2026-12-09').list.length === 0, 'ижара чегаралари; бекор қилингани ҳисобга кирмайди');
ok(driversOn([{ id: 1, vehicle: 'x', driver: 'p', from: '2026-12-01', end: '2026-12-10' }, { id: 2, vehicle: 'x', driver: 'q', from: '2026-12-10' }], 'x', '2026-12-10').join() === 'q,p', 'топширган куни иккала ҳайдовчи ҳам кўрсатилади');
ok(saidOf('29.12', '2027-01-02').day === '2026-12-29' && saidOf('31.02', '2027-03-05').day === undefined && saidOf('05.01.2027', '2027-01-02').day === undefined && saidOf('260', '2027-01-02').car === '260' && saidOf('300 000 сўм', '2027-01-02').sum === 300000 && Object.keys(saidOf('салом', '2027-01-02')).length === 0, '«29.12» январда ўтган йил; нотўғри ва келажакдаги сана олинмайди');
ok(T.rp_receipts.every((r) => !JSON.stringify(r.flags).includes('TOKEN')), 'чекда токен йўқ');
// 45A opt-in draft. The production flag remains absent. No ledger mutation possible.
reset(); T.rp_config.push({key:"bot_choice_draft",value:"draft"});
s=await fwd(click(),user("7001")); c=card(s);
ok(last().contract_id==="choice:" && last().flags.choiceDraft && !!btn(c,/Ижара пули/) && !!btn(c,/Инвестор ҳисобидан/) && !!btn(c,/Машина харажати/),"45A: three options on one stored receipt");
const oldChoice=c, oldRent=btn(c,/Ижара пули/);
if(oldRent) {
  s=await press(c,/Ижара пули/,BEK); ok(/Рухсат/.test(alert(s)) && !last().flags.choiceKind,"45A: unauthorized staff cannot choose");
  c=card(await press(c,/Ижара пули/)); ok(last().flags.choiceKind==="rent" && !!btn(c,/260/),"45A: rentals on the operation date");
  s=await press(oldChoice,oldRent); ok(/ўзгарган/.test(alert(s)) && last().flags.choiceRev===1,"45A: stale buttons rejected");
  c=card(await press(c,/260/)); ok(last().flags.choiceTarget==="r260" && ops().length===0 && pays().length===0,"45A: selection is a draft, no money");
  c=card(await press(c,/Инвестор ҳисобидан/)); ok(last().flags.choiceKind==="payout" && last().flags.choiceTarget==="" && !!btn(c,/Sinov Investor/),"45A: switch discards previous target");
  c=card(await press(c,/Sinov Investor/)); ok(last().flags.choiceTarget==="i1" && pays().length===0,"45A: investor selection only");
  c=card(await press(c,/Машина харажати/)); c=card(await press(c,/509/)); ok(last().flags.choiceKind==="expense" && last().flags.choiceTarget==="v509","45A: expense target");
  s=await press(c,"rc:ok:"+last().id); ok(/пул ёзилмайди/.test(alert(s)) && last().status==="pending" && ops().length===0 && pays().length===0,"45A: old approval cannot bypass draft");
  s=await press(c,/Бекор қилиш/); ok(last().status==="rejected" && ops().length===0 && pays().length===0,"45A: cancellation without ledger");
}
reset(); T.rp_config.push({key:"bot_choice_draft",value:"draft"}); s=await fwd(click(),user("7002"),{from:BEK});
ok(last().contract_id==="choice:" && sent.filter(x=>x.m==="sendPhoto").every(x=>[MA,MZ].includes(String(x.chat_id))) && sent.some(x=>x.m==="sendMessage" && String(x.chat_id)===BEK && /кутяпти/.test(x.text)),"45A: non-approver receives only pending text");
reset(); T.rp_config.push({key:"bot_choice_draft",value:"draft"});
T.rp_driver_tg.push({id:"link45",user_id:OUID,tg_id:"7003",driver:"d2",unlinked_at:null});
c=card(await fwd(click({d:iso(1)}),user("7003"))); c=card(await press(c,/Ижара пули/));
ok(last().flags.choiceTarget==="r821" && last().flags.choiceAuto===true,"45A: known Telegram ID proposes new car on payment date");
c=card(await fwd(click({d:iso(12)}),user("7003"))); c=card(await press(c,/Ижара пули/));
ok(last().flags.choiceTarget==="r509" && last().flags.choiceAuto===true,"45A: earlier payment uses earlier rental");
c=card(await fwd(click({d:iso(10)}),user("7003"))); c=card(await press(c,/Ижара пули/));
ok(!last().flags.choiceTarget && !!btn(c,/509/) && !!btn(c,/821/),"45A: transfer day is ambiguous, not guessed");
// 45B fake Telegram entrypoint; the actual atomic SQL is tested separately.
reset(); T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"});
c=card(await fwd(click(),user("7100"))); c=card(await press(c,/Ижара пули/)); c=card(await press(c,/260/));
ok(!!btn(c,/Telegram ID/)&&!links().length,"45B: first receipt can explicitly bind driver account");
c=card(await press(c,/Telegram ID/)); ok(links().some(x=>x.tg_id==="7100"&&x.driver==="d1"),"45B: original account saved to driver");
ok(!!btn(c,/Тасдиқлаш/),"45B: selected rent may be confirmed");
s=await press(c,/Тасдиқлаш/,BEK); ok(/Рухсат/.test(alert(s))&&last().status==="pending","45B: Begzod cannot commit");
s=await press(c,/Тасдиқлаш/,MA); ok(last().status==="approved"&&last().decided_by===MA&&ops().length===1,"45B: Muhammadali commits once");
s=await press(c,/Тасдиқлаш/,MZ); ok(ops().length===1,"45B: second account cannot double commit");
c=card(await fwd(click(),user("7100"),{from:MZ})); c=card(await press(c,/Ижара пули/,MZ));
ok(last().flags.choiceTarget==="r260"&&last().flags.choiceAuto===true,"45B: Manzul sees the same linked driver");
s=await press(c,/Тасдиқлаш/,MZ);ok(last().status==="approved"&&last().decided_by===MZ&&ops().length===2,"45B: Manzul has equal confirmation rights");
c=card(await fwd(click(),null));c=card(await press(c,/Инвестор ҳисобидан/));c=card(await press(c,/Sinov Investor/));
ok(!btn(c,/Тасдиқлаш/),"45B: missing recipient and purpose cannot confirm");
const cmid=c.message_id||c.id;
let q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"олувчи Synthetic recipient",reply_to_message:{message_id:cmid}}});
c=card(q45);ok(last().flags.choiceRecipient==="Synthetic recipient"&&last().flags.choiceEdits.length===1,"45B: reply to exact card records recipient and audit");
q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"сабаб Cement",reply_to_message:{message_id:cmid}}});
c=card(q45);ok(last().flags.choicePurpose==="Cement"&&!!btn(c,/Тасдиқлаш/),"45B: purpose required before confirmation");
q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"сумма 500000",reply_to_message:{message_id:cmid}}});
c=card(q45);ok(last().amount===500000&&last().flags.choiceEdits.at(-1)?.before===300000,"45B: amount correction retains before and after");
s=await press(c,/Тасдиқлаш/);ok(pays().at(-1)?.data.to==="Synthetic recipient"&&pays().at(-1)?.data.reason==="Cement","45B: payout by explicit actor with recipient/purpose");
// date correction invalidates rental target, then selection can be made for the correct day.
c=card(await fwd(click(),user("7100"))); c=card(await press(c,/Ижара пули/));
const dateMid=c.message_id||c.id;
q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"сана "+iso(1),reply_to_message:{message_id:dateMid}}});
c=card(q45);ok(!last().flags.choiceTarget&&last().paid_date===iso(1)&&!btn(c,/Тасдиқлаш/),"45B: date correction clears old rental target");
c=card(await press(c,/260/));ok(!!btn(c,/Тасдиқлаш/),"45B: corrected rental must be selected again");
c=card(await fwd(click(),null));c=card(await press(c,/Машина харажати/));c=card(await press(c,/509/));c=card(await press(c,/Инвестор тўлади/));
const expMid=c.message_id||c.id;
q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"харажат Мой",reply_to_message:{message_id:expMid}}});c=card(q45);
q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"сабаб Oil service",reply_to_message:{message_id:expMid}}});c=card(q45);
ok(!!btn(c,/Тасдиқлаш/)&&last().flags.choicePayer==="investor","45B: expense requires category, payer and purpose");
s=await press(c,/Тасдиқлаш/);ok(T.rp_docs.some(x=>x.id==="cx_"+last().id&&x.data.payer==="investor"),"45B: investor-paid expense routed with payer");
c=card(await fwd(click(),user("7102")));
const carMid=c.message_id||c.id;
q45=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"260",reply_to_message:{message_id:carMid}}});
c=card(q45);ok(last().flags.choiceTarget==="r260"&&!!btn(c,/Telegram ID/),"45B: first receipt accepts just 260 in reply to exact card");
// Review a legacy staff receipt without creating a duplicate or opening an approved receipt.
reset(null); let legacy=upd("review-legacy",click(),null); await post(legacy);
const reviewId=last().id;ok(last().contract_id.startsWith("payout:"),"review baseline: legacy unknown receipt misclassified as payout");
last().status="rejected";last().decided_by=MA;
T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"});
legacy.message.message_id=mid++;let offered=await post(legacy);let offer=offered.find(x=>x.m==="sendMessage"&&btn(x,/қайта кўриб чиқиш/));
ok(!!offer&&T.rp_receipts.length===1&&last().status==="rejected","review same file offers explicit reopen, no insertion");
let denied=await press(offer,/қайта кўриб чиқиш/,BEK);ok(/Рухсат/.test(alert(denied))&&last().status==="rejected","review unauthorized cannot reopen");
let reopened=card(await press(offer,/қайта кўриб чиқиш/,MA));ok(last().id===reviewId&&last().status==="pending"&&last().contract_id==="choice:"&&!!btn(reopened,/Ижара пули/)&&last().flags.reviewHistory.length===1,"review same row reopened with history and three choices");
let staleReview=await press(offer,/қайта кўриб чиқиш/,MA);ok(/Рухсат/.test(alert(staleReview))&&T.rp_receipts.length===1&&!ops().length,"review old reopen button cannot create another receipt");
reopened=card(await press(reopened,/Ижара пули/));reopened=card(await press(reopened,/260/));await press(reopened,/Тасдиқлаш/);ok(ops().length===1&&last().status==="approved","review confirmed once after correct rental selection");
legacy.message.message_id=mid++;offered=await post(legacy);ok(!offered.some(x=>btn(x,/қайта кўриб чиқиш/))&&ops().length===1&&T.rp_receipts.length===1,"review approved repeat is blocked");
// Text-first receipt, no forwarding feature flag required outside private choice flow.
reset(null);T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"},{key:"bot_choice_text_draft",value:"draft"});
c=card(await fwd(click(),user("7991")));ok(last().origin_tg==="7991"&&last().flags.textFlow===true&&/260 деб ёзинг/.test(cap(c))&&kb(c).length<=2,"text: first forwarded sender kept; one question, two fallback buttons");
let plain260=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"260"}});c=card(plain260);
ok(last().flags.choiceTarget==="r260"&&!!btn(c,/Telegram ID/)&&!btn(c,/Тасдиқлаш/),"text: plain 260 selects sole pending receipt; first ID binding explicit");
c=card(await press(c,/Telegram ID/));ok(links().some(x=>x.tg_id==="7991"&&x.driver==="d1")&&!!btn(c,/Тасдиқлаш/),"text: first driver identity bound, money still pending");
let actualConfirmed=card(await press(c,/Тасдиқлаш/));ok(ops().length===1&&last().status==="approved","text: first receipt confirmed once");ok(/Қопланган кунлар/.test(cap(actualConfirmed))&&/Тўлов санаси/.test(cap(actualConfirmed))&&/қолган жами ижара қарзи/.test(cap(actualConfirmed)),"text: actual ledger reread gives confirmation allocation dates and remaining debt");
T.rp_config.push({key:"cron_secret",value:"C"},{key:"bot_notice_draft",value:"draft"});T.noticeQueue=[{id:"confirmed-test",to:OWNER,event:"approved",status:"new",message:"Approved"}];T.rp_receipt_notices=[{id:"confirmed-test",user_id:OUID,receipt_id:last().id,status:"sending",claim_token:"c-confirmed-test"}];sent=[];await handler(new Request("https://x/",{method:"POST",headers:{"x-cron-secret":"C"},body:JSON.stringify({job:"receipt-notices"})}));ok(sent.some(x=>x.m==="sendMessage"&&String(x.chat_id)===OWNER&&/қолган жами ижара қарзи/.test(x.text)&&/Қопланган кунлар/.test(x.text)),"text: observer single approved notice includes verified days/debt");
c=card(await fwd(click(),user("7991"),{from:MZ}));ok(last().flags.choiceAuto===true&&last().flags.choiceTarget==="r260"&&!!btn(c,/Тасдиқлаш/)&&!btn(c,/Telegram ID/),"text: next forwarded receipt auto resolves driver and rental, same rights for Manzul");
let cc=await fwd(click(),null,{from:MZ});let beforeRev=last().flags.choiceRev;let ambiguous=await post({message:{message_id:mid++,from:{id:+MZ},chat:{id:+MZ,type:"private"},text:"260"}});ok(/Бир нечта чек/.test(says(ambiguous))&&last().flags.choiceRev===beforeRev,"text: multiple pending require reply, no guess");
let hiddenCard=card(await fwd(click(),{type:"hidden_user",sender_user_name:"Hidden"}));ok(!last().origin_tg&&!last().flags.choiceAuto&&!btn(hiddenCard,/Telegram ID/),"text: hidden sender cannot create identity mapping");
// Natural-language text uses exact investor name, explicit recipient and purpose.
reset(null);T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"},{key:"bot_choice_text_draft",value:"draft"});
c=card(await fwd(click(),null));let phrase=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"Unknown aytdi, sement uchun Aliga o'tkazdim"}});ok(/Инвестор аниқланмади/.test(says(phrase))&&!last().flags.choiceTarget,"text payout: unknown investor never guessed");
phrase=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"Sinov Investor aytdi, sement uchun Aliga o'tkazdim"}});c=card(phrase);
ok(last().flags.choiceKind==="payout"&&last().flags.choiceTarget==="i1"&&last().flags.choiceRecipient==="Aliga"&&last().flags.choicePurpose==="sement"&&!!btn(c,/Тасдиқлаш/)&&pays().length===0,"text payout: exact investor purpose and recipient proposed, not booked");await press(c,/Тасдиқлаш/);ok(pays().length===1&&last().status==="approved","text payout: explicit approval writes once");
c=card(await fwd(click(),null));phrase=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"260 мой алмаштириш"}});c=card(phrase);ok(last().flags.choiceKind==="expense"&&last().flags.choiceTarget==="v260"&&last().flags.choiceExpenseType==="Мой алмаштириш"&&!btn(c,/Тасдиқлаш/),"text expense: exact vehicle and type, payer required");c=card(await press(c,/Муҳаммадали тўлади/));ok(!!btn(c,/Тасдиқлаш/),"text expense: choose payer before confirmation");await press(c,/Тасдиқлаш/);ok(T.rp_docs.some(x=>x.id==="cx_"+last().id&&x.data.payer==="owner"),"text expense: confirmed once");
// A ledger record moved to another accounting date is still the same transaction.
reset(null);T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"},{key:"bot_choice_text_draft",value:"draft"});
c=card(await fwd(click(),null));let storedTxn=last().txn;doc('ops','manual-app-payment',{kind:"in",rental:"r260",vehicle:"v260",amount:last().amount,date:iso(1),txn:storedTxn,src:"claude"});
phrase=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"260"}});c=card(phrase);ok(/аввал ҳисобга киритилган/.test(cap(c))&&/Иловадаги ҳисоб ёзуви/.test(cap(c))&&cap(c).includes(dm(iso(1)))&&!btn(c,/Тасдиқлаш/),"prior: exact txn on another app date blocks confirmation and shows original date/source");
let forged="bc:confirm:"+last().id+":"+last().flags.choiceRev;let blocked=await press(c,forged);ok(/аввал ҳисобга киритилган/.test(alert(blocked))&&last().status==="pending"&&!ops().length,"prior: forged confirm cannot duplicate existing app payment");
reset(null);T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"},{key:"bot_choice_text_draft",value:"draft"});
c=card(await fwd(click(),null));doc('ops','manual-similar',{kind:"in",rental:"r260",amount:last().amount,date:iso(1),src:"claude"});
phrase=await post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text:"260"}});c=card(phrase);ok(/ўхшаш тўлов/.test(cap(c))&&!btn(c,/Тасдиқлаш/)&&!!btn(c,/Бу бошқа тўлов/),"prior: same amount without ID is a warning, not a definite duplicate");c=card(await press(c,/Бу бошқа тўлов/));ok(!!btn(c,/Тасдиқлаш/)&&!ops().length,"prior: explicit review needed; separate confirm still required");
// The proposed extra receipt covers the oldest unpaid calendar days, not necessarily its bank date.
const {choiceRentProjection,rdailyNow,rentPayment,rtotal}=globalThis.__p;
const rr={id:'cal-r',from:iso(2),daily:300000,offDays:0};
const proj=(r,o,a,day=iso(0))=>choiceRentProjection(r,o,day,a,iso(0),rdailyNow,rentPayment);
let a=proj(rr,[],900000);ok(a.allocations.length===3&&a.allocations[0].day===iso(2)&&a.allocations.every(x=>x.amount===300000)&&a.advance===0,"calendar: 900000 covers three oldest dates");
let manual=[{rental:'cal-r',kind:'in',type:'Автомобиль ижараси',amount:900000,date:iso(0),src:'claude'}];a=proj(rr,manual,300000);ok(a.status.paid===300000&&!a.allocations.length&&a.advance===300000,"calendar: today already manually covered, further payment is advance");
a=proj(rr,[{rental:'cal-r',kind:'in',amount:150000,date:iso(1)}],300000);ok(a.allocations[0].day===iso(2)&&a.allocations[0].amount===150000&&a.allocations[1].amount===150000,"calendar: partial oldest debt then next day");
ok(a.allocations[1].remaining===150000,"calendar: partial daily remainder exact");
const special={...rr,offDates:[iso(1)],bonusDates:[iso(1)],prices:[{from:iso(0),daily:150000}]};a=proj(special,[],500000);ok(a.allocations.length===2&&a.allocations[1].amount===150000&&a.advance===50000&&a.total===rtotal(special,iso(0)),"calendar: bonus day and dated tariff match existing rental total");
a=proj({...rr,pauses:[{from:iso(1),to:iso(1)}]},[{rental:'cal-r',kind:'out',amount:500000},{rental:'cal-r',kind:'in',type:'Депозит',amount:500000}],600000);ok(a.allocations.length===2&&a.existingDebt===600000&&a.advance===0,"calendar: pause, expense and deposit excluded");
// V56 home receipt: exact registered house name, date-specific contract, no guess.
function setupHome(){
  reset(null);T.rp_config.push({key:"bot_choice_draft",value:"draft"},{key:"bot_choice_commit",value:"draft"},{key:"bot_choice_text_draft",value:"draft"},{key:"bot_choice_home_draft",value:"draft"});
  for(const [id,name] of [["h1","Глинки 1"],["h3","Глинки 3"],["h81","8 март 1"],["h82","8 март 2"]])doc("properties",id,{name});
  doc("contracts","c1",{property:"h1",tenant:"Синов Ижарачи",start:iso(30),rent:500,day:1});
  doc("contracts","c3",{property:"h3",tenant:"Синов Бошқа",start:iso(5),rent:400,day:1});
  doc("contracts","c82",{property:"h82",tenant:"Синов 8 март",start:iso(5),rent:400,day:1});
}
const homeText=(text)=>post({message:{message_id:mid++,from:{id:+MA},chat:{id:+MA,type:"private"},text}});
setupHome();c=card(await fwd(click(),null));phrase=await homeText("Link 1");c=card(phrase);
ok(last().flags.choiceKind==="home"&&last().flags.choiceTarget==="c1"&&last().flags.choiceHomeRate===12000&&/Глинки 1/.test(cap(c))&&!!btn(c,/Тасдиқлаш/),"home: Link 1 aliases exact Глинки 1, active contract and reviewed rate");
await press(c,/Тасдиқлаш/);
ok(last().status==="approved"&&T.rp_docs.some(x=>x.id==="rc_"+last().id&&x.data.contract==="c1"&&x.data.usd===25&&x.data.amount===300000),"home: confirmed once to exact contract, currency frozen");
setupHome();c=card(await fwd(click(),null));phrase=await homeText("8 mart");
ok(/Қайси квартира/.test(says(phrase))&&!last().flags.choiceTarget,"home: 8 mart without number requests exact home");
c=card(await homeText("8 mart 2"));ok(last().flags.choiceTarget==="c82"&&!!btn(c,/Тасдиқлаш/),"home: correct numbered apartment");
setupHome();c=card(await fwd(click(),null));phrase=await homeText("8 mart 1");
ok(/шартномаси топилмади/.test(says(phrase))&&!last().flags.choiceTarget,"home: no active contract no guessed booking");
setupHome();c=card(await fwd(click(),null));c=card(await homeText("Глинки 1"));const oldHome=c;phrase=await homeText("8 mart");ok(!last().flags.choiceTarget&&!btn(card(phrase),/Тасдиқлаш/),"home: ambiguous new name invalidates prior home selection");
await press(oldHome,/Тасдиқлаш/);ok(last().status==="pending","home: stale home card cannot book");
setupHome();c=card(await fwd(click(),null));failHomeRate=true;c=card(await homeText("Глинки 1"));ok(!last().flags.choiceHomeExact&&!btn(c,/Тасдиқлаш/)&&!!btn(c,/Курсни қайта текшириш/),"home: rate unavailable blocks confirmation");
failHomeRate=false;c=card(await press(c,/Курсни қайта текшириш/));ok(last().flags.choiceHomeExact&&!!btn(c,/Тасдиқлаш/),"home: exact rate retry enables confirmation");
setupHome();c=card(await fwd(click({d:iso(10)}),null));phrase=await homeText("Глинки 3");ok(/шартномаси топилмади/.test(says(phrase))&&!last().flags.choiceTarget,"home: future lease not selected for older receipt");
setupHome();T.rp_config=T.rp_config.filter(x=>x.key!=="bot_choice_home_draft");c=card(await fwd(click(),null));await homeText("Глинки 1");ok(!last().flags.choiceTarget,"home: old V55 flag off preserves old behavior");

// V57 text-only cards: no menu or driver list, final three buttons.
function setupStrict(){setupHome();T.rp_config.push({key:"bot_choice_text_only_draft",value:"draft"});T.rp_docs.find(x=>x.coll==="investors"&&x.id==="i1").data.name="Бекзод";}
const tc=s=>[...s].reverse().find(x=>x.m==="editMessageText"||(x.m==="sendMessage"&&x.reply_markup))||{};
const ttext=x=>String(x.text||"");
setupStrict();let sc=tc(await fwd(click(),{type:"user",sender_user:{id:987654321,first_name:"Synthetic"}}));
ok(ttext(sc)==="Нима учун тўлов?"&&kb(sc).length===0,"V57 initial text only, no repeated photo or buttons");
sc=tc(await homeText("260"));
ok(kb(sc).length===3&&!!btn(sc,/Тасдиқлаш/)&&!!btn(sc,/Тузатиш/)&&!!btn(sc,/Бекор қилиш/)&&!kb(sc).some(x=>/боғлаш|Турини|Birinchi/.test(x.text)),"V57 final only confirm/edit/cancel, no driver list");
ok(T.rp_driver_tg.length===0,"V57 no identity binding before approval");
await press(sc,/Тасдиқлаш/);ok(last().status==="approved"&&T.rp_driver_tg.some(x=>x.tg_id==="987654321"&&x.driver==="d1"),"V57 final confirmation binds first real Telegram ID once");
sc=tc(await fwd(click(),{type:"user",sender_user:{id:987654321,first_name:"Synthetic"}}));
ok(last().flags.choiceAuto===true&&!!btn(sc,/Тасдиқлаш/)&&/Telegram ID/.test(ttext(sc)),"V57 next receipt recognized without list");
setupStrict();sc=tc(await fwd(click(),null));sc=tc(await homeText("Bekzod aka aytdi, Aliga sement uchun"));
ok(last().flags.choiceTarget==="i1"&&last().flags.choiceRecipient==="Aliga"&&last().flags.choicePurpose==="sement"&&last().flags.choiceInstruction==="Bekzod aka aytdi, Aliga sement uchun"&&kb(sc).length===3,"V57 investor honorific and recipient-first phrase exact original retained");
sc=tc(await homeText("олувчи Вали"));ok(last().flags.choiceRecipient==="Вали"&&last().flags.choiceInstruction.includes("Aliga")&&!!btn(sc,/Тасдиқлаш/),"V57 edit recipient without losing original text");
await press(sc,/Тасдиқлаш/);ok(pays().some(x=>x.data.to==="Вали"&&x.data.instruction.includes("Aliga")),"V57 confirmed edited recipient and original instruction both preserved");
setupStrict();sc=tc(await fwd(click(),null));sc=tc(await homeText("260 мой алмаштириш"));
ok(!kb(sc).some(x=>/тўлади/.test(x.text))&&/тўловчи/.test(ttext(sc))&&!btn(sc,/Тасдиқлаш/),"V57 expense payer typed, no special button");
sc=tc(await homeText("тўловчи Муҳаммадали"));ok(!!btn(sc,/Тасдиқлаш/),"V57 typed payer enables confirm");
setupStrict();sc=tc(await fwd(click(),null));sc=tc(await homeText("8 mart"));ok(!kb(sc).length&&!last().flags.choiceTarget,"V57 ambiguous apartment no list or buttons");
sc=tc(await homeText("8 mart 2"));ok(kb(sc).length===3&&!!btn(sc,/Тасдиқлаш/),"V57 named apartment only final buttons");

setupStrict();T.rp_config=T.rp_config.filter(x=>x.key!=="bot_choice_text_only_draft");let oldV57=card(await fwd(click(),null));T.rp_config.push({key:"bot_choice_text_only_draft",value:"draft"});let oldUpdated=card(await press(oldV57,/Турини танлаш/));ok(cap(oldUpdated)==="Нима учун тўлов?"&&kb(oldUpdated).length===0,"V57 old category menu refreshes to text-only");
setupStrict();sc=tc(await fwd(click({id:""}),null));sc=tc(await homeText("260"));ok(!btn(sc,/Тасдиқлаш/)&&ttext(sc).includes("операция …"),"V57 missing transaction explains exact text correction");
sc=tc(await homeText("операция 7777771111"));ok(!!btn(sc,/Тасдиқлаш/),"V57 typed transaction without reply works for one pending receipt");

// V58 resend: do not require an extra old-review button for an unbooked legacy receipt.
setupStrict();T.rp_config=T.rp_config.filter(x=>x.key!=="bot_choice_draft");
let resendLegacy=upd("v58-legacy",click(),null);await post(resendLegacy);
let oldReceipt=last().id;last().status="rejected";last().decided_by=MA;
T.rp_config.push({key:"bot_choice_draft",value:"draft"});
resendLegacy.message.message_id=mid++;
let resendUI=await post(resendLegacy), resendCard=tc(resendUI);
ok(ttext(resendCard)==="Нима учун тўлов?"&&kb(resendCard).length===0&&last().id===oldReceipt&&last().status==="pending"&&T.rp_receipts.length===1&&!ops().length&&!pays().length,"V58 old rejected receipt directly asks purpose, same row no ledger");
if(ttext(resendCard)==="Нима учун тўлов?"){
  const identicalRetry=await post(resendLegacy);ok(!identicalRetry.some(x=>ttext(x)==="Нима учун тўлов?")&&T.rp_receipts.length===1,"V58 delivery replay does not duplicate the question");
  resendCard=tc(await homeText("260"));ok(!!btn(resendCard,/Тасдиқлаш/),"V58 typed target after rerouting");
  await press(resendCard,/Тасдиқлаш/);resendLegacy.message.message_id=mid++;
  resendUI=await post(resendLegacy);
  ok(!resendUI.some(x=>ttext(x)==="Нима учун тўлов?")&&/аввал ҳисобга киритилган/.test(says(resendUI))&&ops().length===1&&T.rp_receipts.length===1,"V58 approved resend shows existing payment, no second ledger");
}
setupStrict();T.rp_config=T.rp_config.filter(x=>x.key!=="bot_choice_draft");
let pendingLegacy=upd("v58-pending",click(),null,{from:OWNER});await post(pendingLegacy);oldReceipt=last().id;
T.rp_config.push({key:"bot_choice_draft",value:"draft"});
let otherAccount=structuredClone(pendingLegacy);otherAccount.message.from.id=+MZ;otherAccount.message.chat.id=+MZ;otherAccount.message.message_id=mid++;
resendCard=tc(await post(otherAccount));ok(ttext(resendCard)==="Нима учун тўлов?"&&kb(resendCard).length===0&&String(resendCard.chat_id)===MZ&&last().id===oldReceipt&&T.rp_receipts.length===1,"V58 pending old receipt other authorized account receives text question, not a photo");
setupStrict();T.rp_config=T.rp_config.filter(x=>x.key!=="bot_choice_draft");
let samePaidText=click(),sameLegacy=upd("v58-same1",samePaidText,null);await post(sameLegacy);oldReceipt=last().id;
T.rp_config.push({key:"bot_choice_draft",value:"draft"});
resendCard=tc(await post(upd("v58-same2",samePaidText,null)));
ok(ttext(resendCard)==="Нима учун тўлов?"&&last().id===oldReceipt&&T.rp_receipts.length===1,"V58 exact same transaction new image reopens original pending receipt");

setupStrict();T.rp_config=T.rp_config.filter(x=>x.key!=="bot_choice_draft");
let blockedLegacy=upd("v58-blocked",click(),null);await post(blockedLegacy);oldReceipt=last().id;
doc("ops","prior-linked",{receipt:oldReceipt,kind:"in",amount:last().amount});
T.rp_config.push({key:"bot_choice_draft",value:"draft"});
blockedLegacy.message.message_id=mid++;resendUI=await post(blockedLegacy);
ok(/қайта очиб бўлмади/.test(says(resendUI))&&!resendUI.some(x=>ttext(x)==="Нима учун тўлов?")&&T.rp_receipts.length===1&&last().id===oldReceipt,"V58 existing linked ledger blocks reopening even if receipt pending");
// 47A: new cron worker on actual mock bot entrypoint (no real Telegram).
reset();
T.rp_config.push({key:"cron_secret",value:"C"},{key:"bot_notice_draft",value:"draft"});
T.noticeQueue=[
 {id:"a",to:OWNER,message:"47 MOCK owner",status:"new"},
 {id:"b",to:BEK,message:"47 MOCK investor",status:"new"},
 {id:"c",to:BEK,message:"47 MOCK 429",status:"new"},
 {id:"d",to:OWNER,message:"47 MOCK LOST",status:"new"},
 {id:"e",to:BEK,message:"47 MOCK BLOCKED",status:"new"},
 {id:"f",to:MA,message:"47 MOCK unauthorized",status:"new"}
];
sent=[];
let nr=await handler(new Request("https://x/",{method:"POST",headers:{"x-cron-secret":"C"},body:JSON.stringify({job:"receipt-notices"})}));
let nd=await nr.json();
ok(nd.sent===2&&nd.retry===1&&nd.uncertain===1&&nd.failed===2,"47 worker distinguishes delivery, explicit retry, uncertain and rejection");
ok(sent.length===5&&sent.every(x=>x.m==="sendMessage"&&!x.document&&!x.photo&&!x.parse_mode)&&!sent.some(x=>String(x.chat_id)===MA),"47 text-only notices to permitted observers");
ok(T.noticeQueue.find(x=>x.id==="c").retry===7&&T.noticeQueue.find(x=>x.id==="d").status==="uncertain","47 honors retry_after, parks ambiguous response");
sent=[]; await handler(new Request("https://x/",{method:"POST",headers:{"x-cron-secret":"C"},body:JSON.stringify({job:"receipt-notices"})}));
ok(!sent.length,"47 no repeat or retry of already-handled notice");
T.rp_config.find(x=>x.key==="bot_notice_draft").value="off";T.noticeQueue.push({id:"new",to:OWNER,message:"47 MOCK disabled",status:"new"});
sent=[];await handler(new Request("https://x/",{method:"POST",headers:{"x-cron-secret":"C"},body:JSON.stringify({job:"receipt-notices"})}));
ok(sent.length===0&&T.noticeQueue.at(-1).status==="new","47 disabled flag: no send");
console.log(fails ? `${fails} та хато` : `Ҳаммаси ўтди (${n})`); process.exit(fails ? 1 : 0);
