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
 await p.evaluate(()=>{
  for(let i=1;i<24;i++)D.vehicles['c'+i]={name:'Demo '+i,plate:'01 A '+(101+i)+' AA'};
  render();
 });
 const list=p.locator('.fleet.k1sw');
 const real='.k1s:not([data-loop])';
 assert.equal(await list.locator(real).count(),24);assert.equal(await list.locator('[data-loop][aria-hidden=true]').count(),2);
 const order=await list.locator(real+' .rp-open').evaluateAll(a=>a.map(x=>x.dataset.vopen));
 // Ҳақиқий бармоқ: браузернинг ўзи суради (touchcancel ҳам шундан келади), scrollLeft кодда ўзгартирилмайди
 const cdp=await p.context().newCDPSession(p);
 const drag=async(dx,fling=false,ms=12)=>{const b=await list.boundingBox(),x=b.x+b.width/2-dx/2,y=b.y+b.height*.45,t=(type,px)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y,id:1}]});
  await t('touchStart',x);for(let i=1;i<=8;i++){await t('touchMove',x+dx*i/8);await p.waitForTimeout(ms)}if(!fling)for(let i=0;i<4;i++){await p.waitForTimeout(40);await t('touchMove',x+dx+(i%2))}await t('touchEnd');await p.waitForTimeout(700)};
 const now=()=>p.evaluate(()=>{const w=document.querySelector('.k1sw.fleet'),a=w.getBoundingClientRect(),c=[...w.children].map(x=>{const r=x.getBoundingClientRect();return {id:x.querySelector('[data-vopen]').dataset.vopen,loop:!!x.dataset.loop,d:Math.abs(r.left+r.width/2-a.left-a.width/2)}}).sort((x,y)=>x.d-y.d)[0];return {...c,pos:fleetPosition(),dot:[...w.nextElementSibling.children].findIndex(x=>x.className==='on')}});
 const at=async(i,why)=>{const r=await now();assert.equal(r.id,order[i],why);assert.equal(r.loop,false,why);assert(r.d<2,why+' ўртада '+r.d);assert.equal(r.pos,order[i],why);assert.equal(r.dot,i,why+' нуқта')};
 for(const width of [320,360,412]){
  await p.setViewportSize({width,height:844});await p.evaluate(()=>{render();restoreFleet('')});await p.waitForTimeout(250);
  const d=Math.round(width*.6);
  await at(0,width+' бошида');
  await drag(d);await at(23,width+' ўнгга: биринчидан охиргисига');
  await drag(d);await at(22,width+' яна ўнгга');
  await drag(-d);await drag(-d);await at(0,width+' чапга: охиргисидан биринчисига');
  await drag(-d);await at(1,width+' чапга');
  await drag(-40);await at(1,width+' озгина сурилса жойида қолади');
  // Тез силтаб сурилса ҳам четда қотмайди: ҳар доим ҳақиқий карточкада тўхтайди
  await p.evaluate(()=>restoreFleet(''));for(let i=0;i<3;i++){await drag(d,true);const r=await now();assert.equal(r.loop,false,width+' тез '+i);assert(r.d<2,width+' тез ўртада '+r.d);assert.equal(r.dot,order.indexOf(r.id),width+' тез нуқта')}
  assert.notEqual((await now()).id,order[0],width+' тез сурилганда айланди');await p.evaluate(id=>restoreFleet(id),order[1]);
  // янгиланишда жой йўқолмайди
  await p.evaluate(()=>render());await p.waitForTimeout(200);await at(1,width+' қайта чизиш');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 // Ўтиш пайтида сакраш йўқ: нусха ва ўзи бир хил кўринади
 assert(await p.evaluate(()=>{const c=[...document.querySelector('.k1sw.fleet').children],h=x=>x.innerHTML;return h(c[0])===h(c[24])&&h(c[25])===h(c[1])}));
 // Нусха турган пайтда босилса ҳам шу машина очилади
 await p.evaluate(()=>{const w=document.querySelector('.k1sw.fleet');w.scrollLeft=0});await list.locator('[data-loop] .rp-open').first().evaluate(e=>e.click());
 assert.equal(await p.evaluate(()=>vsel),order[23]);
 // 1 та машинада нусха ҳам, нуқта ҳам йўқ
 await p.evaluate(()=>{for(const k in D.vehicles)if(k!=='c0')delete D.vehicles[k];vsel='';page='vehicles';render()});
 assert.equal(await list.locator('.k1s').count(),1);
 assert.deepEqual(errors,[]);console.log('OK: 24 cars loop both ways, three widths, real touch');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
