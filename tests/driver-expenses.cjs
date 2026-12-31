// Driver full-info expense accordion: synthetic data only; no live network or writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js');
(async()=>{const browser=await chromium.launch();try{
for(const [W,react] of [[320,true],[360,true],[412,true],[1280,true],[360,false]]){
 const p=await browser.newPage({viewport:{width:W,height:844},hasTouch:W<700,isMobile:W<700,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(5000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html'+(react?'':'?react=0'));
 await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;const day=n=>calAdd(today,n);D.drivers.dx={name:'Намуна Ҳайдовчи'};D.drivers.dy={name:'Бошқа Ҳайдовчи'};D.vehicles.vx={name:'BYD Song Plus',plate:'01 A 123 BC',price:300000};D.vehicles.vy={name:'BYD Seal',plate:'01 B 456 CD',price:300000};
 D.rentals.rx={driver:'dx',tenant:'Намуна Ҳайдовчи',vehicle:'vx',from:day(-12),daily:300000};D.rentals.ry={driver:'dx',tenant:'Намуна Ҳайдовчи',vehicle:'vy',from:day(-24),end:day(-13),daily:300000};D.rentals.rz={driver:'dy',tenant:'Бошқа Ҳайдовчи',vehicle:'vy',from:day(-13),daily:300000};
 const op=(v,n,amt,type,note='',method='Карта')=>({kind:'out',vehicle:v,amount:amt,date:day(n),type,note,method});
 D.ops.dx1=op('vx',-2,450000,'Мой алмаштириш','Мотор мойи <фильтр>');D.ops.dx2=op('vx',-4,85000,'Ёқилғи');D.ops.dx3=op('vx',-8,320000,'Сервис','Тормоз');D.ops.dx4=op('vy',-15,500000,'Шина');D.ops.dx5=op('vy',-20,80000,'Ювиш');D.ops.dx6=op('vy',-13,999999,'Бошқа ҳайдовчи');D.ops.dx7=op('vx',-13,888888,'Ижарадан олдин');D.ops.dx8=op('vx',-2,777777,'Бекор');D.ops.dx8.void=true;D.ops.dx9={kind:'in',vehicle:'vx',rental:'rx',amount:300000,date:day(-2),type:'Ижара'};
 window.exBefore=JSON.stringify({v:D.vehicles,d:D.drivers,r:D.rentals,o:D.ops});page='drivers';vsel='';dsel='dx';render();},DATA);
 await p.waitForTimeout(300);
 assert.equal(await p.locator('#app .dh-i').count(),1,'existing info icon only');assert.equal(await p.locator('#app .dh-i').textContent(),'ℹ️');assert.equal(await p.locator('#app .drve-wrap:visible').count(),0,'no extra expense button on driver card');
 await p.locator('#app .dh-i').click();await p.locator('#app>.fsh').waitFor({state:'visible'});
 const box=p.locator('#app>.fsh .drve-wrap');assert.equal(await box.count(),1,'expense section inside full-info sheet');assert.equal(await box.getAttribute('open'),null,'initially collapsed');
 assert.match(await box.locator('summary').first().innerText(),/1\s?435\s?000/);await box.locator(':scope>summary').click();assert.equal(await box.getAttribute('open'),'');
 const rows=()=>box.locator('.drve-row:visible').count();assert.equal(await rows(),5);assert.match(await box.innerText(),/450\s?000/);assert.doesNotMatch(await box.innerText(),/999\s?999|888\s?888|777\s?777/);
 await box.locator('[data-drve-set="current"]').click();assert.equal(await rows(),3);assert.match(await box.locator('.drve-selected').innerText(),/855\s?000/);
 await box.locator('[data-drve-set="past"]').click();assert.equal(await rows(),2);assert.match(await box.locator('.drve-selected').innerText(),/580\s?000/);
 await box.locator('[data-drve-set="all"]').click();assert.equal(await rows(),5);await box.locator('.drve-row summary').first().click();assert.match(await box.locator('.drve-row[open]').innerText(),/Мотор мойи <фильтр>/);assert.match(await box.locator('.drve-row[open]').innerText(),/Карта/);await box.locator('.drve-row[open] .drve-detail div').first().click();assert.equal(await p.evaluate(()=>dsel),'dx','plate text inside expense does not navigate');
 await box.locator(':scope>summary').click();assert.equal(await box.getAttribute('open'),null);await box.locator(':scope>summary').click();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.evaluate(()=>document.documentElement.dataset.theme='dark');assert.equal(await box.locator('.drve-selected').isVisible(),true);assert.equal(await rows(),5);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.evaluate(()=>document.documentElement.dataset.theme='light');
 await p.locator('#app>.fsh .cxs-t [data-fsx]').click();await p.locator('#app>.fsh').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>dsel),'dx');
 assert.equal(await p.evaluate(()=>window.exBefore===JSON.stringify({v:D.vehicles,d:D.drivers,r:D.rentals,o:D.ops})),true,'no writes');
 // Another driver and empty profile should never inherit prior details.
 await p.evaluate(()=>{D.drivers.emptyx={name:'Намуна Бўш'};dsel='emptyx';render()});await p.locator('#app .dh-i').click();const empty=p.locator('#app>.fsh .drve-wrap');await empty.locator(':scope>summary').click();assert.match(await empty.innerText(),/Харажат йўқ/);assert.equal(await empty.locator('.drve-row:visible').count(),0);assert.deepEqual(errors,[]);await p.close();console.log('OK driver expenses',W,react?'React':'legacy');
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
