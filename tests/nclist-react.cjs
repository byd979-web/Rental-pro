// «Назорат маркази» гуруҳлари React синови (8-босқич 19-қадам, 31.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: гуруҳлар React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (ҳамма муддат гуруҳлари, йиғиладиган
// «8–30 кун» ва «Кейинроқ», «Эртага» ва «30 кун» ёрлиқлари, Авто/Уйлар/Ҳайдовчи/Шахсий/Чеклар, «Тури» танлови, қўнғироқ ҳаволаси,
// «Тасдиқлайсизми?» ҳолати, бўш гуруҳ), очиш тугмаси шу машинани очади, «Бажарилди» биринчи босишда фақат сўрайди.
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
  D.drivers.d1={name:'Намуна "Ҳайдовчи"',phone:'+998900000001',licenseUntil:calAdd(today,5),passportUntil:calAdd(today,-3)};
  D.drivers.d2={name:'Иккинчи Ҳайдовчи',phone:'900000002',licenseUntil:calAdd(today,45)};
  D.vehicles.v1={name:'Намуна машина',plate:'01 A 111 AA',insuranceUntil:calAdd(today,1),inspectionUntil:calAdd(today,20)};
  D.vehicles.v2={name:'Иккинчи машина',plate:'01 B 222 BB',insuranceUntil:calAdd(today,-2)};
  D.rentals.r1={vehicle:'v1',driver:'d1',daily:400000,from:calAdd(today,-3)};
  D.properties.p1={name:'Уй 1',type:'Уй',status:'Ижарада'};
  D.contracts.k1={property:'p1',tenant:'Ижарачи',phone:'+998900000003',rent:150,start:calAdd(today,-70),day:+calAdd(today,-70).slice(8)};
  D.fines.f1={vehicle:'v2',driver:'d2',amount:440000,date:calAdd(today,-4)};
  D.tasks.t1={title:'Бугунги иш',type:'Эслатма',date:today};D.tasks.t2={title:'Кечиккан иш',type:'Шахсий',date:calAdd(today,-2)};
  D.tasks.t3={title:'Эртанги иш',type:'Эслатма',date:calAdd(today,1)};D.tasks.t4={title:'Узоқ иш',type:'Эслатма',date:calAdd(today,40)};
  ncReceipts=[{id:'rc1',amount:150000,provider:'Click',status:'pending',contract_id:'r1'},{id:'rc2',amount:null,status:'error',contract_id:'apt:p1'}];ncReceiptState='ok';
  document.documentElement.classList.add('authed');ready=true;armed='';page='control';q='';vsel='';dsel='';sel='';doc='';ncScope='all';ncPeriod='all';ncCat='all';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="nclist"]');if(w)w.replaceWith(...w.childNodes);
  for(const h of a.querySelectorAll('.hp'))h.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');
  const L=a.querySelector('.nc-panel');const c2=document.createElement('div');c2.innerHTML=L?L.outerHTML:'';
  for(const e of c2.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:L?L.textContent.replace(/\s+/g,' ').trim():'',h:c2.innerHTML.replace(/<!--.*?-->/g,''),n:c2.querySelectorAll('.nc-entry').length,react:!!document.querySelector('#app [data-rpr="nclist"]')}});
 const cmp=async(label,f)=>{if(f)await p.evaluate(f);await p.evaluate(()=>render());await p.waitForTimeout(100);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});await p.waitForTimeout(100);const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски кўриниш чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.n+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));
  ok(!/NaN|undefined|\[object Object\]/.test(A.t),label+': матнда NaN ёки undefined йўқ');return A};
 const A=await cmp('ҳаммаси');
 const has=await p.evaluate(()=>({det:document.querySelectorAll('#app [data-rpr="nclist"] details').length,tel:document.querySelectorAll('#app [data-rpr="nclist"] a.nc-call').length,tom:document.querySelectorAll('#app [data-rpr="nclist"] [data-nc-tomorrow]').length,rc:document.querySelectorAll('#app [data-rpr="nclist"] [data-nc-receipts]').length}));
 ok(A.n>=10&&has.det>=1&&has.tel>=1&&has.tom>=1&&has.rc>=1,'ҳамма турлар бор: йиғиладиган гуруҳ, қўнғироқ, «Эртага», чек '+JSON.stringify({n:A.n,...has}));
 await cmp('«Эртага» ёрлиғи',()=>{ncPeriod='tom'});
 await cmp('«30 кун» ёрлиғи',()=>{ncPeriod='d30'});
 await cmp('«Кечиккан»',()=>{ncPeriod='late'});
 await p.evaluate(()=>{ncPeriod='all'});
 for(const s of ['car','apt','driver','task','receipt'])await cmp('бўлим '+s,new Function('ncScope='+JSON.stringify(s)));
 await p.evaluate(()=>{ncScope='all'});
 await cmp('«Тури» танлови',()=>{ncCat=ncItems()[0].cat});
 await p.evaluate(()=>{ncCat='all';render()});await p.waitForTimeout(100);
 const r1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="nclist"] [data-void="t1"]');x.click();await new Promise(r=>setTimeout(r,300));const y=document.querySelector('#app [data-rpr="nclist"] [data-void="t1"]');return{arm:armed,txt:y&&y.textContent,still:!!D.tasks.t1&&!D.tasks.t1.void}});
 ok(r1.arm==='t1'&&r1.txt==='Тасдиқлайсизми?'&&r1.still,'«Бажарилди» биринчи босишда фақат «Тасдиқлайсизми?» деб сўрайди, ҳеч нарса белгиланмайди '+JSON.stringify(r1));
 await cmp('«Тасдиқлайсизми?» ҳолати');
 await p.evaluate(()=>{armed='';render()});await p.waitForTimeout(100);
 const r2=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="nclist"] [data-vopen="v2"]');x.click();await new Promise(r=>setTimeout(r,300));return vsel});
 ok(r2==='v2','очиш тугмаси шу машинани очади ('+r2+')');
 await p.evaluate(()=>{vsel='';page='control';for(const k of ['tasks','fines','rentals','contracts','drivers','vehicles'])for(const i in D[k])delete D[k][i];ncReceipts=[];render()});await cmp('бўш гуруҳ');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
