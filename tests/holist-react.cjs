// «Квартиралар» плиткалари React синови (8-босқич 14-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: уй ва хона плиткалари React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (тўлади, қарз, бугун,
// таъмир, бўш, битта хонали уй, коммунал ва солиқ белгилари, 4 тадан кўп коммунал), хона ва коммунал тугмаси ойнани очади.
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
  let n=0;for(const[h,c]of[['Асака',4],['Глинки',5],['8 март',3],['Домрабад',1]])for(let j=1;j<=c;j++)D.properties['p'+(++n)]={name:h+' '+j,type:'Уй',address:'Намуна кўча',status:'Бўш'};
  D.properties.p12.status='Таъмирда';D.properties.p5.status='Ижарада';for(const k of['p1','p2','p3','p4'])Object.assign(D.properties[k],{accSvet:'1111100001',accGaz:'1111100002'});
  const c=(id,pr,rent,ago,x)=>D.contracts[id]={property:pr,tenant:'Намуна '+id,phone:'+998900000000',rent,start:calAdd(today,-ago),day:+calAdd(today,-ago).slice(8),...x},pay=(id,k,usd,ago)=>D.ops[id]={kind:'in',type:'Ижара',contract:k,amount:usd*12000,usd,usdRate:12000,date:calAdd(today,-ago),method:'Банк картаси'};
  c('k1','p1',150,20);pay('o1','k1',150,20);c('k2','p2',160,20);pay('o2','k2',60,20);c('k3','p3',150,0);c('k4','p13',300,10);pay('o4','k4',300,10);c('k5','p6',100,70,{end:calAdd(today,-5)});
  D.ops.x1={kind:'out',type:'Коммунал',property:'p1',util:'svet',amount:150000,date:today,receipt:'x1',method:'Банк картаси'};
  document.documentElement.classList.add('authed');ready=true;page='properties';q='';vsel='';dsel='';sel='';doc='';hoClose();render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{// Шу саҳифадаги «Янги объект» формаси ҳам React бўлаги (formbox), RPR.off уни ҳам ўчиради; шунинг учун фақат уйлар рўйхати (.ho-l) солиштирилади
  const a=document.querySelector('#app .ho-l').cloneNode(true),w=a.querySelector('[data-rpr="holist"]');if(w)w.replaceWith(...w.childNodes);
  // React атрибутлар тартибини ва style ёзилишини бошқача беради; кўринишга таъсири йўқ, шунинг учун тартибланиб, style CSSOM орқали солиштирилади
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app .ho-l').innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),rows:document.querySelectorAll('#app .rm').length,houses:document.querySelectorAll('#app .ho').length,react:!!document.querySelector('#app [data-rpr="holist"]')}});
 const cmp=async(label,set)=>{await p.evaluate(set||(()=>{}));await p.evaluate(()=>render());await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски плиткалар чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.houses+' уй, '+A.rows+' хона)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const A=await cmp('ҳамма уйлар');
 ok(A.houses===4&&A.rows===13&&!/NaN|undefined|\[object Object\]/.test(A.t),'4 уй, 13 хона, матнда NaN ёки undefined йўқ');
 ok(/тўлади/.test(A.t)&&/−\$100/.test(A.t)&&/бугун/.test(A.t)&&/таъмир/.test(A.t)&&/бўш/.test(A.t)&&/Свет ✓/.test(A.t)&&/Газ ✕/.test(A.t)&&/Коммунал ›/.test(A.t)&&/Солиқ/.test(A.t),'тўлади, қарз, бугун, таъмир, бўш, коммунал ва солиқ белгилари кўринади');
 await cmp('4 тадан кўп коммунал',()=>{Object.assign(D.properties.p1,{accSuv:'1111100003',accChiq:'1111100004',accIssiq:'1111100005'})});
 await cmp('солиқ тўланган',()=>{D.ops.t1={kind:'out',type:'Солиқ',property:'p1',amount:500000,date:today,year:today.slice(0,4),method:'Банк картаси'}});
 const c1=await p.evaluate(async()=>{document.querySelector('#app [data-rpr="holist"] [data-ho="room|p2"]').click();await new Promise(r=>setTimeout(r,400));return{HOS,on:!!document.querySelector('#hosh.on')}});
 ok(c1.on&&c1.HOS&&c1.HOS[1]==='p2','хона босилса шу хона ойнаси очилади '+JSON.stringify(c1));
 await p.evaluate(()=>{hoClose();render()});await p.waitForTimeout(150);
 const c2=await p.evaluate(async()=>{document.querySelector('#app [data-rpr="holist"] .ho-u').click();await new Promise(r=>setTimeout(r,400));return{HOS,on:!!document.querySelector('#hosh.on')}});
 ok(c2.on&&c2.HOS&&c2.HOS[0]==='util','коммунал тугмаси коммунал ойнасини очади '+JSON.stringify(c2));
 await p.evaluate(()=>{hoClose();render()});await p.waitForTimeout(150);
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
