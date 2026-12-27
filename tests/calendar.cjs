// v320: кун баннери (Машиналар календари, ҳайдовчи ва машина календари) ва «Батафсил» ойнаси. Ҳақиқий босиш, ўйлаб топилган маълумот.
// Ишга тушириш: node tests/calendar.cjs   (расмлар: SHOTS=/папка)
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{
 const browser=await chromium.launch(),errors=[];
 async function run(width,theme,motion){
  const T=width+' '+theme+': ',c=await browser.newContext({viewport:{width,height:844},hasTouch:true,isMobile:true,reducedMotion:motion,serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1}),p=await c.newPage();
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.clock.setFixedTime(new Date('2026-12-24T07:00:00Z'));
  await p.goto('http://rental.test/index.html');
  await p.evaluate(theme=>{const day=n=>calAdd(today,n);window.day=day;for(const k of Object.keys(D))D[k]={};
   const nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов'];
   ['BYD Song Plus','Chevrolet Cobalt','Kia K5','BYD Seagull','Hongqi E-QM5'].forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:'01 A 10'+(i+1)+' AA',price:400000};if(nm[i])D.drivers['d'+i]={name:nm[i],phone:'+998900000000'}});
   [[400000,[-10,-3]],[300000,[-6]],[350000,[-1,-12]],[400000,[-8]]].forEach(([daily,off],i)=>{D.rentals['r'+i]={vehicle:'c'+i,driver:'d'+i,tenant:nm[i],from:day(-23),daily,offDays:0,offDates:off.map(day)}});
   let k=0;const pay=(i,n,a)=>{D.ops['o'+(++k)]={kind:'in',type:'Автомобиль ижараси',rental:'r'+i,vehicle:'c'+i,date:day(n),amount:a,method:'Банк картаси'}};
   for(let n=-23;n<=-1;n++){if(![-10,-3].includes(n))pay(0,n,n===-1?200000:400000);if(n!==-6)pay(1,n,n===-1?450000:300000);if(![-1,-12].includes(n))pay(2,n,350000);if(n!==-8&&n<-2)pay(3,n,400000)}pay(2,0,350000);
   document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='home';render();page='gantt';render()},theme);
  await p.waitForTimeout(350);
  const shot=async n=>{if(SHOTS&&width===390){await p.waitForTimeout(400);await p.screenshot({path:path.join(SHOTS,theme+'-'+n+'.png')})}};
  // Баннер: матни, катакка тегиб туриши, экран ичида ва устида ҳеч нарса йўқлиги
  const bn=()=>p.evaluate(()=>{const b=document.querySelector('#app .bn');if(!b)return null;const r=b.getBoundingClientRect(),c=b.parentElement.querySelector('.cal .sel,.gx-sel').getBoundingClientRect(),nav=document.querySelector('#nav').getBoundingClientRect(),
    hit=[[.1,.15],[.5,.5],[.5,.9]].every(([x,y])=>b.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y))),ax=r.left+parseFloat(b.style.getPropertyValue('--ax'));
   return{cls:b.className,t:b.innerText.replace(/[\u00a0\u202f\s]+/g,' '),gap:b.classList.contains('up')?c.top-r.bottom:r.top-c.bottom,in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=nav.top+1,hit,ax:Math.abs(ax-(c.left+c.width/2))<2,over:[...b.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth).map(e=>e.className+e.scrollWidth+'/'+e.clientWidth).join(),w:document.documentElement.scrollWidth<=innerWidth+1}});
  const good=b=>b&&Math.abs(b.gap-13)<1.5&&b.in&&b.hit&&b.ax&&!b.over&&b.w;
  const tapG=async(v,n)=>{const id=await p.evaluate(([v,n])=>v+'|'+day(n),[v,n]);await p.tap(`[data-gday="${id}"].gx`);await p.waitForTimeout(450)};
  ok(/Машиналар календари/.test(await p.innerText('#app h1')),T+'номи «Машиналар календари»');
  const sl=await p.evaluate(()=>document.querySelector('.gx-wrap').scrollLeft);
  await tapG('c0',-1);let b=await bn();ok(good(b)&&/part/.test(b.cls)&&/23 декабрь, чоршанба · BYD Song Plus/.test(b.t)&&/Қисман берди 200 000 сўм Кунлик 400 000 Қолди 200 000 Шу куни берган/.test(b.t)&&/Алишер Намунов/.test(b.t),T+'қисман берилган кун баннери шу катак тагида '+JSON.stringify(b));
  ok(sl>0&&await p.evaluate(()=>document.querySelector('.gx-wrap').scrollLeft)===sl,T+'босилганда жадвал жойидан силжимади');await shot('1-qisman');
  await p.tap('.bn-h button');await p.waitForTimeout(100);ok(!await bn(),T+'✕ баннерни ёпади');
  await tapG('c1',0);b=await bn();ok(good(b)&&/Қисман берди 150 000 сўм Кунлик 300 000 Қолди 150 000 Олдиндан, 23 декабрь куни берган/.test(b.t),T+'кечаги ортиқча пул бугунга ўтгани '+b.t);await shot('2-keyingi-kun');
  await p.tap('.bn-h button');await tapG('c1',-1);b=await bn();ok(good(b)&&/paid/.test(b.cls)&&/Тўлиқ берди 300 000 сўм Шу куни берган/.test(b.t)&&/тушди: 450 000 сўм\. 300 000 шу кунга, 150 000 кейинги кунларга/.test(b.t),T+'тўлиқ берилган кун, ортгани қаерга кетгани '+b.t);
  await p.tap('.bn-h button');await tapG('c2',-1);b=await bn();ok(good(b)&&/off/.test(b.cls)&&/Дам куни/.test(b.t),T+'дам куни');await shot('3-dam-kuni');
  await p.tap('.bn-h button');await tapG('c3',0);b=await bn();ok(good(b)&&/due/.test(b.cls)&&/Бермади 0 сўм Қолди 400 000 сўм/.test(b.t),T+'бермаган кун');
  await p.tap('.bn-h button');await tapG('c4',0);b=await bn();ok(good(b)&&/Ижара йўқ/.test(b.t),T+'бўш машина');
  await p.tap('.bn-h button');await tapG('c0',1);b=await bn();ok(good(b)&&/Ҳали келмаган кун Кунлик 400 000 сўм/.test(b.t),T+'келгуси кун');
  await p.tap('.bn-h button');await tapG('c0',-1);await p.tap('.bn-by');await p.waitForTimeout(500);ok(await p.evaluate(()=>dsel)==='d0',T+'баннердаги исм ҳайдовчини очади');
  // Ҳайдовчи: календар яшил карточканинг тагида, доим очиқ
  const pos=await p.evaluate(()=>{const h=document.querySelector('#app .dhero'),k=h.nextElementSibling;return{next:k.matches('.kc'),days:k.querySelectorAll('[data-calday]').length,fold:!!k.closest('details:not([open])'),target:k===document.getElementById('dcal')&&document.querySelectorAll('#dcal').length===1,visible:k.getClientRects().length>0,hid:k.querySelector('.cxs').hidden,h:k.offsetHeight}});
  ok(pos.next&&pos.days===31&&!pos.fold&&pos.target&&pos.visible&&pos.hid&&pos.h<720,T+'ҳайдовчи: календар яшил карточка тагида очиқ, узун қисми йиғилган '+JSON.stringify(pos));await shot('4-haydovchi');
  const green=await p.evaluate(()=>getComputedStyle(document.querySelector('.kc button.paid')).backgroundColor);ok(green==='rgb(21, 128, 61)',T+'тўланган кун яшил');
  const tapD=async(k,n)=>{const id=await p.evaluate(([k,n])=>k+'|'+day(n),[k,n]);await p.evaluate(id=>{const r=document.querySelector(`.cal [data-calday="${id}"]`).getBoundingClientRect();scrollBy(0,r.top-420)},id);await p.waitForTimeout(150);await p.tap(`.cal [data-calday="${id}"]`);await p.waitForTimeout(500)};
  await tapD('d:d0',-1);b=await bn();ok(good(b)&&/Қисман берди 200 000/.test(b.t),T+'ҳайдовчи календарида ҳам худди шу баннер '+JSON.stringify(b));await shot('5-haydovchi-banner');
  await tapD('d:d0',-22);b=await bn();ok(good(b)&&/2 декабрь/.test(b.t)&&/Тўлиқ берди 400 000/.test(b.t),T+'бошқа кун босилса баннер алмашади');await p.tap('.bn .bn-n');await p.waitForTimeout(150);ok(!await bn(),T+'баннернинг ўзи босилса ёпилади');
  await tapD('d:d0',-1);await p.tap('.bn-h button');await p.waitForTimeout(100);
  // «Батафсил»
  const sheet=()=>p.evaluate(()=>{const c=document.querySelector('.cxs:not([hidden])');if(!c)return null;const r=c.querySelector('.cxs-p').getBoundingClientRect(),f=c.getBoundingClientRect();return{full:f.top===0&&f.left===0&&Math.abs(f.height-innerHeight)<1&&Math.abs(f.width-innerWidth)<1,bot:Math.abs(r.bottom-innerHeight)<1,top:r.top>60,hit:[[.5,.03],[.5,.5],[.1,.97]].every(([x,y])=>c.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y))),k:c.querySelector('.cxs-k').innerText.replace(/\s+/g,' '),rows:c.querySelectorAll('.cal-nt li').length,day:c.querySelector('.dayp h3').textContent,small:[...c.querySelectorAll('.day-acts>button,.day-acts>details>summary,.cxs-t button')].filter(e=>e.offsetHeight<43.5||e.offsetWidth<43.5||e.scrollWidth>e.clientWidth+2).map(e=>e.innerText)}});
  await p.evaluate(()=>document.querySelector('.kc-b').scrollIntoView({block:'center'}));await p.waitForTimeout(400);await shot('6-tugma');await p.tap('.kc-b');await p.waitForTimeout(400);
  let s=await sheet();ok(s&&s.full&&s.bot&&s.top&&s.hit&&!s.small.length&&s.rows===24&&/20 тўлиқ 1 қисман 1 бермади 2 дам/.test(s.k)&&/24 декабрь/.test(s.day),T+'«Батафсил» пастдан чиқади, ҳисоб тўғри '+JSON.stringify(s));await shot('7-batafsil');
  // Ойна ичидан тўлов ёзиш: ойна очиқ қолади, ҳисоб янгиланади
  await p.tap('.cxs .daypay summary');await p.fill('.cxs .daypay [name=amount]','600000');await p.tap('.cxs .daypay button.p');await p.waitForTimeout(500);
  s=await sheet();ok(s&&/22 тўлиқ 0 қисман 0 бермади/.test(s.k)&&await p.evaluate(()=>ops().filter(o=>o.rental==='r0'&&o.date===today&&o.amount===600000).length)===1,T+'ойнадан битта тўлов ёзилди, ойна очиқ қолди '+JSON.stringify(s));
  await p.tap('.cxs [data-offtog]');await p.waitForTimeout(400);s=await sheet();ok(s&&/3 дам/.test(s.k)&&await p.evaluate(()=>D.rentals.r0.offDates.includes(today)),T+'ойнадан дам куни белгиланди');
  await p.goBack();await p.waitForTimeout(400);ok(!await sheet()&&await p.evaluate(()=>dsel==='d0'&&!document.documentElement.classList.contains('cs-on')),T+'«Орқага» фақат ойнани ёпади');
  await p.tap('.kc-b');await p.waitForTimeout(400);await p.touchscreen.tap(width/2,40);await p.waitForTimeout(400);ok(!await sheet(),T+'ташқарисига босилса ёпилади');
  await p.tap('.kc-b');await p.waitForTimeout(400);await p.tap('.cxs-t button');await p.waitForTimeout(400);ok(!await sheet()&&await p.evaluate(()=>dsel)==='d0',T+'✕ ёпади');
  // Машина карточкаси: календар ўз жойида, баннер ва ойна худди шундай
  await p.evaluate(()=>{dsel='';page='vehicles';vsel='c1';OPEN.cvcal=true;render()});await p.waitForTimeout(400);await tapD('c1',-1);b=await bn();ok(good(b)&&/Баҳодир Намунов/.test(b.t)&&/Тўлиқ берди 300 000/.test(b.t),T+'машина календарида ҳам шу баннер '+JSON.stringify(b));
  await p.evaluate(()=>{vsel='c0';render();vsel='c1';render()});ok(!await bn(),T+'бошқа карточкага ўтиб қайтилса баннер ёпиқ');
  // «Ижара календари»: «Гант» ва «Кун» йўқ, эски ҳолатдан қайтса ҳам саҳифа ишлайди
  const tabs=await p.evaluate(()=>{vsel='';page='calendar';CALV='g';render();return{t:[...document.querySelectorAll('.cal-tab')].map(x=>x.dataset.calv).join(),on:document.querySelector('.cal-tab.on').dataset.calv,d:document.querySelectorAll('.cal-d').length}});ok(tabs.t==='m,w,b'&&tabs.on==='m'&&tabs.d>=28,T+'«Гант» ва «Кун» олинди');
  await c.close()}
 try{await Promise.all([run(390,'light','no-preference'),run(320,'dark','reduce'),run(430,'dark','no-preference')]);ok(!errors.length,'саҳифада хато йўқ '+errors.join('; '))}
 catch(e){console.error(e.message);process.exitCode=1}finally{await browser.close()}
})();
