// 6 та асосий ҳисоб (даромад, харажат, соф фойда, залог, қарз, бандлик) — синов маълумоти билан.
// Дизайн ўзгаришидан олдин ва кейин бир хил чиқиши керак: node tests/calc6.js > natija.json
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const DATA=require('./fixture.js');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();const p=await b.newPage({timezoneId:'Asia/Tashkent',viewport:{width:390,height:844}});
 await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
 // Both builds compare the same business day, even when CI runs after midnight in Tashkent.
 await p.clock.setFixedTime(new Date('2026-12-21T23:36:21Z'));
 await p.goto(URL);await p.waitForTimeout(1500);
 const r=await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
  if(today!=='2026-12-22'||ym!=='2026-12')throw Error('Tashkent business day mismatch '+today);
  const P=list('properties'),C=list('contracts'),O=ops(),M=O.filter(o=>o.date.startsWith(ym));
  const inc=sum(M.filter(isIn)),out=sum(M.filter(o=>o.kind==='out'));
  // v300: квартира қарзи долларда ва алоҳида (tests/apt-usd.cjs), бу ерда фақат сўмдаги машина қарзи
  const busy=P.filter(p=>C.some(c=>c.property===p.id&&active(c))).length;
  const debt=list('rentals').filter(r=>r.daily||r.to<today).reduce((s,r)=>s+rdebt(r),0);
  const V=list('vehicles'),oR=list('rentals').filter(r=>r.from<=today&&ropen(r)),dep=oR.reduce((a,r)=>a+depSom(r,today),0),tot=V.length+P.length,occ=tot?Math.round((oR.length+busy)/tot*100):0;
  return {daromad:inc,xarajat:out,sof_foyda:inc-out,zalog:dep,qarz:debt,bandlik:occ}},DATA);
 console.log(JSON.stringify(r));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});

