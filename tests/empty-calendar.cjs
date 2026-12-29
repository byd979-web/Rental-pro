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
 for(const mode of [false,true]){
  const r=await p.evaluate(off=>{
    RPR.off=off;D.rentals={};D.history={repair:{vehicle:'c0',type:'Уста / таъмир',date:today}};
    vsel='c0';OPEN.cvcal=true;calD.c0=today;render();
    const day=document.querySelector('[data-calday="c0|'+today+'"]');
    return [day?.title,document.querySelectorAll('#cvcal').length,document.querySelectorAll('#cvcal [data-calday].due').length,document.querySelector('#cvcal .dayp')?.innerText,document.querySelectorAll('#cvcal [name="amount"]').length];
  },mode);
  assert.match(r[0],/таъмир/);assert.equal(r[1],1);assert.equal(r[2],0);assert.equal(r[4],0);
  await p.evaluate(()=>{D.history={};render()});
  assert(!await p.evaluate(()=>document.querySelector('[data-calday="c0|'+today+'"]').title.includes('таъмир')));
 }
 assert.deepEqual(errors,[]);console.log('OK empty calendar');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
