// A4. Browser with local assets and a synthetic DB; no outbound requests.
const assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs');
const { chromium } = require('playwright');
const root = path.resolve(__dirname,'..');
(async()=>{
 const b=await chromium.launch();
 try {
  const p=await b.newPage({viewport:{width:390,height:820},serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
    return u.origin==='http://rental.test' && file.startsWith(root+path.sep) && fs.statSync(file,{throwIfNoEntry:false})?.isFile()
      ?r.fulfill({path:file}):r.abort();
  });
  await p.goto('http://rental.test/index.html');
  await p.evaluate(()=>{
    document.documentElement.classList.add('authed');
    document.documentElement.dataset.theme='light';
    document.getElementById('msg').textContent='';
    for(const key in D) D[key]={};
    D.vehicles.v={name:'BYD Song Plus',plate:'01 V 260 ED',status:'Ижарада'};
    D.drivers.d={name:'Синов'};
    D.rentals.r={from:today,daily:420000,offDays:0,vehicle:'v',driver:'d',tenant:'Синов'};
    D.ops.p={kind:'in',rental:'r',vehicle:'v',amount:420000,date:today,type:'Автомобиль ижараси'};
    PROF={me:'1',owner:true,list:[{tg_id:'1',name:'Demo',role:'owner',buttons:{}}]};
    ready=true;page='vehicles';vsel='v';base='';
    window.writes=[];
    db={collection:t=>({doc:id=>({set:async v=>{
      if(window.rejectWrite)throw Error('test');
      writes.push([t,id,v]);
    }})})};
    render();
  });
  const submit=(k,data)=>p.evaluate(([k,data])=>{
    const f=document.querySelector('form[data-k="'+k+'"]');
    if(!f)throw Error('Missing '+k);
    for(const [n,v] of Object.entries(data))f.elements[n].value=v;
    f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  },[k,data]);
  await p.waitForSelector('.rp-paid',{timeout:3000});
  const exp={amount:'50000',note:'Тест',type:'Ёқилғи'};
  await p.evaluate(()=>window.rejectWrite=true);
  await submit('carex',exp);
  await p.waitForSelector('#flt.er',{timeout:2000});
  assert.equal(await p.locator('.rp-expense').count(),0);
  await p.evaluate(()=>window.rejectWrite=false);
  await submit('carex',exp);
  await p.waitForSelector('#flt.ok',{timeout:2000});
  assert.match(await p.innerText('#flt'),/−50\s000 сўм/);
  assert.equal(await p.locator('#flt.rp-expense').count(),1);
  assert.deepEqual(await p.evaluate(()=>[writes.length,writes[0][2].amount,RPCF.summary().income,RPCF.summary().allPaid]),[1,50000,420000,true]);
  await p.waitForSelector('.rp-paid canvas');
  if(process.env.A4_SHOTS){await p.waitForTimeout(700);await p.screenshot({path:process.env.A4_SHOTS+'/Rental-Pro-A4.png'})}
  await p.emulateMedia({reducedMotion:'reduce'});
  await submit('history',{note:'Синов',cost:75000});
  await p.waitForFunction(()=>document.querySelector('#flt').textContent.includes('75'),null,{timeout:2500});
  assert.equal(await p.locator('#flt').evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await p.evaluate(()=>writes.filter(([t])=>t==='ops').length),2);
  await p.evaluate(()=>msg('Тест',true));
  assert.equal(await p.locator('.rp-expense').count(),0);
  await p.evaluate(()=>{ledger=true;page="money";vsel="";render()});
  await submit("out",{amount:"85000",note:"Уй синови"});
  await p.waitForFunction(()=>document.querySelector("#flt.rp-expense")?.textContent.includes("−85"),null,{timeout:2500});
  assert.equal(await p.evaluate(()=>RPCF.summary().income),420000);
  assert.deepEqual(errors,[]);
  console.log('A4 OK');
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
