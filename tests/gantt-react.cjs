// «📅 Машиналар календари» React синови (8-босқич 12-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: машина қаторлари React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (жорий, ўтган ва келгуси ой,
// танланган катак, таъмир, пауза, қисман ва тўланмаган кунлар, ижарасиз ва номсиз машина, машина йўқ), машина ва катак босилса
// карточка ва кун ойнаси очилади, жадвал бугунги кунга ўзи айланади.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0,checks=0;const ok=(c,t)=>{checks++;console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/${process.env.GANTT_FILE||'index.html'}`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:Number(process.env.GANTT_WIDTH)||393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.slice(0,URL.lastIndexOf('/')))?r.continue():r.abort());
 // Fixed mid-month clock: generic historical/repair/scroll fixtures all belong to the viewed month.
 await p.clock.setFixedTime(new Date('2027-01-20T07:00:00Z'));
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(()=>{for(const k in D)D[k]={};const day=n=>calAdd(today,n);
  const pl=['01 A 101 AA','01 A 102 AA','01 A 103 AA','01 A 104 AA','01 A 105 AA'],nm=['Алишер Намунов','Баҳодир Намунов','Восит Намунов','Ғайрат Намунов','Дониёр Намунов'];
  ['BYD Song Plus','Chevrolet Cobalt','Kia K5','BYD Seagull','']. forEach((n,i)=>{D.vehicles['c'+i]={name:n,plate:pl[i]};D.drivers['d'+i]={name:nm[i],phone:'+998900000000'}});
  const R=(id,c,x)=>D.rentals[id]={vehicle:'c'+c,driver:'d'+c,tenant:nm[c],offDays:0,daily:300000,...x};
  R('r0',0,{from:day(-40)});R('r1',1,{from:day(-12),pauses:[{from:day(-6),to:day(-4),why:'Таъмир'}]});R('r2',2,{from:day(-20),end:day(-8)});R('r3',3,{from:day(-9),driver:'',tenant:'Ҳайдовчисиз Ижарачи',pauses:[{from:day(-3),to:day(-2),why:'Дам'}]});
  const P=(id,r,d,a)=>D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:r,vehicle:D.rentals[r].vehicle,date:day(d),amount:a,method:'Банк картаси'};
  P('o1','r0',-40,9000000);P('o2','r1',-1,1500000);P('o3','r2',-15,500000);P('o4','r3',0,150000);
  document.documentElement.classList.add('authed');ready=true;GM='';GD='';page='gantt';q='';vsel='';dsel='';sel='';doc='';render()});
 await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app').cloneNode(true),w=a.querySelector('[data-rpr="ganttPage"]');if(w)w.replaceWith(...w.childNodes);
  // React атрибутлар тартибини ва style ёзилишини бошқача беради; кўринишга таъсири йўқ, шунинг учун тартибланиб, style CSSOM орқали солиштирилади
  for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
  return{t:document.querySelector('#app').innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,''),rows:document.querySelectorAll('#app .gx-r:not(.gx-h)').length,react:!!document.querySelector('#app [data-rpr="ganttPage"]'),head:!!document.querySelector('#app [data-rpr="ganttPage"] .gx-mo'),days:!!document.querySelector('#app [data-rpr="ganttPage"] .gx-h'),tip:!!document.querySelector('#app [data-rpr="ganttPage"] .gx-tip'),panel:!!document.querySelector('#app [data-rpr="ganttPage"] .bn-box > .gx-wrap + .bn'),hasPanel:!!document.querySelector('#app .bn')}});
 const cmp=async(label,set)=>{await p.evaluate(set||(()=>{}));await p.evaluate(()=>render());await p.waitForTimeout(80);const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});await p.waitForTimeout(80);
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.head&&A.days&&A.tip&&!B.head&&!B.days&&!B.tip,label+': React owns month header, day columns and tip');
  ok(A.panel===A.hasPanel&&!B.panel,label+': selected banner is a direct grid sibling inside React');
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски қаторлар чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' машина)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 if(process.env.GANTT_THEME)await p.evaluate(t=>{document.documentElement.dataset.theme=t;render()},process.env.GANTT_THEME);
 const A=await cmp('жорий ой');
 ok(A.rows===5&&!/NaN|undefined|\[object Object\]/.test(A.t),'5 машина, матнда NaN ёки undefined йўқ ('+A.rows+')');
 const cls=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#app [data-rpr="ganttPage"] .gx')].flatMap(b=>[...b.classList]))].sort().join(' '));
 // Ойнинг охирги куни (масалан 31.12) жорий ойда келгуси кун йўқ, шунда бу катак талаб қилинмайди
 const fut=await p.evaluate(()=>today.slice(0,7)===calAdd(today,1).slice(0,7));
 ok(/gx-fix/.test(cls)&&/gx-pau/.test(cls)&&/gx-ok/.test(cls)&&/gx-no/.test(cls)&&/gx-td/.test(cls)&&(!fut||/gx-up|gx-fut/.test(cls)),'таъмир, пауза, тўланган, бўш, бугун ва келгуси кун катаклари бор: '+cls);
 ok(/Ҳайдовчисиз/.test(A.t),'ҳайдовчисиз ижарада ижарачи исми кўринади');
 const sl=await p.evaluate(()=>{const w=document.querySelector('.gx-wrap'),c=w.querySelector('.gx-tdh'),a=w.getBoundingClientRect(),b=c.getBoundingClientRect();return{left:w.scrollLeft,overflow:w.scrollWidth>w.clientWidth,visible:b.left>=a.left&&b.right<=a.right}});ok(sl.visible&&(!sl.overflow||sl.left>0),'жадвал бугунги кунга ўзи айланди '+JSON.stringify(sl));
 const prev=await p.locator('[data-rpr="ganttPage"] [data-gm]').first().getAttribute('data-gm');await p.locator('[data-rpr="ganttPage"] [data-gm]').first().click();ok(await p.evaluate(x=>GM===x,prev),'month button changes current month');
 await cmp('ўтган ой',()=>{GM=calAdd(today.slice(0,7)+'-01',-1).slice(0,7)});
 await cmp('келгуси ой',()=>{GM=calAdd(today.slice(0,7)+'-28',10).slice(0,7)});
 await p.evaluate(()=>{GM='';render()});await p.waitForTimeout(80);
 const c1=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="ganttPage"] [data-gday$="|'+calAdd(today,-5)+'"]');const g=x.dataset.gday;x.click();await new Promise(r=>setTimeout(r,400));return{g,GD,bn:!!document.querySelector('#app .bn'),sel:!!document.querySelector('#app [data-rpr="ganttPage"] .gx-sel')}});
 ok(c1.GD===c1.g&&c1.bn&&c1.sel,'катак босилса шу кун ойнаси очилади ва катак белгиланади '+JSON.stringify(c1));
 await cmp('танланган катак билан');
 const geometry=await p.evaluate(()=>{const b=document.querySelector('.bn'),w=document.querySelector('.gx-wrap'),x=document.querySelector('.gx-sel');return {direct:b.parentElement===w.parentElement&&b.previousElementSibling===w,visible:b.style.visibility!=='hidden'&&Boolean(b.style.top)&&Boolean(b.style.getPropertyValue('--ax')),width:b.offsetWidth<=w.offsetWidth+2,selected:!!x}});
 ok(geometry.direct&&geometry.visible&&geometry.width&&geometry.selected,'banner uses original parent/position and fits '+JSON.stringify(geometry));
 await p.locator('.bn-h button').click();ok(await p.evaluate(()=>!GD&&!document.querySelector('.bn')&&!document.querySelector('.gx-sel')),'close button dismisses selected day');
 // Every reachable payment/repair/tenant state is selected on the actual synthetic grid.
 for(const kind of ['gx-ok','gx-part','gx-due','gx-fix','gx-pau','gx-up','gx-no']){
   const target=await p.evaluate(k=>{const a=[...document.querySelectorAll('.gx.'+k)];return a.find(x=>x.dataset.gday.startsWith('c3|'))?.dataset.gday||a[0]?.dataset.gday||''},kind);
   // Some independent fixtures may not generate a partial day; add a known same-day payment below.
   if(!target){if(kind!=='gx-part')ok(false,'missing fixture '+kind);continue}
   await p.evaluate(v=>{GD=v},target);await cmp('banner '+kind);
   const c=await p.evaluate(()=>({has:!!document.querySelector('.bn'),ui:!!document.querySelector('[data-rpr="ganttPage"] .bn-h'),driver:!!document.querySelector('.bn-by')}));
   ok(c.has&&c.ui,'banner '+kind+' is rendered, driver button where linked');
 }
 // Ordinary rest and bonus days have the same cell style but different banner labels.
 await p.evaluate(()=>{const a=calAdd(today,-3),b=calAdd(today,-2);D.rentals.r0={...D.rentals.r0,offDates:[a,b],bonusDates:[b]};GD='c0|'+a;render()});
 await cmp('ordinary rest day');ok(await p.evaluate(()=>!!document.querySelector('.bn.off')&&document.querySelector('.bn-n').textContent==='Дам куни'),'rest day retains its label');
 await p.evaluate(()=>{GD='c0|'+calAdd(today,-2);render()});
 await cmp('bonus rest day');ok(await p.evaluate(()=>!!document.querySelector('.bn.bon')&&document.querySelector('.bn-n').textContent==='Бонус кун'),'bonus day retains its label');
 // Force a synthetic rental starting today with a partial (150k of daily 300k).
 await p.evaluate(()=>{D.rentals.rpart={vehicle:'c4',driver:'d4',tenant:'Partial',from:today,daily:300000,offDays:0};D.ops.part={kind:'in',type:'Автомобиль ижараси',rental:'rpart',vehicle:'c4',date:today,amount:150000};GD='c4|'+today;render()});
 await cmp('explicit partial and same-day allocation');
 ok(await p.evaluate(()=>document.querySelector('.bn.part .bn-b i')?.style.width==='50%'&&document.querySelector('.bn-f')?.textContent.includes('150')),'partial progress and remaining amount');
 await p.locator('.bn-n').click();ok(await p.evaluate(()=>!GD&&!document.querySelector('.bn')),'tap on banner itself dismisses');
 await p.evaluate(()=>{GD='c4|'+today;render()});await p.locator('.bn-by').click();ok(await p.evaluate(()=>dsel==='d4'),'driver button opens correct profile');
 await p.evaluate(()=>{dsel='';vsel='';page='gantt';GD='';render()});

 await p.evaluate(()=>{GD='';render()});await p.waitForTimeout(80);
 const c2=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="ganttPage"] .gx-car[data-vopen]');const id=x.dataset.vopen;x.click();await new Promise(r=>setTimeout(r,400));return{id,vsel}});
 ok(c2.vsel===c2.id,'машина босилса шу машина карточкаси очилади '+JSON.stringify(c2));
 await p.evaluate(()=>{vsel='';page='gantt'});
 // Explicit month/year boundary: Jan 1 is the first column, previous days are December.
 await p.clock.setFixedTime(new Date('2027-01-01T07:00:00Z'));
 await p.evaluate(()=>{today='2027-01-01';ym='2027-01';GM='';GD='';vsel='';page='gantt';D.rentals={boundary:{vehicle:'c0',driver:'d0',tenant:'Boundary',from:'2026-12-20',daily:300000,offDays:0}};D.ops={};render()});
 await cmp('1 январь: React ва эски календарь');
 const first=await p.evaluate(()=>({left:document.querySelector('.gx-wrap').scrollLeft,jan:!!document.querySelector('#app [data-rpr="ganttPage"] [data-gday$="|2027-01-01"]'),dec:!!document.querySelector('#app [data-rpr="ganttPage"] [data-gday$="|2026-12-27"]')}));
 ok(first.left===0&&first.jan&&!first.dec,'1 январь: биринчи устун, декабрь кунлари аралашмайди');
 await cmp('1 январдан олдинги ой',()=>{GM='2026-12';GD=''});
 const old=await p.evaluate(async()=>{const x=document.querySelector('#app [data-rpr="ganttPage"] [data-gday$="|2026-12-27"]');if(!x)return false;const g=x.dataset.gday;x.click();await new Promise(r=>setTimeout(r,400));return GD===g&&!!document.querySelector('#app .bn')});
 ok(old,'декабрь ойига ўтиб 27 декабрни очиш ишлайди');
 await p.evaluate(()=>{GM='';GD='';render()});
 const E=await cmp('машина йўқ',()=>{D.vehicles={};D.rentals={};D.ops={}});ok(/Машина йўқ/.test(E.t),'бўш ҳолат ёзуви');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(checks+' checks; '+(fail?'FAIL: '+fail:'ALL OK'));process.exit(fail?1:0)})();
