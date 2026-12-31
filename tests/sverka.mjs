// v317: кунлик сверка (21:00), инвестор тўлаган катта таъмир ва ойлик инвестор ҳисоботи. Ботнинг ҳақиқий коди сохта база ва сохта Telegram билан.
// Ҳамма исм ва рақам ўйлаб топилган. Ишга тушириш: node tests/sverka.mjs
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpsv-')), fn = path.join(root, 'supabase', 'functions', 'rp-bot');
let src = inlineTs(fs.readFileSync(path.join(fn, 'index.ts'), 'utf8')).replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '')
  .replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '')) + '\nglobalThis.__p={cashHold,monCalc,monText,invBalance,loadUser,runMonthReport};';
for (const f of ['parse.js', 'qa.js']) src = src.replace(`"./${f}"`, JSON.stringify(pathToFileURL(path.join(fn, f)).href));
fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);
const OWNER = '1000', MA = '2000', MZ = '3000', INV = '4000', NOBODY = '5000', OUID = 'u-owner';
const iso = (n) => new Date(Date.now() + 5 * 36e5 - n * 864e5).toISOString().slice(0, 10), D0 = iso(0);
let T, down = false, blocked = [];
const doc = (coll, id, data) => T.rp_docs.push({ user_id: OUID, coll, id, data });
function reset() {
  down = false; blocked = [];
  T = { rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true, report: true, note: null }, { tg_id: MA, role: 'user', shared: true, can_approve: true, report: true, note: 'Мухаммадали' }, { tg_id: MZ, role: 'user', shared: true, can_approve: true, note: 'x' }, { tg_id: INV, role: 'user', shared: true, can_approve: true, note: 'Инвестор' }],
    rp_profiles: [{ tg_id: MZ, name: 'Manzul' }], rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }], rp_docs: [], rp_receipts: [], rp_tenant_chats: [] };
}
const cnt = () => T.rp_docs.filter((r) => r.coll === 'settings' && r.id.startsWith('cash-'));
function q(t) {
  const f = []; let mode = 'select', val, lim = 0;
  const run = () => {
    const rows = (T[t] ||= []).filter((r) => f.every((g) => g(r)));
    if (mode === 'insert') {
      if (down && t === 'rp_docs') return { data: null, error: { message: 'connection lost' } };
      if (t === 'rp_config' ? T[t].some((r) => r.key === val.key) : T[t].some((r) => r.coll === val.coll && r.id === val.id)) return { data: null, error: { code: '23505', message: 'duplicate key' } };
      T[t].push(val); return { data: [val], error: null };
    }
    if (mode === 'update') rows.forEach((r) => Object.assign(r, val));
    return { data: lim ? rows.slice(0, lim) : rows, error: null };
  };
  const one = () => { const r = run(); return Promise.resolve({ ...r, data: r.data?.[0] || null }); };
  const b = { select: () => b, order: () => b, range: () => b, limit(n) { lim = n; return b; }, eq(k, v) { f.push((r) => String(r[k]) === String(v)); return b; }, neq(k, v) { f.push((r) => r[k] !== v); return b; }, in(k, v) { f.push((r) => v.includes(r[k])); return b; }, contains(k, v) { f.push((r) => Object.entries(v).every(([a, c]) => r[k]?.[a] === c)); return b; },
    insert(v) { mode = 'insert'; val = v; return b; }, update(v) { mode = 'update'; val = v; return b; },
    upsert(x) { const i = (T[t] ||= []).findIndex((y) => t === 'rp_config' ? y.key === x.key : y.id === x.id && y.coll === x.coll); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push(x); return Promise.resolve({ error: null }); },
    single: one, maybeSingle: one, then: (a, c) => Promise.resolve(run()).then(a, c) };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async (n) => ({ data: n === 'rp_user_ids' ? [OUID] : 'TOKEN', error: null }), storage: { from: () => ({}) }, auth: { admin: { getUserById: async () => ({ data: { user: { user_metadata: { tg_id: OWNER } } } }), listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } } }) };
let handler, sent = [], n = 100; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
globalThis.fetch = async (url, o = {}) => { const m = String(url).split('/').pop(), body = JSON.parse(o.body || '{}'); sent.push({ m, ...body }); const bad = blocked.includes(String(body.chat_id)); return new Response(JSON.stringify(bad ? { ok: false, description: 'chat not found' } : { ok: true, result: { message_id: ++n } })); };
await import(pathToFileURL(path.join(tmp, 'bot.js')).href);
const { cashHold, monCalc, monText, invBalance, loadUser, runMonthReport } = globalThis.__p;
const cron = async (job, h = {}) => { sent = []; return (await handler(new Request('https://x/', { method: 'POST', headers: { 'x-cron-secret': 'C', ...h }, body: JSON.stringify({ job }) }))).json(); };
const post = async (upd) => { sent = []; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
const press = (data, from = MA) => post({ callback_query: { id: 'q', from: { id: +from }, data, message: { chat: { id: +from }, message_id: 7 } } });
const say = (text, from = MA, reply = '') => post({ message: { message_id: 9, from: { id: +from }, chat: { id: +from, type: 'private' }, text, ...(reply ? { reply_to_message: { message_id: 7, text: reply } } : {}) } });
const txt = (s = sent) => s.filter((x) => /sendMessage|editMessageText/.test(x.m)).map((x) => x.text).join('\n'), to = (c) => sent.filter((x) => x.m === 'sendMessage' && String(x.chat_id) === c), kb = (c) => (to(c)[0]?.reply_markup?.inline_keyboard || []).flat().map((b) => b.callback_data);
const start = () => { reset(); doc('settings', 'cash-1', { amount: 5000000, date: iso(2), time: '10:00', ts: 1 }); doc('ops', 'a', { kind: 'in', type: 'Автомобиль ижараси', vehicle: 'v1', amount: 800000, date: D0, ts: 5 }); doc('ops', 'b', { kind: 'out', type: 'Мой', vehicle: 'v1', amount: 100000, date: D0, ts: 5 });
  doc('ops', 'c', { kind: 'out', type: 'Таъмирлаш', vehicle: 'v1', payer: 'investor', amount: 9000000, date: D0, ts: 5 }); doc('ops', 'd', { kind: 'in', type: 'Депозит', amount: 3000000, date: D0, ts: 5 }); doc('payouts', 'p', { investor: 'i1', amount: 700000, date: D0, ts: 5 }); };
const WANT = 5000000 + 800000 - 100000 - 700000;

// 1. Савол
start(); let r = await cron('cashcheck');
ok(r.sent === 2 && to(MA).length === 1 && to(MZ).length === 1 && !to(OWNER).length && !to(INV).length, 'савол фақат Мухаммадалига (Manzul профили ҳам) боради');
ok(/5 000 000 сўм/.test(txt()) && /тушди: 800 000/.test(txt()) && /Харажат: 100 000/.test(txt()) && /берилди: 700 000/.test(txt()) && !/3 000 000|9 000 000/.test(txt()), 'ҳисоб: инвестор тўлаган таъмир ва депозит қўлдаги пулга тегмади');
ok(kb(MA).join() === `ch:ok:${D0}:${WANT},ch:no:${D0}` && kb(MA).every((x) => Buffer.byteLength(x) <= 64), 'иккита тугма');
r = await cron('cashcheck'); ok(r.sent === 0 && r.skipped === 1 && !sent.length, 'крон икки марта ишласа ҳам бир кунда битта савол');
ok((await handler(new Request('https://x/', { method: 'POST', headers: { 'x-cron-secret': 'BAD' }, body: '{"job":"cashcheck"}' }))).status === 403, 'бегона сўров рад этилади');
// 2. «Ҳа»
await press(`ch:ok:${D0}:${WANT}`); ok(cnt().length === 2 && cnt()[1].data.amount === WANT && cnt()[1].data.was === WANT && cnt()[1].data.by === 'Мухаммадали' && sent.filter((x) => x.m === 'editMessageText').length === 2 && !to(OWNER).length, '«Ҳа»: санаш ёзилди, иккала профилда савол ёпилди');
await press(`ch:ok:${D0}:${WANT}`, MZ); ok(cnt().length === 2 && /аввал ёзилган/.test(JSON.stringify(sent)), 'иккинчи профилдан босса такрор ёзилмайди');
await say('4 000 000', MA, 'Кунлик сверка · ' + D0.split('-').reverse().join('.')); ok(cnt().length === 2, 'ёпилган сверкага жавоб ёзувни ўзгартирмайди');
// 3. Бошқа сумма ва фарқ
start(); await cron('cashcheck'); await say('4850000'); ok(cnt().length === 1, 'тугма босилмасдан ёзилган бегона сон санаш эмас');
await press(`ch:no:${D0}`); ok(sent.some((x) => x.reply_markup?.force_reply), '«Бошқа сумма»: сонини сўрайди');
for (const bad of ['5 млн', '1.5', '4,85']) await say(bad, MA, 'Кунлик сверка · ' + D0.split('-').reverse().join('.')), ok(cnt().length === 1 && /Тушунмадим/.test(txt()), 'ноаниқ сумма тахмин қилинмайди: ' + bad);
await say('4 850 000'); ok(cnt().length === 2 && cnt()[1].data.amount === 4850000 && /Фарқ −150 000/.test(txt()) && /Фарқ −150 000/.test(to(OWNER)[0]?.text), 'фарқ −150 000: ёзилди, эгага ҳам хабар борди');
ok(!to(INV).length, 'рўйхатда бўлмаса, бошқа ходимга бормайди');
start(); T.rp_config.push({ key: 'gps_alert_to', value: `${INV}, ${OWNER}, ${NOBODY}` }); r = await cron('cashcheck'); ok(r.sent === 2 && !to(INV).length, 'савол барибир фақат Мухаммадалига');
await press(`ch:no:${D0}`); await say('4 850 000'); ok(/Фарқ −150 000/.test(to(INV)[0]?.text) && to(INV).length === 1 && to(OWNER).length === 1 && !to(NOBODY).length, 'v323: фарқ Бекзодга ҳам биттадан боради, рухсати йўқ одамга бормайди');
ok(cashHold(await loadUser(OUID)) === 4850000, 'шундан кейин ҳисоб янги рақамдан юради');
// 4. Саволдан кейин ёзув тушса
start(); await cron('cashcheck'); doc('ops', 'e', { kind: 'in', type: 'Автомобиль ижараси', amount: 200000, date: D0, ts: 6 });
await press(`ch:ok:${D0}:${WANT}`); ok(cnt().length === 1 && /5 200 000/.test(txt()), 'саволдан кейин пул тушса, эски рақамга «Ҳа» ёзилмайди, янгиси сўралади');
// 5. Бошланғич сумма йўқ
start(); T.rp_docs = T.rp_docs.filter((x) => x.coll !== 'settings'); await cron('cashcheck'); ok(/ҳали киритилмаган/.test(txt()) && !/бўйича қўлингизда/.test(txt()) && to(MA)[0].reply_markup.force_reply, 'бошланғич сумма йўқ: рақам кўрсатилмайди, сўралади');
await say('6 000 000', MA, to(MA)[0].text.replace(/<[^>]+>/g, '')); ok(cnt().length === 1 && cnt()[0].data.amount === 6000000 && !('was' in cnt()[0].data), 'биринчи жавоб бошланғич сумма бўлади');
// 6. Хато, ҳуқуқ, ёзиб бўлмаслик
start(); await cron('cashcheck'); down = true; await press(`ch:ok:${D0}:${WANT}`); ok(cnt().length === 1 && /Сақланмади/.test(JSON.stringify(sent)), 'база хатоси: «Ёзилди» дейилмайди'); down = false; await press(`ch:ok:${D0}:${WANT}`); ok(cnt().length === 2, 'қайта босилса ёзилади');
start(); await cron('cashcheck'); await press(`ch:ok:${D0}:${WANT}`, NOBODY); ok(cnt().length === 1, 'бегона одам ёза олмайди');
start(); blocked = [MA, MZ]; await cron('cashcheck'); ok(/сўралмади/.test(to(OWNER)[0]?.text || ''), 'Мухаммадалига етмаса, эга билади');
// 7. Инвесторга тегадиган пул
start(); ok(invBalance(await loadUser(OUID), { id: 'i1', share: 100, since: iso(9) }).earned === 700000, 'инвестор ўзи тўлаган таъмир унга бериладиган пулни камайтирмайди');
// 8. Ойлик ҳисобот
reset(); doc('vehicles', 'v1', { name: 'Test Car', plate: '01A000AA' }); doc('rentals', 'r1', { vehicle: 'v1' });
doc('ops', '1', { kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', amount: 9000000, date: '2026-10-03' }); doc('ops', '2', { kind: 'in', type: 'Ижара', contract: 'c', amount: 1800000, date: '2026-10-04' }); doc('ops', '3', { kind: 'out', type: 'Шина', vehicle: 'v1', amount: 2000000, date: '2026-10-05' });
doc('ops', '4', { kind: 'out', type: 'Таъмирлаш', vehicle: 'v1', payer: 'investor', amount: 5000000, date: '2026-10-06' }); doc('ops', '5', { kind: 'out', type: 'Рўйхатдан ўтказиш', vehicle: 'v1', capex: true, amount: 300000, date: '2026-10-06' }); doc('ops', '6', { kind: 'in', type: 'Депозит', amount: 4000000, date: '2026-10-07' }); doc('ops', '7', { kind: 'in', type: 'Ижара', amount: 1, date: '2026-11-01' });
doc('payouts', 'p1', { amount: 6000000, date: '2026-10-20' }); doc('payouts', 'p2', { amount: 777, date: '2026-10-20', void: true });
const x = monCalc(await loadUser(OUID), '2026-10'); ok(x.inc === 10800000 && x.out === 2300000 && x.pay === 6000000 && x.left === 2500000 && x.own === 5000000, 'тушди 10,8 − харажат 2,3 − инвесторга 6 = қолди 2,5 млн; инвестор тўлагани алоҳида');
ok(x.cars[0].inc === 9000000 && x.cars[0].out === 7000000 && x.cars[0].net === 2000000, 'машина соф фойдаси: 9 − 7 = 2 млн (инвестор тўлаган таъмир ҳам харажат, таннарх кирмайди)');
sent = []; r = await runMonthReport('2026-10'); ok(r.sent === 2 && /Инвестор ҳисоботи: Октябр 2026/.test(txt()) && /Test Car 01A000AA: <b>2 000 000/.test(txt()), 'ҳисобот фақат ҳисобот ҳуқуқи борларга боради');
r = await runMonthReport('2026-10'); ok(r.sent === 0, 'бир ой учун икки марта юборилмайди');
console.log(fails ? `\n${fails} та хато` : '\n✅ Кунлик сверка: ҳаммаси жойида'); process.exit(fails ? 1 : 0);
