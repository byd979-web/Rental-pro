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
 await p.goto('http://rental.test/index.html');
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
 const seed=await p.evaluate(()=>{
   D.vehicles.c0.name='BYD Song Plus';D.vehicles.c1={name:'Kia K5',plate:'01 B 202 BB'};
   const fine={vehicle:'c0',date:today,amount:200000};
   D.fines={one:{...fine},two:{...fine,amount:100000},gone:{...fine,void:true},paid:{...fine,paid:true},other:{...fine,vehicle:'c1',paid:true}};
   render();return JSON.stringify([D.fines,D.ops,D.rentals]);
 });
 // Кундузи фон оч қизғиш, тунда тўқ; ёзув фонда ўқилади (контраст 4,5 дан кам эмас)
 const look=async(card,theme)=>{
   const r=await card.evaluate(e=>{
     const n=c=>c.match(/[\d.]+/g).map(Number),lum=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};
     const stops=getComputedStyle(e).backgroundImage.match(/rgb\([^)]*\)/g).map(n),L=stops.map(lum);
     const low=[...e.querySelectorAll('h1,.k1sh b,.rp-rate,.k1sd,.k1sd b,.lastby,.cv-meta,.cv-meta b,.cv-meta small,.cv-dname,.cv-drv b,.cv-drv small')].filter(x=>x.textContent.trim()&&x.offsetParent).map(x=>{const t=lum(n(getComputedStyle(x).color));return [x.className||x.tagName,Math.min(...L.map(b=>(Math.max(t,b)+.05)/(Math.min(t,b)+.05)))]}).filter(x=>x[1]<4.5);
     return {L,red:stops.every(c=>c[0]>c[1]&&c[0]>c[2]),low};
   });
   assert(r.red);assert(theme==='light'?Math.min(...r.L)>.6:Math.max(...r.L)<.1,theme+' '+r.L);assert.deepEqual(r.low,[],theme);
 };
 for(const width of [320,360,390,430]){
   await p.setViewportSize({width,height:844});
   for(const theme of ['light','dark']){
     await p.evaluate(t=>{document.documentElement.dataset.theme=t;vsel='';render()},theme);
     for(const cls of ['.rp-listing','.k1s:not([data-loop])']){
       const row=p.locator(cls).filter({has:p.locator('[data-vopen="c0"]')});
       assert.equal(await row.count(),1);
       assert.match(await row.innerText(),/2 та жарима/);
       assert.equal(await row.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
       assert.equal(await p.locator(cls).filter({has:p.locator('[data-vopen="c1"]')}).locator('.rp-fine-count').count(),0);
       if(cls!=='.rp-listing'){assert.match(await row.innerText(),/ҳозир\s150\s000\sсўм/);await look(row,theme)}
       if(process.env.SHOTS&&width===390)await row.screenshot({path:process.env.SHOTS+'/'+theme+cls+'.png'});
     }
     for(const off of [false,true]){
       await p.evaluate(x=>{RPR.off=x;vsel='c0';render()},off);
       assert.match(await p.locator('.cv .rp-fine-count').first().innerText(),/2 та жарима/);
       assert.equal(await p.locator('.cv-hero [data-fineq]').count(),2);
       assert.equal(await p.locator('.cv-hero .rp-fine-count').count(),1);await look(p.locator('.cv-hero').first(),theme);
       assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     }
   }
 }
 assert.equal(await p.evaluate(()=>JSON.stringify([D.fines,D.ops,D.rentals])),seed);
 await p.evaluate(()=>{RPR.off=false;D.fines.one.paid=true;render()});
 assert.match(await p.locator('.cv .rp-fine-count').first().innerText(),/1 та жарима/);
 await p.evaluate(()=>{D.fines.two.paid=true;render()});
 assert.equal(await p.locator('.rp-fine-count').count(),0);
 assert.deepEqual(errors,[]);console.log('OK fines');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
