// 2-босқич (15.12): MCP калитлар. Серверниng ҳақиқий коди (rp-mcp) сохта база билан ишга туширилади.
// Текширилади: ҳар одамга калит, фақат эга калит яратади/ўчиради, OAuth (Claude, ChatGPT), калитли манзил,
// эски калитлар, ўчирилган калит дарҳол тўхташи ва пул ҳисоби v3 билан бир хил чиқиши.
// Ишга тушириш: node tests/mcp.mjs. Ҳамма исм, рақам ва ID ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process';
globalThis.__safe = { hideTok: (s) => String(s), errText: (e) => String(e) }; const SAFE_RE = /^import (?:\{([^}]*)\} from )?"\.\.\/_shared\/safe\.ts";$/m; const SAFE_FN = (_m, n) => (n ? 'const {' + n + '} = globalThis.__safe;' : '');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const BASE = 'https://test.supabase.co/functions/v1/rp-mcp';

async function loadServer(file, tag) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpmcp-' + tag + '-'));
  const src = fs.readFileSync(file, 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(SAFE_RE, SAFE_FN);
  fs.writeFileSync(path.join(tmp, 'srv.ts'), src);
  execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'srv.ts')]);
  let h; globalThis.Deno = { env: { get: (k) => (k === 'SUPABASE_URL' ? 'https://test.supabase.co' : k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'test-service-key-123' : '') }, serve: (fn) => { h = fn; } };
  await import(pathToFileURL(path.join(tmp, 'srv.js')).href + '?' + tag);
  return h;
}

// ---- сохта база ----
const OWNER = '1000', S1 = '2001', S2 = '2002', S3 = '2003', OUID = 'u-owner';
const T = {
  rp_allowed: [{ tg_id: OWNER, note: 'Тест Эга (бош админ)', role: 'owner' }, { tg_id: S1, note: 'Ali @aliuz', role: 'user' }, { tg_id: S2, note: 'Вали', role: 'user' }, { tg_id: S3, note: 'Сардор', role: 'user' }],
  rp_mcp_keys: [], rp_mcp_clients: [], rp_mcp_codes: [], rp_mcp_tokens: [],
  rp_docs: [
    { user_id: OUID, coll: 'vehicles', id: 'v1', data: { name: 'Cobalt', plate: '01 A 100 AA', buyPrice: 100000000, price: 250000, status: 'ижарада' } },
    { user_id: OUID, coll: 'drivers', id: 'd1', data: { name: 'Bobur Aliyev', phone: '+998900000001' } },
    { user_id: OUID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', driver: 'd1', daily: 250000, from: '2026-12-01' } },
    { user_id: OUID, coll: 'contracts', id: 'c1', data: { tenant: 'Laylo Saidova', phone: '+998900000002', start: '2026-10-05', day: 5, rent: 300 } },
    { user_id: OUID, coll: 'investors', id: 'i1', data: { name: 'Ака', share: 50, basis: 'net', since: '2026-11-01' } },
    { user_id: OUID, coll: 'payouts', id: 'p1', data: { investor: 'i1', amount: 1000000, date: '2026-12-02' } },
    { user_id: OUID, coll: 'ops', id: 'o1', data: { kind: 'in', amount: 2000000, type: 'Ижара', date: '2026-12-03', rental: 'r1', vehicle: 'v1' } },
    { user_id: OUID, coll: 'ops', id: 'o2', data: { kind: 'out', amount: 300000, type: 'Ремонт', date: '2026-12-04', vehicle: 'v1' } },
    { user_id: OUID, coll: 'ops', id: 'o3', data: { kind: 'out', amount: 5000000, type: 'Ремонт', date: '2026-12-04', vehicle: 'v1', capex: true } },
    { user_id: OUID, coll: 'ops', id: 'o4', data: { kind: 'in', amount: 4000000, type: 'Ижара', date: '2026-11-05', contract: 'c1' } },
    { user_id: OUID, coll: 'ops', id: 'o5', data: { kind: 'in', amount: 999, type: 'Депозит', date: '2026-12-05', rental: 'r1' } },
  ],
};
let nextId = 10;
const keyOf = (t, r) => t === 'rp_docs' ? [r.user_id, r.coll, r.id].join('|') : null;
function q(t) {
  const f = []; let mode = 'select', lim = 0, upd = null;
  const rows = () => { let x = (T[t] ||= []).filter((r) => f.every(([k, v, op]) => op === 'lt' ? String(r[k]) < String(v) : r[k] === v)); return lim ? x.slice(0, lim) : x; };
  const b = {
    select() { return b; }, eq(k, v) { f.push([k, v]); return b; }, lt(k, v) { f.push([k, v, 'lt']); return b; }, limit(n) { lim = n; return b; }, order() { return b; }, range(a, z) { return Promise.resolve({ data: rows().slice(a, z + 1), error: null }); },
    maybeSingle() { return Promise.resolve({ data: rows()[0] || null }); },
    delete() { mode = 'delete'; return b; }, update(u) { mode = 'update'; upd = u; return b; },
    upsert(r) { for (const x of [].concat(r)) { const k = keyOf(t, x); const i = (T[t] ||= []).findIndex((y) => k && keyOf(t, y) === k); if (i >= 0) T[t][i] = { ...T[t][i], ...x }; else T[t].push({ ...x }); } return Promise.resolve({ error: null }); },
    insert(r) { for (const x of [].concat(r)) { const y = { created_at: new Date().toISOString(), ...x }; if (t === 'rp_mcp_keys') { y.id = nextId++; y.revoked ??= false; y.last_used ??= null; } (T[t] ||= []).push(y); } return Promise.resolve({ error: null }); },
    then(res, rej) {
      if (mode === 'delete') { const d = rows(); T[t] = T[t].filter((r) => !d.includes(r)); return Promise.resolve({ error: null }).then(res, rej); }
      if (mode === 'update') { for (const r of rows()) Object.assign(r, upd); return Promise.resolve({ error: null }).then(res, rej); }
      return Promise.resolve({ data: rows().map((r) => ({ ...r })), error: null }).then(res, rej);
    },
  };
  return b;
}
globalThis.__mock = { createClient: () => ({ from: q, auth: {
  admin: { listUsers: async () => ({ data: { users: [{ id: OUID, email: `tg41567975@users.rentalpro.app` }] } }) },
  getUser: async (jwt) => ({ data: { user: jwt === 'JWT-OWNER' ? { id: OUID, email: 'tg41567975@users.rentalpro.app' } : jwt === 'JWT-STAFF' ? { id: 'u2', email: `tg${S1}@users.rentalpro.app` } : null } }),
} }) };
const sha = async (s) => Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).toString('hex');
const b64u = (b) => Buffer.from(b).toString('base64url');

const v4 = await loadServer(path.join(root, 'supabase/functions/rp-mcp/index.ts'), 'v4');
const v3 = await loadServer(path.join(root, 'tests/fixtures/rp-mcp-v3.ts'), 'v3').catch(() => null);
const H = (h, p, o = {}) => h(new Request(BASE + p, o));
const json = async (r) => { try { return await r.clone().json(); } catch { return null; } };
const rpcBody = (method, params = {}) => JSON.stringify({ jsonrpc: '2.0', id: 1, method, params });
const mcpCall = (h, auth, method, params, qs = '') => H(h, qs, { method: 'POST', headers: { 'content-type': 'application/json', ...(auth ? { authorization: 'Bearer ' + auth } : {}) }, body: rpcBody(method, params) });
const tool = async (h, auth, name, args = {}) => { const j = await json(await mcpCall(h, auth, 'tools/call', { name, arguments: args })); return j?.result?.isError ? { err: j.result.content[0].text } : JSON.parse(j.result.content[0].text); };

// 1) Калитсиз: 401 ва OAuth манзили кўрсатилади
let r = await mcpCall(v4, '', 'initialize');
ok(r.status === 401 && /resource_metadata="https:\/\/test\.supabase\.co\/functions\/v1\/rp-mcp\/\.well-known\/oauth-protected-resource"/.test(r.headers.get('www-authenticate') || ''), 'калитсиз сўровга 401 ва OAuth манзили (Claude, ChatGPT шуни қидиради)');
let j = await json(await H(v4, '/.well-known/oauth-protected-resource'));
ok(j?.resource === BASE && j.authorization_servers[0] === BASE, 'ресурс маълумоти тўғри');
for (const wk of ['/.well-known/oauth-authorization-server', '/.well-known/openid-configuration']) {
  j = await json(await H(v4, wk));
  ok(j?.issuer === BASE && j.authorization_endpoint === BASE + '/authorize' && j.token_endpoint === BASE + '/token' && j.registration_endpoint === BASE + '/register' && j.code_challenge_methods_supported.includes('S256'), 'OAuth сервер маълумоти: ' + wk);
}

// 2) Калитларни фақат эга бошқаради
r = await H(v4, '/admin', { method: 'POST', headers: { authorization: 'Bearer JWT-STAFF' }, body: '{"list":1}' });
ok(r.status === 403, 'ходим калит саҳифасини оча олмайди');
r = await H(v4, '/admin', { method: 'POST', body: '{"create":"2001"}' });
ok(r.status === 403, 'киришсиз калит яратиб бўлмайди');
T.rp_mcp_keys.push({ id: 1, name: 'Эски одам', key_hash: await sha('OLDKEY-123'), can_write: true, can_edit: false, revoked: false, created_at: '2026-12-08', last_used: null, tg_id: null });
const adm = async (b) => json(await H(v4, '/admin', { method: 'POST', headers: { authorization: 'Bearer JWT-OWNER' }, body: JSON.stringify(b) }));
j = await adm({ list: 1 });
ok(j.people.length === 4 && j.people[0].owner && j.people.every((p) => p.key === null), 'эга рўйхатда 4 одамни кўради, ҳали калит йўқ');
ok(j.people.find((p) => p.tg_id === S1).name === 'Ali' && j.people[0].name === 'Тест Эга', 'исмлар тозаланган (қавс ва @ олиб ташланган)');
ok(j.old.length === 1 && j.old[0].name === 'Эски одам', 'эски калит алоҳида кўрсатилади');
const k1 = await adm({ create: S1 });
ok(/^rpk_[A-Za-z0-9_-]{32}$/.test(k1.key) && k1.url === BASE && k1.url_key === BASE + '?key=' + k1.key && k1.name === 'Ali', 'янги калит бир марта қайтарилади, манзиллар билан');
const row1 = T.rp_mcp_keys.find((x) => x.tg_id === S1);
ok(row1 && row1.key_hash === await sha(k1.key) && !JSON.stringify(T.rp_mcp_keys).includes(k1.key), 'базада калитнинг ўзи эмас, фақат хеши сақланади');
ok(row1.can_write && row1.can_edit, 'калит кўриш, ёзиш, ўзгартириш ва ўчиришга рухсат беради');
j = await adm({ list: 1 });
ok(k1.link === BASE + '/u/' + k1.key, 'янги калит битта ҳавола бўлиб қайтади (калит ичида)');
ok(row1.key_enc && row1.key_enc.startsWith('v1.') && !row1.key_enc.includes(k1.key), 'базада калит шифрланган ҳолда, очиқ ёзилмаган');
ok(j.people.find((p) => p.tg_id === S1).key.link === k1.link, 'эга ҳаволани кейин ҳам истаган пайт кўради');
ok(j.people.filter((p) => p.key).length === 1, 'ҳаволаси йўқ одамларда ҳавола кўринмайди');
j = await adm({ create: '9999' });
ok(j.error, 'рухсатлар рўйхатида йўқ одамга калит берилмайди');

// 3) Калит билан тўғридан-тўғри (Cursor, VS Code, Gemini CLI)
j = await json(await mcpCall(v4, k1.key, 'initialize', { protocolVersion: '2025-06-18' }));
ok(j?.result?.serverInfo?.name === 'rental-pro' && /Ali/.test(j.result.instructions), 'калит билан уланади ва одам номи кўринади');
j = await json(await mcpCall(v4, '', 'tools/list', {}, '?key=' + k1.key));
ok(j?.result?.tools?.some((t) => t.name === 'edit_record'), 'калитли манзил (?key=) ҳам ишлайди, ҳамма асбоблар бор');
ok((await mcpCall(v4, 'OLDKEY-123', 'ping')).status === 200, 'эски калит ўчирилгунча ишлайди');
// Битта ҳавола: калит ҳаволанинг ичида, Authorization ва кириш саҳифаси керак эмас
const viaLink = (lnk, method, params = {}) => v4(new Request(lnk, { method: 'POST', headers: { 'content-type': 'application/json' }, body: rpcBody(method, params) }));
j = await json(await viaLink(k1.link, 'initialize', { protocolVersion: '2025-06-18' }));
ok(j?.result?.serverInfo?.name === 'rental-pro' && /Ali/.test(j.result.instructions), 'ҳавола орқали дарров уланади, кириш саҳифасиз');
j = await json(await viaLink(k1.link, 'tools/list'));
ok(j?.result?.tools?.some((t) => t.name === 'edit_record') && j.result.tools.some((t) => t.name === 'get_summary'), 'ҳавола орқали ҳамма асбоблар бор');
j = await json(await viaLink(k1.link + '/mcp', 'ping'));
ok(j?.result && !j.error, 'ҳавола охирига /mcp қўшилса ҳам ишлайди');
r = await viaLink(BASE + '/u/rpk_wrongkey000wrongkey000wrongkey00', 'ping');
ok(r.status === 401, 'нотўғри ҳавола 401');
const addL = await (async () => { const x = await json(await viaLink(k1.link, 'tools/call', { name: 'add_operation', arguments: { kind: 'out', amount: 1000, type: 'Ёқилғи', note: 'ҳавола тест', vehicle: 'v1' } })); return JSON.parse(x.result.content[0].text); })();
ok(addL.ok && /\(MCP: Ali\)$/.test(addL.note), 'ҳавола орқали ёзилганда одам номи туради');
T.rp_docs = T.rp_docs.filter((x) => x.id !== addL.id);
ok((await mcpCall(v4, 'rpk_wrongkey000', 'ping')).status === 401, 'нотўғри калит 401');

// 4) OAuth: Claude ва ChatGPT йўли
r = await H(v4, '/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'Claude', redirect_uris: ['https://claude.ai/api/mcp/auth_callback'] }) });
const cl = await json(r);
ok(r.status === 201 && /^rpc_/.test(cl.client_id) && cl.token_endpoint_auth_method === 'none', 'AI дастури ўзини рўйхатдан ўтказади');
r = await H(v4, '/register', { method: 'POST', body: JSON.stringify({ redirect_uris: ['javascript:alert(1)', 'http://evil.example/cb'] }) });
ok(r.status === 400, 'хавфли қайтиш манзили қабул қилинмайди');
const verifier = b64u(crypto.getRandomValues(new Uint8Array(32))), challenge = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
const RU = 'https://claude.ai/api/mcp/auth_callback';
const authQ = (ru) => `/authorize?response_type=code&client_id=${cl.client_id}&redirect_uri=${encodeURIComponent(ru)}&state=ST1&code_challenge=${challenge}&code_challenge_method=S256&scope=rentalpro`;
r = await H(v4, authQ(RU), { redirect: 'manual' });
const loc = new URL(r.headers.get('location') || 'https://x/');
ok(r.status === 302 && loc.origin + loc.pathname === 'https://byd979-web.github.io/Rental-pro/mcp-auth.html' && loc.searchParams.get('client_id') === cl.client_id && loc.searchParams.get('state') === 'ST1' && loc.searchParams.get('app') === 'Claude', 'кириш саҳифасига юборилади (иловадаги mcp-auth.html)');
r = await H(v4, authQ('https://evil.example/cb'), { redirect: 'manual' });
ok(r.status === 400, 'рўйхатдан ўтмаган қайтиш манзилига юборилмайди');
const appr = (b) => H(v4, '/authorize/approve', { method: 'POST', body: JSON.stringify({ client_id: cl.client_id, redirect_uri: RU, state: 'ST1', code_challenge: challenge, ...b }) });
r = await appr({ key: 'rpk_wrongkey000' });
ok(r.status === 401, 'кириш саҳифасида нотўғри калит рад этилади');
j = await json(await appr({ deny: true }));
ok(j.redirect === RU + '?error=access_denied&state=ST1', '«Бекор қилиш» AI га рад жавобини қайтаради');
j = await json(await appr({ key: k1.key }));
const code = new URL(j.redirect).searchParams.get('code');
ok(j.redirect.startsWith(RU + '?') && code && new URL(j.redirect).searchParams.get('state') === 'ST1' && j.name === 'Ali', 'тўғри калит: AI га бир марталик код қайтади');
const tok = (b) => H(v4, '/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(b).toString() });
r = await tok({ grant_type: 'authorization_code', code, redirect_uri: RU, client_id: cl.client_id, code_verifier: 'wrong-verifier' });
ok(r.status === 400 && (await json(r)).error === 'invalid_grant', 'PKCE мос келмаса рад этилади');
j = await json(await appr({ key: k1.key }));
const code2 = new URL(j.redirect).searchParams.get('code');
r = await tok({ grant_type: 'authorization_code', code: code2, redirect_uri: RU, client_id: cl.client_id, code_verifier: verifier });
const t1 = await json(r);
ok(r.status === 200 && /^rpa_/.test(t1.access_token) && /^rpr_/.test(t1.refresh_token) && t1.token_type === 'Bearer', 'тўғри PKCE: AI кириш калитини олади');
r = await tok({ grant_type: 'authorization_code', code: code2, redirect_uri: RU, client_id: cl.client_id, code_verifier: verifier });
ok(r.status === 400, 'бир марталик код иккинчи марта ишламайди');
ok(!JSON.stringify(T.rp_mcp_tokens).includes(t1.access_token), 'базада кириш калити ҳам фақат хеш билан');
j = await json(await mcpCall(v4, t1.access_token, 'initialize'));
ok(/Ali/.test(j?.result?.instructions || ''), 'OAuth орқали уланган AI ўша одам номи билан ишлайди');
const added = await tool(v4, t1.access_token, 'add_operation', { kind: 'out', amount: 50000, type: 'Ёқилғи', note: 'тест бензин', vehicle: 'v1' });
ok(added.ok && /\(MCP: Ali\)$/.test(added.note), 'AI орқали ёзилган харажатда одам номи туради');
T.rp_docs = T.rp_docs.filter((x) => x.id !== added.id);
r = await tok({ grant_type: 'refresh_token', refresh_token: t1.refresh_token, client_id: cl.client_id });
const t2 = await json(r);
ok(r.status === 200 && t2.access_token !== t1.access_token, 'кириш калити янгиланади (refresh)');
ok((await tok({ grant_type: 'refresh_token', refresh_token: t1.refresh_token })).status === 400, 'эски refresh иккинчи марта ишламайди');

// 5) Калит ўчирилса ҳаммаси дарров тўхтайди
const k1b = await adm({ create: S1 });
ok(T.rp_mcp_keys.filter((x) => x.tg_id === S1 && !x.revoked).length === 1 && k1b.replaced === 1, 'янги калит яратилса, одамнинг эски калити ўчади');
ok((await mcpCall(v4, k1.key, 'ping')).status === 401 && (await mcpCall(v4, t2.access_token, 'ping')).status === 401, 'эски калит ва у орқали олинган OAuth кириш ишламай қолади');
ok((await mcpCall(v4, k1b.key, 'ping')).status === 200, 'янги калит ишлайди');
const id1b = T.rp_mcp_keys.find((x) => x.tg_id === S1 && !x.revoked).id;
j = await adm({ revoke: id1b });
ok(j.ok && (await mcpCall(v4, k1b.key, 'ping')).status === 401, '«Ўчириш» тугмаси калитни дарров тўхтатади');
ok((await viaLink(k1b.link, 'ping')).status === 401 && (await viaLink(k1.link, 'ping')).status === 401, 'ўчирилган ҳавола ҳам дарров тўхтайди');
j = await adm({ revoke: 1 });
ok(j.ok && (await mcpCall(v4, 'OLDKEY-123', 'ping')).status === 401, 'эски калит ҳам шу йўл билан ўчирилади');

// 6) Тўрт кишига тўрт калит
for (const tg of [OWNER, S1, S2, S3]) await adm({ create: tg });
j = await adm({ list: 1 });
ok(j.people.every((p) => p.key) && T.rp_mcp_keys.filter((x) => !x.revoked).length === 4 && j.old.length === 0, '4 кишининг ҳар бирида биттадан калит, эски калит қолмади');
ok(j.people.every((p) => p.key.link && p.key.link.startsWith(BASE + '/u/rpk_')) && new Set(j.people.map((p) => p.key.link)).size === 4, '4 кишининг ҳар бирида ўз ҳаволаси, ҳаммаси ҳар хил');
for (const p of j.people) { const x = await json(await viaLink(p.key.link, 'initialize')); ok(x?.result?.instructions?.includes(p.name), 'ҳавола ишлайди: ' + p.name); }

// 7) Депозитдан ташқари ҳисоблар v3 билан бир хил. Тошкентда 22 декабрь.
if (v3) {
  T.rp_mcp_keys.push({ id: 99, name: 'Тест', key_hash: await sha('CMP-KEY'), can_write: true, can_edit: true, revoked: false, tg_id: null });
  const now = Date.now;
  Date.now = () => Date.parse('2026-12-21T23:36:21Z');
  for (const [n, a] of [['get_summary', {}], ['get_summary', { from: '2026-11-01', to: '2026-12-31' }], ['list_debts', {}], ['list_vehicles', {}], ['investor_balance', {}], ['list_operations', { limit: 10 }]]) {
    const x = await tool(v3, 'CMP-KEY', n, a), y = await tool(v4, 'CMP-KEY', n, a);
    if (n === 'list_debts') {
      // 22 × 250000 − 2000000. v3 also deducted the 999 deposit.
      const car = result => result.royxat.find(row => row.tur === 'авто');
      ok(car(x).qarz === 3499001 && car(y).qarz === 3500000 && y.jami === car(y).qarz, 'депозит авто қарзини камайтирмайди');
      const deposit = T.rp_docs.find(row => row.id === 'o5');
      const previous = deposit.data;
      try {
        deposit.data = {...previous, rental: ''};
        const baseline = await tool(v3, 'CMP-KEY', n, a);
        const current = await tool(v4, 'CMP-KEY', n, a);
        // v300: квартира қарзи энди долларда ва алоҳида, шунинг учун v3 билан фақат машиналар солиштирилади
        const cars = r => JSON.stringify(r.royxat.filter(row => row.tur === 'авто'));
        ok(cars(baseline) === cars(current) && JSON.stringify(current) === JSON.stringify(y), 'депозитсиз машина қарзлари v3 билан тенг');
        // 3 ой × $ 300 − 4 000 000 сўм / 12 101,96 ($ 330,52) = $ 569,48
        const home = y.royxat.find(row => row.tur === 'уй');
        ok(home?.valyuta === 'USD' && home.qarz === y.jami_uy_usd && home.qarz === 569.48, 'квартира қарзи долларда ва алоҳида ' + JSON.stringify([home?.qarz, y.jami_uy_usd]));
        deposit.data = {...previous, kind: 'out', type: 'Ремонт'};
        ok(JSON.stringify(await tool(v4, 'CMP-KEY', n, a)) === JSON.stringify(y), 'харажат ҳам қарзни ёпмайди');
      } finally { deposit.data = previous; }
      continue;
    }
    ok(JSON.stringify(x) === JSON.stringify(y) && !x.err, 'пул ҳисоби ўзгармади: ' + n + ' ' + JSON.stringify(a));
  }
  Date.now = now;
} else ok(false, 'v3 нусхаси топилмади');

console.log(fails ? `\n${fails} та хато` : '\nҲаммаси ўтди');
process.exit(fails ? 1 : 0);
