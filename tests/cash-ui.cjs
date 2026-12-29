// v295: тушум, инвестор ва назорат саҳифалари браузерда: тугмалар ўз жойига боради, фильтрлар аралашмайди, орқага қайтиш,
// икки телефон, интернет узилиши, 320–430 px, кундузги ва тунги кўриниш. Маълумот ўйлаб топилган. Ишга тушириш: node tests/cash-ui.cjs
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
   window.RPDB={uid:'u',sb:{from:q,rpc:async(n,a)=>{if(n==='rp_payout_auto')return window.NOFN?{data:null,error:{code:'PGRST202',message:'Could not find the function'}}:{data:{on:false,owner:true,receipt_approver:true},error:null};CALLS.push([n,a]);const r=list.find(x=>x.id===a.p_receipt);if(window.RPCFAIL){return{data:null,error:{message:'net'}}}r.status=a.p_act==='ok'?'approved':'rejected';return{data:{ok:true,code:'written'},error:null}},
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
 const total=()=>p.evaluate(()=>cashData(today,today).car);
 const click=s=>p.locator(s).first().click();

 // v297: қўнғироқ тугмаси режим тугмаси билан бир қаторда, пастки меню ёзуви бир қаторда, қоплаш манбаси ёзилган
 for(const w of [320,360,400]){await p.setViewportSize({width:w,height:844});await view('home',{mode:'all'});
  const m=await p.evaluate(()=>{const y=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2},b=document.querySelector('#bell'),t=document.querySelector('#app [data-thm]');return{d:Math.abs(y(b)-y(t)),gap:b.getBoundingClientRect().left-t.getBoundingClientRect().right,nav:[...document.querySelectorAll('#nav button span')].every(e=>e.getBoundingClientRect().height<20&&e.getBoundingClientRect().width<=e.parentElement.getBoundingClientRect().width)}});
  ok(m.d<=2&&m.gap>=0&&m.nav,w+' px: қўнғироқ қаторда, меню ёзуви бўлинмаган')}
 await p.setViewportSize({width:390,height:844});let h=await st();ok(/Шундан аввалги тўловлардан: 300.000 сўм/.test(h.txt)&&/Эртадан бошлаб кунларга аванс: 300.000 сўм/.test(h.txt),'қоплаш қайси пулдан экани ёзилган');
 // v298: кунлик плитка: сонлар, кунларни суриш, рўйхат, квартира
 await p.evaluate(()=>{const e=day(1);D.properties.p9={name:'Намуна хонадон'};D.contracts.k9={property:'p9',tenant:'Намуна Ижарачи',rent:400,start:calAdd(e,-59),day:+e.slice(8)};HDO=0});
 await view('home',{mode:'all'});
 const same=await p.evaluate(()=>{const a=ownerDay(),b=dayStat(today);return a.due===b.due&&a.left===b.left&&a.covered===b.got&&a.rows.length===b.cars.length&&b.need===b.n.paid+b.n.adv+b.n.late+b.n.part+b.n.none});ok(same,'плитка: бугунги сонлар ҳисоб билан бир хил');
 const all=await p.evaluate(()=>{const bad=[];for(let i=-30;i<=20;i++){const d=day(i),b=dayStat(d);for(const x of b.cars){const st=(rentDays(x.r).st[d]||'').split(' ')[0];if(st&&({paid:['paid','adv','late'],part:['part'],due:['none'],off:['rest'],pause:['rest']})[st].indexOf(x.k)<0)bad.push(d+x.r.id)}}return bad});assert.deepEqual(all,[]);ok(true,'51 кун: ҳолатлар календар билан бир хил');
 const swipe=(dx,dy=0,sel='#hd .hd-body')=>p.evaluate(([dx,dy,sel])=>{const el=document.querySelector(sel),r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+10,ev=(n,a,b)=>{const t=new Touch({identifier:1,target:el,clientX:a,clientY:b});el.dispatchEvent(new TouchEvent(n,{bubbles:true,cancelable:true,touches:n==='touchend'?[]:[t],changedTouches:[t]}))};ev('touchstart',x,y);ev('touchmove',x+dx/2,y+dy/2);ev('touchmove',x+dx,y+dy);ev('touchend',x+dx,y+dy);return{o:HDO,m:hmv(),t:document.querySelector('#hd').innerText.replace(/[\u00a0\u202f]/g,' ')}},[dx,dy,sel]);
 let w=await swipe(120);ok(w.o===-1&&w.m==='all'&&/Кеча/.test(w.t)&&/Тушум/.test(w.t)&&/600 000/.test(w.t),'ўнгга суриш: кеча, 600 000 сўм');
 w=await swipe(120);ok(w.o===-2,'яна ўнгга: ундан олдинги кун');await p.waitForTimeout(400);
 await click('#hd [data-hd="0"]');ok(await p.evaluate(()=>HDO===0),'бугунга қайтиш');
 w=await swipe(-120);ok(w.o===1&&/Эртага/.test(w.t)&&/Кутилади/.test(w.t)&&await p.locator('#app .bh-ap [data-hopen="k9"]').count()===1,'чапга суриш: эртага, квартира тўлов куни кўринади');
 w=await swipe(20,150);ok(w.o===1,'пастга айлантириш кунни алмаштирмайди');await p.waitForTimeout(400);
 ok(/Намуна хонадон[\s\S]*\$ 400/.test((await p.locator('#app .bh-ap').innerText()).replace(/[\u00a0\u202f]/g,' ')),'квартира рўйхатда, нархи долларда');
 ok(await p.evaluate(()=>{const h=document.querySelector('#hd').getBoundingClientRect().height,q=document.querySelector('#hd .bh-ap').getBoundingClientRect().height;return h-q<=250&&q<=52&&!/[Ққ]арз/.test(document.querySelector('#hd').innerText)}),'плитка ихчам (квартира тўлов куни битта қатор қўшилади), унда эски қарз йўқ');
 await click('#app .bh-ap [data-hopen="k9"]');ok(await p.evaluate(()=>page==='contracts'&&sel==='k9'),'квартира босилса ўша квартира очилади');await view('home',{mode:'all'});
 await p.evaluate(()=>{hdGo(-1,0)});{let n=0;for(const k of['paid','none']){await view('home',{mode:'all'});await p.evaluate(()=>{hdGo(-1,0)});const shown=+await p.locator('#hd [data-bh="list:'+k+'"] b').innerText();await click('#hd [data-bh="list:'+k+'"]');const c=await p.locator('#app .bh-r').count();ok(c===shown&&await p.evaluate(()=>page==='hs_day'&&BHD.o===-1),'рўйхат '+k+': плиткадаги сон билан бир хил, '+c);n+=c}ok(n===await p.evaluate(()=>dayStat(day(-1)).need),'тўлади ва кутилмоқда бирга: ҳамма тўлаши керак бўлганлар');await view('home',{mode:'all'});await p.evaluate(()=>{hdGo(-1,0)})}
 await click('#hd .sum');ok(await p.evaluate(()=>page==='cash'&&CASHD===day(-1)),'ўтган кун тушуми ўз санасида очилади');
 // v299: бошқа бўлимга ўтиб қайтса, плитка яна бугунда
 {const at=()=>p.evaluate(()=>[HDO,document.querySelector('#hd [data-hd][aria-pressed=true]')?.textContent]),back=async(go,t)=>{await view('home',{mode:'all'});await p.evaluate(()=>hdGo(-2,-1));assert((await at())[0]===-2);await go();await p.waitForTimeout(80);const x=await at();ok(x[0]===0&&x[1]==='Бугун','плитка бугунга қайтди: '+t)};
 for(const m of['apt','car'])await back(async()=>{await click('[data-hmv="'+m+'"]');await click('[data-hmv="all"]')},m+' бўлимидан');
 await back(async()=>{await click('#nav [data-p="vehicles"], nav [data-p="vehicles"]');await p.evaluate(()=>history.back());await p.waitForTimeout(250)},'«Машиналар»дан орқага');
 await back(async()=>{await click('#app .bh-ws [data-vopen], #app .bh-ls [data-vopen]');await p.evaluate(()=>{vsel='';page='home';render()})},'рўйхатдаги машинадан');
 await back(async()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))),'илова қайта очилганда')}
 await p.evaluate(()=>{HDO=0;HDL='';CASHP='today';CASHD='';delete D.contracts.k9;delete D.properties.p9});
 // 1. Бош саҳифа карточкаси
 await view('home',{mode:'all'});let s=await st();const g=await total();
 ok(g.sum===1300000&&g.cars===3&&g.n===4&&/1.300.000/.test(s.txt),'карточка: 1 300 000 сўм, 3 та машина, 4 та тўлов');
 await click('#hd .sum');s=await st();ok(s.txt.includes('3 та машина · 4 та тўлов')&&s.page==='cash'&&s.CASHP==='today'&&s.CASHG==='car','карточкадан тушум саҳифаси очилди');
 ok(await p.locator('.cs-row').count()===3&&!s.txt.includes('Chevrolet'),'3 та қатор, кеча тўлаган машина йўқ');
 await click('.cs-row [data-cash-open]');ok(await p.locator('.cs-op').count()===2,'сумма босилса операциялар очилади');
 await click('.cs-op [data-rcpt]');await p.locator('#rcv img').waitFor();ok(true,'асл чек очилди');await click('#rcv [data-rcx]');
 for(const [k,n] of [['yesterday',1],['week',4],['month',null],['date',3],['range',null],['today',3]]){await click('[data-cashp="'+k+'"]');const c=await p.locator('.cs-row').count();ok(n===null?c>=1:c===n,'фильтр '+k+': '+c+' та қатор')}
 await click('[data-cashg="other"]');ok(/50.000/.test((await st()).txt)&&await p.locator('.cs-row').count()===1,'бошқа кирим алоҳида');
 await click('[data-cashg="all"]');ok(await p.locator('.cs-row').count()===5,'жами: барча 5 та операция');await click('[data-cashg="car"]');
 await click('.cs-row .cs-car');ok(await p.evaluate(()=>page==='vehicles'&&!!vsel),'машина босилса машина профили');
 // 2. Орқага: фильтр ва жой сақланади
 await p.goBack();await p.waitForFunction(()=>page==='cash');ok(await p.evaluate(()=>CASHP==='today'&&CASHG==='car'),'орқага: фильтр сақланди');
 await click('.cs-row .cs-drv');ok(await p.evaluate(()=>!!dsel),'ҳайдовчи босилса ҳайдовчи профили');
 await p.goBack();await p.waitForFunction(()=>page==='cash');
 await click('[data-cashp="week"]');await p.evaluate(()=>scrollTo(0,300));await p.waitForTimeout(350);await click('.cs-row:nth-of-type(n+3) .cs-car');await p.goBack();await p.waitForFunction(()=>page==='cash');await p.waitForTimeout(150);
 ok(await p.evaluate(()=>CASHP==='week'&&scrollY>150),'орқага: 7 кун фильтри ва саҳифадаги жой сақланди');
 // v324: тўловлар рўйхатида чеки бор ёзув ёнида «Чекни кўриш», чексизида йўқ
 await p.evaluate(()=>{D.ops.bx_1={kind:'out',type:'Мой алмаштириш',vehicle:'c0',date:today,amount:350000};D.documents.as_1={link:'v:c0',kind:'Чек: Мой алмаштириш',date:today,asset:'as_1',name:'chek.jpg'}});
 for(const react of[true,false]){await p.evaluate(on=>{if(!on)window.RPR=null;ledger=true},react);await view('money');await p.evaluate(()=>document.querySelectorAll('details.pay-row').forEach(d=>d.open=true));
  const R=await p.evaluate(()=>[...document.querySelectorAll('.pay-row [data-rcpt]')].map(b=>[b.textContent.trim(),b.dataset.rcpt]));
  ok(R.length===2&&R.every(x=>x[0]==='Чекни кўриш')&&R.some(x=>x[1]==='a:as_1')&&R.some(x=>x[1]===rcs[2][0]),'«Чекни кўриш» фақат чеки бор 2 та ёзувда'+(react?'':' (React'+'сиз)'));
  for(const id of['a:as_1',rcs[2][0]]){await click('.pay-row [data-rcpt="'+id+'"]');await p.locator('#rcv img').waitFor();const src=await p.locator('#rcv img').getAttribute('src');ok(src.includes(id==='a:as_1'?'u/as_1':'u/receipts/'+id),'чек расми очилди: '+(id==='a:as_1'?'харажат':'тўлов'));await click('#rcv [data-rcx]')}}
 await p.evaluate(()=>{delete D.ops.bx_1;delete D.documents.as_1;ledger=false});
 // 3. Ҳар тугма ўз вазифасига
 const want={'today:car:cars':x=>x.page==='cash'&&x.CASHV==='cars','today:car:ops':x=>x.page==='cash'&&x.CASHV==='ops','month:car':x=>x.page==='cash'&&x.CASHP==='month'};
 for(const k in want){await view('home',{mode:'car'});await click('#app [data-cash="'+k+'"]');ok(want[k](await st()),'авто саҳифаси: '+k)}
 const seen=new Set();for(const k of ['due','left','unpaid','part','old']){await view('home',{mode:'car'});await click('#app [data-owner-day="'+k+'"]');const x=await st();seen.add(x.txt);ok(x.page!=='home','авто саҳифаси: '+k+' ўз рўйхатига ('+x.page+')')}
 ok(seen.size===5,'беш карточка беш хил рўйхат очади');
 await view('home',{mode:'car'});ok(await p.locator('#app [data-p="money"]').count()<=1,'«Тўловлар»га олиб борадиган фақат битта тугма қолди');
 // v299: ижара тўловини таҳрирлаш янги ёзув қўшмайди, ўша ёзувни ўзгартиради; қўнғироқ «Машиналар» тугмасини ёпмайди
 {const c0=creates,b=await p.evaluate(()=>[Object.keys(D.ops).length,D.ops.o3.amount,rdebt({...D.rentals.r1,id:'r1'})]);
 await p.evaluate(()=>{fix='o3'});await view('money');const X='form[data-k="fix"]';await p.locator(X+' [name="amount"]').fill('200000');await p.locator(X+' button.p').click();await p.waitForTimeout(400);
 const a=await p.evaluate(()=>[Object.keys(D.ops).length,D.ops.o3.amount,D.ops.o3.history?.length,rdebt({...D.rentals.r1,id:'r1'})]);
 ok(a[0]===b[0]&&creates===c0&&a[1]===200000&&a[2]===1&&a[3]===100000,'тўловни таҳрирлаш: ёзувлар сони ўзгармади, сумма ва қарз янгиланди '+JSON.stringify([b,a]));
 await p.evaluate(()=>{D.ops.o3.amount=600000;delete D.ops.o3.history})}
 for(const mode of['apt','car'])for(const w of[320,360,430]){await p.setViewportSize({width:w,height:844});await view('home',{mode});ok(await p.evaluate(()=>{const b=document.querySelector('#bell').getBoundingClientRect();return[...document.querySelectorAll('.hm-vw button')].every(e=>{const r=e.getBoundingClientRect();return(r.right<=b.left+1||r.bottom<=b.top||r.top>=b.bottom)&&e.scrollWidth<=e.clientWidth+1})}),w+' px '+mode+': қўнғироқ тугмаларни ёпмайди')}
 await p.setViewportSize({width:390,height:844});
 // 4. Тўловлар: бугунги кирим ва чиқим барча даврга ўтиб кетмайди, эски фильтр аралашмайди
 await p.evaluate(()=>{ledger=true;PAYQ='эски қидирув';PAYD1='2020-01-01'});await view('money');
 for(const [k,want,no] of [['in',/300.000/,/111.000/],['out',/40.000/,/900.000/]]){
  await p.evaluate(k=>{const b=[...document.querySelectorAll('#app [data-payd="today"]')].find(b=>b.dataset.payf===k);if(!b)throw Error('no '+k);b.click()},k);
  const r=await p.evaluate(()=>({PAYF,PAYQ,PAYD1,PAYD2,today,t:[...document.querySelectorAll('#app .pay-row')].map(x=>x.innerText).join('\\n')}));
  ok(r.PAYF===k&&r.PAYQ===''&&r.PAYD1===r.today&&r.PAYD2===r.today&&want.test(r.t)&&!no.test(r.t),'бугунги '+(k==='in'?'кирим':'чиқим')+' фақат бугунни кўрсатади')}
 // 5. «Пул берди»: тасдиқ, икки телефон, узилиш
 const p2=await phone();const open=x=>x.evaluate(()=>{page='rentals';asel=doc=vsel=dsel=sel='';render();let b=document.querySelector('#app [data-paid="r4"]');if(!b){page='daily';render();b=document.querySelector('#app [data-paid="r4"]')}if(!b){const h=document.createElement('div');h.id='qpt';document.querySelector('#app').append(h);h.innerHTML=daily()}return !!document.querySelector('#app [data-paid="r4"]')});
 const paid=async(x,again)=>{if(!await open(x))throw Error('no button');await x.evaluate(()=>document.querySelector('#app [data-paid="r4"]').click());if(again){await open(x);const t=await x.evaluate(()=>document.querySelector('#app .qp-ask')?.innerText||'');await x.evaluate(()=>{const b=document.querySelector('#app [data-paid="r4"]');b.click();b.click()});return t}};
 const pre=server.size;const [t1]=await Promise.all([paid(p,1),paid(p2,1)]);await p.waitForTimeout(200);
 ok(/Hongqi/.test(t1)&&/Дониёр/.test(t1)&&/250.000/.test(t1),'тасдиқдан олдин машина, ҳайдовчи ва сумма кўринди');
 ok(server.size===pre+1&&creates===1,'икки телефон ва икки марта босиш: базада битта тўлов');
 await p.evaluate(()=>{for(const k in D.ops)if(k.startsWith('qp_'))delete D.ops[k];armed=''});server.clear();creates=0;net='lost';await paid(p,1);await p.waitForTimeout(100);net='ok';
 ok(server.size===1&&await p.evaluate(()=>!Object.keys(D.ops).some(k=>k.startsWith('qp_'))),'база ёзди, лекин жавоб йўқолди');
 await p.evaluate(()=>{armed=''});await paid(p,1);await p.waitForTimeout(100);ok(server.size===1&&creates===1,'қайта уринишда иккинчи марта ёзилмади');
 // 6. Инвестор
 await view('investors');await p.locator('.inv-rc').first().waitFor();ok(await p.locator('.inv-rc').count()===5,'архивда 5 та чек');
 for(const [k,n] of [['pending',2],['error',1],['approved',1],['rejected',1]]){await click('[data-invt="'+k+'"]');ok(await p.locator('.inv-rc').count()===n,'чек тури '+k+': '+n)}
 await click('[data-invt="error"]');await p.evaluate(()=>{window.RPCFAIL=1});await click('[data-invok]');await p.waitForTimeout(80);ok(await p.locator('.inv-rc').count()===1&&/ёзилмади/.test(await p.locator('#flt').innerText()),'хато: тасдиқланган деб кўрсатилмади');
 await p.evaluate(()=>{window.RPCFAIL=0});await click('[data-invok]');await p.waitForTimeout(80);ok(await p.locator('.inv-rc').count()===0,'қайта уриниш ишлади');
 await click('[data-invt="pending"]');const c0=await p.evaluate(()=>CALLS.length);await p.evaluate(()=>document.querySelector('[data-invok^="2222"]').click());ok(await p.evaluate(()=>CALLS.length)===c0,'инвестор танланмагунча ёзилмайди');
 await p.selectOption('[data-invsel]','i2');await p.evaluate(()=>document.querySelector('[data-invok^="2222"]').click());await p.waitForTimeout(80);ok(await p.evaluate(()=>CALLS.at(-1)[1].p_investor)==='i2','танланган инвесторга юборилди');
 await p.evaluate(async()=>{const x=INVR.find(r=>r.status!=='rejected');x.status='error';D.payouts['po_'+x.id]={investor:'i1',amount:x.amount,date:x.paid_date};window.NOFN=1;INVT='all';await invLoad();render()});await p.waitForTimeout(80);ok(await p.locator('[data-invok],[data-invno]').count()===0&&/Telegram ботдаги|Ботда «Қайта/.test(await p.locator('.inv-arc').innerText())&&await p.locator('[data-rcpt]').count()>0,'базада функция йўқ: ишламайдиган тугма йўқ, ботга йўлланади');ok(/Пул ҳисобга ёзилди, чек якунланмади/.test(await p.locator('.inv-arc').innerText()),'ярим ёзилган чек тўғри тушунтирилди');
 // 6а. v296 календар изоҳи: кун ҳақи қайси пулдан ёпилгани кўринади (3 кун: 500 + 0 + 200, нархи 300)
 const cal=await p.evaluate(()=>{const keep=JSON.stringify([D.rentals,D.ops]),f=calAdd(today,-3),d=n=>calAdd(f,n);D.rentals.cn={vehicle:'c0',driver:'d0',tenant:'Намуна',offDays:0,daily:300000,from:f,end:calAdd(today,1)};
  for(const k in D.rentals)if(k!=='cn'&&D.rentals[k].vehicle==='c0')delete D.rentals[k];for(const k in D.ops)if(D.ops[k].vehicle==='c0')delete D.ops[k];
  const P=(id,n,a)=>D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:'cn',vehicle:'c0',date:d(n),amount:a};P('n1',0,500000);P('n2',2,200000);P('n3',3,300000);
  const tags=[],notes=[];rpFrame=null;const x=rentDays({...D.rentals.cn,id:'cn'}),out={};for(const[a,A]of Object.entries(x.al))for(const[pd,s]of A)(out[pd]=out[pd]||[]).push([a,s]);
  for(let i=0;i<4;i++){tags.push(dayTag(d(i),x.st[d(i)],x.al[d(i)]||[],300000));notes.push(dayRow(d(i),x.st[d(i)],x.al[d(i)]||[],300000,x.pays[d(i)]||0,out[d(i)]||[]).replace(/<[^>]+>/g,' ').replace(/[\u00a0\u202f]/g,' ').replace(/ +/g,' '))}
  calM.c0=today.slice(0,7);const h=calView('c0');[D.rentals,D.ops]=JSON.parse(keep);rpFrame=null;return{tags,notes,h}});
 ok(JSON.stringify(cal.tags)===JSON.stringify(['','кейин','кейин','−200к']),'календар белгиси: шу куни, кейин ёпилган, қисман қолдиғи');
 ok(/Шу куни берган/.test(cal.notes[0])&&/500 000 сўм .*200 000 кейинги кунларга/.test(cal.notes[0]),'изоҳ: ортиқча тўлов қайси кунга кетгани');
 ok(/200 000 сўм: олдиндан.*100 000 сўм: кейин/i.test(cal.notes[1])&&/қолди 100 000|қолди 200 000/.test(cal.notes[3]),'изоҳ: икки тўловдан ёпилган кун ва қисман кун');ok(/class="cxs"[^]*Ҳар кун ҳақи қайси пулдан ёпилгани/.test(cal.h),'изоҳлар рўйхати «Батафсил» ойнасида');
 // 7. Назорат маркази
 await view('home',{mode:'all'});await p.evaluate(()=>ncOpen());for(const k of ['tom','d30','week','late','now','all']){await click('.nc-panel [data-nc-period="'+k+'"]');ok(await p.evaluate(k=>page==='control'&&ncPeriod===k&&document.querySelectorAll('.nc-row').length>0,k),'назорат фильтри '+k)}
 await p.selectOption('[data-f="nccat"]','ins');ok(await p.locator('.nc-row').count()===1,'тур фильтри: фақат суғурта');await click('.nc-row');ok(await p.evaluate(()=>vsel==='c0'),'эслатма ўз машинасига олиб борди');
 // 8. Ўлчамлар
 for(const width of [320,360,390,430]){await p.setViewportSize({width,height:844});for(const theme of ['light','dark'])for(const pg of ['home','hs_day','hs_add','home-car','cash','investors','control','money']){
  await view(pg.split('-')[0],{theme,mode:pg==='home-car'?'car':'all'});await p.waitForTimeout(20);if(pg==='cash')await p.evaluate(()=>{CASHP='today';CASHG='car';CASHV='cars';CASHO='v:c0';render()});if(pg==='control')await p.evaluate(()=>{ncCat=ncPeriod=ncScope='all';render()});
  const bad=await p.evaluate(()=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('кенглик '+document.documentElement.scrollWidth);
   const lum=c=>{const a=c.match(/[\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
   for(const b of document.querySelectorAll('.rp-total button,#hd button,.bh-rc,.bh-ap button,.bh-row,.bh-w button,.bh-in,.bh-r button,.bh-ad,.bh-sg button,.cs-due button,.cs button,.inv-arc button,.inv-arc select,.nc-panel button,.nc-panel select,.nh-ts button')){const r=b.getBoundingClientRect();if(!r.width)continue;if(r.height<43.5||r.width<43.5)out.push('кичик '+Math.round(r.width)+'x'+Math.round(r.height)+' '+b.innerText.slice(0,30));if(b.scrollWidth>b.clientWidth+2&&b.tagName!=='SELECT')out.push('сиғмаган '+b.innerText.slice(0,30));
    let e=b,bg='';while(e&&!bg){const s=getComputedStyle(e);if(s.backgroundImage!=='none')break;if(!/rgba\(.*, 0\)|transparent/.test(s.backgroundColor))bg=s.backgroundColor;e=e.parentElement}if(bg&&!/color|rgba/.test(bg)){const x=lum(getComputedStyle(b).color),y=lum(bg),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(k<4.5)out.push('хира '+k.toFixed(1)+' '+b.innerText.slice(0,30))}}
   return out});
  assert.deepEqual(bad,[],pg+' '+theme+' '+width);
  if(SHOTS&&await p.evaluate(()=>{document.querySelector('#flt')?.classList.remove('on');return true})&&(width===390||width===320&&pg==='cash')){fs.mkdirSync(SHOTS,{recursive:true});await p.waitForTimeout(150);await p.screenshot({path:path.join(SHOTS,pg+'-'+theme+'-'+width+'.png'),fullPage:false});if(pg==='investors'){await p.evaluate(()=>document.querySelector('.inv-k')?.scrollIntoView());await p.screenshot({path:path.join(SHOTS,'investor-hisob-'+theme+'.png')});await p.evaluate(()=>{INVT='all';render();document.querySelector('.inv-arc').scrollIntoView()});await p.screenshot({path:path.join(SHOTS,'investor-cheklar-'+theme+'.png')})}}
 }}
 ok(true,'8 саҳифа, 4 кенглик, 2 режим: сиғади, тугмалар 44px, ёзув ўқилади');
 assert.deepEqual(errors,[]);console.log('\n✅ Тушум экранлари: ҳаммаси жойида');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
