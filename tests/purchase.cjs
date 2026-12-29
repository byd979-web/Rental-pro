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
 await p.route('https://cbu.uz/**',async route=>{
   const date=route.request().url().split('/').at(-2);
   if(date==='2025-01-01')await new Promise(r=>setTimeout(r,170));
   await route.fulfill({json:[{Ccy:'USD',Date:date.split('-').reverse().join('.'),Nominal:1,Rate:date==='2025-01-02'?12345.67:date==='2025-01-03'?0:11000}]});
 });
 await p.evaluate(()=>{
   for(const k in D)D[k]={};
   D.vehicles.a={name:'Demo',buyUsd:100,buyDate:'2025-01-02',buyPrice:111};
   document.documentElement.classList.add('authed');ready=true;page='vehicles';base='';render();
 });
 const result=await p.evaluate(async()=>{
   const f=document.querySelector('form[data-k=vehicles]'),{buyPrice:s,buyUsd:u,buyDate:d}=f.elements;
   u.value='100';d.value='2025-01-01';const first=purchaseInput(f);
   d.value='2025-01-02';await purchaseInput(f);await first;
   const a=s.value;
   render();
   const g=document.querySelector('form[data-k=vehicles]'),t=g.elements.buyPrice;
   await purchaseInput(g);
   const restored=t.value;
   g.elements.buyDate.value='2025-01-03';await purchaseInput(g);
   const noRate=t.value;
   g.elements.buyDate.value='2025-01-02';t.value='780';await purchaseInput(g);
   const manual=t.value;
   g.elements.buyDate.value='';t.value='';await purchaseInput(g);
   const noDate=t.value;
   vsel='a';render();await purchasePanel();
   return [a,restored,noRate,manual,noDate,D.vehicles.a.buyPrice,document.querySelector('[data-keep=cost] .row strong')?.textContent];
 });
 assert.deepEqual(result,['1234567','1234567','','780','',111,'$ 100']);
 assert.deepEqual(errors,[]);console.log('OK purchase');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
