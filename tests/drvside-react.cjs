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
 await p.goto(URL);await p.waitForTimeout(1500);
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
 const snap=()=>p.evaluate(()=>{const a=document.createElement('div'),e0=document.querySelector('#app .dh-side,#app .cv-hero .rm-chips'),fs=document.querySelector('#app .fsh'),react=dsel?e0.hasAttribute('data-rpr'):!!document.querySelector('#app [data-rpr="cartop"]');a.append(e0.cloneNode(true));if(dsel)a.firstChild.removeAttribute('data-rpr');if(fs){const c=fs.cloneNode(true);c.removeAttribute('data-rpr');a.append(c)}
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:a.textContent.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),react,H:document.querySelector('#app .dhero,#app .cv-hero').getBoundingClientRect().height}});
 const cmp=async(label,set,arg)=>{await p.evaluate(set||(()=>{}),arg);await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски кўриниш чиқади');
  ok(A.h===B.h&&!/NaN|undefined|\[object/.test(A.h),label+': React ва эски HTML айнан бир хил'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const N=n=>p.evaluate(n=>{D.fines=Object.fromEntries(Object.entries(ALLF).slice(0,n))},n);
 await N(0);const Z=await cmp('жарима йўқ');ok(/Жарима йўқ/.test(Z.t),'«Жарима йўқ» ёзуви бор');ok(Z.H<=400,'жаримасиз карточка катталашмади ('+Z.H+')');
 ok(/4 кун тўламаган/.test(Z.t),'1 200 000 қарз бугунги 300 000 нархда 4 кун: '+Z.t.slice(0,60));
 ok(/24/.test(Z.t)&&/Ишончнома/.test(Z.t)&&/Жавобгарлик/.test(Z.t),'ишончнома ва жавобгарлик ёйи бор');
 const arc=await p.evaluate(()=>[...document.querySelectorAll('#app .dh-ar')].map(e=>parseFloat(e.getAttribute('stroke-dasharray'))/(Math.PI*32)));
 ok(arc.length===2&&Math.abs(arc[0]-.8)<.01&&Math.abs(arc[1]-.2)<.01,'ёй қолган муддатга мос: 24/30 ва 6/30 ('+arc.map(x=>x.toFixed(2))+')');
 for(const n of [1,2,3,4]){await N(n);const A=await cmp(n+' та жарима');ok(new RegExp(n+' та жарима').test(A.t),n+' та жарима сони тўғри');ok(A.H<=457,n+' та жаримада карточка аввалгидан (457) катта эмас ('+A.H+')')}
 const S=await snap();ok(/1 кун 4 соат/.test(S.t),'энг яқин муддат кўринади (1 кун 4 соат), 9 кунлиги эмас: '+S.t);
 const tap=s=>p.evaluate(async s=>{document.querySelector(s).click();await new Promise(r=>setTimeout(r,520))},s);
 const bn=()=>p.evaluate(()=>{const b=document.querySelector('#app .fsh .cxs-p');if(!b)return null;const r=b.getBoundingClientRect();return{t:b.innerText.replace(/\s+/g,' '),l:r.left,r:innerWidth-r.right,rows:b.querySelectorAll('.fs-r').length,ex:document.querySelector('[data-fsh]').getAttribute('aria-expanded')}});
 ok(!await bn(),'ойна ўзи очилиб турмайди');
 await tap('[data-fsh]');let q=await bn();ok(q&&q.rows===4&&q.ex==='true'&&q.l>=0&&q.r>=0,'жарима босилса ойна очилади, 4 та қатор, экранга сиғади '+JSON.stringify(q));
 ok(q&&/639 000/.test(q.t)&&/220 000 сўм 50%/.test(q.t)&&/165 000 сўм 50%/.test(q.t)&&/154 000 сўм 70%/.test(q.t)&&/100 000 сўм 100%/.test(q.t),'суммалар ва фоизлар тўғри');
 ok(q&&q.t.indexOf('220 000 сўм 50%')<q.t.indexOf('165 000 сўм')&&q.t.indexOf('154 000')<q.t.indexOf('100 000 сўм 100%'),'муддати яқини тепада, ўтгани охирида');
 await cmp('ойна очиқ');
 await tap('#app .fsh .cxs-bg');ok(!await bn(),'ташқари босилса ёпилади');
 await tap('[data-fsh]');await p.keyboard.press('Escape');await p.waitForTimeout(400);ok(!await bn(),'Esc босилса ёпилади');
 await tap('[data-fsh]');await tap('.fsh .cxs-t button');ok(!await bn(),'✕ босилса ёпилади');
 await tap('[data-fsh]');await tap('.fs-go');ok(await p.evaluate(()=>page==='fines'&&!FSH),'«Жарималар бўлими» саҳифани очади');
 await p.evaluate(()=>{page='drivers';dsel='d0';render()});await tap('[data-drate]');ok(await p.evaluate(()=>[...document.querySelectorAll('#app .c h2')].some(h=>/рейтинг/i.test(h.textContent)&&h.getBoundingClientRect().height>0)),'рейтинг босилса рейтинг карточкаси очилади');
 // Ойнада «Ким тўлади?» (эга 30.12 18:51): машина карточкасидаги билан бир хил ёзади
 await p.evaluate(()=>{SECT.d='';page='drivers';dsel='d0';base='';window.SAVES=[];scrollTo(0,0);db={collection:c=>({doc:id=>({set:async v=>{SAVES.push(c);D[c][id]=v},create:async v=>{if(D[c][id])throw Object.assign(Error('exists'),{exists:true});SAVES.push(c);D[c][id]=v}})})};render()});
 const sv=()=>p.evaluate(()=>({n:SAVES.length,f:JSON.parse(JSON.stringify(D.fines)),ops:Object.values(D.ops).filter(o=>!o.void&&o.fine).map(o=>({k:o.kind,a:o.amount,t:o.type})),fo:drvBal({...D.drivers.d0,id:'d0'}).fo}));
 await tap('[data-fsh]');await tap('[data-fsq="f0"]');let w1=await sv(),pb=await p.evaluate(()=>[...document.querySelectorAll('#app .fs-pay>button')].map(x=>x.innerText.trim()));
 ok(w1.n===0&&pb.length===2&&/Муҳаммадали тўлади/.test(pb[0])&&/Ҳайдовчи ўзи тўлади/.test(pb[1]),'жарима босилса «Ким тўлади?» чиқади, ҳали ҳеч нарса ёзилмайди: '+pb.join(' | '));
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
 ok(!await bn()&&/Жарима йўқ/.test((await snap()).t),'ҳаммаси тўлангач ойна ёпилади, «Жарима йўқ» чиқади');
 await N(4);await p.evaluate(()=>{for(const k in D.fines){D.fines[k]={...D.fines[k],paid:false};delete D.fines[k].payer}FSH='';render()});
 const nofine=await p.evaluate(()=>{const b={fines:JSON.stringify(D.fines),ops:JSON.stringify(D.ops)};document.querySelector('[data-fsh]')?.click();return b.fines===JSON.stringify(D.fines)&&b.ops===JSON.stringify(D.ops)});ok(nofine,'ойна очилиши ҳеч қандай ёзувни ўзгартирмайди');
 await cmp('ижараси йўқ ҳайдовчи',()=>{dsel='d1'});
 // Ойна пастдан чиқади: экран тагига ёпишган, саҳифа орқада қулфланади, «орқага» ёпади
 await p.evaluate(()=>{SECT.d='';dsel='d0';render();scrollTo(0,0)});await tap('[data-fsh]');
 const pos=()=>p.evaluate(()=>{const e=document.querySelector('#app .fsh .cxs-p');if(!e)return null;const r=e.getBoundingClientRect(),h=document.elementFromPoint(innerWidth/2,r.bottom-20);return{b:Math.round(innerHeight-r.bottom),w:Math.round(r.width),t:Math.round(r.top),hit:!!h?.closest('.fsh'),lock:document.documentElement.classList.contains('cs-on')}});
 let ps=await pos();ok(ps&&ps.b===0&&ps.w===390&&ps.t>80&&ps.hit&&ps.lock,'ойна пастдан чиқади, менюнинг устида, орқадаги саҳифа қулфланган '+JSON.stringify(ps));
 await p.evaluate(()=>render());await p.waitForTimeout(100);ps=await pos();ok(ps&&ps.lock&&ps.b===0,'маълумот янгиланса ҳам ойна очиқ қолади');
 ok(await p.evaluate(()=>csOpened())&&await p.evaluate(async()=>{csClose();await new Promise(r=>setTimeout(r,350));return !document.querySelector('.fsh')&&!csOpened()&&!document.documentElement.classList.contains('cs-on')}),'«орқага» босилса ойна ёпилади, саҳифа қулфдан чиқади');
 await tap('[data-fsh]');await p.evaluate(()=>{dsel='d1';render()});ok(!await bn()&&await p.evaluate(()=>!FSH),'бошқа карточкага ўтилса ойна ёпилади');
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
 for(const w of [360,320]){await p.setViewportSize({width:w,height:844});await p.evaluate(()=>{dsel='d0';render()});await tap('[data-fsh]');const o=await p.evaluate(()=>({sw:document.documentElement.scrollWidth-innerWidth,ov:[...document.querySelectorAll('#app .dh-side *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.closest('svg')).map(e=>e.className)}));ok(o.sw<=0&&!o.ov.length,w+' px: ҳеч нарса чиқиб кетмайди '+JSON.stringify(o));await tap('#app .fsh .cxs-bg')}
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
