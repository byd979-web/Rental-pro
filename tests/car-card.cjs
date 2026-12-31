// v368: retained pre-compact card compatibility regression; default layout tested by car-card-v368.cjs.
// 8-иш (эга 29.12): «Тўловлар», «Пробег», «Залог», «Ёқилғи», «Шартнома санаси» тугмалари олинди, лекин маълумот ва амал қолди; «Жорий ижара маълумотлари» очилиб-ёпилади. Сунъий маълумот.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:360,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(4000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html?carcard=0');
 await p.evaluate(()=>{for(const k in D)D[k]={};
  D.vehicles={c0:{name:'Demo',plate:'01 A 101 AA',year:'2023',color:'Оқ',price:400000,mileage:24500,fuel:'Электр'},c1:{name:'Bosh',plate:'01 A 102 AA',fuel:'Электр'}};
  D.drivers={d0:{name:'Demo Driver'}};D.rentals={r0:{vehicle:'c0',driver:'d0',tenant:'Demo Driver',from:calAdd(today,-3),daily:400000,offDays:0,depositUsd:300,contractUntil:calAdd(today,60)}};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='vehicles';edit=null});
 for(const react of [true,false]){
  const t=react?'':' (эски HTML)';
  await p.evaluate(on=>{RPR.off=!on;for(const k in OPEN)delete OPEN[k];SECT={v:'',d:''};vsel='c0';render();scrollTo(0,0)},react);await p.waitForTimeout(200);
  const A=await p.evaluate(()=>({btn:[...document.querySelectorAll('.cv-tiles button,.cv-acts button,.rp-quick button')].map(x=>x.textContent.replace(/\s+/g,' ').trim()),open:document.querySelector('#cvrent').open,sum:document.querySelector('#cvrent summary').textContent,doc:document.querySelector('.k1doc').textContent,hero:document.querySelector('.cv-hero').textContent,over:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
  for(const x of ['Тўловлар','Пробег','Залог','Ёқилғи','Шартнома санаси'])assert(!A.btn.some(y=>y.includes(x)),x+' тугмаси қолган'+t);
  for(const x of ['Кунига','Пул олиш','GPS','Харажат','Қайтариш','Шартнома','Ҳайдовчини алмаштириш','Пассив'])assert(A.btn.some(y=>y.includes(x)),x+' йўқолди'+t);
  assert.match(A.doc,/Ёқилғи: Электр/);assert.match(A.hero,/24\s?500 км/);assert.equal(A.over,0);
  assert.equal(A.open,false);assert.match(A.sum,/Demo Driver.*400\s?000 сўм\/кун.*қарз 1\s?600\s?000/);
  // Очилади, эслаб қолади, ичида ҳамма маълумот ва амал бор
  await p.locator('#cvrent>summary').tap();await p.waitForTimeout(150);await p.evaluate(()=>render());
  const B=await p.evaluate(()=>{const e=document.querySelector('#cvrent');return{open:e.open,t:e.innerText,ed:!!e.querySelector('[data-edit="rentals:r0"]'),until:fdt(D.rentals.r0.contractUntil)}});
  assert.equal(B.open,true,'қайта чизилганда ёпилиб қолди'+t);assert(B.ed);assert(B.t.includes('Шартнома санаси')&&B.t.includes(B.until));assert.match(B.t,/300/);
  // Депозит, машина календари жойида
  assert(await p.locator('#cvdep').count()&&await p.locator('#cvcal').isVisible());
  // Таъмирда бўлса, ёпиқ блокда ҳам кўринади; бўш машинада хато йўқ
  assert.match(await p.evaluate(()=>{D.rentals.r0.pauses=[{from:today,to:'',why:'Таъмир'}];OPEN.cvrentf=false;render();const s=document.querySelector('#cvrent summary').textContent;delete D.rentals.r0.pauses;return s}),/Таъмирда/);
  assert.match(await p.evaluate(()=>{vsel='c1';render();return document.querySelector('#cvrent').textContent}),/бўш/);
 }
 // «Депозит» суммаси ёйнинг устига чиқмайди ва сиғади (360 ва 412)
 for(const w of [360,412])for(const [u,t] of [[300,'$ 300'],[163.22,'$ 163,22'],[1250.5,'$ 1 250,50']]){
  await p.setViewportSize({width:w,height:844});const r=await p.evaluate(u=>{RPR.off=false;D.rentals.r0.depositUsd=u;vsel='c0';render();const e=[...document.querySelectorAll('.k1ga')].find(x=>/Депозит/.test(x.textContent)),b=e.querySelector('b'),g=document.createRange();g.selectNodeContents(b);const t=g.getBoundingClientRect(),s=e.querySelector('svg').getBoundingClientRect(),c=e.getBoundingClientRect();return{t:b.textContent.replace(/\s/g,' '),w:t.width,below:t.top-(s.top+s.height*42/46),inside:t.left>=c.left&&t.right<=c.right,k:s.width/80}},u);
  assert.equal(r.t,t);assert(r.inside,w+' '+t+' плиткадан чиқиб кетди');assert(r.w<=(64-8)*r.k||r.below>=0,w+' '+t+' ёй устига чиқди '+JSON.stringify(r))}
 assert.deepEqual(errors,[]);console.log('car-card.cjs: бешта тугма олинди, маълумот ва амаллар жойида, ижара блоки очилиб-ёпилади (React ва эски HTML)');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
