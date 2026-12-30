// 27-иш: хато журнали. Шахсий маълумот тушмаслиги, бот хатоси ёзилиши, эгага хабар қоидалари. Маълумотлар сунъий.
import { execFileSync } from 'child_process';
const esb = process.env.ESB || 'web/node_modules/.bin/esbuild';
for (const f of ['errclean', 'erralert', 'safe']) execFileSync(esb, [`supabase/functions/_shared/${f}.ts`, '--bundle', '--format=esm', `--outfile=/tmp/rp-${f}-t.mjs`, '--log-level=error']);
let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) bad++; };
const { cleanErr, cleanStack, errCode, SKIP } = await import('/tmp/rp-errclean-t.mjs');
const { pick } = await import('/tmp/rp-erralert-t.mjs');
const PII = ['Алишер', 'Намунов', 'ALISHER', 'NAMUNOV', 'Alisher', 'Namunov', '901234567', '90 123', 'AA1234567', '12345678901234', '300 000', '300000', '101 AA', 'user.name', 'secret', 'b.jpg'];
const dirty = ['Бу одам: Алишер Намунов топилмади', 'driver ALISHER NAMUNOV not found', 'no photo for Alisher Namunov', 'phone +998 90 123 45 67 invalid', 'tel 998901234567', 'passport AA1234567 duplicate', 'pinfl 12345678901234', 'amount 300 000 сўм', 'sum=300000', 'plate 01 A 101 AA', 'bad mail user.name@mail.uz', 'Unexpected token \'А\', "Алишер Намунов" is not valid JSON', 'GET https://x.uz/a/b.jpg?token=secret&n=1 failed', 'Key (name)=(Алишер Намунов) already used', '«Алишер» файли', 'upload 358_Алишер_Намунов.pdf failed'];
for (const d of dirty) { const c = cleanErr(d); ok(!PII.some((p) => c.includes(p)), 'тозаланди: ' + c); }
for (const [a, b] of [["Cannot read properties of undefined (reading 'daily')"], ['null value in column "user_id" violates not-null constraint'], ['Internal Server Error'], ['x.map is not a function'], ['mount cartop']]) ok(cleanErr(a) === (b || a), 'маъноси қолди: ' + a);
const st = cleanStack("TypeError: Алишер Намунов 901234567\n    at carTop (https://a.uz/x/index.html?v361:3517:120)\n    at async render (https://a.uz/x/r/rp-react.js?v361:9:44881)\nrow@https://a.uz/index.html:12:5");
ok(st === 'carTop index.html:3517:120 < render rp-react.js:9:44881 < row index.html:12:5', 'код жойи: ' + st);
ok(errCode({ code: '42501' }) === '42501' && errCode({ status: 500 }) === '500' && errCode({ code: 'Алишер' }) === '' && errCode(null) === '', 'хато коди');
ok(SKIP.test('TypeError: Failed to fetch') && SKIP.test('Bad Request: chat not found') && !SKIP.test("Cannot read properties of null (reading 'id')"), 'интернет йўқлиги хато саналмайди');
// Эгага хабар
const T = (h, m = 0, d = 30) => Date.UTC(2026, 11, d, h - 5, m), R = (id, msg, ts, x = {}) => ({ id, data: { msg, ts, page: 'vehicles:c0', ver: '361', ...x } });
let r = pick([R('a', 'x is null', T(14)), R('b', 'x is null', T(14, 5)), R('c', 'boom <b>', T(14, 6), { app: 'rp-hook', ver: '', page: '' })], {}, T(14, 10));
ok(/Янги хато: 2 та/.test(r.text) && /Машиналар<\/b>, 14:05, v361, 2 марта/.test(r.text) && /Бот: rp-hook<\/b>, 14:06\n/.test(r.text) && /boom &lt;b&gt;/.test(r.text), 'янги хатолар битта хабарда');
ok(!/c0/.test(r.text), 'хабарда машина белгиси йўқ');
let r2 = pick([R('a', 'x is null', T(14)), R('b', 'x is null', T(14, 5)), R('d', 'x is null', T(15))], r.st, T(15, 10));
ok(r2.text === '' && r2.st.seen.includes('d'), 'бир хил хато шу куни қайта хабар қилинмайди');
ok(pick([R('e', 'x is null', T(9, 0, 31))], r2.st, T(9, 10, 31)).text !== '', 'эртаси куни такрорланса, яна хабар келади');
r = pick([R('n', 'night', T(23))], {}, T(23, 10)); ok(r.text === '' && !(r.st.seen || []).length, 'тунда хабар йўқ');
ok(/23:00/.test(pick([R('n', 'night', T(23))], r.st, T(8, 0, 31)).text), 'тунги хато эрталаб 8:00 да келади');
ok(pick([R('o', 'old', T(14, 0, 28))], {}, T(14)).text === '' && pick([], {}, T(14)).text === '', 'эски хато ва бўш журналда хабар йўқ');
ok(/яна 3 та/.test(pick([...Array(8)].map((_, i) => R('m' + i, 'err ' + 'abcdefgh'[i], T(12))), {}, T(12, 1)).text), 'кўп хато битта қисқа хабарда');
// Бот функцияси: хато журналга ёзилади, ботнинг жавоби ўзгармайди
const calls = [], env = { SUPABASE_URL: 'http://db', SUPABASE_SERVICE_ROLE_KEY: 'k' }; let handler, dbDown = false;
globalThis.Deno = { env: { get: (k) => env[k] }, serve: (h) => { handler = h; return {} } };
globalThis.fetch = async (u, o) => { calls.push([String(u), o]); if (dbDown) throw new Error('down'); return new Response(/rp_owner_uid/.test(u) ? '"uid-1"' : '', { status: 200 }) };
const E = console.error; const printed = []; console.error = (...a) => printed.push(a);
const { logErr } = await import('/tmp/rp-safe-t.mjs');
globalThis.Deno.serve(async (q) => { if (/boom/.test(q.url)) throw new Error('Алишер Намунов 901234567 топилмади'); console.error('fine pay', Object.assign(new Error('permission denied for table rp_docs'), { code: '42501' })); return new Response('ok') });
const a1 = await (await handler(new Request('http://x/rp-hook/a'), {})).text(); await new Promise((r) => setTimeout(r, 20));
const w = calls.filter(([u]) => /\/rp_docs$/.test(u)).map(([, o]) => JSON.parse(o.body));
ok(a1 === 'ok' && w.length === 1 && w[0].user_id === 'uid-1' && w[0].coll === 'errlog' && w[0].data.app === 'rp-hook' && w[0].data.code === '42501' && /fine pay permission denied/.test(w[0].data.msg), 'бот хатоси журналга ёзилди: ' + JSON.stringify(w[0]?.data?.msg));
ok((await handler(new Request('http://x/rp-hook/boom'), {})).status === 500, 'ушланмаган хатода жавоб аввалгидек 500'); await new Promise((r) => setTimeout(r, 20));
const w2 = calls.filter(([u]) => /\/rp_docs$/.test(u)).map(([, o]) => o.body);
ok(w2.length === 2 && !/Намунов|901234567/.test(w2[1]), 'бот журналида исм ва рақам йўқ: ' + JSON.parse(w2[1]).data.msg);
await handler(new Request('http://x/rp-hook/a'), {}); await new Promise((r) => setTimeout(r, 20));
ok(calls.filter(([u]) => /\/rp_docs$/.test(u)).length === 2, 'бир хил хато қайта ёзилмайди');
dbDown = true; ok(await logErr([new Error('other thing')]) === undefined && printed.length >= 3, 'база ишламаса ҳам бот тўхтамайди');
console.error = E;
console.log(bad ? 'FAIL: ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
