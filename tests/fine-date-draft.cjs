// Synthetic UI regression: the selected paid date and manually entered amount must survive redraw,
// in the Fines list and the driver's card. No real service request leaves the browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js');
(async()=>{const b=await chromium.launch();try{
 for(const [W,via,legacy] of [...[320,390,430,1280].flatMap(W=>['list','driver'].map(via=>[W,via,false])),[360,'list',true],[360,'driver',true]]){
 const p=await b.newPage({viewport:{width:W,height:844},hasTouch:W<700,isMobile:W<700,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(7000);
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/'+(legacy?'legacy.html?react=0':'index.html'));
 const d=await p.evaluate(([DATA,via])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};ready=true;base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{if(D[c][id])throw Object.assign(Error('exists'),{exists:true});D[c][id]=v}})})};const r=list('rentals').find(x=>assignedNow(x)&&D.vehicles[x.vehicle]&&D.drivers[x.driver]);D.fines={fx:{vehicle:r.vehicle,driver:r.driver,driverName:D.drivers[r.driver].name,date:calAdd(today,-17),amount:440000,paid:false},fy:{vehicle:r.vehicle,driver:r.driver,driverName:D.drivers[r.driver].name,date:calAdd(today,-17),amount:490000,paid:false}};page=via==='driver'?'drivers':'fines';dsel=via==='driver'?r.driver:'';vsel='';render();window.__before=JSON.stringify({f:D.fines,o:D.ops});return{today,chosen:calAdd(today,-4),third:calAdd(today,-3)}},[DATA,via]);await p.waitForTimeout(200);
 if(via==='driver'){await p.locator('.dhero [data-fsh^="d|"]').click();await p.locator('.fsh [data-fsq="fx"]').click()}
 const rootSel=via==='driver'?'.fsh ':'#app ';
 await p.locator(rootSel+'[data-fpay="sel|fx"]').first().click();
 await p.locator(rootSel+'[data-fpay="owner|fx"]').first().click();
 const box=p.locator(rootSel+'[data-fbox="fx"]').first(),date=box.locator('[name=date]'),amt=box.locator('[name=amount]');
 await date.fill(d.chosen);assert.equal(await date.inputValue(),d.chosen,'date input initially changes');
 assert.equal(await amt.inputValue(),'220000','date recalculates existing discount');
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
