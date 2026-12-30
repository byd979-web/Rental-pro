// 13-иш (эга 30.12 08:35 «Ҳа, харид кунидаги курсда»): «Жами таннарх» доллари қаторлардаги долларлар йиғиндиси, ҳар бири ўз кунидаги курсда. Сўм ўзгармайди.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:360,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(4000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort();return r.fulfill({path:f})});
 await p.goto('http://rental.test/index.html');
 await p.evaluate(()=>{for(const k in D)D[k]={};
  // a: $ ва сўм нархи; n: фақат сўм; x: нархи йўқ, фақат расмийлаштириш
  D.settings={'rate-2026-08-11':{rate:11934.61},'rate-2026-08-20':{rate:11900},['rate-'+today]:{rate:12500}};
  D.vehicles={a:{name:'Demo',plate:'01 A 101 AA',buyUsd:17500,buyPrice:208855675,buyDate:'2026-08-11'},n:{name:'Som',plate:'01 A 102 AA',buyPrice:119346100,buyDate:'2026-08-11'},x:{name:'Bosh',plate:'01 A 103 AA'}};
  D.ops={o1:{kind:'out',capex:true,vehicle:'a',type:'Суғурта',amount:1190000,date:'2026-08-20'},o2:{kind:'out',capex:true,vehicle:'a',type:'Бошқа',amount:600000,date:'2026-08-20',usdRate:12000},
   o3:{kind:'out',vehicle:'a',type:'Мой',amount:900000,date:'2026-08-20'},o4:{kind:'out',capex:true,vehicle:'x',type:'Суғурта',amount:595000,date:'2026-08-20'},o5:{kind:'out',capex:true,void:true,vehicle:'a',type:'Бекор',amount:999000,date:'2026-08-20'}};
  document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='vehicles';edit=null});
 const c=t=>Math.round(+String(t).replace(/[^\d,.-]/g,'').replace(',','.')*100);
 for(const react of [true,false])for(const today$ of [12500,11000]){
  const L=(react?'React':'эски HTML')+', бугунги курс '+today$;
  const R=await p.evaluate(async([on,t])=>{RPR.off=!on;D.settings['rate-'+today].rate=t;const out={};
   for(const id of ['a','n','x']){vsel=id;OPEN.cost=true;SECT={v:'all',d:''};render();await new Promise(r=>setTimeout(r,60));const e=document.querySelector('#app [data-keep="cost"] .cv-cost-b');
    const rows=[...e.querySelectorAll('.row')].map(x=>({n:x.children[0].textContent.trim(),s:x.children[1].textContent.replace(/\s+/g,' '),u:x.children[1].querySelector('.usd')?.textContent||(x.children[1].textContent.match(/\$ [\d\s,]+/)||[''])[0]}));
    const B=buyData(id);out[id]={rows,head:e.parentElement.querySelector('summary b').textContent,d:[B.buy?.u,B.capx?.u,B.cost?.u,B.cost?.s]}}
   return out},[react,today$]);
  const row=(id,n)=>R[id].rows.find(x=>x.n.startsWith(n));
  // 17 500 + 100 + 50 = 17 650, бугунги курсга боғлиқ эмас
  assert.equal(c(row('a','Жами расмийлаштириш').u),15000,L);assert.equal(c(row('a','Жами таннарх').u),1765000,L);
  assert.equal(R.a.d.slice(0,3).map(c).join(),'1750000,15000,1765000',L);
  assert.match(row('a','Жами таннарх').s,/210\s645\s675 сўм/,L);assert.match(R.a.head,/210\s645\s675/);assert.match(R.a.d[3],/210\s645\s675/);
  assert.equal(c(row('n','Жами таннарх').u),1000000,L);assert.match(row('n','Жами таннарх').s,/119\s346\s100 сўм/);
  assert.equal(c(row('x','Жами таннарх').u),5000,L);assert.match(row('x','Жами таннарх').n,/машина нархи киритилмаган/);
 }
 assert.deepEqual(errors,[]);console.log('cost-usd.cjs: жами доллар қаторлар йиғиндисига тенг, бугунги курсга боғлиқ эмас, сўм ўзгармаган (React ва эски HTML)');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
