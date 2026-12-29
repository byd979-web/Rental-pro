// Квартира тўловлари рўйхатлари React синови (8-босқич 6-қадам, 29.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: «Кечиккан тўловлар» ва «Яқин тўловлар» React'да чизилади ва эски (захира) кўриниш билан HTML'и айнан бир хил:
// қарзли, тўланган ва шартномасиз ҳолатлар.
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
 const setup=pg=>p.evaluate(([DATA,pg])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;
  D.contracts.k3={property:'p1',tenant:'Намуна Ижарачи',start:calAdd(today,-70),end:calAdd(today,300),rent:150,day:3};
  page=pg;vsel='';dsel='';sel='';render()},[DATA,pg]);
 const snap=()=>p.evaluate(()=>{const a=document.querySelector('#app');return{t:a.innerText.replace(/\s+/g,' ').trim(),h:a.innerHTML.replace(/<!--.*?-->/g,'').replace(/<div data-rpr="aptlist" data-k="[a-z]+" style="display:contents">([\s\S]*)<\/div>/,'$1'),rows:a.querySelectorAll('.row').length,react:!!a.querySelector('[data-rpr="aptlist"]')}});
 const cmp=async label=>{const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' қатор)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 for(const[pg,nm]of[['hs_late','кечиккан'],['hs_soon','яқин']]){
  await setup(pg);await p.waitForTimeout(200);const A=await cmp(nm+' тўловлар');
  ok(A.rows>=1&&!/NaN|undefined|\[object Object\]/.test(A.t),nm+': қаторлар бор, матнда NaN ёки undefined йўқ ('+A.rows+' қатор)');
  await p.evaluate(()=>{D.contracts={};render()});const E=await cmp(nm+', шартнома йўқ');
  ok(/Қарздорлик йўқ|Шартнома қўшинг/.test(E.t),nm+': бўш ҳолат ёзуви');
 }
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
