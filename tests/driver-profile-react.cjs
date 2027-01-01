// Driver profile UI parity; synthetic data only, never upload/save/delete/call.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}s.setHeader('content-type',f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'application/octet-stream');fs.createReadStream(f).pipe(s)});
let n=0,fail=0;const ok=(x,t)=>{n++;console.log(x?'OK':'FAIL',t);if(!x)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();try{
for(const [width,file,theme] of [[320,'index.html','dark'],[390,'legacy.html','light'],[412,'index.html','light'],[1280,'index.html','dark']]){
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());await p.clock.setFixedTime(new Date('2027-01-20T07:00:00Z'));await p.goto(url+'/'+file);await p.waitForFunction(()=>window.RPR);
 const seed=(mode,ro=false)=>p.evaluate(([mode,ro,theme])=>{for(const k in D)D[k]={};window.save=async()=>{throw Error('Never save')};for(const k in OPEN)delete OPEN[k];D.settings.main={rate:12000};D.vehicles={v:{name:'Авто <Синов>',plate:'01 Z 001 ZZ',price:300000}};const day=n=>calAdd(today,n);D.drivers={d:{name:'Ҳайдовчи & <Синов>',phone:'900000001',phone2:'900000002',lastAt:Date.now()-10000,lastBy:'Синов &',passport:'TEST-01',home:'Манзил <синов>',ownerNotes:[{id:'one',date:day(-2),text:'Синов <изоҳ>',ts:2},{id:'two',date:day(-1),text:'Изоҳ &',ts:3}]}};if(mode!=='empty'){D.rentals={r:{vehicle:'v',driver:'d',tenant:D.drivers.d.name,from:day(-20),daily:300000,depositUsd:100,deposit:1200000}};D.ops={a:{kind:'in',type:'Автомобиль ижараси',vehicle:'v',rental:'r',date:day(-1),amount:100000}};D.documents={a:{link:'d:d',kind:'Фото',name:'test.jpg',asset:'testphoto'},b:{link:'d:d',kind:'Яшаш манзили',name:'test.pdf',asset:'testaddress'},c:{link:'v:v',kind:'Расм',name:'car.png',asset:'testcar'}};D.fines={a:{vehicle:'v',driver:'d',date:day(-5),amount:440000},b:{vehicle:'v',driver:'d',date:day(-6),amount:200000,paid:true,payer:'owner',paidAmount:100000,paidDate:today}};if(mode==='sticker')STK.testphoto='hm-house.png';else delete STK.testphoto;if(mode==='auto')D.rentals.r.end=day(-1);if(mode==='black')D.drivers.d.black={on:true,date:day(-3),reason:'Синов &'};if(mode==='unknown')delete D.vehicles.v}else{D.drivers.d.ownerNotes=[];D.drivers.d.phone=''}
 PROF={me:'1',owner:!ro,list:[{tg_id:'1',name:'Demo',role:ro?'reader':'owner',buttons:{}}]};document.documentElement.classList.add('authed');document.documentElement.classList.toggle('ro',ro);document.documentElement.dataset.theme=theme;ready=true;classic=false;page='drivers';dsel='d';sel=doc=vsel=fix=q=armed='';edit=null;dnEdit=mode==='edit'?'one':'';FSH=FSQ='';FPAY=FEDIT=null;SECT.d='all';render()
 },[mode,ro,theme]);
 const snap=(drawer=false)=>p.evaluate(drawer=>{const root=document.querySelector(drawer?'#app>.fsh':'#app'),a=root.cloneNode(true),markers=[...(root.dataset.rpr?[root.dataset.rpr]:[]),...Array.from(a.querySelectorAll('[data-rpr]'),x=>x.dataset.rpr)];for(const z of a.querySelectorAll('[data-rpr]')){if(z.style.display==='contents')z.replaceWith(...z.childNodes);else z.removeAttribute('data-rpr')};// Existing React/legacy skins intentionally render different SVG artwork for the same emoji codepoint.
for(const z of a.querySelectorAll('.e3d[data-cp]')){if(/^[0-9a-f]+$/i.test(z.dataset.cp))z.replaceWith(document.createTextNode(String.fromCodePoint(parseInt(z.dataset.cp,16))))}for(const z of a.querySelectorAll('.hp'))z.remove();for(const z of a.querySelectorAll('.hp-on'))z.classList.remove('hp-on');for(const e of a.querySelectorAll('*')){if(e.tagName==='OPTION')e.removeAttribute('selected');const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
 return{markers,h:a.innerHTML.replace(/<!--.*?-->/g,'').replace(/\uFE0F/g,''),fit:document.documentElement.scrollWidth<=innerWidth+2&&(!drawer||root.scrollWidth<=root.clientWidth+2),fd:[...root.querySelectorAll('form')].map(f=>[f.dataset.k,[...new FormData(f)].map(([k,v])=>[k,typeof v==='string'?v:v.name])]),text:root.textContent}},drawer);
 const compare=(a,b,label)=>{let i=0;while(i<a.h.length&&a.h[i]===b.h[i])i++;ok(a.h===b.h,width+' '+label+' DOM parity'+(a.h===b.h?'':' '+JSON.stringify([a.h.slice(Math.max(0,i-65),i+140),b.h.slice(Math.max(0,i-65),i+140)])));ok(a.fit&&JSON.stringify(a.fd)===JSON.stringify(b.fd),width+' '+label+' fit and form parity')};
 for(const [mode,ro] of [['full',false],['empty',false],['sticker',false],['black',false],['auto',false],['unknown',false],['edit',false],['full',true]]){
 await seed(mode,ro);
 ok(await p.evaluate(()=>{
  const read=()=>{
   const d={...D.drivers.d,id:'d'},b=drvBal(d);
   return JSON.stringify({balance:b,price:dPrice(b),days:dDays(b),score:drvScore(d)});
  };
  const result=read();
  if(!RPR.driverMetrics||RPR.off)return false;
  RPR.off=true;
  try{return result===read()}finally{RPR.off=false}
 }),width+' '+mode+' driver balance, price, days and rating parity');
 const a=await snap();await p.evaluate(()=>{RPR.off=true;render()});const b=await snap();await p.evaluate(()=>{RPR.off=false;render()});ok(['driverHeroTop','driverHeroName','driverHeroMeta','driverPhoto','driverFlags','driverDocsHead','driverBlack','driverNotesHead','driverNoteForm','drvside'].every(n=>a.markers.includes(n))&&!b.markers.length,width+' '+mode+' new typed sections');compare(a,b,mode);
 }
 // Open actual document slots with active / missing / ambiguous vehicle and typed deadline controls.
 for(const mode of ['full','empty','ambiguous']){
  await seed(mode==='ambiguous'?'full':mode);
  await p.evaluate(mode=>{const until=calAdd(today,30);D.drivers.d.passportUntil=until;D.drivers.d.licenseUntil=until;D.permits={p:{driver:'d',vehicle:'v',kind:'proxy',until,doc:'p'},j:{driver:'d',vehicle:'v',kind:'liab',until,doc:'j'}};D.documents.p={link:'d:d',kind:'Ишончнома',asset:'proxy',name:'proxy.pdf',until};D.documents.j={link:'v:v',kind:'Жавобгарлик',asset:'liab',name:'liab.pdf',until};if(mode==='ambiguous')D.rentals.second={...D.rentals.r,vehicle:'v2'};render()},mode);
  for(const k of ['p','j','g','u','a']){
   await p.evaluate(k=>fsGo(k+'|d'),k);const a=await snap(true);
   const control=await p.evaluate(()=>{const root=document.querySelector('#app>.fsh');const f=root.querySelector('form[data-k="permits"]'),up=root.querySelector('input[type=file]'),cam=root.querySelector('[data-cam]');return{type:root.dataset.rpr,upload:up?.dataset.up,kind:up?.dataset.kind,accept:up?.accept,cam:cam?.dataset.kind,required:f?.elements.until.required,until:f?.elements.until.value,driver:f?.elements.driver.value,vehicle:f?.elements.vehicle.value,docKind:f?.elements.kind.value,form:!!f}});
   ok(control.type==='drvsheet'&&control.upload==='d:d'&&control.kind===control.cam&&control.accept==='image/jpeg,image/png,image/webp,application/pdf'&&control.form===(mode==='full'&&['p','j'].includes(k)),width+' '+mode+' '+k+' exact typed upload & deadline presence');
   if(control.form){ok(control.required&&control.driver==='d'&&control.vehicle==='v'&&control.until&&control.docKind===(k==='p'?'proxy':'liab'),width+' '+k+' correct permit identity/date');await p.locator('.fsh input[name=until]').fill('2027-09-02');ok(await p.evaluate(()=>new FormData(document.querySelector('.fsh form')).get('until')==='2027-09-02'),width+' '+k+' edit unsaved date');}
   await p.evaluate(k=>{RPR.off=true;fsGo(k+'|d')},k);const b=await snap(true);compare(a,b,mode+' '+k);
   await p.evaluate(()=>{RPR.off=false;FSH='';render()});
  }
 }
 await seed('full');await p.evaluate(()=>fsGo('cars|d'));ok(await p.evaluate(()=>!!document.querySelector('.fsh [data-slot="cars"] [data-rpr="driverChainsHead"] h2 .drv-mini')&&!!document.querySelector('.fsh [data-slot="cars"] [data-rpr="driverChainsTotal"] small')),width+' machine history typed heading and total stay in drawer');
 await p.locator('.fsh [data-fsx]').last().click();ok(await p.evaluate(()=>!!document.querySelector('.drv-bag[data-bag="cars"] [data-rpr="driverChainsHead"] h2')),width+' machine history returns to original bag');
 await seed('full');await p.evaluate(()=>fsGo('docs|d'));ok(await p.evaluate(()=>!!document.querySelector('.fsh [data-slot="docs"] [data-kind="Яшаш манзили"]')&&!!document.querySelector('.fsh [data-slot="docs"] .th.pdf')),width+' documents drawer retains address PDF and upload buttons');
 await p.locator('.fsh [data-fsx]').last().click();ok(await p.evaluate(()=>!FSH&&!!document.querySelector('.drv-bag[data-bag="docs"] [data-kind="Яшаш манзили"]')),width+' drawer close restores document controls');
 await p.evaluate(()=>fsGo('notes|d'));await p.locator('.fsh [data-dnedit="one"]').click();ok(await p.evaluate(()=>dnEdit==='one'&&!!document.querySelector('.fsh form[data-k="dnote-e"]')),width+' notes edit opens, no save');
 await p.locator('.fsh form[data-k="dnote-e"] textarea').fill('Синов draft');await p.locator('.fsh form[data-k="dnote-e"] [data-dnedit=""]').click();ok(await p.evaluate(()=>!dnEdit&&D.drivers.d.ownerNotes.find(n=>n.id==='one').text==='Синов <изоҳ>'),width+' cancel note preserves data');
 await p.locator('.fsh [data-fsx]').last().click();await p.evaluate(()=>fsGo('black|d'));ok(await p.evaluate(()=>!!document.querySelector('.fsh form[data-k="dblack"]')&&document.querySelector('.fsh form[data-k="dblack"] [name=drv]').value==='d'),width+' blacklist form bound to driver, no submit');
 ok(!errs.length,width+' no page errors'+(errs.length?' '+errs.join(' | '):''));await p.close();
}
}finally{await b.close();srv.close()}console.log(n+' checks; failures '+fail);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
