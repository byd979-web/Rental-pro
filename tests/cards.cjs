// v310: неон карточкалар (неон чекка, рамка ва ёзув, радар, айланиш, ўзи кичрайиш, тангалар). Ўйлаб топилган маълумот. Ишга тушириш: node tests/cards.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js');
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{
 const browser=await chromium.launch(),errors=[];
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await c.newPage();
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto('http://rental.test/index.html');
  const ev=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t);
  const go=async(pg,v='',d='')=>{await ev(([a,b,c])=>{page=a;vsel=b;dsel=c;render();scrollTo(0,0)},[pg,v,d]);await w(750)};
  await ev(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];
   const far=calAdd(today,200),doc={insuranceUntil:far,liabilityUntil:far,inspectionUntil:far,proxyUntil:'',price:300000,oilKm:0};
   D.vehicles={};D.fines={};D.drivers={};D.rentals={};
   const V=(id,x)=>{D.vehicles[id]={name:'Намуна '+id,plate:'01 A '+(100+Object.keys(D.vehicles).length)+' AA',status:'Бўш',...doc,...x}};
   V('clean',{});V('d15',{insuranceUntil:calAdd(today,15)});V('d16',{insuranceUntil:calAdd(today,16)});V('d3',{insuranceUntil:calAdd(today,3)});V('d4',{liabilityUntil:calAdd(today,4)});V('gone',{proxyUntil:calAdd(today,-2)});V('fine',{});V('both',{insuranceUntil:calAdd(today,2)});V('paid',{});
   D.drivers.dr={name:'Намуна Ҳайдовчи',phone:'+998900000000',licenseUntil:calAdd(today,2),passportUntil:far};D.drivers.ok={name:'Намуна Тоза',licenseUntil:far,passportUntil:far};
   const F=(id,v,x)=>{D.fines[id]={vehicle:v,date:calAdd(today,-6),amount:400000,paid:false,...x}};
   F('f1','fine',{driver:'dr'});F('f2','both',{});F('f3','both',{date:calAdd(today,-20),amount:100000});F('f4','paid',{paid:true});F('f5','clean',{void:true});
   D.rentals.r1={vehicle:'fine',driver:'dr',tenant:'Намуна Ҳайдовчи',from:calAdd(today,-9),daily:300000};D.rentals.r2={vehicle:'d3',driver:'ok',tenant:'Намуна Тоза',from:calAdd(today,-9),daily:300000};
   document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true},DATA);

  // Рўйхат
  await go('vehicles');
  const G=await ev(()=>[...document.querySelectorAll('.rp-listing')].map(t=>[t.querySelector('[data-vopen]').dataset.vopen,['.nf:not(.st)','.ns','.nef'].map(s=>+!!t.querySelector(s)).join('')]));
  const M=Object.fromEntries(G);
  ok(G.length===9&&G[0][0]==='gone'&&G[1][0]==='both'&&G[2][0]==='d3'&&G.slice(-2).every(x=>['clean','paid'].includes(x[0])),'шошилинчи тепада, тозаси пастда: '+G.map(x=>x[0]));
  ok(await ev(()=>CARF[0]==='gone'&&document.querySelector('.fleet .k1s [data-vopen]').dataset.vopen==='gone'),'катта расмлар ва ёнга суриш ҳам шу тартибда');
  ok(M.d15==='100'&&M.d16==='000'&&M.d4==='100'&&M.d3==='110'&&M.gone==='110','рамка 15 кундан милтиллайди, ёзув 3 кундан ва муддати ўтганда '+JSON.stringify(M));
  ok(M.fine==='001'&&M.both==='111'&&M.paid==='000'&&M.clean==='000','жарима белгиси фақат тўланмаган жаримада (тўлангани ва бекор қилингани йўқ)');
  ok(await ev(()=>[...document.querySelectorAll('.rp-listing,.fleet>.k1s')].every(t=>t.querySelectorAll(':scope>.nf').length===1)),'ҳар бир карточкада битта неон чекка');
  ok(await ev(()=>{const q=id=>document.querySelector('.rp-listing [data-vopen='+id+']').closest('.rp-listing').querySelector('.nf').className;return q('clean')==='nf st n-g'&&q('paid')==='nf st n-g'&&q('d16')==='nf st n-y'&&/nf st n-/.test(q('fine'))&&getComputedStyle(document.querySelector('.nf.st i')).animationName==='none'}),'муаммоси йўғида яшил неон тинч ёниб туради');
  ok(await ev(()=>/Суғурта: 3 кун/.test(document.querySelectorAll('.rp-listing')[2].querySelector('.ns').textContent)&&/Ишончнома тугаган/.test(document.querySelector('.rp-listing .ns').textContent)),'неон ёзув ҳужжат номини айтади');
  ok(await ev(()=>{const t=document.querySelectorAll('.rp-listing')[1].querySelector('.nef').textContent,f=carUrg&&['f2','f3'].map(i=>num(fineNow(D.fines[i]).pay)+' сўм');return f.some(x=>t.includes(x))}),'жарима суммаси илова ҳисобидан (fineNow)');
  ok(await ev(()=>!document.querySelector('.fxg,.fxsw,[data-fxg]')&&!/Рангли тўр/.test(app.innerText)),'рангли тўр йўқ');
  ok(await ev(()=>{const c=[...document.querySelectorAll('.rp-listing')].map(e=>getComputedStyle(e).backgroundColor);return new Set(c).size===1}),'карточкаларнинг фони бир хил, фақат чеккаси рангли');
  ok(await ev(()=>[...document.querySelectorAll('.ne')].filter(t=>t.querySelector('.nf:not(.st)')&&t.getBoundingClientRect().top>950).every(t=>t.classList.contains('noff'))),'экрандан ташқаридагиси милтилламайди');
  await ev(()=>render());ok(await ev(()=>[...document.querySelectorAll('.rp-listing')].every(t=>t.querySelectorAll('.nf').length===1)),'саҳифа янгиланса ҳам чекка битта');
  await p.tap('.rp-listing [data-vopen=both]');await w(700);ok(await ev(()=>vsel==='both'),'босилса машина карточкаси очилади');

  // Машина карточкаси
  await ev(()=>{vsel='both';render()});await w(500);
  ok(await ev(()=>!document.querySelector('.cv-hero .fxl.bl')===!document.querySelector('.cv-hero img.cv-img')),'расми бор машинада фара ёнади, расмсизида хато йўқ');
  const back=()=>ev(()=>document.querySelector('.cv-hero,.dhero').classList.contains('bk')),H=()=>ev(()=>document.querySelector('.cv-hero,.dhero').offsetHeight);
  const h0=await H();await p.tap('.cv-hero .cv-img');await w(700);
  ok(await back()&&h0<300&&await H()===h0,'машина: битта босишда айланади, баландлиги ўзгармайди ('+h0+'px)');
  ok(await ev(()=>{const t=document.querySelector('.fxbk').innerText,F=list('fines').filter(x=>x.vehicle==='both');return t.includes('Жарима 2 та, '+num(F.reduce((s,x)=>s+fineNow(x).pay,0))+' сўм')&&/Суғурта\s*2 кун/.test(t)&&/Кунига\s*300\s000/.test(t)}),'орқасида нарх, ҳужжат ва икки жариманинг жами');
  await ev(()=>render());await w(400);ok(await back(),'саҳифа янгиланса ҳам орқаси туради');
  await p.tap('.fxbk .bi:nth-child(1)');await w(700);ok(!await back(),'яна босилса олди қайтади');
  await p.tap('.fxtn');await w(700);await p.tap('.fxbk .bi.r');await w(500);ok(await ev(()=>!!document.querySelector('[name=insuranceUntil]')),'муддати яқин ҳужжат босилса янги сана ёзилади');

  // Ўзи кичраяди
  await go('vehicles','fine');await p.tap('.fxtn');await w(700);await ev(()=>scrollTo(0,600));await w(700);
  const slim=await ev(()=>{const h=document.querySelector('.cv-hero'),b=h.querySelector('.fxpy'),r=b.getBoundingClientRect();return{slim:h.classList.contains('slim'),front:!h.classList.contains('bk'),top:r.top>=0&&r.bottom<70&&r.right<=390,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b}});
  ok(Object.values(slim).every(Boolean),'сурилганда ингичка қатор, «Пул олиш» босиладиган жойда '+JSON.stringify(slim));
  await p.tap('.fxpy');await w(800);ok(await ev(()=>!!document.querySelector('form[data-k=carpay]')),'«Пул олиш» формани очади');

  // Сурилган ҳолда маълумот янгиланса (илова ўзи қайта чизади), саҳифа жойидан силжимайди
  for(const s of [['vehicles','fine'],['drivers','','dr']]){await go(...s);const y=[];await ev(()=>scrollTo(0,150));await w(400);
   for(let i=0;i<4;i++){y.push(await ev(()=>Math.round(scrollY)));await ev(()=>render());await w(200)}
   ok(y[0]>0&&y.every(v=>v===y[0])&&await ev(()=>Math.round(scrollY))===y[0],s[0]+': қайта чизилганда саҳифа силжимайди '+y)}

  // Тангалар: фақат янги кирим сақлангандан кейин бир марта
  await ev(()=>{window.KK=0;new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.id==='fxk')KK++}))).observe(document.body,{childList:true})});
  const kk=async(f)=>{await ev(f);await w(250);return ev(()=>KK)};
  ok(await kk(()=>save('ops','t1',{kind:'in',type:'Автомобиль ижараси',rental:'r1',amount:300000,date:today}))===1,'янги киримда танга бир марта');
  ok(await kk(async()=>{await save('ops','t1',{...D.ops.t1,note:'т'});await save('ops','t1',{...D.ops.t1,void:true});await save('ops','t2',{kind:'out',type:'Ювиш',amount:1000,date:today})})===1,'таҳрир, бекор қилиш ва харажатда танга йўқ');
  ok(await kk(async()=>{await save('drivers','z1',{name:'Намуна'})})===1,'пулга алоқасиз ёзувда танга йўқ');
  ok(await kk(async()=>{const was=db,no=()=>Promise.reject(Error('алоқа йўқ'));db={collection:()=>({doc:()=>({set:no,create:no})})};try{await saveNew('ops','t3',{kind:'in',amount:5,date:today})}catch{}db=was})===1,'база сақламаса танга чиқмайди');
  ok(await kk(()=>saveNew('ops','t4',{kind:'in',type:'Ижара',contract:'k',property:'p',usd:450,amount:5400000,date:today}))===2&&await ev(()=>/\$450/.test(document.querySelector('#fxt').textContent.replace(/\s/g,''))),'квартира тўловида ҳам танга, суммаси долларда');
  ok(await ev(()=>D.ops.t1.amount===300000&&!('fx' in D.ops.t1)),'ёзувнинг ўзи ўзгармайди');
  await go('menu');await p.tap('[data-fxsnd]');ok(await ev(()=>localStorage.getItem('rp-snd')==='0'&&document.querySelector('[data-fxsnd]').getAttribute('aria-pressed')==='false'),'танга овози ўчирилади');

  // Ҳайдовчи карточкаси
  await go('drivers','','dr');
  ok(await ev(()=>{const h=document.querySelector('.dhero');return!!h.querySelector('.nf')&&/Гувоҳнома: 2 кун/.test(h.querySelector('.ns').textContent)&&!!h.querySelector('.nr')}),'ҳайдовчида ҳам рамка, ёзув ва радар');
  const h1=await H();await p.tap('.dhero h1');await w(700);
  ok(await back()&&h1<300&&await H()===h1,'ҳайдовчи: битта босишда айланади ('+h1+'px)');
  ok(await ev(()=>{const t=document.querySelector('.dhero .fxbk').innerText,b=drvBal({...D.drivers.dr,id:'dr'});return b.bal<0&&t.includes(num(-b.bal))&&t.includes(dDays(b)+' кун')&&/Кунига\s*300\s000/.test(t)&&/Паспорт\s*200 кун/.test(t)&&/Жарима: ҳозир/.test(t)}),'орқасидаги қарз иловадаги билан бир хил (drvBal)');
  await p.tap('.fxtn');await w(700);ok(!await back(),'ҳайдовчи: яна босилса олди қайтади');
  await p.tap('.dhero-r');await w(700);ok(await ev(()=>page==='vehicles'&&vsel==='fine'),'машина расми босилса айланмайди, машинаси очилади');
  await p.tap('.cv-hero .cv-dname');await w(700);ok(await ev(()=>page==='drivers'&&dsel==='dr'),'исм босилса айланмайди, ҳайдовчиси очилади');
  await go('drivers','','ok');ok(await ev(()=>{const h=document.querySelector('.dhero');return h.classList.contains('fxc')&&!h.querySelector('.nf,.ns,.nr')}),'муаммоси йўқ ҳайдовчида неон йўқ');

  // Фақат кўрадиган ходим
  await ev(()=>document.documentElement.classList.add('ro'));await go('vehicles','both');await p.tap('.fxtn');await w(700);
  ok(await ev(()=>!document.querySelector('.fxbk [data-edit]')&&/Суғурта/.test(document.querySelector('.fxbk').innerText)&&!document.querySelector('.fxpy').offsetWidth),'фақат кўрадиган ходимда ёзиш тугмаси йўқ, маълумот бор');
  await ev(()=>document.documentElement.classList.remove('ro'));

  // Телефон кенгликлари, ҳаракатсиз ҳолат
  for(const W of [320,360,430])for(const th of ['light','dark']){await p.setViewportSize({width:W,height:800});await ev(t=>{document.documentElement.dataset.theme=t},th);
   for(const s of [['vehicles'],['vehicles','both'],['vehicles','fine'],['drivers','','dr']]){await go(...s);
    assert(await ev(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.fxbk .bi')].every(e=>e.scrollWidth<=e.clientWidth+1)&&[...document.querySelectorAll('.cv-hero,.dhero')].every(h=>h.querySelector('.fxbk').offsetHeight<=h.clientHeight+1)),W+' '+th+' '+s.join('/')+' сиғади')}}
  ok(true,'320, 360, 430: кундузги ва тунги режимда ҳаммаси сиғади');
  await p.emulateMedia({reducedMotion:'reduce'});await go('vehicles','both');
  ok(await ev(()=>!document.getAnimations().some(a=>/^(nf|ns|nr)-/.test(a.animationName||''))),'ҳаракат ўчирилса милтилламайди');await p.tap('.fxtn');await w(80);ok(await back(),'ҳаракатсиз ҳам айланади');
  assert.deepEqual(errors,[]);console.log('Карточкалар: ҳаммаси жойида');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
