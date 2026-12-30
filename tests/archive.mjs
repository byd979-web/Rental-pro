// 2-босқич (25.12): архив каналига асл нусха. Ҳеч нарса ўчмайди, ҳажми мос келмаса «юборилди» деб ёзилмайди. Сохта сақлагич ва сохта Telegram.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rparc-'));
const src = fs.readFileSync(path.join(root, 'supabase/functions/rp-archive/index.ts'), 'utf8')
  .replace(/import \{ errText \} from "\.\.\/_shared\/safe\.ts";/, 'const errText = (e) => String(e);').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href));
fs.writeFileSync(path.join(tmp, 'a.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'a.ts')]);
const U = 'u1', CFG = { arch_chan: JSON.stringify({ id: -100 }), grp: JSON.stringify({ uid: U }), cron_secret: 'C' };
const FILES = { [U]: [{ name: 'a1', id: 1, metadata: { size: 5 } }, { name: 'a2', id: 2, metadata: { size: 7 } }, { name: 'receipts', id: null }, { name: 'exports', id: null }],
  [U + '/receipts']: [{ name: 'r1.jpg', id: 3, metadata: { size: 4 } }], [U + '/exports']: [{ name: '1-x.pdf', id: 4, metadata: { size: 9 } }] };
const SIZES = { [U + '/a1']: 5, [U + '/a2']: 7, [U + '/receipts/r1.jpg']: 4 };
const DOCS = [{ coll: 'documents', id: 'a1', data: { kind: 'Техпаспорт', link: 'v:v1', date: '2026-12-10', passport: 'AA0000000' } }, { coll: 'vehicles', id: 'v1', data: { name: 'Hongqi', plate: '01 Y 358 ED' } }];
let failWrite = '', failRead = false, failMarker = false, removed = 0, telegramSize = (n) => n; const posts = [], names = [];
const tbl = (t) => { const f = [], orders = []; const b = { select() { return b; }, eq(k, v) { f.push([k, v]); return b; }, in(k, v) { f.push([k, v, 'in']); return b; }, like(k, v) { f.push([k, v, 'like']); return b; }, order(k) { orders.push(k); return b; }, range(from, to) { 
    if (failRead && t === 'rp_docs' && from >= 1000) return Promise.resolve({ data: null, error: new Error('synthetic second-page error') });
    const cols = f.find(x => x[0] === 'coll' && x[2] === 'in')?.[1] || [];
    const rows = t === 'rp_docs' ? DOCS.filter(r => !cols.length || cols.includes(r.coll)) : [];
    // Without a stable order, simulate a changed physical row order on the next page.
    if (orders.join(',') === 'coll,id') rows.sort((a,b) => a.coll.localeCompare(b.coll) || a.id.localeCompare(b.id));
    else if (from > 0) rows.reverse();
    return Promise.resolve({ data: rows.slice(from,to+1), error: null }); },
  maybeSingle() { const k = f.find((x) => x[0] === 'key')[1]; return Promise.resolve({ data: CFG[k] != null ? { value: CFG[k] } : null }); },
  upsert(r) { if (failWrite && r.key.startsWith(failWrite)) return Promise.resolve({ error: new Error('synthetic write error') }); CFG[r.key] = r.value; return Promise.resolve({ error: null }); },
  then(res) { const L = f.filter((x) => x[2] === 'like'); if (L.length) { const re = (p) => new RegExp('^' + p.split('%').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$', 's'); return Promise.resolve({ data: Object.keys(CFG).filter((k) => L.every(([c, p]) => re(p).test(c === 'key' ? k : CFG[k]))).map((key) => ({ key, value: CFG[key] })) }).then(res); }
    const keys = (f.find((x) => x[2] === 'in') || [, []])[1]; if (failMarker && t === 'rp_config' && keys.length) return Promise.resolve({ data: null, error: new Error('synthetic marker error') }).then(res); return Promise.resolve({ data: keys.filter((k) => CFG[k] != null).map((key) => ({ key })) }).then(res); }, delete() { removed++; return b; } }; return b; };
globalThis.__mock = { createClient: () => ({ from: tbl, rpc: async () => ({ data: 'T' }), storage: { from: () => ({
  list: async (p, { offset }) => ({ data: offset ? [] : (FILES[p] || []) }), download: async (p) => ({ data: new Blob([new Uint8Array(SIZES[p] || 0)], { type: 'image/jpeg' }) }), remove: async () => { removed++; return {}; } }) } }) };
globalThis.Deno = { env: { get: () => '' }, serve: () => {} };
const texts = [];
globalThis.fetch = async (url, o) => { if (/sendMessage$/.test(url)) { const j = JSON.parse(o.body); texts.push(j.text); return new Response(JSON.stringify({ ok: true, result: { message_id: 900 + texts.length } })); } const fd = o.body, cap = fd.get('caption'), file = fd.get('document'); posts.push(cap); names.push(file.name); return new Response(JSON.stringify({ ok: true, result: { message_id: posts.length, document: { file_id: 'F' + posts.length, file_size: telegramSize(file.size) } } })); };
const m = await import(pathToFileURL(path.join(tmp, 'a.js')).href);
let r = await m.run();
ok(r.sent === 3 && r.left === 0, '3 та файл каналга юборилди, эски ҳисобот (exports) юборилмади: ' + JSON.stringify(r));
ok(posts.some((c) => /^📄 Техпаспорт · 358 · 10\.12\.2026/.test(c)), 'изоҳнинг биринчи қаторида тури, машина рақами ва сана бор: ' + posts.join(' | '));
ok(names.includes('Техпаспорт_358_10.12.2026.jpg') && names.includes('r1.jpg'), 'файл номи ҳужжат тури билан, чекда кенгайтма икки марта эмас: ' + names.join(', '));
ok(!posts.some((c) => /AA0000000/.test(c)), 'изоҳда паспорт рақами йўқ');
ok(JSON.parse(CFG['arc:a1']).fid === 'F1' && JSON.parse(CFG['arc:receipts/r1.jpg']).size === 4, 'ҳар файл учун «arc:» ёзуви сақланди');
ok(removed === 0, 'ҳеч нарса ўчирилмади');
r = await m.run();
ok(r.sent === 0 && posts.length === 3, 'иккинчи марта қайта юборилмади');
delete CFG['arc:a2']; telegramSize = (n) => n + 1;
r = await m.run();
ok(r.sent === 0 && r.failed === 1 && !CFG['arc:a2'], 'Telegram ҳажми бошқа бўлса «юборилди» деб ёзилмади');
// 29.12: худди шу файл (ичи бир хил) каналда бўлса, қайта ташланмайди. Эски ёзувда «sha» бўлмаса ҳам ичи солиштирилади
telegramSize = (n) => n; delete CFG['arc:a2'];
const a1 = JSON.parse(CFG['arc:a1']); ok(!!a1.sha, 'юборилган файлнинг ичидан олинган белги (sha) сақланди'); delete a1.sha; CFG['arc:a1'] = JSON.stringify(a1);
FILES[U].push({ name: 'a3', id: 5, metadata: { size: 5 } }); SIZES[U + '/a3'] = 5;
DOCS.push({ coll: 'documents', id: 'a3', data: { kind: 'Штраф', link: 'v:v1', date: '2026-12-29', on: '2026-12-16', name: 'Штраф_5.pdf' } });
const before = posts.length; r = await m.run();
ok(r.same === 1 && JSON.parse(CFG['arc:a3']).same === 'a1', 'a1 билан бир хил a3 каналга қайта ташланмади, «a1 да бор» деб ёзилди: ' + JSON.stringify(r));
ok(posts.length === before + 1 && names[names.length - 1] === 'a2.jpg', 'фақат йўқ файл (a2) юборилди: ' + names.slice(before).join(', '));
ok(!!JSON.parse(CFG['arc:a1']).sha, 'эски ёзувга ҳам «sha» ёзиб қўйилди');
FILES[U].push({ name: 'a4', id: 6, metadata: { size: 11, mimetype: 'application/pdf' } }); SIZES[U + '/a4'] = 11;
DOCS.push({ coll: 'documents', id: 'a4', data: { kind: 'Штраф', link: 'v:v1', date: '2026-12-29', on: '2026-12-15', ref: 'SB1', name: 'Штраф_11.pdf' } }, { coll: 'fines', id: 'f_SB1', data: { ref: 'SB1', date: '2026-12-16', vtype: 'қизил чироқ', driverName: 'Bektemirov Baxodirjon Ravilovich' } });
r = await m.run();
ok(r.sent === 1 && names[names.length - 1] === 'Жарима_358_16.12.2026_қизил чироқ_Bektemirov Baxodirjon.pdf' && /^📄 Жарима PDF · 358 · 16\.12\.2026 даги жарима · қизил чироқ · Bektemirov Baxodirjon Ravilovich/.test(posts[posts.length - 1]), 'жарима PDF: сана жариманинг ўзидан, тури ва ўша куни ҳайдаган ҳайдовчи: ' + names[names.length - 1] + ' / ' + posts[posts.length - 1]);
// 29.12 (эга): ботга матн билан ёзилган харажат ва гуруҳдаги изоҳ ҳам каналга бир марта матн бўлиб тушади
DOCS.push({ coll: 'pending', id: 'px_t1', data: { kind: 'expense', src: 'text', vehicle: 'v1', type: 'Таъмирлаш', amount: 5000000, date: '2026-12-29', note: '358 мотор таъмири, поршенлар', ts: 2 } }, { coll: 'gnotes', id: 'n1', data: { link: 'v:v1', text: 'бу қанақа жарима?', re: '📄 Жарима PDF · 358', by: 'Дилмурод', date: '2026-12-29', ts: 1 } }, { coll: 'gnotes', id: 'n2', data: { link: 'v:v1', t: 'voice', asset: 'x', ts: 3 } }, { coll: 'pending', id: 'px_p', data: { kind: 'expense', asset: 'y', vehicle: 'v1', amount: 5, ts: 4 } });
r = await m.run(); ok(r.notes === 2 && texts.length === 2 && /^💬 Изоҳ · 358 · 29\.12\.2026 · Дилмурод\n↩️ 📄 Жарима PDF · 358\nбу қанақа жарима\?$/.test(texts[0]) && /^🧾 Харажат · 358 · 29\.12\.2026\nТаъмирлаш: 5 000 000 сўм\n📝 358 мотор таъмири, поршенлар$/.test(texts[1]), 'матнлар каналга: ' + JSON.stringify(texts));
r = await m.run(); ok(r.notes === 0 && texts.length === 2, 'матн каналга иккинчи марта тушмайди');
CFG.arch_chan = ''; r = await m.run();
ok(r.skipped === 'no channel', 'канал уланмаган бўлса ҳеч нарса қилинмайди');
// More than one page: no records missing or duplicated when the backend changes row order.
for (let i = 0; i < 1001; i++) DOCS.push({ coll: 'gnotes', id: 'page_' + String(i).padStart(4,'0'), data: { link: 'v:v1', text: 'synthetic note ' + i, ts: 100 + i } });
const paged = (await m.texts(U)).filter(x => x.key.startsWith('arc:t:gnotes:page_'));
ok(paged.length === 1001 && new Set(paged.map(x => x.key)).size === 1001 && paged.some(x => x.key.endsWith('page_1000')), '1001 records: stable pagination, no duplicate or omitted keys');
failRead = true;
let refused = false;
try { await m.texts(U); } catch (e) { refused = /synthetic second-page error/.test(String(e)); }
ok(refused, 'second page read error: do not treat partial results as complete');
failRead = false;
failMarker = true;
let markerRefused = false;
try { await m.texts(U); } catch (e) { markerRefused = /synthetic marker error/.test(String(e)); }
ok(markerRefused, 'text marker lookup error: do not resend already archived notes');
CFG.arch_chan = JSON.stringify({id:-100});
const postsBeforeMarkerError=posts.length, textsBeforeMarkerError=texts.length;
let fileMarkerRefused = false;
try { await m.run(); } catch (e) { fileMarkerRefused = /synthetic marker error/.test(String(e)); }
ok(fileMarkerRefused && posts.length === postsBeforeMarkerError && texts.length === textsBeforeMarkerError, 'file marker error: abort before any Telegram sends');
failMarker = false;
// 30.12 (Claude): «юборилди» белгиси ёзилмаса, каналга ҳар 5 дақиқада такрор тушмасин
const wrote = async (pre) => { failWrite = pre; const n = posts.length + texts.length; for (let i = 0; i < 3; i++) await m.run().catch(() => 0); failWrite = ''; return posts.length + texts.length - n; };
CFG.arch_chan = JSON.stringify({ id: -100 });
FILES[U].push({ name: 'a3', id: 9, metadata: { size: 6 } }); SIZES[U + '/a3'] = 6;
ok(await wrote('ar') === 0, 'база ёзишни қабул қилмаса, каналга ҳеч нарса юборилмайди');
ok(await wrote('arc:') <= 3, 'фақат белги ёзилмаса, ҳар айланишда кўпи билан битта такрор, кейин тўхтайди');
console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Архив канали нусхалари: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
