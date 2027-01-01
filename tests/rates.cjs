// A5. Browser with local assets and a synthetic DB; no outbound requests.
const assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs');
const { chromium } = require('playwright');
const root = path.resolve(__dirname,'..');
(async()=>{
 const b=await chromium.launch();
 try {
  const p=await b.newPage({viewport:{width:390,height:980},serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
    return u.origin==='http://rental.test' && file.startsWith(root+path.sep) && fs.statSync(file,{throwIfNoEntry:false})?.isFile()
      ?r.fulfill({path:file}):r.abort();
  });
  await p.goto('http://rental.test/index.html?carcard=0');
  const result=await p.evaluate(()=>{
    for(const key in D)D[key]={};
    today='2027-01-05';ym='2027-01';
    const v={id:'v',plate:'Demo',name:'Test'};
    const r={id:'r',vehicle:'v',driver:'d',tenant:'Demo',daily:300000,offDays:0,from:'2027-01-03',prices:[{from:'2027-01-05',daily:420000},{from:'2027-01-06',daily:500000}]};
    D.vehicles.v=v;D.rentals.r=r;D.drivers.d={name:'Demo'};
    D.ops.a={rental:'r',kind:'in',type:'Автомобиль ижараси',amount:100000,date:'2027-01-03',vehicle:'v'};
    calM.v=ym;vsel='v';
    const normal=x=>x.replace(/[\u00a0\u202f]/g,' ');
    const ro=RPR.off;RPR.off=true;const oldCal=calView('v','Demo');RPR.off=ro;ready=true;document.documentElement.classList.add('authed');page='vehicles';vsel='v';render();const typedCal=document.querySelector('.kc')?.textContent||'';
    return [normal(cvTopData(v,[r],[]).tiles[0].val),debtCarRows([r])[0].daily,
      normal(carTop(v,[r],[])).includes('420 000'),normal(oldCal).includes('720 000')&&normal(typedCal).includes('720 000'),
      normal(repHero()).includes('420 000'),rdebt(r),rdaily(r,'2027-01-04'),rdaily(r,'2027-01-06'),
      String(debtCarRows([r])[0].days).replace('.',','),dDays(drvBal({id:'d',...D.drivers.d}))];
  });
  assert.deepEqual(result,['420 000 сўм',420000,true,true,true,920000,300000,500000,'2,2','2,2']);
  assert.deepEqual(errors,[]);
  console.log('Rate UI OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
