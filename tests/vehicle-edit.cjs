// v368: retained pre-compact card compatibility regression; default layout tested by car-card-v368.cjs.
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
 await p.goto('http://rental.test/index.html?carcard=0');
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
 console.log('OK: edit and cancel',count);
 // 2-қисм: сақлаш. Янги саҳифа, база ўрнида сохта ёзувчи.
 await p.goto('http://rental.test/index.html?carcard=0');
 await p.evaluate(()=>{
   const add=n=>calAdd(today,n);for(const k in D)D[k]={};
   D.vehicles.c0={name:'Demo <A>',plate:'01 A 101 AA',year:'2023',color:'Қора',owner:'Эга',mileage:5000,price:300000,status:'Ижарада',buyPrice:150000000,buyUsd:12000,seller:'Сотувчи "А"',sellerPhone:'+998 90 000 00 00',buyDate:add(-60),buyKm:'10',vin:'TESTVIN',techpass:'AAA',insuranceUntil:add(40),oilKm:'9000',note:'сақлансин'};
   D.vehicles.c1={name:'Demo B',plate:'01 A 102 AA',year:'2022',price:250000,status:'Бўш'};
   D.drivers.d0={name:'Demo Driver',phone:'+998 90 111 11 11'};
   D.rentals.r0={vehicle:'c0',driver:'d0',tenant:'Demo Driver',phone:'+998 90 111 11 11',from:add(-10),daily:300000,offDays:0,offDates:[add(-3)],prices:[{from:add(5),daily:250000,by:'x',ts:1}],depositUsd:100,contractUntil:add(20)};
   D.ops.o1={kind:'in',type:'Автомобиль ижараси',rental:'r0',vehicle:'c0',amount:300000,date:add(-9)};
   document.documentElement.classList.add('authed');
   PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};
   window.T={calls:0,fail:false,wait:0};const w=async()=>{T.calls++;if(T.wait)await new Promise(r=>setTimeout(r,T.wait));if(T.fail)throw Error('off')};
   db={collection:()=>({doc:()=>({set:w})}),setMany:w};
   ready=true;base='';page='vehicles';edit=null;vsel='';OPEN.caradd=false;render();
 });
 const doc=(c,i)=>p.evaluate(([c,i])=>JSON.parse(JSON.stringify(D[c][i])),[c,i]);
 const show=v=>p.evaluate(v=>{page='vehicles';edit=null;SECT={v:'all',d:'all'};vsel=v;render()},v);
 const F=p.locator('form[data-k="vehicles"]'),field=n=>F.locator('[name="'+n+'"]'),flt=()=>p.evaluate(()=>document.getElementById('flt')?.textContent||'');
 const openCost=async v=>{await show(v);await p.locator('.sec-bar [data-sect=buy]').first().tap();const d=p.locator('[data-keep=cost]').first();if(!await d.evaluate(x=>x.open))await d.locator('summary').first().tap();await d.locator('[data-edit="vehicles:'+v+'"]').first().tap();assert(await F.evaluate(f=>f.checkVisibility()),'form visible '+v)};
 const v0=await doc('vehicles','c0'),r0=await doc('rentals','r0'),o0=await doc('ops','o1');
 await openCost('c0');
 assert.equal(await p.evaluate(()=>edit.id),'c0');
 await p.waitForFunction(()=>document.activeElement?.name==='buyPrice');
 {const box=await field('buyPrice').boundingBox();assert(box.y>=0&&box.y<844,'price field on screen')}
 const diff=await p.evaluate(()=>[...document.querySelector('form[data-k="vehicles"]').elements].filter(e=>e.name&&e.type!=='file'&&e.value!==String(D.vehicles.c0[e.name]??'')).map(e=>e.name+'='+e.value));
 assert.deepEqual(diff,[],'all previous values are shown');
 await field('buyPrice').fill('999');await F.locator('[data-cancel]').tap();
 assert.deepEqual(await doc('vehicles','c0'),v0,'cancel keeps the car');assert.equal(await p.evaluate(()=>vsel+T.calls),'c00');
 await openCost('c0');assert.equal(await field('buyPrice').inputValue(),'150000000','cancelled text is gone');
 await field('buyPrice').fill('175000000');await F.locator('button.p').tap();await p.waitForFunction(()=>!edit);
 {const n=await doc('vehicles','c0'),ch=Object.keys({...v0,...n}).filter(k=>String(v0[k]??'')!==String(n[k]??'')&&!['lastBy','lastAt'].includes(k));assert.deepEqual(ch,['buyPrice']);assert.equal(+n.buyPrice,175000000)}
 assert.deepEqual([await doc('rentals','r0'),await doc('ops','o1')],[r0,o0],'rent and money untouched');
 assert.equal(await p.evaluate(()=>vsel+T.calls),'c01');assert.match(await flt(),/Сақланди/);
 assert.equal(await p.evaluate(()=>{vsel='';render();return document.querySelector('details[data-keep=caradd]').open}),false,'add block closed again');
 // «Сотиб олиш» блокидаги «Таҳрирлаш» ҳам нарх майдонида очилади
 await show('c0');await p.locator('.sec-bar [data-sect=buy]').first().tap();{const d=p.locator('details[data-keep=buy]').first();if(!await d.evaluate(x=>x.open))await d.locator('summary').first().tap();await d.locator('[data-edit="vehicles:c0"]').first().tap()}
 await p.waitForFunction(()=>document.activeElement?.name==='buyPrice');await F.locator('[data-cancel]').tap();
 // нархи йўқ машина: интернет узилса ёзилгани қолади, қайта босилса бир марта сақланади
 await openCost('c1');await field('buyPrice').fill('90000000');await field('buyUsd').fill('7000');
 await p.evaluate(()=>{T.calls=0;T.fail=true});await F.locator('button.p').tap();await p.waitForFunction(()=>/Сақланмади/.test(document.getElementById('flt')?.textContent||''));
 assert(await F.evaluate(f=>f.checkVisibility()));assert.equal(await field('buyPrice').inputValue(),'90000000');assert.equal((await doc('vehicles','c1')).buyPrice,undefined);
 await p.evaluate(()=>{T.calls=0;T.fail=false;T.wait=250;const f=document.querySelector('form[data-k="vehicles"]');f.requestSubmit();f.requestSubmit()});await p.waitForFunction(()=>!edit);
 assert.equal(await p.evaluate(()=>T.calls),1,'double press writes once');assert.equal(+(await doc('vehicles','c1')).buyPrice,90000000);
 // манфий нарх сақланмайди
 await openCost('c1');await field('buyPrice').fill('-5');await p.evaluate(()=>{T.calls=0;T.wait=0});await F.locator('button.p').tap();await p.waitForTimeout(150);
 assert.equal(await p.evaluate(()=>T.calls),0);await F.locator('[data-cancel]').tap();
 // ижара: шартнома санаси сақланади, нарх рўйхати ва дам кунлари қолади
 await show('c0');await p.locator('#app [data-edit="rentals:r0"]:visible').first().tap();
 const G=p.locator('form[data-k="rentals"]'),nd=await p.evaluate(()=>calAdd(today,50));assert(await G.evaluate(f=>f.checkVisibility()));
 await G.locator('[name="contractUntil"]').fill(nd);await G.locator('button.p').tap();await p.waitForFunction(()=>!edit);
 {const n=await doc('rentals','r0');assert.equal(n.contractUntil,nd);for(const k of['prices','offDates','from','driver','vehicle','tenant','phone'])assert.deepEqual(n[k],r0[k],k);assert.equal(+n.daily,r0.daily)}
 assert.equal(await p.evaluate(()=>vsel),'c0');
 assert.deepEqual(errors,[]);
 console.log('OK: save, retry, double press, rental');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
