// Fleet and driver listing parity, synthetic fixtures, no real actions or network.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}s.setHeader('content-type',f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'application/octet-stream');fs.createReadStream(f).pipe(s)});
let n=0,fail=0;const ok=(x,t)=>{n++;console.log(x?'OK':'FAIL',t);if(!x)fail++};
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();try{
for(const [width,file,theme] of [[320,'index.html','dark'],[390,'legacy.html','light'],[412,'index.html','light'],[1280,'index.html','dark']]){
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());await p.clock.setFixedTime(new Date('2027-01-20T07:00:00Z'));await p.goto(url+'/'+file);await p.waitForFunction(()=>window.RPR);
 const seed=(pg,mode,ro=false,old=false)=>p.evaluate(([pg,mode,ro,old,theme])=>{for(const k in D)D[k]={};window.save=async()=>{throw Error('Never save')};for(const k in OPEN)delete OPEN[k];D.settings.main={rate:12000};LF.car=LF.drv='all';rpFleetMax=30;classic=old;CARF=null;q='';const day=n=>calAdd(today,n);
 if(mode!=='empty'){D.vehicles={a:{name:'BYD BYD <Синов>',plate:'01 A 101 AA',status:'Бўш',price:300000,mileage:12345,oilKm:12300,licenseUntil:day(5),owner:'Эга & Синов'},b:{name:'Б <Синов>',plate:'01 B 101 BB',status:'Бўш',price:250000},c:{name:'В <Синов>',plate:'01 C 101 CC',status:'Таъмирда'},d:{name:'Д',plate:'01 D 101 DD',status:'Фаол эмас'},e:{name:'Е',plate:'01 E 101 EE',status:'Бўш'},x:{name:'Void',void:true}};D.drivers={a:{name:'А <Синов>',phone:'900000001'},b:{name:'Б & Синов',phone:'900000002',black:{on:true,reason:'Тест &'}},c:{name:'В',phone:'900000003'},d:{name:'Д',phone:'900000004'},e:{name:'Е',phone:'900000005'},x:{name:'Void',void:true}};D.rentals={a:{vehicle:'a',driver:'a',tenant:'А <Синов>',from:day(-8),daily:300000,contractUntil:day(8)},b:{vehicle:'b',driver:'b',tenant:'Б & Синов',from:day(-7),daily:250000,pauses:[{from:day(-1),why:'Таъмир'}]},c:{vehicle:'e',driver:'c',tenant:'В',from:day(-20),end:day(-4),daily:150000},d:{vehicle:'d',tenant:'Боғланмаган & тест',from:day(-9),daily:350000},e:{vehicle:'missing',driver:'e',tenant:'Е',from:day(-5),daily:250000}};D.ops={a:{kind:'in',type:'Автомобиль ижараси',vehicle:'a',rental:'a',date:today,amount:100000},b:{kind:'in',type:'Автомобиль ижараси',vehicle:'b',rental:'b',date:day(-1),amount:50000}};D.fines={a:{vehicle:'a',driver:'a',date:day(-5),amount:440000},b:{vehicle:'a',driver:'a',date:day(-9),amount:300000}};D.documents={a:{link:'d:a',kind:'Фото',name:'test.jpg',asset:'testphoto'},b:{link:'d:b',kind:'Фото',name:'other.jpg',asset:'testother'},c:{link:'v:b',kind:'Расм',name:'car.png',asset:'testcar'}};STK.testphoto='hm-house.png';
 if(mode==='many')for(let i=0;i<33;i++)D.vehicles['z'+i]={name:'Кўп '+i,plate:'01 Z '+String(i).padStart(3,'0')+' ZZ',status:'Бўш'};if(mode==='filter'){LF.car='free';LF.drv='black'}if(mode==='search')q=pg==='drivers'?'Синов':'BYD'}
 PROF={me:'1',owner:!ro,list:[{tg_id:'1',name:'Demo',role:ro?'reader':'owner',buttons:{}}]};document.documentElement.classList.add('authed');document.documentElement.classList.toggle('ro',ro);document.documentElement.dataset.theme=theme;ready=true;page=pg;sel=doc=vsel=dsel=fix=armed='';edit=mode==='edit'?{k:pg==='drivers'?'drivers':'vehicles',id:'a',ret:{sel:'',vsel:'',dsel:'',page:pg}}:null;render()
 },[pg,mode,ro,old,theme]);
 const snap=(drawer=false)=>p.evaluate(drawer=>{const root=document.querySelector(drawer?'#hosh .hps-p':'#app'),a=root.cloneNode(true),markers=[...(root.dataset.rpr?[root.dataset.rpr]:[]),...Array.from(a.querySelectorAll('[data-rpr]'),x=>x.dataset.rpr)];// A native summary is the React host, not a disposable wrapper. Keep its semantics in both snapshots.
 for(const z of a.querySelectorAll('[data-rpr]')){if(z.tagName==='SUMMARY'){z.removeAttribute('data-rpr');z.removeAttribute('data-k')}else z.replaceWith(...z.childNodes)};for(const z of a.querySelectorAll('.hp'))z.remove();for(const z of a.querySelectorAll('.hp-on'))z.classList.remove('hp-on');for(const e of a.querySelectorAll('*')){if(e.tagName==='OPTION')e.removeAttribute('selected');const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
 return{markers,carf:CARF?.join(','),h:a.innerHTML.replace(/<!--.*?-->/g,''),fit:document.documentElement.scrollWidth<=innerWidth+2&&(!drawer||root.scrollWidth<=root.clientWidth+2),fd:[...root.querySelectorAll('form')].map(f=>[f.dataset.k,[...new FormData(f)].map(([k,v])=>[k,typeof v==='string'?v:v.name])]),text:root.textContent}},drawer);
 const compare=(a,b,label)=>{let i=0;while(i<a.h.length&&a.h[i]===b.h[i])i++;ok(a.h===b.h,width+' '+label+' DOM parity'+(a.h===b.h?'':' '+JSON.stringify([a.h.slice(Math.max(0,i-65),i+140),b.h.slice(Math.max(0,i-65),i+140)])));ok(a.fit&&JSON.stringify(a.fd)===JSON.stringify(b.fd),width+' '+label+' fit and form parity')};
 for(const [pg,mode,ro,old] of [['vehicles','full',false,false],['objects','full',false,true],['vehicles','empty',false,false],['vehicles','filter',false,false],['vehicles','search',false,false],['vehicles','many',false,false],['vehicles','edit',false,false],['vehicles','full',true,false],['drivers','full',false,false],['drivers','empty',false,false],['drivers','filter',false,false],['drivers','search',false,true],['drivers','edit',false,false],['drivers','full',true,false]]){
 await seed(pg,mode,ro,old);const a=await snap();await p.evaluate(()=>{RPR.off=true;render()});const b=await snap();await p.evaluate(()=>{RPR.off=false;render()});ok(a.markers.includes(pg==='drivers'?'driverRoot':'fleetRoot')&&a.markers.includes('formbox')&&(pg!=='drivers'||a.markers.includes('drvlist')&&a.markers.includes('driverListHeading'))&&!b.markers.length,width+' '+pg+' '+mode+' typed list');compare(a,b,pg+' '+mode+(old?' classic':''));
 if(pg!=='drivers')ok(a.carf===b.carf,width+' '+pg+' '+mode+' identical swipe order');
 }
 // The native details disclosure must work on both the typed and fallback paths, not merely match markup.
 for(const off of [false,true]){
  await p.evaluate(off=>{RPR.off=off},off);await seed('vehicles','full');
  const tag=await p.evaluate(()=>{const d=document.querySelector('details[data-keep=caradd]'),s=d?.firstElementChild;return {tag:s?.tagName,title:s?.textContent,typed:s?.dataset.rpr??'',open:d?.open,formVisible:!!d?.querySelector('form[data-k=vehicles]')?.checkVisibility()}});
  ok(tag.tag==='SUMMARY'&&tag.title==='Қўшиш: янги машина, харажат, тўлов'&&tag.typed===(off?'':'carAddSummary')&&!tag.open&&!tag.formVisible,width+' native add disclosure closed '+(off?'fallback':'React')+' '+JSON.stringify(tag));
  await p.locator('details[data-keep=caradd]>summary').click();
  ok(await p.evaluate(()=>{const d=document.querySelector('details[data-keep=caradd]');return d.open&&d.querySelector('details.add>summary').checkVisibility()}),width+' native add disclosure opens '+(off?'fallback':'React'));
  const inner=p.locator('details[data-keep=caradd] details.add:has(> form[data-k=vehicles])>summary');
  // Existing UI intentionally restores open subsections across redraw (including React-off).
  if(await inner.evaluate(e=>e.parentElement.open))await inner.click();
  ok(await inner.evaluate(e=>!e.parentElement.open),width+' vehicle subgroup closed '+(off?'fallback':'React'));
  await inner.click();
  const field=p.locator('details[data-keep=caradd] form[data-k=vehicles] input[name=name]');
  // Native details content-visibility settles on the next paint; test actual input interaction.
  await field.waitFor({state:'visible',timeout:5000});await field.fill('Синов машина');
  ok(await p.evaluate(()=>{const e=document.querySelector('details[data-keep=caradd] form[data-k=vehicles] input[name=name]');return e?.closest('details.add')?.open&&e.checkVisibility()&&e.value==='Синов машина'}),width+' vehicle form reachable '+(off?'fallback':'React'));
  await p.locator('details[data-keep=caradd]>summary').click();
  ok(await p.evaluate(()=>!document.querySelector('details[data-keep=caradd]').open),width+' native add disclosure closes '+(off?'fallback':'React'));
 }
 await p.evaluate(()=>{RPR.off=false});
 await seed('vehicles','full');
 for(const filter of ['all','rent','free','fix','off']){
  ok(await p.evaluate(key=>{
   LF.car=key;
   const read=()=>{const d=fleetRootData(carSort(),list('rentals'),list('rentals'));return JSON.stringify([CARF,d.chips,d.count,d.empty])};
   const typed=read();
   RPR.off=true;
   try{return !!RPR.listFilters&&typed===read()}finally{RPR.off=false}
  },filter),width+' fleet filter parity '+filter);
 }
 await seed('drivers','full');
 for(const filter of ['all','on','off','black']){
  ok(await p.evaluate(key=>{
   LF.drv=key;
   const read=()=>JSON.stringify([driverRootData().chips,drvSort(drvLF()).map(x=>[x.d.id,x.on,x.left,x.g])]);
   const typed=read();
   RPR.off=true;
   try{return !!RPR.listFilters&&typed===read()}finally{RPR.off=false}
  },filter),width+' driver filter and order parity '+filter);
 }
 await seed('vehicles','many');ok(await p.evaluate(()=>document.querySelectorAll('.fleet .k1s:not([data-loop])').length===38&&document.querySelectorAll('.fleet [data-loop]').length===2&&document.querySelectorAll('.rp-listing').length===30),width+' all carousel cards and 30 rows');await p.locator('[data-rp-more]').click();ok(await p.evaluate(()=>document.querySelectorAll('.rp-listing').length===38),width+' more rows');
 await p.locator('[data-lf="car:rent"]').click();ok(await p.evaluate(()=>LF.car==='rent'&&CARF.length===2),width+' actual car filter');
 await seed('vehicles','full');await p.locator('#q').fill('BYD');ok(await p.evaluate(()=>q==='BYD'&&CARF.length===1),width+' actual car search');
 await p.locator('.fleet [data-vopen="a"]').click();ok(await p.evaluate(()=>vsel==='a'),width+' open correct vehicle');
 await seed('drivers','full');await p.locator('[data-lf="drv:black"]').click();ok(await p.evaluate(()=>LF.drv==='black'&&[...document.querySelectorAll('.drv-row')].map(r=>r.dataset.drow).sort().join(',')==='b,c'),width+' actual driver filter');
 await p.locator('.dk-sw [data-dopen="b"]').click();ok(await p.evaluate(()=>dsel==='b'),width+' open correct driver');
 ok(!errs.length,width+' no page errors'+(errs.length?' '+errs.join(' | '):''));await p.close();
}
}finally{await b.close();srv.close()}console.log(n+' checks; failures '+fail);process.exit(fail?1:0)})().catch(e=>{console.error(e);srv.close();process.exit(1)});
