// Қарз ҳамма жойда бир хил чиқадими: бот «💰 Баланс», «ким қарздор», «ҳисобот», эслатма, PDF ва Claude уланиши (MCP).
// Тўғри жавоб формуладан эмас, ҳар бир кунни алоҳида санаб топилади. База ҳақиқийдек: бир сўровга энг кўпи 1000 та ёзув беради.
// Ҳамма исм, рақам ва ID ўйлаб топилган, ҳеч кимга хабар юборилмайди. Ишга тушириш: node tests/formulas.mjs
import { inlineTs } from './inline.mjs'; import fs from 'fs'; import os from 'os'; import path from 'path'; import crypto from 'crypto'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FN = path.join(ROOT, 'supabase/functions');
const ts = createRequire(path.join(ROOT, 'web', 'package.json'))('typescript');
let fails = 0; const ok = (c, t) => { console.log((c ? 'ok ' : 'FAIL ') + t); if (!c) fails++; };
const eq = (a, b, t) => ok(a === b, t + (a === b ? ` (${a})` : `: ${a} ≠ ${b}`));
const add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const T = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), DAY = 864e5;

// ---- маълумот: 60 та ижара, 2000 дан ортиқ тўлов ----
let seed = 7; const rnd = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
const DB = []; const put = (coll, id, data) => { DB.push({ user_id: 'u1', coll, id, data }); return { ...data, id }; };
const R = [], OPS = [];
for (let v = 0; v < 12; v++) put('vehicles', 'v' + v, { name: 'Синов ' + v, plate: `01 T ${100 + v} TT` });
for (let i = 0; i < 60; i++) {
  const v = i % 12, turn = Math.floor(i / 12), open = turn === 4, len = 29 + rnd(12); // 29-30-кунлар (дам олиш) чегараси албатта тушади
  const from = add(T, open ? -len : -(len + 60 * (4 - turn))), daily = [300000, 350000, 400000, 450000][rnd(4)];
  put('drivers', 'd' + i, { name: 'Синов ҳайдовчи ' + i, phone: '+998 90 ' + (1000000 + i) });
  const r = { vehicle: 'v' + v, driver: 'd' + i, tenant: 'Синов ҳайдовчи ' + i, phone: '90' + (1000000 + i), from, daily };
  if (!open) r.end = add(from, len);
  if (i % 5 === 1) r.offDates = [add(from, 3), add(from, 3), add(from, 17)];
  if (i % 5 === 2) r.offDays = [0, 1, 4][rnd(3)];
  if (i % 5 === 3) r.daily2 = daily - 50000;
  if (i % 7 === 4) r.pauses = [{ from: add(from, 5), to: add(from, 8) }];
  if (i === 6) { r.daily = 0; r.total = 5000000; } // эски ижара: кунлик эмас, жами суммага, фақат end ёзилган
  if (i%4===0) r.prices=[{from:add(from,11),daily:daily+35000},{from:add(from,19),daily:daily-10000},{from:add(T,2),daily:800000}];
  R.push(put('rentals', 'r' + String(i).padStart(2, '0'), r));
}
for (const r of R) {
  const n = Math.round((Date.parse(r.end || T) - Date.parse(r.from)) / DAY);
  for (let k = 0; k < 36; k++) OPS.push(put('ops', 'o_' + crypto.createHash('md5').update(r.id + k).digest('hex').slice(0, 12), { kind: 'in', type: 'Автомобиль ижараси', date: add(r.from, k % (n + 1)), amount: 50000 * (3 + rnd(4)), rental: r.id, vehicle: r.vehicle }));
  // қарзга таъсир қилмайдиганлар
  OPS.push(put('ops', 'dep' + r.id, { kind: 'in', type: 'Депозит', date: r.from, amount: 3000000, rental: r.id, vehicle: r.vehicle }));
  OPS.push(put('ops', 'out' + r.id, { kind: 'out', type: 'Ремонт', date: r.from, amount: 700000, rental: r.id, vehicle: r.vehicle }));
  put('ops', 'void' + r.id, { kind: 'in', type: 'Автомобиль ижараси', date: r.from, amount: 900000, rental: r.id, vehicle: r.vehicle, void: true });
}
OPS.push(put('ops', 'capex', { kind: 'out', type: 'Ремонт', date: T, amount: 45000000, vehicle: 'v0', capex: true }));
OPS.push(put('ops', 'exp', { kind: 'out', type: 'Мой', date: T, amount: 350000, vehicle: 'v0' }));
const FINE = put('fines', 'f1', { vehicle: 'v0', driver: 'd48', date: add(T, -1), amount: 440000, driverName: 'Синов ҳайдовчи 48' });
ok(OPS.length > 2000, OPS.length + ' та пул ёзуви (1000 дан кўп)');

// ---- тўғри жавоб: ҳар кун алоҳида ----
const month = (d) => { const [y, m, x] = d.split('-').map(Number), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(x, last))).toISOString().slice(0, 10); };
const rate=(r,d)=>r.prices?.length?r.prices.reduce((v,p)=>p.from<=d?p.daily:v,r.daily):r.daily2&&d>=month(r.from)?r.daily2:r.daily;
function due(r) {
  if (!r.daily) return r.total;
  let s = 0; const last = r.end ? add(r.end, -1) : T;
  for (let d = r.from, i = 0; d <= last; d = add(d, 1), i++) {
    if (r.offDates ? r.offDates.includes(d) : i % 30 >= 30 - (r.offDays ?? 2)) continue;
    if ((r.pauses || []).some((p) => d >= p.from && d <= p.to)) continue;
    s += rate(r,d);
  }
  return s;
}
const total = (a) => a.reduce((s, o) => s + o.amount, 0);
const paid = (r) => total(OPS.filter((o) => o.rental === r.id && o.kind === 'in' && o.type !== 'Депозит'));
const bal = (r) => due(r) - paid(r), debt = (r) => Math.max(0, bal(r)), ALL = R.reduce((s, r) => s + debt(r), 0);
ok(R.some((r) => bal(r) > 0) && R.some((r) => bal(r) < 0), 'қарздор ҳам, ортиқча тўлаган ҳам бор');

// ---- сохта база: 1000 чегараси ва тартибсиз ўқиш хатоси ----
let broken = false; const TB = { rp_docs: DB, rp_allowed: [{ tg_id: '1000', role: 'owner', report: true }], rp_config: [{ key: 'cron_secret', value: 'S' }], rp_mcp_keys: [{ id: 1, name: 'Т', key_hash: crypto.createHash('sha256').update('KEY').digest('hex'), can_write: true, revoked: false }] };
const from = (t) => {
  const f = []; let ord = false, rg = null, lim = 1000;
  const run = () => {
    if (broken && t === 'rp_docs') return { data: null, error: { message: 'синов хатоси' } };
    const x = (TB[t] || []).filter((r) => f.every((g) => g(r)));
    if (rg && !ord) throw new Error(t + ': саҳифалаб ўқишда order йўқ');
    if (ord) x.sort((a, b) => (a.coll + '|' + a.id < b.coll + '|' + b.id ? -1 : 1));
    return { data: rg ? x.slice(rg[0], Math.min(rg[1] + 1, rg[0] + 1000)) : x.slice(0, lim), error: null };
  };
  const b = { gte:(k,v)=>(f.push(r=>r[k]>=v),b), select: () => b, update: () => b, insert: () => b, upsert: () => b, delete: () => b, eq: (k, v) => (f.push((r) => String(r[k]) === String(v)), b), in: (k, v) => (f.push((r) => v.includes(r[k])), b), order: () => ((ord = true), b), range: (a, z) => ((rg = [a, z]), b), limit: (n) => ((lim = n), b),
    maybeSingle: async () => ({ data: run().data?.[0] || null }), then: (res, rej) => new Promise((r) => r(run())).then(res, rej) };
  return b;
};
const admin = { from, rpc: async (n) => ({ data: n === 'rp_user_ids' ? ['u1'] : 'TOKEN' }), auth: { admin: { getUserById:async()=>({data:{user:{user_metadata:{}}}}), listUsers: async () => ({ data: { users: [{ id: 'u1', email: 'tg1000@users.rentalpro.app' }, { id: 'u1', email: 'tg41567975@users.rentalpro.app' }] } }) } } };
let pdf = null; globalThis.__m = { createClient: () => ({ ...admin }), fetchFonts: async () => ({}), buildPdf: async (d) => ((pdf = d), new Uint8Array([1])), errText: (e) => String(e?.message || e), hideTok: String };
let sent = 0; globalThis.fetch = async () => { sent++; return new Response('{"ok":true,"result":{}}'); };
async function load(name) {
  let h; globalThis.Deno = { env: { get: () => 'x' }, serve: (x) => { h = x; } };
  const src = inlineTs(fs.readFileSync(path.join(FN, name, 'index.ts'), 'utf8')).replace(/^import \{([^}]*)\} from "(npm:[^"]+|\.\/pdfs\.ts|\.\.\/_shared\/safe\.ts)";$/gm, 'const {$1} = globalThis.__m;').replace(/^import "\.\.\/_shared\/safe\.ts";$/m, '').replace(/"\.\.\/_shared\/(doctype|pdf|change|actor|auditfmt|docname|rent)\.js"/g, (_m, n) => JSON.stringify(pathToFileURL(path.join(FN, '_shared', n + '.js')).href))
    .replace(/from "\.\/([\w.]+\.js)"/g, (_m, f) => 'from ' + JSON.stringify(pathToFileURL(path.join(FN, name, f)).href));
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rpf-')), 'i.mjs');
  fs.writeFileSync(file, ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText);
  await import(pathToFileURL(file).href); return h;
}
const job = async (h, body) => (await h(new Request('http://x/', { method: 'POST', headers: { 'x-cron-secret': 'S' }, body: JSON.stringify(body) }))).json();
const nums = (s) => String(s).replace(/<[^>]+>/g, '').replace(/[\u00a0\u202f]/g, ' ');
const pick = (s, re) => { const m = nums(s).match(re); return m ? +m[1].replace(/ /g, '') : 0; };

// 1) Ҳайдовчи «💰 Баланс»
const hook2 = await load('rp-hook2'); let bad = [];
for (const [i, r] of R.entries()) {
  const t = (await job(hook2, { job: 'balance', user_id: 'u1', phone9: '90' + (1000000 + i) })).text, want = bal(r) + (r.driver === FINE.driver ? FINE.amount / 2 : 0 /* 2-кун: 50% (эга 23.12 да танлади) */);
  const got = pick(t, /Қарзингиз: ([\d ]+) сўм/) - pick(t, /олдиндан тўланган: ([\d ]+) сўм/);
  if (got !== want || pick(t, /Тўладингиз: ([\d ]+) сўм/) !== paid(r)) bad.push(`${r.id}: ${got} ≠ ${want}`);
}
ok(!bad.length, 'бот «💰 Баланс»: 60 та ҳайдовчининг ҳаммаси тўғри ' + bad.slice(0, 3).join('; '));

// 2) Ходим саволлари
let t = (await job(hook2, { job: 'qa', text: 'ким қарздор' })).text;
eq(pick(t, /Жами: ([\d ]+) сўм/), ALL, 'бот «ким қарздор»: жами');
eq((nums(t).match(/•/g) || []).length, R.filter((r) => debt(r)).length, 'бот «ким қарздор»: қарздорлар сони');
t = (await job(hook2, { job: 'qa', text: 'ҳисобот бугун' })).text;
eq(pick(t, /Жами қарз: ([\d ]+) сўм/), ALL, 'бот «ҳисобот»: жами қарз');
const inDay = total(OPS.filter((o) => o.date === T && o.kind === 'in' && o.type !== 'Депозит'));
eq(pick(t, /Кирим: ([\d ]+) сўм/), inDay, 'бот «ҳисобот»: бугунги кирим');
eq(pick(t, /таннархига қўшилган[^:]*: ([\d ]+) сўм/), 45000000, 'бот «ҳисобот»: таннархга қўшилгани алоҳида');
for (const r of R.slice(48, 52)) {
  t = (await job(hook2, { job: 'qa', text: `${100 + +r.vehicle.slice(1)} қарзи` })).text;
  eq(pick(t, /Қарзи: ([\d ]+) сўм/) - pick(t, /олдиндан ([\d ]+)/), bal(r), 'бот «' + r.vehicle + ' қарзи»');
}

t = nums((await job(hook2, { job: 'qa', text: '106 ни ким минаяпти' })).text);
ok(/Минаяпти: Синов ҳайдовчи 54/.test(t), 'бот «ким минаяпти»: тугаган эски ижара эмас, ҳозирги ҳайдовчи чиқади');

// 3) Claude уланиши (MCP), PDF ва кунлик эслатма
const mcp = await load('rp-mcp');
const j = await (await mcp(new Request('https://x/functions/v1/rp-mcp', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer KEY' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_debts', arguments: {} } }) }))).json();
eq(JSON.parse(j.result.content[0].text).jami, ALL, 'Claude уланиши: жами қарз');
const pdfr = await load('rp-pdfreport'); await job(pdfr, {});
eq(pdf.debts.filter((x) => !x.u).reduce((s, x) => s + x.amt, 0), ALL, 'PDF: жами қарз');
const { drvList } = await import(pathToFileURL(path.join(FN, 'rp-remind/apt.js')).href), D = {}; for (const x of DB) (D[x.coll] ||= {})[x.id] = x.data;
const wantL = R.filter((r) => !r.end && r.daily).filter((r) => debt(r) >= 2 * rate(r,T)).map(debt).sort((a, b) => b - a);
eq(JSON.stringify(drvList(D, T).map((x) => x.debt)), JSON.stringify(wantL), 'эслатма: 2 кундан кўп қарзи борлар');

const { carMain } = await import('../supabase/functions/rp-group/view.js');
for(const r of R.filter(r=>!r.end && r.prices)){
 const card=nums(carMain(D,r.vehicle,T));
 ok(card.includes(rate(r,T).toLocaleString('en-US').replaceAll(',',' ')), 'group price '+r.id);
 ok(debt(r)?card.includes(debt(r).toLocaleString('en-US').replaceAll(',',' ')):card.includes('қарзи йўқ'), 'group balance '+r.id);
}
// «Неча кунлик қарз»: ҳамма жойда битта қоида (v244): қарз ÷ бугунги кунлик нарх. Нарх ўзгарган куни бот ва гуруҳ ҳар хил сон чиқармасин.
const {carRent}=await import('../supabase/functions/rp-group/view.js');
const dayN=new Map(drvList(D,T).map(x=>[x.name+'|'+x.debt,x.days]));let dayC=0;
for(const r of R.filter(r=>!r.end&&r.daily&&debt(r)>=2*rate(r,T))){
 const want=Math.floor(debt(r)/rate(r,T)),g=carRent(D,r.vehicle,T);dayC++;
 ok([...dayN].some(([k,d])=>k.endsWith('|'+debt(r))&&d===want)&&g.days===want,'неча кунлик қарз '+r.id);
}
ok(dayC>5,dayC+' та қарздорда кунлар сони эслатма ва гуруҳда бир хил');
// 4. Offline car reminders. Keep the real edge function and scheduler disabled.
const {rentalBalance,reminderDue,tashkentDay}=await import('../supabase/functions/_shared/rent.js');
eq(tashkentDay(Date.parse('2027-01-04T18:59:59Z')),'2027-01-04','before midnight');
eq(tashkentDay(Date.parse('2027-01-04T19:00:00Z')),'2027-01-05','after midnight');
ok(R.every(r=>rentalBalance(r,DB.filter(x=>x.coll==='ops').map(x=>x.data),T)===debt(r)),'car reminders: 60 balances incl void, deposit, overpayment');
const rr={id:'test',from:add(T,-2),daily:300000,prices:[{from:T,daily:420000}],offDays:0};
for(const free of [{offDates:[T]},{offDates:[T],bonusDates:[T]},{pauses:[{from:T}]},{end:T},{offDays:28}]){
 eq(reminderDue({...rr,...free},[],T),0,'non-billable day '+JSON.stringify(free));
}
const remind=await load('rp-carremind');
const backup=TB.rp_docs;
TB.rp_docs=Array.from({length:2001},(_,i)=>({user_id:'u1',coll:'ops',id:'f'+i,data:{rental:'elsewhere'}}));
putMock('rentals','test',{...rr,phone:'555111222'});
function putMock(coll,id,data){TB.rp_docs.push({user_id:'u1',coll,id,data})}
putMock('ops','pay',{rental:'test',amount:100000,kind:'in'});
putMock('ops','deposit',{rental:'test',amount:5000000,type:'Депозит',kind:'in'});
TB.rp_tenant_chats=[{user_id:'u1',phone9:'555111222',chat_id:1}];
const requests=[];
globalThis.fetch=async(_,o)=>{requests.push(JSON.parse(o.body));return Response.json({ok:true})};
for(const status of ['pending','approved','rejected']){
 TB.rp_receipts=[{user_id:'u1',contract_id:'r:test',status}];
 requests.length=0;const answer=await job(remind,{});
 eq(answer.sent,status==='pending'?0:1,'reminder status '+status);
 if(status!=='pending')ok(requests.length===1&&requests[0].text.includes('920 000'),'rate, partial payment, 2000+ rows');
}
requests.length=0;
putMock('rentals','zz',{...rr,phone:'555111222'});
const origFrom=admin.from;
let receipts=0;
admin.from=table=>{const q=origFrom(table);if(table==='rp_receipts'&&++receipts===2)q.limit=()=>({error:Error('offline')});return q};
const fault=await load('rp-carremind');
const saveErr=console.error;console.error=()=>{};
const stopped=await job(fault,{});console.error=saveErr;
ok(stopped.error&&requests.length===0,'late read failure prevents all sends');
admin.from=origFrom;TB.rp_docs=backup;
globalThis.fetch=async()=>{sent++;return Response.json({ok:true})};
// 4) База хато берса, чала рақам чиқмайди
broken = true; pdf = null; sent = 0; const err = console.error; console.error = () => {};
t = (await job(hook2, { job: 'balance', user_id: 'u1', phone9: '901000050' })).text;
ok(/ҳисоблаб бўлмади/.test(t) && !/\d/.test(t), 'база хатоси: ҳайдовчига нотўғри рақам эмас, «ҳисоблаб бўлмади» чиқади');
let threw = false; try { await job(pdfr, {}); } catch { threw = true; } console.error = err;
ok(threw && !pdf && !sent, 'база хатоси: чала PDF юборилмайди');
console.log(fails ? `❌ ${fails} та хато` : '✅ Ҳамма жойда қарз бир хил'); process.exit(fails ? 1 : 0);
