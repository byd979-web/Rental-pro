// Катта «Ижарага бериш» тугмалари: Авто ва Квартира саҳифасида туради ва формани очади (ўйлаб топилган маълумот)
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
 for(const W of [390,1280]){const p=await b.newPage({viewport:{width:W,height:900}});
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;page='vehicles';render()},DATA);
  const top=await p.evaluate(()=>{const t=document.querySelector('#app .ow-tools'),btn=document.querySelector('#app [data-goform="vehicles:rentals"]');return {txt:btn&&btn.textContent.replace(/\s+/g,' ').trim(),first:!!(t&&btn&&t.children.length===6&&t.contains(btn)),vis:!!(btn&&btn.getClientRects().length)}});
  ok(/Ижарага бериш/.test(top.txt||'')&&top.first&&top.vis,W+': Авто тепасида 🔑 «Ижарага бериш» плиткаси асосий олтита ичида '+JSON.stringify(top));
  await p.click('#app [data-goform="vehicles:rentals"]');await p.waitForTimeout(300);
  const a=await p.evaluate(()=>{const f=document.querySelector('form[data-k="rentals"]');return {page,open:!!(f&&f.closest('details').open),inView:!!f&&f.getBoundingClientRect().top<innerHeight}});
  ok(a.page==='vehicles'&&a.open&&a.inView,W+': 🔑 босилса «Автомобилни ижарага бериш» формаси очилади');
  await p.evaluate(()=>{page='properties';render()});
  // v322: алоҳида катта тугма йўқ, бўш хона босилса ойнада «Ижарага бериш» чиқади
  const free=await p.evaluate(()=>document.querySelector('#app .rm.em')?.dataset.ho||'');await p.click(`#app [data-ho="${free}"]`);
  const pb=await p.evaluate(()=>document.querySelector('#hosh.on [data-goform^="contracts:contracts:"]')?.textContent);
  ok(pb==='Ижарага бериш',W+': бўш хона ойнасида «Ижарага бериш» тугмаси');
  await p.click('#hosh [data-goform^="contracts:contracts:"]');await p.waitForTimeout(300);
  ok(await p.evaluate(id=>document.querySelector('form[data-k="contracts"]').elements.property.value===id,free.split('|')[1]),W+': шартномада ўша хона ўзи танланган');
  const c=await p.evaluate(()=>{const f=document.querySelector('form[data-k="contracts"]');return {page,open:!!(f&&f.closest('details').open),inView:!!f&&f.getBoundingClientRect().top<innerHeight}});
  ok(c.page==='contracts'&&c.open&&c.inView,W+': 🏠 босилса «Янги шартнома» формаси очилади');
  await p.evaluate(()=>{document.documentElement.classList.add('ro');page='vehicles';render()});
  const ro=await p.evaluate(()=>{const btn=document.querySelector('#app [data-goform]');return !!(btn&&btn.getClientRects().length)});
  ok(!ro,W+': фақат кўриш режимида тугма кўринмайди');
  await p.close()}
 await b.close();srv.close();if(bad){console.log(bad+' та хато');process.exit(1)}console.log('Ҳаммаси ўтди')})().catch(e=>{console.error(e);process.exit(1)});
