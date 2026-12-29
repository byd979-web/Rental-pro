// 14-иш: камера ёки файл ойнаси ёпилганда илова қотмасин, танланган расм эса йўқолмасин (v165).
// Сунъий маълумот ва сохта камера, ташқарига сўров йўқ.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),U='https://rental.test/index.html';
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
(async()=>{
 const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 try{
 const open=async(classic=false)=>{
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block',permissions:['camera']});
  const p=await c.newPage();p.setDefaultTimeout(5000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='https://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto(U);
  await p.evaluate(cl=>{for(const k in D)D[k]={};
   D.vehicles.c0={name:'Demo A',plate:'01 A 101 AA',year:'2023',price:300000,status:'Бўш'};D.drivers.d0={name:'Demo Driver',phone:'+998 90 111 11 11'};
   document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';
   window.CH=[];document.addEventListener('change',e=>{if(e.target.type==='file'){CH.push([e.target.files.length,e.target.isConnected]);e.stopImmediatePropagation()}},true);
   db={collection:()=>({doc:()=>({set:async()=>{}})}),setMany:async()=>{}};classic=cl;ready=true;base='';page='drivers';edit=null;render()},classic);
  await p.locator('[data-goform="drivers:drivers"]:visible').first().tap();
  await p.locator('form[data-k=drivers] [name=name]').fill('Синов Одам');
  return p};
 // яширин input'лар: телефонда label босилади
 const lab=(p,cam)=>p.locator('form[data-k=drivers] label',{has:p.locator('input[type=file][data-scan]'+(cam?'[capture]':':not([capture])'))}).first();
 const shown=p=>p.evaluate(()=>({page,h1:document.querySelector('#app h1')?.textContent||'',form:!!document.querySelector('form[data-k=drivers]')}));
 const go=async(p,k)=>{await p.locator('#nav [data-p="'+k+'"]').tap();await p.waitForTimeout(150);return shown(p)};
 for(const cl of [false,true]){
  // 1. Камера «Бекор»: ёзилгани қолади, менюлар дарров ишлайди
  let p=await open(cl);await lab(p,true).tap();await p.locator('#camov #cx').tap();await p.waitForSelector('#camov',{state:'detached'});await p.waitForTimeout(150);
  assert.equal(await p.locator('form[data-k=drivers] [name=name]').inputValue(),'Синов Одам','бекордан кейин ёзилгани қолди');
  let s=await go(p,'money');assert.equal(s.page,'money');assert.equal(s.form,false,'камера бекор: меню қотмасин');
  await p.evaluate(()=>{page='drivers';render()});await lab(p,true).evaluate(l=>{let d=l.closest('details');d.open=true});await lab(p,true).tap();await p.locator('#camov #cx').tap();
  await p.locator('[data-goform="vehicles:rentals"]:visible').first().tap();await p.waitForTimeout(150);
  assert(await p.evaluate(()=>[...document.querySelectorAll('form[data-k=rentals]')].some(f=>f.checkVisibility()&&!f.closest('details:not([open])'))),'бекордан кейин ижара шакли очилсин');
  assert.deepEqual(p.errs,[]);await p.context().close();
  // 2. Камера «Олиш»: фондаги янгиланиш расмни йўқотмасин
  p=await open(cl);await lab(p,true).tap();await p.waitForFunction(()=>document.querySelector('#camov video')?.videoWidth>0);
  await p.evaluate(()=>{window.F0=document.querySelector('form[data-k=drivers]');renderSoon('ops')});await p.waitForTimeout(200);
  assert(await p.evaluate(()=>F0.isConnected),'камера очиқлигида қайта чизилмасин');
  await p.locator('#camov #cs').tap();await p.waitForFunction(()=>CH.length>0);
  assert.deepEqual(await p.evaluate(()=>CH[0]),[1,true],'расм шаклга етди');
  s=await go(p,'money');assert.equal(s.form,false);assert.deepEqual(p.errs,[]);await p.context().close();
  // 3. Галерея ойнаси сигналсиз ёпилди: фон кутади, эга босса ишлайди
  p=await open(cl);let fc=p.waitForEvent('filechooser');await lab(p,false).tap();await fc;
  await p.evaluate(()=>{window.F0=document.querySelector('form[data-k=drivers]');renderSoon('ops')});await p.waitForTimeout(200);
  assert(await p.evaluate(()=>F0.isConnected),'галерея очиқлигида қайта чизилмасин');
  s=await go(p,'money');assert.equal(s.page,'money');assert.equal(s.form,false,'галерея: меню қотмасин');assert.deepEqual(p.errs,[]);await p.context().close();
  // 4. Галереядан файл танланди: фон янгиланса ҳам файл етади
  p=await open(cl);fc=p.waitForEvent('filechooser');await lab(p,false).tap();const ch=await fc;
  await p.evaluate(()=>renderSoon('ops'));await p.waitForTimeout(200);await ch.setFiles({name:'a.png',mimeType:'image/png',buffer:PNG});
  await p.waitForFunction(()=>CH.length>0);assert.deepEqual(await p.evaluate(()=>CH[0]),[1,true],'танланган файл йўқолмасин (v165)');
  s=await go(p,'home');assert.equal(s.form,false);assert.deepEqual(p.errs,[]);await p.context().close();
  // 5. Сигналсиз ёпилди, кейин телефоннинг «орқага» тугмаси
  p=await open(cl);await p.locator('[data-goform="vehicles:rentals"]:visible').first().tap();await p.waitForTimeout(150);
  await p.evaluate(()=>{let d=document.querySelector('form[data-k=vehicles]').closest('details');while(d){d.open=true;d=d.parentElement.closest('details')}});
  fc=p.waitForEvent('filechooser');await p.locator('form[data-k=vehicles] label',{has:p.locator('input[type=file][data-vscan]:not([capture])')}).first().tap();await fc;await p.goBack();await p.waitForTimeout(250);
  s=await shown(p);assert.equal(s.page,'drivers','орқага: саҳифа');assert.equal(s.form,true,'орқага: экран ҳам алмашсин');assert.deepEqual(p.errs,[]);await p.context().close();
  console.log('OK: расм бекор/танлаш, '+(cl?'эски':'янги')+' кўриниш');
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
