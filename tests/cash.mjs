// v295: тушум (кассага тушган пул) ва ижара ҳақининг қопланиши алоҳида ҳисобланади. Илованинг ҳақиқий коди ишлайди.
// Ҳамма машина, исм ва сумма ўйлаб топилган. Ишга тушириш: node tests/cash.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = 'const $=' + html.split('<script>\nconst $=')[1].split('render();(window.RP?RP.ready')[0];
const stub = new Proxy(function () { return stub }, { get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () { } : stub });
let n = 0; const ok = (c, t) => { assert(c, t); n++; console.log('ok ' + t) };
const env = { ok, Element: class { }, history: stub, MutationObserver: stub, requestAnimationFrame() { }, Image: stub, document: stub, window: { addEventListener() { }, matchMedia: stub }, location: { search: '', href: 'http://localhost' }, navigator: { userAgent: '' }, matchMedia: stub, localStorage: { getItem: () => null }, sessionStorage: stub, console, setTimeout() { }, setInterval() { }, clearTimeout() { }, URL, Date, Map, Set, TextDecoder, Intl, assert };
env.addEventListener = () => { };
vm.runInNewContext(script + `
{
const setDay=d=>{today=d;ym=d.slice(0,7)};
let k=0;
const clear=()=>{for(const c of Object.keys(D))D[c]={}};
const car=(id,plate)=>D.vehicles[id]={name:'Car '+id,plate};
const drv=(id,name)=>D.drivers[id]={name};
const rent=(id,vehicle,driver,from,x={})=>D.rentals[id]={vehicle,driver,tenant:D.drivers[driver]?.name||'T',from,daily:100000,offDays:0,...x};
const pay=(rental,date,amount,x={})=>{const id='p'+(++k);D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental,vehicle:D.rentals[rental]?.vehicle||'',date,amount,...x};return id};
const T=()=>cashData(today,today).car,Y=()=>{const d=calAdd(today,-1);return cashData(d,d).car};

// 1. Мажбурий синов
setDay('2026-12-22');clear();
car('A','01 A 001 AA');car('B','01 A 002 AA');car('V','01 A 003 AA');drv('a','A driver');drv('b','B driver');drv('v','V driver');
rent('ra','A','a','2026-12-20',{daily:50000});rent('rb','B','b','2026-12-21');rent('rv','V','v','2026-12-01',{daily:20000,end:'2026-12-10'});
pay('ra',today,40000);pay('ra',today,10000);pay('rb','2026-12-21',100000);pay('rv',today,60000);
ok(T().sum===110000&&T().cars===2&&T().n===3,'А, Б, В: бугун 110 000 сўм, 2 та машина, 3 та тўлов');
let C=cashCars(T().ops);
ok(!C.some(x=>x.v==='B'),'Б машина бугунги тушумга кирмади');
ok(C.find(x=>x.v==='V').sum===60000&&C.find(x=>x.v==='V').who[0].name==='V driver','ижараси ёпилган В машина ва унинг ҳайдовчиси кирди');
ok(C.find(x=>x.v==='A').n===2&&C.find(x=>x.v==='A').sum===50000,'А машина: 1 та машина, 2 та тўлов');
ok(Y().sum===100000&&Y().cars===1&&Y().n===1,'кеча: фақат Б нинг олдиндан тўлови');
let o=ownerDay();
ok(o.paid===110000&&o.cash.n===3,'бош саҳифа рақами ҳам 110 000');
ok(o.due===150000&&o.covered===o.due-o.left,'кутилган ва қопланган ҳақ тушумдан алоҳида');
ok(rpBuild(()=>ownerTotal(ownerDay())).includes('2 та машина · 3 та тўлов'),'карточка ёзуви: 2 та машина · 3 та тўлов');

// 2. Нима тушумга кирмайди
const before=T().sum;
D.ops.void1={kind:'in',type:'Автомобиль ижараси',rental:'ra',vehicle:'A',date:today,amount:7000,void:true};
D.ops.dep={kind:'dep',type:'Депозит',rental:'ra',vehicle:'A',date:today,amount:300000};
D.ops.dep2={kind:'in',type:'Депозит',rental:'ra',vehicle:'A',date:today,amount:300000};
D.ops.exp={kind:'out',type:'Ювиш',vehicle:'A',date:today,amount:5000};
D.payouts.p={investor:'i',date:today,amount:900000};
D.ops.apt={kind:'in',type:'Ижара',property:'h',date:today,amount:800000};
D.ops.oth={kind:'in',type:'Бошқа кирим',date:today,amount:20000};
ok(T().sum===before,'бекор қилинган, депозит, харажат, инвестор пули, квартира ва бошқа кирим авто тушумига кирмади');
let X=cashData(today,today);
ok(X.apt.sum===800000&&X.other.sum===20000&&X.all.sum===before+820000,'авто, квартира ва бошқа ажратилди, жами тўғри');
// Эски формат: ижара рақамисиз, фақат машина
D.ops.old={kind:'in',type:'Автомобиль ижараси',vehicle:'B',date:today,amount:1000};
ok(T().sum===before+1000&&cashCars(T().ops).find(x=>x.v==='B').who[0].name==='B driver','эски ёзув (ижара рақамисиз): ҳайдовчи сана бўйича топилди');

// 3. Ҳайдовчи тўлов вақтидаги ижарадан олинади
clear();car('A','01 A 001 AA');drv('x','Old');drv('y','New');
rent('r1','A','x','2026-12-01',{end:'2026-12-15'});rent('r2','A','y','2026-12-16');
const d1=pay('',"2026-12-10",100000,{vehicle:'A'}),d2=pay('','2026-12-18',100000,{vehicle:'A'}),d3=pay('r1','2026-12-20',50000);
ok(cashWho(cashRent(D.ops[d1])).name==='Old'&&cashWho(cashRent(D.ops[d2])).name==='New'&&cashWho(cashRent(D.ops[d3])).name==='Old','ҳайдовчи тўлов вақтидаги шартномадан аниқланди');

// 4. Ой, йил ва кабиса йили
clear();car('A','p');drv('a','A');rent('r','A','a','2027-12-25');
pay('r','2027-12-31',100000);pay('r','2028-01-01',200000);
setDay('2028-01-01');ok(T().sum===200000&&Y().sum===100000,'йил алмашди: кеча 31 декабрь');
CASHP='month';ok(cashRange().join()==='2028-01-01,2028-01-01','ой фильтри янги ойдан бошланади');
CASHP='week';ok(cashRange().join()==='2027-12-26,2028-01-01','7 кун фильтри йил чегарасидан ўтади');
setDay('2028-03-01');pay('r','2028-02-29',70000);ok(Y().sum===70000,'кабиса йили: 29 февраль кеча деб олинди');
CASHP='yesterday';ok(cashRange()[0]==='2028-02-29','кеча фильтри 29 февраль');CASHP='today';
ok(rpTashkentDate(new Date('2026-12-22T18:59:59Z'))==='2026-12-22'&&rpTashkentDate(new Date('2026-12-22T19:00:00Z'))==='2026-12-23','кун Тошкент вақти билан ярим тунда алмашади');

// 5. Қисман, олдиндан, ортиқча
setDay('2026-12-22');clear();car('A','p');drv('a','A');rent('r','A','a','2026-12-22');
pay('r',today,30000);o=ownerDay();
ok(o.part===1&&o.left===70000&&o.covered===30000&&o.cash.cars===1,'қисман тўлов: пул берганлар қаторида, қолдиқ 70 000');
pay('r',today,270000);o=ownerDay();
ok(o.full===1&&o.left===0&&o.paid===300000&&o.prepaid===200000&&o.pre===0,'ортиқча тўлов: тушум 300 000, олдиндан тўлов 200 000');
setDay('2026-12-23');o=ownerDay();
ok(o.paid===0&&o.cash.cars===0&&o.covered===100000&&o.full===1,'эртаси: ҳақ қопланган, лекин бугунги тушум 0');
ok(o.pre===100000&&o.prepaid===100000&&o.rows[0].pre===100000&&o.rows[0].adv===100000,'эртаси: 100 000 аввалги тўловдан, яна 100 000 кейинги кунга аванс');
setDay('2026-12-25');ok(ownerDay().left===100000,'олдиндан тўлов тугагач қарз пайдо бўлди');

// 6. Иккинчи тариф ва «Пул берди»
clear();setDay('2026-12-22');car('A','p');drv('a','A');rent('r','A','a','2026-12-20',{daily:100000,daily2:70000,daily2From:'2026-12-22'});
let Q=quickPay('r');ok(Q.amount===70000,'«Пул берди» бугунги тариф билан: 70 000 (биринчи ой нархи 100 000 эмас)');
pay('r',today,250000);Q=quickPay('r');ok(Q.amount===20000,'қарз кунлик нархдан кам бўлса, фақат қарз');
pay('r',today,20000);ok(!quickPay('r'),'қарз йўқ: тезкор тўлов таклиф қилинмади');
clear();car('A','p');drv('a','A');rent('r','A','a','2026-12-20');
const q1=quickPay('r'),q1b=quickPay('r');ok(q1.oid===q1b.oid,'такрорий босиш ва иккинчи телефон: рақами бир хил, база иккинчисини қабул қилмайди');
D.ops[q1.oid]={kind:'in',type:'Автомобиль ижараси',rental:'r',vehicle:'A',date:today,amount:100000};
const q2=quickPay('r');ok(q2.oid!==q1.oid&&q2.had===100000,'ҳақиқий иккинчи тўлов блокланмади, аввалгиси огоҳлантирилди');

// 7. Пассив, дам олиш, депозит қарзга тегмайди
clear();car('A','p');drv('a','A');rent('r','A','a','2026-12-20',{pauses:[{from:'2026-12-22',to:'2026-12-23'}]});
o=ownerDay();ok(o.due===0&&o.rows[0].state==='pause','пассив кун: бугунги ҳақ 0');
clear();car('A','p');drv('a','A');rent('r','A','a','2026-12-02',{offDays:2});setDay('2026-12-30');
o=ownerDay();ok(o.due===0&&o.rows[0].state==='off','дам олиш куни: бугунги ҳақ 0');

// 8. Аввалги қарз ёпилган ижарани ҳам кўради
setDay('2026-12-22');clear();car('A','p');drv('a','A');rent('r','A','a','2026-12-01',{end:'2026-12-04'});
o=ownerDay();ok(o.closed.length===1&&o.oldAll===rdebt({...D.rentals.r,id:'r'})&&o.due===0,'ёпилган ижаранинг қарзи «Аввалги қарз»да');

// 9. Инвестор
clear();D.investors.i={name:'Inv',share:50,basis:'net',since:'2026-12-01'};
D.ops.a={kind:'in',type:'Автомобиль ижараси',vehicle:'A',date:today,amount:1000000};D.ops.b={kind:'out',type:'Ювиш',date:today,amount:200000};
D.payouts.a={investor:'i',date:today,amount:150000};D.payouts.b={investor:'i',date:'2026-12-21',amount:50000};D.payouts.c={investor:'i',date:today,amount:99,void:true};D.payouts.d={investor:'z',date:today,amount:77};
let I={...D.investors.i,id:'i'},c=invCalc(I);
ok(c.earned===400000&&c.exp===200000&&c.paid===200000&&c.kept===200000,'инвестор: улуш соф фойдадан, берилган пул харажатга қўшилмади');
ok(invPaid(c,today,today)===150000&&invPaid(c,'2026-12-21','2026-12-21')===50000&&invPaid(c,'2026-12-01',today)===200000,'бугун, кеча ва шу ой берилган');
D.payouts.e={investor:'i',date:today,amount:300000};ok(invKpis(I,invCalc(I)).includes('Ортиқча берилган</small><b class="r">'+num(100000)+'<'),'ортиқча берилган 100 000 кўринади');
INVR=[{id:'x1',contract_id:'payout:i',status:'pending',amount:5,flags:{}},{id:'x2',contract_id:'payout:',status:'error',amount:6,flags:{}},{id:'x3',contract_id:'payout:i',status:'rejected',amount:7,flags:{}}];INVRS='ok';
INVAUTO={receipt_approver:false};INVT='error';let h=invArchive();ok(!h.includes('data-invok=')&&!h.includes('data-invno=')&&h.includes('Муҳаммадали тасдиғини кутмоқда'),'A6: чек тасдиқловчи бўлмаган ходимда «Ёзиш» ва «Рад этиш» тугмалари йўқ');
INVAUTO={receipt_approver:true};h=invArchive();ok(h.includes('Қайта уриниш')&&h.includes('data-invsel="x2"')&&!h.includes('data-rcpt="x1"'),'сақланмаган чек: қайта уриниш ва инвестор танлаш');
INVT='pending';h=invArchive();ok(h.includes('data-invok="x1"')&&h.includes('Inv'),'кутилаётган чек: инвестор исми ва ёзиш тугмаси');

// 10. Назорат маркази
clear();car('A','p');D.vehicles.A.insuranceUntil='2026-12-23';D.vehicles.A.inspectionUntil='2026-12-29';D.vehicles.A.diagnosticUntil='2027-01-15';D.vehicles.A.tintUntil='2026-12-20';
D.investors.i={name:'Inv',share:100,basis:'gross',since:'2026-12-01'};D.ops.a={kind:'in',type:'Бошқа',date:today,amount:10};
ncReceipts=[{id:'r9',contract_id:'payout:i',status:'pending',amount:5}];
const N=ncItems(),by=p=>N.filter(x=>ncIn(x,p)).length,cat=t=>N.filter(x=>x.cat===t).length;
ok(by('late')===1&&by('now')===1&&by('tom')===1&&by('week')===2&&by('d30')===3&&by('all')===N.length,'фильтрлар: ўтган, бугун, эртага, 7 кун, 30 кун, барчаси');
ok(cat('ins')===1&&cat('insp')===1&&cat('diag')===1&&cat('receipt')===1&&cat('invest')===1,'турлар ажратилди');
ok(new Set(N.map(x=>x.key)).size===N.length&&N.every(x=>x.attr),'такрор йўқ, ҳар бири ўз жойига олиб боради');
ncPeriod='tom';ok(ncPanel().includes('Эртага · 1')&&!ncPanel().includes('Диагностика</b>'),'«Эртага» фақат эртангисини кўрсатади');
}
`, env, { timeout: 10000 });
console.log('\n✅ Тушум: ' + n + ' та текширув ўтди');
