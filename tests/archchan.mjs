// Архив канали (25.12): эга каналдан хабар forward қилса, бот канални эслаб қолади. Бошқа одам ёки бот админ бўлмаса, ёзилмайди.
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
  .replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(root, 'supabase/functions/_shared', n + '.js')).href)).replace(SAFE_RE, SAFE_FN)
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

let sent = [], admin = { status: 'administrator', can_post_messages: true, can_delete_messages: false };
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('api.telegram.org')) {
    const m = url.split('/').pop(), body = typeof o.body === 'string' ? JSON.parse(o.body || '{}') : {}; sent.push({ m, ...body });
    const result = m === 'getMe' ? { id: 99, is_bot: true } : m === 'getChatMember' ? admin : { message_id: 7 };
    return new Response(JSON.stringify({ ok: true, result }));
  }
  if (url.includes('/functions/v1/rp-group')) return Response.json({ handled: false });
  return new Response('ok');
};
await import(pathToFileURL(path.join(tmp, 'bot.js')).href);
const call = async (upd) => { sent = []; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify(upd) })); return sent; };
const fwd = (from, extra = {}) => ({ message: { message_id: 3, from: { id: +from }, chat: { id: +from, type: 'private' }, text: 'Салом', forward_origin: { type: 'channel', chat: { id: -1009, title: 'Аренда', type: 'channel' }, message_id: 1 }, ...extra } });
const chan = () => T.rp_config.find((r) => r.key === 'arch_chan');

// 1) Бегона одам forward қилади: ҳеч нарса ёзилмайди
await call(fwd(STRANGER));
ok(!chan(), 'бегона одамнинг forward хабари канални уламади');
// 2) Ходим (эга эмас) forward қилади: ёзилмайди
await call(fwd(STAFF));
ok(!chan(), 'ходим канални улай олмайди, фақат эга');
// 3) Бот админ эмас: ёзилмайди, эгага тушунтириш боради
admin = { status: 'member' };
let s = await call(fwd(OWNER));
ok(!chan() && s.some((x) => x.m === 'sendMessage' && String(x.chat_id) === OWNER && /админ эмас/.test(x.text)), 'бот админ бўлмаса уланмайди ва эгага айтилади');
// 4) Бот админ: канал эслаб қолинади, каналга синов хабари, эгага жавоб
admin = { status: 'administrator', can_post_messages: true, can_delete_messages: false };
s = await call(fwd(OWNER));
const c = chan() && JSON.parse(chan().value);
ok(c && c.id === -1009 && c.title === 'Аренда' && c.del === false, 'канал рақами ва номи сақланди');
ok(s.some((x) => x.m === 'sendMessage' && x.chat_id === -1009), 'каналга синов хабари ёзилди');
ok(s.some((x) => x.m === 'sendMessage' && String(x.chat_id) === OWNER && /уланди/.test(x.text)), 'эгага «уланди» деб жавоб борди');
// 5) Эски forward шакли (forward_from_chat) ҳам ишлайди
T.rp_config = T.rp_config.filter((r) => r.key !== 'arch_chan');
await call({ message: { message_id: 4, from: { id: +OWNER }, chat: { id: +OWNER, type: 'private' }, text: 'x', forward_from_chat: { id: -1008, title: 'Б', type: 'channel' } } });
ok(chan() && JSON.parse(chan().value).id === -1008, 'forward_from_chat шакли ҳам танилди');
// 6) Оддий хабар (forward эмас) архивга тегмайди
const before = JSON.stringify(T.rp_config.filter((r) => r.key === 'arch_chan'));
await call({ message: { message_id: 5, from: { id: +OWNER }, chat: { id: +OWNER, type: 'private' }, text: '/start' } });
ok(JSON.stringify(T.rp_config.filter((r) => r.key === 'arch_chan')) === before, 'оддий хабар архив созламасини ўзгартирмади');
console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Архив канали: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
