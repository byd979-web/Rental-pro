// v303: жаримани ким тўлади: «Ҳайдовчи ўзи» ёки «Мен тўладим», қарз, қайтарган пули, хатони тузатиш, такрор ёзилмаслик. Маълумот ўйлаб топилган.
// Ишга тушириш: node tests/fine-payer.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{
 const browser=await chromium.launch(),errors=[];
 const server=new Map();let net='ok',creates=0;           // икки телефон учун умумий сохта база
 const rcs=[['11111111-1111-4111-8111-111111111111','payout:i1','pending',700000,'8071'],['22222222-2222-4222-8222-222222222222','payout:','pending',450000,'9999'],['33333333-3333-4333-8333-333333333333','payout:i1','approved',1000000,'8071'],['44444444-4444-4444-8444-444444444444','payout:i1','rejected',300000,'8071'],['55555555-5555-4555-8555-555555555555','payout:i1','error',250000,'8071']];
 try{
 async function phone(){
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1});
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.exposeFunction('srv',(k,v)=>{if(net==='down')return'net';if(server.has(k))return'exists';server.set(k,v);creates++;return net==='lost'?'net':'ok'});
  await p.goto('http://rental.test/index.html');
  await p.evaluate(rcs=>{
   const day=n=>calAdd(today,n),pl=['01 A 101 AA','01 A 102 AA','01 A 103 AA','01 A 104 AA','01 A 105 AA'],nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов','Дониёр Намунов'];
   for(const k of Object.keys(D))D[k]={};
   ['BYD Song Plus','Chevrolet Cobalt','Kia K5','BYD Seagull','Hongqi E-QM5'].forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:pl[i]};D.drivers['d'+i]={name:nm[i],phone:'+998900000000'}});
   const R=(id,c,x)=>D.rentals[id]={vehicle:'c'+c,driver:'d'+c,tenant:nm[c],offDays:0,daily:300000,...x};
   R('r0',0,{from:day(-3)});R('r1',1,{from:day(0)});R('r2',2,{from:day(-20),end:day(-10),daily:200000});R('r3',3,{from:day(-1)});R('r4',4,{from:day(0),daily:250000});
   const P=(id,r,d,a,x={})=>D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:r,vehicle:D.rentals[r].vehicle,date:day(d),amount:a,method:'Банк картаси',...x};
   P('o1','r0',0,300000,{time:'09:12',receipt:rcs[2][0]});P('o2','r0',0,200000,{time:'14:40'});P('o3','r1',-1,600000);P('o4','r2',0,400000,{time:'11:05',method:'Нақд'});P('o5','r3',0,400000,{time:'16:20'});
   D.ops.x1={kind:'out',type:'Ювиш',vehicle:'c0',date:today,amount:40000,method:'Нақд'};D.ops.x2={kind:'out',type:'Шина',vehicle:'c1',date:day(-40),amount:900000};
   D.ops.x3={kind:'in',type:'Бошқа кирим',date:today,amount:50000};D.ops.x4={kind:'in',type:'Автомобиль ижараси',vehicle:'c0',date:day(-60),amount:111000};
   D.vehicles.c0.insuranceUntil=day(1);D.vehicles.c1.inspectionUntil=day(5);D.vehicles.c2.diagnosticUntil=day(20);D.vehicles.c3.tintUntil=day(-2);
   D.investors.i1={name:'Намуна Инвестор',share:50,basis:'net',since:day(-90),payCards:'8071'};D.investors.i2={name:'Иккинчи Шерик',share:10,basis:'gross',since:day(-90)};
   D.payouts.a={investor:'i1',amount:200000,date:today,method:'Ўтказма',receipt:rcs[2][0]};D.payouts.b={investor:'i1',amount:100000,date:day(-1),method:'Нақд'};
   window.CALLS=[];const list=rcs.map(([id,contract_id,status,amount,toCard],i)=>({id,contract_id,status,amount,paid_date:today,paid_time:'1'+i+':00',provider:'Click',txn:'TEST-'+i,flags:{state:'ok',toCard},created_at:new Date().toISOString()}));
   const q=()=>{const b={};for(const m of ['select','like','order','in','limit','range','eq'])b[m]=()=>b;b.then=(a,z)=>Promise.resolve({data:list,error:null}).then(a,z);return b};
   window.RPDB={uid:'u',sb:{from:q,rpc:async(n,a)=>{if(n==='rp_payout_auto')return window.NOFN?{data:null,error:{code:'PGRST202',message:'Could not find the function'}}:{data:{on:false,owner:true},error:null};CALLS.push([n,a]);const r=list.find(x=>x.id===a.p_receipt);if(window.RPCFAIL){return{data:null,error:{message:'net'}}}r.status=a.p_act==='ok'?'approved':'rejected';return{data:{ok:true,code:'written'},error:null}},
    storage:{from:()=>({list:async(d,o)=>({data:[{name:o.search+'.jpg'}],error:null}),createSignedUrl:async(x)=>({data:{signedUrl:'hm-house.png?'+x},error:null})})}}};
   ncReceipts=list.filter(x=>x.status==='pending'||x.status==='error');ncReceiptState='ok';
   document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;
   Object.assign(VDISP,{'01A101AA':'car979.jpg','01A103AA':'car979.jpg'});
   base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{const x=await srv(c+'/'+id,v);if(x==='exists')throw Object.assign(Error('exists'),{exists:true});if(x!=='ok')throw Error('net');D[c][id]=v}})})};
  },rcs);
  return p}
 const p=await phone();
 await p.evaluate(()=>{const day=n=>calAdd(today,n),F=(id,c,x)=>D.fines[id]={vehicle:'c'+c,driver:'d'+c,driverName:D.drivers['d'+c].name,date:day(-2),amount:440000,paid:false,created:today,...x};
  F('f0',0,{place:'Тезлик'});F('f1',1,{});F('f2',3,{paid:true,paidDate:today,paidAmount:220000,paidPct:50});F('f3',4,{date:day(-16)});
  D.ops.xf={kind:'out',type:'Бошқа',vehicle:'c4',date:day(-1),amount:308000,note:'Жарима 308 000, хўжайин тўлади'};
  F('f4',0,{driver:'',driverName:'',needsCheck:true});page='fines';render()});
 const bal=i=>p.evaluate(i=>{const b=drvBal({...D.drivers['d'+i],id:'d'+i});return{bal:b.bal,fu:b.fu,fo:b.fo,paid:b.paid}},i);
 const st=()=>p.evaluate(()=>({f:JSON.parse(JSON.stringify(D.fines)),n:Object.values(D.ops).filter(o=>o.fine&&!o.void).length,o:JSON.parse(JSON.stringify(D.ops)),car:cashData(today,today).car.sum,txt:document.querySelector('#app').innerText}));
 const click=s=>p.locator(s).first().click();
 const one=(k,id)=>click(`[data-fone="${k}|${id}"]`),pick=async(k,id)=>{if(k!=="back"&&await p.locator(`[data-fpay="sel|${id}"]`).count())await click(`[data-fpay="sel|${id}"]`);const f=p.locator(`[data-fpay="${k}|${id}"]`);return await f.count()?f.first().click():one(k,id)},okb=()=>click('[data-fpok]');
 const s0=await st(),b0=await bal(0),b1=await bal(1),b3=await bal(3),b4=await bal(4);
 ok(b3.fo===0&&/ким тўлагани белгиланмаган/.test(s0.txt),'эски «тўланган» жарима ўзгармади, ким тўлагани сўралади');
 if(SHOTS)await p.screenshot({path:SHOTS+'/1-tanlov.png',clip:{x:0,y:0,width:390,height:844}});

 await pick('driver','f0');let s=await st();ok(!s.f.f0.paid&&/Ҳайдовчи қарз бўлмайди/.test(s.txt),'битта босиш ҳали ёзмайди, натижаси олдиндан айтилади');
 await okb();s=await st();let b=await bal(0);
 ok(s.f.f0.paid&&s.f.f0.payer==='driver'&&s.f.f0.paidAmount===220000&&s.f.f0.paidPct===50&&s.n===0,'ҳайдовчи ўзи тўлади: харажат ҳам, кирим ҳам ёзилмади');
 ok(b.fu===0&&b.bal===b0.bal+220000&&/ҳайдовчи ўзи тўлаган/.test(s.txt),'ҳайдовчи қарз эмас');

 await pick('owner','f1');s=await st();ok(/Баҳодир Намунов шу сумма сиздан қарз бўлади/.test(s.txt),'«Мен тўладим»: ким қарз бўлиши олдиндан кўринади');
 if(SHOTS){await p.evaluate(()=>{document.querySelector('#flt').classList.remove('on');document.querySelector('.fn-box').scrollIntoView({block:'center'})});await p.waitForTimeout(500);await p.screenshot({path:SHOTS+'/2-men-toladim.png'})}
 const customDay=await p.evaluate(()=>calAdd(today,-1));await p.fill('.fn-box [name=date]',customDay);await p.evaluate(()=>render());ok(await p.locator('.fn-box [name=date]').inputValue()===customDay,'owner chosen date survives redraw');await okb();s=await st();b=await bal(1);
 ok(s.f.f1.paidDate===customDay,'owner fine paid on chosen date');
 ok(s.f.f1.payer==='owner'&&s.f.f1.paidAmount===220000&&b.fo===220000&&b.fu===220000&&b.bal===b1.bal,'биз тўладик: тўланган 220 000 ҳайдовчида қарз бўлиб қолди');
 const ex=Object.values(s.o).filter(o=>o.fine==='f1');ok(ex.length===1&&ex[0].kind==='out'&&ex[0].amount===220000&&ex[0].type==='Жарима'&&ex[0].date===customDay,'харажат бир марта ва танланган санада ёзилди');

 await pick('back','f1');await p.fill('.fn-box [name=amount]','300000');await okb();s=await st();ok(s.n===1,'қарздан ортиқ пул қабул қилинмайди');
 await p.fill('.fn-box [name=amount]','100000');await okb();s=await st();b=await bal(1);
 ok(b.fo===120000&&b.paid===b1.paid&&s.car===s0.car,'қисман қайтарди: 120 000 қолди, ижара тўлови ва машина тушуми ўзгармади');
 ok(await p.evaluate(()=>{const o=Object.values(D.ops).find(o=>o.fine==='f1'&&o.kind==='in');return !o.rental&&cashData(today,today).all.ops.some(x=>x.fine==='f1')}),'қайтарилган пул кассада бор, ижарага боғланмаган');
 await click('[data-fundo="f1"]');await click('[data-fundo="f1"]');s=await st();b=await bal(1);ok(s.f.f1.payer==='owner'&&b.fo===220000&&Object.values(s.o).filter(o=>o.fine==='f1'&&o.kind==='in'&&o.void).length===1,'қайтарган пули хато босилган бўлса: ёзув бекор бўлди (ўчмади), қарз яна турибди');
 if(SHOTS){await p.evaluate(()=>{document.querySelector('#flt').classList.remove('on');D.fines.f4.void=true;render();scrollTo(0,150)});await p.waitForTimeout(500);await p.screenshot({path:SHOTS+'/3-qarz.png'});await p.evaluate(()=>{D.fines.f4.void=false;render()})}
 await pick('back','f1');await okb();b=await bal(1);s=await st();ok(b.fo===0&&b.bal===b1.bal+220000&&/биз тўлаганмиз, пули қайтган/.test(s.txt),'қолгани қайтди: жарима қарзи ёпилди');

 // эски «тўланган» жарима: белгиланса қарз чиқади, харажат такрор ёзилмайди; хато бўлса орқага
 await pick('owner','f2');ok(!await p.isChecked('.fn-box [name=exp]'),'аввал тўланган жарима: харажат белгиси ўчиқ');await okb();b=await bal(3);s=await st();
 ok(b.fo===220000&&b.bal===b3.bal-220000&&!Object.values(s.o).some(o=>o.fine==='f2'),'қарз чиқди, харажат ёзилмади');
 await click('[data-fundo="f2"]');await click('[data-fundo="f2"]');s=await st();b=await bal(3);ok(s.f.f2.paid&&!s.f.f2.payer&&s.f.f2.payLog.length===1&&b.bal===b3.bal,'хато тузатилди: аввалги ҳолатга қайтди, тарихи қолди');

 // Hisobchi'дан аввал ёзилган чиқим
 await pick('owner','f3');s=await st();ok(/аввал ёзилган: 308.000 сўм/.test(s.txt)&&!await p.isChecked('.fn-box [name=exp]'),'худди шу чиқим аввал ёзилган бўлса, такрор ёзилмайди (70%: 308 000)');
 await p.fill('.fn-box [name=date]',await p.evaluate(()=>calAdd(today,-3)));ok(await p.inputValue('.fn-box [name=amount]')==='220000','сана ўзгарса чегирма ўша кунга қайта ҳисобланади (50%)');
 await click('[data-fpno]');
 ok(await p.locator('[data-fpay="owner|f4"]').count()===0,'ҳайдовчиси тасдиқланмаган жаримада аввал ҳайдовчи сўралади');

 // интернет узилса
 await p.evaluate(()=>{window._db=db;db={collection:()=>({doc:()=>({set:async()=>{throw Error('net')},create:async()=>{throw Error('net')}})})}});
 await pick('owner','f3');await p.check('.fn-box [name=exp]');await okb();s=await st();ok(!s.f.f3.paid&&!Object.values(s.o).some(o=>o.fine==='f3'),'интернет йўқ: ҳеч нарса ёзилмади');
 await p.evaluate(()=>{db=window._db});await okb();s=await st();b=await bal(4);ok(s.f.f3.payer==='owner'&&Object.values(s.o).filter(o=>o.fine==='f3').length===1&&b.fo===308000&&b.bal===b4.bal,'қайта уринишда бир марта ёзилди');
 await click('[data-fundo="f3"]');await click('[data-fundo="f3"]');s=await st();ok(!s.f.f3.paid&&Object.values(s.o).filter(o=>o.fine==='f3'&&!o.void).length===0,'бекор қилинса, харажати ҳам бекор (ўчмайди)');
 await pick('owner','f3');await p.check('.fn-box [name=exp]');await okb();s=await st();ok(Object.values(s.o).filter(o=>o.fine==='f3'&&!o.void).length===1,'қайта белгиланса янги ёзув тушади');

 // ҳайдовчи карточкаси, депозит, машина ҳисоби
 const c=await p.evaluate(()=>{const d={...D.drivers.d4,id:'d4'},e=carEcon({...D.vehicles.c1,id:'c1'}),r={...D.rentals.r4,id:'r4',from:calAdd(today,-20)};return{h:balCard(d),dep:depCalc(r).fu,debt:e.debt,paid:rentalPayments('r1').reduce((a,o)=>a+o.amount,0),rt:rtotal({...D.rentals.r1,id:'r1'})}});
 ok(/Жарима учун қарзи/.test(c.h)&&/308.000/.test(c.h)&&c.dep===308000,'карточкада алоҳида қатор, депозит ҳисобида ҳам бор');
 ok(c.debt===Math.max(0,c.rt-c.paid),'жарима пули машинанинг ижара қарзини камайтирмайди');
 await p.evaluate(()=>{page='drivers';dsel='d4';render();scrollTo(0,0)});await p.waitForTimeout(400);const t=await p.evaluate(()=>document.querySelector('#app').innerText);ok(/Жарима қарзи:?\s*308.000 сўм/.test(t)&&await p.evaluate(()=>{document.querySelector('[data-fsh^="b|"]').click();const t=document.querySelector('.fsh').textContent;csClose();return /Жарима учун қарзи/.test(t)&&/308.000/.test(t)}),'ҳайдовчи саҳифасида ва қарз ойнасида кўринади');
 if(SHOTS){await p.evaluate(()=>{document.querySelector('#flt').classList.remove('on');scrollTo(0,0)});await p.waitForTimeout(500);await p.screenshot({path:SHOTS+'/4-haydovchi.png'})}
 // v315: бир босишда, қўлдаги пул, ҳайдовчи карточкаси, эслатма, календар
 await p.evaluate(()=>{const day=n=>calAdd(today,n);D.fines={g1:{vehicle:'c1',driver:'d1',driverName:D.drivers.d1.name,date:day(-2),amount:440000,paid:false},g2:{vehicle:'c3',driver:'d3',driverName:D.drivers.d3.name,date:day(-2),amount:440000,paid:false}};
  D.payouts={};for(const k of Object.keys(D.ops))if(D.ops[k].fine)delete D.ops[k];D.settings['cash-t']={amount:5000000,date:day(-1),time:'00:00',ts:1};dsel=vsel='';page='fines';FPAY=null;render()});
 const hold=()=>p.evaluate(()=>holdCalc().sum),rem=()=>p.evaluate(()=>({nc:ncItems().filter(x=>x.key.startsWith('fowe:')).length,pop:remPopData().Fo.length})),N=t=>t.replace(/[\u00a0\u202f]/g,' ');
 const h0=await hold(),z1=await bal(1),card=async i=>{await p.evaluate(i=>{FSH='';page='drivers';dsel='d'+i;render();document.querySelector('[data-fsh="d|d'+i+'"]')?.click()},i);return N(await p.locator('.dhero').innerText()+' '+(await p.locator('.fsh').count()?await p.locator('.fsh').innerText():'')).replace(/\s+/g,' ')},fines=()=>p.evaluate(()=>{dsel=vsel='';page='fines';render()});
 {const t=await card(1);ok(/1 та жарима/.test(t)&&!/қарзи \d/.test(t)&&await p.locator('.fsh [data-fsq="g1"]').count()===1,'ҳайдовчи карточкасида жарима бор, бизга қарзи йўқ, ойнасида шу жарима: '+t.slice(0,200))}
 await fines();await one('driver','g2');s=await st();ok(s.f.g2.payer==='driver'&&s.n===0&&await hold()===h0,'«Ҳайдовчи тўлади» бир босишда: қўлдаги пул ўзгармади, қарз йўқ');
 await one('owner','g1');s=await st();b=await bal(1);ok(s.f.g1.payer==='owner'&&s.f.g1.paidAmount===220000&&b.fo===220000&&await hold()===h0-220000,'«Мен тўладим» бир босишда: ижара пулидан 220 000 айрилди, ҳайдовчига қарз');
 let q=await rem();ok(q.nc===1&&q.pop===1,'эслатмада «Жарима қарзини тўладими?» турибди');
 ok(/Жарима қарзи 220 000 сўм/.test(await card(1)),'ҳайдовчи карточкасида қарзи кўринади');if(SHOTS){await p.evaluate(()=>{document.querySelector('#flt').classList.remove('on');void 0});await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/5-karta.png'})}
 await p.evaluate(()=>{dsel='';page='home';HDO=0;render()});const hf=p.locator('.bh-fo');ok(await hf.count()===1&&/тўладими/.test(await hf.innerText()),'бош саҳифада ҳам сўралади');if(SHOTS){await p.evaluate(()=>{document.querySelector('#flt').classList.remove('on');document.querySelector('.bh-fo').scrollIntoView({block:'center'})});await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/6-bosh.png'})}
 for(const w of [320,430]){await p.setViewportSize({width:w,height:844});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.bh-fo .ok').getBoundingClientRect().height>=43),w+' px: бош саҳифада сиғади')}await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>remPop());ok(await p.locator('#rpop [data-fone="back|g1"]').count()===1,'эслатма ойнасида ҳам тугма бор');
 const paid0=(await bal(1)).paid,car0=(await st()).car;await p.locator('#rpop [data-fone="back|g1"]').click();await p.waitForTimeout(200);s=await st();b=await bal(1);q=await rem();
 ok(b.fo===0&&await hold()===h0&&q.nc===0&&q.pop===0&&b.paid===paid0&&s.car===car0,'«Қарз тўланди»: пул ижара пулига бир марта қайтди, эслатма кетди, ижара тўлови ва тушуми ўзгармади');
 ok(Object.values(s.o).filter(o=>o.fine==='g1').length===2,'ёзувлар: битта чиқим, битта қайтим');await p.evaluate(()=>{const w=document.querySelector('#rpop');if(w)w.classList.remove('on')});
 ok(/Жарима йўқ/.test(await card(1)),'карточкада яна «Жарима йўқ»');
 const cal=await p.evaluate(()=>{const o={};for(const k of ['c1','d:d1','c3'])o[k]=fineDays(k)[today]||[];const bx=document.createElement('div'),ro=RPR.off;RPR.off=true;bx.innerHTML=calView('c1');o.h=bx.innerHTML;calD.c1=today;bx.innerHTML=calView('c1');o.p=bx.textContent;RPR.off=false;bx.innerHTML=calView('c1');const mounts=[...bx.querySelectorAll('[data-rpr]')];for(const el of mounts)RPR.mount(el.dataset.rpr,el,RPRP[el.dataset.rpr](el));o.typed=bx.textContent;for(const el of mounts)RPR.unmount(el);RPR.off=ro;delete calD.c1;return o});
 ok(cal.c1.length===2&&cal['d:d1'].length===2&&/биз тўладик/.test(cal.c1[0].t)&&/қарзини тўлади/.test(cal.c1[1].t)&&/ўзи тўлади/.test(cal.c3[0].t),'календарь куни: ким тўлагани ва қарз қайтгани');
 ok(/Жарима пули/.test(cal.p)&&/Ижара кунини ёпмайди/.test(cal.p)&&/🚓/.test(cal.h)&&/Жарима пули/.test(cal.typed)&&/Ижара кунини ёпмайди/.test(cal.typed),'кун ойнасида ва изоҳида кўринади '+JSON.stringify({legacy:/Жарима пули/.test(cal.p),legacyNote:/Ижара кунини ёпмайди/.test(cal.p),legacyIcon:/🚓/.test(cal.h),typed:/Жарима пули/.test(cal.typed),typedNote:/Ижара кунини ёпмайди/.test(cal.typed)}));
 if(SHOTS){await p.evaluate(()=>{dsel='';page='vehicles';vsel='c1';SECT={v:'all',d:'all'};calD.c1=today;render();const c=calView('c1');document.querySelector('#app').innerHTML=c;if(window.RPR)RPR.scan&&RPR.scan();document.querySelector('#flt').classList.remove('on');scrollTo(0,0)});await p.waitForTimeout(500);await p.screenshot({path:SHOTS+'/7-kalendar.png',fullPage:true})}
 await fines();await click('[data-fundo="g1"]');await click('[data-fundo="g1"]');ok((await bal(1)).fo===220000&&await hold()===h0-220000,'хато босилган «Қарз тўланди» бекор қилинди');await click('[data-fundo="g1"]');await click('[data-fundo="g1"]');ok(!(await st()).f.g1.paid&&await hold()===h0&&(await bal(1)).bal===z1.bal,'иккинчи бекор: жарима яна тўланмаган, қўлдаги пул аслида');
 // v316: «Мен тўладим» ярмида узилган: харажат бор, жарима очиқ. «Ҳайдовчи тўлади» ортиқча харажатни бекор қилади
 await p.evaluate(()=>{D.ops.finex_g1_5={kind:'out',type:'Жарима',vehicle:'c1',fine:'g1',amount:220000,date:today,ts:Date.now()}});await fines();ok(await hold()===h0-220000,'узилиб қолган ҳолат: харажат бор, жарима очиқ');
 await one('driver','g1');ok((await st()).f.g1.payer==='driver'&&await hold()===h0&&await p.evaluate(()=>D.ops.finex_g1_5.void===true),'«Ҳайдовчи тўлади»: ортиқча харажат бекор, ёзув тарихда қолди');
 await click('[data-fundo="g1"]');await click('[data-fundo="g1"]');
 await p.evaluate(()=>{D.payouts.pj={investor:'i1',amount:220000,date:day(-6),what:'Жарима'}});await one('owner','g1');ok(!(await st()).f.g1.paid&&await p.evaluate(()=>FPAY&&FPAY.id==='g1'),'чеки 6 кун олдин инвесторга «Жарима» деб ёзилган: ўзи ёзмайди, текширтиради');await p.evaluate(()=>{delete D.payouts.pj;FPAY=null});
 ok(await p.evaluate(()=>{const f={vehicle:'c1',driverName:'x',amount:440000,date:day(-9)};D.fines.dz=f;const n=fineNow(f).left,a=fineChips('v','c1').find(x=>x.fine==='dz').t,b=fineTxt(f),c=bhFine(f,0);delete D.fines.dz;return n===7&&[a,b,c].every(t=>t.includes('7 кун қолди'))}),'жарима муддати ҳамма жойда бир хил: 7 кун (v332: қарор + 15 кун)');
 await p.evaluate(()=>{D.fines.f2=D.fines.g1});
 for(const w of [320,360,430]){await p.setViewportSize({width:w,height:844});await p.evaluate(()=>{dsel='';page='fines';FPAY={k:'owner',id:'f2'};render()});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.fn-b button')].every(b=>b.getBoundingClientRect().height>=43)),w+' px: сиғади, тугмалар катта')}
 assert.deepEqual(errors,[]);console.log('Ҳаммаси ўтди');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
