// Дизайнни кўриш учун расм олиш (сохта маълумот билан): node tests/shot.js home vehicles ...
// Расмлар shots/ папкасига, ёруғ ва қоронғи режимда, телефон эни 390px.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const RAW=require('./fixture.js');
// Расмга ҳақиқий исм, рақам ва ҳужжат тушмасин: ҳаммаси ўйлаб топилган қийматларга алмаштирилади
const DATA=(()=>{const D=JSON.parse(JSON.stringify(RAW)),FN=['Ali Valiyev','Sardor Karimov','Jasur Toshev','Bobur Aliyev','Dilshod Sobirov','Akmal Rahimov','Nodir Usmonov','Laylo Saidova','Malika Yusupova','Rustam Nazarov','Otabek Ergashev','Kamol Hasanov'],M={};let n=0,k=0;
 const nm=v=>v&&v!=='Void'?(M[v]=M[v]||FN[n++%FN.length]):v,pl=v=>v?(M['p'+v]=M['p'+v]||`01 A ${String(100+(k++)*111).slice(-3)} AA`):v;
 for(const id in D.vehicles||{}){const x=D.vehicles[id];x.plate=pl(x.plate);x.owner=x.owner?nm(x.owner):x.owner;if(x.vin)x.vin='TESTVIN0000000001';if(x.techpass)x.techpass='AAA0000000';delete x.ownerPinfl;delete x.ownerAddress}
 for(const id in D.drivers||{}){const x=D.drivers[id];x.name=nm(x.name);for(const f of['passport','license','pinfl','phone','phone2','address','issuedBy'])if(x[f])x[f]='—'}
 for(const c of['rentals','contracts'])for(const id in D[c]||{}){const x=D[c][id];x.tenant=nm(x.tenant);for(const f of['passport','pinfl','phone','phone2','phone3','phone4','home','issuedBy'])if(x[f])x[f]='—'}
 for(const id in D.properties||{}){const x=D.properties[id];x.name='Uy '+(++k);if(x.address)x.address='Toshkent'}
 for(const id in D.investors||{})D.investors[id].name='Investor';
 return D})();
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.wasm':'application/wasm','.webp':'image/webp','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;fs.mkdirSync(path.join(ROOT,'shots'),{recursive:true});
 const b=await chromium.launch();
 const W=+process.env.W||390,TH=(process.env.TH||'light,dark').split(',');
 for(const theme of TH){const p=await b.newPage({viewport:{width:W,height:W>600?900:844},deviceScaleFactor:W>600?1:2,colorScheme:theme});
  if(process.env.STK)await p.addInitScript(()=>{window.STK_TEST=true});
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  for(const a of process.argv.slice(2)){let [page,vsel]=a.split(':');let hv='',ds='';if(page.includes('@'))[page,hv]=page.split('@');if(page.includes('#'))[page,ds]=page.split('#');
   await p.evaluate(([DATA,pg,vs,theme,pf])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');ready=true;doc='';sel='';dsel='';vsel='';edit=null;fix='';q='';armed='';page=pg;if(vs)vsel=vs;if(pf)window.PROF=JSON.parse(pf);render()},[DATA,page,vsel||'',theme,process.env.PF||'']);
   // v255: бош саҳифа кўриниши (@all/@apt/@car), ҳайдовчи (#d1), 497 рақами (P497=машина id), катта шрифт (FZ=1.3)
   await p.evaluate(([hv,ds,p497])=>{if(p497&&D.vehicles[p497])D.vehicles[p497].plate='01 B 497 GD';if(hv&&page==='money'&&typeof PAYF!=='undefined'){PAYF=hv;hv=''}if(hv==='pause'&&vsel){hv='';const R=list('rentals').find(x=>!x.void&&x.daily&&x.vehicle===vsel&&ropen(x));if(R){D.rentals[R.id].pauses=[{from:calAdd(today,-3),to:'',why:'Таъмир'}];calM[vsel]=today.slice(0,7);OPEN.cvcal=true;calD[vsel]=calAdd(today,-2)}}if(hv==='cal'&&vsel){hv='';const R=list('rentals').find(x=>!x.void&&x.daily&&x.vehicle===vsel&&ropen(x));if(R){const d=calAdd(today,-1),d2=calAdd(today,-3);D.ops.shC1={kind:'in',type:'Автомобиль ижараси',rental:R.id,vehicle:vsel,amount:300000,date:d,method:'Нақд'};D.ops.shC2={kind:'in',type:'Автомобиль ижараси',rental:R.id,vehicle:vsel,amount:100000,date:d2,method:'Нақд'};calM[vsel]=d.slice(0,7);calD[vsel]=d;OPEN.cvcal=true}}try{if(hv)localStorage.setItem('rp-hmv',hv)}catch(e){}if(ds){dsel=ds;D.permits=D.permits||{};if(D.drivers[ds]&&!Object.values(D.permits).some(p=>p.driver===ds)){const v=Object.keys(D.vehicles)[0];D.permits.shL={kind:'liab',driver:ds,vehicle:v,until:'2027-01-05'};D.permits.shP={kind:'proxy',driver:ds,vehicle:v,until:'2026-12-24'}}}render()},[hv,ds,process.env.P497||'']);
   await p.waitForTimeout(500);
   if(process.env.STK){await p.waitForTimeout(12000);console.log('STK',await p.evaluate(()=>JSON.stringify({keys:Object.keys(STK),fail:Object.keys(STKF)})));await p.evaluate(()=>render());await p.waitForTimeout(500)}
   const fz=+process.env.FZ||1;if(fz!==1)await p.evaluate(fz=>{const E=[...document.querySelectorAll('#app *,#nav *')],F=E.map(e=>parseFloat(getComputedStyle(e).fontSize));E.forEach((e,i)=>{e.style.fontSize=(F[i]*fz)+'px'})},fz);
   await p.waitForTimeout(200);
   const ov=await p.evaluate(()=>{const bad=[];for(const root of [document.querySelector('#app'),document.querySelector('#nav')].filter(Boolean)){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.textContent.trim())continue;const el=n.parentElement;if(!el||el.offsetParent===null)continue;const box=el.closest('button,.hm-t,.cv-t,.nh-t,.sec-t,.c,label');if(!box)continue;const r=document.createRange();r.selectNodeContents(n);const t=r.getBoundingClientRect(),b=box.getBoundingClientRect();if(!t.width)continue;
     // ўзи «...» билан қисқарадиган ёзув чиқиб кетган ҳисобланмайди
     let ell=false;for(let x=el;x&&x!==box.parentElement;x=x.parentElement){const s=getComputedStyle(x);if((s.textOverflow==='ellipsis'&&s.overflowX!=='visible')||((s.overflowX==='auto'||s.overflowX==='scroll')&&x!==el)){ell=true;break}}if(ell)continue;let hid=false;for(let d=el.closest('details:not([open])');d;d=d.parentElement&&d.parentElement.closest('details:not([open])')){const sm=d.querySelector(':scope>summary');if(!sm||!sm.contains(el)){hid=true;break}}if(hid)continue;let vis=true;for(let x=el.parentElement;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x);if(s.overflowX!=='visible'||s.overflowY!=='visible'){const c=x.getBoundingClientRect();if(t.left>=c.right-1||t.right<=c.left+1||t.top>=c.bottom-1||t.bottom<=c.top+1){vis=false;break}}}if(!vis)continue;const B=b;
     if(t.right>B.right+1.5||t.left<B.left-1.5||t.bottom>B.bottom+1.5)bad.push((box.className||box.tagName).toString().split(' ')[0]+' «'+n.textContent.trim().slice(0,28)+'» +'+Math.round(Math.max(t.right-B.right,B.left-t.left,t.bottom-B.bottom))+'px')}}return[...new Set(bad)]});
   const nm=`${a.replace(/[:@#]/g,'-')}-${theme}-w${W}${fz!==1?'-fz'+fz:''}`;console.log('OVERFLOW '+nm+' n='+ov.length+(ov.length?'\n  '+ov.slice(0,30).join('\n  '):''));
   await p.screenshot({path:path.join(ROOT,'shots',nm+'.png'),fullPage:true});}
  await p.close();}
 await b.close();srv.close();console.log('ok',fs.readdirSync(path.join(ROOT,'shots')).join(' '));})();
