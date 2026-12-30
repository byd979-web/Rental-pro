// «Шартномалар» рўйхати React синови (8-босқич 18-қадам, 31.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: рўйхат React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (қарзли ва қарзсиз шартнома,
// «✅ Тўланди», қидирув, «Тасдиқлайсизми?» ҳолати, бўш рўйхат), «Очиш» шу шартномани очади, «🗑» биринчи босишда фақат
// сўрайди ва ҳеч нарсани ўчирмайди. Қидирув қутиси ва «Янги шартнома» формаси эски кодда қолади.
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
 await p.evaluate(()=>{for(const k in D)D[k]={};D.settings['rate-'+today]={rate:12000,date:today,auto:true};
  for(let i=1;i<=3;i++)D.properties['p'+i]={name:'Уй '+i,type:'Уй',address:'Намуна кўча',status:'Ижарада'};
  D.contracts.k1={property:'p1',tenant:'Намуна "биринчи"',phone:'+998900000001',rent:150,start:calAdd(today,-70),day:+calAdd(today,-70).slice(8)};
  D.contracts.k2={property:'p2',tenant:'Намуна иккинчи',phone:'+998900000002',rent:200.5,start:calAdd(today,-5),day:+calAdd(today,-5).slice(8)};
  D.ops.o2={kind:'in',type:'Ижара',contract:'k2',amount:200.5*12000,usd:200.5,usdRate:12000,date:calAdd(today,-5),method:'Нақд'};
  D.contracts.k3={property:'p3',tenant:'Учинчи ижарачи',phone:'+998900000003',rent:300,start:calAdd(today,-40),day:+calAdd(today,-40).slice(8)};
  document.documentElement.classList.add('authed');ready=true;armed='';page='contracts';q='';vsel='';dsel='';sel='';doc='';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="ctlist"]');if(w)w.replaceWith(...w.childNodes);
  // «?» ёрдам белгиси (hpDeco) иккала кўринишга ҳам кечроқ қўшилади; формадаги React бўлаклари ҳам ўраб олинган, улар ҳам очилади
  for(const h of a.querySelectorAll('.hp'))h.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');
  const L=a.querySelector('section.c');const card=L?L.outerHTML:'';
  const c2=document.createElement('div');c2.innerHTML=card;for(const e of c2.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  const sec=document.querySelector('#app section.c');
  return{t:sec?sec.textContent.replace(/\s+/g,' ').trim():'',h:c2.innerHTML.replace(/<!--.*?-->/g,''),n:c2.querySelectorAll('.row').length,react:!!document.querySelector('#app [data-rpr="ctlist"]'),q:!!document.querySelector('#app #q')}});
 const cmp=async(label,f)=>{if(f)await p.evaluate(f);await p.evaluate(()=>render());await p.waitForTimeout(100);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});await p.waitForTimeout(100);const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react&&A.q,label+': React\'да чизилди, ўчирилганда эски рўйхат чиқади, қидирув қутиси жойида');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.n+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));
  ok(!/NaN|undefined|\[object Object\]/.test(A.t),label+': матнда NaN ёки undefined йўқ');return A};
 const A=await cmp('шартномалар');
 ok(A.n===3&&/Қарз \$/.test(A.t)&&/Қарз йўқ/.test(A.t)&&/Тўланди/.test(A.t),'3 шартнома: қарзли («✅ Тўланди» билан) ва қарзсиз');
 await cmp('қидирув',()=>{q='иккинчи'});
 await cmp('ҳеч нарса топилмади',()=>{q='йўқ-бундай'});
 await p.evaluate(()=>{q='';render()});await p.waitForTimeout(100);
 const r1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="ctlist"] [data-void="k3"]');x.click();await new Promise(r=>setTimeout(r,300));const y=document.querySelector('#app [data-rpr="ctlist"] [data-void="k3"]');return{arm:armed,txt:y&&y.textContent,still:!!D.contracts.k3&&!D.contracts.k3.void}});
 ok(r1.arm==='k3'&&r1.txt==='Тасдиқлайсизми?'&&r1.still,'«🗑» биринчи босишда фақат «Тасдиқлайсизми?» деб сўрайди, ҳеч нарса ўчмайди '+JSON.stringify(r1));
 await cmp('«Тасдиқлайсизми?» ҳолати');
 await p.evaluate(()=>{armed='';render()});await p.waitForTimeout(100);
 const r2=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="ctlist"] [data-open="k1"]');x.click();await new Promise(r=>setTimeout(r,300));return sel});
 ok(r2==='k1','«Очиш» шу шартномани очади ('+r2+')');
 await p.evaluate(()=>{sel='';for(const k in D.contracts)delete D.contracts[k];render()});await cmp('бўш рўйхат');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
