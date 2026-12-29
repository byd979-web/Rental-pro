// 4-босқич: бот штраф хабари (fineCalc/fineLine) ва иловадаги «Текшириш керак» (fineWho/fchk). Ишга тушириш: node tests/finebot.js
// Ҳақиқий мижоз маълумоти ишлатилмайди: ҳамма исм ва сумма ўйлаб топилган.
const fs=require('fs'),path=require('path');
const ok=(c,t)=>{console.log((c?'ok ':'FAIL ')+t);if(!c)process.exitCode=1};
const bot=fs.readFileSync(path.join(__dirname,'..','supabase','functions','rp-hook','index.ts'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const grab=(src,re,name)=>{const m=src.match(re);if(!m)throw new Error(name+' топилмади');return m[0]};
const strip=t=>t.replace(/(\b\w+): (string|number)\b/g,'$1').replace(/\((date|amount|on): (string|number), (amount|on): (string|number), (on): string\)/g,'(date, amount, on)').replace(/\(date: string, amount: number, on: string\)/g,'(date, amount, on)');
const money=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const dmy=d=>`${d.slice(8,10)}.${d.slice(5,7)}.${d.slice(0,4)}`;
eval(strip(grab(bot,/function fineCalc\([\s\S]*?\n\}/,'fineCalc'))+';globalThis.fineCalc=fineCalc');
eval(strip(grab(bot,/function fineLine\([\s\S]*?\n\}/,'fineLine'))+';globalThis.fineLine=fineLine');
let today='2026-12-15';
eval(grab(app,/const fineNow=.*?\};/,'fineNow')+';globalThis.fineNow=fineNow');
// 1) Бот ва илова бир хил ҳисоблайди (90 кун × 3 сумма)
let same=true;for(const amt of [220000,1001,375000])for(let i=0;i<90;i++){const on=new Date(Date.parse('2026-12-01')+i*864e5).toISOString().slice(0,10),a=fineCalc('2026-12-01',amt,on),b=fineNow({date:'2026-12-01',amount:amt},on);if(a.pct!==b.pct||a.pay!==b.pay||a.left!==b.left||a.last!==b.last){same=false;console.log(on,amt,a,b)}}
ok(same,'бот ва илова 270 ҳолатда бир хил фоиз, сумма ва кун беради');
// v332: sysAt билан ҳам бот ва илова бир хил; бот PDF'дан «tizimga kelib tushgan vaqti»ни ўқийди
{let same2=true;const sa='2026-12-16T02:23:53+05:00';for(let i=0;i<45;i++){const on=new Date(Date.parse('2026-12-16')+i*864e5).toISOString().slice(0,10),a=fineCalc('2026-12-16',1320000,on,sa),b=fineNow({date:'2026-12-16',amount:1320000,sysAt:sa},on);if(a.pct!==b.pct||a.pay!==b.pay||a.left!==b.left||a.last!==b.last||a.endAt!==b.endAt){same2=false;console.log(on,a,b)}}ok(same2,'sysAt билан бот ва илова 45 кунда бир хил');
 eval(grab(bot,/function sysAtOf\([\s\S]*?\n\}/,'sysAtOf').replace(/\(t: string, date: string\): string/,'(t, date)')+';globalThis.sysAtOf=sysAtOf');
 ok(sysAtOf('2026-yil 15-dekabr kuni soat 23:40 da (hodisa tizimga kelib tushgan vaqti: 2026-12-16 02:23:53) TOSHKENT','2026-12-16')==='2026-12-16T02:23:53+05:00','PDF: келиб тушган вақти ўқилди');
 ok(sysAtOf('(hodisa tizimga\nkelib tushgan vaqti: 2026-12-25 17:25:57)','2026-12-26')==='2026-12-25T17:25:57+05:00','PDF: қатор бўлинса ҳам ўқилди');
 ok(sysAtOf('kelib tushgan vaqti: 2025-01-16 02:23:53','2026-12-16')==='','қарордан 30 кундан олдинги вақт (OCR хатоси) олинмайди');
 ok(sysAtOf('vaqt yo\'q','2026-12-16')==='','вақт бўлмаса бўш');
 ok(/fineLine\(date, f\.amount, T, f\.sysAt\)/.test(bot)&&/sysAt: f\.sysAt/.test(bot)&&/dateWas: dup\.date/.test(bot),'бот: янги жаримага sysAt ёзади, аввалгисининг санасини PDF бўйича ўзи тузатади');
 const l4=fineLine('2026-12-16',1320000,'2026-12-29','2026-12-16T02:23:53+05:00');ok(/31\.12\.2026 02:23 гача, 3 кун қолди/.test(l4)&&/660 000/.test(l4),'бот хабари соати билан: '+l4.replace(/<[^>]+>/g,''));}
const l1=fineLine('2026-12-01',220000,'2026-12-11');ok(/50%/.test(l1)&&/110 000 сўм/.test(l1)&&/16\.12\.2026 гача, 6 кун қолди/.test(l1),'5 кун қолди: '+l1.replace(/<[^>]+>/g,''));
const l2=fineLine('2026-11-25',220000,'2026-12-15');ok(/70%/.test(l2)&&/154 000 сўм/.test(l2)&&/25\.12\.2026 гача, 11 кун қолди/.test(l2),'70%: '+l2.replace(/<[^>]+>/g,''));
const l3=fineLine('2026-11-01',220000,'2026-12-15');ok(/тўлиқ/.test(l3)&&/220 000 сўм/.test(l3),'30 кундан кейин: '+l3.replace(/<[^>]+>/g,''));
ok(/needsCheck: true/.test(bot)&&/names\.length === 1 \? names\[0\] : ""/.test(bot),'бот: битта ҳайдовчи бўлмаса needsCheck билан сақлайди');
// 2) Илова: fineWho ва fchk
const D={drivers:{d1:{name:'Тест Ҳайдовчи Бир'},d2:{name:'Тест Ҳайдовчи Икки'},d3:{name:'Тест Ҳайдовчи Уч',void:true}},rentals:{r1:{vehicle:'v1',from:'2026-12-01',to:'2026-12-31',tenant:'Тест Ҳайдовчи Икки',driver:'d2'}}};
const list=t=>Object.entries(D[t]).map(([id,v])=>({...v,id}));
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
eval(grab(app,/function fineDriver\(vid,date\)\{.*?\}\}?/,'fineDriver').replace(/\}$/,'}')+';globalThis.fineDriver=fineDriver');
eval(grab(app,/function fineWho\(x\)\{.*?\}/,'fineWho')+';globalThis.fineWho=fineWho');
eval(grab(app,/function fchk\(x\)\{[\s\S]*?\n\}/,'fchk')+';globalThis.fchk=fchk');
ok(fineWho({vehicle:'v1',date:'2026-12-05'})==='Тест Ҳайдовчи Икки','эски штраф: аввалгидек ижарадан топилади (ўзгармади)');
ok(fineWho({vehicle:'v1',date:'2026-12-05',driverName:'Тест Ҳайдовчи Бир'})==='Тест Ҳайдовчи Бир','ёзилган ҳайдовчи бўлса шу олинади');
ok(fineWho({vehicle:'v1',date:'2026-12-05',needsCheck:true})==='','текшириш керак: ҳеч кимнинг балансига ёзилмайди');
D.rentals={r0:{vehicle:'v1',from:'2026-02-01',end:'2026-10-01',daily:0,tenant:'Эски Ҳайдовчи'},...D.rentals};
ok(fineWho({vehicle:'v1',date:'2026-12-05'})==='Тест Ҳайдовчи Икки'&&fineWho({vehicle:'v1',date:'2026-05-05'})==='Эски Ҳайдовчи','тугаган эски ижара (кунлик 0) янги жаримага аралашмайди');
const h=fchk({id:'f_t1',vehicle:'v1',date:'2026-12-05'});
ok(/Текшириш керак/.test(h)&&/data-fchk="f_t1"/.test(h)&&/data-fdrv="f_t1"/.test(h),'белги, рўйхат ва «Тасдиқлаш» тугмаси бор');
ok(h.indexOf('value="d2"')<h.indexOf('value="d1"')&&/шу санада ижарада/.test(h),'шу санадаги ижарачи биринчи туради');
ok((h.match(/value="d2"/g)||[]).length===1,'ҳайдовчи рўйхатда икки марта чиқмайди');
ok(!/Тест Ҳайдовчи Уч/.test(h),'ўчирилган ҳайдовчи рўйхатда йўқ');
ok(/if\(b\.dataset\.fchk\)/.test(app)&&/needsCheck:false,checkedDate:today/.test(app),'«Тасдиқлаш» ҳайдовчини сақлаб белгини олиб ташлайди');
ok((app.match(/x\.driverName\|\|fineDriver\(x\.vehicle,x\.date\)/g)||[]).length===1,'ҳамма жойда битта fineWho ишлатилади');
