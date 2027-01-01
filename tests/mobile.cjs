const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const data=require('./fixture.js');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch();
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
  return r.fulfill({path:file});
 });
 await p.goto('http://rental.test/index.html');
 const view=(pg,theme)=>p.evaluate(([pg,theme,data])=>{
  for(const k of Object.keys(D))D[k]=data[k]||{};
  document.documentElement.classList.add('authed');document.documentElement.dataset.theme=theme;
  PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};
  document.querySelector('#msg').textContent='';
  VDISP['01A211AA']='car979.jpg';
  ready=true;pickAt=0;actNew=null;asel=doc=vsel=dsel=sel=q='';page=pg;edit=null;OPEN.bhmo=1;render();scrollTo(0,0);
 },[pg,theme,data]);
 fs.mkdirSync('mobile-previews',{recursive:true});
 await view('home','light');
 // v308: пастки қаторда «+», Назорат эса қўнғироқча ва «Барчаси»да
 assert.equal(await p.locator('#nav [data-p="hs_add"]').count(),1);
 assert.equal(await p.locator('#nav [data-p="control"]').count(),0);
 await p.locator('#app [data-nc-period="all"]').click({timeout:4000});
 assert(await p.evaluate(()=>page==='control'&&ncPeriod==='all'));
 assert(await p.evaluate(()=>+document.querySelector('#bell b').textContent===[...document.querySelectorAll('.nc-summary b')].reduce((a,b)=>a+Number(b.textContent),0)));
 await p.locator('.nc-summary [data-nc-period="now"]').click({timeout:4000});
 assert(await p.evaluate(()=>page==='control'&&ncPeriod==='now'));
 await p.locator('[data-nc-scope="driver"]').click({timeout:4000});
 assert(await p.evaluate(()=>ncScope==='driver'&&ncPeriod==='all'));
 await p.locator('#bell').click({timeout:4000});
 assert(await p.evaluate(()=>page==='control'&&ncScope==='all'));
 await p.locator('[data-nc-receipts]').click({timeout:4000});
 assert(await p.locator('#rcp.on').count());
 await p.locator('#rcx').click({timeout:4000});
 await p.waitForFunction(()=>!history.state?.ov);
 await p.locator('[data-goform="calendar:tasks"]').click({timeout:4000});
 assert(await p.locator('form[data-k="tasks"]').isVisible());
 for(const width of [320,360,390,430]){
  await p.setViewportSize({width,height:844});
  for(const theme of ['light','dark'])for(const pg of ['home','vehicles','drivers','calendar','money','menu','control']){
   await view(pg,theme);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&!!document.querySelector('#app > *')&&!document.querySelector('#app').textContent.includes('кўрсатиб бўлмади')),pg+theme+width);
   const palette=await p.evaluate(()=>{
    const style=sel=>getComputedStyle(document.querySelector(sel));
    const panel=({home:'.bh-h',vehicles:'.fleet .k1s:not(.rp-vacant):not([data-loop]):not(.rp-fine-open)',calendar:'.cal-head'})[page];
    const fine=page==='vehicles'&&document.querySelector('.fleet .k1s:not([data-loop]).rp-fine-open');
    return [style('body').backgroundColor,style('#nav').backgroundColor,panel?style(panel).backgroundImage:null,fine?getComputedStyle(fine).backgroundImage:null];
   });
   const day=theme==='light';
   assert.equal(palette[0],day?'rgb(224, 245, 233)':'rgb(16, 18, 20)',pg+theme+width);
   assert.equal(palette[1],day?'rgb(255, 255, 255)':'rgb(25, 29, 32)');
   if(pg==='home')assert(palette[2].includes('rgb(0, 121, 79)'),pg+theme+palette[2]);
   else if(palette[2])assert.equal(palette[2].includes('rgb(0, 102, 73)'),day,pg+theme+palette[2]);
   if(pg==='vehicles'){assert(palette[2], 'non-fine card must be present');assert(palette[3], 'fine card must be present');assert(palette[3].includes(day?'rgb(255, 244, 243)':'rgb(107, 31, 41)'), 'fine card red palette '+theme+palette[3]);}
   if(pg==='calendar')assert(await p.evaluate(()=>document.querySelector('.cal-box').offsetHeight<650&&document.querySelectorAll('.cal-wk .cal-bar').length===0&&document.querySelectorAll('.cal-d small').length>=28));
   if(pg==='vehicles')assert(await p.locator('.fleet .k1s:not([data-loop]) .rp-open').count());
   if(pg==='home')assert.equal(await p.locator('.rp-grid button').count(),4);
   if(pg==='control')assert(await p.evaluate(()=>[...document.querySelectorAll('.nc-hero button')].length===3&&[...document.querySelectorAll('.nc-hero button')].every(b=>getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(b.querySelector('b')).color==='rgb(255, 255, 255)')),'visible alert counters');
   if(width===390)await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.closest(".fleet")&&i.getBoundingClientRect().left<innerWidth).map(i=>i.decode())));
   if(width===390)await p.screenshot({path:'mobile-previews/'+pg+'-'+theme+'.png'});
  }
 }
 for(const width of [320,360,390,430]){
  await p.setViewportSize({width,height:844});
  for(const theme of ['light','dark']){
   for(const mode of ['car','apt']){
    await p.evaluate(m=>localStorage.setItem('rp-hmv',m),mode);
    await view('home',theme);
    assert.equal(await p.locator('.rp-summary').count(),0);
    assert.equal(await p.locator('.nh-ban').count(),1);
    if(width===390)await p.screenshot({path:'mobile-previews/'+mode+'-'+theme+'.png'});
   }
   await p.evaluate(()=>localStorage.setItem('rp-hmv','all'));
   await view('vehicles',theme);
   await p.evaluate(()=>{D.drivers.d1.name='Хайдовчи Намуна Абдурахмонович';vsel='a';render();scrollTo(0,0)});
   assert(await p.evaluate(()=>{const n=document.querySelector('.cv-dname');return n&&n.offsetWidth>innerWidth*0.46&&n.scrollWidth<=n.offsetWidth+1&&document.documentElement.scrollWidth<=innerWidth+1}),'driver width '+width);
   if(width===390)await p.screenshot({path:'mobile-previews/profile-'+theme+'.png'});
  }
 }
 await view('vehicles','light');
 await p.locator('[data-vehicle-tool="more"]').click({timeout:3000});
 assert(await p.locator('#ow-more').isVisible());
 await p.locator('[data-vehicle-tool="more"]').click({timeout:3000});
 assert(!await p.locator('#ow-more').isVisible());
 const vid=await p.locator('.fleet .k1s:not([data-loop]) .rp-open').first().getAttribute('data-vopen');
 await p.locator('[data-vehicle-tool="cost"]').click({timeout:3000});
 assert.equal(await p.evaluate(()=>document.querySelector('form[data-k="carex"]').elements.vehicle.value),vid);
 await view('home','light');
 assert.equal(await p.locator('#nav button').count(),5);
 await p.locator('#nav [data-p="money"]').click({timeout:3000});
 assert(await p.locator('[data-ledger]').count());
 await p.locator('[data-ledger]').click({timeout:3000});
 assert(await p.locator('.pay-acts').count());
 await view('menu','light');
 await p.locator('[data-layout]').click({timeout:3000});
 assert(await p.evaluate(()=>classic));
 await p.locator('[data-layout]').click({timeout:3000});
 assert(await p.evaluate(()=>!classic));
 await view('vehicles','light');
 await p.locator('.fleet .k1s:not([data-loop]) .rp-avatar').first().click({timeout:4000});
 assert(await p.locator('.dhero').count());
 await view('vehicles','light');
 await p.locator('.fleet .k1s:not([data-loop]) .rp-open').first().click({timeout:4000});
 assert(await p.locator('.cv-hero').count());
 await p.evaluate(()=>rentPdf(Object.keys(D.rentals)[0],false));
 assert(await p.locator('dialog.rp-contract[open]').count());
 await p.locator('dialog.rp-contract button').first().click();
 await p.emulateMedia({reducedMotion:'no-preference'});
 await view('home','dark');
 assert(await p.evaluate(()=>getComputedStyle(document.querySelector('.rp-grid button')).transitionDuration.includes('0.14s')));
 await view('home','light');
 assert(await p.evaluate(()=>{
  const strip=document.querySelector('.bh-ws');
  const before=hmv();
  const drag=(kind,x)=>{const e=new Event(kind,{bubbles:true});e.touches=e.changedTouches=[{clientX:x,clientY:250}];strip.dispatchEvent(e)};
  drag('touchstart',260);drag('touchmove',135);drag('touchend',90);
  if(hmv()!==before||!strip.isConnected)return false;
  strip.scrollLeft=strip.scrollWidth;
  const prior=strip.scrollLeft;
  render();
  return prior>0&&Math.abs(document.querySelector('.bh-ws').scrollLeft-prior)<2;
 }),'Waiting cars swipe and refresh keep dashboard position');
 await view('menu','light');
 assert(await p.evaluate(()=>[...E3D].every(cp=>rpGlyphs.has(cp))),'icon coverage');
 const toggle=p.locator('[data-rp-quiet]');
 await toggle.click({timeout:3000});
 assert(await p.evaluate(()=>rpReduce()&&localStorage.getItem('rp-quiet')==='1'));
 await view('vehicles','dark');
 assert(await p.evaluate(()=>document.querySelectorAll('.e3d > svg').length>0&&document.querySelectorAll('.e3d:not(:has(svg))').length===0));
 await view('menu','dark');
 await toggle.click({timeout:3000});
 assert(await p.evaluate(()=>!rpReduce()));
 await view('vehicles','light');
 await p.locator('.fleet .k1s:not([data-loop]) .rp-open').first().click({timeout:3000});
 await p.waitForFunction(()=>document.querySelector('.cv-hero')?.getAnimations().some(a=>a.effect.getTiming().duration===410),null,{timeout:3000});
 await p.emulateMedia({reducedMotion:'reduce'});
 assert(await p.evaluate(()=>rpReduce()));
 assert.deepEqual(errors,[]);
 console.log('Mobile: 56 page/theme/width combinations, profile navigation, motion and offline contract passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
