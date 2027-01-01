// v314: машина ва ҳайдовчи карточкаси пастга сурилганда кичрайиб тепада қолади, машина фараси бир марта ёнади.
// Маълумот ўйлаб топилган. Ишга тушириш: node tests/cardbar.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),DATA=require('./fixture.js');
const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{const browser=await chromium.launch(),errors=[];try{
 for(const W of (process.env.RP_CARD_WIDTHS||'320,390,1280').split(',').map(Number)){
  const c=await browser.newContext({viewport:{width:W,height:844},hasTouch:W<700,isMobile:W<700,serviceWorkers:'block'}),p=await c.newPage();
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto('http://rental.test/'+(process.env.RP_CARD_MODE||'index.html'));if(process.env.RP_CARD_EXPECT)assert.equal(await p.evaluate(()=>document.documentElement.dataset.cardbar),process.env.RP_CARD_EXPECT);const ev=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t);
  await ev(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=DATA[k];{const r=list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]);D.vehicles[r.vehicle].plate='01 A 188 UB'}D.vehicles.zz={name:'Намуна расмсиз',plate:'01 A 999 ZZ',status:'Бўш'};window.LN=0;new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.classList?.contains('cb-l'))LN++}))).observe(document.body,{childList:true,subtree:true});
   document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='home';render()},DATA);
  const go=async(pg,v='',d='')=>{await ev(([a,b,c])=>{page=a;vsel=b;dsel=c;render();scrollTo(0,0)},[pg,v,d]);await w(500)};
  const S=()=>ev(()=>{const h=document.querySelector('#app .cb'),r=h.getBoundingClientRect(),q=s=>h.querySelector(s),box=e=>{const g=document.createRange();g.selectNodeContents(e);const b=(e.matches('h1')?g:e).getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.top+61},im=q('.cv-img')||q('.dphoto'),b=q(':scope>.cb-py');
   return{slim:h.classList.contains('slim'),top:Math.round(r.top),h:Math.round(r.height-parseFloat((h.style.clipPath.match(/([\d.]+)px round/)||[0,0])[1])),name:q('h1').textContent.trim(),nin:box(q('h1')),img:!!im&&box(im),btn:b.hidden?null:box(b)&&document.elementFromPoint(b.getBoundingClientRect().x+9,b.getBoundingClientRect().y+9)===b,vis:getComputedStyle(q('h1')).visibility}});
  const vid=await ev(()=>list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]).vehicle),did=await ev(v=>list('rentals').find(r=>ropen(r)&&r.vehicle===v).driver,vid);
  for(const [t,a] of [['машина',['vehicles',vid]],['ҳайдовчи',['drivers','',did]]]){
   await go(...a);const o=await S();ok(!o.slim&&o.h>200&&await ev(()=>{const h=document.querySelector('#app .cb');return[...h.querySelectorAll('.cb-py,.cb-s')].every(e=>getComputedStyle(e).visibility==='hidden')&&!h.querySelector('h1').style.transform}),W+': '+t+' карточкаси очиқ ҳолда катта ('+o.h+'px), аввалгидек');
   // v316: кичрайиб бораётганда ёзувлар устма-уст тушмайди
   const lap=[];for(const y of [40,80,120,160,200,240,280,320]){await ev(y=>scrollTo(0,y),y);await w(120);lap.push(...await ev(y=>{const h=document.querySelector('#app .cb'),op=e=>{let o=1;for(let x=e;x&&x!==h.parentElement;x=x.parentElement)o*=+getComputedStyle(x).opacity;return o},A=[...h.querySelectorAll('*')].filter(e=>!e.children.length&&e.textContent.trim()&&getComputedStyle(e).visibility!=='hidden'&&op(e)>.3).map(e=>{const g=document.createRange();g.selectNodeContents(e);return[e.textContent.trim().slice(0,16),g.getBoundingClientRect(),e]}),T=[],n=h.querySelector('h1');for(const a of A)for(const b of A){if(a===b||!n.contains(a[2])||n.contains(b[2]))continue;const p=a[1],q=b[1];if(Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>8&&Math.min(p.right,q.right)-Math.max(p.left,q.left)>8)T.push(y+': '+a[0]+' × '+b[0])}return T},y))}ok(!lap.length,W+': '+t+': кичрайишда ёзувлар устма-уст тушмайди '+lap);
   await ev(()=>scrollTo(0,1e5));await w(400);const s=await S();ok(s.slim&&s.top===6&&s.h===60&&s.nin&&s.img&&s.btn&&s.vis==='visible',W+': '+t+' сурилганда 60px қатор бўлиб тепада туради, исми, расми ва «Пул олиш» ичида '+JSON.stringify(s));
   const y=[];await ev(()=>scrollTo(0,150));await w(300);for(let i=0;i<3;i++){y.push(await ev(()=>Math.round(scrollY)));await ev(()=>render());await w(150)}ok(y.every(v=>v===150),W+': '+t+': маълумот янгиланса ҳам саҳифа силжимайди '+y);
   ok(await ev(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelectorAll('.cb-py').length===1),W+': '+t+': ёнга чиқиб кетмаган, тугма битта');
   await ev(()=>scrollTo(0,1e5));await w(400);await p.mouse.click((await ev(()=>{const g=document.createRange();g.selectNodeContents(document.querySelector('.cb h1'));return g.getBoundingClientRect().x+15})),25);await w(1200);ok(await ev(()=>scrollY<5&&!document.querySelector('.cb').classList.contains('slim')),W+': '+t+': қатор босилса саҳифа бошига қайтади');
  }
  await go('vehicles',vid);await ev(()=>scrollTo(0,1e5));await w(400);await ev(()=>document.querySelector('.cb-py').click());await w(700);ok(await ev(()=>!!document.querySelector('form[data-k=carpay]')),W+': «Пул олиш» формани очади');
  // бўлимга олиб борадиган тугма: бўлим йиғилган қатор тагида қолиб кетмайди
  await go('vehicles',vid);const T=await ev(()=>[...new Set([...document.querySelectorAll('#app [data-scroll]')].filter(b=>b.offsetHeight).map(b=>b.dataset.scroll))]);let n=0;
  for(const t of T){await go('vehicles',vid);await ev(t=>document.querySelector('#app [data-scroll="'+t+'"]').click(),t);await w(900);const y=await ev(t=>{const e=document.getElementById(t);return e&&e.offsetHeight?Math.round(e.getBoundingClientRect().top):null},t);if(y===null)continue;n++;ok(y>=60,W+': «'+t+'» бўлими қатор тагида қолмайди ('+y+')')}ok(n>0,W+': бўлим тугмалари '+n);
  // рўйхатнинг пастидан очилса ҳам карточка тепасидан бошланади
  await go('vehicles');await ev(()=>{const b=[...document.querySelectorAll('.rp-listing [data-vopen]')].pop();b.scrollIntoView({block:'center'});b.click()});await w(900);ok(await ev(()=>vsel&&scrollY<5&&!document.querySelector('.cb').classList.contains('slim')),W+': рўйхат пастидан очилса ҳам карточка тепасидан очилади');
  // фара: ҳар очилганда бир марта
  await go('home');await ev(()=>{LN=0;});await go('vehicles',vid);await ev(()=>render());await w(200);
  const pic=await ev(()=>!!document.querySelector('.cv-hero img.cv-img'));ok(pic&&await ev(()=>LN)===1,W+': машина очилганда фара бир марта ёнади, саҳифа янгиланса такрорланмайди');
  await w(1800);ok(await ev(()=>!document.querySelector('.cb-l')),W+': фара ўчади');
  await go('vehicles');await go('vehicles',vid);ok(await ev(()=>LN)===2,W+': қайта очилса яна ёнади');
  await go('vehicles','zz');await ev(()=>scrollTo(0,1e5));await w(300);const z=await S();ok(z.nin&&z.btn===null&&await ev(()=>LN)===2,W+': расми йўқ, бўш машинада ҳам ишлайди');
  await go('home');ok(await ev(()=>!document.body.classList.contains('cb-sl')&&!document.documentElement.classList.contains('cb-on')),W+': бошқа саҳифага ўтганда изи қолмайди');
  ok(await ev(()=>!document.querySelector('.nf,.nr,.ns,#fxk,.fxbk')),W+': неон, радар, танга ва айланиш йўқ');
  await c.close()}
 assert.deepEqual(errors,[]);console.log('✅ кичрайган карточка ва фара');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
