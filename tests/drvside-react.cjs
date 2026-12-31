// v368: retained pre-compact card compatibility regression; default layout tested by car-card-v368.cjs.
// Ҳайдовчи карточкасида расм ёнидаги қисм (25-иш, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: рейтинг, ишончнома ва жавобгарлик ёйи, жарималар сони ва энг яқин муддати React'да чизилади, эски (захира) кўриниш
// билан HTML'и айнан бир хил; жарима босилса ойна очилади ва сумма, фоиз, қолган вақт тўғри; ташқари, ✕ ва «Жарималар бўлими»
// босилса ёпилади; рейтингдаги тўланмаган кун бугунги нарх билан; карточка аввалги баландликдан ошмайди.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL+'?carcard=0');await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const k in D)D[k]={};const day=n=>calAdd(today,n);
  const pl=['01 A 101 AA','01 A 102 AA','01 A 103 AA','01 A 104 AA','01 A 105 AA'],nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов','Дониёр Намунов'];
  D.vehicles.c0={name:'BYD Song Plus',plate:pl[0],price:300000};D.drivers.d0={name:nm[0],phone:'+998900000000'};D.drivers.d1={name:nm[1]};
  D.rentals.r0={vehicle:'c0',driver:'d0',tenant:nm[0],from:day(-19),daily:400000,offDays:0,offDates:[],prices:[{from:day(-9),daily:300000}]};
  const T=rtotal({...D.rentals.r0,id:'r0'});D.ops.a={kind:'in',type:'Автомобиль ижараси',rental:'r0',vehicle:'c0',amount:T-1200000,date:day(-1)};
  const H=36e5,F=(d,ms,a)=>({vehicle:'c0',driver:'d0',date:day(-d),amount:a,sysAt:new Date(Date.now()-15*24*H+ms).toISOString()});
  window.ALLF={f1:F(6,9*24*H+2*H+3e5,330000),f0:F(14,28*H+3e5,440000),f2:F(20,-3*24*H,220000),f3:F(60,-40*24*H,100000)};
  D.permits={q1:{driver:'d0',vehicle:'c0',kind:'proxy',set:day(-6),until:day(24)},q2:{driver:'d0',vehicle:'c0',kind:'liab',set:day(-24),until:day(6)}};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'user',buttons:{}}]};ready=true;page='drivers';vsel='';dsel='d0';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.createElement('div'),e0=document.querySelector('#app .dh-side,#app .cv-hero .rm-chips'),fs=document.querySelector('#app .fsh'),react=dsel?e0.hasAttribute('data-rpr'):!!document.querySelector('#app [data-rpr="cartop"]');a.append(e0.cloneNode(true));if(dsel){a.append(document.querySelector('#app .k1wrap').cloneNode(true));for(const c of a.children)c.removeAttribute('data-rpr')}if(fs){const c=fs.cloneNode(true);c.removeAttribute('data-rpr');c.querySelector('[data-slot]')?.replaceChildren();a.append(c)}
  for(const e of a.querySelectorAll('.hp'))e.remove();for(const e of a.querySelectorAll('.hp-on'))e.classList.remove('hp-on');
  for(const e of a.querySelectorAll('.e3d'))e.replaceWith(e.querySelector('i')?.textContent||e.textContent);a.normalize();
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:a.textContent.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),react,H:document.querySelector('#app .dhero,#app .cv-hero').getBoundingClientRect().height}});
 const cmp=async(label,set,arg)=>{await p.evaluate(set||(()=>{}),arg);await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски кўриниш чиқади');
  ok(A.h===B.h&&!/NaN|undefined|\[object/.test(A.h),label+': React ва эски HTML айнан бир хил'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const FP='#app .dh-fine,#app .cv-hero [data-fsh]';
 const N=n=>p.evaluate(n=>{D.fines=Object.fromEntries(Object.entries(ALLF).slice(0,n))},n);
 await N(0);const Z=await cmp('жарима йўқ');ok(/Жарима йўқ/.test(Z.t),'«Жарима йўқ» ёзуви бор');ok(Z.H<=400,'жаримасиз карточка катталашмади ('+Z.H+')');
 ok(/1 200 000 ?4 кун қарз/.test(Z.t.replace(/\u00a0/g,' ')),'карточкада қарз суммаси ва неча кунлиги: '+Z.t.slice(0,60));
 ok(/24/.test(Z.t)&&/Ишончнома/.test(Z.t)&&/Жавобгарлик/.test(Z.t),'ишончнома ва жавобгарлик ёйи бор');
 const arc=await p.evaluate(()=>[...document.querySelectorAll('#app .dh-ar')].map(e=>parseFloat(e.getAttribute('stroke-dasharray'))/(Math.PI*32)));
 ok(arc.length===2&&Math.abs(arc[0]-.8)<.01&&Math.abs(arc[1]-.2)<.01,'ёй қолган муддатга мос: 24/30 ва 6/30 ('+arc.map(x=>x.toFixed(2))+')');
 for(const n of [1,2,3,4]){await N(n);const A=await cmp(n+' та жарима');ok(new RegExp(n+' та жарима').test(A.t),n+' та жарима сони тўғри');ok(A.H<=457,n+' та жаримада карточка аввалгидан (457) катта эмас ('+A.H+')')}
 const S=await snap();ok(/1 кун 4 соат/.test(S.t),'энг яқин муддат кўринади (1 кун 4 соат), 9 кунлиги эмас: '+S.t);
 const tap=s=>p.evaluate(async s=>{document.querySelector(s).click();await new Promise(r=>setTimeout(r,520))},s);
 const bn=()=>p.evaluate(()=>{const b=document.querySelector('#app .fsh .cxs-p');if(!b)return null;const r=b.getBoundingClientRect();return{t:b.innerText.replace(/\s+/g,' '),l:r.left,r:innerWidth-r.right,rows:b.querySelectorAll('.fs-r').length,ex:document.querySelector('#app .dh-fine,#app .cv-hero [data-fsh]').getAttribute('aria-expanded')}});
 ok(!await bn(),'ойна ўзи очилиб турмайди');
 await tap(FP);let q=await bn();ok(q&&q.rows===4&&q.ex==='true'&&q.l>=0&&q.r>=0,'жарима босилса ойна очилади, 4 та қатор, экранга сиғади '+JSON.stringify(q));
 ok(q&&/639 000/.test(q.t)&&/220 000 сўм 50%/.test(q.t)&&/165 000 сўм 50%/.test(q.t)&&/154 000 сўм 70%/.test(q.t)&&/100 000 сўм 100%/.test(q.t),'суммалар ва фоизлар тўғри');
 ok(q&&q.t.indexOf('220 000 сўм 50%')<q.t.indexOf('165 000 сўм')&&q.t.indexOf('154 000')<q.t.indexOf('100 000 сўм 100%'),'муддати яқини тепада, ўтгани охирида');
 await cmp('ойна очиқ');
 await tap('#app .fsh .cxs-bg');ok(!await bn(),'ташқари босилса ёпилади');
 await tap(FP);await p.keyboard.press('Escape');await p.waitForTimeout(400);ok(!await bn(),'Esc босилса ёпилади');
 await tap(FP);await tap('.fsh .cxs-t button');ok(!await bn(),'✕ босилса ёпилади');
 await tap(FP);await tap('.fs-go');ok(await p.evaluate(()=>page==='fines'&&!FSH),'«Жарималар бўлими» саҳифани очади');
 await p.evaluate(()=>{page='drivers';dsel='d0';render()});await tap('[data-fsh^="s|"]');
 // 28-иш (эга 30.12 23:27): қарзи, рейтинги ва ишончномаси ҳам пастдан чиқади, эски пастки блоклар олиб ташланди
 const sh=()=>p.evaluate(()=>{const b=document.querySelector('#app .fsh .cxs-p');if(!b)return null;const r=b.getBoundingClientRect();return{t:b.innerText.replace(/\s+/g,' '),b:Math.round(innerHeight-r.bottom),top:Math.round(r.top),ov:[...b.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1&&!['inline','contents'].includes(getComputedStyle(e).display)&&!e.closest('svg,select,option')).map(e=>e.className||e.tagName),act:[...document.querySelectorAll('#app .dh-side [data-fsh]')].filter(e=>e.getAttribute('aria-expanded')==='true').length}});
 let y=await sh();ok(y&&y.b===0&&/Ҳайдовчи рейтинги/.test(y.t)&&/Тўлов интизоми/.test(y.t)&&/Штрафлар/.test(y.t)&&/Шикастлар/.test(y.t)&&!y.ov.length&&y.act===1,'рейтинг босилса ойнаси пастдан чиқади: '+JSON.stringify(y));
 await cmp('рейтинг ойнаси');await tap('#app .fsh .cxs-bg');ok(!await sh(),'рейтинг ойнаси ёпилади');
 await tap('[data-fsh^="b|"]');y=await sh();
 const cal=await p.evaluate(()=>{const b=drvBal({...D.drivers.d0,id:'d0'}),L=drsDays({...D.rentals.r0,id:'r0'});return{debt:-b.bal,fu:b.fu,days:L.reduce((a,x)=>a+x.a,0),n:L.reduce((a,x)=>a+x.n,0),q:rdebt({...D.rentals.r0,id:'r0'})}});
 ok(y&&y.b===0&&!y.ov.length&&/Қарзи/.test(y.t)&&/6,1 кунлик қарз/.test(y.t)&&/4 та жарима 639 000 сўм/.test(y.t)&&/Нимадан йиғилган/.test(y.t)&&/кунига 300 000 сўм/.test(y.t)&&/4 кун 1 200 000 сўм/.test(y.t)&&/Ижара ҳисобланди/.test(y.t)&&/Тўланмаган штрафлар/.test(y.t)&&/Депозит/.test(y.t)&&/Охирги тўловлари/.test(y.t),'қарз босилса нимадан йиғилгани чиқади: '+(y&&y.t));
 ok(cal.days===1200000&&cal.n===4&&cal.q===1200000&&cal.debt===cal.q+cal.fu,'кунлар йиғиндиси ижара қарзига, ижара қарзи + жарималар умумий қарзга тенг '+JSON.stringify(cal));
 await cmp('қарз ойнаси');
 await tap('.fsh .ds-f');y=await sh();ok(y&&/Жарималар бўлими/.test(y.t)&&!/Нимадан/.test(y.t),'қарз ойнасидаги жарима босилса жарималар рўйхати очилади');await tap('#app .fsh .cxs-bg');await tap('[data-fsh^="b|"]');
 await cmp('қисман тўланган кун билан',()=>{D.ops.a.amount+=100000});y=await sh();ok(/қисман, қолгани 200 000 сўм/.test(y.t)&&/3 кун 900 000 сўм/.test(y.t),'қисман тўланган кун алоҳида қаторда: '+y.t.slice(0,260));
 await cmp('ортиқча тўлаган',()=>{D.ops.a.amount+=5000000});y=await sh();ok(/Ортиқча/.test(y.t)&&!/кунлик қарз/.test(y.t),'ортиқча тўласа «Ортиқча» ёзилади');
 await p.evaluate(()=>{D.ops.a.amount-=5100000;render()});
 await tap('.fsh [data-goform]');ok(await p.evaluate(()=>{const f=document.querySelector('.fsh form[data-k="carpay"]');return page==='drivers'&&dsel==='d0'&&!!f&&f.checkVisibility()&&f.elements.rental.value==='r0'}),'қарз ойнасидаги «Пул олиш» шу ижаранинг тўлов формасини пастдан очади, саҳифа алмашмайди');await tap('#app .fsh .cxs-bg');
 await p.evaluate(()=>{page='drivers';vsel='';dsel='d0';base='';window.SV=[];db={collection:c=>({doc:id=>({set:async v=>{SV.push(c);D[c]=D[c]||{};D[c][id]=v},create:async v=>{SV.push(c);D[c][id]=v}})})};render();scrollTo(0,0)});
 await tap('[data-fsh^="p|"]');y=await sh();ok(y&&y.b===0&&/Ишончнома/.test(y.t)&&/24 кун қолди/.test(y.t)&&!/6 кун қолди/.test(y.t)&&!y.ov.length&&y.act===1,'ишончнома фақат ўз ойнасини очади: '+JSON.stringify(y));
 await cmp('ишончнома ойнаси');
 await tap('#app .fsh .cxs-bg');await tap('[data-fsh^="j|"]');y=await sh();ok(y&&/Жавобгарлик/.test(y.t)&&/6 кун қолди/.test(y.t)&&!/24 кун қолди/.test(y.t)&&y.act===1,'жавобгарлик фақат ўз ойнасини очади');await cmp('жавобгарлик ойнаси');await tap('#app .fsh .cxs-bg');await tap('[data-fsh^="p|"]');
 const add=await p.evaluate(async()=>{const f=document.querySelector('.fsh form[data-k="permits"]');f.elements.kind.value='proxy';const first=f.elements.vehicle.value;f.elements.until.value=calAdd(today,60);f.requestSubmit();await new Promise(r=>setTimeout(r,400));const P=list('permits').filter(x=>!x.void);return{first,n:P.length,u:P.find(x=>x.kind==='proxy').until===calAdd(today,60),open:!!document.querySelector('.fsh'),moon:document.querySelector('#app .dh-mn b').textContent}});
 ok(add.first==='c0'&&add.n===2&&add.u&&add.moon==='60','ойнадан муддат янгиланади, иккинчи нусха очилмайди, ёй ҳам янгиланади '+JSON.stringify(add));
 await p.evaluate(()=>{FSH='';render()});await tap('[data-fsh^="j|"]');const vd=await p.evaluate(async()=>{const id=list('permits').find(x=>x.kind==='liab').id;document.querySelector('.fsh [data-void="'+id+'"]').click();await new Promise(r=>setTimeout(r,200));return{v:!!D.permits[id].void,t:document.querySelector('.fsh [data-void="'+id+'"]')?.textContent}});
 ok(!vd.v&&vd.t==='Тасдиқлайсизми?','«Ўчириш» аввал «Тасдиқлайсизми?» деб сўрайди, ҳеч нарса ўчмайди '+JSON.stringify(vd));
 await p.evaluate(()=>{armed='';FSH='';render()});
 const old=await p.evaluate(()=>{const A=document.querySelector('#app');return{dtop:!!A.querySelector('.dtop'),pm:!!A.querySelector('#pm-driver'),bal:!!A.querySelector('.balc'),g:A.querySelectorAll('.k1ga').length,fines:!!A.querySelector('#dfine'),fold:!!A.querySelector('details.dfull,details.dblack,[data-keep="dnotes"],.sec-bar'),tl:[...A.querySelectorAll('.dt-t b')].map(b=>b.textContent).join(),ring:/Гувоҳнома/.test(A.querySelector('.k1wrap').textContent)&&/Паспорт/.test(A.querySelector('.k1wrap').textContent),call:!!A.querySelector('.k1tel')&&!!A.querySelector('.k1tg'),pay:!!A.querySelector('.k1da [data-goform]'),cal:!!A.querySelector('#dcal')}});
 ok(!old.dtop&&!old.pm&&!old.bal&&!old.g&&!old.fines&&!old.fold&&old.tl==='Тўловлар,Ҳужжатлар,Машиналари,Изоҳлар,Қора рўйхат,Яшаш манзили'&&old.ring&&old.call&&old.pay&&old.cal,'кўчган эски блоклар йўқ, қолганлари жойида: '+JSON.stringify(old));
 // Қўшимча телефон
 await p.evaluate(()=>{SECT.d='all';render()});
 const ph=await p.evaluate(async()=>{const f=()=>document.querySelector('#app form[data-k="drvtel"]'),go=async v=>{f().elements.phone2.value=v;f().requestSubmit();await new Promise(r=>setTimeout(r,300))},o={has:!!f()};await go('123');o.bad=D.drivers.d0.phone2||'';await go('+998 90 000 00 00');o.same=D.drivers.d0.phone2||'';await go('+998 91 111 11 11');o.v=D.drivers.d0.phone2;o.main=D.drivers.d0.phone;o.gone=!f();const a=[...document.querySelectorAll('#app a.tel')].find(a=>a.href==='tel:+998911111111');o.a=!!a;return o});
 ok(ph.has&&!ph.bad&&!ph.same&&ph.v==='+998 91 111 11 11'&&ph.main==='+998900000000'&&ph.gone&&ph.a,'қўшимча телефон «Тўлиқ маълумот»да сақланади, нотўғриси ва такрори олинмайди, асосийси ўзгармайди '+JSON.stringify(ph));
 await cmp('қўшимча телефон билан');
 ok(await p.evaluate(()=>{q='911111111';const n=drvL().length;q='';return n})>=0&&await p.evaluate(()=>DFX().some(x=>JSON.stringify(x).includes('phone2'))),'таҳрирлаш формасида ҳам қўшимча телефон бор');
 await p.evaluate(()=>{delete D.drivers.d0.phone2;SECT.d='';D.permits.q1.until=calAdd(today,24);render()});
 // Ойнада «Ким тўлади?» (эга 30.12 18:51): машина карточкасидаги билан бир хил ёзади
 await p.evaluate(()=>{SECT.d='';page='drivers';dsel='d0';base='';window.SAVES=[];scrollTo(0,0);db={collection:c=>({doc:id=>({set:async v=>{SAVES.push(c);D[c][id]=v},create:async v=>{if(D[c][id])throw Object.assign(Error('exists'),{exists:true});SAVES.push(c);D[c][id]=v}})})};render()});
 const sv=()=>p.evaluate(()=>({n:SAVES.length,f:JSON.parse(JSON.stringify(D.fines)),ops:Object.values(D.ops).filter(o=>!o.void&&o.fine).map(o=>({k:o.kind,a:o.amount,t:o.type})),fo:drvBal({...D.drivers.d0,id:'d0'}).fo}));
 await tap(FP);await tap('[data-fsq="f0"]');let w1=await sv(),pb=await p.evaluate(()=>[...document.querySelectorAll('#app .fs-pay>button')].map(x=>x.innerText.trim()));
 ok(w1.n===0&&pb.length===3&&/Бошқа сумма ёки сана/.test(pb[2])&&/Муҳаммадали тўлади/.test(pb[0])&&/Ҳайдовчи ўзи тўлади/.test(pb[1]),'жарима босилса «Ким тўлади?» чиқади, ҳали ҳеч нарса ёзилмайди: '+pb.join(' | '));
 await cmp('«Ким тўлади?» очиқ');
 await tap('[data-fsq="f0"]');ok(!await p.evaluate(()=>document.querySelector('#app .fs-pay')),'қайта босилса «Ким тўлади?» ёпилади');
 await tap('[data-fsq="f0"]');await tap('[data-fone="driver|f0"]');w1=await sv();
 ok(w1.f.f0.paid&&w1.f.f0.payer==='driver'&&w1.f.f0.paidAmount===220000&&!w1.ops.length&&!w1.fo,'«Ҳайдовчи ўзи тўлади»: 220 000 тўланди, харажат ва қарз ёзилмади');
 q=await bn();ok(q&&q.rows===3,'ойна очиқ қолади, 3 та жарима қолди');
 await tap('[data-fsq="f1"]');await tap('[data-fone="owner|f1"]');w1=await sv();
 ok(w1.f.f1.paid&&w1.f.f1.payer==='owner'&&w1.ops.length===1&&w1.ops[0].k==='out'&&w1.ops[0].a===165000&&w1.fo===165000,'«Муҳаммадали тўлади»: 165 000 харажат ва ҳайдовчига шунча қарз ёзилди '+JSON.stringify([w1.ops,w1.fo]));
 ok(!w1.f.f2.paid&&!w1.f.f3.paid,'қолган жарималарга тегилмади');
 // Шу пул аввал харажат қилиб ёзилган бўлса, ўзи ёзмайди, ойна ичида тасдиқ сўрайди
 await p.evaluate(()=>{D.ops.xf={kind:'out',type:'Бошқа',vehicle:'c0',date:today,amount:154000,note:'Жарима 154 000'};render()});
 const n0=(await sv()).n;await tap('[data-fsq="f2"]');await tap('[data-fone="owner|f2"]');
 ok((await sv()).n===n0&&await p.evaluate(()=>!!document.querySelector('#app .fs-pay [data-fbox="f2"]')),'такрор бўлиши мумкин бўлса ёзмайди, ойна ичида тасдиқ формаси чиқади');
 await cmp('тасдиқ формаси очиқ');await tap('.fs-pay [data-fpno]');ok((await sv()).n===n0&&!(await sv()).f.f2.paid,'«Йўқ» босилса ҳеч нарса ёзилмайди');
 for(const k of ['f2','f3']){await p.evaluate(()=>{delete D.ops.xf;render()});if(!await p.evaluate(k=>!!document.querySelector('[data-fone="driver|'+k+'"]'),k))await tap('[data-fsq="'+k+'"]');await tap('[data-fone="driver|'+k+'"]')}
 q=await bn();ok(q&&/Жарима қарзи/.test(q.t)&&/165 000 сўм/.test(q.t),'ҳаммаси тўлангач фақат бизга қарзи (165 000) қолади');await tap('.fsh [data-fone="back|f1"]');ok(!await bn()&&/Жарима йўқ/.test((await snap()).t),'қарзи ҳам ёпилгач ойна ёпилади, «Жарима йўқ» чиқади');
 await N(4);await p.evaluate(()=>{for(const k in D.fines){D.fines[k]={...D.fines[k],paid:false};delete D.fines[k].payer}FSH='';render()});
 const nofine=await p.evaluate(()=>{const b={fines:JSON.stringify(D.fines),ops:JSON.stringify(D.ops)};document.querySelector('#app .dh-fine,#app .cv-hero [data-fsh]')?.click();return b.fines===JSON.stringify(D.fines)&&b.ops===JSON.stringify(D.ops)});ok(nofine,'ойна очилиши ҳеч қандай ёзувни ўзгартирмайди');
 await cmp('ижараси йўқ ҳайдовчи',()=>{dsel='d1'});
 // 29-иш (эга 31.12 00:31, 00:32): ҳамма бўлим ва форма пастдан чиқади, йиғма блоклар ва «Жарима қарзи» блоки йўқ, белгилар 3D
 await p.evaluate(()=>{SECT.d='';dsel='d0';FSH='';D.fines={};D.drivers.d0={...D.drivers.d0,licenseUntil:calAdd(today,400),passport:'AA0000000'};D.documents={k1:{link:'d:d0',kind:'Паспорт',name:'a.pdf',asset:'k1',date:today,ts:1}};document.querySelector('#flt')?.classList.remove('on');render();scrollTo(0,0)});await p.waitForTimeout(300);
 const ic=await p.evaluate(()=>[...document.querySelectorAll('#app :is(.k1wrap,.dh-i,.dh-ok) .e3d')].map(e=>({cp:e.dataset.cp,svg:!!e.querySelector('svg'),gradient:e.classList.contains('rp-i3')})));
 ok(ic.length>=12&&ic.every(x=>x.svg&&x.gradient),'тугмалардаги белгилар 3D градиент SVG, офлайн: '+JSON.stringify(ic));
 const kids=()=>p.evaluate(()=>[...document.querySelectorAll('#app>.drv-bag')].map(b=>b.dataset.bag+b.childNodes.length).join());
 for(const off of [false,true]){await p.evaluate(o=>{RPR.off=o;render()},off);const k0=await kids(),L=off?'эски кўриниш: ':'';
  for(const[k,rx]of[['pay',/Берган кунлари/],['docs',/Паспорт.*a\.pdf.*Очиш/],['cars',/Қайси машинани минган.*Ижара тарихи/],['notes',/Изоҳ қўшиш/],['black',/Қора рўйхатга қўшиш/],['full',/Кимлиги.*Қўшимча телефон.*Минган давридаги харажатлар/]]){
   await tap('[data-fsh="'+k+'|d0"]');y=await sh();const vis=await p.evaluate(()=>{const s=document.querySelector('.fsh [data-slot]');return!!s&&s.children.length>0&&s.getBoundingClientRect().height>60});
   ok(y&&y.b===0&&y.top>60&&vis&&rx.test(y.t)&&!y.ov.length,L+k+' босилса мазмуни пастдан чиқади: '+JSON.stringify(y).slice(0,260));
   await p.evaluate(()=>render());ok((await sh())?.t===y.t,L+k+': маълумот янгиланса ҳам ойна очиқ');
   if(k==='full'){const ex=await p.evaluate(()=>{const w=document.querySelector('#app>.fsh .drve-wrap');return !!w&&!w.open&&!!w.querySelector(':scope>summary')&&document.querySelectorAll('#app .dh-i').length===1});ok(ex,L+'full: харажатлар фақат шу ойна ичида, бошланишда ёпиқ, эски ℹ️ белги сақланган')}
   await tap('#app .fsh .cxs-bg');ok(!await sh()&&await kids()===k0,L+k+' ёпилганда мазмуни жойига қайтади')}}
 await p.evaluate(()=>{RPR.off=false;render()});await cmp('бўлим тугмалари');await tap('[data-fsh="docs|d0"]');await cmp('ҳужжатлар ойнаси');
 const arm=await p.evaluate(async()=>{document.querySelector('.fsh [data-t="documents"]').click();await new Promise(r=>setTimeout(r,150));return document.querySelector('.fsh [data-t="documents"]')?.textContent+!!D.documents.k1.void});ok(arm==='Тасдиқлайсизми?false','ойнада ҳужжатни ўчириш аввал сўрайди: '+arm);await tap('#app .fsh .cxs-bg');
 // Each typed slot has only its own file, no cross-driver file. A same-driver address and residence PDF stay together.
 await p.evaluate(()=>{D.drivers.d0.home='Синов манзили';D.drivers.d0.passportUntil=calAdd(today,365);
   const d=(id,link,kind)=>({link,kind,name:id+'.pdf',asset:id,date:today,ts:10});
   D.documents={...D.documents,lic:d('lic','d:d0','Гувоҳнома'),addr:d('addr','d:d0','Яшаш манзили'),otheraddr:d('otheraddr','d:d1','Яшаш манзили'),ref:d('ref','v:c0','Ишончнома'),resp:d('resp','v:c0','Жавобгарлик')};
   D.permits.q1.doc='ref';D.permits.q2.doc='resp';render()});
 for(const [k,name,file,forbidden] of [['g','Гувоҳнома','lic.pdf','a.pdf'],['u','Паспорт','a.pdf','lic.pdf'],['a','Яшаш манзили','addr.pdf','otheraddr.pdf'],['p','Ишончнома','ref.pdf','resp.pdf'],['j','Жавобгарлик','resp.pdf','ref.pdf']]){
   await tap('[data-fsh="'+k+'|d0"]');y=await sh();ok(y&&y.b===0&&y.t.includes(name)&&y.t.includes(file)&&!y.t.includes(forbidden)&&!y.ov.length,'typed PDF slot '+k+': correct file only');
   if(k==='a')ok(y.t.includes('Синов манзили'),'address text and PDF shown together');
   await cmp('typed PDF slot '+k);await tap('#app .fsh .cxs-bg');
 }
 // Изоҳ ва қора рўйхат ойнанинг ўзида ишлайди
 const nt=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o={};armed='';document.querySelector('[data-fsh="notes|d0"]').click();let f=document.querySelector('.fsh form[data-k="dnote"]');f.elements.text.value='Синов изоҳи';f.requestSubmit();await w(300);o.n=(D.drivers.d0.ownerNotes||[]).length;o.see=/Синов изоҳи/.test(document.querySelector('.fsh')?.textContent||'');
  document.querySelector('.fsh [data-dnedit]').click();await w(200);f=document.querySelector('.fsh form[data-k="dnote-e"]');o.ed=!!f&&f.elements.text.value==='Синов изоҳи';f.elements.text.value='Янги изоҳ';f.requestSubmit();await w(300);o.v=D.drivers.d0.ownerNotes[0].text;csClose();await w(300);
  document.querySelector('[data-fsh="black|d0"]').click();f=document.querySelector('.fsh form[data-k="dblack"]');f.elements.reason.value='Синов сабаби';f.requestSubmit();await w(300);o.bl=D.drivers.d0.black?.on;csClose();await w(300);render();o.chip=!!document.querySelector('#app .dh-docs [data-fsh="black|d0"]');document.querySelector('.dh-docs [data-fsh="black|d0"]')?.click();for(let i=0;i<2;i++){document.querySelector('.fsh [data-dblackoff]').click();await w(250)}o.off=D.drivers.d0.black.on===false;csClose();await w(300);return o});
 ok(nt.n===1&&nt.see&&nt.ed&&nt.v==='Янги изоҳ'&&nt.bl===true&&nt.chip&&nt.off,'изоҳ ёзиш ва таҳрирлаш, қора рўйхатга қўшиш ва чиқариш ойнада ишлайди '+JSON.stringify(nt));
 // Пул олиш: форма пастдан, саҳифа алмашмайди, бир марта ёзилади
 const n2=await p.evaluate(()=>Object.keys(D.ops).length);await tap('.k1da [data-goform]');y=await sh();ok(y&&y.b===0&&/Пул олиш/.test(y.t)&&!y.ov.length&&await p.evaluate(()=>page==='drivers'&&document.querySelector('.fsh form[data-k="carpay"]').elements.rental.value==='r0'),'«Пул олиш» формаси пастдан чиқади: '+JSON.stringify(y));
 const py=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),f=document.querySelector('.fsh form[data-k="carpay"]');f.elements.amount.value='300000';f.requestSubmit();await w(400);const L=Object.values(D.ops).filter(o=>o.amount===300000&&o.date===today);return{n:L.length,r:L[0]&&L[0].rental,t:L[0]&&L[0].type,k:L[0]&&L[0].kind,open:!!document.querySelector('.fsh'),pg:page+dsel}});
 ok(py.n===1&&py.r==='r0'&&py.t==='Автомобиль ижараси'&&py.k==='in'&&!py.open&&py.pg==='driversd0'&&await p.evaluate(()=>Object.keys(D.ops).length)===n2+1,'тўлов бир марта ёзилди, ойна ёпилди, карточка жойида '+JSON.stringify(py));
 // Гувоҳнома ёки паспорт: таҳрирлаш формаси пастдан
 const ed=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o={},F=()=>document.querySelector('.fsh form[data-k="drivers"]');scrollTo({top:300,behavior:'instant'});await w(350);const y0=o.y0=scrollY;document.querySelector('.k1ring').click();await w(350);o.slot=/Гувоҳнома/.test(document.querySelector('.fsh')?.textContent||'');document.querySelector('.fsh [data-edit]').click();await w(350);o.nm=F()?.elements.name.value===D.drivers.d0.name;o.lu=F()?.elements.licenseUntil.value===D.drivers.d0.licenseUntil;o.pg=page+dsel;o.vis=F()?.checkVisibility();document.querySelector('.fsh [data-cancel]').click();await w(700);o.y1=scrollY;o.cl=!document.querySelector('.fsh')&&!edit&&page+dsel==='driversd0'&&Math.abs(scrollY-y0)<3;
  document.querySelector('.k1ring').click();await w(350);document.querySelector('.fsh [data-edit]').click();await w(500);csClose();await w(700);o.x=!document.querySelector('.fsh')&&!edit;document.querySelector('.k1ring').click();await w(350);document.querySelector('.fsh [data-edit]').click();await w(500);F().elements.licenseUntil.value=calAdd(today,500);F().requestSubmit();await w(900);o.sv=D.drivers.d0.licenseUntil===calAdd(today,500)&&D.drivers.d0.passport==='AA0000000';o.after=!document.querySelector('.fsh')&&!edit&&page+dsel==='driversd0';return o});
 ok(ed.slot&&ed.nm&&ed.lu&&ed.pg==='driversd0'&&ed.vis&&ed.cl&&ed.x&&ed.sv&&ed.after,'муддат босилса таҳрирлаш формаси тўлиб пастдан чиқади, бекор қилинади, сақланади '+JSON.stringify(ed));
 // «Жарима қарзи»: биз тўлаган жарима энди жарималар ойнасида, амаллари билан
 await N(2);await p.evaluate(()=>{for(const k in D.ops)if(D.ops[k].fine)delete D.ops[k];for(const k in D.fines)D.fines[k]={...D.fines[k],paid:false,payer:''};D.fines.f1={...ALLF.f1,paid:true,payer:'owner',paidAmount:165000,paidDate:today};render()});
 let H=(await snap()).t,ch=await p.evaluate(()=>document.querySelector('.dh-docs [data-fsh="d|d0"]')?.textContent||JSON.stringify([page,dsel,Object.entries(D.fines).map(([k,x])=>[k,x.paid,fineOwe({...x,id:k})]),document.querySelector('.dh-docs')?.outerHTML]));ok(/1 та жарима/.test(H)&&/Жарима қарзи: 165.000 сўм/.test(ch),'тўланмагани ва бизга қарзи карточкада алоҳида кўринади: '+ch);
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(400);await tap(FP);y=await sh();ok(y&&/1 та жарима/.test(y.t)&&/Сизга қарзи 165 000 сўм/.test(y.t)&&/Сиз тўлаган, ҳали қайтармаган/.test(y.t)&&/Қарз тўланди · 165 000/.test(y.t)&&/Қисман тўлади/.test(y.t)&&/Хато/.test(y.t)&&!y.ov.length,'жарималар ойнасида қарзи ва унинг амаллари бор: '+JSON.stringify(y));await cmp('жарима қарзи ойнаси');
 await tap('[data-fsq="f0"]');await tap('.fsh [data-fpay="sel|f0"]');await cmp('бошқа сумма танлаш');await tap('.fsh [data-fpay="driver|f0"]');ok(await p.evaluate(()=>!!document.querySelector('.fsh [data-fbox="f0"] [name=amount]')&&!!document.querySelector('.fsh [data-fbox="f0"] [name=date]')),'«Бошқа сумма ёки сана» формаси ойнада очилади');await tap('.fsh [data-fpok]');
 ok((await sv()).f.f0.payer==='driver','бошқа сумма билан тўлов ёзилди');ok(/Жарима қарзи ?165.000 сўм/.test((await snap()).t),'тўланмагани қолмаса ҳам карточкада қарзи кўринади: '+(await snap()).t.slice(0,160));
 await tap('.fsh [data-fone="back|f1"]');ok(!(await sv()).fo&&!await sh()&&/Жарима йўқ/.test((await snap()).t),'«Қарз тўланди» босилса қарз ёпилади, ойна ҳам ёпилади');
 await p.evaluate(()=>{for(const k in D.fines)D.fines[k]={...ALLF[k],paid:false};D.fines={...ALLF};for(const k in D.fines)D.fines[k]={...D.fines[k],paid:false,payer:''};for(const k in D.ops)if(D.ops[k].fine)delete D.ops[k];delete D.drivers.d0.ownerNotes;render()});
 // Ойна пастдан чиқади: экран тагига ёпишган, саҳифа орқада қулфланади, «орқага» ёпади
 await p.evaluate(()=>{SECT.d='';dsel='d0';render();scrollTo(0,0)});await tap(FP);
 const pos=()=>p.evaluate(()=>{const e=document.querySelector('#app .fsh .cxs-p');if(!e)return null;const r=e.getBoundingClientRect(),h=document.elementFromPoint(innerWidth/2,r.bottom-20);return{b:Math.round(innerHeight-r.bottom),w:Math.round(r.width),t:Math.round(r.top),hit:!!h?.closest('.fsh'),lock:document.documentElement.classList.contains('cs-on')}});
 let ps=await pos();ok(ps&&ps.b===0&&ps.w===390&&ps.t>80&&ps.hit&&ps.lock,'ойна пастдан чиқади, менюнинг устида, орқадаги саҳифа қулфланган '+JSON.stringify(ps));
 await p.evaluate(()=>render());await p.waitForTimeout(100);ps=await pos();ok(ps&&ps.lock&&ps.b===0,'маълумот янгиланса ҳам ойна очиқ қолади');
 ok(await p.evaluate(()=>csOpened())&&await p.evaluate(async()=>{csClose();await new Promise(r=>setTimeout(r,350));return !document.querySelector('.fsh')&&!csOpened()&&!document.documentElement.classList.contains('cs-on')}),'«орқага» босилса ойна ёпилади, саҳифа қулфдан чиқади');
 await tap(FP);await p.evaluate(()=>{dsel='d1';render()});ok(!await bn()&&await p.evaluate(()=>!FSH),'бошқа карточкага ўтилса ойна ёпилади');
 // Машина карточкаси: битта кичик белги, рўйхат шу ойнада (эга 30.12 22:14)
 await p.evaluate(()=>{D.drivers.d2={name:'Иккинчи Намунов'};D.fines.f1={...D.fines.f1,driver:'d2',driverName:'Иккинчи Намунов'};page='vehicles';dsel='';vsel='c0';D.fines={};render();scrollTo(0,0)});await p.waitForTimeout(150);
 const hh=()=>p.evaluate(()=>Math.round(document.querySelector('#app .cv-hero').getBoundingClientRect().height));const h0=await hh();
 ok(!await p.evaluate(()=>document.querySelector('#app .cv-hero [data-fsh]')),'жаримаси йўқ машинада белги йўқ');
 await N(4);await p.evaluate(()=>{for(const k in D.fines)D.fines[k]={...D.fines[k],paid:false,payer:''};D.fines.f1.driver='d2';D.fines.f1.driverName='Иккинчи Намунов';render()});await p.waitForTimeout(150);const h4=await hh();
 ok(h4-h0<=62,'4 та жарима билан машина карточкаси кўпи билан битта қаторга узаяди ('+h0+' → '+h4+')');
 const V=await cmp('машина карточкаси');ok(/4 та жарима/.test(V.t)&&/1 кун 4 соат/.test(V.t),'машинада жарималар сони ва энг яқин муддати: '+V.t);
 await tap('.cv-hero [data-fsh]');q=await bn();ok(q&&q.rows===4&&/Алишер Намунов/.test(q.t)&&/Иккинчи Намунов/.test(q.t),'машинадаги ойнада ҳар бир жарима ким ҳайдаган пайтда экани ёзилган');
 await cmp('машинада ойна очиқ');await tap('[data-fsq="f1"]');await cmp('машинада «Ким тўлади?» очиқ');
 const n1=(await sv()).n;await tap('[data-fone="driver|f1"]');w1=await sv();ok(w1.f.f1.paid&&w1.f.f1.payer==='driver'&&w1.n>n1&&!w1.f.f0.paid,'машинадан ҳам «Ҳайдовчи ўзи тўлади» шу жаримани ёпади');
 q=await bn();ok(q&&q.rows===3,'ойна очиқ қолади, 3 та қолди');await tap('.fsh .cxs-bg');
 await p.evaluate(()=>{page='drivers';vsel=''});
 for(const w of [360,320]){await p.setViewportSize({width:w,height:844});await p.evaluate(()=>{dsel='d0';render()});await tap(FP);const o=await p.evaluate(()=>({sw:document.documentElement.scrollWidth-innerWidth,ov:[...document.querySelectorAll('#app .dh-side *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.closest('svg,.dh-i')).map(e=>e.className).concat([...document.querySelectorAll('#app .k1wrap :is(button,a,b,small)')].filter(e=>!e.querySelector('.hp')&&e.scrollWidth>e.clientWidth+1).map(e=>'tile '+e.className+e.textContent))}));ok(o.sw<=0&&!o.ov.length,w+' px: ҳеч нарса чиқиб кетмайди '+JSON.stringify(o));await tap('#app .fsh .cxs-bg')}
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
