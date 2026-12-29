// «⚠️ Тўлдирилмаган» синови (v326): ўйлаб топилган маълумот билан. Ҳақиқий маълумот йўқ.
// Текширади: фақат ЙЎҚ ҳужжатлар кўринади (бор нарса кўринмайди), машиналар ва ҳайдовчилар алоҳида,
// муддати ўтгани «муддати ўтган» деб чиқади, машина қаторини босганда машина карточкаси очилади.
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
 const setup=()=>p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');ready=true;
  const far=calAdd(today,200),past=calAdd(today,-3),doc=(id,link,kind)=>D.documents[id]={link,kind,name:id+'.jpg',asset:'as_'+id,date:today,ts:1};
  // «a» машина: ҳамма ҳужжати бор, ижарада (r1, d1) — рўйхатда бўлмаслиги керак
  Object.assign(D.vehicles.a,{buyPrice:125000,insuranceUntil:far,inspectionUntil:far,licenseUntil:far});doc('ta','v:a','Техпаспорт');
  D.permits={p1:{kind:'proxy',driver:'d1',vehicle:'a',until:far,set:today},p2:{kind:'liab',driver:'d1',vehicle:'a',until:far,set:today}};
  // «b» машина: техпаспорти бор, суғуртаси ўтган, техкўрик ва лицензия йўқ
  const vb=Object.keys(D.vehicles).find(i=>i!=='a'&&!D.vehicles[i].void);Object.assign(D.vehicles[vb],{insuranceUntil:past,inspectionUntil:'',licenseUntil:''});doc('tb','v:'+vb,'Техпаспорт');
  // d1: паспорти бор (муддати ўтган), гувоҳномаси йўқ, телефони йўқ
  doc('pa','d:d1','Паспорт');D.drivers.d1.passportUntil=past;D.drivers.d1.phone='';
  page='gaps';vsel='';dsel='';render();return vb},DATA);
 const vb=await setup();await p.waitForTimeout(300);
 const prices=await p.evaluate(()=>{
   const snap=JSON.stringify(D.vehicles);
   const probes=[{buyPrice:150000},{buyUsd:'12000'},{buyPrice:0,buyUsd:''},{buyPrice:-1},{void:true}];
   probes.forEach((v,i)=>D.vehicles['probe'+i]={name:'Demo',...v});
   const data=gapsData();
   const ids=data.cars.filter(x=>x.id.startsWith('probe')&&x.miss.some(m=>m.includes('сотиб олинган нарх'))).map(x=>x.id).sort();
   probes.forEach((v,i)=>delete D.vehicles['probe'+i]);
   return {ids,same:snap===JSON.stringify(D.vehicles)};
 });
 ok(prices.same&&prices.ids.join(',')==='probe2,probe3','нарх: сўм, доллар, нол, манфий ва архив. Ёзувлар ўзгармади');
 const R=await p.evaluate(vb=>{const rows=[...document.querySelectorAll('#app .gp-row')],t=el=>el?el.textContent:'',car=id=>rows.find(r=>r.dataset.vopen===id),drv=id=>rows.find(r=>r.dataset.dopen===id);
  return{all:document.querySelector('#app').textContent,a:!!car('a'),b:t(car(vb)),d1:t(drv('d1')),hCars:/Машиналар/.test(t(document.querySelector('#app'))),hDrv:/Ҳайдовчилар/.test(t(document.querySelector('#app')))}},vb);
 ok(!R.a,'ҳамма ҳужжати бор машина рўйхатда йўқ');
 ok(/суғурта \(ОСАГО\) муддати ўтган/.test(R.b),'муддати ўтган суғурта «муддати ўтган» деб чиқади');
 ok(/техкўрик йўқ/.test(R.b)&&/лицензия йўқ/.test(R.b),'йўқ техкўрик ва лицензия кўринади');
 ok(!/техпаспорт/.test(R.b),'бор техпаспорт кўрсатилмайди');
 ok(!/ишончнома|жавобгарлик/.test(R.b)||/ижарада/.test(R.b),'ижарада бўлмаган машинада ишончнома сўралмайди');
 ok(/гувоҳнома \(права\) йўқ/.test(R.d1)&&/телефон йўқ/.test(R.d1),'ҳайдовчида йўқ гувоҳнома ва телефон кўринади');
 ok(!/паспорт йўқ/.test(R.d1)&&/паспорт муддати ўтган/.test(R.d1),'бор паспорт «йўқ» деб чиқмайди, муддати ўтгани кўринади');
 ok(R.hCars&&R.hDrv,'машиналар ва ҳайдовчилар алоҳида бўлимда');
 ok(!/undefined|NaN|\[object Object\]/.test(R.all),'матнда undefined/NaN йўқ');
 // ижарадаги машинада ишончнома йўқ бўлса кўринади
 await p.evaluate(()=>{delete D.permits.p1;D.vehicles.a.proxyUntil='';render()});await p.waitForTimeout(200);
 const a2=await p.evaluate(()=>{const r=document.querySelector('#app .gp-row[data-vopen="a"]');return r?r.textContent:''});
 ok(/ишончнома йўқ/.test(a2)&&!/жавобгарлик/.test(a2),'ижарадаги машинада йўқ ишончнома кўринади, бор жавобгарлик кўринмайди');
 // 8-босқич 2-қадам: саҳифа React'да чизилади; эски (захира) кўриниш билан матн ва қаторлар бир хил
 const cmp=await p.evaluate(()=>{const snap=()=>{const a=document.querySelector('#app');return{t:a.innerText.replace(/\s+/g,' ').trim(),rows:[...a.querySelectorAll('.gp-row')].map(r=>(r.dataset.vopen?'v:'+r.dataset.vopen:'d:'+r.dataset.dopen)+'|'+r.className+'|'+r.textContent.replace(/\s+/g,' ').trim()),chips:[...a.querySelectorAll('.gp-sum span')].map(x=>x.textContent.replace(/\s+/g,' ').trim()),plates:a.querySelectorAll('.gp-row .plate').length}};
  const react=!!document.querySelector('#app [data-rpr="gaps"]'),A=snap();RPR.off=true;render();const old=!document.querySelector('#app [data-rpr="gaps"]'),B=snap();RPR.off=false;render();
  return{react,old,same:JSON.stringify(A)===JSON.stringify(B),n:A.rows.length,a:A.t.slice(0,200),b:B.t.slice(0,200),diff:A.rows.find((r,i)=>r!==B.rows[i])||'',diffB:B.rows.find((r,i)=>r!==A.rows[i])||''}});
 ok(cmp.react&&cmp.old,'«Тўлдирилмаган» React\'да чизилди, ўчирилганда эски саҳифа чиқади');
 ok(cmp.same&&cmp.n>0,'React ва эски саҳифада бир хил матн, қаторлар, белгилар ва рақамлар ('+cmp.n+' қатор) '+(cmp.same?'':JSON.stringify(cmp)));
 // бўш ҳолат ҳам бир хил
 const em=await p.evaluate(()=>{const keep=JSON.stringify({v:D.vehicles,d:D.drivers});D.vehicles={};D.drivers={};render();const a=document.querySelector('#app').innerText.replace(/\s+/g,' ').trim();RPR.off=true;render();const b=document.querySelector('#app').innerText.replace(/\s+/g,' ').trim();RPR.off=false;const k=JSON.parse(keep);D.vehicles=k.v;D.drivers=k.d;render();return{a,b}});
 ok(em.a===em.b&&/тўлиқ ✅/.test(em.a),'бўш ҳолатда ҳам React ва эски бир хил: «ҳужжати тўлиқ ✅»');
 // машина қаторини босиш → машина карточкаси
 await p.click(`#app .gp-row[data-vopen="${vb}"]`);await p.waitForTimeout(400);
 ok(await p.evaluate(vb=>page==='vehicles'&&vsel===vb,vb),'машина қаторини босганда машина карточкаси очилади');
 ok(!errs.length,'саҳифада JS хато йўқ'+(errs.length?': '+errs.join(' | ').slice(0,300):''));
 await b.close();srv.close();console.log(fail?'FAIL: '+fail:'ALL OK');process.exit(fail?1:0)})();

