// «📡 GPS кузатувчи» синови: ўйлаб топилган машиналар ва сохта GPS сервери билан. Ҳақиқий маълумот ва ҳақиқий хабар йўқ.
// Текширади: тезлик 100 дан ошса бир марта хабар (кўчаси билан), 15 дақиқа ичида такрорланмайди, 100 гача хабар йўқ,
// ҳар текширувда «тирик» белгиси кетади, «Тўхтатиш» ўчиради, кечаги 🌙 ва 120 огоҳлантиришлари иловадан олиб ташланган.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=JSON.parse(JSON.stringify(require('./fixture.js')));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;fs.mkdirSync(path.join(ROOT,'shots'),{recursive:true});
 const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 ok(!/кечаси ҳаракатда/.test(src)&&!/mx>120/.test(src),'иловада кечаги «🌙 ҳаракатда» ва 120 км/с огоҳлантириши йўқ');
 const b=await chromium.launch();const W=+process.env.W||393;
 for(const theme of (process.env.TH||'light,dark').split(',')){const p=await b.newPage({viewport:{width:W,height:844},deviceScaleFactor:2,colorScheme:theme});
  p.on('pageerror',e=>{console.log('PAGEERROR',e.message);fail++});
  const calls=[];
  await p.route('**/*',async r=>{const u=r.request().url();
   if(u.startsWith(URL.replace('/index.html','')))return r.continue();
   if(u.includes('/functions/v1/rp-gpswatch')){const body=JSON.parse(r.request().postData()||'{}');calls.push(body);
    const res=body.beat?{ok:true,limit:100,gap:15}:body.speed?{ok:true,driver_sent:1,owner_sent:1}:body.linked?{phones:[]}:{ok:true};
    return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(res)})}
   if(u.includes('nominatim.openstreetmap.org'))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({address:{road:'Amir Temur shoh ko‘chasi',city:'Toshkent'}})});
   return r.abort()});
  await p.goto(URL);await p.waitForTimeout(1500);
  const vids=await p.evaluate(([DATA,theme])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
   PROF={me:'1',list:[{tg_id:'1',role:'owner',name:'Эга'}]};
   window.RPDB={sb:{auth:{getSession:async()=>({data:{session:{access_token:'t'}}})}}};
   const V=Object.keys(D.vehicles).filter(i=>!D.vehicles[i].void&&D.vehicles[i].plate).slice(0,3);
   // сохта GoGPS: 1-машина 112 км/с, 2-машина 95 км/с, 3-машина тўхтаган
   window.__sp={[V[0]]:[60,112,90],[V[1]]:[80,95,70],[V[2]]:[0,0,0]};
   window.gpsLogin=async()=>({wait:()=>Promise.resolve(),pairs:V.map(id=>({x:{vehicleId:id},v:{...D.vehicles[id],id}})),
    msgs:async(x,from,to)=>{const s=window.__sp[x.vehicleId]||[];const t0=Date.now();return s.map((sp,i)=>({latitude:41.31+i/1000,longitude:69.27,speed:sp,deviceTime:new Date(t0-(s.length-i)*20e3).toISOString()})).filter(q=>Date.parse(q.deviceTime)>=+from)}});
   document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');ready=true;page='menu';render();return V},[DATA,theme]);
  await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!!document.querySelector('[data-p="gpswatch"]')),theme+': «Яна» бўлимида «📡 GPS кузатувчи» тугмаси бор');
  await p.evaluate(()=>{page='gpswatch';render()});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!!document.querySelector('[data-gw="start"]')&&/Кузатувчи ўчиқ/.test(document.querySelector('#app').textContent)),theme+': бошида кузатувчи ўчиқ, «▶️ Бошлаш» тугмаси бор');
  await p.screenshot({path:path.join(ROOT,'shots',`gpswatch-0-off-${theme}-w${W}.png`)});
  await p.click('[data-gw="start"]');
  for(let i=0;i<40;i++){await p.waitForTimeout(250);if(calls.some(c=>c.beat))break}
  await p.waitForTimeout(300);
  const sp=calls.filter(c=>c.speed);
  ok(sp.length===1&&sp[0].speed.vehicle===vids[0]&&sp[0].speed.kmh===112,theme+': 112 км/с бўлган машина учун битта хабар кетди '+JSON.stringify(sp.map(c=>c.speed.kmh)));
  ok(sp[0]&&/Amir Temur/.test(sp[0].speed.street),theme+': хабарда кўча номи бор ('+(sp[0]&&sp[0].speed.street)+')');
  ok(!sp.some(c=>c.speed.vehicle===vids[1]),theme+': 95 км/с бўлган машина учун хабар йўқ');
  ok(calls.some(c=>c.beat),theme+': «тирик» белгиси серверга кетди');
  ok(await p.evaluate(()=>localStorage.getItem('rp-gpswatch')==='1'),theme+': қайта очилганда ўзи ёқилиши учун эслаб қолинди');
  await p.evaluate(()=>{render()});await p.waitForTimeout(200);
  ok(await p.evaluate(()=>/ишлаяпти/.test(document.querySelector('#app').textContent)&&!!document.querySelector('.gw-row')),theme+': саҳифада «🟢 ишлаяпти» ва огоҳлантириш қатори кўринади');
  await p.screenshot({path:path.join(ROOT,'shots',`gpswatch-1-on-${theme}-w${W}.png`)});
  // яна текширув: ўша машина 15 дақиқа ичида қайта ёзилмайди
  const before=calls.filter(c=>c.speed).length;
  await p.evaluate(V=>{window.__sp[V]=[120,130,125];GW.lastPt={}},vids[0]);await p.evaluate(()=>gwTick());await p.waitForTimeout(400);
  ok(calls.filter(c=>c.speed).length===before,theme+': ўша машина 15 дақиқа ичида қайта хабар олмайди');
  await p.click('[data-gw="stop"]');await p.waitForTimeout(300);
  ok(calls.some(c=>c.stop)&&await p.evaluate(()=>!GW.on&&!localStorage.getItem('rp-gpswatch')&&!!document.querySelector('[data-gw="start"]')),theme+': «⏹ Тўхтатиш» кузатувчини ўчиради');
  // «Тўлдирилмаган»: ботга уланмаганлар
  await p.evaluate(()=>{const d=Object.keys(D.drivers).find(i=>!D.drivers[i].void);D.drivers[d].phone='+998 90 123 45 67';page='gaps';render()});await p.waitForTimeout(500);
  ok(await p.evaluate(()=>/ботга уланмаган/.test(document.querySelector('#app').textContent)),theme+': «Тўлдирилмаган»да «🤖 ботга уланмаган» кўринади');
  await p.close()}
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();
