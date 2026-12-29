// Local fixtures only. No submit, no external traffic.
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
 const data=()=>p.evaluate(()=>JSON.stringify([D.vehicles,D.drivers,D.rentals,D.ops]));
 const before=await data();
 const group=p.locator('details[data-keep=caradd]');
 assert.equal(await group.evaluate(d=>d.open),false);
 let count=0;
 for(const view of ['','c0']){
   await p.evaluate(v=>{vsel=v;render()},view);
   if(view){await p.locator('.sec-bar [data-sect=buy]').first().tap();await p.locator('[data-keep=cost] summary').first().tap()}
   const buttons=p.locator('#app [data-edit="vehicles:c0"]:visible,#app [data-edit="rentals:r0"]:visible');
   const n=await buttons.count();
   assert(n>0);
   if(view)assert(await buttons.filter({hasText:'Нархни киритиш'}).count());
   for(let i=0;i<n;i++){
     const btn=buttons.nth(i),key=await btn.getAttribute('data-edit'),focus=await btn.getAttribute('data-rp-focus');
     await btn.tap();
     const form=group.locator('form[data-k="'+key.split(':')[0]+'"]');
     assert(await form.evaluate(f=>f.checkVisibility()&&!f.closest('details:not([open])')),'hidden edit '+key);
     assert.equal(await p.evaluate(()=>edit.k+':'+edit.id),key);
     if(focus)await p.waitForFunction(name=>document.activeElement.name===name,focus);
     await form.locator('[data-cancel]').tap();
     assert.equal(await p.evaluate(()=>vsel),view);
     assert.equal(await data(),before);
     count++;
   }
 }
 assert.equal(await p.evaluate(()=>window.submits),0);
 assert.deepEqual(errors,[]);
 console.log('OK: edit and cancel',count);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
