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
 await p.goto('http://rental.test/index.html');
 await p.evaluate(()=>{
   for(const k in D)D[k]={};
   D.vehicles.c0={name:'Demo',plate:'01 A 101 AA'};
   D.drivers.d0={name:'Demo Driver'};
   D.rentals.r0={vehicle:'c0',driver:'d0',tenant:'Demo Driver',from:today,daily:300000,offDays:0};
   document.documentElement.classList.add('authed');
   PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};
   document.querySelector('#msg').textContent='';
   ready=true;base='';page='vehicles';vsel='';edit=null;OPEN.caradd=false;render();
   window.submits=0;document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();window.submits++},true);
 });
 await p.evaluate(()=>{
  for(let i=1;i<24;i++)D.vehicles['c'+i]={name:'Demo '+i,plate:'01 A '+(101+i)+' AA'};
  render();
 });
 const list=p.locator('.fleet.k1sw');
 assert.equal(await list.locator('.rp-open').count(),24);
 const key=await p.evaluate(()=>{
  const w=document.querySelector('.fleet.k1sw');
  w.scrollLeft=w.scrollWidth;AUD.f='ops';calM.c0='2025-07';OPEN.cost=true;
  return fleetPosition();
 });
 assert(key);
 await p.evaluate(()=>render());
 assert.equal(await p.evaluate(()=>fleetPosition()),key);
 await list.locator('.rp-open').last().tap();
 assert.equal(await p.evaluate(()=>vsel),key);
 await p.evaluate(()=>{calM.c0='2026-08';AUD.f='all';OPEN.cost=false;history.back()});
 await p.waitForFunction(()=>!vsel&&page==='vehicles');
 assert.deepEqual(await p.evaluate(()=>[fleetPosition(),AUD.f,calM.c0,OPEN.cost]),[key,'ops','2025-07',true]);
 const pencil=p.locator('.rp-listing .rp-edit').nth(10);
 await pencil.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
 const y=await p.evaluate(()=>scrollY);
 await pencil.tap();
 await p.locator('form[data-k=vehicles] [data-cancel]').tap();
 assert(await p.evaluate(y=>Math.abs(y-scrollY)<6,y),'scroll position on cancel');
 assert.equal(await p.evaluate(()=>fleetPosition()),key);
 assert.deepEqual(errors,[]);console.log('OK return, refresh and cancel');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
