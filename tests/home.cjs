// v308: янги бош саҳифа. Сонлар ҳисоб билан бир хил, рўйхатлар, чеклар, муаммолар, «+», суммани яшириш, орқага қайтиш.
// Маълумот ўйлаб топилган. Ишга тушириш: node tests/home.cjs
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
 const click=s=>p.locator(s).first().click(),N=t=>t.replace(/[\u00a0\u202f]/g,' '),txt=async s=>N(await p.locator(s).first().innerText());
 const home=()=>p.evaluate(()=>{localStorage.setItem('rp-hmv','all');asel=doc=vsel=dsel=sel=q=armed='';edit=actNew=null;ledger=false;page='home';render();scrollTo(0,0)});
 const at=()=>p.evaluate(()=>({page,vsel,dsel,sel,HDO,ncCat,ncPeriod,ledger}));
 const back=async pg=>{await p.goBack();await p.waitForFunction(pg=>page===pg,pg)};
 // Иккита ҳайдовчи чеки ботдан: r4 бугун тўламаган, иккинчисининг ижараси йўқ
 await p.evaluate(()=>{ncReceipts.push({id:'h1',contract_id:'r:r4',status:'pending',amount:250000,provider:'Click',paid_date:today},{id:'h2',contract_id:'r:yoq',status:'pending',amount:100000,paid_date:today})});
 await p.evaluate(()=>{D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',rent:150,start:day(-40),day:+day(-5).slice(8)};D.properties.p1={name:'Намуна хонадон'}});
 await home();
 // 1. Сонлар
 const r=await p.evaluate(()=>{const S=dayStat(today),a=ownerDay();return{sum:S.cash.car.sum,need:S.need,ok:S.cars.filter(bhOk).length,none:S.cars.filter(HDF.none).length,pct:Math.floor(a.covered/a.due*100),got:a.covered,due:a.due,left:a.left,old:a.oldAll}});
 ok(N(await txt('#hd .sum b')).replace(/\D/g,'')===String(r.sum),'тушум кассадаги сон билан бир хил: '+r.sum);
 ok(+(await txt('#hd [data-bh="list:paid"] b'))===r.ok&&+(await txt('#hd [data-bh="list:none"] b'))===r.none&&r.ok+r.none===r.need&&r.none>0,'тўлади '+r.ok+' + кутилмоқда '+r.none+' = тўлаши керак '+r.need);
 ok(await txt('#hd .pr b')===r.pct+'%'&&r.pct<=100,'фоиз: '+r.pct+'%');
 ok(await p.evaluate(()=>ownerDay().pct)===r.pct,'дашборддаги фоиз ҳам шу сон');
 ok(await p.locator('.bh-w').count()===r.none,'тўлов кутилаётган ҳар машина кўринади');
 ok(!/[Дд]епозит|[Зз]алог/.test(await txt('#hd')),'залог тушумга аралашмаган');
 ok(await p.evaluate(()=>{const y=q=>document.querySelector(q).getBoundingClientRect().top;return y('.hm-vw')<y('#hd')&&y('#hd')<y('.bh-mo')&&y('.bh-mo')<y('.bh-ws')&&!document.querySelector('.bh-mo summary')&&!!document.querySelector('.bh-mo .rp-grid').offsetHeight}),'v310: бўлимлар тепада, ойлик дашборд яшил блок тагида доим очиқ');
 // 2. Чеклар: фақат ҳайдовчиники саналади, тушумга қўшилмайди
 ok(/^2 та чек/.test(await txt('.bh-rc')),'2 та ҳайдовчи чеки, инвестор чеклари саналмаган');
 ok(await p.locator('.bh-w .st.c').count()===1,'чеки келган машинада «Чек келди»');
 await p.evaluate(()=>{window.NCS=0;const f=window.ncShowReceipts;window.ncShowReceipts=()=>{NCS++;f()}});await click('.bh-rc');ok(await p.evaluate(()=>NCS===1&&document.querySelector('#rcp').classList.contains('on')),'чеклар ойнаси очилди');
 await p.locator('#rcx').click();await p.waitForTimeout(100);
 await p.evaluate(()=>{ncReceiptState='error';render()});ok(/Чеклар янгиланмади/.test(await txt('#app')),'чеклар юкланмаса ёзилади');await p.evaluate(()=>{ncReceiptState='ok'});
 // 3. Рўйхат: йиғинди, тур алмашиши, орқага
 await home();await click('#hd [data-bh="list:none"]');ok((await at()).page==='hs_day'&&(await txt('.bh-d .tt b')).replace(/\D/g,'')===String(r.left),'кутилаётганлар йиғиндиси қолган сумма билан бир хил: '+r.left);
 ok(await p.locator('.bh-r [data-nc-receipts]').count()===1&&await p.locator('.bh-r [data-goform]').count()===r.none-1,'чеки борида «Чекни кўриш», қолганида «Пул олиш»');
 await click('[data-bh="tab:paid"]');ok(await p.locator('.bh-r').count()===r.ok&&+(await txt('.bh-d .tt b')).replace(/\D/g,'')+ +(await txt('.bh-d .tt small')).replace(/\D/g,'')===r.got,'тўлаганлар ва қисман тўлаганлар йиғиндиси қопланган сумма билан бир хил: '+r.got);
 await click('.bh-r .bh-fc, .bh-r .bh-nm');ok((await at()).dsel,'ҳайдовчи босилса карточкаси');await back('hs_day');ok(await p.evaluate(()=>BHD.k==='paid'),'орқага: рўйхат ўша турда');
 await click('.bh-d [data-p="home"]');ok((await at()).page==='home','«Бош саҳифа» қайтаради');
 // 4. Карточка: расми машинани, исм ҳайдовчини очади; пул олиш ўша ижара билан
 await click('.bh-wc');ok((await at()).vsel,'машина карточкаси очилди');await back('home');
 await click('.bh-w .bh-nm');ok((await at()).dsel,'ҳайдовчи карточкаси очилди');await back('home');
 // 5. Кунлар
 await click('#hd [data-hd="-1"]');ok((await at()).HDO===-1&&/^Кечаги ижара ҳақи/.test(await txt('#hd .bh-h>small')),'«Кеча»');
 ok(await p.locator('.bh-w .st.c').count()===0,'бугунги чек кечаги кунда кўринмайди');
 await p.locator('[data-hd-date]').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},await p.evaluate(()=>day(-3)));ok((await at()).HDO===-3,'сана танлаш');
 await click('#hd [data-hd="0"]');ok((await at()).HDO===0,'«Бугун»');
 // 6. Кўз: сумма яширилади, ёзув ўзгармайди
 await click('[data-bh="eye"]');ok(!/\d/.test(await txt('#hd .sum b'))&&!/\d/.test(await txt('.bh-ls .bh-row em')),'суммалар яширилди');await click('[data-bh="eye"]');ok(/\d/.test(await txt('#hd .sum b')),'қайта кўринди');
 // 6б. v309: квартира тўлов куни шу кун блокида, долларда, сўмга қўшилмайди
 {const n0=+(await txt('#hd [data-bh="list:none"] b')),p0=+(await txt('#hd [data-bh="list:paid"] b')),sum0=await txt('#hd .sum b');
 ok(await p.locator('.bh-ap').count()===0,'тўлов куни бўлмаса квартира қатори йўқ, эски қарз ҳам блокда эмас');
 const apt=(id,x)=>p.evaluate(([id,x])=>{D.properties['p_'+id]={name:'Хонадон '+id};D.contracts[id]={property:'p_'+id,tenant:'Намуна Содиқова',rent:200,start:day(0),day:+today.slice(8),...x};render()},[id,x||{}]);
 await apt('a1');ok(/Хонадон a1[\s\S]*\$ ?200[\s\S]*бугун/.test(await txt('.bh-ap'))&&+(await txt('#hd [data-bh="list:none"] b'))===n0+1,'бугун тўлов куни: квартира блокда ва кутилаётганлар сонида');
 ok(await txt('#hd .sum b')===sum0&&await txt('#hd .pr b')===r.pct+'%','сўмдаги тушум ва фоиз ўзгармади');
 ok(await p.evaluate(()=>document.querySelector('#hd .bh-h').offsetHeight<=250&&document.documentElement.scrollWidth<=innerWidth),'блок 250px дан ошмади');
 for(const w of[320,360]){await p.setViewportSize({width:w,height:780});ok(await p.evaluate(()=>{const b=document.querySelector('.bh-ap .ok').getBoundingClientRect(),h=document.querySelector('.bh-h').getBoundingClientRect(),n=document.querySelector('.bh-ap .n span');return b.right<=h.right-8&&n.offsetWidth>70&&(innerWidth<360||[...n.children].every(e=>e.scrollWidth<=e.clientWidth))&&document.documentElement.scrollWidth<=innerWidth}),'квартира қатори '+w+'px га сиғди')}await p.setViewportSize({width:390,height:844});
 ok(await p.evaluate(()=>ncItems().some(x=>x.key==='rent:a1'&&x.n===0&&x.period==='now')),'қўнғироқчада бугунги эслатма');
 await click('#hd [data-bh="list:none"]');ok(await p.locator('.hd-ap').count()===1&&/Квартирадан қолган[\s\S]*\$ ?200/.test(await txt('.bh-d'))&&+(await txt('.bh-d [aria-pressed=true]')).match(/\d+/)[0]===n0+1,'рўйхатда ҳам бор, сони бир хил');await click('.bh-d [data-p="home"]');
 await click('.bh-ap .ok');ok(await p.evaluate(()=>page==='contracts'&&sel==='a1'&&document.querySelector('form.apt-pay').elements.amount.value==='200'),'«Тўланди» тўлов формасини очди');await home();
 await click('.bh-ap .n');ok((await at()).sel==='a1','номи квартирани очди');await home();
 await p.evaluate(()=>{D.ops.q1={kind:'in',type:'Ижара',contract:'a1',date:today,amount:600000,usd:50,usdRate:12000};render()});ok(/қолдиқ/.test(await txt('.bh-ap'))&&/\$ ?150/.test(await txt('.bh-ap strong')),'қисман: қолгани $150');
 await p.evaluate(()=>{D.ops.q2={kind:'in',type:'Ижара',contract:'a1',date:today,amount:1800000,usd:150,usdRate:12000};render()});ok(/✓ тўлади/.test(await txt('.bh-ap'))&&await p.locator('.bh-ap .ok').count()===0&&+(await txt('#hd [data-bh="list:paid"] b'))===p0+1&&+(await txt('#hd [data-bh="list:none"] b'))===n0,'тўлагач «Тўлади» сонига ўтди');
 ok(await p.evaluate(()=>!ncItems().some(x=>x.key==='rent:a1'&&x.n===0)),'тўлагач эслатма кетди');
 await apt('a2',{start:await p.evaluate(()=>day(-1)),day:await p.evaluate(()=>+day(-1).slice(8))});ok(!/a2/.test(await txt('.bh-ap')),'кечаги тўланмаган квартира бугунги блокда эмас');
 await click('#hd [data-hd="-1"]');ok(/Хонадон a2[\s\S]*тўламади/.test(await txt('.bh-ap')),'«Кеча»да кўринади');await click('#hd [data-hd="0"]');ok(/Квартира қарзи/.test(await txt('.bh-ls')),'муаммоларда қарзи билан');
 await apt('a3');ok(/2 та квартира[\s\S]*1 таси бугун тўлайди[\s\S]*\$ ?200/.test(await txt('.bh-ap')),'бир нечта квартира битта қаторда');await click('.bh-ap .n');ok((await at()).page==='hs_day','рўйхати очилади');
 await p.evaluate(()=>{for(const k of['a1','a2','a3'])delete D.contracts[k];delete D.ops.q1;delete D.ops.q2});await home()}
 // 7. Муаммолар
 const t=await txt('.bh-ls');ok(/Қарздорлик/.test(t)===r.old>0&&/Квартира қарзи[\s\S]*\$/.test(t)&&/Суғурта/.test(t)&&/Техкўрик/.test(t),'қарз, квартира қарзи ($), суғурта ва техкўрик кўринади');
 await p.evaluate(()=>{D.vehicles.c2.insuranceUntil=day(9);D.fines.f1={vehicle:'c1',amount:400000,date:day(-2),decisionDate:day(-2)};render()});ok(/Жарима/.test(await txt('.bh-ls')),'жарима кўринади');
 await click('[data-bh="cat:ins"]');let s=await at();ok(s.page==='control'&&s.ncCat==='ins'&&await p.locator('.nc-row').count()===2,'иккита суғурта: Назорат шу турда очилади');await back('home');
 await click('.bh-ls [data-vopen]');ok((await at()).vsel,'битта муаммо: ўша машина');await back('home');
 // 8. Инвестор ва «+»
 ok(await p.locator('.bh-in').count()===2,'инвесторлар');await click('.bh-in');ok((await at()).page==='investors','инвестор саҳифаси');await back('home');
 const nav=await p.evaluate(()=>[...document.querySelectorAll('#nav [data-p]')].map(b=>b.dataset.p));assert.deepEqual(nav,['home','vehicles','hs_add','money','menu']);ok(true,'пастки қатор, ўртада «+»');
 await click('#nav [data-p="hs_add"]');for(const[k,f]of[['money:out','out'],['vehicles:carpay','carpay'],['vehicles:rentals','rentals'],['calendar:tasks','tasks']]){await p.evaluate(()=>{ledger=false;page='hs_add';vsel='';render()});await click('.bh-ad[data-goform="'+k+'"]');await p.waitForTimeout(150);ok(await p.locator('#app form[data-k="'+f+'"]').count()>0,'«+»: '+k+' формаси')}
 await p.evaluate(()=>{document.documentElement.classList.add('ro');page='home';vsel='';render()});ok(await p.evaluate(()=>MAINS().includes('control')&&!MAINS().includes('hs_add')),'фақат кўрадиган ходимда «+» ўрнида Назорат');await p.evaluate(()=>document.documentElement.classList.remove('ro'));
 await p.evaluate(()=>{PROF.list[0].buttons={nav:['money','reports','drivers']};render()});ok(await p.locator('.bh>.ow-actions [data-goform]').count()===2&&await p.locator('#nav [data-p]').count()===5,'ўзи танлаган тугмалар сақланди, «Пул олиш» саҳифада');
 await p.evaluate(()=>{PROF.list[0].buttons={};for(const k of['rentals','contracts','fines','investors','drivers'])D[k]={};D.vehicles={};D.ops={};ncReceipts=[];render()});ok(/0 сўм/.test(await txt('#hd .sum b'))&&/муаммо йўқ/.test(await txt('.bh-ls')),'бўш базада ҳам очилади');
 assert.deepEqual(errors,[]);console.log('\n✅ Бош саҳифа: ҳаммаси жойида');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
