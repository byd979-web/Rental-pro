// «Қарздорлик» синови (8-босқич 4-қадам, 29.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: саҳифа React'да чизилади ва эски (захира) кўриниш билан HTML'и айнан бир хил; квартира ва машина қарзлари,
// ҳайдовчиси бор/йўқ ижара, телефонсиз ижарачи, курс бор ва йўқ, бўш ҳолат; исм ва машина тугмалари карточкани очади.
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
 const setup=()=>p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;
  // ҳайдовчисиз ва телефонсиз ижара; иккинчи квартира ижарачиси телефонсиз
  D.rentals.r6={vehicle:'e',driver:'',tenant:'Намуна Ижарачи',from:calAdd(today,-6),daily:300000,offDays:''};D.contracts.k3={property:'p1',tenant:'Телефонсиз Ижарачи',start:calAdd(today,-70),end:calAdd(today,300),rent:150,day:3};
  page='debts';vsel='';dsel='';sel='';render();return true},DATA);
 await setup();await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app'),two=a.querySelector('.two');return{t:a.innerText.replace(/\s+/g,' ').trim(),h:two?two.innerHTML.replace(/<!--.*?-->/g,''):'',rows:a.querySelectorAll('.two .row').length,react:!!a.querySelector('[data-rpr="debts"]')}});
 const cmp=async label=>{const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(i-80,i+120),B.h.slice(i-80,i+120)])));return A};
 const A=await cmp('қарзлар бор');
 ok(A.rows>=3,'квартира ва машина қарзлари кўринади ('+A.rows+' қатор)');
 ok(/Laylo Saidova/.test(A.t)&&/Телефонсиз Ижарачи/.test(A.t)&&/Намуна Ижарачи/.test(A.t),'квартира ижарачилари ва ҳайдовчисиз ижара рўйхатда');
 ok(await p.evaluate(()=>!![...document.querySelectorAll('#app a.btn[href^="sms:"]')].length),'SMS тугмаси бор (фақат телефон дастурини очади)');
 ok(!/NaN|\[object Object\]/.test(A.t),'матнда NaN йўқ');
 // курс йўқ ҳолат: $ қисми чиқмайди, икки кўриниш бир хил
 await p.evaluate(()=>{for(const k of Object.keys(D.settings))if(k.startsWith('rate-'))delete D.settings[k];render()});await cmp('курс йўқ');
 // бўш ҳолат
 await p.evaluate(()=>{D.rentals={};D.contracts={};render()});const E=await cmp('қарз йўқ');
 ok(/Қарздор ижарачи йўқ/.test(E.t)&&/Қарз йўқ/.test(E.t),'бўш ҳолатда «Қарз йўқ» ёзувлари');
 // тугмалар: ҳайдовчи ва машина карточкаси очилади
 await setup();await p.waitForTimeout(200);
 const did=await p.evaluate(()=>{const b=document.querySelector('#app .two [data-dopen]');return b?b.dataset.dopen:''});
 if(did){await p.click(`#app .two [data-dopen="${did}"]`);await p.waitForTimeout(300);ok(await p.evaluate(d=>dsel===d,did),'ҳайдовчи исмини босганда унинг карточкаси очилади')}
 await p.evaluate(()=>{dsel='';page='debts';render()});await p.waitForTimeout(150);
 const vid=await p.evaluate(()=>{const b=document.querySelector('#app .two [data-vopen]');return b?b.dataset.vopen:''});
 await p.click(`#app .two [data-vopen="${vid}"]`);await p.waitForTimeout(300);
 ok(await p.evaluate(v=>vsel===v,vid),'машина тугмасини босганда машина карточкаси очилади');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
