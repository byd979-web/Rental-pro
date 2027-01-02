// 24-иш (30.12): ботдаги «Қарздорлар» ва «Бугунги ҳисобот» машина ижарасини ҳам кўрсатади. Ишга тушириш: node tests/botreport.mjs
// Ботнинг ҳақиқий коди сохта база билан. Ҳамма исм ва рақам ўйлаб топилган.
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process'; import os from 'os';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) };
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
function build(name, tail = '') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rprc-')), fn = path.join(root, 'supabase', 'functions', name);
  let src = inlineTs(fs.readFileSync(path.join(fn, 'index.ts'), 'utf8')).replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/^import [^\n]* from "(?:\.\.\/rp-report\/\w+\.ts|npm:fflate@[^"]+)";$/gm, '').replace(/"\.\.\/_shared\/(doctype|pdf|change|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href))
    .replace(/^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m, (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '')) + tail;
  for (const f of ['parse.js', 'qa.js']) src = src.replace(`"./${f}"`, JSON.stringify(pathToFileURL(path.join(fn, f)).href));
  fs.writeFileSync(path.join(tmp, 'bot.ts'), src);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'bot.ts')]);
  return pathToFileURL(path.join(tmp, 'bot.js')).href;
}
const OWNER = '1000', DRV = '5000', OUID = 'u-owner';
const iso = (n) => new Date(Date.now() + 5 * 36e5 - n * 864e5).toISOString().slice(0, 10), dm = (d) => d.split('-').reverse().join('.');
const T = {}; let nid = 1, files = {}, ocr = {}, ocrCalls = 0, failReceiptRange = -1;
function reset() {
  Object.assign(T, {
    rp_allowed: [{ tg_id: OWNER, role: 'owner', can_approve: true }], rp_config: [{ key: 'webhook_secret', value: 'S' }],
    rp_tenant_chats: [{ user_id: OUID, phone9: '901112233', chat_id: +DRV }], rp_receipts: [],
    rp_docs: [
      { user_id: OUID, coll: 'drivers', id: 'd1', data: { name: 'Sinov Haydovchi', phone: '+998 90 111 22 33' } },
      { user_id: OUID, coll: 'vehicles', id: 'v1', data: { plate: '01X000XX', name: 'Test Car' } },
      { user_id: OUID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', driver: 'd1', tenant: 'Sinov Haydovchi', from: iso(4), daily: 100000, offDays: 0 } },
    ],
  });
}
const doc = (coll, id, data) => T.rp_docs.push({ user_id: OUID, coll, id, data });
function q(t) {
  const f = []; let mode = 'select', lim = 0, val, start = null, end = null;
  const rows = () => { const x = (T[t] ||= []).filter((r) => f.every((g) => g(r))); return start != null ? x.slice(start, end + 1) : lim ? x.slice(0, lim) : t === "rp_receipts" ? x.slice(0, 1000) : x; };
  const run = () => {
    if (mode === 'insert') { if (t === 'rp_receipts' && T[t].some((r) => r.tg_unique && r.tg_unique === val.tg_unique)) return { data: null, error: { message: 'duplicate' } }; const r = { id: 'rc' + String(nid++).padStart(6, '0') + '-x', created_at: new Date().toISOString(), ...val }; (T[t] ||= []).push(r); return { data: [r], error: null }; }
    if (t === 'rp_receipts' && start != null && start === failReceiptRange) return { data: null, error: { message: 'synthetic storage error' } };
    const d = rows();
    if (mode === 'update') d.forEach((r) => Object.assign(r, val));
    return { data: d, error: null, count: d.length };
  };
  const one = () => { const r = run(); return Promise.resolve({ ...r, data: r.data ? r.data[0] || null : null }); };
  const b = {
    select: () => b, order: () => b, range(a, z) { start = a; end = z; return b; }, limit(n) { lim = n; return b; },
    eq(k, v) { f.push((r) => String(r[k]) === String(v)); return b; }, in(k, v) { f.push((r) => v.includes(r[k])); return b; }, gte(k, v) { f.push((r) => r[k] >= v); return b; },
    contains(k, v) { f.push((r) => Object.entries(v).every(([a, c]) => r[k]?.[a] === c)); return b; },
    insert(v) { mode = 'insert'; val = v; return b; }, update(v) { mode = 'update'; val = v; return b; },
    upsert(xs) { for (const x of [].concat(xs)) { const i = (T[t] ||= []).findIndex((y) => t === 'rp_config' ? y.key === x.key : y.id === x.id && y.coll === x.coll); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push(x); } return Promise.resolve({ error: null }); },
    single: one, maybeSingle: one, then: (a, c) => Promise.resolve(run()).then(a, c),
  };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), storage: { from: () => ({ upload: async () => ({ error: null }) }) }, auth: { admin: { getUserById: async () => ({ data: { user: { user_metadata: { tg_id: OWNER } } } }), listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg${OWNER}@users.rentalpro.app` }] } }) }, getUser: async () => ({ data: {} }) } }) };
let handler; globalThis.Deno = { env: { get: () => '' }, serve: (h) => { handler = h; } };
let sent = [];
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('/file/bot')) return new Response(files[url.split('/').pop()] || url);
  if (url.includes('ocr.space')) { ocrCalls++; const e = o.body.get('OCREngine'), txt = await o.body.get('file').text(), r = ocr[txt] || {}; const v = e === '1' ? r.two ?? r.one : r.one; return new Response(JSON.stringify(v === 'ERR' ? { IsErroredOnProcessing: true, ErrorMessage: 'E500' } : { ParsedResults: [{ ParsedText: v || '' }] })); }
  const m = url.split('/').pop(), body = JSON.parse(o.body || '{}'); sent.push({ m, ...body });
  return new Response(JSON.stringify({ ok: true, result: m === 'getFile' ? { file_path: 'p/' + body.file_id } : { message_id: 900 + sent.length } }));
};
await import(build('rp-bot', '\nglobalThis.__p={parseReceipt,sameReceipt,loadUser,rtotal};'));
const bot = handler;
await import(build('rp-hook2')); const hook2 = handler;
const post = async (upd, h = bot) => { sent = []; await h(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
const cmd = async (text) => (await post({ message: { chat: { id: +OWNER, type: 'private' }, from: { id: +OWNER }, message_id: 1, text } })).filter((x) => x.m === 'sendMessage').map((x) => x.text).join('\n');
reset(); T.rp_docs = [];
ok(/Қарздор йўқ/.test(await cmd('/qarz')), 'қарз йўқ: «Қарздор йўқ»');

doc('vehicles', 'v1', { name: 'Cobalt', plate: '01A111AA' }); doc('vehicles', 'v2', { name: 'Gentra', plate: '01A222AA' }); doc('vehicles', 'v3', { name: 'Nexia', plate: '01A333AA' });
doc('drivers', 'd2', { name: 'Синов Иккинчи' });
const day = { offDays: 0, offDates: [], daily: 100000 };
doc('rentals', 'r1', { vehicle: 'v1', tenant: 'Синов <Бир>', from: iso(4), ...day }); // 5 кун
doc('rentals', 'r2', { vehicle: 'v2', driver: 'd2', from: iso(9), ...day }); // 10 кун, тўлиқ тўланган
doc('rentals', 'r3', { vehicle: 'v3', tenant: 'Синов Учинчи', from: iso(20), end: iso(10), ...day }); // тугаган, қарз қолган
doc('rentals', 'r4', { vehicle: 'v3', tenant: 'Бекор қилинган', from: iso(20), void: true, ...day });
const u0 = await globalThis.__p.loadUser(OUID), tot = (id) => globalThis.__p.rtotal(u0.rentals.find((r) => r.id === id), iso(0));
const pay = (id, r, amount, n, x = {}) => doc('ops', id, { kind: 'in', type: 'Ижара', rental: r, amount, date: iso(n), ...x });
pay('o1', 'r1', 100000, 0); pay('o2', 'r2', tot('r2'), 1); pay('o3', 'r3', 50000, 12); pay('o4', 'r1', 70000, 0);
pay('o5', 'r1', 900000, 0, { type: 'Депозит' }); pay('o6', 'r1', 900000, 0, { void: true }); // ҳисобга кирмайди
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), d1 = tot('r1') - 170000, d3 = tot('r3') - 50000;
ok(d1 > 0 && d3 > 0, `синов қарзлари: ${d1}, ${d3}`);
let t = await cmd('/qarz');
ok(t.includes(`Синов &lt;Бир&gt; · Cobalt 01A111AA · <b>${fmt(d1)} сўм</b>`), 'фаол ижара қарзи, исм хавфсиз ёзилди');
ok(t.includes(`Синов Учинчи · Nexia 01A333AA · <b>${fmt(d3)} сўм</b> · ижараси тугаган`), 'тугаган ижарадан қолган қарз');
ok(!/Иккинчи|Бекор/.test(t), 'тўлаган ва бекор қилинган ижара рўйхатда йўқ');
ok(t.includes(`(2), жами ${fmt(d1 + d3)} сўм`), 'жами тўғри');
ok(await cmd('⚠️ Қарздорлар') === t, 'тугма ҳам шу жавобни беради');
t = await cmd('/bugun');
ok(t.includes('Бугун тўлаган машиналар: 1 та, 170 000 сўм'), 'бугунги тушум: бир машинанинг икки тўлови битта машина, депозит ва бекор қилинган кирмади');
ok(t.includes(`жами ${fmt(d1 + d3)} сўм`), 'бугунги ҳисоботда ҳам машина қарзлари бор');
// узун рўйхат: Telegram чегарасидан ошмайди, белги ўртасидан кесилмайди
for (let i = 0; i < 120; i++) { doc('vehicles', 'x' + i, { name: 'Машина', plate: '01B' + (100 + i) + 'BB' }); doc('rentals', 'q' + i, { vehicle: 'x' + i, tenant: 'Синов исмли ҳайдовчи ' + i, from: iso(3), ...day }); }
t = await cmd('/qarz');
ok(t.length <= 3900 && /қолгани иловада$/.test(t) && (t.match(/<b>/g) || []).length === (t.match(/<\/b>/g) || []).length, 'узун рўйхат қатор чегарасида кесилди');

console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Бот ҳисоботлари: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
