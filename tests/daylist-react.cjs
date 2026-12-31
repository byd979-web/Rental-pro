// «Кунлик рўйхат» React синови (8-босқич 11-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: машина қаторлари React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил
// (бугун тўлаган ва кутилаётган, чеки келган, ҳайдовчисиз ижара, расмли ва расмсиз машина, кеча, эртага, бўш кун, фақат квартира),
// ҳайдовчи исми ва машина босилса карточка очилади, «Пул олиш» ўша ижара формасини очади.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/${process.env.DAY_FILE||'index.html'}`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:Number(process.env.DAY_WIDTH)||393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.slice(0,URL.lastIndexOf('/')))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const k in D)D[k]={};const day=n=>calAdd(today,n);
  const pl=['01 A 101 AA','01 A 102 AA','01 A 103 AA','01 A 104 AA','01 A 105 AA'],nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов','Дониёр Намунов'];
  ['BYD Song Plus','Chevrolet Cobalt','Kia K5','BYD Seagull','']. forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:pl[i]};D.drivers['d'+i]={name:nm[i],phone:'+998900000000'}});
  const R=(id,c,x)=>D.rentals[id]={vehicle:'c'+c,driver:'d'+c,tenant:nm[c],offDays:0,daily:300000,...x};
  R('r0',0,{from:day(-3)});R('r1',1,{from:day(-5)});R('r2',2,{from:day(-20)});R('r3',3,{from:day(-2),driver:'',tenant:'Ҳайдовчисиз Ижарачи'});R('r4',4,{from:day(-4),daily:250000});
  const P=(id,r,d,a)=>D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:r,vehicle:D.rentals[r].vehicle,date:day(d),amount:a,method:'Банк картаси'};
  P('o1','r0',0,300000);P('o5','r0',-3,900000);P('o2','r1',-1,300000);P('o3','r2',0,100000);P('o4','r2',-1,300000);
  ncReceipts=[{id:'h1',contract_id:'r:r4',status:'pending',amount:250000,provider:'Click',paid_date:today}];ncReceiptState='ok';
  Object.assign(VDISP,{'01A101AA':'car979.jpg','01A103AA':'car979.jpg'});
  document.documentElement.classList.add('authed');ready=true;BHD.k='none';BHD.o=0;page='hs_day';q='';vsel='';dsel='';sel='';doc='';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="daylist"]');if(w)w.replaceWith(...w.childNodes);
  // React <img> атрибутлари тартибини бошқача ёзади (src охирида); кўринишга таъсири йўқ, шунинг учун атрибутлар алифбо тартибида солиштирилади
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app').innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),rows:document.querySelectorAll('#app .bh-r').length,react:!!document.querySelector('#app [data-rpr="daylist"]'),full:!!document.querySelector('#app [data-rpr="daylist"] h1'),tabs:document.querySelectorAll('#app [data-rpr="daylist"] [data-bh]').length,apts:document.querySelectorAll('#app [data-rpr="daylist"] .hd-ap').length}});
 const cmp=async(label,set)=>{await p.evaluate(set||(()=>{}));await p.evaluate(()=>render());await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.full&&A.tabs===2&&!B.full,label+': heading and tabs rendered by React');
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски рўйхат чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' машина)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 if(process.env.DAY_THEME)await p.evaluate(t=>{document.documentElement.dataset.theme=t;render()},process.env.DAY_THEME);
 const N=await cmp('бугун, кутилмоқда');
 ok(N.rows>=3&&!/NaN|undefined|\[object Object\]/.test(N.t),'кутилаётган машиналар бор, матнда NaN ёки undefined йўқ ('+N.rows+')');
 ok(/Чекни кўриш/.test(N.t)&&/Пул олиш/.test(N.t)&&/Ҳайдовчисиз Ижарачи/.test(N.t)&&/Авто/.test(N.t),'«Чекни кўриш», «Пул олиш», ҳайдовчисиз ижара ва номсиз машина кўринади');
 await p.locator('#app [data-rpr="daylist"] [data-bh="tab:paid"]').click();ok(await p.evaluate(()=>BHD.k==='paid'),'tab press changes filter');
 const Pd=await cmp('бугун, тўлади',()=>{BHD.k='paid'});ok(Pd.rows>=1,'тўлаганлар бор ('+Pd.rows+')');
 await cmp('кеча, тўламади',()=>{BHD.k='none';BHD.o=-1});
 await cmp('кеча, тўлади',()=>{BHD.k='paid'});
 const F=await cmp('эртага, кутилмоқда',()=>{BHD.k='none';BHD.o=1});ok(!/Пул олиш/.test(F.t),'эртанги кунда «Пул олиш» тугмаси йўқ');
 await p.evaluate(()=>{BHD.k='none';BHD.o=0;render()});await p.waitForTimeout(80);
 const c1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="daylist"] .bh-nm[data-dopen]');const id=x.dataset.dopen;x.click();await new Promise(r=>setTimeout(r,400));return{id,dsel}});
 ok(c1.dsel===c1.id,'ҳайдовчи исми босилса шу ҳайдовчи карточкаси очилади '+JSON.stringify(c1));
 await p.evaluate(()=>{dsel='';page='hs_day';BHD.k='none';BHD.o=0;render()});await p.waitForTimeout(80);
 const c2=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="daylist"] [data-vopen]');const id=x.dataset.vopen;x.click();await new Promise(r=>setTimeout(r,400));return{id,vsel}});
 ok(c2.vsel===c2.id,'машина босилса шу машина карточкаси очилади '+JSON.stringify(c2));
 await p.evaluate(()=>{vsel='';page='hs_day';BHD.k='none';BHD.o=0;render()});await p.waitForTimeout(80);
 const c3=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="daylist"] [data-goform]');const g=x.dataset.goform;x.click();await new Promise(r=>setTimeout(r,400));return{g,page,html:!!document.querySelector('#app form')}});
 ok(/^vehicles:carpay:r\d$/.test(c3.g)&&c3.html,'«Пул олиш» ўша ижара билан форма очади '+JSON.stringify({g:c3.g,page:c3.page,form:c3.html}));
 await p.evaluate(()=>{page='hs_day';BHD.k='none';BHD.o=0});
 const E=await cmp('машина йўқ',()=>{D.rentals={};D.ops={};ncReceipts=[]});ok(/Кутилаётган тўлов йўқ/.test(E.t),'бўш кун ёзуви');
 const E2=await cmp('машина йўқ, тўлади',()=>{BHD.k='paid'});ok(/Ҳали ҳеч ким тўламаган/.test(E2.t),'тўлаган йўқ ёзуви');
 const Q=await cmp('фақат квартира',()=>{BHD.k='none';const day=n=>calAdd(today,n);D.properties.p1={name:'Намуна хонадон'};D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',rent:150,start:day(-40),day:+today.slice(8)}});
 ok(Q.apts===1,'квартира қатори ҳам React');
 ok(Q.rows===0&&!/Кутилаётган тўлов йўқ/.test(Q.t),'фақат квартира бўлса бўш ёзуви чиқмайди');
 const ap=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="daylist"] [data-aptpay]');if(!x)return false;const id=x.dataset.aptpay;x.click();await new Promise(r=>setTimeout(r,250));return sel===id&&!!document.querySelector('form.apt-pay')});ok(ap,'apartment payment opens existing form, no save');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
