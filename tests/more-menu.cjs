// 10-иш (эга 30.12 02:47 «Ҳа, шундай қил»): «Яна» саҳифаси янги тартибда. 25 та бўлимнинг биронтаси йўқолмаган ва ҳар бири очилади.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
const TOP=['control','debts','fines','drivers','properties','find','calendar','gantt','remind','files','contracts','gaps','hs_month','reports','zalog','investors','backup'];
const RARE=['profile','settings','btns','perm','mcpkeys','gpswatch','audit','faces'];
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:360,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(4000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html');
 await p.evaluate(()=>{for(const k in D)D[k]={};
  D.vehicles={c0:{name:'Demo',plate:'01 A 101 AA',price:400000}};D.drivers={d0:{name:'Demo Driver'}};D.rentals={r0:{vehicle:'c0',driver:'d0',tenant:'Demo Driver',from:calAdd(today,-3),daily:400000,offDays:0}};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='menu';edit=null;render()});
 const menu=()=>p.evaluate(()=>{page='menu';render();scrollTo(0,0)});
 for(const w of [360,412]){
  await p.setViewportSize({width:w,height:844});await p.evaluate(()=>{for(const k in OPEN)delete OPEN[k]});await menu();await p.waitForTimeout(150);
  const A=await p.evaluate(()=>{const f=document.querySelector('[data-keep="mnrare"]'),k=x=>x.dataset.p;
   return{top:[...document.querySelectorAll('#app .ow [data-p]')].filter(x=>!f.contains(x)).map(k),rare:[...f.querySelectorAll('[data-p]')].map(k),open:f.open,heads:[...document.querySelectorAll('#app .ow>h2')].map(x=>x.textContent),over:document.documentElement.scrollWidth-innerWidth,cut:[...document.querySelectorAll('#app .ow [data-p]')].filter(x=>x.scrollWidth>x.clientWidth+1).map(k),sum:f.querySelector('summary').textContent}});
  assert.deepEqual(A.top,TOP);assert.deepEqual(A.rare,RARE);assert.equal(A.open,false);assert.deepEqual(A.heads.slice(0,3),['Ҳар куни','Календар ва ҳужжат','Молия']);
  assert.equal(A.over,0,w+': саҳифа ёнга чиқди');assert.deepEqual(A.cut,[],w+': тугма матни сиғмади');assert.match(A.sum,/8 та/);
 }
 // Ҳар бир бўлим босилганда очилади
 for(const k of [...TOP,...RARE]){
  await p.evaluate(r=>{OPEN.mnrare=r},RARE.includes(k));await menu();await p.waitForTimeout(450);
  await p.locator(`#app .ow [data-p="${k}"]`).tap();await p.waitForTimeout(150);
  const r=await p.evaluate(()=>({page,len:document.querySelector('#app').innerText.trim().length,menu:!!document.querySelector('[data-keep="mnrare"]')}));
  assert.equal(r.page,k,k+' очилмади');assert(r.len>10&&!r.menu,k+' бўш очилди');
 }
 // Ёпиқ блок бармоқ билан очилади ва қайта чизилганда очиқ қолади
 await p.evaluate(()=>{delete OPEN.mnrare});await menu();await p.waitForTimeout(450);assert.equal(await p.locator('#app [data-p="settings"]').isVisible(),false);
 await p.locator('[data-keep="mnrare"]>summary').tap();await p.waitForTimeout(150);await p.evaluate(()=>render());
 assert.equal(await p.locator('#app [data-p="settings"]').isVisible(),true,'қайта чизилганда блок ёпилиб қолди');
 assert.deepEqual(errors,[]);console.log('more-menu.cjs: 25 та бўлимнинг ҳаммаси жойида ва очилади, кам керакли блок очилиб-ёпилади');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
