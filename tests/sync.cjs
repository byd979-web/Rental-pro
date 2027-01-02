// v312: тўлов GPS тугашини кутмайди; янги версия чиққанда тўлдирилаётган форма ўчмайди.
// Маълумот ўйлаб топилган. Ишга тушириш: node tests/sync.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const F=require('./fixture.js');
const root=path.resolve(__dirname,'..');
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{const b=await chromium.launch(),errors=[];try{
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 // сохта service worker: янги версия чиқишини тест ўзи бошқаради (https керак, шунинг учун манзил https)
 await ctx.addInitScript(()=>{const L=[];window.__sw=()=>L.forEach(f=>f());Object.defineProperty(navigator,'serviceWorker',{value:{controller:{},addEventListener:(t,f)=>t==='controllerchange'&&L.push(f),register:async()=>({update(){}})}})});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));let loads=0;
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='https://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();if(u.pathname==='/index.html')loads++;return r.fulfill({path:f})});
 await p.goto('https://rental.test/index.html');await p.waitForTimeout(800);
 const boot=()=>p.evaluate(async DATA=>{
  window.__cb={};window.__n=0;const R0=render;window.render=function(){window.__n++;return R0.apply(this,arguments)};
  window.__put=(c,X)=>window.__cb[c]({docs:Object.entries(X||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}))});
  const fake={collection:q=>{const c=q.split('/').pop();return{doc:()=>({set:async()=>{}}),onSnapshot:f=>{window.__cb[c]=f;setTimeout(()=>window.__put(c,DATA[c]),5);return()=>{}}}}};
  window.claude={use:async k=>k==='db'?fake:{id:async()=>'u1'}};document.documentElement.classList.add('authed');
  for(const k in D)D[k]={};db=null;ready=false;got.clear();await start();for(let i=0;i<100&&!(ready&&got.size===ALL);i++)await new Promise(r=>setTimeout(r,20));page='home';HDO=0;render();await new Promise(r=>setTimeout(r,200))},F);
 await boot();
 const r=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),T=()=>+document.querySelector('.bh-h .sum b').textContent.replace(/\D/g,'');
  const rid=list('rentals').find(r=>ropen(r)&&!r.void).id,R=D.rentals[rid],ops0=JSON.parse(JSON.stringify(D.ops)),veh=JSON.parse(JSON.stringify(D.vehicles));
  const v0=Object.keys(veh)[0],gps1=i=>({...veh,[v0]:{...veh[v0],gpsSpeed:10+i}}); // 3-иш: ўзгаришсиз ёзув умуман чизилмайди, шунинг учун GPS қиймати ҳар сафар бошқа
  let done;const gps=holdRender(()=>new Promise(r=>done=r));const a=T();
  window.__n=0;for(let i=0;i<5;i++){window.__put('vehicles',gps1(i));await w(60)}const held=window.__n;
  const t0=performance.now();window.__put('ops',{...ops0,sync1:{kind:'in',type:'Автомобиль ижараси',amount:77000,date:today,rental:rid,vehicle:R.vehicle,method:'Нақд'}});
  let ms=0;while(T()===a&&(ms=performance.now()-t0)<3000)await w(10);const b=T();
  window.__n=0;window.__put('vehicles',gps1(9));await w(80);const h2=window.__n;done();await gps;await w(100);return{a,b,ms:Math.round(ms),held,h2,after:window.__n}});
 ok(r.b===r.a+77000&&r.ms<1000,'GPS янгиланаётганда келган тўлов дарров чиқади ('+r.ms+' мс)');
 ok(r.held===0&&r.h2===0&&r.after===1,'GPS нинг ўз ёзувлари экранни қайта-қайта чизмайди, охирида бир марта '+JSON.stringify(r));
 const changes=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),T=()=>+document.querySelector('.bh-h .sum b').textContent.replace(/\D/g,'');
  const before=JSON.parse(JSON.stringify(D.ops)),entry=before.sync1,initial=T();
  if(!entry)throw Error('missing synthetic payment');
  const wait=async(expected)=>{const t=performance.now();while(T()!==expected&&performance.now()-t<3000)await w(20);return T()};
  window.__put('ops',{...before,sync1:{...entry,amount:55000}});const edited=await wait(initial-22000);
  window.__put('ops',{...before,sync1:{...entry,amount:55000,void:true}});const voided=await wait(initial-77000);
  return {initial,edited,voided,unchanged:Object.keys(before).filter(k=>k!=='sync1').every(k=>JSON.stringify(D.ops[k])===JSON.stringify(before[k]))}});
 ok(changes.edited===changes.initial-22000&&changes.voided===changes.initial-77000&&changes.unchanged,'shared snapshot edit and void reflected in dashboard; unrelated records unchanged');

 // форма тўлдирилган, кейин бошқа жой босилган: янги версия чиқса ҳам ўчмайди
 await p.evaluate(()=>{page='drivers';dsel='';render();const f=document.querySelector('#app form[data-k="drivers"]');for(let d=f.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true});
 const inp=await p.evaluateHandle(()=>document.querySelector('#app form[data-k="drivers"] input[name="name"]'));
 await inp.asElement().fill('Намуна Исм');await inp.asElement().evaluate(e=>e.blur());const before=loads;
 await p.evaluate(()=>window.__sw());await p.waitForTimeout(4000);
 ok(loads===before&&await inp.evaluate(e=>e.isConnected&&e.value)==='Намуна Исм','янги версия чиққанда ёзилган форма ўчмайди');
 await inp.asElement().fill('');await inp.asElement().evaluate(e=>{e.value=e.defaultValue;e.blur()});await p.waitForTimeout(4000);
 ok(loads===before+1,'форма бўшагач илова янги версияга ўзи ўтади');
 await boot();const l2=loads;await p.evaluate(()=>window.__sw());await p.waitForTimeout(800);ok(loads===l2+1,'форма очиқ бўлмаса дарров янгиланади');
 assert.deepEqual(errors,[]);console.log('✅ синхронизация ва форма');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
