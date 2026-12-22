// Ҳар бир саҳифадаги тугмалар рўйхати (ўйлаб топилган маълумот билан). Эски ва янги нусхани солиштириш учун.
// node tests/buttons.js [ROOT] [width] > out.json
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const W=+(process.argv[3]||390);const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:900}});
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 const out=await p.evaluate(async DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
  document.documentElement.classList.add('authed');document.documentElement.classList.remove('ro');ready=true;
  const norm=t=>String(t||'').replace(/\(\d+\)|\d[\d\s.,]*/g,'#').replace(/\s+/g,' ').trim();
  const grab=()=>{const app=document.querySelector('#app')||document.body;const L=new Set();
   for(const e of app.querySelectorAll('button,summary,a.btn,label.up,select[data-btntg]')){const t=norm(e.textContent);if(!t)continue;
    const inClosed=!!e.closest('details:not([open])')&&e.tagName!=='SUMMARY'?true:!!(e.parentElement&&e.parentElement.closest('details:not([open])'));
    const vis=e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
    L.add((vis?'':inClosed?'(ичида) ':'(ЯШИРИН) ')+e.tagName.toLowerCase()+': '+t)}
   return [...L].sort()};
  const res={},keys=Object.keys(pages);
  for(const k of keys){try{page=k;render();await new Promise(r=>setTimeout(r,60));res[k]=grab()}catch(e){res[k]=['ХАТО: '+e.message]}}
  const v=Object.keys(D.vehicles)[0],d=Object.keys(D.drivers||{})[0];
  try{page='vehicles';vsel=v;render();await new Promise(r=>setTimeout(r,60));res['машина карточкаси']=grab()}catch(e){res['машина карточкаси']=['ХАТО: '+e.message]}
  try{vsel='';page='drivers';dsel=d;render();await new Promise(r=>setTimeout(r,60));res['ҳайдовчи карточкаси']=grab()}catch(e){res['ҳайдовчи карточкаси']=['ХАТО: '+e.message]}
  dsel='';page='home';render();
  const nav=[...document.querySelectorAll('#nav button')].filter(e=>e.getClientRects().length).map(e=>norm(e.textContent));
  return {nav,pages:res}},DATA);
 console.log(JSON.stringify(out,null,1));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
