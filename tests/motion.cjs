const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch();
 const size={width:390,height:800};
 const ctx=await browser.newContext({viewport:size,reducedMotion:'no-preference',serviceWorkers:'block',recordVideo:{dir:'motion-preview',size}});
 try{
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
  return r.fulfill({path:file});
 });
 await p.goto('http://rental.test/index.html');
 await p.evaluate(()=>{
  for(const k of Object.keys(D))D[k]={};
  D.vehicles.demo={name:'BYD Song',plate:'01 A 000 AA',year:'2025',status:'Бўш'};
  D.drivers.sample={name:'Демо Ҳайдовчи'};
  D.rentals.test={vehicle:'demo',driver:'sample',tenant:'Демо Ҳайдовчи',from:today,to:day(30),daily:0,total:0};
  VDISP['01A000AA']='car979.jpg';
  document.documentElement.classList.add('authed');
  document.documentElement.dataset.theme='dark';
  PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};
  document.querySelector('#msg').textContent='';
  ready=true;page='home';render();
  document.addEventListener('pointerdown',e=>{
   const dot=document.createElement('div');
   dot.style.cssText='position:fixed;z-index:9999;pointer-events:none;width:38px;height:38px;background:#d4aa4855;border:2px solid #D4AA48;border-radius:50%;left:'+(e.clientX-19)+'px;top:'+(e.clientY-19)+'px';
   document.body.append(dot);
   dot.animate([{transform:'scale(.5)'},{opacity:0,transform:'scale(1.6)'}],{duration:410}).onfinish=()=>dot.remove();
  });
 });
 const beat=ms=>p.waitForTimeout(ms);
 const tap=sel=>p.locator(sel).first().click({timeout:3500});
 const flight=async()=>{
  await p.waitForFunction(()=>document.querySelector('img.rp-flight')?.getAnimations().length,null,{timeout:1800});
  const moving=await p.evaluate(async()=>{
   const ghost=document.querySelector('img.rp-flight');
   if(!ghost)return false;
   const a=ghost.getBoundingClientRect();
   await new Promise(r=>setTimeout(r,90));
   const b=ghost.getBoundingClientRect();
   return Math.abs(a.y-b.y)+Math.abs(a.width-b.width)>2;
  });
  assert(moving,'photo actually changes position or size');
  await beat(900);
  assert.equal(await p.locator('.rp-flight,.rp-inflight').count(),0);
 };
 await beat(780);
 await tap('[data-hmv="car"]');await beat(920);
 await tap('.nh-t[data-p="carlist"]');
 await beat(650);
 await p.goBack();await beat(600);
 await tap('[data-hmv="all"]');await beat(760);
 await tap('.rp-links [data-p="vehicles"]');
 await p.locator('.fleet .rp-open img').first().evaluate(img=>img.decode());
 await beat(900);
 await tap('.fleet .rp-open');await flight();
 await p.goBack();await flight();
 await tap('.fleet .rp-avatar');
 await p.waitForFunction(()=>document.querySelector('.dhero')?.getAnimations().some(a=>a.effect.getTiming().duration===410),null,{timeout:1800});
 await beat(980);
 await p.goBack();await beat(790);
 await p.emulateMedia({reducedMotion:'reduce'});
 await tap('.fleet .rp-open');await beat(80);
 assert.equal(await p.locator('.rp-flight,.rp-inflight').count(),0);
 assert(await p.evaluate(()=>rpReduce()&&!document.querySelector('.cv-hero').getAnimations().length));
 assert.deepEqual(errors,[]);
 console.log('Car photo forward and back, driver, motion cleanup, reduced motion passed');
 }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
