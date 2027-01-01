// v300: квартиралар долларда: ҳисоб, тўлов формаси (курс ўзи тўлади, қўлда ўзгаради), таҳрирлаш, экранлар. Маълумот ўйлаб топилган.
// Ишга тушириш: node tests/apt-usd.cjs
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
 const view=(pg,o={})=>p.evaluate(([pg,o])=>{document.documentElement.dataset.theme=o.theme||'light';if(o.mode)localStorage.setItem('rp-hmv',o.mode);asel=doc=vsel=dsel=sel=q=armed='';edit=actNew=null;page=pg;render();scrollTo(0,0)},[pg,o]);
 const st=()=>p.evaluate(()=>({page,CASHP,CASHG,CASHV,PAYF,PAYQ,PAYD1,PAYD2,DEBTF,ownerFilter,txt:document.querySelector('#app').innerText}));

 const click=s=>p.locator(s).first().click(),N=t=>t.replace(/[\u00a0\u202f]/g,' ');
 await p.evaluate(()=>{const e=day(-5);D.properties.p1={name:'Намуна хонадон'};D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',phone:'+998900000000',rent:150,start:calAdd(e,-40),day:+e.slice(8)};
  D.settings['rate-'+today]={rate:12000,date:today,auto:true};D.settings['rate-'+day(-3)]={rate:12500,date:day(-3),auto:true}});
 const S=()=>p.evaluate(()=>state({...D.contracts.k1,id:'k1'})),d0=await S(),n=Math.round(d0.debt/150);
 ok(n>=1&&d0.debt===150*n,'тўловсиз қарз фақат долларда: $ '+d0.debt);
 // ҳисоб: $ тўлов, сўм + қўлда ёзилган курс, сўм + ўша кунги курс, тийинсиз қолдиқ
 const debt=async ops=>p.evaluate(ops=>{for(const i in ops)D.ops['z'+i]={kind:'in',type:'Ижара',contract:'k1',property:'p1',method:'Нақд',...ops[i]};const s=state({...D.contracts.k1,id:'k1'});for(const i in ops)delete D.ops['z'+i];return s},ops);
 const T=await p.evaluate(()=>today),D3=await p.evaluate(()=>day(-3));
 
 ok((await debt([{date:T,amount:1200000,usd:100,usdRate:12000}])).debt===150*n-100,'$ 100 тўлов қарздан $ 100 айиради');
 ok((await debt([{date:T,amount:1200000,usdRate:12345}])).debt===Math.round((150*n-97.21)*100)/100,'қўлда ёзилган курс: 1 200 000 ÷ 12 345 = $ 97,21');
 ok((await debt([{date:D3,amount:1250000}])).debt===150*n-100,'курс ёзилмаган эски ёзув: ўша кунги курс 12 500');
 ok((await debt(Array.from({length:3},()=>({date:T,amount:1,usd:33.33,usdRate:12000})))).debt===Math.round((150*n-99.99)*100)/100,'центлар йўқолмайди: 3 × 33,33 = 99,99');
 {const r=await p.evaluate(()=>{D.contracts.k1.penPct=1;D.contracts.k1.penGrace=0;const x=penalty({...D.contracts.k1,id:'k1'});delete D.contracts.k1.penPct;return x});ok(r.pen>0&&r.pen<150*n&&Number.isInteger(Math.round(r.pen*1e6)/1e4),'кечикиш жаримаси ҳам долларда: $ '+r.pen)}
 // сўмдаги жамиларга қўшилмайди
 {const r=await p.evaluate(()=>{const h=homeData(),c=list('rentals').filter(r=>r.daily||r.to<today).reduce((s,r)=>s+rdebt(r),0);return{a:h.debt===c,u:h.debtU,plan:h.plan,t:RPR.calc(D,today).totals6(),c}});ok(r.a&&r.u===d0.debt&&r.plan===150&&r.t.qarz===r.c&&r.t.qarz_usd===d0.debt,'машина қарзи сўмда, квартира қарзи долларда, алоҳида')}
 // экранлар: ҳеч қаерда «150 сўм» йўқ
 for(const[pg,o]of[['home',{mode:'all'}],['home',{mode:'apt'}],['contracts',{}],['debts',{}],['reports',{}],['hs_late',{}],['hs_soon',{}],['money',{}],['remind',{}],['calendar',{}]]){await view(pg,o);await p.waitForTimeout(120);const t=N((await st()).txt);ok(!new RegExp('(^|[^0-9 ])('+[150,d0.debt].join('|')+') сўм').test(t),pg+(o.mode?':'+o.mode:'')+': доллар сўм деб ёзилмаган')}
 await p.evaluate(()=>{page='contracts';sel='k1';render()});{const t=N((await st()).txt);ok(/\$ 150/.test(t)&&t.includes('$ '+d0.debt),'карточкада нарх ва қарз долларда')}
 if(SHOTS){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/karta.png'});await view('home',{mode:'apt'});await p.waitForTimeout(500);await p.screenshot({path:SHOTS+'/uy.png'})}
 // тўлов формаси
 const F='form[data-k="in"]',open=async()=>{await p.evaluate(()=>{ledger=true});await view('money');await click('[data-openf="in"]');await p.locator(F).waitFor()};
 const fill=(k,v)=>p.locator(F+' [name="'+k+'"]').fill(v),pick=(k,v)=>p.locator(F+' [name="'+k+'"]').selectOption(v),val=k=>p.locator(F+' [name="'+k+'"]').inputValue(),hint=async()=>N(await p.locator(F+' .apt-usd').innerText());
 const last=()=>p.evaluate(()=>Object.values(D.ops).filter(o=>o.contract==='k1').sort((a,b)=>(b.ts||0)-(a.ts||0))[0]),send=()=>p.locator(F+' button.p, '+F+' button[type="submit"], '+F+' button:not([type="button"])').first().click();
 await open();await pick('type','Ижара');await fill('amount','1200000');ok(await val('usdRate')==='','шартнома танланмагунча курс бўш');
 await pick('contract','k1');await p.waitForTimeout(150);ok(await val('usdRate')==='12000'&&/1 200 000 сўм ÷ 12 000 = \$ 100 · Марказий банк курси/.test(await hint()),'курс ўзи тўлди, неча доллар экани кўринади');
 if(SHOTS){await p.locator(F+' [name="amount"]').scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:SHOTS+'/forma.png'})}
 await fill('date',D3);await p.locator(F+' [name="date"]').dispatchEvent('change');await p.waitForTimeout(150);ok(await val('usdRate')==='12500'&&/= \$ 96/.test(await hint()),'сана ўзгарса ўша кунги курс олинади');
 await fill('usdRate','12800');await p.waitForTimeout(100);ok(/= \$ 93,75 · курс қўлда/.test(await hint()),'курсни қўлда ўзгартирса, доллар қайта ҳисобланади');
 await fill('note','намуна 1');await send();await p.waitForTimeout(500);let o=await last();ok(o&&o.amount===1200000&&o.usd===93.75&&o.usdRate===12800&&(await S()).debt===150*n-93.75,'сақланди: сўм, курс ва $ 93,75; қарз камайди');
 // курс кейин ўзгарса ҳам эски тўлов ўзгармайди
 await p.evaluate(d=>{D.settings['rate-'+d].rate=20000},D3);ok((await S()).debt===150*n-93.75,'ёзилган тўлов кейинги курсдан ўзгармайди');
 // долларда тўлов
 await open();await pick('type','Ижара');await pick('contract','k1');await pick('cur','USD');await fill('amount','50');await p.waitForTimeout(150);ok(/\$ 50 ҳисобга ёзилади/.test(await hint()),'долларда тўлов');await fill('note','намуна 2');await send();await p.waitForTimeout(500);o=await last();
 ok(o.usd===50&&o.payCur==='USD'&&o.amount===600000&&(await S()).debt===Math.round((150*n-143.75)*100)/100,'$ 50 ёзилди');
 // курс йўқ бўлса ёзилмайди
 {const d=await p.evaluate(()=>day(-7)),c0=creates;await open();await pick('type','Ижара');await pick('contract','k1');await fill('date',d);await p.locator(F+' [name="date"]').dispatchEvent('change');await fill('amount','500000');await p.waitForTimeout(150);ok(await val('usdRate')==='','бошқа куннинг курси ўзи қўйилмайди');await send();await p.waitForTimeout(400);ok(creates===c0,'курс топилмаса тўлов ёзилмайди, курсни сўрайди')}
 // таҳрирлаш
 await p.evaluate(()=>{const id=Object.keys(D.ops).find(i=>D.ops[i].note==='намуна 1');page='money';fix=id;render()});await p.waitForTimeout(150);
 {const X='form[data-k="fix"]';await p.locator(X+' [name="usdRate"]').fill('12000');await p.waitForTimeout(100);await p.locator(X+' button.p, '+X+' button[type="submit"], '+X+' button:not([type="button"])').first().click();await p.waitForTimeout(500);
 const r=await p.evaluate(()=>Object.values(D.ops).find(o=>o.note==='намуна 1'));if(r.usdRate!==12000)console.log(r,await p.locator('#msg').innerText(),await p.locator(X).innerHTML().catch(e=>'yoq'));ok(r.usdRate===12000&&r.usd===100&&r.amount===1200000&&r.history.length===1,'курс таҳрирланса, $ қайта ҳисобланади ва тарих қолади')}
 // тўлов тафсилоти: сўм ва курс кўринади
 await p.evaluate(()=>{page='contracts';sel='k1';render()});ok(/\$ 100 1 200 000 сўм · курс 12 000/.test(N((await st()).txt).replace(/\s+/g,' ')),'тўлов тафсилотида $, сўм ва курс');
 if(SHOTS){await p.evaluate(()=>[...document.querySelectorAll('h2')].find(h=>/Тўловлар тарихи/.test(h.textContent)).scrollIntoView());await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/tarix.png'})}
 await view('home',{mode:'apt'});ok(/\$ 150 \/ ой/.test(N((await st()).txt)),'рўйхатда $ 150 / ой');
 // v301: «Тўланди» тугмаси, ўтган ойлар ўз санаси билан
 await p.evaluate(()=>{for(const i of Object.keys(D.ops))if(D.ops[i].contract==='k1')delete D.ops[i];const e=day(-5);let q=e;for(let i=0;i<3;i++)q=calAdd(q.slice(0,8)+'01',-1).slice(0,8)+String(Math.min(28,+e.slice(8))).padStart(2,'0');D.contracts.k1.start=q;D.contracts.k1.day=+e.slice(8);for(const x of aptMonths({...D.contracts.k1,id:'k1'}))if(x.d<=today)D.settings['rate-'+x.d]={rate:12000,date:x.d,auto:true}});
 const M=()=>p.evaluate(()=>aptMonths({...D.contracts.k1,id:'k1'})),A='form.apt-pay',av=k=>p.locator(A+' [name="'+k+'"]').inputValue(),save=async()=>{await p.locator(A+' button.p').click();await p.waitForTimeout(400)};
 let m=await M();const past=m.filter(x=>x.d<T);ok(past.length>=3&&(await S()).debt===150*past.length,'ойлар рўйхати қарз билан бир хил: '+past.length+' ой');
 await view('properties');ok(!/150 сўм/.test(N((await st()).txt))&&/−\$\d+/.test(N((await st()).txt)),'Квартиралар саҳифасида қарз долларда');
 await p.locator('[data-ho="room|p1"]').click();{const s=N(await p.locator('#hosh').innerText());ok(/Ойлик\s*\$ 150/.test(s)&&!/сўм/.test(s),'хона ойнасида нарх долларда')}
 if(SHOTS)await p.screenshot({path:SHOTS+'/royxat.png'});
 await click('#hosh [data-aptpay="k1"]');await p.waitForTimeout(200);
 ok(await av('amount')==='150'&&await av('cur')==='USD'&&await av('date')===past[0].d,'форма: энг эски ой, $ 150, ўша ойнинг санаси');
 if(SHOTS){await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/tolandi.png'})}
 await save();o=await last();ok(o.usd===150&&o.date===past[0].d&&o.type==='Ижара'&&(await S()).debt===150*(past.length-1),'1-ой ёзилди, қарз $ 150 камайди');
 await click('.apt-big');await p.waitForTimeout(200);ok(await av('date')===past[1].d,'кейинги ой ўзи чиқди');
 await save();ok((await S()).debt===150*(past.length-2),'2-ой ҳам дарров ёзилди (бир хил сумма, бошқа сана)');
 await click('.apt-big');await p.waitForTimeout(200);await p.locator(A+' [name="cur"]').selectOption('UZS');await p.waitForTimeout(200);ok(await av('amount')==='1800000'&&await av('usdRate')==='12000','сўм танланса, сумма курс билан ўзи чиқади');
 await p.locator(A+' [name="usdRate"]').fill('12500');await p.waitForTimeout(150);ok(await av('amount')==='1875000','курс ўзгарса, сумма ҳам ўзгаради');
 await p.locator(A+' [name="amount"]').fill('625000');await p.waitForTimeout(150);await save();o=await last();ok(o.usd===50&&o.amount===625000&&(await S()).debt===150*(past.length-2)-50,'қисман тўлов: 625 000 ÷ 12 500 = $ 50');
 m=await M();ok(m[2].left===100&&/Қолди \$ 100/.test(N((await st()).txt)),'ой қаторида қолгани кўринади');
 if(SHOTS){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/oylar.png'})}
 await click('.apt-big');await p.locator('[data-aptpay=""]').click();ok(!await p.locator(A).count(),'«Бекор қилиш» формани ёпади');
 await click('.apt-big');await view('home',{mode:'all'});await p.evaluate(()=>{page='contracts';sel='k1';render()});ok(!await p.locator(A).count(),'бошқа саҳифадан қайтганда форма ёпиқ');
 await p.evaluate(()=>{HDO=0;page='home';sel='';localStorage.setItem('rp-hmv','all');render();const e=today;D.contracts.k1.day=+e.slice(8);render()});await click('#hd [data-bh="list:none"]');ok(await p.locator('.bh-d .hd-ap .apt-ok').count()===1,'кунлик рўйхатда «Тўланди» бор');
 if(SHOTS){await p.locator('.bh-d .hd-ap').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/kun.png'})}
 for(const w of[320,390,430])for(const pg of['home','contracts','money','properties']){await p.setViewportSize({width:w,height:844});await view(pg,{mode:'apt'});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' px '+pg+': сиғади')}
 assert.deepEqual(errors,[]);console.log('\n✅ Квартиралар долларда: ҳаммаси жойида');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
