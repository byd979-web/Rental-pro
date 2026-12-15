// Янги дизайн: ҳар бир тугма ўз бўлимини очади (ўйлаб топилган маълумот). node tests/design.js
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const PF='{"me":"1","owner":true,"list":[{"tg_id":"1","role":"owner","name":"Тест Эга","position":"Бош админ","phone":"","photo":"","buttons":{}}]}';
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
 for(const W of [390,1280]){const p=await b.newPage({viewport:{width:W,height:900}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  const go=async(pg,vs)=>p.evaluate(([DATA,pg,vs,PF])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');document.documentElement.classList.remove('ro');window.PROF=JSON.parse(PF);ready=true;doc='';sel='';dsel='';edit=null;fix='';q='';armed='';vsel=vs||'';page=pg;render();scrollTo(0,0)},[DATA,pg,vs||'',PF]);
  // 1) Бош саҳифа: тепаси ва тугмалари
  await go('home');
  const hd=await p.evaluate(()=>({emb:!!document.querySelector('.hm-head .hm-emb'),me:(document.querySelector('.hm-head .hm-mb')||{}).textContent||'',tag:!!document.querySelector('.hm-tag'),car:!!document.querySelector('.hm-occ .hm-car')}));
  ok(hd.emb&&/Тест Эга/.test(hd.me)&&/Егаси/.test(hd.me)&&hd.tag&&hd.car,W+': бош саҳифа тепасида белги, исм, «Егаси», шиор ва машина расми');
  const homeBtns=await p.evaluate(()=>[...document.querySelectorAll('#app .hm-head [data-p], #app .hm-dep[data-p], #app .hm-qa [data-p]')].map(x=>x.dataset.p));
  for(const k of [...new Set(homeBtns)]){await go('home');await p.click(`#app [data-p="${k}"]`);await p.waitForTimeout(150);const pg=await p.evaluate(()=>page);ok(pg===(k==='objects'?'vehicles':k),W+': бош саҳифа «'+k+'» тугмаси ўз бўлимини очади');}
  // 2) Пастки тугмалар: 2-си «Объектлар»
  await go('home');
  const nav=await p.evaluate(()=>[...document.querySelectorAll('#nav button')].map(x=>x.textContent.trim()));
  ok(nav[1]==='Объектлар'&&nav.includes('Тўловлар')&&nav.includes('Ҳисобот')&&nav.includes('Яна'),W+': пастда '+nav.join(' · '));
  await p.click('#nav [data-p="objects"]');await p.waitForTimeout(150);
  let st=await p.evaluate(()=>({page,on:document.querySelector('#nav [data-p="objects"]').classList.contains('on')}));
  ok(st.page==='vehicles'&&st.on,W+': «Объектлар» Авто рўйхатини очади');
  await p.click('#app .obj-sw [data-p="properties"]');await p.waitForTimeout(150);
  st=await p.evaluate(()=>({page,on:document.querySelector('#nav [data-p="objects"]').classList.contains('on')}));
  ok(st.page==='properties'&&st.on,W+': «Квартиралар» тугмаси квартиралар рўйхатини очади');
  // 3) Машина карточкаси
  const vid=await p.evaluate(DATA=>{const R=Object.entries(DATA.rentals||{}).find(([,r])=>!r.void&&!r.end&&!r.closed&&DATA.vehicles[r.vehicle]);return R?R[1].vehicle:Object.keys(DATA.vehicles)[0]},DATA);
  await go('vehicles',vid);
  const cv=await p.evaluate(()=>({tiles:[...document.querySelectorAll('.cv-tiles button.cv-t')].length,rent:!!document.getElementById('cvrent'),acts:[...document.querySelectorAll('.cv-acts .cv-a')].map(x=>x.textContent.trim()),stats:!!document.querySelector('.cv-st2'),ex:!!(document.getElementById('exdet')||{}).open,fines:!!document.getElementById('cvfines'),docs:!!document.getElementById('cvdocs'),hist:/Тўлиқ ижаралар тарихи/.test(document.getElementById('app').textContent)}));
  ok(cv.tiles===4&&cv.rent&&cv.stats&&cv.ex&&cv.fines&&cv.docs&&cv.hist,W+': карточкада 4 тугма, жорий ижара, статистика, харажатлар, жарималар, ҳужжатлар, тарих');
  ok(cv.acts.length>=2,W+': амал тугмалари: '+cv.acts.join(' | '));
  for(const t of ['cvrent','cvdep','cvgps']){await go('vehicles',vid);const has=await p.$(`.cv-tiles [data-scroll="${t}"]`);if(!has)continue;await has.click();await p.waitForTimeout(700);
   const r=await p.evaluate(t=>{const el=document.getElementById(t);if(!el)return false;const q=el.getBoundingClientRect();return q.top<innerHeight&&q.bottom>0},t);ok(r,W+': «'+t+'» тугмаси ўз бўлимига олиб боради');}
  await go('vehicles',vid);await p.click('.cv-tiles [data-edit]');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>{const f=document.querySelector('form[data-k="vehicles"]');return !!(f&&f.closest('details').open)}),W+': «Ёқилғи» тугмаси машинани таҳрирлаш формасини очади');
  await go('vehicles',vid);await p.click('.cv-acts [data-openf="carex"]');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>{const f=document.querySelector('form[data-k="carex"]');if(!f)return false;const q=f.getBoundingClientRect();return f.closest('details').open&&q.top<innerHeight}),W+': «Харажат / Сервис» харажат формасини очади');
  await go('vehicles',vid);const pay=await p.$('.cv-acts [data-goform^="vehicles:carpay:"]');
  if(pay){const want=await pay.getAttribute('data-goform');await pay.click();await p.waitForTimeout(300);
   const r=await p.evaluate(w=>{const f=document.querySelector('form[data-k="carpay"]');return {page,open:!!(f&&f.closest('details').open),sel:f&&f.elements.rental?f.elements.rental.value:''}},want);
   ok(r.page==='vehicles'&&r.open&&r.sel===want.split(':')[2],W+': «Пул қабул қилиш» шу ижара танланган тўлов формасини очади');}
  ok(!errs.length,W+': саҳифада хато йўқ '+errs.join(' | '));
  await p.close()}
 await b.close();srv.close();if(bad){console.log(bad+' та хато');process.exit(1)}console.log('Ҳаммаси ўтди')})().catch(e=>{console.error(e);process.exit(1)});
