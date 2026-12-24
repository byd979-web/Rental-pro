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
  ok(await room('p1')==='1 тўлади '+await p.evaluate(()=>mDay(state(D.contracts.k1).next).slice(0,-5))&&await room('p2')==='2 −$100'&&await room('p3')==='3 бугун'&&await room('p4')==='4 бўш'&&await room('p12')==='3 таъмир'&&await room('p5')==='1 бўш','хона ҳолатлари: тўлади, қарз, бугун, таъмир, бўш (шартномаси йўқ «Ижарада» ҳам бўш)');
  const top=N(await p.locator('.ho-s').innerText()),want=await p.evaluate(()=>usdT(homeData().debtU));
  ok(/^4 ижарада 9 бўш хона/.test(top)&&top.includes(N(want))&&/2 та қарздор/.test(top),'тепадаги жами қарз бош саҳифадаги билан бир хил, тугаган шартнома қарзи ҳам кирди: '+want);
  ok(/Свет ✓/.test(await p.locator('.ho',{hasText:'Асака'}).innerText())&&/Газ ✕/.test(await p.locator('.ho',{hasText:'Асака'}).innerText()),'коммунал уй карточкасида');
  if(SHOTS)await p.screenshot({path:SHOTS+'/'+file+'.png'});
  const soon=await p.evaluate(()=>{const C=D.contracts,P=D.ops,keep=[C.k3,P.z3];const R=[4,3,2,1,0].map(n=>{const d=calAdd(today,n);C.k3={...keep[0],start:calAdd(d,-40),day:+d.slice(8)};P.z3={kind:'in',type:'Ижара',contract:'k3',amount:1,usd:150,usdRate:12000,date:today};render();const b=document.querySelector('[data-ho="room|p3"]');return[state(C.k3).next===d,b.className.split(' ')[1],b.querySelector('small').textContent,!!b.querySelector('.nx'),remPopData().A?.length].join('|')});C.k3=keep[0];delete P.z3;render();return R});
  ok(soon[0].startsWith('true|pd|тўлади|true')&&soon[1].startsWith('true|fx|3 кун|false')&&soon[2].startsWith('true|fx|2 кун|')&&soon[3].startsWith('true|fx|эртага|')&&soon[4].startsWith('true|fx|бугун|'),'4 кун қолганда яшил, 3 кундан сариқ бўлиб санайди: '+soon.join(' '));
  const wide=await p.evaluate(()=>{D.contracts.kw={property:'p7',tenant:'Намуна kw',rent:100,start:calAdd(today,-20),day:28};const c=D.contracts.kw;let k=0;for(let d=c.start;!d.endsWith('-09-28');d=calAdd(d,1))if(d.endsWith('-28'))k++;D.ops.zw={kind:'in',type:'Ижара',contract:'kw',amount:1,usd:100*k,usdRate:12000,date:today};render();return document.querySelector('[data-ho="room|p7"] .nx').textContent});
  for(const w of[320,360,390]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(40);ok(await p.evaluate(()=>{const e=document.querySelector('[data-ho="room|p7"] .nx'),a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return a.left>=b.left&&a.right<=b.right}),'энг узун сана 5 та хонали уйда ҳам сиғади: '+wide+', '+w+' px')}
  await p.evaluate(()=>{delete D.contracts.kw;delete D.ops.zw;render()});
  let s=await open('room|p2');ok(/Асака 2/.test(s)&&/Намуна k2/.test(s)&&/Қарзи \$ 100/.test(s)&&/20 кун ўтди/.test(s)&&/Тўланди/.test(s),'қарздор хона ойнаси');
  if(SHOTS)await p.screenshot({path:SHOTS+'/'+file+'-room.png'});
  await p.evaluate(()=>{D.ops.o9={...D.ops.o2,usd:100,amount:1200000};render()});await p.waitForTimeout(30);ok(/Қарзи йўқ/.test(await sheet()),'тўлов келса, очиқ ойна ҳам янгиланади');await p.evaluate(()=>{delete D.ops.o9;render()});
  await p.goBack();await p.waitForTimeout(80);ok(await p.locator('#hosh.on').count()===0&&await p.evaluate(()=>page)==='properties','«Орқага» фақат ойнани ёпади');
  await open('room|p2');await p.locator('#hosh [aria-label="Ёпиш"]').click();await p.waitForTimeout(80);ok(await p.locator('#hosh.on').count()===0&&await p.evaluate(()=>page)==='properties','✕ ёпади');
  await open('room|p2');await p.locator('#hosh [data-aptpay]').click();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='contracts'&&sel==='k2'&&!!document.querySelector('form.apt-pay')&&document.querySelector('form.apt-pay').elements.amount.value==='100'),'«Тўланди» формаси, қолган сумма билан');
  await p.goBack();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='properties'&&!sel),'формадан «Орқага» бир босишда рўйхатга қайтаради');
  s=await open('room|p4');ok(/Ижарага бериш/.test(s)&&!/Тўланди/.test(s),'бўш хона ойнаси');
  await p.locator('#hosh .go').click();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='contracts'&&document.querySelector('form[data-k="contracts"]').elements.property.value==='p4'),'шартномада ўша хона танланган');
  await view('properties');s=await open('util|p1');const Y=await p.evaluate(()=>today.slice(0,4));
  ok(/Свет № 1111100001 150 000 сўм/.test(s)&&/Газ № 1111100002 Тўланди/.test(s)&&/Сув Тўланди/.test(s)&&/Иссиқлик Тўланди/.test(s)&&/Чиқинди Тўланди/.test(s)&&/Бошқа коммунал Тўланди/.test(s)&&s.includes('Солиқ '+Y+' Тўланди'),'уй ойнаси: солиқ ва ҳамма коммунал турлари, тўланмаганида «Тўланди» тугмаси');
  if(SHOTS)await p.screenshot({path:SHOTS+'/'+file+'-util.png'});
  const opsN=()=>p.evaluate(()=>Object.keys(D.ops).length),fill=async(key,v)=>{await p.locator(`#hosh [data-ho="pay|p1|${key}"]`).click();const f=p.locator('#hosh form');for(const k in v)await(k==='year'||k==='part'?f.locator(`[name="${k}"]`).selectOption(v[k]):f.locator(`[name="${k}"]`).fill(v[k]));if(SHOTS&&key==='nalog')await p.screenshot({path:SHOTS+'/'+file+'-nalog.png'});await f.locator('button.p').click();await p.waitForTimeout(120)};
  const n0=await opsN(),had=await p.evaluate(()=>sum(ops().filter(o=>o.kind==='out')));
  await fill('chiq',{amount:'45000'});s=await sheet();ok(/Чиқинди 45 000 сўм/.test(s)&&await opsN()===n0+1,'чиқинди пули ёзилди, ойна ўзи янгиланди');
  ok(await p.evaluate(()=>{const o=Object.values(D.ops).find(o=>o.util==='chiq');return o.kind==='out'&&o.type==='Коммунал'&&o.property==='p1'&&o.amount===45000&&o.note==='Чиқинди, Асака'&&!o.contract}),'битта харажат ёзуви, уйнинг биринчи хонасида, изоҳи билан');
  await p.locator('#hosh [data-ho="pay|p1|issiq"]').click();await p.locator('#hosh [name="amount"]').fill('77');await p.evaluate(()=>render());await p.waitForTimeout(40);ok(await p.locator('#hosh [name="amount"]').inputValue()==='77','бошқа ёзув келиб экран янгиланса, ёзилаётган сумма ўчмайди');await p.locator('#hosh [data-ho="util|p1"]').click();
  await fill('nalog',{amount:'300000',part:'1'});s=await sheet();ok(/қисман тўланди 300 000 сўм/.test(s)&&/Солиқ ½/.test(await p.locator('.ho',{hasText:'Асака'}).innerText()),'солиқнинг бир қисми тўлиқ деб кўрсатилмайди');
  await fill('nalog',{amount:'200000'});s=await sheet();ok(/Солиқ \d+ тўланди 500 000 сўм/.test(s)&&/Солиқ ✓/.test(await p.locator('.ho',{hasText:'Асака'}).innerText()),'қолгани тўлангач, солиқ «тўланди», 4 та хонага битта');
  ok(!/Солиқ ✓/.test(await p.locator('.ho',{hasText:'Глинки'}).innerText()),'бошқа уйга тегмади');
  ok(await p.evaluate(y=>!taxNow('p1',String(+y-1)).L.length&&!taxNow('p1',String(+y+1)).L.length,Y),'бошқа йил тўланмаган бўлиб туради');
  ok(await p.evaluate(()=>sum(ops().filter(o=>o.kind==='out')))===had+545000&&await opsN()===n0+3,'харажатга бир мартадан қўшилди');
  ok(await p.evaluate(()=>{const j=JSON.stringify(repData(today,today));return !j.includes('"Асака 1"')&&j.includes('Асака (коммунал)')}),'ҳисоботда уй номи билан');
  ok(await p.evaluate(y=>{D.ops.bot={kind:'out',type:'Коммунал',util:'nalog',property:'p6',year:y,amount:10,date:today,receipt:'z'};const a=taxNow('p5').done&&!utilNow('p5').length;D.ops.bot={...D.ops.bot,year:undefined};const b=taxNow('p5').done;D.ops.bot.void=true;const c=taxNow('p5').done;delete D.ops.bot;return a&&b&&!c},Y),'бот ёзган солиқ ҳам «тўланди» қилади, ойлик коммуналга аралашмайди, бекор қилингани ҳисобга кирмайди');
  await p.locator('#hosh [data-ho^="fix|"]').first().click();await p.waitForTimeout(120);ok(await p.evaluate(()=>page==='money'&&!!document.querySelector('form[data-k="fix"]')),'тўланган сумма босилса, таҳрирлаш очилади');
  await view('properties');await open('util|p1');
  await p.locator('#hosh [data-p="hs_util"]').click();await p.waitForTimeout(80);const t0=await p.locator('#app').innerText();ok(/Асака, 4 та хонага битта/.test(t0)&&/Солиқ \d{4}: тўланди, 500/.test(N(t0))&&/Солиқ \d{4}: тўланмаган/.test(N(t0)),'ҳамма коммунал тўловлар саҳифаси');
  await view('properties');ok(/Счёт рақамлари/.test(await open('util|p10')),'счёт рақами йўқ уй');
  await p.locator('#hosh [data-edit]').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>edit?.id==='p10'&&document.querySelector('form[data-k="properties"]').getClientRects().length>0),'«Счёт рақамлари» формани очади, форма йўқолмайди');
  const fr=p.locator('form[data-k="properties"]');await fr.locator('[name="accNalog"]').fill('10:01 abc');await fr.locator('button.p').click();await p.waitForTimeout(80);ok(!await p.evaluate(()=>D.properties.p10.accNalog),'кадастр рақамида ҳарф қабул қилинмайди');
  await fr.locator('[name="accNalog"]').fill(' 10:01:02:03:04:0005 ');await fr.locator('[name="accChiq"]').fill('777 888 99');await p.evaluate(()=>document.getElementById('flt').classList.remove('on'));await fr.locator('button.p').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>['p10','p11','p12'].every(i=>D.properties[i].accNalog==='10:01:02:03:04:0005'&&D.properties[i].accChiq==='77788899')&&!D.properties.p1.accNalog),'кадастр ва чиқинди рақами уйнинг ҳамма хонасига ўтди');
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
