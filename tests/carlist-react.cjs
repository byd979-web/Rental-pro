// «Автомобиллар» рўйхати React синови (8-босқич 10-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: рўйхат React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (ижарадаги ва бўш машина,
// муддати ўтган ва яқин ҳужжат, пробегсиз машина, қидириш, машина йўқ), қаторни босса шу машина карточкаси очилади.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=JSON.parse(JSON.stringify(require('./fixture.js')));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;
  D.vehicles.zz1={name:'Синов Бўш',plate:'01 Z 111 ZZ',insuranceUntil:calAdd(today,-3),owner:'Ўйлаб Топилган Эга Исми'};
  D.vehicles.zz2={name:'Синов Пробегсиз',plate:'01 Z 222 ZZ',liabilityUntil:calAdd(today,9)};
  page='carlist';q='';vsel='';dsel='';sel='';doc='';render()},DATA);
 await p.waitForTimeout(200);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app'),c=a.cloneNode(true),w=c.querySelector('[data-rpr="carlist"]');if(w)w.replaceWith(...w.childNodes);for(const e of c.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const[n]of at)e.removeAttribute(n);for(const[n,v]of at)e.setAttribute(n,v)}return{t:a.innerText.replace(/\s+/g,' ').trim(),
  h:c.innerHTML.replace(/<!--.*?-->/g,''),
  rows:a.querySelectorAll('[data-vopen2]').length,react:!!a.querySelector('[data-rpr="carlist"]')}});
 const cmp=async label=>{await p.evaluate(()=>render());const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски рўйхат чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' машина)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const A=await cmp('ҳамма машина');
 ok(A.rows>=3&&!/NaN|undefined|\[object Object\]/.test(A.t),'машиналар бор, матнда NaN ёки undefined йўқ ('+A.rows+')');
 ok(/муддати ўтган/.test(A.t)&&/дан/.test(A.t)&&/—/.test(A.t),'муддати ўтган ҳужжат, ижара санаси ва пробегсиз машина кўринади');
 await p.evaluate(()=>{q='Синов';render()});const S=await cmp('қидириш «Синов»');ok(S.rows===2,'қидириш фақат мос машиналарни қолдиради ('+S.rows+')');
 await p.evaluate(()=>{q='';render()});
 const clk=await p.evaluate(async()=>{const b=document.querySelector('#app [data-rpr="carlist"] [data-vopen2]');const id=b.dataset.vopen2;b.click();await new Promise(r=>setTimeout(r,500));return{id,vsel,page}});
 ok(clk.vsel===clk.id&&clk.page==='carlist','қаторни босса шу машина карточкаси очилади '+JSON.stringify(clk));
 await p.evaluate(()=>{vsel='';D.vehicles={};render()});await p.waitForTimeout(200);
 const E=await cmp('машина йўқ');ok(/Ҳали автомобиль йўқ/.test(E.t),'бўш ҳолат ёзуви');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
