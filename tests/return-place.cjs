// Local fixtures only, no external traffic. 1-қисм: очиш ва бекор қилиш. 2-қисм: сақлаш (сохта база).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 p.setDefaultTimeout(3000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',route=>{
   const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort();
   return route.fulfill({path:file});
 });
 const target=process.env.RP_NAV_TEST||'index.html';
 await p.addInitScript(()=>{window.__backEvent={show:0,hide:0};window.Telegram={WebApp:{initData:'',BackButton:{show(){window.__backEvent.show++},hide(){window.__backEvent.hide++},onClick(f){window.__navBack=f}}}}});
 await p.goto('http://rental.test/'+target);
 if(process.env.RP_NAV_EXPECT)assert.equal(await p.evaluate(()=>document.documentElement.dataset.navigation),process.env.RP_NAV_EXPECT,'navigation controller selected');
 await p.evaluate(()=>{
   for(const k in D)D[k]={};
   D.vehicles.c0={name:'Demo',plate:'01 A 101 AA'};
   D.drivers.d0={name:'Demo Driver'};
   D.rentals.r0={vehicle:'c0',driver:'d0',tenant:'Demo Driver',from:today,daily:300000,offDays:0};
   document.documentElement.classList.add('authed');
   PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};
   document.querySelector('#msg').textContent='';
   ready=true;base='';page='vehicles';vsel='';edit=null;OPEN.caradd=false;render();
   
 });
 await p.evaluate(()=>{
  for(let i=1;i<24;i++)D.vehicles['c'+i]={name:'Demo '+i,plate:'01 A '+(101+i)+' AA'};
  render();
 });
 const list=p.locator('.fleet.k1sw');
 assert.equal(await list.locator('.k1s:not([data-loop]) .rp-open').count(),24);
 const key=await p.evaluate(()=>{
  const w=document.querySelector('.fleet.k1sw');
  restoreFleet([...w.querySelectorAll('.k1s:not([data-loop]) .rp-open')].pop().dataset.vopen);AUD.f='ops';calM.c0='2025-07';OPEN.cost=true;
  return fleetPosition();
 });
 assert(key);
 await p.evaluate(()=>render());
 assert.equal(await p.evaluate(()=>fleetPosition()),key);
 await list.locator('.k1s:not([data-loop]) .rp-open').last().tap();
 assert.equal(await p.evaluate(()=>vsel),key);
 assert(await p.evaluate(()=>typeof window.__navBack==='function'&&window.__backEvent.show>0),'Telegram back button registered and visible');
 await p.evaluate(()=>{calM.c0='2026-08';AUD.f='all';OPEN.cost=false;window.__navBack()});
 await p.waitForFunction(()=>!vsel&&page==='vehicles');
 assert.deepEqual(await p.evaluate(()=>[fleetPosition(),AUD.f,calM.c0,OPEN.cost]),[key,'ops','2025-07',true]);
 const pencil=p.locator('.rp-listing .rp-edit').nth(10);
 await pencil.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
 const y=await p.evaluate(()=>scrollY);
 await pencil.tap();
 await p.locator('form[data-k=vehicles] [data-cancel]').tap();
 assert(await p.evaluate(y=>Math.abs(y-scrollY)<6,y),'scroll position on cancel');
 assert.equal(await p.evaluate(()=>fleetPosition()),key);
 // «Сақлаш»дан кейин ҳам ўша машина, фильтр, ой ва рўйхатдаги жой; ёзув бир марта кетади
 await p.evaluate(()=>{window.writes=[];document.addEventListener('submit',e=>{window.submits=(window.submits||0)+1},true);const w=async(...a)=>{writes.push(1);if(window.offline)throw Error('offline')};db={collection:()=>({doc:()=>({set:w})}),setMany:w}});
 const place=()=>p.evaluate(()=>[page,vsel,dsel,scrollY,fleetPosition(),AUD.f,calM.c0,LF.car,q]);
 const near=(a,b,why)=>{assert(Math.abs(a[3]-b[3])<6,why+' scrollY '+a[3]+' '+b[3]);a=[...a];b=[...b];a[3]=b[3]=0;assert.deepEqual(a,b,why)};
 await p.evaluate(()=>{for(const k in D.vehicles)D.vehicles[k].price=300000;LF.car='free';render()});
 await pencil.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
 const was=await place();
 await pencil.tap();await p.evaluate(()=>{calM.c0='2024-01';scrollTo(0,0)});
 const form=p.locator('form[data-k=vehicles]');await form.locator('[name=year]').fill('2021');
 assert(await form.evaluate(f=>f.checkValidity()));await p.evaluate(()=>{window.offline=true});await form.evaluate(f=>f.requestSubmit());await p.waitForTimeout(200);
 assert.equal(await form.locator('[name=year]').inputValue(),'2021','узилишда ёзилгани қолади');
 await p.evaluate(()=>{window.offline=false;window.writes=[]});await form.evaluate(f=>{f.requestSubmit();f.requestSubmit()});await p.waitForTimeout(400);
 near(await place(),was,'сақлаш');assert.equal(await p.evaluate(()=>writes.length),1);
 assert.equal(await p.evaluate(()=>Object.values(D.vehicles).filter(v=>v.year==='2021').length),1);
 // Ҳайдовчи карточкасидан очилган шакл ўша карточкага қайтади
 await p.evaluate(()=>{LF.car='all';page='drivers';vsel='';dsel='d0';render()});
 const ed=p.locator('#app [data-edit^="drivers:"]').first();assert(await ed.count());{await ed.evaluate(e=>e.click());await p.locator('form[data-k=drivers] [data-cancel]').evaluate(e=>e.click());assert.deepEqual(await p.evaluate(()=>[page,dsel]),['drivers','d0'])}
 assert.deepEqual(errors,[]);console.log('OK return, refresh and cancel');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
