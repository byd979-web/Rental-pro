// v292 расми: «Тўловлар» рўйхатида ҳар тўлов қайси кунларни ёпгани («📅 Ёпди: …»). Ўйлаб топилган маълумот.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=JSON.parse(JSON.stringify(require('./fixture.js')));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;fs.mkdirSync(path.join(ROOT,'shots'),{recursive:true});
 const b=await chromium.launch();let n=0;
 for(const theme of ['light','dark']){const p=await b.newPage({viewport:{width:393,height:844},deviceScaleFactor:2,colorScheme:theme});
  p.on('pageerror',e=>console.log('PAGEERROR',e.message));
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  n=await p.evaluate(([DATA,theme])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
   document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');ready=true;
   const V=Object.keys(D.vehicles).find(k=>!D.vehicles[k].void&&!list('rentals').some(x=>x.vehicle===k&&ropen(x)));const dv=Object.keys(D.drivers).find(k=>!D.drivers[k].void);
   if(V){D.rentals.pdR={vehicle:V,driver:dv,tenant:(D.drivers[dv]||{}).name||'Ali Valiyev',from:calAdd(today,-5),daily:300000,offDays:0};
    D.ops.pd1={kind:'in',type:'Ижара',method:'Нақд',rental:'pdR',vehicle:V,date:calAdd(today,-5),amount:600000,note:''};
    D.ops.pd2={kind:'in',type:'Ижара',method:'Карта',rental:'pdR',vehicle:V,date:calAdd(today,-2),amount:450000,note:''}}
   page='money';ledger=true;render();window.scrollTo(0,0);return [...document.querySelectorAll('#app *')].filter(e=>e.children.length===0&&/📅 Ёпди/.test(e.textContent)).length},[DATA,theme]);
  await p.waitForTimeout(1200);n=await p.evaluate(()=>[...document.querySelectorAll('#app *')].filter(e=>e.children.length===0&&/📅 Ёпди/.test(e.textContent)).length);
  const el=await p.$('text=/📅 Ёпди/');if(el){await el.scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-120));const d=await p.$('details.pay-row:has-text("📅 Ёпди")');if(d)await d.evaluate(x=>x.open=true)}
  await p.waitForTimeout(300);
  await p.screenshot({path:path.join(ROOT,'shots',`paydays-${theme}-w393.png`)});console.log('PAYDAYS',theme,'rows with Ёпди:',n);await p.close()}
 await b.close();srv.close()})();
