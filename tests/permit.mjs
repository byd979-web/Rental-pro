// Ишончнома ва жавобгарлик санаси машина карточкасига (_shared/permit.js). Ишга тушириш: node tests/permit.mjs
// Эга (27.12): «Bot ochish kerak PDF faylni. Keyin o'zi avtomatik ravishda datasini kiritish kerak» ва «Сўрамасдан ёзсин».
// Ҳақиқий мижоз маълумоти йўқ: исмлар ва саналар ўйлаб топилган.
import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'supabase/functions/_shared');
const { permitPlan, applyPermit, named } = await import(pathToFileURL(path.join(S, 'permit.js')).href);
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const T = '2026-12-27';
const base = () => ({
  drivers: { d1: { name: 'Sinovov Birinchi Aliyevich' }, d2: { name: 'Тестов Иккинчи' }, d3: { name: 'Ketganov Uchinchi' }, own: { name: 'Egasov Bosh Egaevich' } },
  rentals: { r1: { vehicle: 'v1', driver: 'd1', from: '2026-11-27', daily: 400000 }, r2: { vehicle: 'v2', driver: 'd2', from: '2026-12-01', daily: 300000 }, r3: { vehicle: 'v1', driver: 'd3', from: '2026-10-01', daily: 300000, end: '2026-11-26' } },
  permits: { p1: { kind: 'proxy', driver: 'd1', vehicle: 'v1', until: '2026-12-26' } },
});
const ISH = (who, d) => `ISHONCHNOMA avtotransport vositasini boshqarish uchun. Ishonch bildiruvchi: EGASOV BOSH EGAEVICH. Ishonch bildirilgan shaxs: ${who}. Amal qilish muddati: ${d}`;

ok(named(ISH('SINOVOV BIRINCHI ALIYEVICH', '26.01.2027'), 'Sinovov Birinchi Aliyevich') && named('TESTOV IKKINCHI', 'Тестов Иккинчи') && !named('SINOVOV', 'Sinovov Birinchi Aliyevich'), 'исм лотин ва кирилда топилади, фамилиянинг ўзи етмайди');
let p = permitPlan(base(), 'v1', 'Ишончнома', '2027-01-26', ISH('SINOVOV BIRINCHI ALIYEVICH', '26.01.2027'), T);
ok(p.act === 'later' && p.driver === 'd1' && p.old === '2026-12-26', 'янги сана кейинги: сўрамасдан ёзилади (808 ҳолати)');
ok(permitPlan(base(), 'v1', 'Ишончнома', '2027-01-26', '', T).act === 'later', 'исм ўқилмаса ҳам (сканер) ҳозирги ҳайдовчига ёзилади');
ok(permitPlan(base(), 'v1', 'Ишончнома', '2027-01-26', ISH('KETGANOV UCHINCHI', '26.01.2027'), T).act === 'later', 'кетган ҳайдовчи ёки эга исми халақит бермайди');
{ const D = base(); D.permits.p1.until = '2027-01-26'; ok(permitPlan(D, 'v1', 'Ишончнома', '2027-01-26', '', T).act === 'same', 'сана бир хил: ҳеч нарса ўзгармайди'); }
ok(permitPlan(base(), 'v1', 'Ишончнома', '2026-12-25', '', T).act === 'expired' && permitPlan(base(), 'v1', 'Ишончнома', '2026-12-26', '', T).act === 'expired', 'муддати ўтган ҳужжат (карточкадаги билан бир хил бўлса ҳам): «эски»');
{ const D = base(); D.permits.p1.until = '2027-02-10'; ok(permitPlan(D, 'v1', 'Ишончнома', '2027-01-26', '', T).act === 'older', 'карточкадагидан эски ҳужжат: ёзилмайди, сўралмайди'); }
p = permitPlan(base(), 'v1', 'Ишончнома', '2027-01-26', ISH('TESTOV IKKINCHI', '26.01.2027'), T); ok(p.act === 'new' && p.moved && p.driver === 'd2' && p.vehicle === 'v2', 'ичида бошқа ижарадаги ҳайдовчи исми: ўша ҳайдовчи ва унинг машинасига');
p = permitPlan(base(), 'v3', 'Жавобгарлик', '2027-01-26', ISH('TESTOV IKKINCHI', '26.01.2027'), T); ok(p.act === 'new' && p.moved && p.vehicle === 'v2', 'бўш машина мавзусига ташланса ҳам эгасини топади');
p = permitPlan(base(), 'v3', 'Жавобгарлик', '2027-01-26', ISH('TESTOV IKKINCHI', '26.01.2027') + ' SINOVOV BIRINCHI ALIYEVICH', T); ok(p.act === 'unclear' && p.names.length === 2, 'икки ҳайдовчи исми: тахмин қилинмайди');
p = permitPlan(base(), 'v1', 'Жавобгарлик', '2027-01-26', '', T); ok(p.act === 'new' && p.pk === 'liab' && p.driver === 'd1', 'жавобгарлик ёзуви йўқ: янгиси очилади');
ok(permitPlan(base(), 'v3', 'Ишончнома', '2027-01-26', '', T).act === 'free', 'машина бўш: ёзилмайди');
ok(permitPlan(base(), 'v1', 'Ишончнома', '', '', T).act === 'nodate', 'сана ўқилмаса: айтилади');
ok(permitPlan(base(), 'v1', 'Лицензия', '2027-01-26', '', T).act === 'skip', 'лицензия ва бошқалар: тегилмайди');
{ const D = base(); D.rentals.r1.end = '2026-12-20'; ok(permitPlan(D, 'v1', 'Ишончнома', '2027-01-26', '', T).act === 'free', 'ижара ёпилган: ёзилмайди'); }

// applyPermit: базага ёзиш ва хабарлар (сохта база ва Telegram)
const mk = (D) => { const rows = []; for (const [c, M] of Object.entries(D)) for (const [id, data] of Object.entries(M)) rows.push({ user_id: 'u', coll: c, id, data: JSON.parse(JSON.stringify(data)) }); const cfg = [];
  const from = (t) => { const f = []; const b = { select: () => b, eq: (k, v) => { f.push((r) => r[k] === v); return b; }, in: (k, v) => { f.push((r) => v.includes(r[k])); return b; }, limit: () => b, maybeSingle: async () => ({ data: (t === 'rp_config' ? cfg : rows).filter((r) => f.every((p) => p(r)))[0] || null }),
    upsert: async (x) => { const L = t === 'rp_config' ? cfg : rows; const i = L.findIndex((r) => t === 'rp_config' ? r.key === x.key : r.coll === x.coll && r.id === x.id); if (i >= 0) L[i] = x; else L.push(x); return { error: null }; }, then: (a, z) => Promise.resolve({ data: rows.filter((r) => f.every((p) => p(r))), error: null }).then(a, z) }; return b; };
  return { admin: { from }, rows, cfg }; };
const sent = []; const tg = async (m, b) => { sent.push({ m, ...b }); return { ok: true }; };
{ const { admin, rows } = mk(base()); const r = await applyPermit(admin, tg, { uid: 'u', vehicle: 'v1', car: 'BYD 01 E 808 RB', kind: 'Ишончнома', till: '2027-01-26', text: '', chat: 1, by: 'Test', doc: 'doc1' });
  const p1 = rows.find((x) => x.id === 'p1').data; ok(r === 'later' && !sent.some((c) => c.reply_markup) && p1.until === '2027-01-26' && p1.prevUntil === '2026-12-26' && p1.history.at(-1).before.until === '2026-12-26' && p1.driver === 'd1' && p1.doc === 'doc1' && /Test/.test(p1.by), 'кейинги сана ёзилди, эскиси тарихда, ким юборгани кўринади');
  ok(/26\.12\.2026 → <b>26\.01\.2027<\/b>/.test(sent.at(-1).text) && sent.at(-1).chat_id === 1, 'юборган одамга «26.12 → 26.01 ёзилди» хабари');
  ok(rows.filter((x) => x.coll !== 'permits').every((x) => JSON.stringify(x.data) === JSON.stringify(base()[x.coll][x.id])), 'ижара ва ҳайдовчи ёзувларига тегилмади'); }
{ const D = base(); D.permits.p1.until = '2027-02-10'; const { admin, rows, cfg } = mk(D); sent.length = 0; const r = await applyPermit(admin, tg, { uid: 'u', vehicle: 'v1', car: '808', kind: 'Ишончнома', till: '2027-01-26', text: '', chat: 1, by: 'Test' });
  ok(r === 'older' && rows.find((x) => x.id === 'p1').data.until === '2027-02-10' && !cfg.length && sent.length === 1 && /сиз эски ишончнома ташладингиз/.test(sent[0].text) && /26\.01\.2027 гача/.test(sent[0].text) && /10\.02\.2027 гача/.test(sent[0].text) && !sent[0].reply_markup, 'эски ҳужжат: ёзилмади, тугмасиз «сиз эски ишончнома ташладингиз»'); }
{ const { admin, rows } = mk(base()); sent.length = 0; const r = await applyPermit(admin, tg, { uid: 'u', vehicle: 'v1', car: '808', kind: 'Жавобгарлик', till: '2026-12-20', text: '', chat: 1, by: 'Test' });
  ok(r === 'expired' && !rows.some((x) => x.coll === 'permits' && x.data.kind === 'liab') && /сиз эски жавобгарлик ташладингиз\. Муддати 20\.12\.2026 да тугаган\. Карточкага ёзилмади/.test(sent[0].text), 'муддати ўтган жавобгарлик: «сиз эски жавобгарлик ташладингиз»'); }
{ const D = base(); D.vehicles = { v1: { name: 'BYD', plate: '01 E 808 RB' }, v2: { name: 'Song', plate: '01 V 260 ED' } }; D.documents = { doc9: { link: 'v:v1', kind: 'Ишончнома', name: 'Ишончнома_5.pdf' } };
  const { admin, rows } = mk(D); sent.length = 0; const r = await applyPermit(admin, tg, { uid: 'u', vehicle: 'v1', car: 'BYD 01 E 808 RB', kind: 'Ишончнома', till: '2027-01-26', text: ISH('TESTOV IKKINCHI', '26.01.2027'), chat: 1, by: 'Test', doc: 'doc9' });
  const pm = rows.filter((x) => x.coll === 'permits' && x.data.driver === 'd2'), dc = rows.find((x) => x.id === 'doc9').data;
  ok(r === 'new' && pm.length === 1 && pm[0].data.vehicle === 'v2' && pm[0].data.until === '2027-01-26' && rows.find((x) => x.id === 'p1').data.until === '2026-12-26', 'бошқа ҳайдовчиники: санаси ўша ҳайдовчига, 808 никига тегилмади');
  ok(dc.link === 'v:v2' && dc.linkOld === 'v:v1', 'файли ҳам ўша машинага ўтди, аввалги жойи ёзиб қўйилди');
  ok(/Бу ишончнома <b>BYD 01 E 808 RB<\/b> ники эмас, <b>Тестов Иккинчи<\/b> \(<b>Song 01 V 260 ED<\/b>\) ники экан/.test(sent[0].text) && /Song 01 V 260 ED<\/b> · Ишончнома: <b>26\.01\.2027<\/b> гача карточкага ёзилди/.test(sent[0].text), 'юборганга: «808 ники эмас, ... ники экан, ўшанга қўйилди»'); }
{ const { admin, rows } = mk(base()); const r = await applyPermit(admin, tg, { uid: 'u', vehicle: 'v1', car: '808', kind: 'Жавобгарлик', till: '2027-01-26', text: '', chat: 1, by: 'Test' });
  const n = rows.filter((x) => x.coll === 'permits' && x.data.kind === 'liab'); ok(r === 'new' && n.length === 1 && n[0].data.driver === 'd1' && n[0].data.vehicle === 'v1' && n[0].data.until === '2027-01-26', 'жавобгарлик ёзуви янги очилди'); }
// Same-date PDF: attach only when identity, type, current car and exact date match. Do not overwrite an existing document reference.
{ const D=base(); D.permits.p1.until='2027-01-26'; D.documents={sameDoc:{link:'v:v1',kind:'Ишончнома',name:'sample.pdf',asset:'sameDoc',until:'2027-01-26'}};
  const {admin,rows}=mk(D); const o={uid:'u',vehicle:'v1',car:'Test',kind:'Ишончнома',till:'2027-01-26',text:ISH('SINOVOV BIRINCHI ALIYEVICH','26.01.2027'),chat:1,doc:'sameDoc'};
  const result=await applyPermit(admin,tg,o); const row=()=>rows.find(x=>x.id==='p1').data;
  ok(result==='same'&&row().doc==='sameDoc'&&row().until==='2027-01-26','same date matching PDF fills empty document reference');
  await applyPermit(admin,tg,{...o,doc:'different'});ok(row().doc==='sameDoc','same date does not replace existing document');
}
{ const D=base();D.permits.p1.until='2027-01-26';D.documents={wrong:{link:'v:v1',kind:'Жавобгарлик',asset:'wrong',until:'2027-01-26'}};const {admin,rows}=mk(D);
  await applyPermit(admin,tg,{uid:'u',vehicle:'v1',car:'Test',kind:'Ишончнома',till:'2027-01-26',doc:'wrong',text:ISH('SINOVOV BIRINCHI ALIYEVICH','26.01.2027'),chat:1});
  ok(!rows.find(x=>x.id==='p1').data.doc,'different document kind never attaches');
  D.documents.wrong.kind='Ишончнома';const second=mk(D);await applyPermit(second.admin,tg,{uid:'u',vehicle:'v1',car:'Test',kind:'Ишончнома',till:'2027-01-26',doc:'wrong',text:'',chat:1});
  ok(!second.rows.find(x=>x.id==='p1').data.doc,'unread identity does not fill existing missing document');
}
// Ambiguity must not prefer the driver attached to the upload topic.
const BOTH=ISH('SINOVOV BIRINCHI ALIYEVICH','26.01.2027')+' TESTOV IKKINCHI';
for(const vehicle of ['v1','v2','v3']) {
 const a=permitPlan(base(),vehicle,'Ишончнома','2027-01-26',BOTH,T);
 ok(a.act==='unclear' && a.names?.length===2 && !a.moved,'two active named drivers: no topic preference '+vehicle);
}
{const D=base(); D.rentals.r4={vehicle:'v2',driver:'d1',from:'2026-12-10',daily:300000};
 const a=permitPlan(D,'v1','Ишончнома','2027-01-26',ISH('SINOVOV BIRINCHI ALIYEVICH','26.01.2027'),T);
 ok(a.act==='unclear' && a.reason==='vehicles' && !a.moved,'one named driver active on two different vehicles: no guess');
 const scan=permitPlan(D,'v1','Ишончнома','2027-01-26','',T);
 ok(scan.act==='unclear' && scan.reason==='vehicles','unread name with driver on two vehicles must not guess');
}
{const D=base(); D.rentals.r4={vehicle:'v1',driver:'d2',from:'2026-12-10',daily:300000};
 const a=permitPlan(D,'v1','Жавобгарлик','2027-01-26','',T);
 ok(a.act==='unclear' && a.reason==='occupancy','unread name and two current drivers: no fallback');
}
{const D=base(); D.rentals.r4={vehicle:'v1',driver:'d1',from:'2026-12-10',daily:300000};
 ok(permitPlan(D,'v1','Ишончнома','2027-01-26','',T).driver==='d1','same driver and vehicle duplicate does not make a different target');
}
{const D=base();D.documents={doc9:{link:'v:v1',kind:'Ишончнома',name:'sample.pdf'}};
 const {admin,rows}=mk(D);const before=JSON.stringify(rows);sent.length=0;
 const r=await applyPermit(admin,tg,{uid:'u',vehicle:'v1',car:'Sample',kind:'Ишончнома',till:'2027-01-26',text:BOTH,chat:1,doc:'doc9'});
 ok(r==='unclear' && before===JSON.stringify(rows) && sent.length===1 && /аниқлай олмадим/.test(sent[0].text),'ambiguous upload neither moves file nor writes permit; warning only');
}
{const D=base();D.rentals.r4={vehicle:'v2',driver:'d1',from:'2026-12-10',daily:300000};D.documents={doc9:{link:'v:v1',kind:'Ишончнома',name:'sample.pdf'}};
 const {admin,rows}=mk(D);const before=JSON.stringify(rows);sent.length=0;
 const r=await applyPermit(admin,tg,{uid:'u',vehicle:'v1',car:'Sample',kind:'Ишончнома',till:'2027-01-26',text:ISH('SINOVOV BIRINCHI ALIYEVICH','26.01.2027'),chat:1,doc:'doc9'});
 ok(r==='unclear' && before===JSON.stringify(rows) && sent.length===1 && /машина/.test(sent[0].text),'ambiguous vehicle: never writes or moves');
}
console.log(fails ? `\n${fails} та хато` : '\nИшончнома/жавобгарлик санаси: ҳаммаси ўтди'); process.exit(fails ? 1 : 0);
