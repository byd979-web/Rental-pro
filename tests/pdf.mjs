// PDF ўқиш ва ҳужжат турини аниқлаш (_shared/pdf.js, _shared/doctype.js) ҳамда ботга шахсий юборилган PDF (rp-hook). Ишга тушириш: node tests/pdf.mjs
// Ҳақиқий мижоз маълумоти йўқ: исм, рақам ва сана ўйлаб топилган.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath, pathToFileURL } from 'url'; import { execFileSync } from 'child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), S = path.join(root, 'supabase/functions/_shared'), U = (f) => pathToFileURL(f).href;
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const { docType, docUntil } = await import(U(path.join(S, 'doctype.js'))), { pdfText, pdfJpeg } = await import(U(path.join(S, 'pdf.js')));

// 1) турлари: номига қараб, ичидаги «техпаспорт» сўзи адаштирмайди
const ISH = "O'zbekiston Respublikasi Adliya vazirligi ISHONCHNOMA № AI1 avtotransport vositasini boshqarish uchun berildi Hujjat berilgan sana: 05.02.2026 Amal qilish muddati: 05.03.2026 Transport vositasini qayd etish guvohnomasining seriyasi va raqami 01A777AA";
const CASES = [[ISH, 'Ишончнома', '2026-03-05'],
  ['ДОВЕРЕННОСТЬ № AI1 на управление автотранспортным средством Дата выдачи документа: 07.11.2025 Дата действительности документа: 07.12.2025 Серия и номер тех паспорта автотранспорта', 'Ишончнома', '2025-12-07'],
  ['ИШОНЧНОМА № AI1 автотранспорт воситасини бошқариш учун берилди Амал қилиш муддати: 05.02.2026 Транспорт воситасини қайд этиш гувоҳномасининг серияси', 'Ишончнома', '2026-02-05'],
  ['ИШОНЧНОМА Nº AI1 автотранспорт воситасини бошкариш учун берилди', 'Ишончнома', ''],
  ["YO'L HARAKATI QOIDABUZARLIGI BO'YICHA JAVOBGARLIK BOSHQA SHAXSGA O'TKAZILGANLIGI HAQIDA XABARNOMA davr: 2026-04-05 19:25 dan 2026-05-05 23:55 sanagacha.", 'Жавобгарлик', '2026-05-05'],
  ['LITSENZIYA VARAQASI LICENCE CERTIFICATE ЛИЦЕНЗИОННАЯ КАРТОЧКА Amal qilish muddati: This licence valid: Срок действия: from с 29.10.2026 dan till по 28.10.2027 -gacha Asos: 27.09.2024', 'Лицензия', '2027-10-28'],
  ["Transport vositalari egalarining fuqarolik javobgarligini majburiy sug'urta qilish SUG'URTA POLISI СТРАХОВОЙ ПОЛИС", 'Суғурта', ''],
  ['RUXSATNOMA Quyidagi avtotransport vositasining oynalari tusini özgartiriş uçun berildi Amal qiliş muddati: 19.10.2027', 'Тонировка', '2027-10-19'],
  ["TEXNIK KO'RIKDAN O'TGANLIGI TO'G'RISIDA TALON Transport vositasi 01 A 777 AA texnik pasport raqami Amal qilish muddati: 01.01.2030 Navbatdagi texnik ko‘rik sanasi: 12.08.2026", 'Техкўрик', '2026-08-12'],
  ['RENT MANZUL ойлик ҳисобот: ОСАГО муддати 12.08.2026', '', ''],
  ['TRANSPORT VOSITASINI QAYD ETISH GUVOHNOMASI TEXNIK PASPORT 01 A 777 AA', '', ''], ['Payme Muvaffaqiyatli 350 000 so\'m oluvchi', '', '']];
for (const [t, k, d] of CASES) ok(docType(t) === k && docUntil(t) === d, `${k || 'бошқа ҳужжат'}: ${t.slice(0, 34)}… → ${docType(t) || '—'} ${docUntil(t)}`);

// 2) ўқувчи: сервер узса, қайта уринади; сканер қилинган PDF дан энг катта расм олинади
globalThis.Deno = { env: { get: (k) => k === 'SUPABASE_URL' ? 'https://db' : '' }, serve: () => {} };
{ let n = 0; const f0 = globalThis.fetch; globalThis.fetch = async () => (++n === 1 ? new Response('{}', { status: 546 }) : Response.json({ text: 'салом' })); ok((await pdfText(new Uint8Array(3), 'S')).text === 'салом' && n === 2, 'сервер узиб қўйса, яна бир марта уринади');
  globalThis.fetch = async () => { throw new Error('net'); }; const r = await pdfText(new Uint8Array(3), 'S'); ok(r.text === '' && !r.locked, 'ўқиб бўлмаса, бўш қайтади, бот йиқилмайди'); globalThis.fetch = f0; }
const enc = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0)), join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const jpg = (n) => { const b = new Uint8Array(n).fill(7); b[0] = 0xff; b[1] = 0xd8; return b; }, img = (b) => join(enc('<</Filter /DCTDecode>> stream\r\n'), b, enc('\nendstream '));
ok(pdfJpeg(join(enc('%PDF-1.4 '), img(jpg(300)), img(jpg(30000)), img(jpg(21000))))?.length >= 30000 && pdfJpeg(join(enc('%PDF '), img(jpg(300)))) === null && pdfJpeg(enc('%PDF')) === null, 'сканер қилинган бет топилди, кичкина логотип олинмайди');

// 3) ботга шахсий юборилган PDF
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rppdf-')), UID = 'u1', T = { rp_allowed: [{ tg_id: '1000', role: 'owner', can_approve: true }], rp_ocrlog: [], rp_profiles: [], rp_config: [{ key: 'webhook_secret', value: 'S' }], rp_docs: [{ user_id: UID, coll: 'vehicles', id: 'v1', data: { name: 'Test', plate: '01 A 777 AA' } }, { user_id: UID, coll: 'vehicles', id: 'v2', data: { name: 'Test2', plate: '01 B 555 BB' } }] };
const q = (t) => { const f = []; const rows = () => (T[t] ||= []).filter((r) => f.every((p) => p(r))); const b = { select: () => b, order: () => b, range: () => b, limit: () => b, like: () => b, eq: (k, v) => { f.push((r) => r[k] === v); return b; }, neq: () => b, in: (k, v) => { f.push((r) => v.includes(r[k])); return b; }, maybeSingle: async () => ({ data: rows()[0] || null }),
  update: () => b, delete: () => b, insert: async (r) => { T[t].push(...[].concat(r)); return { error: null }; }, upsert: async (r) => { T[t].push(r); return { error: null }; }, then: (a, z) => Promise.resolve({ data: rows(), error: null }).then(a, z) }; return b; };
globalThis.__mock = { createClient: () => ({ from: q, rpc: async () => ({ data: 'TOKEN' }), auth: { admin: { listUsers: async () => ({ data: { users: [{ id: UID, email: 'tg1000@users.rentalpro.app' }] } }) } }, storage: { from: () => ({ upload: async () => ({ error: null }) }) } }) };
let handler, sent = [], OCR = '', PDFT = { text: '', locked: false }, size = 60, pdfCalls = 0; globalThis.Deno.serve = (h) => { handler = h; };
globalThis.fetch = async (url, o = {}) => { url = String(url);
  if (url.endsWith('/rp-pdf')) { pdfCalls++; return Response.json(PDFT); } if (url.includes('ocr.space')) return Response.json({ ParsedResults: [{ ParsedText: OCR }] });
  if (url.includes('/file/bot')) return new Response(new Uint8Array(size)); if (url.includes('api.telegram.org')) { const m = url.split('/').pop(); sent.push({ m, ...JSON.parse(o.body || '{}') }); return Response.json({ ok: true, result: m === 'getFile' ? { file_path: 'x.pdf' } : {} }); }
  if (url.includes('/functions/v1/')) { sent.push({ m: 'BOT' }); return new Response('ok'); } return Response.json({}); };
fs.writeFileSync(path.join(tmp, 'h.ts'), fs.readFileSync(path.join(root, 'supabase/functions/rp-hook/index.ts'), 'utf8').replace(/import \{ createClient \} from "npm:[^"]+";/, 'const { createClient } = globalThis.__mock;').replace(/"\.\.\/_shared\/(actor|auditfmt|docname)\.js"/g, (_m, n) => JSON.stringify(new URL('../supabase/functions/_shared/' + n + '.js', import.meta.url).href)).replace(/^import "\.\.\/_shared\/safe\.ts";$/m, '').replace(/"\.\.\/_shared\/(doctype|pdf|change|permit|docname)\.js"/g, (_m, n) => JSON.stringify(U(path.join(S, n + '.js')))));
execFileSync('tsc', ['--noCheck', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tmp, path.join(tmp, 'h.ts')]); await import(U(path.join(tmp, 'h.js')));
const send = async (x = {}) => { sent = []; size++; await handler(new Request('https://x/', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'S' }, body: JSON.stringify({ message: { message_id: 5, from: { id: 1000 }, chat: { id: 1000, type: 'private' }, document: { file_id: 'F', mime_type: 'application/pdf', file_name: 'a.pdf' }, ...x } }) })); }, D = () => T.rp_docs.filter((r) => r.coll === 'documents'), cars = JSON.stringify(T.rp_docs);
OCR = ISH; await send(); ok(D().length === 1 && D()[0].data.kind === 'Ишончнома' && D()[0].data.link === 'v:v1' && D()[0].data.until === '2026-03-05' && JSON.stringify(T.rp_docs.filter((r) => r.coll === 'vehicles')) === cars, 'ишончнома ўз машинасига сақланди, техпаспорт маълумоти ўзгармади');
ok(!JSON.stringify(T.rp_ocrlog).includes('Adliya'), 'ҳужжат матни журналда сақланмайди');
OCR = ''; PDFT = { text: ISH.replace('01A777AA', '01B555BB'), locked: false }; size = 1100000; await send(); ok(D().length === 2 && D()[1].data.link === 'v:v2' && pdfCalls === 1, '1 МБ дан катта PDF ҳам ўқилади');
PDFT.text = ISH.replace('01A777AA', '01Z000ZZ'); size = 70; await send(); ok(D().length === 2 && sent.some((c) => c.m === 'sendMessage'), 'машинаси топилмаса, сақланди демайди, янги машина ҳам яратмайди'); size = 80; await send({ caption: '777' }); ok(D().length === 3 && D()[2].data.link === 'v:v1' && D()[2].data.kind === 'Ишончнома', 'изоҳдаги 777 бўйича топилди');
T.rp_config.push({ key: 'grp', value: JSON.stringify({ topics: { unk: { th: 5 } } }) }); await send(); ok(T.rp_config.some((r) => r.key.startsWith('gra:') && JSON.parse(r.value).kind === 'Ишончнома') && sent.some((c) => /Аниқланмаган/.test(c.text || '')), 'гуруҳ уланган бўлса, машинаси тугма билан сўралади');
PDFT = { text: '', locked: true }; T.rp_config = T.rp_config.filter((r) => r.key !== 'grp'); await send(); ok(sent.some((c) => /парол/.test(c.text || '')), 'паролли PDF: очиқ айтилади');
OCR = "Payme Muvaffaqiyatli to'lov cheki ishonchnoma notarius avtotransport vositasi boshqarish 350 000 so'm tranzaksiya"; const n0 = D().length; await send(); ok(D().length === n0 && sent.some((c) => c.m === 'BOT'), 'нотариус тўлови чеки ҳужжат деб олинмайди, пул ботига ўтади');
// 4) 27.12: ишончнома санаси машина карточкасига (ҳозирги ҳайдовчига) ҳам ёзилади. Аввал сақланган файл қайта юборилса ҳам
T.rp_docs.push({ user_id: UID, coll: 'drivers', id: 'd1', data: { name: 'Sinov Haydovchi' } }, { user_id: UID, coll: 'rentals', id: 'r1', data: { vehicle: 'v1', driver: 'd1', from: '2026-01-01', daily: 300000 } });
{ const PM = () => T.rp_docs.filter((r) => r.coll === 'permits'), I2 = ISH.replace('05.03.2026', '05.03.2030');
  PDFT = { text: '', locked: false }; OCR = I2; size = 9000; await send(); ok(PM().length === 1 && PM()[0].data.kind === 'proxy' && PM()[0].data.driver === 'd1' && PM()[0].data.vehicle === 'v1' && PM()[0].data.until === '2030-03-05' && sent.some((c) => /карточкага ёзилди/.test(c.text || '')), 'ботга юборилган ишончнома: санаси карточкага ўзи ёзилди');
  T.rp_docs = T.rp_docs.filter((r) => r.coll !== 'permits'); size = 9000; await send(); ok(sent.some((c) => /аввал сақланган/.test(c.text || '')) && PM().length === 1 && PM()[0].data.until === '2030-03-05', 'аввал сақланган файл қайта юборилса ҳам санаси карточкага ёзилди (808 ҳолати)'); }
{ PDFT = { text: '', locked: false }; OCR = ISH; size = 9100; const n = T.rp_docs.filter((r) => r.coll === 'permits').length; await send(); ok(sent.some((c) => /сиз эски ишончнома ташладингиз\. Муддати 05\.03\.2026 да тугаган/.test(c.text || '')) && T.rp_docs.filter((r) => r.coll === 'permits').length === n && !sent.some((c) => c.reply_markup), 'муддати ўтган ишончнома: «сиз эски ишончнома ташладингиз», карточка ўзгармади, савол йўқ'); }
console.log(fails ? `\n${fails} та хато` : '\nPDF: ҳаммаси ўтди'); process.exit(fails ? 1 : 0);
