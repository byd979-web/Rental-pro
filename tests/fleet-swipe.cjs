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
 const swipe=async dx=>list.evaluate((el,dx)=>{
  const touch=(type,x)=>{const t=new Touch({identifier:1,target:el,clientX:x,clientY:120});
   el.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}))};
  touch('touchstart',150);touch('touchend',150+dx);
 },dx);
 const at=()=>list.evaluate(w=>w.scrollLeft<=1?'first':w.scrollLeft+w.clientWidth>=w.scrollWidth-1?'last':'middle');
 for(const width of [320,360,390,430]){
  await p.setViewportSize({width,height:844});
  await list.evaluate(w=>w.scrollTo({left:0,behavior:'instant'}));
  await swipe(15);assert.equal(await at(),'first');
  await swipe(95);assert.equal(await at(),'last');
  await swipe(-95);assert.equal(await at(),'first');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 assert.deepEqual(errors,[]);console.log('OK: 24 cars, both edges, four widths');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
