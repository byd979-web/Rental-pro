// v318: квартиранинг лицевой счётлари ва коммунал тўловлари: киритиш, такрор рақам, рўйхат, хабарномалар. Маълумот ўйлаб топилган.
// Ишга тушириш: node tests/apt-util.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)},N=t=>t.replace(/[\u00a0\u202f]/g,' ');
(async()=>{
 const browser=await chromium.launch(),errors=[];
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1});
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto('http://rental.test/index.html');
  await p.evaluate(()=>{
   for(const k of Object.keys(D))D[k]={};
   D.settings['rate-'+today]={rate:12000,date:today,auto:true};
   D.properties.p1={name:'Намуна 1',type:'Уй',address:'Намуна кўча',status:'Бўш'};D.properties.p2={name:'Намуна 2',type:'Уй',address:'Намуна кўча',status:'Бўш',accSvet:'1234567890'};
   D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',phone:'+998900000000',rent:150,start:calAdd(today,-40),day:+today.slice(8)};
   const o=(id,x)=>D.ops[id]={kind:'out',type:'Коммунал',date:today,method:'Банк картаси',...x};
   o('kx_a',{property:'p1',util:'svet',amount:150000,time:'14:20',receipt:'a',note:'Свет, Намуна 1, (бот)'});o('kx_b',{property:'p2',util:'gaz',amount:70000,receipt:'b'});o('kx_c',{property:'p1',util:'suv',amount:999000,void:true});o('m1',{property:'p1',amount:30000,date:calAdd(today,-70),note:'қўлда'});
   ncReceipts=[{id:'r1',contract_id:'apt:',status:'pending',amount:90000,created_at:new Date().toISOString()},{id:'r2',contract_id:'apt:p2',status:'pending',amount:80000,created_at:new Date().toISOString()}];ncReceiptState='ok';
   document.documentElement.classList.add('authed');document.documentElement.dataset.theme='light';PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;
   base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{D[c][id]=v}})})}});
  const view=pg=>p.evaluate(pg=>{asel=doc=vsel=dsel=sel=q=armed='';edit=null;page=pg;render();scrollTo(0,0)},pg),txt=async()=>N(await p.evaluate(()=>document.querySelector('#app').innerText)),flt=async()=>p.evaluate(()=>document.getElementById('flt')?.innerText||'');
  await view('properties');let t=await txt();
  ok(/Свет: 1234567890/.test(t),'рўйхатда лицевой счёт кўринади');
  ok(/2 та тўлов/.test(t)&&/220 000 сўм/.test(t)&&/Свет, Намуна 1/.test(t)&&/Газ, Намуна 2/.test(t)&&/30 000/.test(t)&&!/999 000/.test(t),'коммунал тўловлар: уйи ва жами, бекор қилингани кирмади');
  if(SHOTS)await p.screenshot({path:SHOTS+'/uylar.png',fullPage:true});
  const edit=async v=>{await view('properties');await p.locator('[data-edit="properties:p1"]').click();const f=p.locator('form[data-k="properties"]');for(const k in v)await f.locator(`[name="${k}"]`).fill(v[k]);if(SHOTS&&v.accGaz)await p.screenshot({path:SHOTS+'/forma.png'});await f.locator('button.p').click();await p.waitForTimeout(60);return p.evaluate(()=>D.properties.p1)};
  let r=await edit({accSvet:'12345 67-890'});ok(!r.accSvet&&/Намуна 2/.test(await flt()),'бошқа уйнинг рақами қабул қилинмади');
  r=await edit({accSvet:'123'});ok(!r.accSvet&&/қисқа/.test(await flt()),'қисқа рақам қабул қилинмади');
  r=await edit({accSvet:'22000 111-222',accGaz:'0055512345'});ok(r.accSvet==='22000111222'&&r.accGaz==='0055512345'&&r.accSuv===''&&r.name==='Намуна 1'&&r.address==='Намуна кўча','рақамлар тозаланиб сақланди, қолган маълумот ўзгармади');
  r=await edit({accGaz:''});ok(r.accGaz===''&&r.accSvet==='22000111222','бўш қолдирилса олинади, бошқаси қолади');
  await p.evaluate(()=>{sel='k1';page='contracts';render()});t=await txt();ok(/Коммунал тўловлар/.test(t)&&/150 000 сўм/.test(t)&&!/70 000/.test(t),'ижарачи саҳифасида фақат шу уйнинг коммунали');
  ok(await p.evaluate(()=>bhRcs().length)===0,'коммунал чеки ҳайдовчи чеклари сонига қўшилмади');
  ok(await p.evaluate(()=>{const L=JSON.stringify(ncItems());return L.includes('қайси уй, ботда танланг')&&L.includes('Коммунал чеки · Намуна 2')}),'хабарномада коммунал чеки деб туради');
  for(const w of[320,390,430]){await p.setViewportSize({width:w,height:844});await view('properties');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' px: сиғади')}
  ok(!errors.length,'саҳифада хато йўқ: '+errors.join('; '))
 }finally{await browser.close()}
 console.log('\n✅ Квартира коммунали: ҳаммаси жойида')
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
