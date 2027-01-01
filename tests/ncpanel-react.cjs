// Claude #172 groups plus full control panel. Synthetic data only, no real operations or messages.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');let n=0,fail=0;
const ok=(v,t)=>{n++;console.log(v?'OK':'FAIL',t);if(!v)fail++};
(async()=>{const b=await chromium.launch();try{
for(const [width,file,theme] of [[320,'index.html','dark'],[390,'legacy.html','light'],[412,'index.html','light'],[1280,'index.html','dark']]){
const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce',serviceWorkers:'block'}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));return u.origin==='http://rental.test'&&f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()});
await p.clock.setFixedTime(new Date('2027-01-20T07:00:00Z'));await p.goto('http://rental.test/'+file+'?carcard=0');await p.waitForFunction(()=>window.RPR);
const seed=(mode='normal',ro=false)=>p.evaluate(([mode,ro,theme])=>{for(const k in D)D[k]={};window.save=async()=>{throw Error('Never save')};D.settings['rate-'+today]={rate:12000,date:today,auto:true};const day=n=>calAdd(today,n);
if(mode!=='empty'){
 D.drivers.d1={name:'Намуна "Ҳайдовчи" & <Синов>',phone:'+998900000001',licenseUntil:day(5),passportUntil:day(-3)};
 D.drivers.d2={name:'Иккинчи Ҳайдовчи',phone:'900000002',licenseUntil:day(45)};
 D.vehicles.v1={name:'Намуна машина',plate:'01 A 111 AA',insuranceUntil:day(1),inspectionUntil:day(20)};
 D.vehicles.v2={name:'Иккинчи машина',plate:'01 B 222 BB',insuranceUntil:day(-2)};
 D.rentals.r1={vehicle:'v1',driver:'d1',daily:400000,from:day(-3),tenant:D.drivers.d1.name,phone:'+998900000001'};
 D.properties.p1={name:'Уй 1',type:'Уй',status:'Ижарада'};
 D.contracts.k1={property:'p1',tenant:'Ижарачи',phone:'+998900000003',rent:150,start:day(-70),day:+day(-70).slice(8)};
 D.fines.f1={vehicle:'v2',driver:'d2',amount:440000,date:day(-4)};
 D.fines.f2={vehicle:'v1',driver:'d1',amount:100000,date:day(-2),paid:true,payer:'owner',paidDate:day(-1),paidAmount:100000};
 D.tasks.t1={title:'Бугунги иш',type:'Эслатма',date:today};D.tasks.t2={title:'Кечиккан иш',type:'Шахсий',date:day(-2)};
 D.tasks.t3={title:'Эртанги иш',type:'Эслатма',date:day(1)};D.tasks.t4={title:'Узоқ иш',type:'Эслатма',date:day(40)};
 D.investors.i1={name:'Синов инвестор'};D.ops.inv={kind:'in',vehicle:'v1',rental:'r1',amount:200000,date:today,investor:'i1',type:'Автомобиль ижараси'};
 ncReceipts=[{id:'rc1',amount:150000,provider:'Click',status:'pending',contract_id:'r1'},{id:'rc2',amount:null,status:'error',contract_id:'apt:p1'}];
}else ncReceipts=[];
ncReceiptState=mode==='error'?'error':mode==='loading'?'loading':'ok';
PROF={me:'1',owner:!ro,list:[{name:'Demo',tg_id:'1',role:ro?'reader':'owner',buttons:{}}]};document.documentElement.classList.add('authed');document.documentElement.classList.toggle('ro',ro);document.documentElement.dataset.theme=theme;ready=true;page='control';vsel=dsel=sel=doc=asel=fix=q=armed='';edit=actNew=null;FSH=FSQ='';ncScope='all';ncPeriod='all';ncCat='all';render();
},[mode,ro,theme]);
const snap=()=>p.evaluate(()=>{const root=document.querySelector('.nc-panel'),a=root.cloneNode(true),react=!!document.querySelector('[data-rpr=ncPanel]');for(const e of a.querySelectorAll('.e3d[data-cp]')){if(/^[0-9a-f]+$/i.test(e.dataset.cp))e.replaceWith(document.createTextNode(String.fromCodePoint(parseInt(e.dataset.cp,16))))}for(const e of a.querySelectorAll('.hp'))e.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');for(const e of a.querySelectorAll('*')){if(e.tagName==='OPTION')e.removeAttribute('selected');const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}return{react,h:a.outerHTML.replace(/<!--.*?-->/g,'').replace(/\uFE0F/g,''),cat:root.querySelector('select').value,rows:root.querySelectorAll('.nc-entry').length,styles:[...root.querySelectorAll('button,select,h2,summary,a.nc-call')].map(e=>{const s=getComputedStyle(e);return[e.tagName,s.fontSize,s.color,s.backgroundColor,s.display]}),fit:document.documentElement.scrollWidth<=innerWidth+2,text:root.textContent}});
const compare=async(label,fn)=>{if(fn)await p.evaluate(fn);await p.evaluate(()=>render());const a=await snap();await p.evaluate(()=>{RPR.off=true;render()});const b=await snap();await p.evaluate(()=>{RPR.off=false;render()});let i=0;while(i<a.h.length&&a.h[i]===b.h[i])i++;ok(a.react&&!b.react,width+' '+label+' full typed panel');ok(a.h===b.h,width+' '+label+' exact DOM'+(a.h===b.h?'':' '+JSON.stringify([a.h.slice(Math.max(0,i-70),i+180),b.h.slice(Math.max(0,i-70),i+180)])));ok(a.cat===b.cat&&a.fit&&a.rows===b.rows&&JSON.stringify(a.styles)===JSON.stringify(b.styles)&&!/NaN|undefined|\[object Object\]/.test(a.text),width+' '+label+' actual select/count/style/fit');return a};
await seed();const a=await compare('all');ok(a.rows>=10&&await p.evaluate(()=>document.querySelectorAll('.nc-panel details').length>0&&!!document.querySelector('.nc-panel a.nc-call')&&!!document.querySelector('.nc-panel [data-nc-tomorrow]')&&!!document.querySelector('.nc-entry [data-nc-receipts]')),width+' original groups, call, receipts and reminder controls included');
for(const v of ['tom','d30','late','now','week','month','later','all']){await p.evaluate(v=>{ncPeriod=v},v);await compare('selected period '+v)}
for(const v of ['car','apt','driver','task','receipt','all']){await p.evaluate(v=>{ncScope=v;ncCat='all';ncPeriod='all'},v);await compare('scope '+v)}
await p.evaluate(()=>{ncScope='all';ncCat=ncItems()[0].cat});await compare('category');
await seed('error');await compare('receipt error');await seed('loading');await compare('receipt loading');await seed('empty');await compare('empty');await seed('normal',true);await compare('reader');await seed();
await p.locator('.nc-panel [data-nc-scope=task]').click();ok(await p.evaluate(()=>ncScope==='task'&&document.querySelector('.nc-panel [data-nc-scope=task]').getAttribute('aria-pressed')==='true'),width+' actual scope filter');
await p.locator('.nc-panel [data-nc-period=tom]').click();ok(await p.evaluate(()=>ncPeriod==='tom'&&document.querySelector('.nc-panel [data-nc-period=tom]').getAttribute('aria-pressed')==='true'),width+' actual period filter');
await p.locator('.nc-panel [data-nc-scope=all]').click();const cat=await p.locator('.nc-cat select option').nth(1).getAttribute('value');await p.locator('.nc-cat select').selectOption(cat);ok(await p.evaluate(cat=>ncCat===cat&&document.querySelector('.nc-cat select').value===cat,cat),width+' actual category filter');
await seed();await p.locator('.nc-panel [data-void=t1]').click();ok(await p.evaluate(()=>armed==='t1'&&!D.tasks.t1.void&&document.querySelector('.nc-panel [data-void=t1]').textContent==='Тасдиқлайсизми?'),width+' first completion click asks only, no save');await compare('confirmation arm');
await p.evaluate(()=>{armed='';render()});await p.locator('.nc-panel [data-vopen=v2]').first().click();ok(await p.evaluate(()=>vsel==='v2'&&page==='vehicles'),width+' opens correct vehicle');
ok(!errs.length,width+' no page errors '+errs.join('|'));await p.close();
}
}finally{await b.close()}console.log(n+' checks; failures '+fail);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
