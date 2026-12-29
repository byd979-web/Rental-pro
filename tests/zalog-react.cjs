// «Залог баланси» React синови (8-босқич 5-қадам, 29.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: саҳифа React'да чизилади ва эски (захира) кўриниш билан HTML'и айнан бир хил: $ ва сўм залог, фақат $, фақат сўм,
// исмсиз ижарачи ва залог йўқ ҳолат.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=JSON.parse(JSON.stringify(require('./fixture.js')));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:844}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 await p.goto(URL);await p.waitForTimeout(1500);
 await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;
  D.rentals.r1.deposit=0;D.rentals.r1.depositUsd=116.89;D.rentals.r4.deposit=500000;D.rentals.r4.depositUsd=297.61;D.rentals.r3.tenant='';D.rentals.r3.depositUsd=50;
  page='zalog';vsel='';dsel='';sel='';render()},DATA);await p.waitForTimeout(300);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app');return{t:a.innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,'').replace(/<div data-rpr="zalog" style="display:contents">([\s\S]*)<\/div>/,'$1'),rows:a.querySelectorAll('.row').length,react:!!a.querySelector('[data-rpr="zalog"]')}});
 const cmp=async label=>{const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const A=await cmp('залог бор');
 ok(A.rows>=3&&/\$ 116,89/.test(A.t)&&/500 000 сўм/.test(A.t)&&/—/.test(A.t),'$ ва сўм залог, исмсиз ижарачи «—» билан кўринади ('+A.rows+' қатор)');
 ok(!/NaN|undefined|\[object Object\]/.test(A.t),'матнда NaN ёки undefined йўқ');
 await p.evaluate(()=>{for(const r of Object.values(D.rentals)){r.deposit=0;r.depositUsd=0}render()});const E=await cmp('залог йўқ');
 ok(/Ижарадаги машиналарда залог йўқ/.test(E.t),'бўш ҳолатда «залог йўқ» ёзуви');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
