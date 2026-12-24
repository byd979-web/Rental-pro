// v322: «Квартиралар» битта экранда: уй карточкалари, хона плиткалари, хона ва коммунал ойнаси. Маълумот ўйлаб топилган.
// Ишга тушириш: node tests/apt-page.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)},N=t=>t.replace(/[\u00a0\u202f]/g,' ').replace(/\s+/g,' ');
(async()=>{
 const browser=await chromium.launch(),errors=[];
 try{for(const file of['index.html','legacy.html']){
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1});
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto('http://rental.test/'+file);
  await p.evaluate(()=>{
   for(const k of Object.keys(D))D[k]={};D.settings['rate-'+today]={rate:12000,date:today,auto:true};
   let n=0;for(const[h,c]of[['Асака',4],['Глинки',5],['8 март',3],['Домрабад',1]])for(let j=1;j<=c;j++)D.properties['p'+(++n)]={name:h+' '+j,type:'Уй',address:'Намуна кўча',status:'Бўш'};
   D.properties.p12.status='Таъмирда';D.properties.p5.status='Ижарада';for(const k of['p1','p2','p3','p4'])Object.assign(D.properties[k],{accSvet:'1111100001',accGaz:'1111100002'});
   const c=(id,pr,rent,ago,x)=>D.contracts[id]={property:pr,tenant:'Намуна '+id,phone:'+998900000000',rent,start:calAdd(today,-ago),day:+calAdd(today,-ago).slice(8),...x},pay=(id,k,usd,ago)=>D.ops[id]={kind:'in',type:'Ижара',contract:k,amount:usd*12000,usd,usdRate:12000,date:calAdd(today,-ago),method:'Банк картаси'};
   c('k1','p1',150,20);pay('o1','k1',150,20);c('k2','p2',160,20);pay('o2','k2',60,20);c('k3','p3',150,0);c('k4','p13',300,10);pay('o4','k4',300,10);c('k5','p6',100,70,{end:calAdd(today,-5)});
   D.ops.x1={kind:'out',type:'Коммунал',property:'p1',util:'svet',amount:150000,date:today,receipt:'x1',method:'Банк картаси'};
   document.documentElement.classList.add('authed');document.documentElement.dataset.theme='light';PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;
   base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{D[c][id]=v}})})};page='home';render()});
  const view=pg=>p.evaluate(pg=>{hoClose();asel=doc=vsel=dsel=sel=q=armed='';edit=null;page=pg;render();scrollTo(0,0)},pg),room=async id=>N(await p.locator(`[data-ho="room|${id}"]`).innerText()),sheet=async()=>N(await p.locator('#hosh.on').innerText()),open=async k=>{await p.locator(`[data-ho="${k}"]`).click();return sheet()};
  await view('properties');
  ok(await p.locator('.ho').count()===4&&await p.locator('.rm').count()===13,file+': 4 та уй, 13 та хона');
  ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.querySelector('.ho:last-child').getBoundingClientRect().bottom<document.querySelector('#nav').getBoundingClientRect().top),'ҳаммаси битта экранда, пастки қатор остида қолмади');
  ok(await room('p1')==='1 тўлади'&&await room('p2')==='2 −$100'&&await room('p3')==='3 бугун'&&await room('p4')==='4 бўш'&&await room('p12')==='3 таъмир'&&await room('p5')==='1 бўш','хона ҳолатлари: тўлади, қарз, бугун, таъмир, бўш (шартномаси йўқ «Ижарада» ҳам бўш)');
  const top=N(await p.locator('.ho-s').innerText()),want=await p.evaluate(()=>usdT(homeData().debtU));
  ok(/^4 ижарада 9 бўш хона/.test(top)&&top.includes(N(want))&&/2 та қарздор/.test(top),'тепадаги жами қарз бош саҳифадаги билан бир хил, тугаган шартнома қарзи ҳам кирди: '+want);
  ok(/Свет ✓/.test(await p.locator('.ho',{hasText:'Асака'}).innerText())&&/Газ ✕/.test(await p.locator('.ho',{hasText:'Асака'}).innerText()),'коммунал уй карточкасида');
  if(SHOTS)await p.screenshot({path:SHOTS+'/'+file+'.png'});
  let s=await open('room|p2');ok(/Асака 2/.test(s)&&/Намуна k2/.test(s)&&/Қарзи \$ 100/.test(s)&&/20 кун ўтди/.test(s)&&/Тўланди/.test(s),'қарздор хона ойнаси');
  if(SHOTS)await p.screenshot({path:SHOTS+'/'+file+'-room.png'});
  await p.evaluate(()=>{D.ops.o9={...D.ops.o2,usd:100,amount:1200000};render()});await p.waitForTimeout(30);ok(/Қарзи йўқ/.test(await sheet()),'тўлов келса, очиқ ойна ҳам янгиланади');await p.evaluate(()=>{delete D.ops.o9;render()});
  await p.goBack();await p.waitForTimeout(80);ok(await p.locator('#hosh.on').count()===0&&await p.evaluate(()=>page)==='properties','«Орқага» фақат ойнани ёпади');
  await open('room|p2');await p.locator('#hosh [aria-label="Ёпиш"]').click();await p.waitForTimeout(80);ok(await p.locator('#hosh.on').count()===0&&await p.evaluate(()=>page)==='properties','✕ ёпади');
  await open('room|p2');await p.locator('#hosh [data-aptpay]').click();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='contracts'&&sel==='k2'&&!!document.querySelector('form.apt-pay')&&document.querySelector('form.apt-pay').elements.amount.value==='100'),'«Тўланди» формаси, қолган сумма билан');
  await p.goBack();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='properties'&&!sel),'формадан «Орқага» бир босишда рўйхатга қайтаради');
  s=await open('room|p4');ok(/Ижарага бериш/.test(s)&&!/Тўланди/.test(s),'бўш хона ойнаси');
  await p.locator('#hosh .go').click();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='contracts'&&document.querySelector('form[data-k="contracts"]').elements.property.value==='p4'),'шартномада ўша хона танланган');
  await view('properties');s=await open('util|p1');ok(/Асака, шу ой/.test(s)&&/Свет № 1111100001 150 000 сўм/.test(s)&&/Газ № 1111100002 тўланмаган/.test(s),'коммунал ойнаси');
  await p.locator('#hosh [data-p="hs_util"]').click();await p.waitForTimeout(80);ok(/Асака, 4 та хонага битта/.test(await p.locator('#app').innerText()),'ҳамма коммунал тўловлар саҳифаси');
  await view('properties');ok(/рақами ҳали ёзилмаган/.test(await open('util|p10')),'счёт рақами йўқ уй');
  await p.locator('#hosh [data-edit]').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>edit?.id==='p10'&&document.querySelector('form[data-k="properties"]').getClientRects().length>0),'«Счёт рақамини ёзиш» формани очади, форма йўқолмайди');
  await view('properties');ok(!await p.locator('form[data-k="properties"]').isVisible(),'форма ёпиқ, жой олмайди');
  await p.locator('.ho-add').click();ok(await p.locator('form[data-k="properties"]').isVisible(),'«+ Қўшиш» формани очади');
  await view('home');for(const th of['light','dark'])for(const w of[320,360,390,430,1280]){await p.setViewportSize({width:w,height:844});await p.evaluate(th=>{document.documentElement.dataset.theme=th},th);await view('properties');
   if(w<560)ok(await p.evaluate(()=>{const a=document.querySelector('.ho-add').getBoundingClientRect(),b=[...document.querySelectorAll('button')].filter(x=>getComputedStyle(x).position==='fixed'&&x.getClientRects().length).map(x=>x.getBoundingClientRect());return b.every(r=>r.left>=a.right||r.right<=a.left||r.top>=a.bottom||r.bottom<=a.top)}),w+' px: «+ Қўшиш» қўнғироқ остида қолмади');
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&![...document.querySelectorAll('.rm small,.ho-u span,.ho-s small')].some(e=>e.getBoundingClientRect().right>e.parentElement.getBoundingClientRect().right+1||e.getBoundingClientRect().left<e.parentElement.getBoundingClientRect().left-1)),`${w} px ${th}: сиғади`);
   if(SHOTS&&file==='index.html')await p.screenshot({path:`${SHOTS}/${w}-${th}.png`})}
  await p.evaluate(()=>document.documentElement.classList.add('ro'));await p.setViewportSize({width:390,height:844});await view('properties');await open('room|p2');
  ok(!await p.locator('#hosh .go').isVisible()&&!await p.locator('#hosh [data-edit]').isVisible()&&!await p.locator('.ho-add').isVisible(),'фақат кўрадиган ходимда тўлов ва таҳрирлаш йўқ');
  await p.close()}
  ok(!errors.length,'саҳифада хато йўқ: '+errors.join('; '))
 }finally{await browser.close()}
 console.log('\n✅ Квартиралар саҳифаси: ҳаммаси жойида')
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
