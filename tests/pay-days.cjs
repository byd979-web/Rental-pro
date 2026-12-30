// 16-иш: «Тўловлар» қатори очилганда тўлов қайси ижара кунларини ёпгани ёзилади. Фақат кўрсатади, ҳеч нарса ўзгармайди. Ўйлаб топилган маълумот.
// Ишга тушириш: node tests/pay-days.cjs   (расмлар: SHOTS=/папка)
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{const b=await chromium.launch(),errors=[];try{for(const file of['index.html','index.html?react=0','legacy.html'])for(const width of[360,412]){const T=file+' '+width+': ';
 const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',deviceScaleFactor:SHOTS?2:1}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(T+e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
 await p.clock.setFixedTime(new Date('2026-12-24T07:00:00Z'));await p.goto('http://rental.test/'+file);
 const R=await p.evaluate(()=>{for(const k of Object.keys(D))D[k]={};
  D.vehicles.v1={name:'BYD Song Plus',plate:'01 A 101 AA'};D.vehicles.v2={name:'Kia K5',plate:'01 A 102 AA'};D.drivers.d1={name:'Алишер Намунов'};D.drivers.d2={name:'Баҳодир Намунов'};
  // 300 000 дан, 20-декабрдан 400 000. 13-декабрь дам куни
  D.rentals.r1={vehicle:'v1',driver:'d1',tenant:'Алишер Намунов',from:'2026-12-10',daily:300000,prices:[{from:'2026-12-20',daily:400000}],offDays:0,offDates:['2026-12-13']};
  D.rentals.r2={vehicle:'v2',driver:'d2',tenant:'Баҳодир Намунов',from:'2026-12-22',daily:200000,offDays:0,offDates:[]};
  const P=(id,r,date,amount,x)=>{D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:r,vehicle:r==='r1'?'v1':'v2',date,amount,method:'Банк картаси',...x}};
  P('a1','r1','2026-12-10',300000,{ts:1});            // шу кун
  P('a2','r1','2026-12-14',900000,{ts:2});            // 11, 12, 14 (13 дам)
  P('a3','r1','2026-12-19',500000,{ts:3});            // 15 тўлиқ, 16 дан 200 000
  P('a4','r1','2026-12-19',400000,{ts:4});            // шу куни иккинчи: 16 дан 100 000, 17 тўлиқ
  P('a5','r1','2026-12-15',999999,{ts:5,void:true});  // бекор қилинган: ҳисобга кирмайди
  P('b1','r2','2026-12-22',700000,{ts:6});            // 22, 23, 24 ва 100 000 аванс
  D.ops.dep={kind:'in',type:'Депозит',rental:'r2',vehicle:'v2',date:'2026-12-22',amount:1000000,ts:7};D.ops.ex={kind:'out',type:'Таъмирлаш',vehicle:'v1',date:'2026-12-20',amount:50000,ts:8};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;
  const was=JSON.stringify(D),debt=[rdebt({...D.rentals.r1,id:'r1'}),rdebt({...D.rentals.r2,id:'r2'})];page='money';ledger=true;PAYF='all';render();
  return{m:payCovMap(ops()),same:JSON.stringify(D)===was,debt,debt2:[rdebt({...D.rentals.r1,id:'r1'}),rdebt({...D.rentals.r2,id:'r2'})]}});
 const m=Object.fromEntries(Object.entries(R.m).map(([k,v])=>[k,v.replace(/\s/g,' ')]));
 ok(m.a1==='10.12.2026 (1 кун)',T+'шу куни тўлади: '+m.a1);
 ok(m.a2==='11.12.2026 – 14.12.2026 (3 кун; 13.12 дам куни, ҳисобга кирмайди)',T+'орадаги дам куни саналмайди ва ёзиб қўйилади: '+m.a2);
 // Оралиқдаги саналар = ёпилган кунлар + ҳисобга кирмаган кунлар: чегара бир кунга ҳам силжимайди
 const g=await p.evaluate(()=>{const r={...D.rentals.r1,id:'r1'},x=rentDays(r),days=Object.entries(x.al).filter(([d,A])=>A.some(a=>a[0]==='2026-12-14')).map(e=>e[0]);return{days,off:x.st['2026-12-13'],gap:payGap({'2026-12-02':'pause','2026-12-03':'pause rep','2026-12-04':'off bon','2026-12-05':'off','2026-12-06':'off','2026-12-07':'off','2026-12-08':'off'},'2026-12-01','2026-12-09')}});
 ok(g.days.join()==='2026-12-11,2026-12-12,2026-12-14'&&g.off==='off',T+'900 000 сўм: 11, 12 ва 14-декабрь, 13-декабрь дам куни');
 ok(g.gap==='02.12 тўхтатилган, 03.12 таъмирда, 04.12 бонус куни, 4 кун дам куни',T+'тўхтатилган, таъмир ва бонус кунлари ҳам айтилади: '+g.gap);
 ok(m.a3==='15.12.2026 (1 кун), 16.12.2026 учун 200 000 сўм',T+'қисман ёпилган кун: '+m.a3);
 ok(m.a4==='17.12.2026 (1 кун), 16.12.2026 учун 100 000 сўм',T+'бир кунда иккинчи тўлов давомини ёпади: '+m.a4);
 ok(m.b1==='22.12.2026 – 24.12.2026 (3 кун), 100 000 сўм аванс',T+'ортиғи аванс: '+m.b1);
 ok(!m.a5&&!m.dep&&!m.ex,T+'бекор қилинган, залог ва харажатда ёзув йўқ');
 ok(R.same&&String(R.debt)===String(R.debt2),T+'маълумот ва қарз ўзгармади '+R.debt);
 await p.waitForTimeout(300);const row=p.locator('.pay-row',{hasText:'900'}).first();await row.locator('summary').tap();await p.waitForTimeout(300);
 const v=await row.evaluate(e=>({t:e.querySelector('.pay-det').innerText.replace(/\s+/g,' '),s:e.querySelector('summary').innerText,over:[...e.querySelectorAll('.pay-det *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1).map(x=>x.tagName+' '+x.className),page:document.documentElement.scrollWidth>innerWidth,sw:[e.scrollWidth,e.clientWidth]}));
 if(SHOTS&&file==='index.html')await p.screenshot({path:`${SHOTS}/tolov-${width}.png`});
 ok(/Ёпган кунлари: 11\.12\.2026 – 14\.12\.2026 \(3 кун; 13\.12 дам куни, ҳисобга кирмайди\)/.test(v.t)&&!/Ёпган/.test(v.s),T+'қатор очилганда чиқади, ёпиқ қаторда йўқ');ok(!v.over.length&&!v.page,T+'экрандан чиқмайди '+JSON.stringify([v.over,v.page,v.sw]));
 await c.close()}
 assert.deepEqual(errors,[]);console.log('Ҳаммаси ўтди')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
