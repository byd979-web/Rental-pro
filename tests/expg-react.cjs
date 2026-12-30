// «📊 Харажатлар ва графиклар» React синови (8-босқич 15-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: саҳифа React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (харажат турлари, айлана диаграмма,
// плиткалар, долларли суммалар, бандлик, тўлов ҳолати, 6 ойлик устунлар), харажат йўқ ва курс йўқ ҳолатлар, плитка босилса бўлим очилади.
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
  for(let i=1;i<=3;i++)D.properties['p'+i]={name:'Уй '+i,type:'Уй',address:'Намуна кўча',status:'Бўш'};
  D.contracts.k1={property:'p1',tenant:'Намуна 1',phone:'+998900000001',rent:150,start:calAdd(today,-40),day:+calAdd(today,-40).slice(8)};
  D.contracts.k2={property:'p2',tenant:'Намуна 2',phone:'+998900000002',rent:200,start:calAdd(today,-70),day:+calAdd(today,-70).slice(8)};
  D.vehicles.v1={plate:'01A111AA',model:'Намуна',status:'Ижарада'};D.vehicles.v2={plate:'01A222AA',model:'Намуна 2',status:'Бўш'};
  D.rentals.r1={vehicle:'v1',tenant:'Ҳайдовчи 1',from:calAdd(today,-5),daily:300000};
  const T=['Ёқилғи','Таъмир','Мой','Коммунал','Солиқ','Ёқилғи','Бошқа',''];let n=0;
  for(const ago of[0,3,10,35,65,100,140])for(let j=0;j<3;j++){const t=T[(n)%T.length];D.ops['o'+(++n)]={kind:'out',type:t,amount:(n*37000)%900000+50000,date:calAdd(today,-ago),method:'Нақд'}}
  for(const ago of[1,20,40,70,95,130])D.ops['i'+ago]={kind:'in',type:'Ижара',amount:ago*50000,date:calAdd(today,-ago),method:'Нақд'};
  document.documentElement.classList.add('authed');ready=true;page='hs_exp';q='';vsel='';dsel='';sel='';doc='';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="expg"]');if(w)w.replaceWith(...w.childNodes);
  // «?» ёрдам белгиси (hpDeco) иккала кўринишга ҳам чизилгандан кейин вақт билан қўшилади; солиштиришдан олиб ташланади
  for(const h of a.querySelectorAll('.hp'))h.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');
  // React атрибутлар тартибини ва style ёзилишини бошқача беради; кўринишга таъсири йўқ, шунинг учун тартибланиб, style CSSOM орқали солиштирилади
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app').textContent.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),rows:document.querySelectorAll('#app .two section.c').length,react:!!document.querySelector('#app [data-rpr="expg"]')}});
 const cmp=async(label,set)=>{await p.evaluate(set||(()=>{}));await p.evaluate(()=>render());await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});await p.waitForTimeout(80);const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const A=await cmp('харажатлар ва графиклар');
 ok(!/NaN|undefined|\[object Object\]/.test(A.t),'матнда NaN ёки undefined йўқ');
 // «Графиклар» ёпиқ details ичида, шунинг учун innerText эмас, textContent текширилади
 ok(/Ёқилғи/.test(A.t)&&/Бошқа/.test(A.t)&&/Жами:/.test(A.t)&&/\$/.test(A.t)&&/Қарзсиз шартнома/.test(A.t)&&/Ижарада эмас/.test(A.t),'харажат турлари, жами, доллар, бандлик ва тўлов ҳолати кўринади');
 await cmp('курс йўқ',()=>{for(const k of Object.keys(D.settings))delete D.settings[k]});
 await cmp('бу ой харажат йўқ',()=>{for(const [k,o] of Object.entries(D.ops))if(o.kind==='out'&&o.date.startsWith(ym))delete D.ops[k]});
 await cmp('ҳеч қандай харажат йўқ',()=>{for(const [k,o] of Object.entries(D.ops))if(o.kind==='out')delete D.ops[k]});
 await cmp('бўш база',()=>{for(const k in D)D[k]={}});
 const c=await p.evaluate(async()=>{document.querySelector('#app [data-rpr="expg"] .grid [data-p="contracts"]').click();await new Promise(r=>setTimeout(r,300));return page});
 ok(c==='contracts','«Ижарачилар» плиткаси босилса шартномалар бўлими очилади ('+c+')');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
