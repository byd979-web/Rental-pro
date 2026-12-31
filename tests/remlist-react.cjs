// «🔔 Эслатмалар» React синови (8-босқич 17-қадам, 31.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: рўйхат React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (ўтган ва яқин муддат, вазифа,
// машина ҳужжати, гувоҳнома, ижара тўлови, бўш рўйхат), «Бажарилди» биринчи босишда «Тасдиқлайсизми?» деб сўрайди ва
// иккинчисида фақат ўша вазифани белгилайди, бошқа ёзувларга тегмайди.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 const seed=()=>p.evaluate(()=>{for(const k in D)D[k]={};D.settings['rate-'+today]={rate:12000,date:today,auto:true};
  D.tasks.t1={date:calAdd(today,-2),title:'Намуна вазифа "биринчи"',type:'Вазифа'};D.tasks.t2={date:calAdd(today,4),title:'Намуна вазифа иккинчи',type:'Эслатма'};D.tasks.t3={date:calAdd(today,1),title:'Ўчирилган',type:'Вазифа',void:true};
  D.vehicles.v1={name:'Намуна',plate:'01A111AA',status:'Ижарада',insuranceUntil:calAdd(today,6)};
  D.drivers.d1={name:'Намуна ҳайдовчи',licenseUntil:calAdd(today,12)};
  D.properties.p1={name:'Уй 1',type:'Уй',status:'Ижарада'};D.contracts.k1={property:'p1',tenant:'Намуна ижарачи',phone:'+998900000001',rent:150,start:calAdd(today,-50),day:+calAdd(today,-50).slice(8)};
  D.rentals.r1={vehicle:'v1',tenant:'Намуна ҳайдовчи',from:calAdd(today,-3),daily:300000};
  document.documentElement.classList.add('authed');ready=true;armed='';page='hs_rem';q='';vsel='';dsel='';sel='';doc='';render()});
 await seed();await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="remlist"]');if(w)w.replaceWith(...w.childNodes);
  // «?» ёрдам белгиси (hpDeco) иккала кўринишга ҳам кечроқ қўшилади; солиштиришдан олиб ташланади
  for(const h of a.querySelectorAll('.hp'))h.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app').textContent.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),n:a.querySelectorAll('.row').length,react:!!document.querySelector('#app [data-rpr="remlist"]')}});
 const cmp=async(label)=>{await p.evaluate(()=>render());await p.waitForTimeout(100);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});await p.waitForTimeout(100);const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски рўйхат чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.n+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));
  ok(!/NaN|undefined|\[object Object\]/.test(A.t),label+': матнда NaN ёки undefined йўқ');return A};
 const A=await cmp('эслатмалар');
 ok(A.n===6&&/Бажарилди/.test(A.t)&&!/Ўчирилган/.test(A.t),'6 қатор (энг кўпи), «Бажарилди» бор, ўчирилган вазифа кўринмайди');
 const r1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="remlist"] [data-void="t1"]');x.click();await new Promise(r=>setTimeout(r,300));const y=document.querySelector('#app [data-rpr="remlist"] [data-void="t1"]');return{arm:armed,txt:y&&y.textContent,v:!!D.tasks.t1.void}});
 ok(r1.arm==='t1'&&r1.txt==='Тасдиқлайсизми?'&&!r1.v,'биринчи босишда «Тасдиқлайсизми?» деб сўрайди, ҳали белгиламайди '+JSON.stringify(r1));
 await cmp('«Тасдиқлайсизми?» ҳолати');
 const r2=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="remlist"] [data-void="t1"]');x.click();await new Promise(r=>setTimeout(r,600));return{t1:!!(D.tasks.t1&&D.tasks.t1.void),t2:!!(D.tasks.t2&&D.tasks.t2.void),still:!!document.querySelector('#app [data-void="t1"]')}});
 ok(r2.t1&&!r2.t2&&!r2.still,'иккинчи босишда фақат шу вазифа белгиланади ва рўйхатдан чиқади '+JSON.stringify(r2));
 await cmp('белгилангандан кейин');
 await p.evaluate(()=>{for(const k in D)D[k]={};armed='';render()});await cmp('бўш рўйхат');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
