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
 // Очиқ туради, ёпилса ёпиқлиги эсда қолади; карточканинг энг пастида; ҳайдовчи алмашса ҳам эски кунлар қолади
 const r=await p.evaluate(async()=>{RPR.off=false;delete OPEN.cvcal;calD.c0='';const m=today.slice(0,7);
  D.drivers.d1={name:'Second'};D.rentals={a:{vehicle:'c0',driver:'d0',tenant:'Demo Driver',from:calAdd(today,-40),end:calAdd(today,-20),daily:300000,offDays:0},b:{vehicle:'c0',driver:'d1',tenant:'Second',from:calAdd(today,-10),daily:300000,offDays:0,offDates:[calAdd(today,-3)]}};
  D.ops={x:{kind:'in',type:'Автомобиль ижараси',rental:'a',vehicle:'c0',amount:300000,date:calAdd(today,-40)}};
  const day=d=>{calM.c0=d.slice(0,7);render();const b=document.querySelector('[data-calday="c0|'+d+'"]');return b?b.className+' | '+b.title:''};
  const old=day(calAdd(today,-40)),off=day(calAdd(today,-3)),due=day(calAdd(today,-5));calM.c0=m;render();
  const c=document.querySelector('#cvcal'),open=c.open,cv=[...document.querySelector('.cv').children].filter(e=>e.getClientRects().length),last=cv.at(-1)===c||cv.at(-1).contains(c);
  SECT.v='';render();const c0=document.querySelector('#cvcal'),free=!c0.dataset.sec&&!c0.classList.contains('sec-off')&&c0.getClientRects().length>0;if(!free)throw Error('бўлим танланмаганда календарь кўринмайди');
  c0.open=false;await new Promise(r=>setTimeout(r,60));render();return{old,off,due,open,last,closed:!document.querySelector('#cvcal').open,n:document.querySelectorAll('#cvcal .calnav').length}});
 assert.match(r.old,/paid.*Demo Driver/);assert.match(r.off,/off.*Second/);assert.match(r.due,/due.*Second/);assert(r.open&&r.last&&r.closed,JSON.stringify(r));assert.equal(r.n,1);
 assert.deepEqual(errors,[]);console.log('OK empty calendar');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
