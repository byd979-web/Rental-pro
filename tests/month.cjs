// v317: инвестор тўлаган катта таъмир, депозит алоҳида, ойлик ҳисобот ва машина фойдаси. Маълумот ўйлаб топилган.
// Ишга тушириш: node tests/month.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
// Ботнинг ҳисоби: худди шу маълумотда илова билан бир хил чиқиши шарт
function botCalc(){
 const s=fs.readFileSync(path.join(root,'supabase/functions/rp-bot/index.ts'),'utf8'),cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j+b.length)};
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rpmo-'));
 fs.writeFileSync(path.join(tmp,'m.ts'),'type Doc=any;const loadUser:any=0,tashkentToday:any=0;\n'+cut('const BUY_RE','\n')+cut('const ownOut','\n')+cut('function monCalc(','\n}')+'\n'+cut('function cashHold(','\n}')+'\nreturnThem(monCalc,cashHold);');
 execFileSync('tsc',['--noCheck','--skipLibCheck','--target','es2022','--module','esnext','--outDir',tmp,path.join(tmp,'m.ts')]);
 return new Function('returnThem',fs.readFileSync(path.join(tmp,'m.js'),'utf8').replace(/export \{\};?/,''));
}
(async()=>{
 const browser=await chromium.launch(),errors=[];
 try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',deviceScaleFactor:SHOTS?2:1});
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html');
 await p.evaluate(()=>{
  for(const k of Object.keys(D))D[k]={};const day=n=>calAdd(today,n);window.day=day;window.LM=monShift(ym,-1);
  ['BYD Song Plus','Chevrolet Cobalt','Kia K5'].forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:'01 A 10'+(i+1)+' AA'};D.drivers['d'+i]={name:'Намуна Ҳайдовчи '+(i+1),phone:'+998900000000'};D.rentals['r'+i]={vehicle:'c'+i,driver:'d'+i,tenant:'Намуна Ҳайдовчи '+(i+1),from:LM+'-01',daily:300000,offDays:0,...(i<2?{depositUsd:300}:{})}});
  D.properties.p1={name:'Намуна хонадон'};D.contracts.k1={property:'p1',tenant:'Намуна Ижарачи',rent:150,start:LM+'-01',day:5};
  D.investors.i1={name:'Намуна Инвестор',share:100,basis:'net',since:LM+'-01'};
  const o=(id,x)=>D.ops[id]={ts:5,...x};
  o('a',{kind:'in',type:'Автомобиль ижараси',rental:'r0',vehicle:'c0',amount:9000000,date:LM+'-10'});o('b',{kind:'in',type:'Автомобиль ижараси',rental:'r1',amount:4000000,date:LM+'-11'}); // vehicle йўқ: ижарадан топилади
  o('c',{kind:'in',type:'Ижара',contract:'k1',amount:1800000,usd:150,usdRate:12000,date:LM+'-05'});o('d',{kind:'in',type:'Депозит',rental:'r0',vehicle:'c0',amount:3600000,date:LM+'-01'});
  o('e',{kind:'out',type:'Мой алмаштириш',vehicle:'c0',amount:350000,date:LM+'-12',method:'Нақд',note:'мой'});o('f',{kind:'out',type:'Шина',vehicle:'c1',amount:4500000,date:LM+'-13',note:'4 та'});
  o('g',{kind:'out',type:'Таъмирлаш',vehicle:'c0',amount:5000000,payer:'investor',date:LM+'-14',note:'батарея'});o('h',{kind:'out',type:'Суғурта (ОСАГО)',vehicle:'c2',capex:true,amount:400000,date:LM+'-15'});
  o('i',{kind:'out',type:'Бошқа',note:'Машина сотиб олинди',vehicle:'c2',capex:true,amount:200000000,date:LM+'-02'});o('j',{kind:'out',type:'Коммунал',property:'p1',amount:100000,date:LM+'-16'});o('v',{kind:'in',type:'Бошқа кирим',amount:777,date:LM+'-16',void:true});
  D.payouts.p1={investor:'i1',amount:6000000,date:LM+'-20',what:'Инвесторга пул'};D.payouts.p2={investor:'i1',amount:500000,date:LM+'-21',what:'Қурилиш моллари'};
  D.settings['cash-1']={amount:1000000,date:LM+'-01',time:'00:00',ts:1};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;
  base='';db={collection:c=>({doc:id=>({set:async v=>{D[c][id]=v},create:async v=>{D[c][id]=v}})})};
 });
 const N=t=>t.replace(/[\u00a0\u202f]/g,' '),txt=async s=>N(await p.locator(s).first().innerText()),go=(pg,x={})=>p.evaluate(([pg,x])=>{window._subBusy=false;MONP=x.m||'';vsel=x.v||'';page=pg;render();scrollTo(0,0)},[pg,x]);
 const LM=await p.evaluate(()=>LM);
 // Mobile navigation must leave the underlying records and daily rates untouched.
 const records=()=>p.evaluate(()=>JSON.stringify([D.rentals,D.ops,D.payouts,D.contracts,D.investors,D.settings]));
 const baseline=await records();
 const touch=async loc=>{
   await loc.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   if(await loc.evaluate(e=>e.tagName==='SUMMARY'))await loc.tap({position:{x:9,y:10}});else await loc.tap();
 };
 const snapshots=[];
 for(const legacy of [false,true]){
   await p.evaluate(old=>{RPR.off=old},legacy);
   await go('hs_cash');
   await touch(p.locator('.kpp [data-p=hs_month]').first());
   assert.equal(await p.evaluate(()=>page),'hs_month');
   assert.equal(await p.locator('[data-rpr="month"]').count(),legacy?0:1);
   const arrows=p.locator('.kp-mn button');
   await touch(arrows.first());
   assert.equal(await p.evaluate(()=>MONP),LM);
   const rows=p.locator('.kpp details');
   const count=await rows.count();
   assert(count>=5,'investor and car breakdowns present');
   const expanded=[];
   for(let i=0;i<count;i++){
     const row=rows.nth(i),summary=row.locator('summary');
     await touch(summary);
     assert(await row.evaluate(e=>e.open),'open row '+i);
     expanded.push(N(await row.innerText()));
     await touch(summary);
     assert(!await row.evaluate(e=>e.open),'close row '+i);
   }
   snapshots.push(expanded);
   await touch(arrows.first());
   assert.equal(await p.evaluate(()=>MONP),await p.evaluate(()=>monShift(ym,-2)));
   await touch(arrows.last());
   assert.equal(await p.evaluate(()=>MONP),LM);
   await touch(arrows.last());
   assert(await arrows.last().isDisabled());
   await touch(p.locator('.kpp [data-p=hs_cash]').first());
   assert.equal(await p.evaluate(()=>page),'hs_cash');
   await go("hs_month",{m:LM});
   await touch(p.locator('.kpp summary .plate[title="01 A 103 AA"]').first());
   assert.deepEqual(await p.evaluate(()=>[page,vsel]),["vehicles","c2"]);
   await p.evaluate(()=>{vsel=""});
   assert((await records())===baseline,'navigation changed records');
 }
 assert.deepEqual(snapshots[0],snapshots[1]);
 await p.evaluate(()=>{RPR.off=false});
 ok(true,'Сенсор: ойлар, '+snapshots[0].length+' та тафсилот, орқага қайтиш, ёзувлар ўзгармади');
 // 1. Ҳисоб
 const x=await p.evaluate(()=>monCalc(LM));
 ok(x.inc===14800000&&x.out===5350000&&x.pay===6500000&&x.left===2950000&&x.own===205000000,'тушди 14,8 − харажат 5,35 − инвесторга 6,5 = қолди 2,95 млн; депозит кирмади, инвестор тўлагани алоҳида');
 const c=Object.fromEntries(x.cars.map(c=>[c.v,c]));ok(c.c0.net===3650000&&c.c0.own===5000000&&c.c1.inc===4000000&&c.c1.net===-500000&&c.c2.net===0&&c.c2.cap===200400000,'машина фойдаси: таъмир (ким тўлаганидан қатъи назар) харажат, таннарх алоҳида, рақамсиз тўлов ижарадан топилди');
 ok(await p.evaluate(()=>holdCalc().sum)===1000000+x.left,'қўлдаги пул = санаш + ойдан қолган: ойлик ҳисобот билан тенг');
 ok(await p.evaluate(()=>{const c=invCalc({...D.investors.i1,id:'i1'});return c.exp===5350000&&c.kept===2950000}),'инвесторга тегадиган пул: ўзи тўлаган таъмир айрилмади');
 ok(await p.evaluate(()=>{const e=carEcon({...D.vehicles.c0,id:'c0'});return e.out===5350000}),'машинанинг умумий харажатида инвестор тўлагани бор');
 // 2. Бот билан бир хил
 {const raw=await p.evaluate(()=>({D:JSON.parse(JSON.stringify(D)),today,ym}));const all=Object.entries(raw.D).flatMap(([coll,g])=>Object.entries(g||{}).map(([id,data])=>({coll,id,data}))),by=k=>all.filter(r=>r.coll===k&&!r.data.void).map(r=>({...r.data,id:r.id}));
  const u={all,ops:by('ops'),rentals:by('rentals'),vehicles:by('vehicles'),settings:raw.D.settings};let M,H;botCalc()((m,h)=>{M=m;H=h});const b=M(u,LM,raw.today),k=['inc','out','own','pay','left','incBy','outBy','payBy'];
  assert.deepEqual(k.map(n=>b[n]),k.map(n=>x[n]));for(const z of b.cars)assert.deepEqual([z.inc,z.out,z.net],[c[z.v].inc,c[z.v].out,c[z.v].net]);ok(H(u,raw.today)===3950000,'бот ва илова: ойлик ҳисобот, машина фойдаси ва қўлдаги пул бир хил')}
 // 3. Саҳифалар
 await go('hs_cash');let t=await txt('.kpp');ok(/Қайтариладиган пул \(депозит\)/.test(t)&&/600/.test(t)&&/3 950 000/.test(await txt('.kpp .big b')),'депозит алоҳида, $ да, қўлдаги пулга қўшилмаган');ok(/Инвестор ўзи тўлаган/.test(t),'инвестор тўлаган таъмир алоҳида қаторда');
 await p.locator('[data-p=hs_month]').first().click();ok(await p.evaluate(()=>page)==='hs_month','ойлик ҳисоботга ўтади');
 await p.locator('.kp-mn button').first().click();t=await txt('.kpp');ok(/14 800 000/.test(t)&&/2 950 000/.test(t)&&/3 650 000/.test(t)&&/−500 000/.test(t),'ой алмашди, рақамлар тўғри');
 await p.locator('.kpp summary').first().click();ok(/Квартира ижараси/.test(await txt('.kpp details[open]')),'«Тушди» нимадан экани очилади');
 await p.locator('.kp-mn button').nth(1).click();ok(await p.locator('.kp-mn button').nth(1).isDisabled(),'келажак ойга ўтилмайди');
 await p.evaluate(()=>{window._keep=page;vsel='c0';page='vehicles';render()});t=N(await p.evaluate(()=>document.querySelector('#app').textContent));ok(/Ойлар бўйича фойда/.test(t)&&/кирим 9 000 000 − харажат 5 350 000/.test(t),'машина карточкасида ойлар бўйича фойда');
 // 3б. 8-босқич 3-қадам: «Ойлик ҳисобот» React'да; эски (захира) кўриниш билан матн, рақамлар ва очиладиган қаторлар бир хил (2 ой)
 {const cmp=await p.evaluate(async LM=>{const snap=()=>{const a=document.querySelector('#app');return{t:a.innerText.replace(/\s+/g,' ').trim(),q:[...a.querySelectorAll('.kpp .q')].map(x=>x.textContent.replace(/\s+/g,' ').trim()+'|'+(x.querySelector(':scope>b')||{}).className),det:a.querySelectorAll('.kpp details').length,dis:[...a.querySelectorAll('.kp-mn button')].map(b=>b.disabled+':'+b.dataset.monp)}};
   const out=[];for(const m of [LM,ym]){MONP=m;vsel='';page='hs_month';render();const react=!!document.querySelector('#app [data-rpr="month"]'),A=snap();RPR.off=true;render();const old=!document.querySelector('#app [data-rpr="month"]'),B=snap();RPR.off=false;render();out.push({m,react,old,same:JSON.stringify(A)===JSON.stringify(B),n:A.q.length,diff:A.q.find((r,i)=>r!==B.q[i])||'',diffB:B.q.find((r,i)=>r!==A.q[i])||'',ta:A.t.slice(0,160),tb:B.t.slice(0,160)})}vsel='c0';page='vehicles';render();return out},LM);
  ok(cmp.every(c=>c.react&&c.old),'«Ойлик ҳисобот» React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(cmp.every(c=>c.same&&c.n>5),'React ва эски: 2 ойда бир хил матн, рақамлар, ранглар ва очиладиган қаторлар ('+cmp.map(c=>c.n).join('/')+' қатор) '+(cmp.every(c=>c.same)?'':JSON.stringify(cmp)))}
 // 4. Харажат формаси
 const add=(k,a,pay)=>p.evaluate(([k,a,pay])=>{window._subBusy=false;const f=document.querySelector('form[data-k='+k+']');for(const[n,v]of[['amount',a],['date',today],['note','синов '+a]]){const i=f.querySelector('[name='+n+']');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}const s=f.querySelector('[name=payer]');s.value=pay;s.dispatchEvent(new Event('change',{bubbles:true}));f.requestSubmit()},[k,a,pay]);
 const find=a=>p.evaluate(a=>{const o=Object.entries(D.ops).find(([,o])=>o.amount===a);return o?{...o[1],id:o[0]}:null},a);
 await add('carex','7000000','investor');await p.waitForTimeout(80);let o=await find(7000000);ok(o&&o.payer==='investor'&&o.vehicle==='c0','машина харажати: «Инвестор» белгиси сақланди');ok(await p.evaluate(()=>holdCalc().sum)===3950000,'қўлдаги пул ўзгармади');
 await go('vehicles',{v:'c0'});await add('carex','60000','');await p.waitForTimeout(80);o=await find(60000);ok(o&&!('payer' in o)&&await p.evaluate(()=>holdCalc().sum)===3890000,'оддий харажат: ортиқча майдон йўқ, қўлдаги пулдан айрилди');
 // 5. Таҳрирлаш: белги алмашади, тарихда қолади
 await p.evaluate(id=>{window._subBusy=false;fix=id;page='money';ledger=true;render();const f=document.querySelector('form[data-k=fix]');f.querySelector('[name=payer]').value='investor';f.requestSubmit()},o.id);await p.waitForTimeout(80);o=await find(60000);
 ok(o.payer==='investor'&&o.history.at(-1).payer===''&&await p.evaluate(()=>holdCalc().sum)===3950000,'таҳрирлаш: «Инвестор тўлади»га ўтди, эскиси тарихда');
 // 6. Кўриниш
 const over=[];for(const w of[320,360,390,430])for(const th of['light','dark'])for(const pg of['hs_month','hs_cash']){await p.setViewportSize({width:w,height:844});await p.evaluate(th=>{document.documentElement.dataset.theme=th},th);await go(pg,{m:LM});
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1||[...document.querySelectorAll('.kpp *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)))over.push(pg+w+th);
  if(SHOTS&&w===390)await p.screenshot({path:path.join(SHOTS,pg+'-'+th+'.png'),fullPage:true})}
 ok(!over.length,'4 кенглик, 2 режим: сиғади '+over);
 assert.deepEqual(errors,[]);console.log('\n✅ Ойлик ҳисобот: ҳаммаси жойида');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
