// «Ким ўзгартирди» React синови (8-босқич 8-қадам, 30.12): ўйлаб топилган тарих билан (tests/audit-sample.js). Ҳақиқий маълумот йўқ.
// Текширади: саҳифа React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил: ҳамма, бугун, тўловлар, одам,
// машина бўйича, «Яна кўрсатиш», бўш ва интернетсиз ҳолатлар; фильтр ва «Яна кўрсатиш» тугмалари ишлайди.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=JSON.parse(JSON.stringify(require('./fixture.js')));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 const SAMPLE=require('./audit-sample.js')();
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(([DATA,S])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;
  const V=Object.keys(D.vehicles||{}),R=Object.keys(D.drivers||{}),mv={a:V[0],b:V[1],c:V[2]},md={d1:R[0],d2:R[1]};
  window.AUD_TEST=S.map(r=>({...r,veh:r.veh?mv[r.veh]:r.veh,drv:r.drv?md[r.drv]:r.drv,doc:r.coll==='vehicles'?mv[r.doc]||r.doc:r.coll==='drivers'?md[r.doc]||r.doc:r.doc}));
  Object.assign(AUD,{c:{},busy:'',f:'all',w:'',veh:'',drv:'',n:60});page='audit';vsel='';dsel='';sel='';doc='';render()},[DATA,SAMPLE]);
 await p.waitForTimeout(200);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app');return{t:a.innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,'').replace(/<div data-rpr="audit" style="display:contents">([\s\S]*)<\/div>/,'$1'),rows:a.querySelectorAll('.au-row').length,react:!!a.querySelector('[data-rpr="audit"]')}});
 const cmp=async label=>{await p.evaluate(()=>render());const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' ёзув)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const set=o=>p.evaluate(o=>{Object.assign(AUD,o)},o);
 const A=await cmp('ҳаммаси');ok(A.rows>=6&&!/NaN|undefined|\[object Object\]/.test(A.t),'ёзувлар бор, матнда NaN ёки undefined йўқ ('+A.rows+')');
 for(const f of['today','pay','car','drv','doc']){await set({f});await cmp('фильтр '+f)}
 await set({f:'all',w:'Тест Эга'});await cmp('одам: Тест Эга');
 await set({w:'',n:2});const M=await cmp('«Яна кўрсатиш» (2 та)');ok(/Яна кўрсатиш/.test(M.t),'«Яна кўрсатиш» тугмаси бор');
 const clk=await p.evaluate(()=>{const b=document.querySelector('#app [data-rpr="audit"] [data-audmore]');if(!b)return 'йўқ';b.click();return AUD.n});
 ok(clk>2,'«Яна кўрсатиш» босилса кўпроқ кўрсатади (n='+clk+')');
 await set({n:60});await p.evaluate(()=>render());
 const fc=await p.evaluate(()=>{const b=document.querySelector('#app [data-rpr="audit"] [data-audf="pay"]');if(!b)return 'йўқ';b.click();return AUD.f});
 ok(fc==='pay','«💵 Тўловлар» тугмаси фильтрни ёқади ('+fc+')');
 await set({f:'all'});
 await p.evaluate(()=>{AUD.veh=Object.keys(D.vehicles||{})[0];AUD.c={}});await cmp('битта машина бўйича');
 const fromCar=await p.evaluate(async()=>{AUD.veh='';AUD.c={};const id=Object.keys(D.vehicles||{})[0];page='vehicles';vsel=id;render();await new Promise(r=>setTimeout(r,300));
  const b=document.querySelector('#app [data-audgo^="v:"]');if(!b)return{err:'машина карточкасида тарих тугмаси йўқ'};b.click();await new Promise(r=>setTimeout(r,300));
  return{page,veh:AUD.veh,id,react:!!document.querySelector('#app [data-rpr="audit"]'),rows:document.querySelectorAll('#app .au-row').length}});
 ok(!fromCar.err&&fromCar.page==='audit'&&fromCar.veh===fromCar.id&&fromCar.react&&fromCar.rows>0,'машина карточкасидаги тарих тугмаси шу машина тарихини React\'да очади '+JSON.stringify(fromCar));
 await cmp('машина карточкасидан очилган тарих');
 await p.evaluate(()=>{AUD.veh='';AUD.c={};window.AUD_TEST=[]});const E=await cmp('тарих бўш');ok(/Ҳали ўзгариш ёзилмаган/.test(E.t),'бўш ҳолат ёзуви');
 await p.evaluate(()=>{AUD.c={};delete window.AUD_TEST;try{if(window.RPDB)RPDB.sb=null}catch(e){}render()});
 await p.waitForFunction(()=>!!AUD.c[audKey()],null,{timeout:15000}).catch(()=>{});
 const N=await cmp('тарих юкланмади (интернет йўқ ёки сервер жавоб бермади)');ok(/Интернетга уланганда|Тарихни юклаб бўлмади/.test(N.t),'тарих юкланмаганда ёзув чиқади');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
