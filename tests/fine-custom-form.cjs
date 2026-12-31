// Synthetic UI regression: the selected paid date and manually entered amount must survive redraw,
// in the Fines list and the driver's card. No real service request leaves the browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js');
(async()=>{const b=await chromium.launch();try{
 for(const [W,via,legacy] of [[320,'list',false],[390,'driver',false],[360,'list',true],[360,'driver',true]]){
 const p=await b.newPage({viewport:{width:W,height:844},hasTouch:W<700,isMobile:W<700,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(15000);
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/'+(legacy?'legacy.html?react=0':'index.html'));
 const d=await p.evaluate(([DATA,via])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};ready=true;document.querySelector('#msg').textContent='';base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{if(D[c][id])throw Object.assign(Error('exists'),{exists:true});D[c][id]=v}})})};const r=list('rentals').find(x=>assignedNow(x)&&D.vehicles[x.vehicle]&&D.drivers[x.driver]);D.fines={fx:{vehicle:r.vehicle,driver:r.driver,driverName:D.drivers[r.driver].name,date:calAdd(today,-17),amount:440000,paid:false},fy:{vehicle:r.vehicle,driver:r.driver,driverName:D.drivers[r.driver].name,date:calAdd(today,-17),amount:490000,paid:false}};page=via==='driver'?'drivers':'fines';dsel=via==='driver'?r.driver:'';vsel='';render();window.__before=JSON.stringify({f:D.fines,o:D.ops});return{today,chosen:calAdd(today,-4),third:calAdd(today,-3)}},[DATA,via]);await p.waitForTimeout(200);
 if(via==='driver'){await p.locator('.dhero [data-fsh^="d|"]').click();await p.locator('.fsh [data-fsq="fx"]').click()}
 const rootSel=via==='driver'?'.fsh ':'#app ';
 // Edit the violation date separately. This field is metadata, not the decision or payment date.
 await p.locator(rootSel+'[data-fincident="fx"]').first().click();
 const inc=p.locator(rootSel+'[data-fi-box="fx"]').first(),vd=inc.locator('[name=vdate]');
 const incident=await p.evaluate(()=>calAdd(D.fines.fx.date,-2));
 await vd.fill(d.today);await inc.locator('[data-fi-save="fx"]').click();assert.equal(await p.evaluate(()=>D.fines.fx.vdate||''),'','event date after decision rejected');
 await vd.fill(incident);await p.evaluate(()=>render());assert.equal(await vd.inputValue(),incident);
 await inc.locator('[data-fstep="-1"]').click();const prev=await p.evaluate(()=>calAdd(D.fines.fx.date,-3));assert.equal(await vd.inputValue(),prev,'explicit previous-day button');
 await inc.locator('[data-fstep="1"]').click();assert.equal(await vd.inputValue(),incident,'explicit next-day button');
 assert.equal(await p.evaluate(()=>__before===JSON.stringify({f:D.fines,o:D.ops})),true,'incident draft not saved early');
 await inc.locator('[data-fi-save="fx"]').click();await p.waitForFunction(date=>D.fines.fx.vdate===date,incident);
 assert.equal(await p.evaluate(()=>{const a=JSON.parse(__before);const {vdate,vdateHistory,...f}=D.fines.fx;return JSON.stringify(a.f.fx)===JSON.stringify(f)&&JSON.stringify(a.o)===JSON.stringify(D.ops)&&vdateHistory.length===1}),true,'incident correction only metadata, decision/driver/amount/paid/debt untouched');
 await p.evaluate(()=>{window.__before=JSON.stringify({f:D.fines,o:D.ops})});
 if(W===320){await p.locator(rootSel+'[data-fincident="fx"]').first().click();const i2=p.locator(rootSel+'[data-fi-box="fx"]').first();await i2.locator('[name=vdate]').fill(prev);await p.evaluate(()=>D.fines.fx.note='new synthetic update');await i2.locator('[data-fi-save="fx"]').click();assert.equal(await p.evaluate(()=>D.fines.fx.vdate),incident,'concurrent record update blocks stale edit');await p.evaluate(()=>{window.__before=JSON.stringify({f:D.fines,o:D.ops})});}

 await p.locator(rootSel+'[data-fpay="sel|fx"]').first().click();
 const first=p.locator(rootSel+'[data-fbox="fx"]').first();assert(await first.locator('[name=date]').isVisible(),'custom fields immediately visible before payer choice');
 await first.locator('[name=date]').fill(d.chosen);await first.locator('[data-fstep="1"]').click();assert.equal(await first.locator('[name=date]').inputValue(),d.third);await first.locator('[data-fstep="-1"]').click();await first.locator('[name=amount]').fill('234567');
 assert.equal(await first.locator('[data-fpok]').count(),0,'cannot save without payer choice');if(process.env.SHOTS&&W===390&&via==='driver'&&!legacy){await p.evaluate(()=>{document.activeElement?.blur();document.querySelector('#msg').textContent=''});await p.waitForTimeout(4500);await p.screenshot({path:process.env.SHOTS+'/custom-screen.png'})}
 await p.locator(rootSel+'[data-fpay="owner|fx"]').first().click();
 const box=p.locator(rootSel+'[data-fbox="fx"]').first(),date=box.locator('[name=date]'),amt=box.locator('[name=amount]');
 await date.fill(d.chosen);assert.equal(await date.inputValue(),d.chosen,'date input initially changes');
 assert.equal(await amt.inputValue(),'234567','draft amount kept after payer selection');
 await amt.fill('234567');await date.focus();await p.evaluate(()=>renderSoon('ops'));await p.waitForTimeout(150);
 assert.equal(await date.evaluate(e=>document.activeElement===e),true,'realtime refresh does not close active date field');
 await box.locator('[name=exp]').uncheck();await p.evaluate(()=>render());
 // Simulate incoming realtime refresh / any redraw. Existing UI wrongly resets to today.
 assert.equal(await date.inputValue(),d.chosen,'chosen date survives redraw');assert.equal(await amt.inputValue(),'234567','manual amount survives redraw');
 assert.equal(await box.locator('[name=exp]').isChecked(),false,'explicit unchecked expense remains');
 await date.fill(d.third);assert.equal(await amt.inputValue(),'234567','manual amount stays when date changes');
 const same=await p.evaluate(()=>__before===JSON.stringify({f:D.fines,o:D.ops}));assert(same,'no writes before confirm');
 await box.locator('[data-fpno]').click();assert.equal(await box.count(),0,'cancel closes');
 if(via==='driver')await p.locator('.fsh [data-fsq="fy"]').click();
 await p.locator(rootSel+'[data-fpay="sel|fy"]').first().click();await p.locator(rootSel+'[data-fpay="driver|fy"]').first().click();
 const b2=p.locator(rootSel+'[data-fbox="fy"]').first();assert.equal(await b2.locator('[name=date]').inputValue(),d.today,'new fine never inherits draft');
 assert.equal(await p.evaluate(()=>__before===JSON.stringify({f:D.fines,o:D.ops})),true);
 await b2.locator('[name=date]').fill(d.chosen);await b2.locator('[name=amount]').fill('240000');
 await p.evaluate(()=>render());assert.equal(await b2.locator('[name=date]').inputValue(),d.chosen);
 await b2.locator('[data-fpok]').click();await p.waitForFunction(()=>D.fines.fy.paid===true);
 const saved=await p.evaluate(()=>({date:D.fines.fy.paidDate,amount:D.fines.fy.paidAmount,payer:D.fines.fy.payer,same:JSON.stringify(D.ops)===JSON.stringify(JSON.parse(__before).o),unchanged:JSON.stringify(D.fines.fx)===JSON.stringify(JSON.parse(__before).f.fx)}));
 assert.deepEqual(saved,{date:d.chosen,amount:240000,payer:'driver',same:true,unchanged:true},'explicitly saved chosen day/amount, no unrelated financial record');
 await p.close();console.log('fine draft',W,via,legacy?'legacy':'React','ok');
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
