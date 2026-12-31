// v368: exact old car images and data; all new sections use existing records.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js');
(async()=>{const browser=await chromium.launch();try{
 for(const W of [320,360,412,430,1280]){
 const p=await browser.newPage({viewport:{width:W,height:760},hasTouch:W<700,isMobile:W<700,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html');
 await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='vehicles';
 const r=list('rentals').find(x=>assignedNow(x)&&D.vehicles[x.vehicle]&&D.drivers[x.driver]);const v=D.vehicles[r.vehicle],d=calAdd(today,-1);window.TVID=r.vehicle;window.TDAY=d;
 v.plate='01 A 188 UB';v.proxyUntil=calAdd(today,-1);D.permits={oldproxy:{driver:r.driver,vehicle:r.vehicle,kind:'proxy',until:calAdd(today,-1),set:calAdd(today,-15)},newproxy:{driver:r.driver,vehicle:r.vehicle,kind:'proxy',until:calAdd(today,90),set:calAdd(today,-1)},foreignproxy:{driver:'other-driver',vehicle:r.vehicle,kind:'proxy',until:calAdd(today,160),set:today}};v.licenseUntil=calAdd(today,85);v.insuranceUntil=calAdd(today,24);v.tintUntil=calAdd(today,75);v.buyUsd=19600;v.buyPrice=245000000;v.buyDate='2024-09-10';v.seller='Synthetic Seller';v.gpsLat=41.3111;v.gpsLon=69.2797;v.gpsTime=new Date().toISOString();v.kmLog={[today]:42,[d]:118};v.mileage=61000;v.odoDate='';v.odoKm=0;v.oilLastKm=50000;v.oilKm=60000;v.oilLastDate=calAdd(today,-8);v.oilDate=calAdd(today,-1);
 D.settings['rate-'+v.buyDate]={rate:12500};D.ops={};D.ops.tpay={kind:'in',rental:r.id,vehicle:r.vehicle,type:'Ижара',amount:300000,date:d,method:'Банк картаси',note:'Synthetic payment'};D.ops.tex={kind:'out',vehicle:r.vehicle,type:'Ёқилғи',amount:85000,date:d,method:'Нақд',note:'Synthetic expense'};D.ops.tcap={kind:'out',vehicle:r.vehicle,type:'Нотариус',amount:5400000,date:v.buyDate,capex:true,note:'Synthetic registration'};D.history={ho:{vehicle:r.vehicle,type:'Мой алмаштириш',date:v.oilLastDate,mileage:50000,cost:450000,note:'Synthetic oil service',op:'o1'}};D.ops.o1={kind:'out',vehicle:r.vehicle,type:'Мой алмаштириш',amount:450000,date:v.oilLastDate,hist:'ho',note:'Synthetic oil receipt'};D.ops.o2={kind:'out',vehicle:'other',type:'Мой алмаштириш',amount:999999,date:v.oilLastDate};D.ops.o3={kind:'out',vehicle:r.vehicle,type:'Мой алмаштириш',amount:888888,date:v.oilLastDate,void:true};D.fines={tf:{vehicle:r.vehicle,driver:r.driver,date:d,amount:412000,place:'Тезликни ошириш',paid:false}};vsel=r.vehicle;calM[vsel]=d.slice(0,7);render();window.before=JSON.stringify({v:D.vehicles,r:D.rentals,o:D.ops,f:D.fines,d:D.documents,h:D.history,p:D.permits});
 },DATA);await p.waitForTimeout(300);

 await p.evaluate(()=>{document.documentElement.dataset.theme='light';scrollTo(0,0)});await p.waitForTimeout(300);

 const assertLayout=async(theme,fine)=>{
 await p.evaluate(([theme,fine])=>{document.documentElement.dataset.theme=theme;D.fines.tf.paid=!fine;render();scrollTo(0,0)},[theme,fine]);await p.waitForTimeout(250);
 const m=await p.evaluate(()=>{const b=e=>e.getBoundingClientRect(),hero=document.querySelector('.cv-hero'),moons=[...hero.querySelectorAll('.rp-cv-moon')],fine=hero.querySelector('.cv-fine'),img=hero.querySelector('.cv-img'),a=[...document.querySelectorAll('.cv-acts .cv-a')].slice(0,3),fit=e=>{const r=b(e),h=b(hero);return r.left>=h.left&&r.right<=h.right+1&&r.bottom<=h.bottom+1&&e.scrollWidth<=e.clientWidth+1};const contrast=(el,btn)=>{const lum=s=>{const a=s.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{const y=x/255;return y<=.04045?y/12.92:((y+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};const c=lum(getComputedStyle(el).color),bg=lum(getComputedStyle(btn).backgroundColor);return(Math.max(c,bg)+.05)/(Math.min(c,bg)+.05)};return {hero:b(hero).height,moon:moons.length,fit:moons.every(e=>fit(e)&&[...e.querySelectorAll('b,small,i')].every(x=>fit(x))),aligned:moons.every(e=>Math.abs(b(e).top-b(moons[0]).top)<1),fine:!!fine,above:!fine||b(fine).bottom<=b(img).top,contrast:themeNotDarkFine(),actions:a.every(e=>b(e).bottom<=b(document.querySelector('#nav')).top+1),over:document.documentElement.scrollWidth>document.documentElement.clientWidth};function themeNotDarkFine(){return fine&&document.documentElement.dataset.theme==='light'?Math.min(...moons.flatMap(e=>[...e.querySelectorAll('b,small,i')].map(x=>contrast(x,e)))):null}});
 assert.equal(m.moon,4);assert(m.fit&&m.aligned&&m.above&&!m.over,JSON.stringify(m));assert.equal(m.fine,fine);if(m.contrast!==null)assert(m.contrast>=4.5,JSON.stringify(m));
 if(W<=430&&fine)assert(m.actions,JSON.stringify(m));console.log('layout',W,theme,fine,JSON.stringify(m));
 }
 for(const theme of ['light','dark'])for(const fine of [true,false])await assertLayout(theme,fine);
 if(W===320||W===412){
  await p.evaluate(()=>{const v=D.vehicles[TVID],r=list('rentals').find(r=>r.vehicle===TVID&&assignedNow(r));D.drivers[r.driver].name='Синов Ҳайдовчиси Узун Исмли Фамилия';v.mileage=1234567;D.fines.tf.paid=false;D.fines.tf.place='MJtK 1284-модда 1-қисм';D.fines.tf2={...D.fines.tf,id:'tf2',place:'MJtK 1284-модда 2-қисм'};render();scrollTo(0,0);});
  await p.waitForTimeout(200);
  const x=await p.evaluate(()=>{const h=document.querySelector('.cv-hero'),b=h.getBoundingClientRect();return [...h.querySelectorAll('.rp-cv-moon,.cv-fine,.cv-drv,.cv-meta')].every(e=>{const r=e.getBoundingClientRect();return r.left>=b.left&&r.right<=b.right+1&&e.scrollWidth<=e.clientWidth+1})});
  assert(x,'long driver name/mileage and multiple fine labels fit');
  assert.match(await p.locator('.cv-fine').innerText(),/2 та жарима/);
  assert.match(await p.locator('.rp-cv-finetypes').innerText(),/Тўхташ чизиғини босиш.*Қизил чироқ/s);
  console.log('long/multiple',W,'ok');
 }
 await p.close();
 }}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
