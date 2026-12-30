// 11-иш (аудит) А–Г тузатишлари: «Барча операциялар», камера рухсатсиз, хизмат ёзувини қайта сақлаш, майда исмлар.
// Фақат сунъий маълумот ва сохта база, ташқарига сўров йўқ.
const assert=require('node:assert/strict'),L=require('./aud/lib.cjs');
(async()=>{
 const {b,p,errs}=await L.open(360);
 const load=v=>p.evaluate(([F,v])=>{window.__w=[];window.__mode='ok';__load(F,v)},[L.F,v]).then(()=>p.waitForTimeout(200));
 try{
 // А. «Бугунги тўловлар» → «Барча операциялар ›» рўйхатни очади, орқага йўли бор
 for(const page of ['hs_today','money']){
  await load({page});await p.locator('[data-ledger]:visible').first().tap();await p.waitForTimeout(200);
  const s=await p.evaluate(()=>({page,ledger,list:!!document.querySelector('#app .pay-list'),back:!!document.querySelector('#app [data-owner-day="all"]')}));
  assert.deepEqual(s,{page:'money',ledger:true,list:true,back:true},page+': ҳамма операция очилсин');
  await p.locator('[data-owner-day="all"]:visible').first().tap();await p.waitForTimeout(200);
  assert.equal(await p.evaluate(()=>ledger),false,'«Кунлик тўловлар»га қайтсин');
 }
 // Б. Камера рухсат бермаса: сабаби айтилади, ёнидаги файл танлаш очилади, ҳеч нарса ёзилмайди
 const did=Object.keys(L.F.drivers)[0];
 for(const how of ['deny','none']){
  await load({page:'drivers',dsel:did,db:1});
  const r=await p.evaluate(async how=>{
   Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:how==='none'?undefined:{getUserMedia:async()=>{throw new DOMException('x','NotAllowedError')}}});
   document.querySelectorAll('#app details').forEach(d=>d.open=true);
   const c=document.querySelector('#app [data-cam]'),want=c.previousElementSibling.querySelector('input'),got=[];
   const old=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){got.push(this===want&&this.dataset.kind===c.dataset.kind&&!this.hasAttribute('capture'))};
   c.click();await new Promise(r=>setTimeout(r,200));HTMLInputElement.prototype.click=old;
   const f=document.getElementById('flt');return{got,on:!!f&&f.classList.contains('on'),t:f?f.textContent:'',w:window.__w.length,cam:!!document.getElementById('camov')}},how);
  assert.deepEqual(r.got,[true],how+': файл танлаш бир марта очилсин');assert(r.on&&/Камера очилмади/.test(r.t),how+': хабар чиқсин: '+r.t);assert.equal(r.w,0);assert.equal(r.cam,false);
 }
 // В. Хизмат ёзуви: харажат ёзилиб, хизмат ёзуви узилса, қайта сақлаш иккаласини тўлдиради, харажат битта қолади
 const vid=Object.keys(L.F.vehicles)[0];
 const r=await p.evaluate(async([F,vid])=>{
  window.__w=[];__load(F,{page:'vehicles',vsel:vid,db:1});await new Promise(r=>setTimeout(r,200));
  // ёзилган нарса D га тушсин, жонли обуна каби; хизмат ёзуви биринчи марта узилсин
  const log=[];let cut=1;const put=(q,id,v)=>{const c=Object.keys(D).find(k=>q.endsWith(k))||q;if(c==='history'&&cut){cut--;throw new Error('net')}log.push(c+'/'+id);(D[c]||(D[c]={}))[id]=JSON.parse(JSON.stringify(v))};
  db={setMany:async B=>{for(const x of B)put(x[0].split('/').pop(),x[1],x[2])},collection:q=>{const c=q.split('/').pop();return{doc:id=>({set:async v=>put(c,id,v),create:async v=>put(c,id,v)}),onSnapshot:()=>()=>{}}}};
  const f=document.querySelector('form[data-k=history]');for(let d=f.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
  const set=(n,v)=>{const e=f.elements[n];if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};
  set('cost','250000');set('note','Синов мойи');const n0=Object.keys(D.ops).length,h0=Object.keys(D.history||{}).length;
  const go=async()=>{f.requestSubmit();await new Promise(r=>setTimeout(r,400));return document.getElementById('flt')?.textContent||''};
  const m1=await go(),a=[Object.keys(D.ops).length-n0,Object.keys(D.history||{}).length-h0,f.elements.note.value];
  const m2=await go(),c=[Object.keys(D.ops).length-n0,Object.keys(D.history||{}).length-h0];
  // ҳақиқий такрор (янги шакл, худди шу харажат) аввалгидек тўхтатилади
  const f2=document.querySelector('form[data-k=history]');let m3='йўқ',e=c;
  if(f2){for(let d=f2.closest('details');d;d=d.parentElement.closest('details'))d.open=true;for(const [n,v] of [['cost','250000'],['note','Синов мойи']]){f2.elements[n].value=v;f2.elements[n].dispatchEvent(new Event('input',{bubbles:true}))}
   f2.requestSubmit();await new Promise(r=>setTimeout(r,400));m3=document.getElementById('flt')?.textContent||'';e=[Object.keys(D.ops).length-n0,Object.keys(D.history||{}).length-h0]}
  return{m1,a,m2,c,m3,e,log}},[L.F,vid]);
 assert.match(r.m1,/Сақланмади/);assert.deepEqual(r.a,[1,0,'Синов мойи'],'узилганда ёзилган матн қолсин');
 assert.deepEqual(r.c,[1,1],'қайта сақлашда хизмат ёзуви тушсин, харажат битта қолсин: '+JSON.stringify(r));
 assert.match(r.m3,/яқинда киритилган/,'ҳақиқий такрор тўхтасин: '+r.m3);assert.deepEqual(r.e,[1,1]);
 // Г. Исмларнинг босиладиган жойи: кўриниш ўзгармайди, бармоқ учун баландлик ≥ 34 px, қўшниси устига чиқмайди
 const hit=()=>p.evaluate(()=>[...document.querySelectorAll('.row .lnk-d,.row .lnk-v,.cv-hero .cv-dname')].filter(e=>e.getBoundingClientRect().width).map(e=>{if(!e.matches('.cv-dname'))e.scrollIntoView({block:'center'});const c=e.getBoundingClientRect(),x=c.left+Math.min(20,c.width/2);let n=0;for(let y=Math.floor(c.top)-24;y<c.bottom+24;y++){const h=document.elementFromPoint(x,y);if(h&&(h===e||e.contains(h)))n++}const o=document.elementFromPoint(x,c.top+c.height/2);return{c:e.className,h:Math.round(c.height),n,y:Math.round(c.top),over:o===e||e.contains(o)?'':(o?o.tagName+'.'+o.className:'йўқ')}}));
 for(const react of [true,false]){
  await load({page:'debts'});if(!react)await p.evaluate(()=>{window.__R=window.RPR;window.RPR=undefined;sig='';render()});
  const D1=await hit();assert(D1.length>=4,'қарздорлик исмлари топилсин');for(const x of D1)assert(x.n>=34,'қарздорлик ('+(react?'React':'эски')+') '+JSON.stringify(x));
  if(!react)await p.evaluate(()=>{window.RPR=window.__R});
 }
 for(const vsel of Object.keys(L.F.vehicles)){await load({page:'vehicles',vsel});await p.evaluate(()=>msg(''));await p.waitForTimeout(300);for(const x of await hit())assert(x.n>=34,'машина карточкаси '+JSON.stringify(x))}
 assert.deepEqual(errs.filter(e=>!L.IGN.test(e)),[]);
 console.log('audit-fixes: А–Г ўтди');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
