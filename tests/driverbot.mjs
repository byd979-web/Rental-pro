// Ҳайдовчи боти (15.12): «💰 Баланс», «🚗 Машинани қабул қилдим», «↩️ Машинани қайтараман» (4 томондан расм),
// шартномада «Розиман» йўқ, чек тасдиқланса ёки рад этилса ҳайдовчига хабар бормайди, тасдиқланганда баланс хабари ўчади.
// Ботларнинг ҳақиқий коди (rp-hook2 ва rp-bot) сохта база ва сохта Telegram билан ишга туширилади. Ишга тушириш: node tests/driverbot.mjs
// Ҳақиқий мижоз маълумоти ишлатилмайди: ҳамма исм, рақам ва ID ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) }; const SAFE_RE = /^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m; const SAFE_FN = (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };

function build(name) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpdrv-'));
  const fn = path.join(root, 'supabase', 'functions', name);
  let src = fs.readFileSync(path.join(fn, 'index.ts'), 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '').replace(/"\.\.\/_shared\/(doctype|pdf)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href)).replace(SAFE_RE, SAFE_FN);
  for (const f of ['parse.js', 'qa.js']) src = src.replace(`"./${f}"`, JSON.stringify(pathToFileURL(path.join(fn, f)).href));
  fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);
  return pathToFileURL(path.join(tmp, 'bot.js')).href + '?' + name;
}

// ---- сохта база ----
const OWNER = '1000', STAFF = '2000', DRV = '5000', OUID = 'u-owner';
const T = {
  rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }, { tg_id: STAFF, role: 'user', shared: true, can_write: true, can_approve: true }],
  rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }],
  rp_tenant_chats: [{ user_id: OUID, phone9: '901112233', chat_id: DRV, name: '' }],
  rp_docs: [
    { user_id: OUID, coll: 'drivers', id: 'd1', data: { name: 'Sinov Haydovchi', phone: '+998 90 111 22 33' } },
    { user_id: OUID, coll: 'vehicles', id: 'v1', data: { plate: '01X000XX', brand: 'Test', model: 'Car', name: 'Test Car' } },
    { user_id: OUID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', driver: 'd1', tenant: 'Sinov Haydovchi', phone: '901112233', from: '2026-12-01', daily: 100000, depositUsd: 100 } },
  ],
  rp_receipts: [], rp_ocrlog: [], rp_requests: [],
};
const keyOf = (t, r) => t === 'rp_config' ? r.key : t === 'rp_docs' ? [r.user_id, r.coll, r.id].join('|') : t === 'rp_receipts' ? r.id : null;
function q(t) {
  const f = []; let mode = 'select', lim = 0;
  const rows = () => { let x = (T[t] ||= []).filter((r) => f.every(([k, v, op]) => op === 'neq' ? r[k] !== v : op === 'in' ? v.includes(r[k]) : op === 'gte' ? r[k] >= v : String(r[k]) === String(v))); return lim ? x.slice(0, lim) : x; };
  const b = {
    select() { return b; }, eq(k, v) { f.push([k, v]); return b; }, neq(k, v) { f.push([k, v, 'neq']); return b; }, in(k, v) { f.push([k, v, 'in']); return b; }, gte(k, v) { f.push([k, v, 'gte']); return b; },
    limit(n) { lim = n; return b; }, order() { return b; }, range() { return b; }, single() { return Promise.resolve({ data: rows()[0] || null }); },
    maybeSingle() { return Promise.resolve({ data: rows()[0] || null }); },
    delete() { mode = 'delete'; return b; },
    update(v) { mode = 'update'; b._v = v; return b; },
    upsert(r) { for (const x of [].concat(r)) { const k = keyOf(t, x); const i = (T[t] ||= []).findIndex((y) => k && keyOf(t, y) === k); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push({ ...x }); } return Promise.resolve({ error: null }); },
    insert(r) { (T[t] ||= []).push(...[].concat(r)); return Promise.resolve({ error: null }); },
    then(res, rej) {
      if (mode === 'update') { const d = rows(); for (const r of d) Object.assign(r, b._v); return Promise.resolve({ data: d, error: null }).then(res, rej); }
      if (mode === 'delete') { const d = rows(); T[t] = T[t].filter((r) => !d.includes(r)); return Promise.resolve({ error: null }).then(res, rej); }
      return Promise.resolve({ data: rows(), error: null, count: rows().length }).then(res, rej);
    },
  };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), storage: { from: () => ({ upload: async () => ({ error: null }), download: async () => ({ data: new Blob([new Uint8Array([37, 80, 68, 70])]) }), list: async () => ({ data: [] }), createSignedUrl: async () => ({ data: null }) }) }, auth: { getUser: async (j) => ({ data: { user: j === 'JWT-OWNER' ? { email: `tg${OWNER}@users.rentalpro.app` } : null } }), admin: { listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };

// ---- сохта Telegram ----
let sent = [], forwarded = 0, mid = 100;
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('api.telegram.org')) { const m = url.split('/').pop(); const body = typeof o.body === 'string' ? JSON.parse(o.body || '{}') : {}; sent.push({ m, ...body }); return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'x.jpg' } : { message_id: ++mid } })); }
  if (url.includes('/functions/v1/rp-group')) return Response.json({ handled: false }); // Transport гуруҳи ҳали уланмаган
  if (url.includes('/functions/v1/')) { forwarded++; return new Response('ok'); }
  return new Response('{}');
};

// ======== 1-қатлам: rp-hook2 ========
await import(build('rp-hook2'));
const hook2 = handler;
const call = async (upd, h = hook2) => { sent = []; forwarded = 0; await h(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
let n = 1;
const text = (from, t) => ({ message: { message_id: n++, from: { id: +from, first_name: 'Sinov' }, chat: { id: +from, type: 'private' }, text: t } });
const photo = (from, fid) => ({ message: { message_id: n++, from: { id: +from, first_name: 'Sinov' }, chat: { id: +from, type: 'private' }, photo: [{ file_id: fid, file_size: 1000 }] } });
const cfgv = (k) => (T.rp_config.find((r) => r.key === k) || {}).value;
const kbTexts = (x) => (x?.reply_markup?.keyboard || []).flat().map((b) => b.text);

// 1) «💰 Баланс»
let s = await call(text(DRV, '💰 Баланс'));
let bal = s.find((x) => x.m === 'sendMessage');
ok(bal && /Балансингиз/.test(bal.text) && /Қарзингиз/.test(bal.text), '«💰 Баланс» босилса баланс ва қарз чиқади');
ok(kbTexts(bal).join('|') === '💰 Баланс|🚗 Машинани қабул қилдим|↩️ Машинани қайтараман', 'пастда 3 та тугма: ' + kbTexts(bal).join(', '));
ok(forwarded === 0, 'баланс сўрови кейинги ботга узатилмайди');
const tidy1 = JSON.parse(cfgv('tidy:' + DRV) || '[]');
ok(tidy1.length === 2, 'баланс хабари ва сўров ўчириш учун эслаб қолинди (' + tidy1.length + ' та)');
s = await call(text(DRV, '/balans'));
ok(s.some((x) => /Балансингиз/.test(x.text || '')), 'эски «/balans» буйруғи ҳам ишлайди');

// Recreate the handler between messages. Only the mock database survives.
await call(text(DRV,'↩️ Машинани қайтараман'));
const firstPhoto = photo(DRV,'SIDE1');
await call(firstPhoto);
await import(build('rp-hook2'));
const restarted = handler;
await call(firstPhoto,restarted);
ok(JSON.parse(cfgv('car:'+DRV)).files.length===1,'қайта келган хабар иккинчи расм бўлиб саналмади');
s=await call(photo(DRV,'SIDE2'),restarted);
ok(s.some(x=>/2\/4 қабул/.test(x.text||'')),'бот қайта ишга тушгач иккинчи расмдан давом этди');
s=await call(text(DRV,'↩️ Машинани қайтараман'),restarted);
ok(JSON.parse(cfgv('car:'+DRV)).files.length===2 && s.some(x=>/3\/4/.test(x.text||'')),'такрорий бошлаш аввалги расмларни сақлайди');
s=await call(text(DRV,'🚗 Машинани қабул қилдим'),restarted);
ok(JSON.parse(cfgv('car:'+DRV)).type==='out' && s.some(x=>/Бекор қилиш/.test(x.text||'')),'амални алмаштириш расмларни аралаштирмайди');
const pendingCar=T.rp_config.find(x=>x.key==='car:'+DRV);
pendingCar.value=JSON.stringify({...JSON.parse(pendingCar.value),ts:Date.now()-3*3600e3-100});
s=await call(photo(DRV,'EXPIRED'),restarted);
ok(!forwarded && !cfgv('car:'+DRV) && s.some(x=>/муддати/.test(x.text||'')),'муддатдан кейин машина расми чекка ўтмади');
await call(photo(DRV,'NEXT-RECEIPT'),restarted);
ok(forwarded===1,'кейинги оддий чек қабул қилинади');

T.rp_config.find(x=>x.key==='car:'+DRV).value='{malformed';
s=await call(photo(DRV,'BAD-STATE'),restarted);
ok(!forwarded && !cfgv('car:'+DRV) && s.some(x=>/қабул қилинмади/.test(x.text||'')),'бузилган ҳолатда расм чекка ўтмади');

// 2) «🚗 Машинани қабул қилдим» — 4 томондан расм
s = await call(text(DRV, '🚗 Машинани қабул қилдим'));
ok(s.some((x) => x.m === 'sendMessage' && /1\/4/.test(x.text) && /олд томонини/.test(x.text)), 'қабул қилиш: «1/4 олд томонини» деб сўрайди');
ok(kbTexts(s[0]).includes('❌ Бекор қилиш'), 'расм пайтида «❌ Бекор қилиш» тугмаси бор');
for (const [i, side] of [[1, 'орқа'], [2, 'чап'], [3, 'ўнг']]) {
  s = await call(photo(DRV, 'P' + i));
  ok(s.some((x) => new RegExp(`${i}/4 қабул`).test(x.text || '') && new RegExp(`${i + 1}/4: машинанинг ${side}`).test(x.text || '')) && forwarded === 0, `${i}-расм қабул қилинди, ${side} томонини сўрайди, чек деб ҳисобланмайди`);
}
s = await call(photo(DRV, 'P4'));
const groups = s.filter((x) => x.m === 'sendMediaGroup');
ok(groups.length === 2 && groups.every((g) => g.media.length === 4), '4 та расм эга ва ходимга юборилди (' + groups.length + ' кишига)');
ok(groups[0] && /қабул қилди/.test(groups[0].media[0].caption) && /Sinov Haydovchi/.test(groups[0].media[0].caption) && /01X000XX/.test(groups[0].media[0].caption), 'расм остида: «қабул қилди», ҳайдовчи исми ва машина рақами');
ok(groups[0] && groups[0].media.map((m) => m.media).join(',') === 'P1,P2,P3,P4', 'расмлар тартиби тўғри');
ok(s.some((x) => x.chat_id === +DRV && /4 та расм юборилди/.test(x.text || '')), 'ҳайдовчига «4 та расм юборилди» деб жавоб');
ok(!cfgv('car:' + DRV) && forwarded === 0, 'расм тугади, ҳолат тозаланди');
ok(!T.rp_docs.some((r) => r.coll === 'documents' || r.coll === 'acts'), 'расмлар иловага ўзи ёзилмади');

// 3) ҳолат йўқ пайтда расм — аввалгидек чек сифатида кейинги ботга узатилади
s = await call(photo(DRV, 'CHECK'));
ok(forwarded === 1, 'оддий расм (чек) аввалгидек кейинги ботга узатилади');

// 4) «↩️ Машинани қайтараман» ва бекор қилиш
s = await call(text(DRV, '↩️ Машинани қайтараман'));
ok(s.some((x) => /Машинани қайтариш/.test(x.text || '')), 'қайтариш ҳам 4 та расм сўрайди');
s = await call(photo(DRV, 'R1'));
s = await call(text(DRV, '❌ Бекор қилиш'));
ok(s.some((x) => /Бекор қилинди/.test(x.text || '')) && !cfgv('car:' + DRV), '«Бекор қилиш» ҳолатни тозалайди');
s = await call(photo(DRV, 'CHECK2'));
ok(forwarded === 1, 'бекор қилингандан кейин расм яна чек сифатида кетади');
s = await call(text(DRV, '↩️ Машинани қайтараман'));
for (const f of ['A', 'B', 'C', 'D']) s = await call(photo(DRV, f));
const offers = s.filter(x => x.reply_markup?.inline_keyboard?.flat().some(b => b.callback_data?.startsWith('ret:')));
ok(offers.length === 1 && String(offers[0].chat_id) === OWNER, 'қайтариш тугмалари фақат эгасига борди');
const g2 = s.filter((x) => x.m === 'sendMediaGroup');
ok(g2.length === 2 && g2.every(x => x.media.length === 4 && /қайтариш учун расм юборди/.test(x.media[0].caption)), 'қайтаришда ҳам 4 та расм ходимларга борди');

// 5) шартнома: «Розиман» тугмаси йўқ
sent = [];
const rs = await hook2(new Request('https://x/', { method: 'POST', headers: { authorization: 'Bearer JWT-OWNER' }, body: JSON.stringify({ job: 'rentsend', id: 'r1', asset: 'a1' }) }));
const rj = await rs.json();
const cm = sent.find((x) => x.m === 'sendMessage');
ok(rj.ok && cm && /Ижара шартномаси/.test(cm.text), 'шартнома ҳайдовчига юборилди');
ok(cm && !JSON.stringify(cm).includes('Розиман') && !cm.reply_markup?.inline_keyboard, 'шартнома хабарида «Розиман» тугмаси йўқ');

// ======== 3-қатлам: rp-bot (чек) ========
await import(build('rp-bot'));
const bot = handler;
// /start: уланган ҳайдовчига тугмалар
s = await call(text(DRV, '/start'), bot);
ok(s.some((x) => kbTexts(x).includes('💰 Баланс') && /Машинани қабул қилдим/.test(x.text || '')), 'уланган ҳайдовчи /start босса тугмалар ва изоҳ чиқади');
s = await call(text(DRV, 'салом'), bot);
ok(s.some((x) => kbTexts(x).includes('💰 Баланс')) && !s.some((x) => /бот ёпиқ/.test(x.text || '')), 'ҳайдовчи бошқа нарса ёзса «бот ёпиқ» эмас, тугмалар чиқади');

// чек тасдиқланади: ҳайдовчига хабар бормайди, баланс хабарлари ўчади
const before = JSON.parse(cfgv('tidy:' + DRV) || '[]');
T.rp_receipts.push({ id: 'rc000001-x', user_id: OUID, contract_id: 'r:r1', chat_id: DRV, amount: 300000, paid_date: '2026-12-15', status: 'pending', provider: 'Click' });
const press = (from, data) => ({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: +from }, message_id: 7, caption: 'Янги тўлов чеки\n\nПулнинг картангизга тушганини текширинг:' } } });
s = await call(press(OWNER, 'rc:ok:rc000001-x'), bot);
ok(!s.some((x) => x.m === 'sendMessage' && String(x.chat_id) === DRV), 'чек тасдиқланди: ҳайдовчига хабар бормади');
const dels = s.filter((x) => x.m === 'deleteMessage' && String(x.chat_id) === DRV).map((x) => x.message_id);
ok(before.length >= 2 && before.every((i) => dels.includes(i)), 'баланс хабари ва сўрови ўчирилди (' + dels.length + ' та)');
ok(T.rp_docs.some((r) => r.coll === 'ops' && r.data.rental === 'r1' && r.data.amount === 300000), 'тўлов иловага ёзилди (300 000 сўм)');
ok(JSON.parse(cfgv('tidy:' + DRV)).length === 0, 'ўчириш рўйхати тозаланди');
ok(s.some((x) => x.m === 'editMessageCaption' && /ҚАБУЛ ҚИЛИНДИ/.test(x.caption) && /қарз/i.test(x.caption)), 'эгага «ҚАБУЛ ҚИЛИНДИ» ва қолган қарз кўринади');

// чек рад этилади: ҳайдовчига хабар бормайди
T.rp_receipts.push({ id: 'rc000002-y', user_id: OUID, contract_id: 'r:r1', chat_id: DRV, amount: 50000, paid_date: '2026-12-15', status: 'pending' });
s = await call(press(OWNER, 'rc:no:rc000002-y'), bot);
ok(!s.some((x) => x.m === 'sendMessage' && String(x.chat_id) === DRV), 'чек рад этилди: ҳайдовчига хабар бормади');
ok(s.some((x) => x.m === 'editMessageCaption' && /РАД ЭТИЛДИ/.test(x.caption)) && T.rp_receipts.find((r) => r.id === 'rc000002-y').status === 'rejected', 'эгада «РАД ЭТИЛДИ» деб белгиланди');
ok(T.rp_docs.filter((r) => r.coll === 'ops').length === 1, 'рад этилган чек иловага ёзилмади');

console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Ҳайдовчи боти: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
