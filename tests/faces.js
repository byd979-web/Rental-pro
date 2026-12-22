// «👤 Ҳужжатдан юз расми» синови: ўйлаб топилган ҳужжат расмлари билан (tests/fixtures/faces). Ҳақиқий маълумот йўқ.
// Текширади: юз топилади (ағдарилган расмда ҳам), юзсиз расмда топилмайди, эскиси бор ҳайдовчи ўзича танланмайди,
// «Сақлаш» фақат янги «Фото» қўшади, бошқа ҳужжатлар ўчмайди ва ўзгармайди. Расмлари shots/ га.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const DATA=JSON.parse(JSON.stringify(require('./fixture.js')));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.wasm':'application/wasm','.webp':'image/webp','.tflite':'application/octet-stream'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const b64=f=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(ROOT,'tests/fixtures',f)).toString('base64');
const ASSET={fxlic:b64('faces/lic.jpg'),fxback:b64('faces/back.jpg'),fxrot:b64('faces/pass_rot.jpg'),fxold:b64('portrait.jpg'),fxup:b64('faces/up.jpg'),fxupface:b64('faces/upface.jpg')};
let fail=0;const ok=(c,t)=>{console.log((c?'OK   ':'FAIL ')+t);if(!c)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;fs.mkdirSync(path.join(ROOT,'shots'),{recursive:true});
 const b=await chromium.launch();const W=+process.env.W||393;
 for(const theme of (process.env.TH||'light,dark').split(',')){const p=await b.newPage({viewport:{width:W,height:844},deviceScaleFactor:2,colorScheme:theme});
  p.on('pageerror',e=>{console.log('PAGEERROR',e.message);fail++});
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  await p.goto(URL);await p.waitForTimeout(1500);
  const ids=await p.evaluate(([DATA,ASSET,theme])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));
   D.drivers.tfc4={name:'Dilshod Sobirov',phone:'—'};const ds=[...Object.keys(D.drivers).filter(i=>!D.drivers[i].void&&i!=='tfc4').slice(0,3),'tfc4'];D.drivers[ds[3]].name='Dilshod Sobirov';D.drivers[ds[0]].name='Ali Valiyev';D.drivers[ds[1]].name='Bobur Karimov';D.drivers[ds[2]].name='Jasur Toshev';
   D.documents={
    t1:{link:'d:'+ds[0],kind:'Гувоҳнома',name:'g.jpg',asset:'fxlic',side:'front',ts:5},t2:{link:'d:'+ds[0],kind:'Гувоҳнома (орқа)',name:'o.jpg',asset:'fxback',side:'back',ts:4},
    t3:{link:'d:'+ds[1],kind:'Паспорт',name:'p.jpg',asset:'fxrot',side:'mrz',ts:3},t4:{link:'d:'+ds[1],kind:'Фото',name:'f.jpg',asset:'fxold',ts:2},
    t5:{link:'d:'+ds[2],kind:'Бошқа',name:'b.jpg',asset:'fxback',ts:1},t6:{link:'d:'+ds[2],kind:'Шартнома',name:'s.pdf',asset:'fxpdf',ts:1},t7:{link:'d:'+ds[3],kind:'Паспорт',name:'u.jpg',asset:'fxup',side:'mrz',ts:1}};
   window.assetData=async id=>ASSET[id]||'';window.B=a=>ASSET[a]||'';window.__up=[];window.claude={use:async()=>({upload:async bl=>{const id='up'+(window.__up.length+1);window.__up.push({id,size:bl.size,type:bl.type});ASSET[id]=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)});return{id}}})};
   window.__saved=[];window.save=async(t,id,v)=>{window.__saved.push({t,id,v});D[t][id]=v};
   document.documentElement.dataset.theme=theme;document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');ready=true;page='menu';render();
   return ds},[DATA,ASSET,theme]);
  await p.waitForTimeout(400);
  const inMenu=await p.evaluate(()=>!![...document.querySelectorAll('[data-p="faces"]')].length);ok(inMenu,theme+': «Яна» бўлимида тугма бор');
  await p.evaluate(()=>{page='faces';render()});await p.waitForTimeout(300);
  await p.screenshot({path:path.join(ROOT,'shots',`faces-0-start-${theme}-w${W}.png`)});
  await p.click('[data-fcgo]');
  for(let i=0;i<120;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>FC.ran&&!FC.busy))break}
  const r=await p.evaluate(ds=>({keys:Object.keys(FC.res),on:Object.fromEntries(Object.entries(FC.res).map(([k,v])=>[k,v.on])),from:Object.fromEntries(Object.entries(FC.res).map(([k,v])=>[k,v.from])),none:FC.none,nodoc:FC.nodoc.length,deg:Object.fromEntries(Object.entries(FC.res).map(([k,v])=>[k,v.deg])),urls:Object.fromEntries(Object.entries(FC.res).map(([k,v])=>[k,v.url]))}),ids);
  console.log('RES',JSON.stringify({keys:r.keys,on:r.on,from:r.from,none:r.none,nodoc:r.nodoc,deg:r.deg}));
  ok(r.keys.includes(ids[0]),theme+': гувоҳномадан юз топилди');
  ok(r.keys.includes(ids[1]),theme+': ағдарилган паспортдан юз топилди');
  ok(!r.keys.includes(ids[2])&&r.none.includes('Jasur Toshev'),theme+': юзсиз расмда юз топилмади');
  ok(r.on[ids[0]]===true&&r.on[ids[1]]===false,theme+': расми йўқ танланган, эскиси бор танланмаган');
  ok(r.deg[ids[0]]===0&&[90,270].includes(r.deg[ids[1]])&&r.deg[ids[3]]===180,theme+': тўғри, ёнбош ва тескари расм тўғри томонга бурилди');
  const u0=r.urls[ids[0]];await p.click(`[data-fcrot="${ids[0]}"]`);await p.waitForTimeout(400);const u1=await p.evaluate(i=>FC.res[i].url,ids[0]);ok(u1&&u1!==u0,theme+': «↻ Айлантириш» расмни буради');
  await p.click(`[data-fcrot="${ids[0]}"]`);await p.click(`[data-fcrot="${ids[0]}"]`);await p.click(`[data-fcrot="${ids[0]}"]`);await p.waitForTimeout(300);
  for(const [k,u] of Object.entries(r.urls))fs.writeFileSync(path.join(ROOT,'shots',`faces-crop-${k}-${theme}.jpg`),Buffer.from(u.split(',')[1],'base64'));
  await p.screenshot({path:path.join(ROOT,'shots',`faces-1-found-${theme}-w${W}.png`),fullPage:true});
  const before=await p.evaluate(()=>JSON.stringify(D.documents));
  await p.click(`[data-fcon="${ids[1]}"]`);await p.waitForTimeout(200);
  await p.click('[data-fcsave]');for(let i=0;i<40;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>!FC.busy))break}
  const s=await p.evaluate(()=>({saved:window.__saved,up:window.__up,docs:D.documents}));
  ok(s.saved.length===3&&s.saved.every(x=>x.t==='documents'&&x.v.kind==='Фото'&&/^yuz_.*\.jpg$/.test(x.v.name)&&x.v.asset===x.id),theme+': учта янги «Фото» сақланди');
  ok(new Set(s.saved.map(x=>x.v.link)).size===3&&s.saved.every(x=>[ids[0],ids[1],ids[3]].map(i=>'d:'+i).includes(x.v.link)),theme+': ҳар бири ўз ҳайдовчисига');
  const B0=JSON.parse(before);ok(Object.keys(B0).every(k=>JSON.stringify(B0[k])===JSON.stringify(s.docs[k])),theme+': эски ҳужжатлар ўзгармади, ўчмади');
  ok(s.up.every(u=>u.type==='image/jpeg'&&u.size>5000),theme+': расм JPG бўлиб юкланди');
  await p.screenshot({path:path.join(ROOT,'shots',`faces-2-saved-${theme}-w${W}.png`),fullPage:true});
  // v284: профилдаги тескари расм ўзи тик бўлади, тўғриси тегилмайди
  const fx=await p.evaluate(async ids=>{window.FCO_TEST=true;window.__saved=[];D.drivers.tfc5={name:'Malika Yusupova',phone:'—'};
   D.documents.t8={link:'d:tfc5',kind:'Фото',name:'yuz_x.jpg',asset:'fxupface',ts:9e15};D.documents.t9={link:'d:'+ids[2],kind:'Фото',name:'f2.jpg',asset:'fxold',ts:9e15};
   try{localStorage.clear()}catch{}dPicI({id:'tfc5'});dPicI({id:ids[2]});
   for(let i=0;i<80&&(fcoBusy||fcoQ.length||!window.__saved.length);i++)await new Promise(r=>setTimeout(r,250));await new Promise(r=>setTimeout(r,1500));
   const sv=window.__saved.map(s=>({link:s.v.link,kind:s.v.kind,from:s.v.fixedFrom,turned:s.v.turned}));
   const ph=fileList('d:tfc5').filter(x=>x.kind==='Фото')[0];const again=(dPicI({id:'tfc5'}),fcoQ.length);return{sv,top:ph&&ph.fixedFrom,again}},ids);
  console.log('AUTO',JSON.stringify(fx));
  await p.evaluate(()=>{page='drivers';dsel='tfc5';render()});await p.waitForTimeout(800);
  ok(await p.evaluate(()=>!document.querySelector('[data-dphrot]')),theme+': профилда «↻ Айлантириш» йўқ');
  await p.screenshot({path:path.join(ROOT,'shots',`faces-3-profile-${theme}-w${W}.png`)});
  ok(fx.sv.length===1&&fx.sv[0].link==='d:tfc5'&&fx.sv[0].from==='fxupface'&&fx.sv[0].turned===180,theme+': тескари профил расми ўзи тик қилинди');
  ok(!fx.sv.some(s=>s.from==='fxold'),theme+': тўғри расмга тегилмади');
  ok(fx.top==='fxupface'&&fx.again===0,theme+': янги расм профилда, қайта текширилмайди');
  await p.close()}
 await b.close();srv.close();console.log(fail?'FACES FAIL '+fail:'FACES OK');process.exit(fail?1:0)})();
