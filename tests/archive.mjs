// 2-босқич (25.12): архив каналига асл нусха. Ҳеч нарса ўчмайди, ҳажми мос келмаса «юборилди» деб ёзилмайди. Сохта сақлагич ва сохта Telegram.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rparc-'));
const src = fs.readFileSync(path.join(root, 'supabase/functions/rp-archive/index.ts'), 'utf8')
  .replace(/import \{ errText \} from "\.\.\/_shared\/safe\.ts";/, 'const errText = (e) => String(e);').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href));
fs.writeFileSync(path.join(tmp, 'a.ts'), src);
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--outDir', tmp, path.join(tmp, 'a.ts')]);
const U = 'u1', CFG = { arch_chan: JSON.stringify({ id: -100 }), grp: JSON.stringify({ uid: U }), cron_secret: 'C' };
const FILES = { [U]: [{ name: 'a1', id: 1, metadata: { size: 5 } }, { name: 'a2', id: 2, metadata: { size: 7 } }, { name: 'receipts', id: null }, { name: 'exports', id: null }],
  [U + '/receipts']: [{ name: 'r1.jpg', id: 3, metadata: { size: 4 } }], [U + '/exports']: [{ name: '1-x.pdf', id: 4, metadata: { size: 9 } }] };
const SIZES = { [U + '/a1']: 5, [U + '/a2']: 7, [U + '/receipts/r1.jpg']: 4 };
const DOCS = [{ coll: 'documents', id: 'a1', data: { kind: 'Техпаспорт', link: 'v:v1', date: '2026-12-10', passport: 'AA0000000' } }, { coll: 'vehicles', id: 'v1', data: { name: 'Hongqi', plate: '01 Y 358 ED' } }];
let removed = 0, telegramSize = (n) => n; const posts = [];
const tbl = (t) => { const f = []; const b = { select() { return b; }, eq(k, v) { f.push([k, v]); return b; }, in(k, v) { f.push([k, v, 'in']); return b; }, range() { return Promise.resolve({ data: t === 'rp_docs' ? DOCS : [] }); },
  maybeSingle() { const k = f.find((x) => x[0] === 'key')[1]; return Promise.resolve({ data: CFG[k] != null ? { value: CFG[k] } : null }); },
  upsert(r) { CFG[r.key] = r.value; return Promise.resolve({ error: null }); },
  then(res) { const keys = (f.find((x) => x[2] === 'in') || [, []])[1]; return Promise.resolve({ data: keys.filter((k) => CFG[k] != null).map((key) => ({ key })) }).then(res); }, delete() { removed++; return b; } }; return b; };
globalThis.__mock = { createClient: () => ({ from: tbl, rpc: async () => ({ data: 'T' }), storage: { from: () => ({
  list: async (p, { offset }) => ({ data: offset ? [] : (FILES[p] || []) }), download: async (p) => ({ data: new Blob([new Uint8Array(SIZES[p] || 0)], { type: 'image/jpeg' }) }), remove: async () => { removed++; return {}; } }) } }) };
globalThis.Deno = { env: { get: () => '' }, serve: () => {} };
globalThis.fetch = async (url, o) => { const fd = o.body, cap = fd.get('caption'), file = fd.get('document'); posts.push(cap); return new Response(JSON.stringify({ ok: true, result: { message_id: posts.length, document: { file_id: 'F' + posts.length, file_size: telegramSize(file.size) } } })); };
const m = await import(pathToFileURL(path.join(tmp, 'a.js')).href);
let r = await m.run();
ok(r.sent === 3 && r.left === 0, '3 та файл каналга юборилди, эски ҳисобот (exports) юборилмади: ' + JSON.stringify(r));
ok(posts.some((c) => /Техпаспорт · Hongqi 01 Y 358 ED · 2026-12-10/.test(c)), 'изоҳда тури, машина ва сана бор');
ok(!posts.some((c) => /AA0000000/.test(c)), 'изоҳда паспорт рақами йўқ');
ok(JSON.parse(CFG['arc:a1']).fid === 'F1' && JSON.parse(CFG['arc:receipts/r1.jpg']).size === 4, 'ҳар файл учун «arc:» ёзуви сақланди');
ok(removed === 0, 'ҳеч нарса ўчирилмади');
r = await m.run();
ok(r.sent === 0 && posts.length === 3, 'иккинчи марта қайта юборилмади');
delete CFG['arc:a2']; telegramSize = (n) => n + 1;
r = await m.run();
ok(r.sent === 0 && r.failed === 1 && !CFG['arc:a2'], 'Telegram ҳажми бошқа бўлса «юборилди» деб ёзилмади');
CFG.arch_chan = ''; r = await m.run();
ok(r.skipped === 'no channel', 'канал уланмаган бўлса ҳеч нарса қилинмайди');
console.log(fails ? `\n❌ ${fails} та хато` : '\n✅ Архив канали нусхалари: ҳаммаси жойида');
process.exit(fails ? 1 : 0);
