// v313: GPS тезлиги. Сохта GPS хизмати билан: очиқ машина биринчи, кераксиз сўров йўқ, 1 сониялик танаффус сақланади.
// Маълумот ўйлаб топилган. Ишга тушириш: node tests/gps.cjs [папка]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),only=!!process.argv[2];
const ok=(c,t)=>{if(!only)assert(c,t);console.log((c?'ok ':'ЙЎҚ ')+t)};
(async()=>{const b=await chromium.launch(),errors=[];try{
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='https://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('https://rental.test/index.html');await p.waitForTimeout(700);
 const r=await p.evaluate(async()=>{
  const w=ms=>new Promise(r=>setTimeout(r,ms)),N=8,iso=t=>new Date(t).toISOString();
  const V={};for(let i=0;i<N;i++)V['c'+i]={name:'BYD Намуна '+i,plate:'01 A 10'+i+' AA',status:'Ижарада',gpsLat:41.1,gpsLon:69.1,gpsTime:iso(Date.now()-36e5),gpsSpeed:i===5?40:0};
  // сохта GPS хизмати: жавоби 150 мс, танаффусни ўлчайди
  const G=window.G={log:[],end:0,minGap:1e9};const RF=window.fetch;
  window.fetch=async(u,o)=>{u=String(u);if(u.includes('/functions/v1/rp-glonass'))return new Response(JSON.stringify({login:'n',password:'n',base:'https://gps.test'}));
   if(!u.startsWith('https://gps.test'))return RF(u,o);const s=performance.now();if(G.end&&!u.endsWith('/auth/login'))G.minGap=Math.min(G.minGap,s-G.end);
   const body=o.body?JSON.parse(o.body):null;G.log.push({t:s,u:u.slice(16),id:body&&body.vehicleId||''});await w(150);G.end=performance.now();
   if(u.endsWith('/auth/login'))return new Response('{"AuthId":"t"}');if(u.endsWith('/vehicles/find'))return new Response(JSON.stringify(Object.entries(V).map(([id,v])=>({vehicleId:id,name:v.plate}))));
   if(u.endsWith('/terminalMessages')){const T=Date.now();return new Response(JSON.stringify([{latitude:41.30,longitude:69.20,speed:0,deviceTime:iso(T-9e4)},{latitude:41.31,longitude:69.25,speed:55,deviceTime:iso(T-1e4)}].filter(q=>q.deviceTime>body.from)))}
   return new Response('{"counters":{"mileage":1000}}')};
  window.RPDB={sb:{auth:{getSession:async()=>({data:{session:{access_token:'x'}}})}}};window.RP_CONFIG={...(window.RP_CONFIG||{}),url:'https://fn.test',key:'k'};
  document.documentElement.classList.add('authed');for(const k in D)D[k]={};D.vehicles=V;ready=true;db=null;window.PROF={list:[],me:0};localStorage.setItem('rp-kmauto',today);
  page='vehicles';vsel='c3';render();const out={};
  // жонли янгиланиш: очиқ машинанинг жойи қачон экранга чиқади
  const shown=()=>D.vehicles.c3.gpsLat===41.31,t0=performance.now();out.open=null;const tick=(async()=>{if(typeof glOrder==='function'){await gpsLiveTick()}else{gaLast=Date.now();await gpsLiveTick()}})();
  let fin=false;tick.then(()=>fin=true);while(!fin){if(out.open==null&&shown())out.open=Math.round(performance.now()-t0);await w(20)}
  out.live=Math.round(performance.now()-t0);out.order=G.log.filter(x=>x.id).map(x=>x.id);await w(120);out.txt=/55 км/.test(document.querySelector('#app').textContent);
  // форма тўлдирилаётганда жой янгиланса ҳам экран қайта чизилмайди
  const inp=[...document.querySelectorAll('#app form input[name="name"],#app form input[name="plate"]')][0];if(inp){inp.value='ёзиляпти';GLIVE.c3&&(GLIVE.c3.last={latitude:41.4,longitude:69.4,speed:10,deviceTime:iso(Date.now())});typeof glShow==='function'&&glShow();await w(150);out.form=inp.isConnected&&inp.value==='ёзиляпти';inp.value=inp.defaultValue}else out.form=null;
  // тўлиқ янгиланиш
  G.log.length=0;const t1=performance.now();await gpsSync(true);out.full=Math.round(performance.now()-t1);out.reqs=G.log.length;out.extra=G.log.filter(x=>/^\/vehicles\/c/.test(x.u)).length;out.gap=Math.round(G.minGap);
  out.saved=Object.values(D.vehicles).every(v=>v.gpsLat>=41.3);
  // база эски жойни қайтарса, янги жой йўқолмайди
  if(typeof glOver==='function'){D.vehicles.c3={...D.vehicles.c3,gpsLat:41.1,gpsTime:iso(Date.now()-36e5)};glOver();out.keep=D.vehicles.c3.gpsLat>41.3}
  // тезлик: келажакдаги эски маълумот янгисини босмайди
  if(typeof glOver==='function'){D.vehicles.c4={...D.vehicles.c4,gpsLat:42,gpsTime:iso(Date.now()+6e4)};glOver();out.newer=D.vehicles.c4.gpsLat===42}
  // илова очилганда: аввал ҳамма жойлар, кейин базага тўлиқ ёзиш
  if(typeof glOrder==='function'){G.log.length=0;gaLast=0;await gpsLiveStart();const id=G.log.filter(x=>x.id).map(x=>x.id);out.boot=id.length===16&&new Set(id.slice(0,8)).size===8&&gaLast>0&&!kmBusy&&!gaBusy&&!glBusy;clearInterval(glTmr)}
  return out});
 console.log(JSON.stringify(r));
 ok(r.open!=null&&r.open<4500&&r.order[0]==='c3'&&r.txt,'очиқ турган машинанинг жойи биринчи чиқади ('+r.open+' мс)');
 ok(r.order[1]==='c5'&&r.order.length===8&&new Set(r.order).size===8,'кейин юраётган машина, ҳар машинага битта сўров');
 ok(r.form===true,'форма тўлдирилаётганда GPS уни ўчирмайди');
 ok(r.extra===0&&r.reqs===10&&r.saved,'тўлиқ янгиланишда кераксиз сўров йўқ: '+r.reqs+' та, '+r.full+' мс');
 ok(r.gap>=1000,'GPS хизмати талаб қилган 1 сониялик танаффус сақланади ('+r.gap+' мс)');
 ok(r.boot,'илова очилганда аввал жойлар олинади, кейин базага ёзилади');
 ok(r.keep&&r.newer,'эски жой янгисининг устидан ёзилмайди');
 if(!only)assert.deepEqual(errors,[]);console.log('✅ GPS');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
