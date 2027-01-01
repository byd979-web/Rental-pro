// «📈 Инвестор панели» React синови (8-босқич 9-қадам, 30.12): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: панел React'да чизилади, эски (захира) кўриниш билан HTML'и айнан бир хил (нархли ва нархсиз машина,
// зарар қилган ой, машина йўқ), машина қаторини босса шу машина карточкаси очилади.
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
  D.vehicles.zz1={plate:'01 Z 999 ZZ',name:'Нархсиз синов'};
  const v=Object.keys(D.vehicles)[0];D.ops.zo1={kind:'out',type:'Таъмир',date:calAdd(today,-40),vehicle:v,amount:99000000,note:'синов зарари'};
  page='investors';vsel='';dsel='';sel='';doc='';render()},DATA);
 await p.waitForTimeout(200);
 const snap=()=>p.evaluate(()=>{const app=document.querySelector('#app'),a=app.cloneNode(true);for(const w of a.querySelectorAll('[data-rpr]'))w.replaceWith(...w.childNodes);return{t:(app.innerText.split('🤝 Инвесторга ҳисоб')[0]).replace(/\s+/g,' ').trim(),
  // React style'ни «width: 37%;» деб ёзади, эскиси «width:37%»: маъноси бир хил, шунинг учун фақат шу ёзилиш тенглаштирилади
  h:a.innerHTML.replace(/<!--.*?-->/g,'').replace(/style="width: ([^;"]+);"/g,'style="width:$1"').replace(/<div data-rpr="invest" style="display:contents">([\s\S]*?)<\/div><h2 class="inv-h">/,'$1<h2 class="inv-h">').split('<h2 class="inv-h">')[0],
  // пастки «Инвесторга ҳисоб ва пул топшириш» қисми бу қадамда ўзгармайди (унинг формаси аввалдан ўз React бўлаги билан), шунинг учун фақат панел солиштирилади
  rows:a.querySelectorAll('.rowb[data-vopen]').length,bars:a.querySelectorAll('.ibar').length,react:!!app.querySelector('[data-rpr="invest"]')}});
 const cmp=async label=>{await p.evaluate(()=>render());const A=await snap();await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
  let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
  ok(A.react&&!B.react,label+': React\'да чизилди, ўчирилганда эски саҳифа чиқади');
  ok(A.h===B.h&&A.t===B.t,label+': React ва эски HTML айнан бир хил ('+A.rows+' машина, '+A.bars+' ой)'+(A.h===B.h?'':' фарқ: '+JSON.stringify([A.h.slice(Math.max(0,i-80),i+120),B.h.slice(Math.max(0,i-80),i+120)])));return A};
 const A=await cmp('машиналар');
 ok(A.rows>=2&&A.bars===6&&!/NaN|undefined|\[object Object\]/.test(A.t),'машиналар ва 6 ой бор, матнда NaN ёки undefined йўқ');
 ok(/нархи йўқ/.test(A.t)&&/−/.test(A.t),'нархсиз машина ва зарар қилган ой кўринади');
 const clk=await p.evaluate(async()=>{const b=document.querySelector('#app [data-rpr="invest"] .rowb[data-vopen]');const id=b.dataset.vopen;b.click();await new Promise(r=>setTimeout(r,300));return{id,vsel,page}});
 ok(clk.vsel===clk.id,'машина қаторини босса шу машина карточкаси очилади '+JSON.stringify(clk));
 await p.evaluate(()=>{vsel='';page='investors';D.vehicles={};D.ops={};render()});await p.waitForTimeout(200);
 const E=await cmp('машина йўқ');ok(/Машина йўқ/.test(E.t),'бўш ҳолат ёзуви');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
