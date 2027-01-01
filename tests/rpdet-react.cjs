// «Тафсилотлар» рўйхатлари React синови (8-босқич 16-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: Кирим, Харажатлар, Соф пул оқими, Муддатлар ва «Бугун кутилаётган авто тўлови» React'да чизилади, эски (захира)
// кўриниш билан HTML'и айнан бир хил (сўм ва долларли тўлов, квартира тўлови, ўтган ва бугунги муддат, бўш рўйхат), тугмалар
// тўғри бўлимни очади; Фаол, Пассив, Ижарада ва Бўш рўйхатлари ҳам React'да.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0,n=0;const ok=(c,t)=>{n++;console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/${process.env.RPDET_FILE||"index.html"}`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:Number(process.env.RPDET_WIDTH)||393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.slice(0,URL.lastIndexOf('/')))?r.continue():r.abort());
 // Pin the ordinary same-month sample; verify the first-day boundary separately below.
 await p.clock.setFixedTime(new Date('2027-01-20T07:00:00Z'));
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const k in D)D[k]={};D.settings['rate-'+today]={rate:12000,date:today,auto:true};
  D.properties.p1={name:'Уй 1',type:'Уй',address:'Намуна кўча',status:'Ижарада'};
  D.contracts.k1={property:'p1',tenant:'Намуна "ижарачи"',phone:'+998900000001',rent:150,start:calAdd(today,-100),day:+calAdd(today,-100).slice(8),end:calAdd(today,12)};
  D.vehicles.v1={name:'Намуна',plate:'01A111AA',status:'Ижарада',insuranceUntil:calAdd(today,-3),inspectionUntil:today,diagnosticUntil:calAdd(today,45)};
  D.vehicles.v2={name:'Намуна 2',plate:'01A222AA',status:'Бўш',insuranceUntil:calAdd(today,20)};
  D.rentals.r1={vehicle:'v1',tenant:'Ҳайдовчи 1',from:calAdd(today,-6),daily:300000,to:calAdd(today,90)};
  const mk=(id,o)=>D.ops[id]={method:'Нақд',date:today,...o};
  mk('o1',{kind:'in',type:'Авто ижара',rental:'r1',vehicle:'v1',amount:300000,date:calAdd(today,-1)});
  mk('o2',{kind:'in',type:'Ижара',contract:'k1',amount:1800000,usd:150,usdRate:12000});
  mk('o3',{kind:'out',type:'Ёқилғи',amount:250000,note:'Намуна изоҳ'});
  mk('o4',{kind:'out',type:'Таъмир',amount:700000,vehicle:'v1',date:calAdd(today,-2)});
  mk('o5',{kind:'in',type:'Авто ижара',rental:'r1',vehicle:'v1',amount:300000,date:calAdd(today,-40)});
  document.documentElement.classList.add('authed');ready=true;page='rpDetail';rpSelection='received';q='';vsel='';dsel='';sel='';doc='';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="rpdet"]');if(w)w.replaceWith(...w.childNodes);
  // «?» ёрдам белгиси (hpDeco) иккала кўринишга ҳам кечроқ қўшилади; солиштиришдан олиб ташланади
  for(const h of a.querySelectorAll('.hp'))h.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');
  // React атрибутлар тартибини ва style ёзилишини бошқача беради; кўринишга таъсири йўқ, шунинг учун тартибланиб, style CSSOM орқали солиштирилади
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app').textContent.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),n:a.querySelectorAll('.row,.rp-due,.rowb').length,react:!!document.querySelector('#app [data-rpr="rpdet"]')}});
 const cmp=async(label,k,set,wantReact=true)=>{await p.evaluate(([k,f])=>{if(f)(new Function(f))();rpSelection=k;page='rpDetail';render()},[k,set?String(set).replace(/^\(\)=>\{?|\}$/g,''):'']);await p.waitForTimeout(100);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});await p.waitForTimeout(100);const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  if(wantReact)ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски рўйхат чиқади');else ok(!A.react&&!B.react,label+': эски кодда қолди');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.n+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));
  ok(!/NaN|undefined|\[object Object\]/.test(A.t),label+': матнда NaN ёки undefined йўқ');return A};
 const R=await cmp('Кирим','received');ok(R.n===2&&/\$/.test(R.t)&&/Чек/.test(R.t),'Кирим: бу ойдаги 2 тўлов, долларли квартира тўлови ва «Чек» тугмаси бор');
 const S=await cmp('Харажатлар','spent');ok(S.n===2&&/Намуна изоҳ/.test(S.t),'Харажатлар: бу ойдаги 2 харажат, изоҳи билан');
 const N=await cmp('Соф пул оқими','net');ok(N.n===4,'Соф пул оқими: 4 ёзув');
 // On Jan 1, yesterday and two days ago belong to December, not January.
 await p.clock.setFixedTime(new Date('2027-01-01T07:00:00Z'));
 const saved=await p.evaluate(()=>{const x={today,ym,ops:JSON.stringify(D.ops)};today='2027-01-01';ym='2027-01';
  D.ops.o1.date='2026-12-31';D.ops.o2.date=today;D.ops.o3.date=today;D.ops.o4.date='2026-12-30';D.ops.o5.date='2026-11-22';return x});
 const J1=await cmp('1 январь Кирим','received');ok(J1.n===1&&/\$/.test(J1.t),'1 январь: фақат янги ой кирими');
 const J2=await cmp('1 январь Харажат','spent');ok(J2.n===1&&/Намуна изоҳ/.test(J2.t),'1 январь: фақат янги ой харажати');
 const J3=await cmp('1 январь Соф пул оқими','net');ok(J3.n===2,'1 январь: декабрь ёзувлари қўшилмайди');
 await p.clock.setFixedTime(new Date('2027-01-20T07:00:00Z'));
 await p.evaluate(x=>{today=x.today;ym=x.ym;D.ops=JSON.parse(x.ops)},saved);
 const T=await cmp('Муддатлар','dates');ok(T.n>=4&&/ўтди/.test(T.t)&&/Бугун/.test(T.t)&&/кун қолди/.test(T.t),'Муддатлар: ўтган, бугунги ва қолган муддатлар ('+T.n+')');
 const E=await cmp('Бугун кутилаётган','expected');
 await p.evaluate(()=>{D.vehicles.v3={name:'Тест & пaссив',plate:'01A333AA',status:'Таъмирда',mileage:20000,oilKm:19999};D.vehicles.v1.mileage=10000;D.vehicles.v1.oilKm=10200;D.vehicles.v1.kmLog={[calAdd(today,-1)]:43};D.drivers.d1={name:'Намуна <ҳайдовчи>'};D.rentals.r1.driver='d1';VDISP['01A111AA']='car979.jpg';D.documents.mockavatar={link:'d:d1',kind:'Фото',name:'mock.jpg',asset:'mockavatar',date:today};STK.mockavatar='car979.jpg';D.fines.f1={vehicle:'v1',driver:'d1',date:today,amount:100000};D.fines.f2={vehicle:'v1',driver:'d1',date:today,amount:200000};});
 if(process.env.RPDET_THEME)await p.evaluate(t=>document.documentElement.dataset.theme=t,process.env.RPDET_THEME);
 const live=await cmp('Фаол машиналар','live');ok(live.t.includes('Мой:')&&live.t.includes('2 та жарима')&&live.t.includes('Кеча 43'), 'fleet detail includes oil, two fines and mileage');
 ok(await p.evaluate(()=>!!document.querySelector('.rp-vehicle[data-vopen="v1"] img.rp-thumb')&&!!document.querySelector('.rp-person[data-dopen="d1"] img.cl-dav')), 'synthetic car and driver images preserved');
 await cmp('Пассив машиналар','idle');await cmp('Ижарадаги машиналар','rent');await cmp('Бўш машиналар','free');
 await p.evaluate(()=>{rpSelection='rent';render()});
 const driver=await p.evaluate(()=>{const b=document.querySelector('[data-rpr="rpdet"] [data-dopen="d1"]');if(!b)return false;b.click();return dsel==='d1'});ok(driver,'fleet row driver link opens correct driver');
 await p.evaluate(()=>{dsel=vsel=sel='';page='rpDetail';rpSelection='rent';render()});
 const vehicle=await p.evaluate(()=>{const b=document.querySelector('[data-rpr="rpdet"] .rp-vehicle[data-vopen="v1"]');if(!b)return false;b.click();return vsel==='v1'});ok(vehicle,'fleet row vehicle link opens correct vehicle');
 await p.evaluate(()=>{dsel=vsel=sel='';page='rpDetail';rpSelection='rent';render()});
 const editOpen=await p.evaluate(()=>{const b=document.querySelector('[data-rpr="rpdet"] [data-edit="vehicles:v1"]');if(!b)return false;b.click();return edit?.k==='vehicles'&&edit?.id==='v1'&&!!document.querySelector('form[data-k="vehicles"]')?.closest('details')?.open});ok(editOpen,'vehicle edit opens correct form without saving');
 await p.evaluate(()=>{edit=null;dsel=vsel=sel='';page='rpDetail';render()});
 await cmp('бўш Харажатлар','spent',()=>{for(const [k,o] of Object.entries(D.ops))if(o.kind==='out')delete D.ops[k]});
 await cmp('бўш Муддатлар','dates',()=>{for(const k in D)D[k]={}});
 await p.evaluate(()=>{location.reload()});await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const k in D)D[k]={};D.vehicles.v1={name:'Намуна',plate:'01A111AA',status:'Ижарада',insuranceUntil:calAdd(today,5)};D.properties.p1={name:'Уй 1',type:'Уй',status:'Ижарада'};D.contracts.k1={property:'p1',tenant:'Намуна',phone:'+998900000001',rent:150,start:calAdd(today,-10),day:1,end:calAdd(today,9)};document.documentElement.classList.add('authed');ready=true;page='rpDetail';rpSelection='dates';render()});await p.waitForTimeout(300);
 const c1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="rpdet"] [data-vopen="v1"]');if(!x)return 'йўқ';x.click();await new Promise(r=>setTimeout(r,300));return page+'|'+vsel});
 ok(/^vehicles\|v1$|v1/.test(c1),'машина муддати босилса шу машина карточкаси очилади ('+c1+')');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(n+' checks; '+(fail?'FAIL: '+fail:'ALL OK'));process.exit(fail?1:0)})();
