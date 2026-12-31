// «Тушум» рўйхати React синови (8-босқич 13-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: тўловлар рўйхати React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (бугун, кеча, 7 кун,
// машиналар ва операциялар бўйича, жами, квартира, бошқа кирим, очилган қатор, ҳайдовчисиз ижара, тушум йўқ кун),
// қатор очилиб-ёпилади, машина ва ҳайдовчи босилса карточка очилади.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/${process.env.CASH_FILE||'index.html'}`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:Number(process.env.CASH_WIDTH)||393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.slice(0,URL.lastIndexOf('/')))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const k in D)D[k]={};const day=n=>calAdd(today,n);
  const pl=['01 A 101 AA','01 A 102 AA','01 A 103 AA','01 A 104 AA'],nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов'];
  ['BYD Song Plus','Chevrolet Cobalt','Kia K5',''].forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:pl[i]};D.drivers['d'+i]={name:nm[i],phone:'+998900000000'}});
  const R=(id,c,x)=>D.rentals[id]={vehicle:'c'+c,driver:'d'+c,tenant:nm[c],offDays:0,daily:300000,...x};
  R('r0',0,{from:day(-10)});R('r1',1,{from:day(-5)});R('r2',2,{from:day(-6),driver:'',tenant:'Ҳайдовчисиз Ижарачи'});R('r3',3,{from:day(-3)});
  const P=(id,r,d,a,x={})=>D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:r,vehicle:D.rentals[r].vehicle,date:day(d),amount:a,method:'Банк картаси',...x};
  P('o1','r0',0,300000,{time:'09:12',receipt:'synthetic-receipt',note:'<тест>'});P('o2','r0',0,200000,{time:'14:40',method:'Нақд'});P('o3','r1',-1,600000);P('o4','r2',0,250000,{time:'11:05'});P('o5','r3',-2,300000);
  D.ops.x3={kind:'in',type:'Бошқа кирим',date:today,amount:50000,method:'Нақд'};
  D.properties.p1={name:'Намуна хонадон'};D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',rent:150,start:day(-40),day:+day(-5).slice(8)};
  D.ops.a1={kind:'in',type:'Квартира ижараси',contract:'k1',property:'p1',date:today,amount:150,currency:'USD',method:'Нақд'};
  Object.assign(VDISP,{'01A101AA':'car979.jpg'});
  document.documentElement.classList.add('authed');ready=true;CASHP='today';CASHG='car';CASHV='cars';CASHO='';page='cash';q='';vsel='';dsel='';sel='';doc='';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="cashlist"]');if(w)w.replaceWith(...w.childNodes);
  // React атрибутлар тартибини ва style ёзилишини бошқача беради; кўринишга таъсири йўқ, шунинг учун тартибланиб, style CSSOM орқали солиштирилади
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app').innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),rows:document.querySelectorAll('#app .cs-row').length,react:!!document.querySelector('#app [data-rpr="cashlist"]'),full:!!document.querySelector('#app [data-rpr="cashlist"] .cs-hero'),headers:document.querySelectorAll('#app [data-rpr="cashlist"] [data-cashp]').length}});
 const cmp=async(label,set)=>{await p.evaluate(set||(()=>{}));await p.evaluate(()=>render());await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.full&&A.headers>0&&!B.full,label+': whole cash UI React');
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски рўйхат чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 if(process.env.CASH_THEME)await p.evaluate(t=>{document.documentElement.dataset.theme=t;render()},process.env.CASH_THEME);
 const A=await cmp('бугун, машиналар бўйича');
 ok(A.rows>=2&&!/NaN|undefined|\[object Object\]/.test(A.t),'машиналар бор, матнда NaN ёки undefined йўқ ('+A.rows+')');
 ok(/2 та тўлов/.test(A.t)&&/Ҳайдовчисиз Ижарачи/.test(A.t)&&/Қарзи:/.test(A.t),'бир машинанинг 2 тўлови, ҳайдовчисиз ижара ва қарз кўринади');
 await cmp('бугун, очилган машина',()=>{CASHO='v:c0'});
 await cmp('бугун, операциялар бўйича',()=>{CASHO='';CASHV='ops'});
 await cmp('операция очилган',()=>{CASHO='o:o1'});
 await p.locator('[data-rpr="cashlist"] [data-cashp="yesterday"]').click();ok(await p.evaluate(()=>CASHP==='yesterday'),'period button changes filter');
 await cmp('кеча',()=>{CASHO='';CASHV='cars';CASHP='yesterday'});
 await cmp('7 кун',()=>{CASHP='week'});
 const Q=await cmp('квартира',()=>{CASHP='today';CASHG='apt'});ok(Q.rows>=1,'квартира тушуми бор ('+Q.rows+')');
 await cmp('квартира чеки очилган',()=>{CASHO='o:a1'});
 await cmp('бошқа кирим',()=>{CASHG='other'});
 await cmp('жами',()=>{CASHG='all'});
 await cmp('сана',()=>{CASHP='date';CASHD=today});
 await p.locator('[data-rpr="cashlist"] [data-f="cashd"]').fill(await p.evaluate(()=>calAdd(today,-1)));ok(await p.evaluate(()=>CASHD===calAdd(today,-1)),'date change uses same handler');
 await cmp('оралиқ',()=>{CASHP='range';CASH1=calAdd(today,-2);CASH2=today});
 await cmp('кўпроқ',()=>{CASHP='week';PAYN=1});
 await p.evaluate(()=>{PAYN=60;CASHP='today'});
 await p.evaluate(()=>{CASHG='car';CASHV='cars';CASHO='';render()});await p.waitForTimeout(80);
 const c1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="cashlist"] .cs-sum');const k=x.dataset.cashOpen;x.click();await new Promise(r=>setTimeout(r,400));return{k,CASHO,ops:!!document.querySelector('#app [data-rpr="cashlist"] .cs-ops .cs-op')}});
 ok(c1.CASHO===c1.k&&c1.ops,'сумма босилса қатор очилади ва тўловлари кўринади '+JSON.stringify(c1));
 const c0=await p.evaluate(async()=>{document.querySelector('#app [data-rpr="cashlist"] .cs-sum').click();await new Promise(r=>setTimeout(r,400));return CASHO});
 ok(c0==='','яна босилса ёпилади');
 const c2=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="cashlist"] .cs-drv[data-dopen]');const id=x.dataset.dopen;x.click();await new Promise(r=>setTimeout(r,400));return{id,dsel}});
 ok(c2.dsel===c2.id,'ҳайдовчи босилса шу ҳайдовчи карточкаси очилади '+JSON.stringify(c2));
 await p.evaluate(()=>{dsel='';page='cash';render()});await p.waitForTimeout(80);
 const c3=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="cashlist"] .cs-car[data-vopen]');const id=x.dataset.vopen;x.click();await new Promise(r=>setTimeout(r,400));return{id,vsel}});
 ok(c3.vsel===c3.id,'машина босилса шу машина карточкаси очилади '+JSON.stringify(c3));
 await p.evaluate(()=>{vsel='';page='cash'});
 const E=await cmp('тушум йўқ',()=>{D.ops={}});ok(/Бу даврда тушум йўқ/.test(E.t),'бўш ҳолат ёзуви');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
