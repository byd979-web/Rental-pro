// 3-иш (эга 29.12: «Экран чақнаши, сакраши, икки марта очилиши ва осилиб қолиши бартараф этилсин»). Сунъий маълумот, ташқи тармоқ йўқ.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});p.setDefaultTimeout(4000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 // Record actual browser click-arrival times before the application's capture listener.
 // CDP and a busy browser can delay a nominal 40/90/200 ms gap beyond the 400 ms protection.
 await p.addInitScript(()=>{window.__rpClickTimes=[];window.addEventListener('click',e=>{if(e.isTrusted)window.__rpClickTimes.push(performance.now())},true)});
 await p.goto('http://rental.test/index.html');
 await p.evaluate(async()=>{
  const DATA=window.DATA={vehicles:{},drivers:{},rentals:{},ops:{}};
  for(let i=0;i<12;i++){DATA.vehicles['c'+i]={name:'Demo '+i,plate:'01 A '+(101+i)+' AA'};DATA.drivers['d'+i]={name:'Demo Driver '+i};DATA.rentals['r'+i]={vehicle:'c'+i,driver:'d'+i,tenant:'Demo Driver '+i,from:today,daily:300000,offDays:0}}
  for(let i=0;i<6;i++)DATA.ops['o'+i]={date:today,kind:'in',type:'Автомобиль ижараси',amount:300000,method:'Нақд',rental:'r'+i,vehicle:'c'+i};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};
  const cbs={};window.send=c=>cbs[c]({docs:Object.entries(DATA[c]||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}))});
  const fake={collection:q=>{const c=q.split('/').pop();return{doc:()=>({set:async()=>{}}),onSnapshot:f=>{cbs[c]=f;setTimeout(()=>send(c),5);return()=>{}}}}};
  window.claude={use:async k=>k==='db'?fake:{id:async()=>'u1'}};for(const k in D)D[k]={};db=null;ready=false;got.clear();await start();
  for(let i=0;i<200&&!(ready&&got.size===ALL);i++)await new Promise(r=>setTimeout(r,20));
  window.sendAll=async()=>{for(const c in cbs)send(c);await new Promise(r=>setTimeout(r,250))};
  window.go=pg=>{doc=sel=vsel=dsel=asel='';actNew=null;edit=null;fix='';page=pg;render();scrollTo(0,0)}});
 // 1. Чақнаш: айнан ўша маълумот қайта келса, экрандаги элементлар жойида қолади
 for(const pg of ['home','vehicles','drivers','money']){
  await p.evaluate(x=>go(x),pg);await p.waitForTimeout(500);
  assert.equal(await p.evaluate(async()=>{const n=document.querySelector('#app').firstElementChild;await sendAll();return n===document.querySelector('#app').firstElementChild}),true,pg+' бекорга қайта чизилди');
 }
 // Маълумот ўзгарса, дарҳол кўринади
 await p.evaluate(()=>go('vehicles'));
 assert.equal(await p.evaluate(async()=>{DATA.vehicles.c0.name='Янги ном';await sendAll();return document.querySelector('#app').innerText.toLowerCase().includes('янги ном')}),true,'ўзгариш кўринмади');
 // Экрандаги нусха ўзгариб, серверники эскича қолса (сақланмаган ёзув), сервердагиси қайта кўринади
 assert.equal(await p.evaluate(async()=>{D.vehicles.c0.name='Хато ном';render();await sendAll();return document.querySelector('#app').innerText.toLowerCase().includes('хато ном')}),false,'сақланмаган ёзув экранда қолди');
 // Бир дақиқадан кейин барибир янгиланади («неча дақиқа олдин» ёзувлари учун)
 assert.equal(await p.evaluate(async()=>{lastDraw=Date.now()-61000;const n=document.querySelector('#app').firstElementChild;await sendAll();return n===document.querySelector('#app').firstElementChild}),false,'бир дақиқадан кейин янгиланмади');
 // Бош саҳифа чизиғи: биринчи очилганда ўсади, ўзгаришсиз қайта чизилганда жойида туради
 const bar=()=>p.evaluate(()=>getComputedStyle(document.querySelector('#app .bh-h .pr u')).animationName);
 await p.evaluate(()=>go('home'));assert.equal(await bar(),'bh-gr');await p.evaluate(()=>render());assert.equal(await bar(),'none');
 // Сакраш: саҳифа алмашаётганда ҳам пастки қатор жойидан қимирламайди, экран кенгайиб кетмайди
 for(const w of [360,390])for(const[from,to]of [['home','vehicles'],['vehicles','menu'],['menu','home'],['home','money']]){
  await p.setViewportSize({width:w,height:844});await p.evaluate(x=>go(x),from);await p.waitForTimeout(600);
  const r=await p.evaluate(async to=>{const n=document.querySelector('#nav'),y0=Math.round(n.getBoundingClientRect().top),h0=innerHeight;n.querySelector('[data-p='+to+']').click();let bad='';const t=performance.now();
   while(performance.now()-t<450){const y=Math.round(n.getBoundingClientRect().top);if(!bad&&(Math.abs(y-y0)>14||innerHeight!==h0||document.documentElement.scrollWidth>document.documentElement.clientWidth))bad=[y0,y,h0,innerHeight,document.documentElement.scrollWidth].join(' ');await new Promise(r=>requestAnimationFrame(r))}return bad},to);
  assert.equal(r,'',w+' '+from+' → '+to+' сакради: '+r)}
 // 2. Икки марта очилиш: тез иккинчи босиш янги экрандаги тугмага тушмайди
 const cdp=await p.context().newCDPSession(p),tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 await p.evaluate(()=>{window.heard=[];document.addEventListener('click',e=>heard.push(e.target.closest('button,a')?.outerHTML.slice(0,50)||'-'),true)});
 for(const gap of [40,90,200]){
  let exercised=false;
  for(let attempt=0;attempt<5&&!exercised;attempt++){
   await p.evaluate(()=>{go('home');heard.length=0;window.__rpClickTimes.length=0});await p.waitForTimeout(600);
   const h=await p.evaluate(()=>history.length),x=await p.locator('#nav [data-p=vehicles]').boundingBox();
   // Dispatch each tap as a pair without waiting for the renderer's click response.
   // This schedules the second physical touch relative to the first, not after render.
   const pair=()=>Promise.all([cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x.x+x.width/2,y:x.y+x.height/2}]}),cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})]);
   const first=pair();await p.waitForTimeout(gap);await Promise.all([first,pair()]);await p.waitForTimeout(700);
   const {times,...r}=await p.evaluate(()=>({page,y:scrollY,n:heard.length,h:history.length,times:window.__rpClickTimes.slice()}));
   assert.equal(times.length,2,'two real click events reached the browser');
   // A delayed second arrival outside the actual 400 ms contract is not a double tap.
   // Require a valid timed sample; never count or skip an in-window failure.
   if(times[1]-times[0]>=400){console.log('CDP timing retry',gap,Math.round(times[1]-times[0]));assert.equal(r.page,'vehicles');assert.equal(r.h,h+1);continue}
   assert.deepEqual(r,{page:'vehicles',y:0,n:1,h:h+1},gap+' мс: '+JSON.stringify(r)+await p.evaluate(()=>heard.join(' ; ')));
   exercised=true;
  }
  assert.ok(exercised,'could not obtain a browser double tap inside the 400 ms window: '+gap);
 }
 // Оддий босишлар тўхтаб қолмайди: шу жойга кейинроқ босиш ҳам, бошқа жойга дарҳол босиш ҳам ишлайди
 {await p.evaluate(()=>go('home'));const x=await p.locator('#nav [data-p=vehicles]').boundingBox(),z=await p.locator('#nav [data-p=menu]').boundingBox();
  await tap(x.x+x.width/2,x.y+x.height/2);await p.waitForTimeout(60);await tap(z.x+z.width/2,z.y+z.height/2);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>page),'menu');
  await p.waitForTimeout(500);await p.evaluate(()=>{heard.length=0});await tap(z.x+z.width/2,z.y+z.height/2);await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>heard.length),1)}
 assert.deepEqual(errors,[]);
 console.log('smooth.cjs: айнан ўша маълумотда экран чизилмайди, ўзгариш дарҳол кўринади, иккинчи тез босиш бошқа тугмани очмайди');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
