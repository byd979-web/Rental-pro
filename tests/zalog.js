// Залог долларда: бош саҳифадаги «Залог баланси» ва унинг рўйхати (фақат ўйлаб топилган маълумот)
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);

 const r=await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
  // r1: $116,89, r4: $297,61, r5: эски сўм ёзув қолади
  D.rentals.r1.deposit=0;D.rentals.r1.depositUsd=116.89;D.rentals.r4.deposit=0;D.rentals.r4.depositUsd=297.61;
  const h=homeData();const home=document.createElement('div');home.innerHTML=pages.home[1]();document.body.append(home);home.querySelectorAll('[data-rpr]').forEach(el=>{const n=el.dataset.rpr;if(window.RPR&&RPRP[n])RPR.mount(n,el,RPRP[n](el))});/* v222: бош саҳифанинг React қисмлари ҳам чизилади */
  const btn=home.querySelector('[data-p="zalog"]');const z=document.createElement('div');z.innerHTML=zalogPage(); // эски (захира) кўриниш; React нусхаси tests/zalog-react.cjs да
  return {usd:Math.round(h.depUsd*100)/100,som:h.depZ,n:h.dR.length,btn:btn?btn.textContent.replace(/\s+/g,' ').trim():null,list:z.textContent.replace(/\s+/g,' ').trim(),
   menu:!MAINF().includes('zalog'),som6:h.dep}},DATA);
 let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
 ok(r.usd===414.5,'жами доллар 414,50: '+r.usd);
 ok(r.som===3630588,'эски сўм ёзув алоҳида: '+r.som);
 ok(r.n===3,'3 та машина: '+r.n);
 ok(r.btn&&r.btn.includes('$ 414,50')&&r.btn.includes('3 та машина'),'тугмада $ ва машина сони: '+r.btn);
 ok(r.list.includes('Bobur Aliyev')&&r.list.includes('$ 116,89')&&r.list.includes('Dilshod Sobirov')&&r.list.includes('$ 297,61'),'рўйхатда исм ва доллар');
 ok(!/Ижара|Кунига|Қарз/.test(r.list),'рўйхатда фақат исм ва сумма');
 ok(r.som6>0,'сўмдаги умумий ҳисоб ишлайди');
 await b.close();srv.close();if(bad){console.log(bad+' та хато');process.exit(1)}console.log('Ҳаммаси ўтди')})().catch(e=>{console.error(e);process.exit(1)});
