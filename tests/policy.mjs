// 22-иш (30.12, эга «Ҳа, қил»): бот суғурта полисидаги муддатни ўқийди. Ишга тушириш: node tests/policy.mjs
// Ботнинг ҳақиқий коди сохта база, сохта Telegram ва сохта OCR билан ишлайди. Ҳақиқий мижоз маълумоти йўқ.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpfine-'));
const src = fs.readFileSync(path.join(root, 'supabase', 'functions', 'rp-hook', 'index.ts'), 'utf8')
  .replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href))
  .replace(/^import "\.\.\/_shared\/safe\.ts";$/m, '') + '\n(globalThis as any).__t = { parsePolicy, parseFine, fullPlate, looksFine, fineSure, rentersOn, cropScale, nearPlate, pngGray, grayPng, grayParts };\n';
fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);

const OWNER = '1000', UID = 'u-owner';
const T = {
  rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }], rp_ocrlog: [], rp_profiles: [],
  rp_config: [{ key: 'webhook_secret', value: 'S' }, { key: 'cron_secret', value: 'C' }],
  rp_docs: [
    { user_id: UID, coll: 'vehicles', id: 'v1', data: { name: 'Test', plate: '01 A 777 AA' } },
    { user_id: UID, coll: 'vehicles', id: 'v2', data: { name: 'Test2', plate: '01 B 555 BB' } },
    { user_id: UID, coll: 'rentals', id: 'r0', data: { vehicle: 'v1', from: '2026-02-01', end: '2026-10-01', daily: 0, tenant: 'Эски Ҳайдовчи' } }, // эски ёзув: кунлик нарх 0
    { user_id: UID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', from: '2026-12-01', daily: 300000, tenant: 'Тест Ҳайдовчи', driver: 'd1' } },
  ],
};
function q(t) {
  const f = []; let lim = 0;
  const rows = () => { const x = (T[t] ||= []).filter((r) => f.every((p) => p(r))); return lim ? x.slice(0, lim) : x; };
  const b = {
    select: () => b, order: () => b, range: () => b, eq: (k, v) => { f.push((r) => r[k] === v); return b; }, neq: (k, v) => { f.push((r) => r[k] !== v); return b; }, in: (k, v) => { f.push((r) => v.includes(r[k])); return b; }, limit: (n) => { lim = n; return b; },
    maybeSingle: async () => ({ data: rows()[0] || null }),
    upsert: async (r) => { const i = T[t].findIndex((y) => t === 'rp_docs' ? y.coll === r.coll && y.id === r.id : y.key === r.key); if (i >= 0) T[t][i] = r; else T[t].push(r); return { error: null }; },
    update: (v) => { if (T.__err) return { eq() { return this; }, then: (a) => a({ error: { message: 'узилди' } }) }; setTimeout(() => 0); b.__up = v; return b; }, delete: () => b,
    insert: async (r) => { if (t === 'rp_docs' && T[t].some((y) => y.coll === r.coll && y.id === r.id)) return { error: { code: '23505', message: 'duplicate' } }; T[t].push(...[].concat(r)); return { error: null }; },
    then: (a, z) => { if (b.__up) rows().forEach((r) => Object.assign(r, b.__up)); return Promise.resolve({ data: rows(), error: null }).then(a, z); },
  };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), storage: { from: () => ({ upload: async () => ({ error: null }) }) }, auth: { admin: { listUsers: async () => ({ data: { users: [{ id: UID, email: `tg${OWNER}@users.rentalpro.app` }] } }) } } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let sent = [], forwarded = 0, OCR = '';
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('api.ocr.space')) return new Response(JSON.stringify({ ParsedResults: [{ ParsedText: OCR }] }));
  if (url.includes('/file/bot')) return new Response(new Uint8Array([1, 2, 3, 4]));
  if (url.includes('api.telegram.org')) { const m = url.split('/').pop(); sent.push({ m, ...(typeof o.body === 'string' ? JSON.parse(o.body) : {}) }); return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'x.jpg' } : {} })); }
  if (url.includes('/functions/v1/rp-group')) return Response.json({ handled: false }); // Transport гуруҳи ҳали уланмаган
  if (url.includes('/functions/v1/')) { forwarded++; return new Response('ok'); }
  return new Response('{}');
};
await import(pathToFileURL(path.join(tmp, 'bot.js')).href);
const { parsePolicy } = globalThis.__t;
const photo = async (text) => { OCR = text; sent = []; forwarded = 0; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify({ message: { message_id: 1, from: { id: +OWNER }, chat: { id: +OWNER, type: 'private' }, photo: [{ file_id: 'F', file_size: 9 }] } }) })); return sent.filter((x) => x.m === 'sendMessage').map((x) => x.text).join('\n'); };
const car = () => T.rp_docs.find((r) => r.id === 'v1').data, files = () => T.rp_docs.filter((r) => r.coll === 'documents' && r.data.kind === 'Суғурта').map((r) => r.data);
const asks = () => sent.filter((x) => x.reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('chg:y:'));
const Y = new Date(Date.now() + 5 * 3600e3).getUTCFullYear();
const POL = (from, to) => `SUG'URTA POLISI\nСТРАХОВОЙ ПОЛИС\nпо обязательному страхованию гражданской ответственности\nSug'urta polisining amal qilish muddati/Период действия страхового полиса:\nc ${from} y./r. dan\n${to ? `по ${to} y./r. gacha\n` : ''}TEST\n01A777AA`;

// ой номлари: ўзбекча, русча, кирилл; қўштирноқ ва «I» хато ўқилиши
for (const [a, b, want] of [
  ['«11» Avgust 2026', '«10» Avgust 2027', '2027-08-10'], ['«11» Августа 2026', '«10» Августа 2027', '2027-08-10'], ['«11» август 2026', '«10» август 2027', '2027-08-10'],
  ['«08» Декабря 2026', '«07» Декабря 2027', '2027-12-07'], ['«08» декабр 2026', '«07» декабр 2027', '2027-12-07'], ['<11> Avgust 2026', '<10> Avgust 2027', '2027-08-10'],
  ['«03» lyul 2026', '«02» lyul 2027', '2027-07-02'], ['«03» lyun 2026', '«02» lyun 2027', '2027-06-02'], ['«03» Июня 2026', '«02» Июня 2027', '2027-06-02'], ['«03» Мая 2026', '«02» Мая 2027', '2027-05-02'],
  ['«1» Sentabr 2026', '«31» Avgust 2027', '2027-08-31'], ['12.08.2026', '11.08.2027', '2027-08-11'],
]) { const p = parsePolicy(POL(a, b)); ok(p?.kind === 'insuranceUntil' && p.until === want && !p.guess, `${b} → ${p?.until}`); }

// бўш бўлса ўзи ёзади, санаси файлнинг ўзига ҳам тушади
await photo(POL(`«11» Августа ${Y}`, `«10» Августа ${Y + 1}`));
ok(car().insuranceUntil === `${Y + 1}-08-10` && !asks().length, 'муддат машина карточкасига ўзи ёзилди');
ok(files().length === 1 && files()[0].until === `${Y + 1}-08-10`, 'муддат файлнинг ўзида ҳам бор');
// аввал сақланган санасиз файл қайта ташланса, санаси тўлади, нусха кўпаймайди
delete T.rp_docs.find((r) => r.coll === 'documents' && r.data.kind === 'Суғурта').data.until;
await photo(POL(`«11» Августа ${Y}`, `«10» Августа ${Y + 1}`));
ok(files().length === 1 && files()[0].until === `${Y + 1}-08-10` && !asks().length, 'эски санасиз файл қайта ташланди: санаси тўлди, иккинчи нусха йўқ');
// иловада бошқа сана: ўзи алмашмайди, сўралади
await photo(POL(`«21» Августа ${Y}`, `«20» Августа ${Y + 1}`));
ok(car().insuranceUntil === `${Y + 1}-08-10` && asks().length === 1 && /Суғурта: .+ → <b>20\.08\./.test(asks()[0].text), 'иловада бошқа сана: сўралди, ўзи алмашмади');
// эски полис янгисини босмайди
await photo(POL(`«11» Августа ${Y - 2}`, `«10» Августа ${Y - 1}`));
ok(car().insuranceUntil === `${Y + 1}-08-10` && !asks().length && sent.some((x) => /муддати ўтган/.test(x.text || '')), 'муддати ўтган полис: ўзгармади, айтилди');
// фақат бошланиш санаси ўқилса: тахмин ўзи ёзилмайди
delete car().insuranceUntil;
T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'documents');
await photo(POL('«11» Avgust ' + (Y - 1)));
ok(!car().insuranceUntil && asks().length === 1 && /ёзилмаган → <b>/.test(asks()[0].text), 'тугаш санаси ўқилмади: 12 ойлик тахмин ёзилмади, сўралди');
ok(files().length === 1 && !files()[0].until, 'тахминий сана файлга ҳам ёзилмади');
// жавобгарлик маълумотномаси суғурта деб олинмайди
await photo("Yo'l harakati qoidabuzarligi bo'yicha javobgarlik boshqa shaxsga o'tkazilganligi haqida ma'lumotnoma\nHujjat yaratilgan sana: 17/05/2026, 11:52\n01A777AA davlat raqam belgili transport vositasini fuqarolik-huquqiy munosabatlar asosida");
ok(!car().insuranceUntil && files().length === 1, 'жавобгарлик маълумотномаси суғурта санасига тегмайди');

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} та муаммо` : '\nҲаммаси ўтди');
process.exit(fails ? 1 : 0);
