// v304: ҳайдовчи карточкаси очиқ турганда ёнга суриш. Ҳақиқий бармоқ ҳаракати (CDP), ўйлаб топилган маълумот. Ишга тушириш: node tests/drvswipe.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'',DATA=require('./fixture.js');
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{
 const browser=await chromium.launch(),errors=[];
 try{for(const motion of ['no-preference','reduce']){
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:motion,serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1}),p=await c.newPage();
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto('http://rental.test/index.html');
  await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];
   ['Намуна Биринчи','Намуна Иккинчи','Намуна Учинчи'].forEach((name,i)=>{D.drivers['x'+i]={name,phone:'+998900000000'}}); // ижараси йўқ
   document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='home';render();page='drivers';render()},DATA);
  const cdp=await c.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const drag=async(dx,dy=0,o={})=>{const x=o.x??195,y=o.y??300;await T('touchStart',x,y);for(let i=1;i<=6;i++){await T('touchMove',x+dx*i/6,y+dy*i/6);if(o.slow)await p.waitForTimeout(70)}if(o.hold)await o.hold();await T('touchEnd');await p.waitForTimeout(o.wait??320)};
  const st=()=>p.evaluate(()=>({id:dsel,page,y:scrollY,h:document.querySelector('#app .dh-n')?.textContent,pane:document.querySelectorAll('.ds-pane').length,tr:document.querySelector('#app').style.transform,on:document.documentElement.classList.contains('ds-on'),len:history.length}));
  const clean=s=>!s.pane&&!s.tr&&!s.on;
  const order=await p.evaluate(()=>drvSort(drvLF()).map(x=>x.d.id));assert(order.length===6);
  await p.evaluate(()=>document.querySelector('.dk-person').click());await p.waitForTimeout(700);
  let s=await st();const len=s.len;ok(s.id===order[0],motion+': рўйхатдан биринчи карточка очилди');
  await drag(150);s=await st();ok(s.id===order[0]&&clean(s),'биринчисида ўнгга сурилса ўз жойида қолади');
  for(let i=1;i<order.length;i++){await drag(-150);s=await st();assert(s.id===order[i]&&clean(s),'кейинги '+i+' '+JSON.stringify(s));assert(s.h===await p.evaluate(()=>D.drivers[dsel].name))}
  ok(true,'чапга суриш: ҳамма карточка рўйхат тартибида очилади');
  await drag(-150);s=await st();ok(s.id===order[5]&&clean(s),'охиргисида чапга сурилса ўз жойида қолади');
  await drag(150);s=await st();ok(s.id===order[4],'ўнгга суриш: олдинги ҳайдовчи');
  await drag(-60,0,{slow:true});s=await st();ok(s.id===order[4]&&clean(s),'озгина секин сурилса карточка қайтиб туради');
  await drag(10,-200);s=await st();ok(s.id===order[4]&&clean(s),'пастга айлантириш карточкани алмаштирмайди');
  await drag(-150,0,{x:10});ok((await st()).id===order[4],'экран четидан суриш телефоннинг ўзига қолади');
  ok((await st()).len===len,'суриш орқага қайтиш тарихини узайтирмайди');
  await p.evaluate(()=>history.back());await p.waitForTimeout(500);ok(await p.evaluate(()=>page==='drivers'&&!dsel),'«Орқага» бир босишда рўйхатга қайтади');
  // Сурилаётганда қўшни карточка кўринади ва қўйиб юборилгандан кейинги билан бир хил жойда туради; эгилган саҳифадан ҳам
  await p.evaluate(()=>document.querySelector('.dk-person').click());await p.waitForTimeout(700);await p.evaluate(()=>scrollTo(0,250));
  let a;await drag(-200,0,{hold:async()=>{a=await p.evaluate(()=>{const r=document.querySelector('.ds-pane .dhero').getBoundingClientRect();return{n:document.querySelector('.ds-pane .dh-n').textContent,x:r.left,y:r.top,w:r.width,h:r.height,k:Math.round(document.querySelector('.ds-pane .k1wrap').getBoundingClientRect().top)}});if(SHOTS&&motion!=='reduce')await p.screenshot({path:SHOTS+'/surish.png'})}});
  const z=await p.evaluate(()=>{const r=document.querySelector('#app .dhero').getBoundingClientRect();return{n:document.querySelector('#app .dh-n').textContent,y:r.top,w:r.width,h:r.height,k:Math.round(document.querySelector('#app .k1wrap').getBoundingClientRect().top),s:scrollY}});
  ok(a.n===z.n&&a.x>0&&a.x<390&&Math.abs(a.y-z.y)<1&&Math.abs(a.w-z.w)<1&&Math.abs(a.h-z.h)<1&&Math.abs(a.k-z.k)<=2&&z.s===0,'сурганда кейинги карточка ёнида кўринади, очилганда сакрамайди '+JSON.stringify([a,z]));
  // Маълумот янгиланиб саҳифа қайта чизилса ҳам суриш ишлайди
  await drag(-150,0,{hold:()=>p.evaluate(()=>render())});s=await st();ok(s.id===order[2]&&clean(s),'суриш пайтида маълумот янгиланса ҳам кейингиси очилади');
  await drag(150,0,{wait:0});await drag(150);s=await st();ok(s.id===order[0]&&clean(s),'кетма-кет тез суриш');
  // Карточка ичидаги ёнга айланадиган қатор ва ёзилаётган изоҳ
  const bar=await p.evaluate(()=>{const b=document.querySelector('#app .sec-bar');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return{y:r.top+r.height/2,o:b.scrollWidth-b.clientWidth}});
  if(bar.o>4){await drag(-150,0,{y:bar.y});s=await st();ok(s.id===order[0]&&await p.evaluate(()=>document.querySelector('#app .sec-bar').scrollLeft>0),'плиткалар қатори ўзи айланади, карточка алмашмайди')}
  await p.evaluate(()=>{scrollTo(0,0);document.querySelector('#app form[data-k="dnote"] textarea').value='Ёзилаётган изоҳ'});
  await drag(-150);s=await st();ok(s.id===order[0]&&await p.evaluate(()=>/Ёзилаётган/.test(document.querySelector('#app form[data-k="dnote"] textarea').value)),'сақланмаган изоҳ бор бўлса карточка алмашмайди');
  // Фильтр: фақат «Пассив» рўйхатидан очилса, фақат ўшалар орасида юради
  await p.evaluate(()=>{dsel='';LF.drv='off';render()});const off=await p.evaluate(()=>drvSort(drvLF()).map(x=>x.d.id));
  await p.evaluate(()=>document.querySelector('.dk-person').click());await p.waitForTimeout(700);
  const seen=[(await st()).id];for(let i=0;i<4;i++){await drag(-150);seen.push((await st()).id)}
  assert.deepEqual([...new Set(seen)],off);ok(off.length===3,'фильтр тартиби сақланади');
  // Машина карточкасидан очилса ҳамма ҳайдовчилар
  await p.evaluate(()=>{LF.drv='all';const r=list('rentals').find(r=>ropen(r)&&D.drivers[r.driver]);dsel='';vsel=r.vehicle;page='vehicles';render();document.querySelector('.cv-dbtn').click()});await p.waitForTimeout(700);
  ok(await p.evaluate(n=>dsIds().length===n,order.length),'машина карточкасидан очилса ҳамма ҳайдовчилар кетма-кет');
  await c.close()}
 assert.deepEqual(errors,[]);ok(true,'JS хатоси йўқ');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
