// v315: Мухаммадали қўлидаги пул: санаб ёзиш, ҳисоб, саҳифа, икки марта айрилмаслик.
// Маълумот ўйлаб топилган. Ишга тушириш: node tests/cash-hold.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{
 const browser=await chromium.launch(),errors=[];
 const server=new Map();let net='ok',creates=0;           // икки телефон учун умумий сохта база
 const rcs=[['11111111-1111-4111-8111-111111111111','payout:i1','pending',700000,'8071'],['22222222-2222-4222-8222-222222222222','payout:','pending',450000,'9999'],['33333333-3333-4333-8333-333333333333','payout:i1','approved',1000000,'8071'],['44444444-4444-4444-8444-444444444444','payout:i1','rejected',300000,'8071'],['55555555-5555-4555-8555-555555555555','payout:i1','error',250000,'8071']];
 try{
 async function phone(){
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1});
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.exposeFunction('srv',(k,v)=>{if(net==='down')return'net';if(server.has(k))return'exists';server.set(k,v);creates++;return net==='lost'?'net':'ok'});
  await p.goto('http://rental.test/index.html');
  await p.evaluate(rcs=>{
   const day=n=>calAdd(today,n),pl=['01 A 101 AA','01 A 102 AA','01 A 103 AA','01 A 104 AA','01 A 105 AA'],nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов','Дониёр Намунов'];
   for(const k of Object.keys(D))D[k]={};
   ['BYD Song Plus','Chevrolet Cobalt','Kia K5','BYD Seagull','Hongqi E-QM5'].forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:pl[i]};D.drivers['d'+i]={name:nm[i],phone:'+998900000000'}});
   const R=(id,c,x)=>D.rentals[id]={vehicle:'c'+c,driver:'d'+c,tenant:nm[c],offDays:0,daily:300000,...x};
   R('r0',0,{from:day(-3)});R('r1',1,{from:day(0)});R('r2',2,{from:day(-20),end:day(-10),daily:200000});R('r3',3,{from:day(-1)});R('r4',4,{from:day(0),daily:250000});
   const P=(id,r,d,a,x={})=>D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:r,vehicle:D.rentals[r].vehicle,date:day(d),amount:a,method:'Банк картаси',...x};
   P('o1','r0',0,300000,{time:'09:12',receipt:rcs[2][0]});P('o2','r0',0,200000,{time:'14:40'});P('o3','r1',-1,600000);P('o4','r2',0,400000,{time:'11:05',method:'Нақд'});P('o5','r3',0,400000,{time:'16:20'});
   D.ops.x1={kind:'out',type:'Ювиш',vehicle:'c0',date:today,amount:40000,method:'Нақд'};D.ops.x2={kind:'out',type:'Шина',vehicle:'c1',date:day(-40),amount:900000};
   D.ops.x3={kind:'in',type:'Бошқа кирим',date:today,amount:50000};D.ops.x4={kind:'in',type:'Автомобиль ижараси',vehicle:'c0',date:day(-60),amount:111000};
   D.vehicles.c0.insuranceUntil=day(1);D.vehicles.c1.inspectionUntil=day(5);D.vehicles.c2.diagnosticUntil=day(20);D.vehicles.c3.tintUntil=day(-2);
   D.investors.i1={name:'Намуна Инвестор',share:50,basis:'net',since:day(-90),payCards:'8071'};D.investors.i2={name:'Иккинчи Шерик',share:10,basis:'gross',since:day(-90)};
   D.payouts.a={investor:'i1',amount:200000,date:today,method:'Ўтказма',receipt:rcs[2][0]};D.payouts.b={investor:'i1',amount:100000,date:day(-1),method:'Нақд'};
   window.CALLS=[];const list=rcs.map(([id,contract_id,status,amount,toCard],i)=>({id,contract_id,status,amount,paid_date:today,paid_time:'1'+i+':00',provider:'Click',txn:'TEST-'+i,flags:{state:'ok',toCard},created_at:new Date().toISOString()}));
   const q=()=>{const b={};for(const m of ['select','like','order','in','limit','range','eq'])b[m]=()=>b;b.then=(a,z)=>Promise.resolve({data:list,error:null}).then(a,z);return b};
   window.RPDB={uid:'u',sb:{from:q,rpc:async(n,a)=>{if(n==='rp_payout_auto')return window.NOFN?{data:null,error:{code:'PGRST202',message:'Could not find the function'}}:{data:{on:false,owner:true},error:null};CALLS.push([n,a]);const r=list.find(x=>x.id===a.p_receipt);if(window.RPCFAIL){return{data:null,error:{message:'net'}}}r.status=a.p_act==='ok'?'approved':'rejected';return{data:{ok:true,code:'written'},error:null}},
    storage:{from:()=>({list:async(d,o)=>({data:[{name:o.search+'.jpg'}],error:null}),createSignedUrl:async(x)=>({data:{signedUrl:'hm-house.png?'+x},error:null})})}}};
   ncReceipts=list.filter(x=>x.status==='pending'||x.status==='error');ncReceiptState='ok';
   document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;
   Object.assign(VDISP,{'01A101AA':'car979.jpg','01A103AA':'car979.jpg'});
   base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{const x=await srv(c+'/'+id,v);if(x==='exists')throw Object.assign(Error('exists'),{exists:true});if(x!=='ok')throw Error('net');D[c][id]=v}})})};
  },rcs);
  return p}
 const p=await phone();
 const click=s=>p.locator(s).first().click(),N=t=>t.replace(/[\u00a0\u202f]/g,' '),txt=async s=>N(await p.locator(s).first().innerText());
 const home=()=>p.evaluate(()=>{localStorage.setItem('rp-hmv','all');asel=doc=vsel=dsel=sel=q=armed='';edit=actNew=null;ledger=false;page='home';render();scrollTo(0,0)});
 const at=()=>p.evaluate(()=>({page,vsel,dsel,sel,HDO,ncCat,ncPeriod,ledger}));
 const back=async pg=>{await p.goBack();await p.waitForFunction(pg=>page===pg,pg)};
 // Иккита ҳайдовчи чеки ботдан: r4 бугун тўламаган, иккинчисининг ижараси йўқ
 await p.evaluate(()=>{ncReceipts.push({id:'h1',contract_id:'r:r4',status:'pending',amount:250000,provider:'Click',paid_date:today},{id:'h2',contract_id:'r:yoq',status:'pending',amount:100000,paid_date:today})});
 await p.evaluate(()=>{D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',rent:150,start:day(-40),day:+day(-5).slice(8)};D.properties.p1={name:'Намуна хонадон'}});
 await home();
 const digits=async s=>Number((await txt(s)).replace(/\D/g,''));
 // 1. Санаб ёзилмаган: рақам эмас, очиқ ёзув
 await p.evaluate(()=>{D.settings={};D.payouts={};D.ops={}});await home();
 ok(/Мухаммадалида ҳозир[\s\S]*Ҳали киритилмаган/.test(await txt('.kp'))&&!/\d{3} сўм[\s\S]*Ҳали/.test(await txt('.kp')),'санаб ёзилмаган: тахминий рақам кўрсатилмайди');
 await click('.kp');ok((await at()).page==='hs_cash','устига босилса батафсил саҳифа');
 ok(await p.evaluate(()=>{const o=PROF;PROF={me:'2',list:[{tg_id:'2',name:'Manzul'},{tg_id:'1',name:'Demo'}]};const a=myName();PROF={...PROF,me:'1'};const b=myName();PROF=o;return a===HOLDER&&b==='Demo'}),'«Manzul» профили ёзгани Мухаммадали номида, бошқаларники ўзиникида');
 // 2. Санаш
 const put=async(a,d,t)=>{await p.evaluate(()=>{window._subBusy=false;page='hs_cash';render()});await p.fill('[data-k=cashcount] [name=amount]',a);if(d)await p.fill('[data-k=cashcount] [name=date]',d);if(t)await p.fill('[data-k=cashcount] [name=time]',t);await p.locator('[data-k=cashcount] button.p').click();await p.waitForTimeout(80)};
 const n=()=>p.evaluate(()=>holdCounts().length),Y=await p.evaluate(()=>day(-3));
 await put('5000000',Y,'10:00');ok(await n()===1&&(await p.evaluate(()=>holdCalc().sum))===5000000,'санаб ёзилди: 5 000 000');
 await put('1.5',Y,'11:00');ok(await n()===1,'тийинли сумма олинмади');
 await put('100',Y,'09:00');ok(await n()===1,'эскироқ вақт билан санаш янгисини босиб кетмайди');
 // 3. Ҳисоб
 await p.evaluate(()=>{const Y=day(-3),t0=holdCounts()[0].ts;
  D.ops={a:{kind:'in',type:'Автомобиль ижараси',rental:'r0',vehicle:'c0',amount:1000000,date:day(-1),ts:1},b:{kind:'out',type:'Ювиш',vehicle:'c0',amount:40000,date:today,ts:1},
   old:{kind:'in',type:'Бошқа кирим',amount:111,date:day(-4),ts:Date.now()},same1:{kind:'in',type:'Бошқа кирим',amount:222,date:Y,time:'09:30',ts:Date.now()},same2:{kind:'in',type:'Бошқа кирим',amount:300000,date:Y,time:'14:00',ts:1},same3:{kind:'in',type:'Бошқа кирим',amount:333,date:Y,ts:t0-1e6},
   dep:{kind:'in',type:'Депозит',amount:3000000,date:today,ts:1},dep2:{kind:'out',type:'Депозит',amount:444,date:today,ts:1},v:{kind:'out',type:'Шина',amount:555,date:today,void:true,ts:1},fut:{kind:'in',type:'Бошқа кирим',amount:666,date:day(1),ts:1}};
  D.payouts={p1:{investor:'i1',amount:700000,date:today,time:'00:01',method:'Банк картаси',provider:'Click',what:'Қурилиш моллари',for:'STROY',reason:'Уйга цемент <b>',receipt:'11111111-1111-4111-8111-111111111111'},p2:{investor:'i1',amount:200000,date:day(-2),method:'Банк картаси',what:'Инвесторга пул'},p3:{investor:'i1',amount:999,date:day(-5)},p4:{investor:'i1',amount:888,date:today,void:true}};render()});
 const want=5000000+1000000+300000-40000-700000-200000;
 ok(await p.evaluate(()=>holdCalc().sum)===want,'5 000 000 + 1 300 000 − 40 000 − 900 000 = '+want+': залог, бекор қилинган, келажак ва санашдан олдинги ёзувлар кирмади');
 await home();ok(await digits('.kp .v')===want&&await digits('.kp .l b')===700000,'бош саҳифада шу рақам ва бугун инвесторга берилгани');
 await click('[data-bh="eye"]');ok(!/\d{3}/.test(await txt('.kp')),'кўз белгиси бу суммани ҳам яширади');await click('[data-bh="eye"]');
 await click('.kp');const T=await txt('.kpp');ok(await digits('.kpp .big b')===want&&/Уйга цемент <b>/.test(T)&&/Қурилиш моллари/.test(T)&&/Сабаби айтилмаган/.test(T)&&!/888/.test(T),'саҳифада тури, инвестор гапи ва сабабсизи кўринади');
 await p.locator('.kpp summary').first().click();ok(/1 000 000/.test(await txt('.kpp details[open]'))&&/300 000/.test(await txt('.kpp details[open]')),'«Тушди» босилса ҳар бир ёзуви кўринади');
 // 4. Бот билан бир хил формула
 const src=fs.readFileSync(path.join(root,'supabase/functions/rp-bot/index.ts'),'utf8').match(/function cashHold\([\s\S]*?\n\}/)[0].replace(/^function cashHold\([^\n]*\{/,'function cashHold(u,today){').replace(/ as Record<string, Doc>/g,'').replace(/: Doc(\[\])?/g,'');
 const bot=await p.evaluate(src=>{const f=eval('('+src+')'),all=['ops','payouts'].flatMap(c=>Object.entries(D[c]).map(([id,data])=>({coll:c,id,data})));return f({all,settings:D.settings,ops:all.filter(x=>x.coll==='ops'&&!x.data.void).map(x=>x.data)},today)},src);
 ok(bot===want,'бот ҳам худди шу рақамни ҳисоблайди: '+bot);
 // 5. Қайта санаш: эскиси қолади, фарқи ёзилади
 await put('5300000');const c=await p.evaluate(()=>({n:holdCounts().length,c:holdCounts()[0],sum:holdCalc().sum}));ok(c.n===2&&c.sum===5300000&&c.c.was===want&&c.c.amount-c.c.was===5300000-want,'қайта санаш: янги рақам, фарқи '+(5300000-want));
 // 6. Битта пул икки марта айрилмайди
 await p.evaluate(()=>{window._subBusy=false;page='money';ledger=true;render()});
 const has=await p.locator('form[data-k=out]').count();ok(has>0,'харажат формаси бор');
 const out=()=>p.evaluate(()=>{const f=document.querySelector('form[data-k=out]');f.closest('details')&&(f.closest('details').open=true);for(const[k,v]of[['amount','700000'],['date',today],['note','цемент']]){const i=f.querySelector('[name='+k+']');if(i)i.value=v}f.requestSubmit()});
 const cnt=()=>p.evaluate(()=>Object.values(D.ops).filter(o=>o.kind==='out'&&o.amount===700000).length);
 await out();await p.waitForTimeout(80);ok(await cnt()===0&&/инвесторга берилган деб ёзилган/.test(await txt('#flt')),'инвестор чекидаги сумма харажатга ҳам ёзилса огоҳлантиради');
 await out();await p.waitForTimeout(80);ok(await cnt()===1,'яна босилса (бошқа пул) ёзилади');
 // v316. Санаш куни вақтсиз киритилган пул: одамдан сўралади, икки марта саналмайди. Машина сотиб олиш айрилмайди
 await p.evaluate(()=>{D.settings={'cash-n':{amount:5000000,date:today,time:'00:00',ts:Date.now()-6e4}};D.payouts={};const t=Date.now();D.ops={m1:{kind:'in',type:'Автомобиль ижараси',rental:'r0',vehicle:'c0',amount:300000,date:today,ts:t},m2:{kind:'in',type:'Автомобиль ижараси',rental:'r1',vehicle:'c1',amount:200000,date:today,ts:t},m3:{kind:'in',type:'Бошқа кирим',amount:50000,date:today,time:'00:05',ts:t},
  b1:{kind:'out',type:'Бошқа',note:'Машина сотиб олинди',capex:true,vehicle:'c0',amount:60000000,date:today,time:'00:06',ts:t},b2:{kind:'out',type:'Рўйхатдан ўтказиш',capex:true,vehicle:'c0',amount:100000,date:today,time:'00:06',ts:t},b3:{kind:'out',type:'Шина',note:'Машинага балон сотиб олинди',capex:true,vehicle:'c0',amount:10000,date:today,time:'00:06',ts:t}}});
 const H=()=>p.evaluate(()=>({s:holdCalc().sum,a:holdCalc().ask.length}));let hh=await H();ok(hh.s===5440000&&hh.a===2,'машина пули айрилмади, рўйхатдан ўтказиш ва балон айрилди, 2 та ёзув аниқланиши керак');
 await home();ok(/2 та ёзувни аниқланг/.test(await txt('.kp')),'бош саҳифада огоҳлантириш бор');await click('.kp');ok(await p.locator('.kpp [data-hin]').count()===6&&/инвестор ўзи тўлайди/.test(await txt('.kpp')),'саҳифада «Ҳа» ва «Йўқ» тугмалари');if(SHOTS)await p.screenshot({path:path.join(SHOTS,'hold-ask.png'),fullPage:true});
 for(const w of[320,390,430]){await p.setViewportSize({width:w,height:844});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.kp-a button')].every(b=>b.getBoundingClientRect().height>=43)),w+' px: савол сиғади')}await p.setViewportSize({width:390,height:844});
 await click('[data-hin="in:ops:m1"]');await p.waitForTimeout(80);hh=await H();ok(hh.s===5140000&&hh.a===1,'«Ичида эди»: 300 000 иккинчи марта қўшилмади');
 await click('[data-hin="no:ops:m2"]');await p.waitForTimeout(80);hh=await H();ok(hh.s===5140000&&hh.a===0&&!await p.locator('.kp-a').count(),'«Кейин тушди»: ҳисобда қолди, савол ёпилди');
 // 7. Кўриниш
 await p.evaluate(()=>document.querySelector('#flt')?.classList.remove('on'));const over=[];for(const w of[320,360,390,430])for(const th of['light','dark']){await p.setViewportSize({width:w,height:844});await p.evaluate(th=>{document.documentElement.dataset.theme=th;page='hs_cash';render();scrollTo(0,0)},th);
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1||[...document.querySelectorAll('.kpp *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)))over.push(w+th);
  if(SHOTS&&w===390)await p.screenshot({path:path.join(SHOTS,'hold-'+th+'.png'),fullPage:true});
  await p.evaluate(()=>{localStorage.setItem('rp-hmv','all');page='home';render();scrollTo(0,0)});if(SHOTS&&w===390)await p.screenshot({path:path.join(SHOTS,'hold-home-'+th+'.png')});
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))over.push('home'+w+th)}
 ok(!over.length,'4 кенглик, 2 режим: сиғади '+over);
 await p.evaluate(()=>{document.documentElement.classList.add('ro');page='hs_cash';render()});ok(!await p.locator('[data-k=cashcount]').isVisible(),'фақат кўрадиган ходимда санаш формаси йўқ');
 assert.deepEqual(errors,[]);console.log('\n✅ Қўлдаги пул: ҳаммаси жойида');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
