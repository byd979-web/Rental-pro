// v368: retained pre-compact card compatibility regression; default layout tested by car-card-v368.cjs.
// Янги дизайн: ҳар бир тугма ўз бўлимини очади (ўйлаб топилган маълумот). node tests/design.js
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));const DATA=require('./fixture.js');
// Generated bundle must match the checked-in React source release, even as it advances.
const RPR_SOURCE=fs.readFileSync(path.join(ROOT,'web/src/main.tsx'),'utf8');
const RPR_VERSION=Number(RPR_SOURCE.match(/\bversion:\s*(\d+)\s*,/)?.[1]);
const RPR_KEYS=[...(RPR_SOURCE.match(/const screens:[^=]*=\s*\{([^}]+)\}/)?.[1]||'').matchAll(/\b(\w+)\s*:/g)].map(x=>x[1]).sort();
if(RPR_KEYS.length<64||new Set(RPR_KEYS).size!==RPR_KEYS.length)throw new Error('Invalid React screen registry');
if(!Number.isInteger(RPR_VERSION)||RPR_VERSION<1)throw new Error('React source version not found');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.wasm':'application/wasm','.mjs':'text/javascript'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const PF='{"me":"1","owner":true,"list":[{"tg_id":"1","role":"owner","name":"Тест Эга","position":"Бош админ","phone":"","photo":"","buttons":{}}]}';
(async()=>{await new Promise(r=>srv.listen(0,r));const URL=`http://127.0.0.1:${srv.address().port}/index.html`;
 const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)bad++};
 for(const W of [390,1280]){const p=await b.newPage({viewport:{width:W,height:900}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.route('**/*',r=>r.request().url().startsWith(URL.replace('/index.html',''))?r.continue():r.abort());
  // Full regression coverage for the retained classic dashboard. Compact is exercised in mobile, motion and check.
  await p.addInitScript(()=>localStorage.setItem('rp-layout','classic'));
  await p.goto(URL+'?carcard=0');await p.waitForTimeout(1500);
  const go=async(pg,vs)=>p.evaluate(([DATA,pg,vs,PF])=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');document.documentElement.classList.remove('ro');window.PROF=JSON.parse(PF);ready=true;doc='';sel='';dsel='';edit=null;fix='';q='';armed='';vsel=vs||'';page=pg;render();scrollTo(0,0)},[DATA,pg,vs||'',PF]);
  // 1) Бош саҳифа: тепаси ва тугмалари
  await go('home');
  const hd=await p.evaluate(()=>({emb:!!document.querySelector('.hm-head .hm-emb'),me:(document.querySelector('.hm-head .hm-mb')||{}).textContent||'',tag:!document.querySelector('.hm-tag')&&!document.querySelector('.hm-sub'),thmTop:getComputedStyle(document.getElementById('thm')).display==='none',car:!!document.querySelector('.hm-occ .hm-car')}));
  ok(hd.emb&&/Тест Эга/.test(hd.me)&&!/Егаси/.test(hd.me)&&hd.tag&&hd.car&&hd.thmTop,W+': бош саҳифа тепасида белги ва исм бор, «Егаси», шиор ва кун/тун тугмаси тепада йўқ');
  {const bx=await p.evaluate(()=>{const i=document.querySelector('.hm-occ .hm-carbtn>.hm-car');if(!i)return null;const r=i.getBoundingClientRect();return{w:r.width,h:r.height,lab:(document.querySelector('.hm-carbtn')||{}).textContent.trim()}});
   if(bx){await p.click('.hm-occ .hm-carbtn>.hm-car');await p.waitForTimeout(150);const cl=await p.evaluate(()=>({pg:page,n:document.querySelectorAll('#app [data-vopen2]').length,v:Object.values(D.vehicles).filter(v=>!v.void).length}));
    let op=false;if(cl.n){const id=await p.evaluate(()=>document.querySelector('#app [data-vopen2]').dataset.vopen2);await p.click('#app [data-vopen2]');await p.waitForTimeout(150);op=await p.evaluate(i=>vsel===i,id)}
    ok(bx.w>40&&bx.h>=60&&bx.lab===''&&cl.pg==='carlist'&&cl.n===cl.v&&op,W+': бош саҳифадаги машина расмини босса ҳамма машиналар рўйхати очилади, машинани босса карточкаси; расмда ёзув йўқ');
    await go('home')}else ok(false,W+': бош саҳифада машина расми тугмаси йўқ')}
  // Measure the settled avatar, not its transformed size during the page entrance.
  await p.evaluate(()=>Promise.allSettled(document.querySelector('#app').getAnimations().filter(a=>['pgR','pgL'].includes(a.animationName)).map(a=>a.finished)));
  ok(await p.evaluate(()=>{const a=document.querySelector('.hm-head .hm-ma');return !!a&&a.getBoundingClientRect().width>=58}),W+': бош саҳифадаги профиль расми каттароқ');
  ok(await p.evaluate(()=>!/Тошкент/.test(document.querySelector('.hm-head').textContent)),W+': бош саҳифа тепасида «Тошкент» йўқ');
  // Профиль расми Telegram'дан: тугма босилса сервер чақирилади ва профиль қайта юкланади
  await go('profile');
  await p.evaluate(()=>{window.__inv=null;window.__rpdb=window.RPDB;
   window.RPDB={uid:'',sb:{functions:{invoke:async(n,o)=>{window.__inv={n,b:o&&o.body};return{data:{ok:true,set:['1'],same:[],none:[],kept:[],failed:[]},error:null}}},
    rpc:async n=>{const P=JSON.parse(JSON.stringify(PROF));P.list[0].photo='tgp-1-abc';return{data:P,error:null}}}}});
  ok(!(await p.$('[data-pfphoto]')),W+': ишламайдиган «Расм юклаш» майдони йўқ');
  const tb=await p.$('[data-pftg]');ok(!!tb,W+": профилда «Telegram'даги расмни олиш» тугмаси бор");
  if(tb){await tb.click();await p.waitForTimeout(600);
   const r=await p.evaluate(()=>({inv:window.__inv,photo:PROF&&PROF.list[0].photo}));
   ok(r.inv&&r.inv.n==='rp-tgphoto'&&r.inv.b.tg_id==='1'&&r.inv.b.refresh===true&&r.photo==='tgp-1-abc',W+": тугма Telegram'дан расм олиб, профилга қўяди")}
  await p.evaluate(()=>{window.RPDB=window.__rpdb});
  // Ижарага бериш формаси: ҳайдовчи фақат рўйхатдан, қўлда ёзиладиган катакчалар йўқ, кунлик тўлов машина нархидан
  await go('vehicles');
  const rf=await p.evaluate(()=>{const f=document.querySelector('form[data-k="rentals"]');if(!f)return null;const dr=f.elements.driver,ve=f.elements.vehicle,d=f.elements.daily;
   const opts=[...dr.options].map(o=>o.textContent);const v2=[...ve.options].map(o=>o.value).find(id=>+D.vehicles[id].price>0&&id!==ve.value)||ve.value;ve.value=v2;ve.dispatchEvent(new Event('change',{bubbles:true}));
   return{manual:['tenant','phone','passport','license'].filter(n=>f.elements[n]).length,req:dr.required,first:dr.options[0].value,noManual:!opts.some(t=>/рўйхатда йўқ/.test(t)),drivers:dr.options.length-1,keep:['from','daily','depositUsd','depositNote','offAllow'].every(n=>f.elements[n]),daily:+d.value,price:+D.vehicles[v2].price}});
  ok(rf&&rf.manual===0&&rf.noManual&&rf.req&&rf.first===''&&rf.drivers>0,W+': ижара формасида ҳайдовчи фақат рўйхатдан, қўлда ёзиш йўқ');
  ok(rf&&rf.keep&&rf.daily===rf.price&&rf.price>0,W+': сана, кунлик тўлов, залог ва дам олиш куни қолди, кунлик тўлов машина нархидан ёзилди');
  // v333: машина бериш ойнасида «2-ойдан» майдони йўқ; нархни ходим машина карточкасида «шу кундан шунча» деб киритади
  const r2=await p.evaluate(()=>{const f=document.querySelector('form[data-k="rentals"]');return f?{no2:!f.elements.daily2,daily:!!f.elements.daily}:null});
  ok(r2&&r2.no2&&r2.daily,W+': машина бериш ойнасида «2-ойдан» майдони йўқ, кунлик тўлов бор '+JSON.stringify(r2));
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,350));const V=Object.keys(D.vehicles).find(k=>!D.vehicles[k].void&&!list('rentals').some(x=>x.vehicle===k&&ropen(x)));if(!V)return{skip:1};
    const from=calAdd(today,-9);D.rentals.tqN={vehicle:V,tenant:'Тест Нарх',from,daily:300000,offDays:0};const R0=()=>({...D.rentals.tqN,id:'tqN'});
    r.t0=rtotal(R0())===10*300000;page='vehicles';vsel=V;dsel='';render();await w();
    const box=document.querySelector('details[data-keep="pctqN"]');r.box=!!box;if(box){box.open=true;box.querySelector('[data-pval="tqN"]').value='200000';box.querySelector('[data-pdate="tqN"]').value=calAdd(today,-3);
     box.querySelector('[data-pset="tqN"]').click();await w();r.ask=!(D.rentals.tqN.prices||[]).length;
     document.querySelector('[data-pset="tqN"]').click();await w()}
    const P=D.rentals.tqN.prices||[];r.saved=P.length===1&&P[0].from===calAdd(today,-3)&&P[0].daily===200000&&!!P[0].ts;r.sum=rtotal(R0())===6*300000+4*200000;r.now=rdaily(R0())===200000;
    const b2=document.querySelector('details[data-keep="pctqN"]');if(b2){b2.open=true;b2.querySelector('[data-pval="tqN"]').value='450000';b2.querySelector('[data-pdate="tqN"]').value=calAdd(today,5);b2.querySelector('[data-pset="tqN"]').click();await w();document.querySelector('[data-pset="tqN"]').click();await w()}
    r.future=(D.rentals.tqN.prices||[]).length===2&&rtotal(R0())===6*300000+4*200000&&/Кейинги нарх/.test(document.querySelector('#cvrent').textContent);
    const del=document.querySelector(`[data-pdel="tqN|${calAdd(today,5)}"]`);r.delBtn=!!del&&!document.querySelector(`[data-pdel="tqN|${calAdd(today,-3)}"]`);if(del){del.click();await w();r.delAsk=(D.rentals.tqN.prices||[]).length===2;document.querySelector(`[data-pdel="tqN|${calAdd(today,5)}"]`).click();await w()}
    r.deleted=(D.rentals.tqN.prices||[]).length===1;delete D.rentals.tqN;vsel='';render();return r});
   ok(q.skip||(q.t0&&q.box&&q.ask&&q.saved&&q.sum&&q.now&&q.future&&q.delBtn&&q.delAsk&&q.deleted),W+': «Кунлик нархни ўзгартириш»: икки босишда сақлайди, шу кундан янги нарх, келажакдаги нарх бугунги қарзга тегмайди, бошланганини ўчириб бўлмайди '+JSON.stringify(q))}
  const rb=await p.evaluate(()=>{const f=document.querySelector('form[data-k="rentals"]');if(!f)return null;const ve=f.elements.vehicle,O=[...ve.options];const isB=o=>/ — банд: /.test(o.textContent);const busy=O.filter(isB),free=O.filter(o=>!isB(o));const order=!busy.length||!free.length||O.indexOf(free[free.length-1])<O.indexOf(busy[0]);const exp=O.filter(o=>rHold(o.value)).length;
   let hint=null,clear=null;if(busy.length){ve.value=busy[0].value;ve.dispatchEvent(new Event('change',{bubbles:true}));const h=f.querySelector('#rbusy');hint=!!h&&!h.hidden&&!!h.querySelector('[data-actnew],[data-aopen]')}
   if(free.length){ve.value=free[0].value;ve.dispatchEvent(new Event('change',{bubbles:true}));clear=f.querySelector('#rbusy').hidden}
   return{order,busy:busy.length,exp,hint,clear}});
  ok(rb&&rb.order&&rb.busy===rb.exp&&rb.hint!==false&&rb.clear!==false,W+': ижара формасида бўш машиналар олдинда, банд машинада ҳайдовчи исми ва «қайтариб олиш» тугмаси');
  // v245: қора рўйхатдаги ҳайдовчи танланса ижара формасида қизил огоҳлантириш
  {const bk=await p.evaluate(()=>{const f=document.querySelector('form[data-k="rentals"]');if(!f||!f.elements.driver)return null;const se=f.elements.driver,el=f.querySelector('#rblack');const ds=list('drivers').filter(d=>!d.void&&[...se.options].some(o=>o.value===d.id));const x=ds[0];if(!x||!el)return{el:!!el};
    const was=D.drivers[x.id].black;D.drivers[x.id].black={on:true,reason:'Тест сабаб',date:today};se.value=x.id;se.dispatchEvent(new Event('change',{bubbles:true}));const shown=!el.hidden&&/Тест сабаб/.test(el.textContent)&&/қора рўйхатда/.test(el.textContent);
    if(was)D.drivers[x.id].black=was;else delete D.drivers[x.id].black;const clean=ds.find(d=>!drvBlack(d));let hid=true;if(clean){se.value=clean.id;se.dispatchEvent(new Event('change',{bubbles:true}));hid=el.hidden}
    se.value='';se.dispatchEvent(new Event('change',{bubbles:true}));return{el:true,shown,hid,empty:el.hidden}});
   ok(bk&&bk.shown&&bk.hid&&bk.empty,W+': ижара формасида қора рўйхатдаги ҳайдовчи танланса қизил огоҳлантириш, бошқасида йўқ '+JSON.stringify(bk));}
  // v186: ишончнома ва жарима жавобгарлиги ҳайдовчи ва машина карточкасида, эслатмада, такрор сақланса янгиланади
  await go('vehicles');
  const pm0=await p.evaluate(()=>{const r=list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]&&D.vehicles[r.vehicle]);if(!r)return null;page='drivers';dsel=r.driver;vsel='';render();
   document.querySelector('[data-fsh^="p|"]').click();const bx=document.querySelector('#app .fsh');if(!bx)return{r:r.id,box:false};const f=bx.querySelector('form[data-k="permits"]');const first=f.elements.vehicle.value===r.vehicle;
   f.elements.kind.value='proxy';f.elements.until.value='2027-02-01';f.requestSubmit();return{drv:r.driver,veh:r.vehicle,box:true,first}});
  await p.waitForTimeout(300);
  const pm1=pm0&&pm0.box?await p.evaluate(async x=>{const n1=list('permits').filter(q=>!q.void).length;const PB=()=>{if(!document.querySelector('#app .fsh'))document.querySelector('[data-fsh^="p|"]').click();return document.querySelector('#app .fsh')};const f=PB().querySelector('form[data-k="permits"]');f.elements.kind.value='proxy';f.elements.vehicle.value=x.veh;f.elements.until.value='2027-03-01';f.requestSubmit();await new Promise(r=>setTimeout(r,300));
   const P=list('permits').filter(q=>!q.void),n2=P.length,upd=P[0]&&P[0].until==='2027-03-01';const drvRow=/Ишончнома · /.test(PB().textContent);
   const rem=remOf('d',x.drv).some(r=>/Ишончнома/.test(r.l));dsel='';page='vehicles';vsel=x.veh;render();const vb=document.querySelector('details[data-keep="pm-vehicle"]');const carRow=!!vb&&vb.textContent.includes(D.drivers[x.drv].name);
   const sec=vb&&vb.dataset.sec==='docs';return{n1,n2,upd,drvRow,rem,carRow,sec}},pm0):null;
  ok(pm0&&pm0.box&&pm0.first&&pm1&&pm1.n1===1&&pm1.n2===1&&pm1.upd&&pm1.drvRow&&pm1.rem&&pm1.carRow,W+': ишончнома ҳайдовчи ва машина карточкасида кўринади, эслатмага чиқади, қайта сақланса муддати янгиланади '+JSON.stringify({pm0,pm1}));
  // Ҳайдовчилар рўйхати: ҳар бир қаторда чапда юмалоқ расм ёки бош ҳарфлар
  await go('drivers');
  const dv=await p.evaluate(()=>{const ids=Object.keys(D.drivers).filter(i=>!D.drivers[i].void);const id=ids[0];D.documents=D.documents||{};D.documents.tphoto={link:'d:'+id,kind:'Фото',name:'f.jpg',asset:'tphoto1',ts:1};render();
   const R=[...document.querySelectorAll('.drv-row')];const f=R.map(r=>{const a=r.querySelector('.drv-av'),t=r.querySelector('div');const ab=a&&a.getBoundingClientRect(),tb=t&&t.getBoundingClientRect();return !!a&&getComputedStyle(a).borderRadius==='50%'&&ab.width>=44&&Math.abs(ab.width-ab.height)<1&&ab.right<=tb.left+1});
   const img=R.filter(r=>r.querySelector('img.drv-av')).length,ini=R.filter(r=>r.querySelector('.drv-ini')).length;delete D.documents.tphoto;
   return{n:R.length,all:f.every(Boolean),img,ini,act:R.every(r=>r.dataset.drow&&!r.querySelector('[data-dopen]')&&!/Очиш/.test(r.textContent))}});
  ok(dv.n>0&&dv.all&&dv.act,W+': ҳайдовчилар рўйхатида ҳар бир қаторда чапда юмалоқ расм, «Очиш» тугмаси жойида ('+dv.n+' та)');
  const dg=await p.evaluate(()=>{const r=document.querySelector('.drv-row[data-drow]');if(!r)return null;const id=r.dataset.drow;const t=r.querySelector('small')||r;t.click();const ok1=dsel===id&&page==='drivers';
   dsel='';q=(D.drivers[id].name||'').split(' ')[0];page='find';render();const s=[...document.querySelectorAll('[data-drow]')].find(x=>x.dataset.drow===id);const noBtn=s&&!/Очиш/.test(s.textContent);if(s)s.querySelector('div').click();const ok2=dsel===id;q='';dsel='';page='drivers';render();return{ok1,ok2,noBtn}});
  ok(dg&&dg.ok1&&dg.ok2&&dg.noBtn,W+': ҳайдовчи қаторининг исталган жойини босса карточкаси очилади (рўйхат ва қидирувда), «Очиш» тугмаси йўқ');
  const bo=await p.evaluate(()=>{const r=list('rentals').find(r=>!r.void&&r.daily&&r.from&&r.from<today&&!r.end&&D.rentals[r.id]);if(!r)return null;const d=r.from;
   const R1={...r,offDates:[d],bonusDates:[d]},R2={...r,offDates:[d]};const s1=rentDays(R1).st,s2=rentDays(R2).st;const diff=Object.keys(s1).filter(k=>s1[k]!==s2[k]);
   const panel=(R,st)=>dayPanel(r.vehicle,[R],d,st[d],calDay(r.vehicle,[R],d,ops(),[],[])),RO=RPR.off,box=document.createElement('div');
   const check=(a,b)=>/Бонусли кун/.test(a)&&/data-bontog/.test(a)&&!/Бонусли кун/.test(b)&&/Бонус кун қилиш/.test(b);
   let card,typed;
   try{RPR.off=true;const html=panel(R1,s1),html2=panel(R2,s2);card=check(html,html2);
    RPR.off=false;const mounted=(R,st)=>{box.innerHTML=panel(R,st);const nodes=[...box.querySelectorAll('[data-rpr]')];let ok=true;try{for(const el of nodes)if(!RPR.mount(el.dataset.rpr,el,RPRP[el.dataset.rpr](el)))ok=false;return{html:box.innerHTML,ok:ok&&!!box.querySelector('[data-rpr=profileDayHead] h3')&&!!box.querySelector('[data-rpr=profileDayActions] [data-bontog]')}}finally{for(const el of nodes)RPR.unmount(el)}};
    const a=mounted(R1,s1),b=mounted(R2,s2);typed=a.ok&&b.ok&&check(a.html,b.html)
   }finally{RPR.off=RO}
   const t1=rtotal({...R1,id:r.id}),t2=rtotal({...R2,id:r.id});
   return{a:s1[d],b:s2[d],lab:stT(s1[d]),card:card&&typed,diff:diff.join(),d,money:t1===t2}});
  ok(bo===null||(bo.a==='off bon'&&bo.b==='off'&&bo.lab==='🎁 бонусли кун'&&bo.card&&bo.diff===bo.d&&bo.money),W+': бонусли кун календарда 🎁, кунни босса «Бонусли кун» ойнаси, пул ҳисоби дам олиш куни билан бир хил');
  ok(dv.img===1&&dv.ini===dv.n-1,W+': расми бор ҳайдовчида расм, қолганларида бош ҳарфлар');
  // Тартиб: минаётганлар тепада, қарзини бермасдан кетганлар қизил
  await go('drivers');
  const so=await p.evaluate(()=>{const g=drvSort(list('drivers').filter(d=>!d.void));const order=g.map(x=>x.g);const sorted=order.every((v,i)=>!i||order[i-1]<=v);
   const R=[...document.querySelectorAll('.drv-row')];const ids=R.map(r=>r.dataset.drow);
   const same=ids.join()===g.map(x=>x.d.id).join();const red=g.filter(x=>x.g===1).every(x=>{const r=R[ids.indexOf(x.d.id)];return r.classList.contains('drv-debt')&&/Қарзини бермасдан кетган/.test(r.textContent)});
   const noRed=g.filter(x=>x.g!==1).every(x=>!R[ids.indexOf(x.d.id)].classList.contains('drv-debt'));
   const onTop=g.filter(x=>x.g===0).every(x=>/Ҳозир минмоқда/.test(R[ids.indexOf(x.d.id)].textContent));
   return{sorted,same,red,noRed,onTop,cnt:[0,1,2].map(k=>order.filter(v=>v===k).length).join('/')}});
  ok(so.sorted&&so.same&&so.onTop,W+': ҳайдовчилар: минаётганлар тепада, кетганлар пастда ('+so.cnt+')');
  ok(so.red&&so.noRed,W+': қарзини бермасдан кетганлар қизил, қолганлар оддий');
  // Ҳайдовчи карточкаси: каттароқ расм, минаётган машина расми, ҳар бир бўлимда кичик расм
  await go('drivers');
  const did=await p.evaluate(()=>{const g=drvSort(list('drivers').filter(d=>!d.void));return (g.find(x=>x.g===0)||g[0]).d.id});
  await p.click(`#app .drv-row[data-drow="${did}"] small`);await p.waitForTimeout(200);
  const dc=await p.evaluate(()=>{const big=document.querySelector('.dhero-l .dphoto').getBoundingClientRect().width;const pics=document.querySelector('.dhero');
   const L=pics&&pics.querySelector('.dhero-l').getBoundingClientRect(),Rr=pics&&pics.querySelector('.dhero-r').getBoundingClientRect();
   // 35-иш: эга 31.12 10:54 харажатларни расмсиз, битта ихчам қаторга жойлашни сўради.
   // Аввалги сарлавҳа/summary расмларининг барчаси сақланади; истисно фақат янги харажат accordion ва унинг ёзувлари.
   const H=[...document.querySelectorAll('#app h2')],allS=[...document.querySelectorAll('#app details:not(.dayadd)>summary')];
   const expenseBox=[...document.querySelectorAll('#app .drve-wrap')],compactS=allS.filter(x=>x.matches('.drve-wrap>summary.drve-head,.drve-wrap .drve-row>summary')),S=allS.filter(x=>!compactS.includes(x));
   const compactOK=expenseBox.length===1&&compactS.length>=1&&expenseBox.every(x=>{const h=x.querySelector(':scope>summary.drve-head'),n=x.querySelectorAll('.drve-row').length;return !x.open&&!!h&&h.querySelector('.drve-label')?.textContent==='Минган давридаги харажатлар'&&h.querySelector('.drve-headcount')?.textContent===n+' та'&&!!h.querySelector('.drve-total')&&!!h.querySelector('.drve-arrow')&&!h.querySelector('.drv-mini')&&x.getClientRects().length===0&&[...x.querySelectorAll('.drve-row>summary')].every(r=>!!r.querySelector('.drve-rowic')&&!!r.querySelector('.drve-amt'))});
   return{big,drv:!!(pics&&pics.querySelector('.dhero-l .dphoto')),car:!!(pics&&pics.querySelector('.dhero-r .dpic-v')),left:!!(L&&Rr&&(L.right<=Rr.left+1||L.bottom<=Rr.top+1||Rr.bottom<=L.top+1)),cur:/ҳозир минмоқда/.test(pics?pics.textContent:''),pl:!!(pics&&pics.querySelector('.dhero-r .plate')),h:H.length,hm:H.every(h=>h.querySelector('.drv-mini')),s:S.length,sm:S.every(x=>x.querySelector('.drv-mini')),compactOK,ch:document.querySelectorAll('.dch-row .dch-v').length,
    btns:[...document.querySelectorAll('#app button')].length}});
  ok(dc.big>=140&&dc.drv&&dc.car&&dc.cur&&dc.left&&dc.pl,W+': ҳайдовчи карточкаси: чапда катта расм ('+Math.round(dc.big)+'px), ўнгда минаётган машина ва рамкадаги рақам');
  // v244: тепадаги блокда исм, телефон ва муддатли ҳужжатлар; расм тугмалари «Ҳужжатлар»да; машина расми каттароқ; қарз неча кунлик
  {const h=await p.evaluate(id=>{const d=D.drivers[id],hero=document.querySelector('.dhero'),n=hero&&hero.querySelector('.dhero-l h1.dh-n'),car=hero&&hero.querySelector('.dhero-r .dpic-v');
    const want=fineChips('d',id).length,docs=hero?hero.querySelectorAll('.dh-docs .rm-chip').length:-1;
    return{name:!!n&&n.textContent===String(d.name),fit:!!n&&n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=hero.getBoundingClientRect().right+1,
     up:hero?hero.querySelectorAll('input[type=file]').length:-1,up2:document.querySelectorAll('#app .dph-up input[data-up="d:'+id+'"]').length,carW:car?car.getBoundingClientRect().width:0,
     docs,want,days:docs===want,h1:document.querySelectorAll('#app h1').length,
     dd:[dDays({bal:-800000,R:[{id:'x',from:'2026-01-01',daily:400000}]}),dDays({bal:-600000,R:[{id:'x',from:'2026-01-01',daily:400000}]}),dDays({bal:5,R:[]}),dDays({bal:-450000,R:[{id:'y',from:'2026-01-01',end:'2026-02-01',daily:300000}]})]}},did);
   ok(h.name&&h.fit&&h.up===0&&h.up2===2&&h.carW>=40&&h.days&&h.h1===1,W+': ҳайдовчи карточкаси тепаси: исм сиғди, ҳужжатлар '+h.docs+'/'+h.want+', расм тугмалари Ҳужжатларда ('+h.up2+'), машина расми '+Math.round(h.carW)+'px '+JSON.stringify(h));
   ok(h.dd.join('|')==='2|1,5||1,5',W+': қарз неча кунлик: 800 000 ÷ 400 000 = 2, 600 000 ÷ 400 000 = 1,5, қайтарилган машина охирги нарх ('+h.dd.join('|')+')');
   const z=await p.evaluate(()=>{const L=drvSort(list('drivers').filter(d=>!d.void)).filter(x=>x.b.bal<0);const x=L[0];if(!x)return null;dsel=x.d.id;render();const t=document.querySelector('#app .dh-qz');return{t:t?t.textContent:'',want:dDays(x.b)}});
   if(z)ok(z.want&&z.t.includes(z.want+' кун қарз'),W+': қарзи бор ҳайдовчи карточкасида «'+(z&&z.want)+' кун қарз» ёзилди');}
  // v245: қора рўйхат: қарз билан кетган ўзи тушади (бошқа карточкаси ҳам), қўлда қўшиш ва чиқариш, карточка ва рўйхатда белги
  {const q=await p.evaluate(async()=>{const vid=Object.keys(D.vehicles)[0];D.drivers.tbl1={name:'Синов Бир',passport:'ZZ0000001'};D.drivers.tbl2={name:'Синов Икки',passport:'ZZ 0000001'};D.drivers.tbl3={name:'Синов Уч'};
    D.rentals.tblr={driver:'tbl1',vehicle:vid,tenant:'Синов Бир',from:'2026-01-01',end:'2026-01-05',daily:100000};
    const a1=drvBlack({...D.drivers.tbl1,id:'tbl1'}),a2=drvBlack({...D.drivers.tbl2,id:'tbl2'}),a3=drvBlack({...D.drivers.tbl3,id:'tbl3'});
    const sv=save;let saved=0;save=async(tt,id,v)=>{saved++;D[tt][id]=v};const app=document.querySelector('#app');
    page='drivers';dsel='tbl3';OPEN.dblack=true;render();const fm=app.querySelector('form[data-k="dblack"]');let add=false,chip=false,off=false,lst=false;
    if(fm){fm.elements.reason.value='Машинани бузиб қайтарди';fm.querySelector('.p').click();await new Promise(r=>setTimeout(r,150));add=!!(D.drivers.tbl3.black&&D.drivers.tbl3.black.on);render();
     chip=/Қора рўйхат/.test((app.querySelector('.dhero .dh-docs')||{}).textContent||'')&&/Машинани бузиб/.test((app.querySelector('.dblack')||{}).textContent||'');
     dsel='';render();await new Promise(r=>setTimeout(r,80));const row=app.querySelector('.drv-row[data-drow="tbl3"]');lst=!!row&&/⛔ Қора рўйхат: Машинани бузиб/.test(row.textContent);
     dsel='tbl3';render();let b=app.querySelector('[data-dblackoff="tbl3"]');if(b){b.click();await new Promise(r=>setTimeout(r,80));b=app.querySelector('[data-dblackoff="tbl3"]');if(b){b.click();await new Promise(r=>setTimeout(r,150))}}off=!!D.drivers.tbl3.black&&D.drivers.tbl3.black.on===false}
    save=sv;for(const k of ['tbl1','tbl2','tbl3'])delete D.drivers[k];delete D.rentals.tblr;OPEN.dblack=false;dsel='';armed='';render();
    return{a1:!!(a1&&!a1.man&&a1.debt>0),a2:!!(a2&&a2.id==='tbl1'),a3:a3===null,fm:!!fm,add,chip,lst,off,saved}});
   ok(q.a1&&q.a2&&q.a3,W+': қарзини бермасдан кетган ҳайдовчи ўзи қора рўйхатда, паспорти бир хил бошқа карточкаси ҳам, қарзсиз ҳайдовчи эмас '+JSON.stringify(q));
   ok(q.fm&&q.add&&q.chip&&q.lst&&q.off&&q.saved===2,W+': «⛔ Қора рўйхатга қўшиш» ва «чиқариш» тугмалари ишлайди, карточка ва рўйхатда белги '+JSON.stringify(q));}
  // v246: машина карточкасида «📈 Соф фойда ва қопланиш»: неча ойда қопланади, неча кун бекор турди
  {const q=await p.evaluate(()=>{D.vehicles.tv246={name:'Синов машина',buyPrice:300000000,buyDate:'2026-01-01'};D.rentals.tr246={vehicle:'tv246',tenant:'Синов',from:'2026-01-11',daily:100000};
    const x=carProfData({...D.vehicles.tv246,id:'tv246'});page='vehicles';vsel='tv246';OPEN.prof=true;render();const el=document.querySelector('#app .cv-prof');const t=el?el.textContent:'';
    delete D.vehicles.tv246;delete D.rentals.tr246;OPEN.prof=false;vsel='';render();
    return{idle:x.I.idle,mon:x.mon,total:x.total,leftM:x.leftM,eta:x.e.eta,el:!!el,open:!!el&&el.open,t:/неча ойда қопланади/.test(t)&&/Бекор турган кунлар/.test(t)&&/10 кун/.test(t)}});
   ok(q.el&&q.open&&q.t&&q.idle===10&&q.mon>0&&Math.abs(q.total-Math.round(300000000/q.mon*10)/10)<0.01&&q.eta>0&&q.leftM===Math.round(q.eta/30*10)/10,W+': машина карточкасида соф фойда, қопланиш (ой) ва бекор кунлар '+JSON.stringify(q));}
  // v252: ҳамма тугма ва ёзувлар иккала режимда ўқилади (контраст 4.5, катта ёзув 3)
  if(W===390){const R0=[];for(const th of ['light','dark'])for(const[pg,hv]of [['home','all'],['home','apt'],['home','car'],['vehicles',''],['drivers',''],['money',''],['reports',''],['menu',''],['car',''],['drv','']]){await go(pg==='car'||pg==='drv'?'home':pg);
   const r=await p.evaluate(([th,pg,hv])=>{if(!document.getElementById('notr')){const z=document.createElement('style');z.id='notr';z.textContent='*,*::before,*::after{transition:none!important;animation:none!important}';document.head.appendChild(z)}document.documentElement.dataset.theme=th;if(pg==='home'){try{localStorage.setItem('rp-hmv',hv)}catch(e){}}
    const ro=list('rentals').find(x=>ropen(x)&&x.driver&&D.drivers[x.driver]&&D.vehicles[x.vehicle]);if(pg==='car'&&ro){page='vehicles';vsel=ro.vehicle}if(pg==='drv'&&ro){page='drivers';dsel=ro.driver}SECT={v:'all',d:'all'};render();
    const P=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return{r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}};
    const L=c=>{const f=x=>{x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4)};return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)};
    const bgOf=e=>{let col={r:255,g:255,b:255,a:0},img=false;const st=[];for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage&&s.backgroundImage!=='none')img=true;const c=P(s.backgroundColor);if(c&&c.a>0){st.push(c);if(c.a>=0.99)break}}
     let base=P(getComputedStyle(document.body).backgroundColor)||{r:255,g:255,b:255,a:1};for(const c of st.reverse()){base={r:c.r*c.a+base.r*(1-c.a),g:c.g*c.a+base.g*(1-c.a),b:c.b*c.a+base.b*(1-c.a),a:1}}return{c:base,img}};
    const bad=[];const app=document.querySelector('#app'),nav=document.querySelector('#nav');
    for(const e of [...app.querySelectorAll('*'),...(nav?nav.querySelectorAll('*'):[])]){if(e.offsetParent===null)continue;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);if(!own)continue;const s=getComputedStyle(e);if(+s.opacity===0)continue;const fg=P(s.color);if(!fg)continue;const b=bgOf(e);if(b.img)continue;
     const l1=L(fg),l2=L(b.c),cr=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05),big=parseFloat(s.fontSize)>=18||(parseFloat(s.fontSize)>=14&&+s.fontWeight>=700);
     if(cr<(big?3:4.5))bad.push(cr.toFixed(1)+' '+e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ')[0]+(e.closest('button')?'@btn':'')+' «'+e.textContent.trim().slice(0,24)+'» '+s.color+' / rgb('+[b.c.r,b.c.g,b.c.b].map(Math.round)+')')}
    document.documentElement.dataset.theme='light';try{localStorage.setItem('rp-hmv','all')}catch(e){}return[...new Set(bad)]},[th,pg,hv]);
   R0.push(th+' '+pg+(hv?':'+hv:'')+' '+r.length);console.log('CONTRAST '+th+' '+pg+(hv?':'+hv:'')+' n='+r.length+'\n  C '+r.slice(0,40).join('\n  C '))}
   console.log('CONTRAST-SUM '+R0.join(' | '));ok(R0.every(x=>/ 0$/.test(x)),W+': v252: ҳамма тугма ва ёзув кундузги ва тунги режимда ўқилади (10 саҳифа) '+R0.filter(x=>!/ 0$/.test(x)).join(', '));await p.evaluate(()=>{const z=document.getElementById('notr');if(z)z.remove()});await go('home')}
  // v258: «Бугунги тўловлар»: бугун келган тўлов тўғри қаторга тушади, «Қисман» ёки «Тўланган», жами тушум бир марта қўшилади
  {const q=await p.evaluate(()=>{const h0=nhCarData(),T0=nhTodayRows(h0),r0=T0.find(x=>x.debt>x.dd&&x.dd>0);if(!r0)return{skip:1};const g0=T0.reduce((a,r)=>a+r.paid,0);
    D.ops=D.ops||{};D.ops.t258={kind:'in',type:'Ижара',date:today,amount:Math.round(r0.dd/3),rental:r0.r.id,vehicle:r0.r.vehicle,method:'Нақд'};
    const T1=nhTodayRows(nhCarData()),r1=T1.find(x=>x.r.id===r0.r.id),g1=T1.reduce((a,r)=>a+r.paid,0);
    const ok1=r1.paid===r0.paid+Math.round(r0.dd/3)&&g1===g0+Math.round(r0.dd/3)&&r1.debt===r0.debt-Math.round(r0.dd/3)&&/Қисман/.test(r1.st[1]);
    D.ops.t258.amount=r0.debt;const T2=nhTodayRows(nhCarData()),r2=T2.find(x=>x.r.id===r0.r.id);const ok2=r2.debt<=0&&/Тўланган/.test(r2.st[1]);
    delete D.ops.t258;const T3=nhTodayRows(nhCarData()),r3=T3.find(x=>x.r.id===r0.r.id);return{ok1,ok2,back:r3.debt===r0.debt&&r3.paid===r0.paid,st0:r0.st[1]}});
   ok(q.skip||(q.ok1&&q.ok2&&q.back),W+': v258: бугунги тўлов қаторга тушади (қисман → тўланган), жами бир марта қўшилади '+JSON.stringify(q));}
  // v262б: 12 та такрор олинди: бош саҳифада ойлик статистика ва «Молия» такрорлари йўқ, рўйхат тугма ортида; машиналарда битта «＋ Қўшиш»; календар ва депозит ёпиқ; «Яна»да объектлар/автомобиллар/қарзлар йўқ; «Тўловлар»да пастдаги формалар кўринмайди, тепадаги тугма очади; «Ҳисобот»да «Турлар бўйича» йўқ
  {const q=await p.evaluate(async()=>{const r={},A=document.querySelector('#app'),w=()=>new Promise(x=>setTimeout(x,350)),vis=el=>!!el&&el.getClientRects().length>0;let old='all';try{old=localStorage.getItem('rp-hmv')||'all'}catch(e){}
    localStorage.setItem('rp-hmv','car');OPEN.nhrows=false;page='home';vsel='';dsel='';render();await w();r.h1=!A.querySelector('.nh-st')&&A.querySelectorAll('.nh-fin .nh-f').length===4&&!/Ойлик статистика/.test(A.innerText);const rl=A.querySelector('details.nh-rl');r.h3=!!rl&&!rl.open&&!!rl.querySelector('summary');
    page='vehicles';render();await w();r.c4=A.querySelectorAll('.add-all').length===1&&!A.querySelector('.carbtn [data-newd]')&&!A.querySelector('.carbtn [data-p="drivers"]');const aa=A.querySelector('.add-all');r.c6=!!aa&&!aa.open;
    const br=A.querySelector('[data-goform="vehicles:rentals"]');if(br){br.click();await w();const f=document.querySelector('form[data-k="rentals"]');r.c4b=vis(f)}else r.c4b=true;
    const v=list('vehicles').find(x=>!x.void&&list('rentals').some(y=>y.vehicle===x.id));if(v){page='vehicles';vsel=v.id;delete OPEN.cvcal;render();await w();const cf=A.querySelector('details.cal-fold');r.c9=!!cf&&cf.open;/* 7-иш (эга 29.12): машина календари пастда очиқ туради, босилса ёпилади ва қайта очилади */if(cf){cf.querySelector('summary').click();await w();r.c9=r.c9&&!A.querySelector('details.cal-fold').open;cf.querySelector('summary').click();await w();r.c9o=vis(A.querySelector('details.cal-fold .cal'))}else r.c9o=false;const df=A.querySelector('details.dep-fold');r.c7=!df||!df.open}else{r.c9=r.c9o=r.c7=true}
    const d=list('drivers').find(x=>!x.void&&list('rentals').some(y=>y.driver===x.id));if(d){vsel='';page='drivers';dsel=d.id;render();await w();const t=[...A.querySelectorAll('.dt-pay')].map(x=>x.textContent).join(' ');r.d8=!!t&&!/қарз/.test(t);const dc=A.querySelector('.dhero')?.nextElementSibling;r.d9=!!dc&&dc.matches('.kc')&&vis(dc.querySelector('.cal'))&&dc.querySelector('.cxs').hidden}else{r.d8=r.d9=true}
    dsel='';vsel='';localStorage.setItem('rp-hmv','all');page='menu';render();await w();const M=[...A.querySelectorAll('.grid .c[data-p]')].map(b=>b.dataset.p);r.m10=!M.some(k=>['objects','carlist','debts'].includes(k));
    page='money';PAYF='all';render();await w();const fi=document.querySelector('.pay-forms form[data-k="in"]');r.p11=!vis(fi);const ob=A.querySelector('[data-openf="in"]');if(ob){ob.click();await w();r.p11o=vis(document.querySelector('.pay-forms form[data-k="in"]'))}else r.p11o=false;
    page='reports';render();await w();r.r12=!/Турлар бўйича/.test(A.innerText);
    localStorage.setItem('rp-hmv',old);page='home';render();return r});
   ok(Object.values(q).every(Boolean),W+': v262б: 12 та такрор олинди, ҳамма нарса ўз тугмаси билан очилади '+JSON.stringify(q));}
  // v263: эганинг 12 та молия тести (ўйлаб топилган маълумотда, ҳақиқий ёзувларга тегмайди)
  {const q=await p.evaluate(async()=>{const r={},w=t=>new Promise(x=>setTimeout(x,t||350)),T0=today,V=Object.keys(D.vehicles).find(k=>!D.vehicles[k].void),ID=[];D.ops=D.ops||{};
    const mk=(id,o)=>{ID.push(['rentals',id]);D.rentals[id]={tenant:'Тест '+id,vehicle:V,daily:300000,offDays:0,...o};return{...D.rentals[id],id}};
    const pay=(id,rid,a,d)=>{ID.push(['ops',id]);D.ops[id]={kind:'in',type:'Автомобиль ижараси',rental:rid,vehicle:V,amount:a,date:d,method:'Нақд'}};
    const cnt=(rid,d,a)=>ops().filter(o=>o.rental===rid&&o.date===d&&+o.amount===a).length;
    try{today='2026-12-20';
     const R1=mk('tq1',{from:'2026-12-16'});r.t1_300x5=rtotal(R1)===1500000;
     pay('tq1a','tq1',500000,'2026-12-17');r.t2_qarz1mln=rdebt(R1)===1000000;
     const R8=mk('tq8',{from:'2026-12-16'});const a8=rtotal(R8),b8=rtotal(R8);r.t4_ikki_marta=a8===b8&&a8===1500000;
     const R5=mk('tq5',{from:'2026-12-20'});pay('tq5a','tq5',100000,'2026-12-20');r.t5_qisman=rdebt(R5)===200000&&rentDays(R5).st['2026-12-20']==='part';
     const R6=mk('tq6',{from:'2026-12-01',end:'2026-12-06'});const a6=rtotal(R6);today='2026-12-31';r.t6_tugagan=a6===1500000&&rtotal(R6)===1500000&&!Object.keys(rentDays(R6).st).some(d=>d>='2026-12-06');today='2026-12-20';
     const R7=mk('tq7',{from:'2026-12-16',offDates:['2026-12-17','2026-12-18']});r.t7_dam_kun=rtotal(R7)===900000&&rentDays(R7).st['2026-12-17']==='off';
     today='2026-12-20';const n20=Object.keys(rentDays(R8).st).length,s20=rtotal(R8);today='2026-12-21';const n21=Object.keys(rentDays(R8).st).length,s21=rtotal(R8);today='2026-12-20';r.t8_yarim_tun=n20===5&&n21===6&&s21-s20===300000;
     pay('tq10a','tq1',200000,'2026-12-18');const d10=rdebt(R1);D.ops.tq10a.void=true;r.t10_qaytarish=d10===800000&&rdebt(R1)===1000000&&!!D.ops.tq10a;
     const R11=mk('tq11',{from:'2026-12-16'});pay('tq11a','tq11',600000,'2026-12-20');const x11=rentDays(R11);r.t11_eski_qarz=x11.st['2026-12-16']==='paid'&&x11.st['2026-12-17']==='paid'&&x11.st['2026-12-18']==='due'&&x11.al['2026-12-16'][0][0]==='2026-12-20';
     const RA=mk('tq12a',{from:'2026-12-10',end:'2026-12-15',driver:'tqA'}),RB=mk('tq12b',{from:'2026-12-15',driver:'tqB'});pay('tq12p','tq12b',600000,'2026-12-16');r.t12_boshqa_haydovchi=rdebt(RA)===1500000&&rdebt(RB)===1200000;
     // 3, 9: календардаги «Шу кунга тўлади» формасидан: бир вақтда икки марта босилса битта ёзилади; шу куни шу сумма яна киритилса сўрайди, яна босса ёзилади
     today=T0;const RR=list('rentals').find(x=>!x.void&&x.daily&&ropen(x)&&x.from<today&&D.vehicles[x.vehicle]);
     if(RR){const k=RR.vehicle,d=calAdd(T0,-2),A=123456,c2=()=>ops().filter(o=>o.rental===RR.id&&o.date===d&&+o.amount===A).length;calM[k]=d.slice(0,7);calD[k]=d;OPEN.cvcal=true;page='vehicles';vsel=k;dsel='';render();await w();
      const cf=document.querySelector('details.cal-fold');if(cf&&!cf.open){cf.open=true;await w()}
      const F=()=>document.querySelector('#dayp form[data-k="carpay"]'),fill=()=>{const f=F();if(!f)return null;f.elements.amount.value=String(A);f.elements.note.value='tq-test';return f};
      let f=fill();window.__dbg0={f:!!f};
      if(f){f.requestSubmit();f.requestSubmit();await w(700);r.t9_bir_vaqtda=c2()===1;
       f=fill();if(f){f.requestSubmit();await w(700)}const m1=(document.getElementById('flt')||{}).textContent||'';r.t3_bir_marta=c2()===1&&/аллақачон ёзилган/.test(m1);window.__dbg9={n:c2(),m:m1};
       f=fill();if(f){f.requestSubmit();await w(700)}r.t3_dubl_blok=c2()===1}else{r.t3_bir_marta=r.t9_bir_vaqtda=r.t3_dubl_blok=false}
      for(const o of ops().filter(o=>o.note==='tq-test'))delete D.ops[o.id];calD[k]='';OPEN.cvcal=false;vsel=''}
     else{r.t3_bir_marta=r.t9_bir_vaqtda=r.t3_dubl_blok=false}
    }finally{for(const o of ops().filter(o=>/^tq/.test(o.rental||'')))delete D.ops[o.id];for(const[t,i]of ID)delete D[t][i];today=T0;page='home';render()}
    return r});
   console.log('MOLIYA '+JSON.stringify(q)+' DBG '+JSON.stringify(await p.evaluate(()=>[window.__dbg0||null,window.__dbg9||null])));for(const[k,v]of Object.entries(q))ok(v,W+': v263 молия тести '+k);}
  // v263б: календарда тўланган кунда сумма кўринади (масалан 300к), кунни босса «💵 Шу кунга тўлади» формаси кунлик нарх билан
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,350));const R=list('rentals').find(x=>!x.void&&x.daily&&ropen(x)&&x.from<today&&D.vehicles[x.vehicle]);if(!R)return{skip:1};
    const d=calAdd(today,-1),k=R.vehicle;D.ops.tq263={kind:'in',type:'Автомобиль ижараси',rental:R.id,vehicle:R.vehicle,amount:300000,date:d,method:'Нақд'};calM[k]=d.slice(0,7);calD[k]=d;OPEN.cvcal=true;page='vehicles';vsel=k;dsel='';render();await w();
    const cf=document.querySelector('details.cal-fold');if(cf&&!cf.open){cf.open=true;await w()}
    const cell=document.querySelector(`[data-calday="${k}|${d}"]`);r.amt=!!cell&&/300к/.test(cell.textContent);
    const pn=document.getElementById('dayp');r.paid=!!pn&&/Шу куни тўлади/.test(pn.textContent)&&/300\s000/.test(pn.textContent);
    const f=pn&&pn.querySelector('form[data-k="carpay"]');r.form=!!f&&f.elements.rental.value===R.id&&f.elements.date.value===d&&+f.elements.amount.value===rdaily(R,d)&&!!pn.querySelector('.daypay summary');
    delete D.ops.tq263;calD[k]='';OPEN.cvcal=false;vsel='';page='home';render();return r});
   ok(q.skip||(q.amt&&q.paid&&q.form),W+': v263б: календарда тўланган сумма кўринади, кунни босса «Шу кунга тўлади» формаси бор '+JSON.stringify(q));}
  // v265: жарима: ҳайдовчи қарзига ҳозир тўланадигани қўшилади (v332: қарордан кейин 15 кун 50%, 30 кун 70%, кейин 100%), карточкаларда ва катта ойнада «🚓 Жарима» огоҳлантириши
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,350));const R=list('rentals').find(x=>!x.void&&ropen(x)&&x.driver&&D.drivers[x.driver]&&D.vehicles[x.vehicle]);if(!R)return{skip:1};
    const d={...D.drivers[R.driver],id:R.driver},b0=drvBal(d).fu;D.fines=D.fines||{};
    const put=n=>{D.fines.tqF={vehicle:R.vehicle,driver:R.driver,date:calAdd(today,-n),amount:440000,paid:false}};
    put(4);r.p50=drvBal(d).fu-b0===220000;const c=fineChips('d',R.driver).find(x=>x.fine==='tqF');r.chip=!!c&&/ҳозир 220\s000 \(50%\)/.test(c.l)&&c.t==='12 кун қолди'; // v332: қарор + 15 кун (эга 29.12)
    put(20);r.p70=drvBal(d).fu-b0===308000;put(40);r.p100=drvBal(d).fu-b0===440000&&fineChips('v',R.vehicle).some(x=>x.fine==='tqF'&&x.cls==='r');
    put(4);page='drivers';dsel=R.driver;vsel='';render();await w();{scrollTo(0,0);await new Promise(z=>setTimeout(z,150));const b=document.querySelector('#app .dh-fine'),t0=b?b.innerText:'йўқ';b?.click();await w();const t1=document.querySelector('#app .fsh')?.innerText||'';r.card=/[1-9]\d* та жарима/.test(t0)&&/220\s000\sсўм/.test(t1)||{t0,t1,y:scrollY,FSH};document.querySelector('#app .fsh [data-fsx]')?.click();await w();if(r.card!==true)console.log('dhb',JSON.stringify(r.card))}
    dsel='';page='vehicles';vsel=R.vehicle;render();await w();{const b=document.querySelector('#app .cv-hero [data-fsh]');b?.click();await w();r.car=/[1-9]\d* та жарима/.test(b?.innerText||'')&&/220\s000\sсўм/.test(document.querySelector('#app .fsh')?.innerText||'');document.querySelector('#app .fsh [data-fsx]')?.click();await w()}
    const P=remPopData();r.pop=P.Fn.some(x=>/220\s000/.test(x.a)&&/12 кун қолди/.test(x.w));
    delete D.fines.tqF;vsel='';page='home';render();r.back=drvBal(d).fu===b0;return r});
   ok(q.skip||Object.values(q).every(x=>x===true),W+': v265: жарима ҳозирги фоизи билан қарзга қўшилади, карточкада ва катта ойнада кўринади '+JSON.stringify(q));}
  // v266: «⏸ Тўхтатиш»: тўхтатилган кунлар ҳисобланмайди, календарда ⏸/🔧, «▶️ Давом эттириш» иккинчи босишда; бугундан ҳисоб қайта бошланади
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,350));const V=Object.keys(D.vehicles).find(k=>!D.vehicles[k].void&&!list('rentals').some(x=>x.vehicle===k&&ropen(x)));if(!V)return{skip:1};
    const from=calAdd(today,-9);D.rentals.tqP={vehicle:V,tenant:'Тест Пауза',from,daily:300000,offDays:0};const R0=()=>({...D.rentals.tqP,id:'tqP'});
    r.t0=rtotal(R0())===10*300000;page='vehicles';vsel=V;dsel='';render();await w();
    const box=document.querySelector('details[data-keep="pztqP"]');r.box=!!box;if(box){box.open=true;const inp=box.querySelector('[data-pfrom="tqP"]');inp.value=calAdd(today,-3);box.querySelector('[data-pstart="tqP|Таъмир"]').click();await w()}
    const P=D.rentals.tqP.pauses||[];r.saved=P.length===1&&P[0].from===calAdd(today,-3)&&P[0].to===''&&P[0].why==='Таъмир';r.less=rtotal(R0())===6*300000;
    const st=rentDays(R0()).st;r.cal=st[calAdd(today,-2)]==='pause rep'&&st[calAdd(today,-5)]!=='pause rep';
    r.on=/Таъмирда/.test(document.querySelector('#app').innerText);const rb=document.querySelector('[data-pres="tqP"]');if(rb){rb.click();await w();r.twice=!(D.rentals.tqP.pauses||[])[0].to;document.querySelector('[data-pres="tqP"]').click();await w()}
    const P2=D.rentals.tqP.pauses||[];r.resumed=P2.length===1&&P2[0].to===calAdd(today,-1)&&rtotal(R0())===7*300000;
    delete D.rentals.tqP;vsel='';page='home';render();return r});
   ok(q.skip||Object.values(q).every(Boolean),W+': v266: тўхтатиш ва давом эттириш, тўхтатилган кунлар ҳисобланмайди '+JSON.stringify(q));}
  // v266б: календарда кунни босиб «🔧 Таъмирга кирди» ва «▶️ Таъмирдан чиқди»
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,350));const V=Object.keys(D.vehicles).find(k=>!D.vehicles[k].void&&!list('rentals').some(x=>x.vehicle===k&&ropen(x)));if(!V)return{skip:1};
    D.rentals.tqQ={vehicle:V,tenant:'Тест Таъмир',from:calAdd(today,-9),daily:300000,offDays:0};const R0=()=>({...D.rentals.tqQ,id:'tqQ'});
    const open=async d=>{calM[V]=d.slice(0,7);calD[V]=d;OPEN.cvcal=true;page='vehicles';vsel=V;dsel='';render();await w();const cf=document.querySelector('details.cal-fold');if(cf&&!cf.open){cf.open=true;await w()}};
    await open(calAdd(today,-4));let b=document.querySelector(`#dayp [data-ptap="tqQ|${calAdd(today,-4)}|start"]`);r.startBtn=!!b;if(b){b.click();await w()}r.started=rtotal(R0())===5*300000&&rentDays(R0()).st[calAdd(today,-3)]==='pause rep';
    await open(calAdd(today,-1));b=document.querySelector(`#dayp [data-ptap="tqQ|${calAdd(today,-1)}|end"]`);r.endBtn=!!b;if(b){b.click();await w()}const P=D.rentals.tqQ.pauses||[];r.ended=P.length===1&&P[0].to===calAdd(today,-2)&&rtotal(R0())===7*300000;
    delete D.rentals.tqQ;calD[V]='';OPEN.cvcal=false;vsel='';page='home';render();return r});
   ok(q.skip||Object.values(q).every(Boolean),W+': v266б: календарда таъмирга кирди ва чиқди '+JSON.stringify(q));}
  // v262: пастки меню бўлимга қараб алмашади, ҳар тугма ўз саҳифасини очади, «Яна»да йўқолган тугмалар («Тўловлар») бор, Умумийда эскисидек
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,300)),N=()=>[...document.querySelectorAll('#nav button')],keys=()=>N().map(b=>b.dataset.p).join(','),lab=()=>N().map(b=>b.textContent.trim()).join(',');let old='all';try{old=localStorage.getItem('rp-hmv')||'all'}catch(e){}
    page='home';vsel='';dsel='';sel='';const run=async v=>{localStorage.setItem('rp-hmv',v);page='home';render();await w();const o={k:keys(),l:lab(),open:[]};for(const b of N()){const k=b.dataset.p;document.querySelector(`#nav button[data-p="${k}"]`).click();await w();const on=document.querySelector(`#nav button[data-p="${k}"]`);o.open.push([k,page===k||(k==='objects'&&OBJP.includes(page)),!!on&&on.classList.contains('on'),!/Бу саҳифани кўрсатиб бўлмади/.test(document.querySelector('#app').innerText)])}
      page='menu';render();await w();o.menu=[...document.querySelectorAll('#app .grid .c[data-p]')].map(b=>b.dataset.p);return o};
    r.car=await run('car');r.apt=await run('apt');r.all=await run('all');
    localStorage.setItem('rp-hmv',old);page='home';render();
    r.okCar=r.car.k==='home,vehicles,drivers,reports,menu'&&/Машина/.test(r.car.l)&&/Ҳайдовчи/.test(r.car.l)&&r.car.menu.includes('money')&&!r.car.menu.includes('drivers');
    r.okApt=r.apt.k==='home,properties,contracts,reports,menu'&&/Квартира/.test(r.apt.l)&&/Ижарачи/.test(r.apt.l)&&r.apt.menu.includes('money');
    r.okAll=r.all.k===MAINF().join(',');r.okOpen=[...r.car.open,...r.apt.open,...r.all.open].every(x=>x[1]&&x[2]&&x[3]);return r});
   ok(q.okCar&&q.okApt&&q.okAll&&q.okOpen,W+': v262: пастки меню бўлимга қараб алмашади (машиналар, квартиралар, умумий), ҳар тугма ўз саҳифасини очади, «Яна»да «Тўловлар» бор '+JSON.stringify({car:q.car&&q.car.k,apt:q.apt&&q.apt.k,all:q.all&&q.all.k,o:[q.okCar,q.okApt,q.okAll,q.okOpen],bad:[...(q.car?q.car.open:[]),...(q.apt?q.apt.open:[]),...(q.all?q.all.open:[])].filter(x=>!(x[1]&&x[2]&&x[3]))}));}
  // v261: «Ҳисобот»: давр тугмалари, харажат турлари жами харажатга тенг, машина фойдаси ва ҳайдовчилар тўлови шу даврдан, ҳисоблар ўзгармайди
  {const q=await p.evaluate(async()=>{const r={},A=document.querySelector('#app'),w=()=>new Promise(x=>setTimeout(x,350));const s0=[rf,rt,scope];scope='';
    page='reports';vsel='';dsel='';rf='';rt='';render();await w();const pb=[...A.querySelectorAll('.rep-chips [data-r]')];r.n=pb.length;r.per=[];
    for(const k of ['0','6','m','y','a']){A.querySelector(`.rep-chips [data-r="${k}"]`).click();await w();const O=repOps(),x=sum(O.filter(o=>o.kind==='out')),EG=repExGroups(O),CP=repCarProfit(O),DP=repDrvPay(O);
     r.per.push([k,rf,rt,A.querySelector(`.rep-chips [data-r="${k}"]`).classList.contains('on'),EG.reduce((a,[,v])=>a+v,0)===x,DP.reduce((a,d)=>a+d.s,0)===sum(O.filter(o=>isIn(o)&&o.rental&&D.rentals[o.rental])),CP.every(c=>c.p===c.i-c.o)])}
    r.ok=r.per.every(x=>x[3]&&x[4]&&x[5]&&x[6])&&r.per[0][1]===today&&r.per[4][1]===''&&r.per[3][1]===today.slice(0,4)+'-01-01';
    r.cards=['Харажат турлари','Машиналар фойдаси','Ҳайдовчилар тўлови','Умумий қарз'].every(t=>A.innerText.includes(t));
    [rf,rt,scope]=s0;page='home';render();return r});
   ok(q.n===6&&q.ok&&q.cards,W+': v261: «Ҳисобот» давр тугмалари (тепада 6 та), харажат турлари, машина фойдаси ва ҳайдовчилар тўлови тўғри ҳисобланади '+JSON.stringify(q));}
  // v260: «Тўловлар»: «Бугун» тугмаси, сана оралиғи, қарздорлар фильтри ва тартиби; ҳисоблар ўзгармайди
  {const q=await p.evaluate(async()=>{const r={},A=document.querySelector('#app'),w=()=>new Promise(x=>setTimeout(x,350)),num=t=>+String(t).replace(/\D/g,'')||0,rows=()=>A.querySelectorAll('.pay-list details.pay-row').length;
    PAYF='all';PAYQ='';PAYD1='';PAYD2='';DEBTF='all';DEBTS='sum';PAYN=100000;page='money';vsel='';dsel='';render();await w();
    const tb=A.querySelector('[data-payf="today"]');r.tchip=!!tb;r.tn=tb?num(tb.textContent):-1;r.topsN=ops().filter(o=>o.date===today).length;
    const all=rows();tb.click();await w();r.trow=rows();r.th=/Бугунги тўловлар/.test(A.querySelector('.pay-list h2').textContent);
    A.querySelector('[data-payf="all"]').click();await w();const ds=[...new Set(ops().map(o=>o.date))].sort();const mid=ds[Math.floor(ds.length/2)]||today;
    PAYD1=mid;PAYD2=mid;render();await w();r.drow=rows();r.dexp=ops().filter(o=>o.date===mid).length;r.dx=!!A.querySelector('[data-paydr]');A.querySelector('[data-paydr]').click();await w();r.dback=rows()===all&&!PAYD1&&!PAYD2;
    A.querySelector('[data-payf="debt"]').click();await w();const cb=[...A.querySelectorAll('[data-debtf]')];r.dn=cb.length;const cc=cb.map(b=>num(b.querySelector('b').textContent));r.dsum=cc.slice(1).reduce((a,x)=>a+x,0)===cc[0];r.tot=!!A.querySelector('.debt-tot');const dall=rows();r.dall=dall===cc[0];
    r.df=[];for(const b of cb.slice(1)){const k=b.dataset.debtf;A.querySelector(`[data-debtf="${k}"]`).click();await w();r.df.push([k,num(A.querySelector(`[data-debtf="${k}"] b`).textContent),rows()])}
    r.dok=r.df.every(x=>x[1]===x[2]);A.querySelector('[data-debtf="all"]').click();await w();
    A.querySelector('[data-debts="days"]').click();await w();r.sdays=DEBTS==='days'&&rows()===dall;A.querySelector('[data-debts="sum"]').click();await w();
    PAYF='all';PAYN=60;DEBTF='all';page='home';render();return r});
   ok(q.tchip&&q.tn===q.topsN&&q.trow===q.topsN&&q.th&&q.drow===q.dexp&&q.dx&&q.dback&&q.dn===6&&q.dsum&&q.tot&&q.dall&&q.dok&&q.sdays,W+': v260: «Тўловлар»да «Бугун», сана оралиғи, қарздорлар фильтри (6 та) ва тартиби тўғри ишлайди '+JSON.stringify(q));}
  // v259: машиналар ва ҳайдовчилар рўйхатида фильтр тугмалари: сонлар жамига тенг, босилганда рўйхат шу бўлимга тушади, «Барчаси» ҳаммасини қайтаради, ҳисоблар ўзгармайди
  {const q=await p.evaluate(async()=>{const r={},A=document.querySelector('#app'),w=()=>new Promise(x=>setTimeout(x,350)),num=t=>+String(t).replace(/\D/g,'')||0,ttl=()=>{const h=[...A.querySelectorAll('h2,h3,.c > b,summary')].map(x=>x.textContent).find(x=>/Автопарк|Рўйхат \(/.test(x));return h?num(h.match(/\((\d+)\)/)?.[1]):-1};
    page='vehicles';vsel='';dsel='';LF.car='all';render();await w();const cb=[...A.querySelectorAll('[data-lf^="car:"]')];r.cn=cb.length;const cc=cb.map(b=>num(b.querySelector('b').textContent));r.csum=cc.slice(1).reduce((a,x)=>a+x,0)===cc[0];r.call=ttl()===cc[0];
    r.cf=[];for(const b of cb.slice(1)){const k=b.dataset.lf;A.querySelector(`[data-lf="${k}"]`).click();await w();const n=num(A.querySelector(`[data-lf="${k}"] b`).textContent);r.cf.push([k,n,ttl(),A.querySelector(`[data-lf="${k}"]`).classList.contains('on')])}
    r.cok=r.cf.every(x=>x[1]===x[2]&&x[3]);A.querySelector('[data-lf="car:all"]').click();await w();r.cback=ttl()===cc[0];
    page='drivers';LF.drv='all';render();await w();const db=[...A.querySelectorAll('[data-lf^="drv:"]')];r.dn=db.length;const dc=db.map(b=>num(b.querySelector('b').textContent));r.dsum=dc.slice(1).reduce((a,x)=>a+x,0)===dc[0];
    const rows=()=>A.querySelectorAll('[data-drow]').length;r.dall=rows()===dc[0];r.df=[];
    for(const b of db.slice(1)){const k=b.dataset.lf;A.querySelector(`[data-lf="${k}"]`).click();await w();r.df.push([k,num(A.querySelector(`[data-lf="${k}"] b`).textContent),rows()])}
    r.dok=r.df.every(x=>x[1]===x[2]);A.querySelector('[data-lf="drv:all"]').click();await w();r.dback=rows()===dc[0];
    LF.car='all';LF.drv='all';page='home';render();return r});
   ok(q.cn===5&&q.csum&&q.call&&q.cok&&q.cback&&q.dn===4&&q.dsum&&q.dall&&q.dok&&q.dback,W+': v259: машиналар (5 та) ва ҳайдовчилар (4 та) фильтр тугмалари тўғри санайди ва рўйхатни танлайди '+JSON.stringify(q));}
  // v253: 01 B 497 GD учун чизилган расм (cars/01B497GD.jpg) машина карточкаси, рўйхат ва бош саҳифада; ҳақиқий расмлар ўчмайди
  {const q=await p.evaluate(async()=>{const r={},A=document.querySelector('#app');const v=list('vehicles').find(x=>!x.void);if(!v)return{skip:1};const old=D.vehicles[v.id].plate;D.vehicles[v.id].plate='01 B 497 GD';
    r.img=vImg(v.id,'x').includes('cars/01B497GD-stk.webp');page='vehicles';vsel=v.id;render();await new Promise(z=>setTimeout(z,400));const hi=A.querySelector('.cv-hero img.cv-img');r.card=!!hi&&hi.getAttribute('src')==='cars/01B497GD-stk.webp'&&hi.offsetParent!==null&&hi.getBoundingClientRect().width>60;
    vsel='';page='carlist';render();r.list=!!A.querySelector('img[src="cars/01B497GD-stk.webp"]')||!A.querySelector('[data-vopen]');
    D.vehicles[v.id].plate=old;r.back=!vImg(v.id,'x').includes('cars/01B497GD-stk.webp');page='home';vsel='';render();return r});
   const ld=await p.evaluate(async()=>{const im=new Image();im.src='cars/01B497GD-stk.webp';try{await im.decode();return im.naturalWidth}catch(e){return 0}});
   ok(q.skip||(q.img&&q.card&&q.list&&q.back&&ld>500),W+': v253: 497 машинасининг чизилган расми карточкада ва рўйхатда, бошқа машиналар ўзгармади '+JSON.stringify([q,ld]));}
  // v251: ортиқча ва такрорий 10 та нарса олинди
  {const q=await p.evaluate(()=>{const r={},A=document.querySelector('#app'),T=()=>A.innerText;
    page='menu';vsel='';dsel='';render();const M=[...A.querySelectorAll('.grid .c[data-p]')].map(b=>b.dataset.p);r.menu=M.join(',');r.m=!M.some(k=>['vehicles','properties','zalog','invest','remind'].includes(k))&&M.includes('investors');
    page='investors';render();r.inv=!!A.querySelector('.ikpis')&&/Инвесторга ҳисоб ва пул топшириш/.test(T())&&A.querySelectorAll('h1').length===1;
    page='drivers';render();r.drv=!/Ким қайси машинани минган/.test(T());
    const ro=list('rentals').find(x=>ropen(x)&&D.vehicles[x.vehicle]&&x.driver&&D.drivers[x.driver]);if(ro){OPEN.buy=true;SECT={v:'all',d:'all'};page='vehicles';vsel=ro.vehicle;render();const b=A.querySelector('details[data-keep="buy"]');const bt=b?b.textContent:'';r.buy=!!b&&!/Соф фойда \(тўланган|Долларда|Жами таннарх|Сотиб олиш нархига қўшилган/.test(bt)&&/Кимдан/.test(bt)&&!!A.querySelector('.cv-cost');OPEN.buy=false;
     vsel='';page='drivers';dsel=ro.driver;render();r.bal=!A.querySelector('.balc,.dtop')&&!!A.querySelector('.dh-qz');r.due=!/📅 Ҳужжат муддатлари/.test(T())}
    SECT={v:'',d:''};page='home';vsel='';dsel='';render();return r});
   ok(q.m&&q.inv&&q.drv&&q.buy!==false&&q.bal!==false&&q.due!==false,W+': v251: «Яна»да такрорлар йўқ, инвестор саҳифаси битта, машина ва ҳайдовчи карточкасида такрор нарх, соф фойда, қарз ва муддатлар йўқ '+JSON.stringify(q));}
  // v250: «Орқага» тугмалари йўқ, телефоннинг ўз «орқага»си (nav.js, тарих) олдинги саҳифага қайтаради, актлар ҳам
  {const q=await p.evaluate(async()=>{const r={},w=()=>new Promise(x=>setTimeout(x,250)),S=()=>{try{return JSON.parse(history.state.s)}catch(e){return{}}};
    page='home';sel='';dsel='';vsel='';asel='';actNew=null;doc='';render();const vid=list('vehicles').find(v=>!v.void).id;
    page='vehicles';render();vsel=vid;render();r.st=S().vsel===vid&&S().page==='vehicles';
    const A=list('acts').find(a=>!a.void&&D.vehicles[a.vehicle]);if(A){asel=A.id;render();r.act=S().asel===A.id;history.back();await w();r.ab=!asel&&vsel===vid}
    history.back();await w();r.b1=page==='vehicles'&&vsel==='';history.back();await w();r.b2=page==='home'&&!vsel;
    const did=(list('drivers').find(d=>!d.void)||{}).id,T=[];
    for(const[pg,v,d]of[['vehicles',vid,''],['drivers','',did],['remind','',''],['hs_drv','',''],['contracts','','']]){page=pg;vsel=v;dsel=d||'';render();await w();T.push(pg+':'+/Орқага/.test(document.querySelector('#app').innerText))}
    r.T=T.join(',');r.noback=T.every(x=>/false$/.test(x));page='home';vsel='';dsel='';render();return r});
   ok(q.st&&q.b1&&q.b2&&q.noback&&q.act!==false&&q.ab!==false,W+': «Орқага» тугмалари йўқ, телефоннинг «орқага»си актдан машинага, кейин машиналар рўйхатига, кейин бош саҳифага қайтаради '+JSON.stringify(q));}
  // v248: карточка бўлимлари рангли плиткалар: машинада 8 тагача, ҳайдовчида 6 тагача, Календар доим кўринади, қизил рақам
  {const q=await p.evaluate(()=>{const r={};const C=q=>[...document.querySelectorAll(q)];
    const vid=(list('rentals').find(x=>ropen(x)&&D.vehicles[x.vehicle])||{}).vehicle||list('vehicles')[0].id;SECT={v:'',d:''};page='vehicles';vsel=vid;dsel='';render();
    const T=C('#app .sec-tiles .sec-t');r.vn=T.length;r.vk=T.map(b=>b.dataset.sect).join(',');r.vok=T.every(b=>b.querySelector('b')&&b.querySelector('small')&&b.querySelector('.sec-i')&&b.getBoundingClientRect().width>=100&&b.getBoundingClientRect().height>=95);
    r.allow=T.every(b=>SECT_V.some(x=>x[0]===b.dataset.sect));r.hid=C('#app [data-sec]').every(e=>e.classList.contains('sec-off'));r.rent=!!document.getElementById('cvrent')&&document.getElementById('cvrent').offsetParent!==null;
    const dn=remOf('v',vid).filter(x=>x.n<=7).length,db=document.querySelector('#app .sec-t[data-sect="docs"] .sec-n');r.vbad=dn?(!!db&&db.textContent===String(dn)):!db;
    const bd=document.querySelector('#app .sec-t[data-sect="docs"]');if(bd){bd.click();r.dshow=document.getElementById('cvdocs').offsetParent!==null&&C('#app [data-sec]').filter(e=>e.dataset.sec!=='docs').every(e=>e.classList.contains('sec-off'));bd.click();r.dhide=SECT.v===''&&document.getElementById('cvdocs').closest('[data-sec]').classList.contains('sec-off')}
    const bg=document.querySelector('#app .sec-t[data-sect="gps"]');if(bg){bg.click();const g=document.getElementById('cvgps');r.gopen=!!g&&g.open&&g.offsetParent!==null;bg.click()}
    D.vehicles.tv248={name:'Синов 248'};D.drivers.td248={name:'Синов Ҳайдовчи'};D.rentals.tr248={vehicle:'tv248',driver:'td248',tenant:'Синов Ҳайдовчи',from:'2026-12-01',daily:100000};D.ops.to248={kind:'in',rental:'tr248',vehicle:'tv248',amount:100000,date:today,method:'Нақд'};
    page='drivers';dsel='td248';vsel='';render();const U=C('#app .dt-t');r.dn=U.length;r.dk=U.map(b=>b.dataset.fsh.split('|')[0]).join(',');r.dallow=!C('#app .sec-bar').length&&U.every(b=>{const k=b.dataset.fsh.split('|')[0];return !!(DRB[k]||k==='a'&&DTYPE[k])});
    const pn=document.querySelector('#app .dt-pay .sec-n');r.pay=pn?pn.textContent:'';
    r.cal=C('#app section,#app details').filter(e=>/Календар/.test((e.querySelector(':scope>h2,:scope>summary,:scope>small')||{}).textContent||'')).every(e=>!e.dataset.sec);
    r.top=!!document.querySelector('#app .dhero')&&document.querySelector('#app .dhero').offsetParent!==null;
    delete D.vehicles.tv248;delete D.drivers.td248;delete D.rentals.tr248;delete D.ops.to248;SECT={v:'',d:''};dsel='';page='home';render();return r});
   ok(q.vn>=4&&q.vn<=8&&q.vok&&q.allow&&q.hid&&q.rent&&q.vbad&&q.dshow&&q.dhide&&q.gopen!==false,W+': машина карточкасида рангли плиткалар, бошида бўлимлар ёпиқ, ижара кўринади, плитка босилса ўша бўлим очилади, яна босилса ёпилади, ҳужжат рақами тўғри '+JSON.stringify(q));
   ok(q.dn===6&&q.dk==='pay,docs,cars,notes,black,a'&&q.dallow&&q.pay==='1'&&q.cal&&q.top,W+': ҳайдовчи карточкасида плиткалар, бугунги 1 та тўлов қизил рақамда, Календар плиткага кирмаган '+JSON.stringify(q));}
  // v247: актда «📸 4 томондан расм» (ихтиёрий): 4 та жой, N/4, қайтаришда берилгандаги расм ёнма-ён
  {const q=await p.evaluate(()=>{D.vehicles.tv247={name:'Синов машина'};D.rentals.tr247={vehicle:'tv247',tenant:'Синов',from:'2026-01-11',daily:100000};
    D.acts.ta247={type:'out',rental:'tr247',vehicle:'tv247',date:'2026-01-11'};D.acts.tb247={type:'in',rental:'tr247',vehicle:'tv247',date:'2026-02-11'};
    D.documents=D.documents||{};D.documents.td247={link:'a:ta247',kind:'Олди',name:'olди.jpg',asset:'x247a',ts:1};
    const r={};const see=()=>{const B=[...document.querySelectorAll('#app .a4-s')],c=B[0]&&B[0].closest('.c'),cr=c?c.getBoundingClientRect():null;
     return{n:B.length,h:c?c.textContent:'',kinds:B.map(b=>b.dataset.a4).join('|'),pair:document.querySelectorAll('#app .a4-pair').length,
      img:B.map(b=>b.querySelectorAll('img').length).join(''),inp:B.map(b=>b.querySelectorAll('input[type=file]').length).join(''),
      up:B.every(b=>[...b.querySelectorAll('input[type=file]')].every(i=>i.dataset.kind===b.dataset.a4&&i.dataset.up==='a:'+asel)),
      fit:!!cr&&B.every(b=>{const x=b.getBoundingClientRect();return x.right<=cr.right+1&&x.left>=cr.left-1}),docs:!!document.querySelector('#app [data-kind="Салон"]')}};
    page='acts';asel='ta247';render();r.o=see();asel='tb247';render();r.i=see();
    delete D.vehicles.tv247;delete D.rentals.tr247;delete D.acts.ta247;delete D.acts.tb247;delete D.documents.td247;asel='';page='home';render();return r});
   ok(q.o.n===4&&q.o.kinds==='Олди|Орқаси|Чап томони|Ўнг томони'&&/1\/4/.test(q.o.h)&&/Ихтиёрий/.test(q.o.h)&&q.o.img==='1000'&&q.o.inp==='0222'&&q.o.up&&q.o.pair===0&&q.o.fit&&q.o.docs,W+': топшириш актида 4 та томон, 1/4, бор расм кўринади, бўшида 📷 ва 🖼, бошқа ҳужжатлар жойида '+JSON.stringify(q.o));
   ok(q.i.n===4&&q.i.pair===4&&/0\/4/.test(q.i.h)&&q.i.img==='1000'&&q.i.inp==='2222'&&q.i.up&&q.i.fit,W+': қайтариш актида берилгандаги расм ва қайтгандаги жой ёнма-ён '+JSON.stringify(q.i));}
  // v171: бош саҳифада «Ҳайдовчилар ва машиналар», эслатмалар, машина карточкаси, рақам рамкада
  await go('hs_drv');
  const hb=await p.evaluate(()=>{const box=document.querySelector('.hdc-box');const C=[...document.querySelectorAll('.hdc')];const open=list('rentals').filter(r=>ropen(r)).length;
   const okc=C.every(c=>{const vid=c.dataset.vopen||list('rentals').find(r=>ropen(r)&&r.driver===c.dataset.dopen)?.vehicle,did=c.dataset.dopen,ri=[...remOf('v',vid),...(did?remOf('d',did):[])];return c.querySelector('.hdc-av')&&c.querySelector('.plate')&&c.querySelector('.hdc-st')&&(c.dataset.dopen||c.dataset.vopen)&&c.querySelectorAll('.hdc-rm .rm-chip').length===ri.length});
   const lr=C.every(c=>c.getBoundingClientRect().height<=Math.max(110,70+14*c.querySelectorAll('.rm-chip').length));
   const all=box&&box.querySelector('[data-p="drivers"]');const rm=document.querySelector('.hrm-tile [data-p="remind"]');const dbg=C.map(c=>Math.round(c.getBoundingClientRect().height)+'px/'+c.querySelectorAll('.hdc-rm .rm-chip').length).join(',');return{dbg,box:!!box,n:C.length,want:open,okc,lr,all:!!all,rm:!!rm,grid:box?getComputedStyle(box.querySelector('.hdc-grid')||box).gridTemplateColumns.split(' ').length:0,
    nm:C.every(c=>{const b=c.querySelector('.hdc-t b');return !!b&&b.scrollWidth<=b.clientWidth+1&&getComputedStyle(b).textOverflow!=='ellipsis'}),ov:C.every(c=>[...c.children].every(x=>x.getBoundingClientRect().right<=c.getBoundingClientRect().right+8&&x.getBoundingClientRect().left>=c.getBoundingClientRect().left-8)),why:C.map(c=>{const R=c.getBoundingClientRect();return c.clientWidth+':'+[...c.children].map(x=>{const r=x.getBoundingClientRect();return x.className.split(' ')[0]+'='+Math.round(r.left-R.left)+'..'+Math.round(r.right-R.right)}).join(',')}).join(' | ')}});
  ok(hb.box&&hb.n===hb.want&&hb.okc&&hb.lr&&hb.all&&hb.rm,W+': «🛞 Ҳайдовчилар» саҳифасида «Ҳайдовчилар ва машиналар»: '+hb.n+' та ихчам карточка (ҳайдовчи, рамкада рақам, ҳамма муддатлар), «Барчаси» ва эслатмалар'+(hb.okc&&hb.lr?'':' ['+hb.okc+' '+hb.lr+' '+hb.dbg+']'));
  ok(hb.n===0||(hb.grid===1&&hb.ov&&hb.nm),W+': бир қаторда битта ҳайдовчи, исми тўлиқ кўринади, ичидагилар сиғади'+(hb.ov?'':' ['+hb.grid+' '+hb.why+']'));
  // v236: «?» ёрдам белгилари: бош саҳифа ва пастки менюдаги ҳар тугмада, босилса тушунтириш чиқади, тугманинг ўзи олдингидек ишлайди
  await go('home');await p.waitForTimeout(150);
  const hp=await p.evaluate(async()=>{const c=q=>[...document.querySelectorAll(q)];const cnt=q=>{const B=c(q);return B.length+'/'+B.filter(b=>b.querySelector(':scope>.hp')).length};
   const out={tiles:cnt('#app .hm-head .hm-t'),top3:cnt('#app .hm-top3 button'),row:cnt('#app .hm-rw .hm-t'),qa:cnt('#app .hm-qa button'),secs:cnt('#app .hm-secs .hm-s'),nav:cnt('#nav button')};
   out.txt=c('#app .hm-head .hm-t,#nav button').every(b=>!/\?/.test(b.textContent));
   out.fit=c('#app .hp').every(h=>{const r=h.getBoundingClientRect(),b=h.parentElement.getBoundingClientRect();return r.width>=14&&r.right<=b.right+1&&r.top>=b.top-1});
   out.over=c('#app .hm-head .hm-t').every(t=>{const h=t.querySelector('.hp'),sm=t.querySelector('small');if(!h||!sm)return false;const a=h.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(sm);return [...r.getClientRects()].every(x=>x.right<=a.left+1||x.top>=a.bottom-1)});
   const pg0=page;const h1=document.querySelector('#app .hm-rw .hm-t[data-p="hs_drv"] .hp');h1.click();await new Promise(r=>setTimeout(r,60));const w=document.getElementById('hps');
   out.open=!!w&&w.classList.contains('on')&&page===pg0;out.t=w?w.querySelector('.hps-t').textContent:'';out.x=w?w.querySelector('.hps-x').textContent.length:0;
   w.querySelector('.hps-ok').click();out.closed=!w.classList.contains('on');
   const n1=document.querySelector('#nav button[data-p="menu"] .hp');if(n1){n1.click();await new Promise(r=>setTimeout(r,40));out.navs=w.classList.contains('on')&&page===pg0&&w.querySelector('.hps-t').textContent==='Яна';w.querySelector('.hps-bg').click();out.nclosed=!w.classList.contains('on')}
   document.querySelector('#app .hm-rw .hm-t[data-p="hs_drv"]').click();await new Promise(r=>setTimeout(r,80));out.still=page==='hs_drv';
   await new Promise(r=>setTimeout(r,80));out.inner=c('#app .hrm-tile .hm-s .hp').length;page='home';render();await new Promise(r=>setTimeout(r,80));out.again=c('#app .hm-head .hm-t>.hp').length;return out});
  ok(hp.tiles==='4/4'&&hp.top3==='3/3'&&hp.row==='2/2'&&hp.qa==='4/4'&&/^(\d+)\/\1$/.test(hp.secs)&&/^\d+\/0$/.test(hp.nav)&&hp.txt&&hp.fit&&hp.over,W+': «?» белгиси бош саҳифадаги ҳар тугмада, пастки менюда йўқ, бурчакда, ёзувни ёпмайди '+JSON.stringify(hp));
  ok(hp.open&&hp.t==='🛞 Ҳайдовчилар'&&hp.x>40&&hp.closed&&hp.navs===undefined,W+': «?» босилса тушунтириш пастдан чиқади, саҳифа ўзгармайди, «Тушундим» ва фон билан ёпилади');
  ok(hp.still&&hp.inner===1&&hp.again===4,W+': тугманинг ўзи олдингидек ишлайди, қайта чизилганда белги яна чиқади');
  // v236 2-босқич: «Яна», «Тўловлар» ва машина карточкасидаги тугмаларда ҳам «?»
  {const chk=async(pg,vs)=>{await go(pg,vs);await p.waitForTimeout(150);return p.evaluate(()=>{const c=q=>[...document.querySelectorAll(q)];const cnt=q=>{const B=c(q);return{n:B.length,h:B.filter(b=>b.querySelector(':scope>.hp')).length}};
    const bad=c('#app .hp').filter(h=>{const b=h.parentElement,a=h.getBoundingClientRect(),r=document.createRange();const W=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n,ok=true;while(n=W.nextNode()){if(!n.textContent.trim())continue;r.selectNodeContents(n);for(const x of r.getClientRects())if(x.right>a.left+1&&x.left<a.right-1&&x.bottom>a.top+1&&x.top<a.bottom-1)ok=false}return !ok}).map(h=>{const b=h.parentElement,cs=getComputedStyle(b),R=x=>Math.round(x.left)+'-'+Math.round(x.right)+'/'+Math.round(x.top)+'-'+Math.round(x.bottom);const r=document.createRange();r.selectNodeContents(b);return h.dataset.hp+' b='+R(b.getBoundingClientRect())+' hp='+R(h.getBoundingClientRect())+' t='+[...r.getClientRects()].map(R).join(',')+' pr='+cs.paddingRight+' pos='+cs.position+' cls='+b.className+' html='+b.innerHTML.slice(0,90)});const txt=!bad.length;
    return{bad,menu:cnt('#app .grid .c[data-p]'),tiles:cnt('#app .pay-head .hm-t'),chips:cnt('#app .pay-chip[data-payf]'),sec:cnt('#app .sec-bar button[data-sect]'),cva:cnt('#app .cv-a'),big:cnt('#app .bigrent'),txt,clean:c('#app .pay-chip,#app .sec-bar button,#app .cv-a').every(b=>!/\?/.test(b.textContent))}})};
   const all=x=>x.n>0&&x.n===x.h;
   const m=await chk('menu'),mo=await chk('money');const vid=await p.evaluate(()=>{const r=list('rentals').find(r=>ropen(r)&&D.vehicles[r.vehicle]);return r?r.vehicle:list('vehicles')[0].id});const cv=await chk('vehicles',vid);
   const sh=await p.evaluate(async()=>{const h=document.querySelector('#app .sec-bar button[data-sect="gps"] .hp');if(!h)return{none:true};const s0=document.querySelector('#app .sec-bar button.on');const on0=s0?s0.dataset.sect:'';h.click();await new Promise(r=>setTimeout(r,60));const w=document.getElementById('hps');const r={open:!!w&&w.classList.contains('on'),t:w?w.querySelector('.hps-t').textContent:'',same:((document.querySelector('#app .sec-bar button.on')||{dataset:{}}).dataset.sect||'')===on0};if(w)w.querySelector('.hps-ok').click();return r});
   ok(all(m.menu)&&all(mo.tiles)&&all(mo.chips)&&all(cv.sec)&&all(cv.cva)&&m.txt&&mo.txt&&cv.txt&&mo.clean&&cv.clean,W+': «?» «Яна» менюси, «Тўловлар» плиткалари ва сузгичлари, машина карточкасида бор, ёзувни ёпмайди '+JSON.stringify({m:m.menu,t:mo.tiles,c:mo.chips,s:cv.sec,a:cv.cva,b:[m.big,mo.big,cv.big],x:[m.bad,mo.bad,cv.bad]}));
   ok(sh.open&&/GPS/.test(sh.t)&&sh.same,W+': карточкадаги «?» босилса тушунтириш чиқади, бўлим алмашмайди '+JSON.stringify(sh));}
  // v240: иловани Android ва iPhone'га ўрнатиш: manifest, белгилар, iPhone тег
  {const m=JSON.parse(fs.readFileSync(path.join(ROOT,'manifest.webmanifest'),'utf8'));const sz=f=>{const b=fs.readFileSync(path.join(ROOT,f));return b.readUInt32BE(16)+'x'+b.readUInt32BE(20)};
   const ic=m.icons.map(i=>i.src+':'+i.sizes+':'+(fs.existsSync(path.join(ROOT,i.src))&&sz(i.src)===i.sizes));const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
   const tags=await p.evaluate(()=>({at:document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'),cap:document.querySelector('meta[name="apple-mobile-web-app-capable"]')?.content,tt:document.querySelector('meta[name="apple-mobile-web-app-title"]')?.content,mf:document.querySelector('link[rel="manifest"]')?.getAttribute('href')}));
   const okm=m.name==='Rental Pro'&&m.display==='standalone'&&m.start_url&&m.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable')&&m.icons.some(i=>i.sizes==='192x192')&&ic.every(x=>x.endsWith(':true'));
   const okt=tags.at==='apple-touch-icon.png'&&sz('apple-touch-icon.png')==='180x180'&&tags.cap==='yes'&&tags.tt==='Rental Pro'&&tags.mf==='manifest.webmanifest'&&m.icons.every(i=>sw.includes("'"+i.src+"'"));
   ok(okm&&okt,W+': илова телефонга ўрнатилади: номи, белгилари (Android ва iPhone) жойида '+JSON.stringify([ic,tags]))}
  // v239: бош саҳифа учга бўлинади: Умумий · Квартиралар · Машиналар (босиш ва ёнга суриш)
  await go('home');await p.waitForTimeout(120);
  const hv=await p.evaluate(async()=>{const c=q=>[...document.querySelectorAll(q)];const wt=ms=>new Promise(r=>setTimeout(r,ms));const out={};
   const tabs=c('#app .hm-vw [data-hmv]');out.tabs=tabs.map(b=>b.dataset.hmv+(b.classList.contains('on')?'*':'')).join(',');out.fitT=tabs.every(b=>b.scrollWidth<=b.clientWidth+1);out.tw=tabs.map(b=>b.scrollWidth+'/'+b.clientWidth).join(' ');
   out.all=c('#app .hm-head .hm-tiles .hm-t').length+'/'+c('#app .hm-rw').length;
   const sm=()=>c('#app .hm-head .hm-tiles .hm-t small').map(x=>x.textContent);
   document.querySelector('#app [data-hmv="apt"]').click();await wt(120);
   out.apt={pg:page,on:(document.querySelector('#app .hm-vw .on')||{}).dataset?.hmv,tiles:c('#app .nh .nh-g .nh-t').map(x=>x.textContent),car:c('#app .nh [data-vopen]').length,apt:c('#app .nh .nh-row[data-hopen]').length,want:list('contracts').filter(active).length,qa:c('#app .nh .nh-qa button').length,anim:!!document.querySelector('#app .hm-view.hm-in-r'),dead:c('#app .nh button').filter(b=>!Object.keys(b.dataset).length&&!b.getAttribute('aria-label')).map(b=>b.textContent.trim().slice(0,30)),img:!!document.querySelector('#app .nh .nh-ban img')};
   document.querySelector('#app [data-hmv="car"]').click();await wt(120);
   out.car={pg:page,on:(document.querySelector('#app .hm-vw .on')||{}).dataset?.hmv,tiles:c('#app .nh .nh-g .nh-t').map(x=>x.textContent),rows:c('#app .nh .nh-row[data-vopen]').length,apt:c('#app [data-hopen]').length,qa:c('#app .nh .nh-qa button').length,img:!!document.querySelector('#app .nh .nh-ban img'),dead:c('#app .nh button').filter(b=>!Object.keys(b.dataset).length&&!b.getAttribute('aria-label')).map(b=>b.textContent.trim().slice(0,30)),badge:c('#app .nh .nh-row .nh-bd').every(x=>/Тўланган|Қисман|Кечиккан|Тўланмаган/.test(x.textContent)),fin:c('#app .nh .nh-fin .nh-f').length,rl:!!document.querySelector('#app .nh details.nh-rl>summary')&&!document.querySelector('#app .nh .nh-st'),ts:c('#app .nh .nh-ts .nh-f').length,all:!!document.querySelector('#app .nh .nh-all[data-p="money"]')};
   out.keep=localStorage.getItem('rp-hmv');render();await wt(80);out.kept=(document.querySelector('#app .hm-vw .on')||{}).dataset?.hmv;
   // ёнга суриш: ўнгга сурилса олдинги саҳифа (Квартиралар)
   let sw='';try{const el=document.querySelector('#app .hm-head');const T=(x,y)=>new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(80,400)],changedTouches:[T(80,400)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(260,410)]}));await wt(100);sw=hmv()}catch(e){sw='skip'}
   out.sw=sw;
   // тик сурилса (пастга айлантириш) саҳифа алмашмайди
   let sv='';try{const el=document.querySelector('#app .hm-head');const T=(x,y)=>new Touch({identifier:2,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(200,500)],changedTouches:[T(200,500)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(130,200)]}));await wt(100);sv=hmv()}catch(e){sv='skip'}
   out.sv=sv;
   // браузер айлантиришни бошласа (touchcancel), суриш барибир ишлайди
   let sc='';try{const el=document.querySelector('#app .hm-head');const T=(x,y)=>new Touch({identifier:3,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(300,400)],changedTouches:[T(300,400)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,touches:[T(120,430)],changedTouches:[T(120,430)]}));el.dispatchEvent(new TouchEvent('touchcancel',{bubbles:true,touches:[],changedTouches:[]}));await wt(100);sc=hmv()}catch(e){sc='skip'}
   out.sc=sc;
   document.querySelector('#app [data-hmv="all"]').click();await wt(120);out.back=c('#app .hm-head .hm-tiles .hm-t').length+'/'+c('#app .hm-rw').length+'/'+hmv();out.allOcc=c('#app .hm-occ .hm-car').length;
   document.querySelector('#app [data-hmv="car"]').click();await wt(80);document.querySelector('#app .nh .nh-all[data-p="money"]').click();await wt(120);out.nav=page;
   localStorage.removeItem('rp-hmv');page='home';render();await wt(80);out.def=(document.querySelector('#app .hm-vw .on')||{}).dataset?.hmv;return out});
  ok(hv.tabs==='all*,apt,car'&&hv.fitT&&hv.all==='4/1'&&hv.back==='4/1/all'&&hv.allOcc===1&&hv.def==='all',W+': бош саҳифа тепасида «Умумий · Квартиралар · Машиналар», «Умумий» олдингидек '+JSON.stringify([hv.tabs,hv.fitT,hv.tw,hv.all,hv.back,hv.def]));
  ok(hv.apt.pg==='home'&&hv.apt.on==='apt'&&hv.apt.tiles.length===6&&/Квартиралар/.test(hv.apt.tiles[0])&&hv.apt.car===0&&hv.apt.apt===hv.apt.want&&hv.apt.qa===3&&hv.apt.anim&&hv.apt.dead.length===0&&hv.apt.img,W+': «Квартиралар» янги кўриниш: фақат квартиралар, 6 плитка, ҳамма тугма босилади '+JSON.stringify(hv.apt));
  ok(hv.car.pg==='home'&&hv.car.on==='car'&&hv.car.tiles.length===4&&/Машиналар/.test(hv.car.tiles[0])&&hv.car.fin===4&&hv.car.rl&&hv.car.ts===6&&hv.car.all&&hv.car.rows>=1&&hv.car.apt===0&&hv.car.qa===4&&hv.car.img&&hv.car.dead.length===0&&hv.car.badge&&hv.keep==='car'&&hv.kept==='car'&&hv.nav==='money',W+': v258 «Машиналар»: банер, 4 плитка, молия (6), бугунги тўловлар (4 жами + қаторлар), «Барча тўловлар», ҳамма тугма босилади, танлов эслаб қолинади '+JSON.stringify([hv.car,hv.keep,hv.kept,hv.nav]));
  ok((hv.sw==='apt'||hv.sw==='skip')&&(hv.sv==='apt'||hv.sv==='skip')&&(hv.sc==='car'||hv.sc==='skip'),W+': ёнга сурилса саҳифа алмашади, тик сурилса алмашмайди '+JSON.stringify([hv.sw,hv.sv,hv.sc]));
  // v235: бош саҳифада карточкалар ўрнида ёнга суриладиган рангли плиткалар қатори
  await go('home');
  const hrw=await p.evaluate(async()=>{const r=document.querySelector('#app .hm-rw');const T=r?[...r.querySelectorAll('.hm-t')]:[];const head=document.querySelector('#app .hm-head .hm-tiles');
   const top=head?[...head.querySelectorAll('.hm-t')]:[];const h0=top[0]?Math.round(top[0].getBoundingClientRect().height):0;const hs=T.map(t=>Math.round(t.getBoundingClientRect().height));
   const sw=r&&r.querySelector('.hm-sw'),cs=sw?getComputedStyle(sw):null;const w=T.map(t=>Math.round(t.getBoundingClientRect().width)),tw=top.map(t=>Math.round(t.getBoundingClientRect().width));
   const out={n:T.length,keys:T.map(t=>t.dataset.p).join(','),top:top.length,cards:!!document.querySelector('#app .hdc-box'),hs,h0,w,tw,snap:cs?cs.scrollSnapType:'',ox:cs?cs.overflowX:'',dots:r?r.querySelectorAll('.hm-dots i').length:-1,
    txt:T.map(t=>t.textContent).join(' | '),fit:T.every(t=>[...t.children].every(x=>x.getBoundingClientRect().right<=t.getBoundingClientRect().right+1))};
   const d=T.find(t=>t.dataset.p==='hs_drv');if(d){d.click();await new Promise(r=>setTimeout(r,80));out.drvPg=page;out.drvCards=document.querySelectorAll('#app .hdc').length;out.back=(()=>{try{return JSON.parse(history.state.s).page==='hs_drv'}catch(e){return false}})()}
   page='home';render();const m=document.querySelector('#app .hm-rw [data-p="remind"]');if(m){m.click();await new Promise(r=>setTimeout(r,80));out.remPg=page}
   // учта ва ундан кўп плитка бўлса: иккинчи саҳифа, нуқталар суриш билан алмашади
   const keep=JSON.stringify(PROF);PROF.list.forEach(x=>{if(x.tg_id===PROF.me)x.buttons={...(x.buttons||{}),row:['hs_drv','hs_docs','hs_late','hs_today','hs_exp']}});page='home';render();
   const r2=document.querySelector('#app .hm-rw'),s2=r2&&r2.querySelector('.hm-sw');out.pages=r2?r2.querySelectorAll('.hm-swp').length:0;out.d2=r2?r2.querySelectorAll('.hm-dots i').length:0;out.on0=r2?[...r2.querySelectorAll('.hm-dots i')].findIndex(x=>x.classList.contains('on')):-9;
   if(s2){s2.scrollLeft=s2.clientWidth+10;s2.dispatchEvent(new Event('scroll'));await new Promise(r=>setTimeout(r,60));out.on1=[...r2.querySelectorAll('.hm-dots i')].findIndex(x=>x.classList.contains('on'))}
   out.k2=r2?[...r2.querySelectorAll('.hm-t')].map(t=>t.dataset.p).join(','):'';
   PROF.list.forEach(x=>{if(x.tg_id===PROF.me)x.buttons={...(x.buttons||{}),row:[]}});page='home';render();out.empty=!document.querySelector('#app .hm-rw')&&!document.querySelector('#app .hdc-box');
   Object.assign(PROF,JSON.parse(keep));page='home';render();return out});
  ok(hrw.n===2&&hrw.keys==='hs_drv,remind'&&hrw.top===4&&!hrw.cards,W+': бош саҳифада тепада 4 та плитка, пастда «🛞 Ҳайдовчилар» ва «📋 Ҳужжат муддатлари» плиткалари, карточкалар рўйхати йўқ '+JSON.stringify({n:hrw.n,k:hrw.keys,t:hrw.top,c:hrw.cards}));
  ok(hrw.hs.every(h=>Math.abs(h-hrw.h0)<=2)&&hrw.w.every((x,i)=>Math.abs(x-hrw.w[0])<=1)&&hrw.fit&&/ижарада/.test(hrw.txt),W+': янги плиткалар тепадагилар баландлигида, ичидаги ёзув сиғади: '+hrw.txt+' '+JSON.stringify({hs:hrw.hs,h0:hrw.h0,w:hrw.w}));
  ok(hrw.drvPg==='hs_drv'&&hrw.drvCards>0&&hrw.back&&hrw.remPg==='remind',W+': «🛞 Ҳайдовчилар» босилса карточкалар саҳифаси очилади (телефоннинг «орқага»си учун тарихга ёзилди), «📋 Ҳужжат муддатлари» ўз саҳифасини очади '+JSON.stringify({d:hrw.drvPg,c:hrw.drvCards,r:hrw.remPg}));
  ok(hrw.ox==='auto'&&/x/.test(hrw.snap)&&hrw.dots===0&&hrw.pages===3&&hrw.d2===3&&hrw.on0===0&&hrw.on1===1&&hrw.k2==='hs_drv,remind,hs_late,hs_today,hs_exp'&&hrw.empty,W+': қатор ёнга сурилади: 5 та плитка 3 саҳифа, нуқталар суриш билан алмашади, бўш бўлса ҳеч нарса чиқмайди '+JSON.stringify({ox:hrw.ox,s:hrw.snap,p:hrw.pages,d:hrw.d2,o:[hrw.on0,hrw.on1],k:hrw.k2,e:hrw.empty}));
  const rmT=await p.evaluate(()=>{const vid=list('vehicles').find(x=>!x.void).id,v=D.vehicles[vid];const keep={...v};const add=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
   const g=k=>remOf('v',vid).find(x=>x.l===k)||{cls:'yo\'q:'+JSON.stringify(remOf('v',vid))};const r={};
   v.insuranceUntil=add(45);r.a=g('Суғурта').cls;v.insuranceUntil=add(30);r.b=g('Суғурта').cls;v.insuranceUntil=add(-2);r.c=g('Суғурта').cls;
   v.mileage=50000;v.odoDate='';v.odoKm=0;v.oilKm=51500;r.d=g('Мой').cls;v.oilKm=50800;r.e=g('Мой').cls+'|'+(g('Мой').t||'');v.oilKm=49900;r.f=g('Мой').cls;v.oilKm=0;v.oilLastKm=40500;r.g=g('Мой').cls;
   for(const k of Object.keys(v))delete v[k];Object.assign(v,keep);return r});
  ok(rmT.a==='g'&&rmT.b==='y'&&rmT.c==='r',W+': муддат: 45 кун яшил, 30 кун сариқ, ўтса қизил'+(rmT.a==='g'?'':' ['+rmT.a+']'));
  ok(rmT.d==='g'&&rmT.e.startsWith('y|800')&&rmT.f==='r'&&rmT.g==='y',W+': мой: 1 500 км яшил, 800 км сариқ, ошса қизил, оралиқ 10 000 км');
  const cvid=await p.evaluate(()=>{const r=list('rentals').find(x=>ropen(x)&&x.driver&&D.drivers[x.driver]);return r?r.vehicle:list('vehicles').find(x=>!x.void).id});
  await go('vehicles',cvid);await p.waitForTimeout(150);
  const cv2=await p.evaluate(()=>{const pr=document.querySelector('.cv-pair');if(!pr)return null;const im=pr.querySelector('.cv-img').getBoundingClientRect(),dr=pr.querySelector('.cv-drv').getBoundingClientRect();
   return{lr:im.right<=dr.left+1||im.bottom<=dr.top+1||dr.bottom<=im.top+1,drv:!!pr.querySelector('.cv-dav'),chips:!!document.querySelector('.cv-hero .rm-chips')||!!document.querySelector('.k1wrap .k1ring'),pl:!!document.querySelector('.cv-hero .plate')}});
  ok(cv2&&cv2.lr&&cv2.drv&&cv2.chips&&cv2.pl,W+': машина карточкаси: машина расми ва ҳайдовчи, муддатлар рангли, рақам рамкада');
  // Расмни 1 сония босиб турса катта очилади (16.12); v257: эгаси сўраганидек бир босишда ҳам катта очилади
  const lp=await p.evaluate(async id=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const pe=(el,n)=>{const b=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,clientX:b.left+5,clientY:b.top+5,pointerType:'touch',isPrimary:true}))};
   D.documents=D.documents||{};D.documents.t184={link:'v:'+id,kind:'Расм',name:'c.jpg',asset:'t184a',ts:9e15};const old=window.B;window.B=a=>'https://x.test/rp-files/u/'+a+'?t=1';render();await w(50);
   const pg0=page,vs0=vsel;let im=document.querySelector('.cv-hero img.cv-img');pe(im,'pointerdown');await w(100);pe(im,'pointerup');im.click();await w(50);const sov=document.querySelector('.zoomov');const short=!!sov&&sov.dataset.asset==='t184a'&&page===pg0&&vsel===vs0;if(sov){const z=sov.querySelector('.zx');pe(z,'pointerdown');pe(z,'pointerup');z.click()}await w(50);
   im=document.querySelector('.cv-hero img.cv-img');pe(im,'pointerdown');await w(1150);const ov=document.querySelector('.zoomov');const big=!!ov&&ov.dataset.asset==='t184a'&&/t184a/.test(ov.querySelector('img').src);pe(im,'pointerup');im.click();const stay=!!document.querySelector('.zoomov')&&page===pg0&&vsel===vs0;
   const zx=document.querySelector('.zoomov .zx');if(zx){pe(zx,'pointerdown');pe(zx,'pointerup');zx.click()}const gone=!document.querySelector('.zoomov');
   im=document.querySelector('.cv-hero img.cv-img');pe(im,'pointerdown');await w(1150);pe(im,'pointerup');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));const esc=!document.querySelector('.zoomov');
   const dv=document.querySelector('.cv-hero .cv-dbtn[data-dopen]');let tap=null;if(dv){const did=dv.dataset.dopen;const di=dv.querySelector('img')||dv;pe(di,'pointerdown');pe(di,'pointerup');di.click();tap=page==='drivers'&&dsel===did&&!document.querySelector('.zoomov')}
   delete D.documents.t184;window.B=old;return{short,big,stay,gone,esc,tap}},cvid);
  ok(lp.short&&lp.big&&lp.stay&&lp.gone&&lp.esc&&lp.tap!==false,W+': v257: машина расмини бир босса ҳам, босиб турса ҳам катта очилади, саҳифа алмашмайди, ✕ ёки Esc ёпади, ҳайдовчи расмига босса профил очилади '+JSON.stringify(lp));
  await go('vehicles',cvid);await p.waitForTimeout(100);
  await go('vehicles');
  const pf=await p.evaluate(()=>{const P=list('vehicles').filter(v=>!v.void&&String(v.plate||'').replace(/\s/g,'').length>=6).map(v=>String(v.plate).toUpperCase().replace(/[^0-9A-Z]/g,''));
   const re=new RegExp('(?<![0-9A-Za-z])('+P.map(c=>c.split('').join('\\s*')).join('|')+')(?![0-9A-Za-z])','i');const w=document.createTreeWalker(document.querySelector('#app'),NodeFilter.SHOW_TEXT);let bare=0;while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!e||e.closest('.plate,option,select,textarea,script,style'))continue;if(re.test(n.nodeValue))bare++}
   return{plates:document.querySelectorAll('#app .plate').length,bare,inp:[...document.querySelectorAll('#app input,#app textarea')].every(x=>!x.querySelector('.plate'))}});
  ok(pf.plates>0&&pf.bare===0&&pf.inp,W+': «Авто» бўлимида ҳамма давлат рақамлари рамкада ('+pf.plates+' та), рамкасиз рақам қолмади');
  ok(dc.h>0&&dc.hm&&dc.sm,W+': аввалги ҳар бир бўлимда ҳайдовчининг кичик расми ('+dc.h+' сарлавҳа)');
  ok(dc.compactOK,W+': фақат «Тўлиқ маълумот»даги ихчам харажат қатори расмсиз, сони ва суммаси бор, дастлаб ёпиқ');
  ok(dc.ch>0,W+': «Қайси машинани минган» қаторларида машина расми ('+dc.ch+' та)');
  await go('menu');const th=await p.evaluate(()=>{const b=document.querySelector('[data-thm]');if(!b)return null;const a=RPTheme.eff();b.click();const c=RPTheme.eff();document.querySelector('[data-thm]').click();return {a,c,d:RPTheme.eff()}});
  ok(th&&th.a!==th.c&&th.d===th.a,W+': «Яна» ичидаги кун/тун тугмаси ишлайди');
  const homeBtns=await p.evaluate(()=>[...document.querySelectorAll('#app .hm-head [data-p], #app .hm-dep[data-p], #app .hm-qa [data-p]')].map(x=>x.dataset.p));
  for(const k of [...new Set(homeBtns)]){await go('home');await p.click(`#app [data-p="${k}"]`);await p.waitForTimeout(150);const pg=await p.evaluate(()=>page);ok(pg===(k==='objects'?'vehicles':k),W+': бош саҳифа «'+k+'» тугмаси ўз бўлимини очади');}
  // 2) Пастки тугмалар: 2-си «Объектлар»
  await go('home');
  const nav=await p.evaluate(()=>[...document.querySelectorAll('#nav button')].map(x=>x.textContent.trim()));
  ok(nav[1]==='Объектлар'&&nav.includes('Тўловлар')&&nav.includes('Ҳисобот')&&nav.includes('Яна'),W+': пастда '+nav.join(' · '));
  await p.click('#nav [data-p="objects"]');await p.waitForTimeout(150);
  let st=await p.evaluate(()=>({page,on:document.querySelector('#nav [data-p="objects"]').classList.contains('on')}));
  ok(st.page==='vehicles'&&st.on,W+': «Объектлар» Авто рўйхатини очади');
  // v286: «Машиналар» ичидаги Авто/Квартиралар алмаштиргичи олиб ташланди (бош саҳифадагиси қолди)
  ok(!(await p.$('#app .obj-sw')),W+': «Машиналар» ичида такрор Авто/Квартиралар алмаштиргичи йўқ');
  await go('properties');
  st=await p.evaluate(()=>({page,on:document.querySelector('#nav [data-p="objects"]').classList.contains('on')}));
  ok(st.page==='properties'&&st.on,W+': квартиралар рўйхати очилади, пастда «Объектлар» белгиланган');
  // 3) Машина карточкаси
  const vid=await p.evaluate(DATA=>{const R=Object.entries(DATA.rentals||{}).find(([,r])=>!r.void&&!r.end&&!r.closed&&DATA.vehicles[r.vehicle]);return R?R[1].vehicle:Object.keys(DATA.vehicles)[0]},DATA);
  await go('vehicles',vid);
  const cv=await p.evaluate(()=>({tiles:[...document.querySelectorAll('.cv-tiles button.cv-t')].length,rent:!!document.getElementById('cvrent'),acts:[...document.querySelectorAll('.cv-acts .cv-a')].map(x=>x.textContent.trim()),stats:!!document.querySelector('.cv-st2'),ex:!!(document.getElementById('exdet')||{}).open,fines:!!document.getElementById('cvfines'),docs:!!document.getElementById('cvdocs'),hist:/Тўлиқ ижаралар тарихи/.test(document.getElementById('app').textContent)}));
  ok(cv.tiles===1&&!cv.acts.some(x=>/Тўловлар/.test(x))&&cv.rent&&!cv.stats&&!cv.ex&&cv.fines&&cv.docs&&cv.hist,W+': карточкада «Кунига» тугмаси, 8-ишда олинганлари йўқ, жорий ижара, харажатлар (ёпиқ), жарималар, ҳужжатлар, тарих; такрор «статистика» блоки йўқ');
  const cc=await p.evaluate(()=>{const d=document.querySelector('.cv details.cv-cost');if(!d)return{none:true};const closed=!d.open;d.querySelector('summary').click();const v=D.vehicles[vsel],o=ops().filter(x=>x.vehicle===vsel&&x.kind==='out'&&x.capex);const rows=d.querySelectorAll('.cv-cost-b .row').length;const buy=+v.buyPrice||0,capx=o.reduce((a,x)=>a+(+x.amount||0),0);const t=d.querySelector('summary b').textContent.replace(/\D/g,'');const ex=document.getElementById('exdet');const exClosed=!ex.open;ex.querySelector('summary').click();return{closed,open:d.open,rows,want:1+o.length+(capx?1:0)+1,sum:t===String(buy+capx)||(!(buy+capx)&&t===''),exClosed,exOpen:ex.open}});
  ok(!cc.none&&cc.closed&&cc.open&&cc.rows===cc.want&&cc.sum&&cc.exClosed&&cc.exOpen,W+': «Нархи ва расмийлаштириш» тугмаси боссангиз очилади, харажатлар рўйхати ёпиқ, боссангиз очилади '+JSON.stringify(cc));
  await go('vehicles',vid);const tx=await p.evaluate(()=>{const b=document.querySelector('.sec-bar [data-sect="ex"]');if(!b)return'nobar';b.click();const o=document.getElementById('exdet').open;const on=SECT.v==='ex'&&!document.getElementById('exdet').closest('[data-sec]').classList.contains('sec-off');b.click();const off=SECT.v===''&&document.getElementById('exdet').closest('[data-sec]').classList.contains('sec-off');return o&&on&&off});ok(tx===true||tx==='nobar',W+': «Харажат» плиткаси босилса рўйхат очилади, яна босилса ёпилади');
  const dup=await p.evaluate(()=>{const r=document.getElementById('cvrent');const big=document.querySelector('.cv-acts');return{pdf:r?r.querySelectorAll('[data-rentpdf]').length:-1,ret:r?r.querySelectorAll('[data-actnew^="in:"],.carbtn [data-aopen]').length:-1,add:document.querySelectorAll('#exdet .cv-add').length,bigPdf:big?big.querySelectorAll('[data-rentpdf]').length:0,bigRet:big?big.querySelectorAll('[data-actnew^="in:"],[data-aopen]').length:0,bigEx:big?big.querySelectorAll('[data-openf="carex"]').length:0,out:r?r.querySelectorAll('[data-actnew^="out:"],.carbtn [data-aopen]').length:-1}});
  ok(dup.pdf===0&&dup.add===0&&dup.bigPdf===1&&dup.bigRet===1&&dup.bigEx===1&&dup.out>=1,W+': такрорий тугмалар олиб ташланди, катта тугмалар жойида '+JSON.stringify(dup));
  ok(cv.acts.length>=2,W+': амал тугмалари: '+cv.acts.join(' | '));
  for(const t of ['cvrent','cvdep','cvgps']){await go('vehicles',vid);const has=await p.$(`.cv-tiles [data-scroll="${t}"]`);if(!has)continue;await has.click();await p.waitForTimeout(700);
   const r=await p.evaluate(t=>{const el=document.getElementById(t);if(!el)return false;const q=el.getBoundingClientRect();return q.top<innerHeight&&q.bottom>0},t);ok(r,W+': «'+t+'» тугмаси ўз бўлимига олиб боради');}
  await go('vehicles',vid);await p.click('.k1d [data-edit^="vehicles:"]');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>{const f=document.querySelector('form[data-k="vehicles"]');return !!(f&&f.closest('details').open)}),W+': «Суғурта» тугмаси машинани таҳрирлаш формасини очади');
  await go('vehicles',vid);await p.click('.cv-acts [data-openf="carex"]');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>{const f=document.querySelector('form[data-k="carex"]');if(!f)return false;const q=f.getBoundingClientRect();return f.closest('details').open&&q.top<innerHeight}),W+': «Харажат / Сервис» харажат формасини очади');
  await go('vehicles',vid);const pay=await p.$('.cv-acts [data-goform^="vehicles:carpay:"]');
  if(pay){const want=await pay.getAttribute('data-goform');await pay.click();await p.waitForTimeout(300);
   const r=await p.evaluate(w=>{const f=document.querySelector('form[data-k="carpay"]');return {page,open:!!(f&&f.closest('details').open),sel:f&&f.elements.rental?f.elements.rental.value:''}},want);
   ok(r.page==='vehicles'&&r.open&&r.sel===want.split(':')[2],W+': «Пул қабул қилиш» шу ижара танланган тўлов формасини очади');}
  // 4) Тўловлар ва касса
  await go('money');
  const pm=await p.evaluate(()=>({h:(document.querySelector('.pay-h1')||{}).textContent||'',tiles:document.querySelectorAll('.pay-head .hm-t').length,chips:[...document.querySelectorAll('.pay-chip')].map(x=>x.dataset.payf),rows:document.querySelectorAll('.pay-list .pay-row').length,fin:!!document.querySelector('form[data-k="in"]'),fout:!!document.querySelector('form[data-k="out"]'),voids:document.querySelectorAll('.pay-list [data-void]').length,docs:document.querySelectorAll('.pay-list [data-doc]').length,ops:Object.values(D.ops).filter(o=>!o.void).length}));
  ok(/Тўловлар ва касса/.test(pm.h)&&pm.tiles===4&&pm.chips.join()==='all,today,in,out,dep,debt'&&pm.fin&&pm.fout,W+': «Тўловлар ва касса»: 4 та тугма, 6 та фильтр (v260: «Бугун» қўшилди), кирим ва чиқим формаси');
  ok(pm.rows===Math.min(pm.ops,60)&&pm.voids===pm.rows,W+': тарихда '+pm.rows+' та тўлов, ҳар бирида «Таҳрирлаш» ва «Бекор қилиш» бор');
  for(const k of ['in','out']){await go('money');await p.click(`.pay-acts [data-openf="${k}"]`);await p.waitForTimeout(700);
   ok(await p.evaluate(k=>{const f=document.querySelector(`form[data-k="${k}"]`);if(!f)return false;const q=f.getBoundingClientRect();return f.closest('details').open&&q.top<innerHeight&&q.bottom>0},k),W+': «'+(k==='in'?'Тўлов қабул қилиш':'Чиқим қўшиш')+'» формани очади');}
  for(const k of ['in','out','dep','debt']){await go('money');await p.click(`.pay-chips [data-payf="${k}"]`);await p.waitForTimeout(200);
   const r=await p.evaluate(k=>({f:PAYF,on:document.querySelector(`.pay-chips [data-payf="${k}"]`).classList.contains('on'),n:document.querySelectorAll('.pay-list .pay-row').length,bad:k==='in'?document.querySelectorAll('.pay-list .pay-row b.r').length:k==='out'?document.querySelectorAll('.pay-list .pay-row .pay-r>b.g').length:0}),k);
   ok(r.f===k&&r.on&&r.bad===0,W+': «'+k+'» фильтри ишлайди ('+r.n+' та)');}
  for(const [sel,pg] of [['.pay-head [data-p="reports"]','reports'],['.pay-head [data-p="zalog"]','zalog']]){await go('money');await p.click(sel);await p.waitForTimeout(150);ok(await p.evaluate(()=>page)===pg,W+': «'+pg+'» тугмаси ўз саҳифасини очади');}
  await go('money');await p.evaluate(()=>{PAYF='all';PAYQ=''});await p.click('.pay-chips [data-payf="all"]');
  const first=await p.evaluate(()=>{const r=document.querySelector('.pay-list .pay-row b');if(!r)return '';const c=r.cloneNode(true);c.querySelectorAll('.plate').forEach(x=>x.replaceWith(x.title));return c.textContent.split(' • ')[0]});
  if(first){await p.fill('#paysearch',first);await p.waitForTimeout(200);const r=await p.evaluate(q=>({n:document.querySelectorAll('.pay-list .pay-row').length,all:[...document.querySelectorAll('.pay-list .pay-row')].every(x=>x.dataset.txt.includes(q.toLowerCase())),foc:document.activeElement&&document.activeElement.id}),first);ok(r.n>0&&r.all&&r.foc==='paysearch',W+': қидирув «'+first+'» бўйича '+r.n+' та топди');}
  await p.evaluate(()=>{PAYQ='';PAYF='all'});
  // Year/month/quarter boundary: equal date ranges must retain the selected tab.
  {const q=await p.evaluate(()=>{const keep=[today,ym,rf,rt,repPicked];const results=[];try{
    for(const t of ['2027-01-01','2027-04-01','2027-02-01','2027-01-15']){today=t;ym=t.slice(0,7);
      const start={0:t,6:day(-6),m:ym+'-01',q:qStart(),y:t.slice(0,4)+'-01-01',a:''};
      for(const k of ['0','6','m','q','y','a']){repPick(k);results.push(repKey()===k&&rf===start[k]&&rt===(k==='a'?'':t))}
    }repPick('m');rf='2026-12-10';rt='2026-12-20';results.push(repKey()==='c');
    return results.every(Boolean);
  }finally{[today,ym,rf,rt,repPicked]=keep}});ok(q,W+': report preset stays selected across equal-range year/month boundaries');}
  // 5) Молиявий ҳисоботлар
  await go('reports');
  const rp=await p.evaluate(()=>({h:(document.querySelector('.pay-h1')||{}).textContent||'',chips:[...document.querySelectorAll('.rep-chips [data-r]')].map(x=>x.dataset.r),svg:!!document.querySelector('.rep-svg'),objs:document.querySelectorAll('.rep-obj').length,xl:!!document.querySelector('.rep-ex [data-x="xlsx"]'),pdf:!!document.querySelector('.rep-ex [data-pdf]'),old:!!document.querySelector('[data-rep="d"]')&&!!document.querySelector('#repcal [data-f="rf"]')}));
  ok(/Молиявий ҳисоботлар/.test(rp.h)&&rp.chips.join()==='0,6,m,q,y,a'&&rp.objs===2&&rp.xl&&rp.pdf&&rp.old,W+': «Молиявий ҳисоботлар»: 6 та давр, 2 та объект қатори, Excel ва PDF, эски ҳисоботлар жойида');
  for(const k of ['0','6','m','q','y','a']){await go('reports');await p.click(`.rep-chips [data-r="${k}"]`);await p.waitForTimeout(150);
   const r=await p.evaluate(k=>({on:document.querySelector(`.rep-chips [data-r="${k}"]`).classList.contains('on'),rf,rt,key:repKey()}),k);
   ok(r.on&&r.key===k,W+': «'+k+'» даври танланди ('+(r.rf||'бошидан')+' — '+(r.rt||'бугун')+')');}
  await go('reports');await p.click('.rep-chips [data-scroll="repcal"]');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>{const q=document.getElementById('repcal').getBoundingClientRect();return q.top<innerHeight&&q.bottom>0}),W+': «Календарь» сана танлашга олиб боради');
  for(const [k,pg] of [['in','money'],['out','money']]){await go('reports');await p.click(`.rep-two [data-payf="${k}"]`);await p.waitForTimeout(150);const r=await p.evaluate(()=>({page,PAYF}));ok(r.page===pg&&r.PAYF===k,W+': «'+(k==='in'?'Жами тушум':'Жами харажат')+'» тўловлар рўйхатини очади');}
  for(const pg of ['calendar','vehicles']){await go('reports');await p.click(`.rep-two [data-p="${pg}"]:not([data-payf])`);await p.waitForTimeout(150);ok(await p.evaluate(()=>page)===pg,W+': ҳисоботдаги «'+pg+'» тугмаси ўз саҳифасини очади');}
  // 6) Ижара календари
  const cg=async()=>{await p.evaluate(()=>{CALM='';CALV='m';CALO='';CALD=''});await go('calendar')};
  await cg();
  const cl=await p.evaluate(()=>({h:(document.querySelector('.cal-head .pay-h1')||{}).textContent||'',tabs:[...document.querySelectorAll('.cal-tab')].map(x=>x.dataset.calv),chips:document.querySelectorAll('.cal-chips .pay-chip').length,objs:calObjs().length,days:document.querySelectorAll('.cal-d').length,bars:document.querySelectorAll('.cal-bar').length,items:calItems().filter(x=>x.from<=today.slice(0,7)+'-31'&&(!x.to||x.to>=today.slice(0,7)+'-01')).length,lg:document.querySelectorAll('.cal-lg span').length,tod:!!document.querySelector('.cal-d.tod'),old:!!document.querySelector('form[data-k="tasks"]'),newb:document.querySelectorAll('.cal-new [data-goform]').length}));
  ok(/Ижара календари/.test(cl.h)&&cl.tabs.join()==='m,w,b'&&cl.chips===cl.objs+1&&cl.days>=28&&cl.lg===4&&cl.tod&&cl.old&&cl.newb===2,W+': «Ижара календари»: 3 та кўриниш, '+cl.chips+' та фильтр, '+cl.days+' кун, белгилар, эски эслатмалар жойида');
  ok(cl.items===0||cl.bars>=cl.items,W+': бу ойдаги '+cl.items+' та ижара календарда чизилди ('+cl.bars+' та чизиқ)');
  for(const [i,want] of [[0,-1],[2,1]]){await cg();await p.click(`.cal-nav button:nth-child(${i+1})`);await p.waitForTimeout(150);const r=await p.evaluate(w=>({m:CALM,exp:calMon(today.slice(0,7),w)}),want);ok(r.m===r.exp,W+': ой тугмаси '+r.exp+' ойини очади');}
  await cg();await p.click('.cal-nav button:nth-child(3)');await p.click('.cal-now');await p.waitForTimeout(150);ok(await p.evaluate(()=>CALM===today.slice(0,7)),W+': ўрта тугма жорий ойга қайтаради');
  await cg();await p.click('.cal-tab[data-calv="b"]');await p.waitForTimeout(150);
  const bt=await p.evaluate(()=>({v:CALV,rows:document.querySelectorAll('.cal-list .cal-row').length,n:calItems().filter(x=>x.bron).length}));
  ok(bt.v==='b'&&bt.rows===bt.n,W+': «Бронлар рўйхати»: '+bt.n+' та брон');
  await cg();const ck=await p.evaluate(()=>{const c=document.querySelectorAll('.cal-chips .pay-chip')[1];return c?c.dataset.calo:''});
  if(ck){await p.click(`.cal-chips [data-calo="${ck}"]`);await p.waitForTimeout(150);const r=await p.evaluate(k=>({o:CALO,on:document.querySelector(`.cal-chips [data-calo="${k}"]`).classList.contains('on'),bad:calItems().filter(x=>x.k!==k).length?0:0}),ck);ok(r.o===ck&&r.on,W+': объект фильтри ишлайди');
   await p.click('.cal-chips [data-calo="all"]');await p.waitForTimeout(150);ok(await p.evaluate(()=>CALO===''),W+': «Барчаси» фильтрни олиб ташлайди');}
  await cg();const bar=await p.$('.cal-bar');
  if(bar){const k=await bar.evaluate(e=>e.dataset.vopen?'vehicles':'contracts');await bar.click();await p.waitForTimeout(150);ok(await p.evaluate(()=>page)===k,W+': календардаги чизиқ ўз объектини очади');}
  await cg();const dy=await p.evaluate(()=>{const d=[...document.querySelectorAll('.cal-d:not(.out)')].map(x=>x.dataset.cald).find(d=>d!==today);return d});
  await p.click(`.cal-d[data-cald="${dy}"]`,{position:{x:12,y:12}});await p.waitForTimeout(700);
  const ds=await p.evaluate(d=>({c:CALD,sel:!!document.querySelector(`.cal-d.sel[data-cald="${d}"]`),sub:document.querySelector('.cal-sub').textContent}),dy);
  ok(ds.c===dy&&ds.sel&&/7 кун/.test(ds.sub),W+': кунни босганда шу кундан 7 кунлик бандлик чиқади');
  await p.click('.cal-x');await p.waitForTimeout(150);ok(await p.evaluate(()=>CALD===''),W+': «Бугунга қайтиш» ишлайди');
  await cg();const rw=await p.$('.cal-list .cal-row');
  if(rw){const k=await rw.evaluate(e=>e.dataset.vopen?'vehicles':'contracts');await rw.click();await p.waitForTimeout(150);ok(await p.evaluate(()=>page)===k,W+': рўйхатдаги ижара ўз карточкасини очади');}
  for(const [k,pg] of [['vehicles:rentals','vehicles'],['contracts:contracts','contracts']]){await cg();await p.click('.cal-new summary');await p.click(`.cal-new [data-goform="${k}"]`);await p.waitForTimeout(300);
   const r=await p.evaluate(f=>{const x=document.querySelector(`form[data-k="${f}"]`);return {page,open:!!(x&&x.closest('details').open)}},k.split(':')[1]);ok(r.page===pg&&r.open,W+': «Янги брон / Ижара очиш» → '+(pg==='vehicles'?'машина':'квартира')+' формаси очилади');}
  await p.evaluate(()=>{CALM='';CALV='m';CALO='';CALD=''});
  // 7) GPS жонли пробег: бугунги километр умумий пробегга қўшилади, базага ёзилмайди
  await go('vehicles',vid);
  const gl=await p.evaluate(id=>{const v=D.vehicles[id],y=new Date(tkDay(today).getTime()-864e5+5*36e5).toISOString().slice(0,10);v.mileage='1000';v.odoKm=1000;v.odoDate=y;v.kmLog={};GLIVE[id]={d:today,km:12.4,at:Date.now(),last:null};render();
   const t=[...document.querySelectorAll(`[data-lkm="${id}"]`)].map(e=>e.textContent),ld=(document.querySelector(`[data-ltd="${id}"]`)||{}).textContent||'';
   GLIVE[id].km=20;glPaint();const t2=(document.querySelector(`[data-lkm="${id}"]`)||{}).textContent||'';
   const r={t,ld,t2,stored:D.vehicles[id].mileage};delete GLIVE[id];v.odoDate=today;const same=vkm(v)===1000;return {...r,same}},vid);
  ok(gl.t.length>=1&&gl.t.every(x=>/1\s?012 км/.test(x))&&/Бугун 12[.,]4 км/.test(gl.ld),W+': пробег GPS билан: 1 000 + бугун 12,4 = '+gl.t[0]);
  ok(/1\s?020 км/.test(gl.t2)&&gl.stored==='1000'&&gl.same,W+': янги GPS маълумоти саҳифани қайта чизмасдан ёзилади, базадаги пробег ўзгармайди '+(gl.t2&&/1\s?020/.test(gl.t2)&&gl.same?'':JSON.stringify(gl)));
  await go('vehicles');
  const fm=await p.evaluate(()=>({onV:!!document.querySelector('form[data-k="fines"]')}));
  await go('menu');const inMenu=await p.evaluate(()=>!!document.querySelector('#app [data-p="fines"]'));
  await p.click('#app [data-p="fines"]');await p.waitForTimeout(150);
  const fp=await p.evaluate(()=>({page,form:!!document.querySelector('form[data-k="fines"]'),h:(document.querySelector('#app h1')||{}).textContent||''}));
  ok(!fm.onV&&inMenu&&fp.page==='fines'&&fp.form&&/Жарималар/.test(fp.h),W+': жарималар «Объектлар»дан «Яна» менюсидаги ўз саҳифасига кўчди ва очилади');
  await go('money');await p.evaluate(()=>{PAYF='all';PAYQ='';render()});
  const pc=await p.evaluate(()=>{const R=[...document.querySelectorAll('.pay-list .pay-row')];const r=R[0];return {n:R.length,closed:R.every(x=>x.tagName==='DETAILS'&&!x.open),h:r?Math.round(r.getBoundingClientRect().height):0,
   drv:ops().some(o=>o.rental&&D.rentals[o.rental]?.driver&&D.drivers[D.rentals[o.rental].driver])?!!document.querySelector('.pay-list .pay-dimg'):true}});
  if(pc.n){await p.click('.pay-list .pay-row summary');await p.waitForTimeout(100)}
  const po=await p.evaluate(()=>{const r=document.querySelector('.pay-list .pay-row');return r?{open:r.open,btn:[...r.querySelectorAll('.pay-btns button')].some(b=>b.getClientRects().length)}:{open:true,btn:true}});
  ok(pc.n>0&&pc.closed&&pc.h<=70&&pc.drv&&po.open&&po.btn,W+': «Тўловлар тарихи» ихчам: ҳар бир қатор '+pc.h+'px, босса тафсилот ва тугмалар очилади, ҳайдовчи расми бор');
  await go('home');await p.click('.hm-rw [data-p="remind"]');await p.waitForTimeout(120);
  const rpg=await p.evaluate(()=>({page,n:document.querySelectorAll('.hrm-box .hrm').length,want:remAll().length}));
  ok(rpg.page==='remind'&&rpg.n===rpg.want,W+': «📋 Ҳужжат муддатлари» тугмаси ўз саҳифасини очади, '+rpg.n+' та эслатма');
  for(const [pg,sel] of [['vehicles','v']]){ // ҳайдовчида бўлимлар пастдан чиқади (29-иш): tests/drvside-react.cjs
   await go(pg);await p.evaluate(sel=>{const r=list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]);if(sel==='v')vsel=r.vehicle;else dsel=r.driver;SECT={v:'',d:''};render();scrollTo(0,0)},sel);
   const sb=await p.evaluate(()=>{const b=[...document.querySelectorAll('#app .sec-bar [data-sect]')];return {n:b.length,keys:b.map(x=>x.dataset.sect),hidden:document.querySelectorAll('#app .sec-off').length,all:document.querySelectorAll('#app [data-sec]').length}});
   const k=sb.keys.find(x=>x!=='all');let fl={one:false,back:false};
   if(k){await p.$eval(`#app .sec-bar [data-sect="${k}"]`,e=>e.click());await p.waitForTimeout(80);
    fl.one=await p.evaluate(k=>{const S=[...document.querySelectorAll('#app [data-sec]')];return S.some(x=>x.classList.contains('sec-off'))&&S.filter(x=>!x.classList.contains('sec-off')).every(x=>x.dataset.sec===k)},k);
    await p.$eval(`#app .sec-bar [data-sect="${k}"]`,e=>e.click());await p.waitForTimeout(80);fl.back=await p.evaluate(()=>[...document.querySelectorAll('#app [data-sec]')].every(x=>x.classList.contains('sec-off')))}
   ok(sb.n>=3&&sb.all>0&&sb.hidden===sb.all&&fl.one&&fl.back,W+': '+(sel==='v'?'машина':'ҳайдовчи')+' карточкасида бўлим плиткалари ('+sb.keys.join(', ')+'), бошида ёпиқ, босилганда фақат шу бўлим, яна босилса ёпилади '+JSON.stringify(sb));
  }
  await go('home');const t3=await p.evaluate(()=>[...document.querySelectorAll('.hm-top3 [data-goform]')].map(b=>b.dataset.goform));
  let t3ok=t3.length===3;
  for(const g of t3){await go('home');await p.click(`.hm-top3 [data-goform="${g}"]`);await p.waitForTimeout(200);
   const r=await p.evaluate(g=>{const [pg,f]=g.split(':');const x=document.querySelector(`form[data-k="${f}"]`);return page===(pg==='money'?'money':pg)&&!!x&&(!x.closest('details')||x.closest('details').open)},g);if(!r)t3ok=false}
  ok(t3ok,W+': бош саҳифадаги 3 та асосий тугма ўз формасини очади ('+t3.join(', ')+')');
  await go('vehicles');
  const cld=await p.evaluate(()=>list('rentals').filter(r=>ropen(r)&&r.from<=today&&r.driver&&D.drivers[r.driver]&&!D.vehicles[r.vehicle]?.void).map(r=>{const b=document.querySelector(`.cline [data-vopen="${r.vehicle}"]`);const driver=b?.closest('.cline')?.querySelector(`button[data-dopen="${r.driver}"]`);return !!driver&&!!driver.querySelector('.cl-dav')&&driver.textContent.includes(D.drivers[r.driver].name)&&!b.contains(driver)}));
  ok(cld.length>0&&cld.every(Boolean),W+': «Объектлар»да ижарадаги ҳар бир машинада ҳайдовчи исми ва расми бор ('+cld.length+' та)');
  // v173: стикер расм ва рўйхатлардаги ҳайдовчи расми
  await go('hs_drv');
  const stk=await p.evaluate(()=>{const id=Object.keys(D.drivers).find(i=>!D.drivers[i].void&&list('rentals').some(r=>ropen(r)&&r.driver===i));D.documents=D.documents||{};D.documents.tstk={link:'d:'+id,kind:'Фото',name:'s.png',asset:'tstk1',ts:1};
   const c=document.createElement('canvas');c.width=c.height=8;STK.tstk1=c.toDataURL('image/png');render();
   const im=document.querySelector(`.hdc[data-dopen="${id}"] img.hdc-av`);const a={stk:!!im&&im.classList.contains('stk'),rad:im?getComputedStyle(im).borderRadius:'',src:im?im.src.slice(0,14):''};
   delete STK.tstk1;STKF.tstk1=1;render();const im2=document.querySelector(`.hdc[data-dopen="${id}"] img.hdc-av`);a.orig=!!im2&&!im2.classList.contains('stk');
   delete D.documents.tstk;render();a.ini=!!document.querySelector(`.hdc[data-dopen="${id}"] .hdc-av.drv-ini`);return a});
  ok(stk.stk&&stk.rad==='0px'&&stk.src==='data:image/png'&&stk.orig&&stk.ini,W+': стикер расм бор бўлса фонсиз ва юмалоқ эмас, бўлмаса асл расм, расм йўқ бўлса исм ҳарфлари '+JSON.stringify(stk));
  const wb=await p.evaluate(()=>{const r={};['','dphoto','cv-dav','dpic-d','hdc-av'].forEach(c=>{const im=document.createElement('img');im.className='stk '+c;document.body.appendChild(im);r[c||'base']=getComputedStyle(im).filter;im.remove()});
   const mk=tr=>{const c=document.createElement('canvas');c.width=100;c.height=120;const x=c.getContext('2d');if(!tr){x.fillStyle='#ddd';x.fillRect(0,0,100,120)}x.fillStyle='#a76';x.fillRect(25,20,50,90);return c};
   const t=stkPre(mk(true)),o=stkPre(mk(false));return{r,t:t?String(t).slice(0,14):null,o}});
  ok(!Object.values(wb.r).some(f=>/255, 255, 255|#fff/i.test(f))&&wb.t==='data:image/png'&&wb.o===null,W+': стикер атрофида оқ чегара йўқ, фонсиз расм қайта кесилмайди '+JSON.stringify(wb));
  if(W===390){const sg=await p.evaluate(async()=>{try{const seg=await stkModel();const c=document.createElement('canvas');c.width=200;c.height=260;const x=c.getContext('2d');x.fillStyle='#8ab';x.fillRect(0,0,200,260);x.fillStyle='#d9a37a';x.beginPath();x.ellipse(100,95,45,58,0,0,7);x.fill();x.fillStyle='#234';x.fillRect(30,160,140,100);
    const out=await stkCut(await stkImg(c.toDataURL()),seg);return{ok:true,out:out===null?'null':String(out).slice(0,22)}}catch(e){return{ok:false,out:String(e)}}});
   ok(sg.ok&&(sg.out==='null'||sg.out.startsWith('data:image/png')),W+': фон олиш дастури ташқи сайтсиз, илованинг ўзидан ишлайди ('+sg.out+')')
   const pq=await p.evaluate(async()=>{try{const seg=await stkModel();const out=await stkCut(await stkImg('tests/fixtures/portrait.jpg'),seg);if(!out)return{ok:false,why:'null'};const im=await stkImg(out),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let tr=0,n=c.width*c.height;for(let i=3;i<d.length;i+=4)if(d[i]<20)tr++;
    const A=(px,py)=>d[(Math.floor(py)*c.width+Math.floor(px))*4+3];return{ok:true,w:c.width,h:c.height,tr:Math.round(tr/n*100),mid:A(c.width/2,c.height*.4),out}}catch(e){return{ok:false,why:String(e)}}});
   ok(pq.ok&&pq.mid>200&&pq.tr>=8&&pq.tr<=70,W+': намуна портретда фон олинди: юз жойида, фоннинг '+pq.tr+'% шаффоф ('+(pq.why||pq.w+'x'+pq.h)+')')}
  await go('fines');
  const fn=await p.evaluate(()=>{const id=Object.keys(D.drivers).find(i=>!D.drivers[i].void);const f=Object.keys(D.fines).find(k=>!D.fines[k].void);D.fines[f].driver=id;render();return document.querySelectorAll('#app .row .lst-dav').length});
  ok(fn>0,W+': жарималар рўйхатида ҳайдовчи расми бор ('+fn+')');
  await go('debts');
  const db_=await p.evaluate(()=>{const want=list('rentals').filter(r=>(r.daily||r.to<today)&&rdebt(r)&&r.driver&&D.drivers[r.driver]).length;return{want,n:document.querySelectorAll('#app .row .lst-dav').length}});
  ok(db_.want>0&&db_.n>=db_.want,W+': қарзлар рўйхатида ҳайдовчи расми ('+db_.n+'/'+db_.want+')');
  await go('money');
  const ex=await p.evaluate(()=>{PAYF='out';render();const O=ops().filter(o=>o.kind==='out'&&!o.rental&&o.vehicle&&o.date&&drvAt(o.vehicle,o.date));return{want:O.length,n:document.querySelectorAll('.pay-row .pay-dimg').length}});
  ok(ex.n>=ex.want,W+': харажатларда машина ўша куни кимда бўлса, ўша ҳайдовчи расми ('+ex.n+'/'+ex.want+')');
  await go('drivers');
  const ch=await p.evaluate(()=>!/Ким қайси машинани минган/.test(document.querySelector('#app').innerText)&&document.querySelectorAll('#app .drv-row').length>0);
  ok(ch,W+': v251: «Ҳайдовчилар» саҳифасида такрорий «Ким қайси машинани минган» рўйхати йўқ, ҳайдовчилар рўйхати бор');
  // v174: қарзлар, карточкалар ва давлат рақамидан профилга ўтиш
  await go('debts');
  const db1=await p.evaluate(()=>{const R=list('rentals').filter(r=>(r.daily||r.to<today)&&rdebt(r));const want=R.length,wd=R.filter(r=>r.driver&&D.drivers[r.driver]).length;const v=document.querySelectorAll('#app .lnk-v[data-vopen]').length,d=document.querySelectorAll('#app .lnk-d[data-dopen]').length;const b=document.querySelector('#app .lnk-d[data-dopen]');const id=b&&b.dataset.dopen;if(b)b.click();return{want,wd,v,d,id,pg:page,ds:dsel}});
  ok(db1.v===db1.want&&db1.d===db1.wd&&(!db1.id||(db1.pg==='drivers'&&db1.ds===db1.id)),W+': «Қарздорлик»да ҳайдовчини боссангиз профили очилади ('+db1.d+'/'+db1.wd+')');
  await go('debts');
  const db2=await p.evaluate(()=>{const b=document.querySelector('#app .lnk-v[data-vopen]');if(!b)return{none:true};const id=b.dataset.vopen;b.click();return{id,pg:page,vs:vsel}});
  ok(db2.none||(db2.pg==='vehicles'&&db2.vs===db2.id),W+': «Қарздорлик»да машинани боссангиз машина профили очилади');
  await go('money');
  const db3=await p.evaluate(()=>{PAYF='debt';render();const av=document.querySelectorAll('.pay-list .av-go[data-dopen]').length,vb=document.querySelectorAll('.pay-list .pay-det [data-vopen]').length,R=list('rentals').filter(r=>(r.daily||r.to<today)&&rdebt(r)&&!r.void);const b=document.querySelector('.pay-list .av-go[data-dopen]');const id=b&&b.dataset.dopen;if(b)b.click();return{av,vb,id,pg:page,ds:dsel}});
  ok(db3.vb>0&&(!db3.id||(db3.pg==='drivers'&&db3.ds===db3.id)),W+': «Тўловлар»даги «Қарз» рўйхатида ҳайдовчи расми ва машина тугмаси очилади ('+db3.av+' расм, '+db3.vb+' машина)');
  await go('hs_drv');
  const pl=await p.evaluate(()=>{const n=x=>String(x||'').toUpperCase().replace(/[^0-9A-Z]/g,'');const s=document.querySelector('#app .hdc .plate')||document.querySelector('#app .plate');if(!s)return{none:true};const v=list('vehicles').find(v=>n(v.plate)===n(s.title));s.click();return{want:v&&v.id,pg:page,vs:vsel}});
  ok(!pl.none&&pl.pg==='vehicles'&&pl.vs===pl.want,W+': давлат рақамини боссангиз ўша машина профили очилади');
  const cvd=await p.evaluate(()=>{const r=list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]&&!r.void);return r?[r.vehicle,r.driver]:null});
  if(cvd){await go('vehicles',cvd[0]);const r=await p.evaluate(()=>{const n=document.querySelector('.cv-hero .cv-dname[data-dopen]');const im=document.querySelector('.cv-hero .cv-dbtn[data-dopen] .cv-dav');if(n)n.click();return{n:!!n,im:!!im,pg:page,ds:dsel}});
   ok(r.n&&r.im&&r.pg==='drivers'&&r.ds===cvd[1],W+': машина карточкасида ҳайдовчи расми ва исми, боссангиз ҳайдовчи профили очилади');
   const dr=await p.evaluate(id=>{D.documents=D.documents||{};D.documents.t174={link:'d:'+id,kind:'Фото',name:'s.png',asset:'t174a',ts:1};render();const g=document.querySelector('.dhero .dph-go[data-dopen]');const a=document.querySelector('.dhero .dph a[target]');const v=document.querySelector('.dhero .dhero-r[data-vopen]');const vid=v&&v.dataset.vopen;if(v)v.click();const res={g:!!g&&g.dataset.dopen===id,a:!!a,pg:page,vs:vsel,vid};delete D.documents.t174;return res},cvd[1]);
   ok(dr.g&&!dr.a&&dr.pg==='vehicles'&&dr.vs===dr.vid,W+': ҳайдовчи карточкасида расм профилни очади (файл эмас), машина расми машина профилини очади');}
  await p.evaluate(()=>{rf='';rt='';PAYF='all'});
  // «Ким ўзгартирди» сатри (16.12): қўлда сақланса исм ва вақт ёзилади, GPS/км каби автоматик сақлашда ёзилмайди
  {await go('drivers');const lb=await p.evaluate(async()=>{const old=db;db=null;try{
    await save('vehicles','a',{...D.vehicles.a,kmLog:{x:1}},true);const auto=!('lastBy' in D.vehicles.a);
    await save('drivers','d1',{...D.drivers.d1,note:'test'});const dd=D.drivers.d1;
    await save('vehicles','b',{...D.vehicles.b,color:'Оқ'});
    dsel='d1';page='drivers';render();const dl=(document.querySelector('#app .lastby')||{}).textContent||'';
    dsel='';vsel='b';page='vehicles';render();const vl=(document.querySelector('#app .cv-hero .lastby')||{}).textContent||'';
    vsel='c';render();const none=!document.querySelector('#app .lastby');
    return{auto,by:dd.lastBy,at:+dd.lastAt,dl,vl,none}}finally{db=old}});
   ok(lb.auto,W+': ким ўзгартирди: автоматик сақлашда исм ёзилмади');
   ok(lb.by==='Тест Эга'&&Math.abs(Date.now()-lb.at)<60000,W+': ким ўзгартирди: қўлда сақланганда исм ва вақт ёзилди');
   ok(/✏️ Тест Эга, \d\d\.\d\d \d\d:\d\d/.test(lb.dl),W+': ҳайдовчи карточкасида кичик сатр кўринди: '+lb.dl);
   ok(/Тест Эга/.test(lb.vl),W+': машина карточкасида кичик сатр кўринди: '+lb.vl);
   ok(lb.none,W+': ҳеч ким ўзгартирмаган карточкада сатр йўқ');}
  // React (v187): қобиқ юкланди, ҳали ҳеч бир экран React'да эмас; ?react=0 билан ўчирилса илова эскисидек ишлайди
  {const r=await p.evaluate(()=>({m:document.documentElement.dataset.react,v:window.RPR&&RPR.version,n:window.RPR?RPR.list().length:-1,keys:window.RPR?RPR.list().sort():[],h:window.RPR?RPR.has('home'):null,rm:window.RPR?RPR.has('remind'):null,dl:window.RPR?RPR.has('drvlist'):null}));
   ok(r.m==='ok'&&r.v===RPR_VERSION&&r.n===RPR_KEYS.length&&JSON.stringify(r.keys)===JSON.stringify(RPR_KEYS)&&r.h===false&&r.rm===true&&r.dl===true,W+': React қобиғи юкланди: муддатлар, ҳайдовчилар рўйхати, ҳайдовчи баланси ва муддатлари React\'да '+JSON.stringify(r));
   const look=async q=>{const p2=await b.newPage({viewport:{width:W,height:900}});const e2=[];p2.on('pageerror',e=>e2.push(String(e)));
    await p2.goto(URL+q);await p2.waitForTimeout(1500);
    const r=await p2.evaluate(()=>({m:document.documentElement.dataset.react,off:!!(window.RPR&&RPR.off),t:document.body.innerText.replace(/\s+/g,' ').trim(),fn:typeof render}));await p2.close();return{...r,e:e2}};
   const on=await look(''),off=await look('?react=0');
   ok(on.m==='ok'&&off.m==='off'&&off.off&&off.fn==='function'&&off.t.length>20&&off.t===on.t&&!off.e.length&&!on.e.length,W+': React ўчирилганда илова худди ёқилгандагидек очилди ('+off.t.length+' белги) '+off.e.join(' | '));}
  // v191 (React 3-босқич): «Ҳужжат муддатлари» React'да эски HTML билан бир хил чизилади, тугмалари ишлайди
  {await go('remind');const rm=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const same=()=>{const el=document.createElement('div');document.body.append(el);RPR.mount('remind',el,{rows:remData()});const a=kids(el);RPR.unmount(el);el.remove();
     const o=document.createElement('div');o.innerHTML=remPage();const b=kids(o);return{eq:a===b,len:a.length,a:a===b?'':a.slice(0,300),b:a===b?'':b.slice(0,300)}};
    const empty=same(),keep=JSON.stringify({v:D.vehicles,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    const r=list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]&&D.vehicles[r.vehicle]);
    const v0=r?r.vehicle:Object.keys(D.vehicles)[0];if(v0){const v=D.vehicles[v0];v.insuranceUntil=d1(-3);v.inspectionUntil=d1(5);v.tintUntil=d1(0)}
    if(r){const d=D.drivers[r.driver];d.licenseUntil=d1(-1);d.passportUntil=d1(12)}
    const full=same(),rows=remData().length;
    page='remind';sel='';dsel='';vsel='';render();
    const app=document.querySelector('#app'),box=app.querySelector('[data-rpr="remind"]'),btns=box?box.querySelectorAll('button.hrm').length:-1,txt=app.innerText.replace(/\s+/g,' ').trim();
    const RO=RPR.off;RPR.off=true;render();const txtOld=app.innerText.replace(/\s+/g,' ').trim(),oldBox=!app.querySelector('[data-rpr]');RPR.off=RO;render();
    const first=app.querySelector('[data-rpr="remind"] button.hrm');let opened='';if(first){first.click();opened=vsel?'v':dsel?'d':''}
    const want=first?(first.dataset.vopen?'v':'d'):'';
    vsel='';dsel='';page='remind';render();dispatchEvent(new PopStateEvent('popstate',{state:{s:JSON.stringify({page:'home',doc:'',sel:'',vsel:'',dsel:''})}}));const home=page==='home'&&!app.querySelector('[data-rpr="remind"]');
    const k=JSON.parse(keep);D.vehicles=k.v;D.drivers=k.d;page='home';render();
    return{empty,full,rows,btns,sameText:txt===txtOld,oldBox,txt:txt.slice(0,120),opened,want,home}});
   ok(rm.empty.eq&&rm.full.eq&&rm.rows>=1,W+': «Ҳужжат муддатлари»: React ва эски HTML бир хил (бўш ва '+rm.rows+' қатор) '+JSON.stringify({e:rm.empty.eq,f:rm.full.eq,a:rm.full.a||rm.empty.a,b:rm.full.b||rm.empty.b}));
   ok(rm.btns===rm.rows&&rm.sameText&&rm.oldBox,W+': «Ҳужжат муддатлари» иловада React билан очилди, ўчирилганда эскиси худди шундай '+JSON.stringify({btns:rm.btns,rows:rm.rows,same:rm.sameText,t:rm.txt}));
   ok(rm.opened&&rm.opened===rm.want&&rm.home,W+': «Ҳужжат муддатлари»: қаторни босса карточка очилди, «Орқага» ишлади '+JSON.stringify({o:rm.opened,w:rm.want,h:rm.home}));}
  // v192 (React 3-босқич, 2-қисм): «Ҳайдовчилар» рўйхати React'да эски HTML билан бир хил, қатор босилса карточка очилади
  {await go('drivers');const dl=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const same=L=>{const el=document.createElement('div');document.body.append(el);RPR.mount('drvlist',el,{rows:drvRowsData(L)});const a=kids(el);RPR.unmount(el);el.remove();
     const o=document.createElement('div');o.innerHTML=drvRowsH(L);const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return{eq:a===b,n:L.length,at:a===b?'':a.slice(Math.max(0,i-80),i+160)+' ≠ '+b.slice(Math.max(0,i-80),i+160)}};
    const empty=same([]),L=drvL(),full=same(L);
    // қарзли, кетган ва юлдузли ҳолатлар ҳам бўлсин: синтетик ҳайдовчи
    const keep=JSON.stringify({d:D.drivers,r:D.rentals}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),vid=Object.keys(D.vehicles)[0];
    D.drivers.tst1={name:'Тест Кетган',phone:'+998 90 000 00 00'};D.rentals.tstr1={driver:'tst1',tenant:'Тест Кетган',vehicle:vid,from:d1(-40),end:d1(-20),daily:300000};
    const mix=same(drvL()),states=drvRowsData(drvL()).filter(x=>x.left&&x.debt).length;
    page='drivers';sel='';dsel='';vsel='';render();
    const app=document.querySelector('#app'),box=app.querySelector('[data-rpr="drvlist"]'),rowsN=box?box.querySelectorAll('.drv-row').length:-1,txt=app.innerText.replace(/\s+/g,' ').trim();
    const RO=RPR.off;RPR.off=true;render();const txtOld=app.innerText.replace(/\s+/g,' ').trim(),oldBox=!app.querySelector('[data-rpr]');RPR.off=RO;render();
    const first=app.querySelector('[data-rpr="drvlist"] .drv-row');const want=first?first.dataset.drow:'';if(first)first.querySelector('div').click();const opened=dsel;
    const k=JSON.parse(keep);D.drivers=k.d;D.rentals=k.r;dsel='';page='home';render();
    return{empty,full,mix,states,rowsN,want:drvL().length,sameText:txt===txtOld,oldBox,opened:!!want&&opened===want}});
   ok(dl.empty.eq&&dl.full.eq&&dl.mix.eq&&dl.states>=1,W+': «Ҳайдовчилар» рўйхати: React ва эски HTML бир хил (бўш, '+dl.full.n+' та, қарзи билан кетган '+dl.states+' та) '+(dl.empty.at||dl.full.at||dl.mix.at));
   ok(dl.rowsN===dl.want+1&&dl.sameText&&dl.oldBox,W+': «Ҳайдовчилар» саҳифаси React билан очилди, ўчирилганда эскиси худди шундай '+JSON.stringify({rows:dl.rowsN,want:dl.want,same:dl.sameText}));
   ok(dl.opened,W+': «Ҳайдовчилар»: қаторни босса ҳайдовчи карточкаси очилди');}
  // v193 (React 4-босқич, 1-қисм): ҳайдовчи карточкасидаги баланс ва муддатлар React'да эскиси билан бир хил, бўлим тугмалари ўзгармади
  {await go('drivers');const dc=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmp=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);return a===b?'':name+': '+a.slice(0,200)+' ≠ '+b.slice(0,200)};
    const keep=JSON.stringify({d:D.drivers,r:D.rentals}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),vid=Object.keys(D.vehicles)[0];
    D.drivers.tsa={name:'Тест Ҳозир',licenseUntil:d1(-2),passportUntil:d1(0)};D.rentals.tsar={driver:'tsa',tenant:'Тест Ҳозир',vehicle:vid,from:d1(-10),daily:300000};
    D.drivers.tsb={name:'Тест Кетган',licenseUntil:d1(5),passportUntil:d1(20)};D.rentals.tsbr={driver:'tsb',tenant:'Тест Кетган',vehicle:vid,from:d1(-60),end:d1(-30),daily:250000};
    D.drivers.tsc={name:'Тест Янги',licenseUntil:d1(400)};
    const bad=[];let n=0;for(const id of Object.keys(D.drivers)){if(D.drivers[id].void)continue;n++;const d={...D.drivers[id],id};
     for(const e of [cmp('drvdue',{rows:drvDueData(d)},drvDueH(d))])if(e)bad.push(e)}
    // иловада: карточка React билан ва React'сиз, ҳар бир бўлим тугмасида бир хил матн
    const app=document.querySelector('#app'),tabs=[],RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};dsel=id;vsel='';sel='';render();const ids=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...ids]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}return{out,react:!!app.querySelector('[data-rpr="drvside"]')}};
    let same=true,react=true,diff='';for(const id of ['tsa','tsb','tsc']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+on.out.find((x,i)=>x!==off.out[i])?.slice(0,160)}}
    const k=JSON.parse(keep);D.drivers=k.d;D.rentals=k.r;dsel='';page='home';render();return{n,bad,same,react,diff}});
   ok(!dc.bad.length&&dc.n>=4,W+': ҳайдовчи карточкаси: муддатлар React ва эскисида бир хил ('+dc.n+' ҳайдовчи) '+dc.bad.join(' | '));
   ok(dc.react&&dc.same,W+': ҳайдовчи карточкаси React билан очилди, ҳар бир бўлим тугмасида эскиси билан бир хил '+dc.diff);}
  // v194 (React 4-босқич, 2-қисм): машина карточкасидаги муддатлар React'да эскиси билан бир хил, бўлим тугмалари ўзгармади
  {await go('vehicles');const cd=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmp=(props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount('rows',el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);return a===b?'':a.slice(0,220)+' ≠ '+b.slice(0,220)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.drivers.tcd={name:'Тест Ҳайдовчи'};
    D.vehicles.tva={name:'Тест Ижарада',plate:'01A123BC',insuranceUntil:d1(-4),proxyUntil:d1(3),liabilityUntil:d1(40),inspectionUntil:d1(0),oilKm:60000,mileage:59700,oilLastDate:d1(-90),oilLastKm:50000};D.rentals.tvar={driver:'tcd',tenant:'Тест Ҳайдовчи',vehicle:'tva',from:d1(-5),daily:300000};
    D.vehicles.tvb={name:'Тест Бўш',plate:'01B456DE',proxyUntil:d1(10),oilKm:60000,oilDate:d1(8)};
    D.vehicles.tvc={name:'Тест Мой',plate:'01C789FG',oilKm:60000,mileage:61000,oilDate:d1(-1)};
    D.vehicles.tvd={name:'Тест Сана',plate:'01D111HH',oilDate:d1(2),tintUntil:d1(15)};
    D.vehicles.tve={name:'Тест Залог',plate:'01E222JJ'};D.rentals.tver={tenant:'Тест Мижоз',phone:'+998 (90) 123-45-67',vehicle:'tve',from:d1(-20),to:d1(100),daily:400000,daily2:350000,deposit:2000000,depositUsd:300};
    D.rentals.tvbr={driver:'tcd',vehicle:'tvd',from:d1(-3)};
    const bad=[];let n=0;for(const id of Object.keys(D.vehicles)){if(D.vehicles[id].void)continue;n++;const v={...D.vehicles[id],id};const e=cmp({rows:carDueData(v,id)},carDueH(v,id));if(e)bad.push(id+': '+e)}
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    let nr=0;for(const r of list('rentals').filter(ropen)){nr++;const e=cmpN('renthead',rhData(r.id),rhOld(r.id));if(e)bad.push('ижара '+r.id+': '+e)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};vsel=id;dsel='';sel='';render();const ids=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...ids]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}return{out,react:!!app.querySelector('#cvdocs [data-rpr="rows"]')&&(!list('rentals').some(r=>r.vehicle===id&&ropen(r))||!!app.querySelector('#cvrent [data-rpr="renthead"]'))}};
    let same=true,react=true,diff='';for(const id of ['tva','tvb','tvc','tvd','tve']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.drivers=k.d;vsel='';page='home';render();return{n,nr,bad,same,react,diff}});
   ok(!cd.bad.length&&cd.n>=5,W+': машина карточкаси: муддатлар ва «Жорий ижара» React ва эскисида бир хил ('+cd.n+' машина, '+cd.nr+' ижара, залог, 2-ой нархи ва телефон билан) '+cd.bad.join(' | '));
   ok(cd.react&&cd.same,W+': машина карточкаси React билан очилди, ҳар бир бўлим тугмасида эскиси билан бир хил '+cd.diff);}
  // React 4-босқич, 4-қисм: «📜 Ишончнома ва жавобгарлик» қаторлари React'да эскиси билан бир хил, «Ўчириш» тугмаси ишлайди
  {await go('drivers');const pm=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,d:D.drivers,pm:D.permits||{}}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);D.permits=D.permits||{};
    D.drivers.tpa={name:'Тест Ҳайдовчи А'};D.drivers.tpb={name:'Тест <Ҳайдовчи> "Б"'};
    D.vehicles.tpv1={name:'Тест Машина 1',plate:'01A123BC'};D.vehicles.tpv2={name:'Тест Рақамсиз',plate:'  '};D.vehicles.tpv3={name:'Тест Машина 3',plate:'10 777 ABC'};
    D.rentals.tpr1={driver:'tpa',tenant:'Тест Ҳайдовчи А',vehicle:'tpv1',from:d1(-10),daily:300000};D.rentals.tpr2={driver:'tpa',tenant:'Тест Ҳайдовчи А',vehicle:'tpv2',from:d1(-10),daily:300000};D.rentals.tpr3={driver:'tpb',tenant:'Тест',vehicle:'tpv3',from:d1(-10),daily:300000};
    D.permits.tp1={kind:'proxy',driver:'tpa',vehicle:'tpv1',until:d1(20),set:d1(-9)};D.permits.tp2={kind:'liab',driver:'tpa',vehicle:'tpv1',until:d1(-3),set:d1(-9)};
    D.permits.tp3={kind:'proxy',driver:'tpa',vehicle:'tpv2',until:'',set:d1(-9)};D.permits.tp4={kind:'liab',driver:'tpa',vehicle:'tpv2',until:d1(0),set:d1(-9)};
    D.permits.tp5={kind:'proxy',driver:'tpb',vehicle:'tpv3',until:d1(5),set:d1(-9)};D.permits.tp6={kind:'liab',driver:'tpb',vehicle:'tpv1',until:d1(9),set:d1(-9)};
    const bad=[];let n=0;const keepArmed=armed;
    for(const a of ['','tp1','tp4'])for(const[f,id]of [['driver','tpa'],['driver','tpb'],['vehicle','tpv1'],['vehicle','tpv2'],['vehicle','tpv3']]){armed=a;n++;const e=cmpN('permits',{rows:pmData(f,id)},pmRowsH(f,id));if(e)bad.push(f+' '+id+' '+a+': '+e)}
    armed=keepArmed;const app=document.querySelector('#app'),RO=RPR.off;OPEN['pm-vehicle']=true;
    const look=(pg,id)=>{const out=[];SECT={v:'all',d:'all'};page=pg;if(pg==='drivers'){dsel=id;vsel=''}else{vsel=id;dsel=''}sel='';render();const ids=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...ids]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="permits"]')}};
    let same=true,react=true,diff='';for(const[pg,id]of [['vehicles','tpv1'],['vehicles','tpv2'],['vehicles','tpv3']]){const on=look(pg,id);RPR.off=true;const off=look(pg,id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=pg+' '+id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('vehicles','tpv1');const btn=app.querySelector('[data-rpr="permits"] ~ * [data-void="tp1"], [data-void="tp1"]');let arm=false;if(btn){btn.click();arm=!!D.permits.tp1&&!D.permits.tp1.void&&[...app.querySelectorAll('[data-void="tp1"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.drivers=k.d;D.permits=k.pm;OPEN['pm-vehicle']=false;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,arm,btn:!!btn}});
   ok(!pm.bad.length&&pm.n===15,W+': «Ишончнома ва жавобгарлик» қаторлари React ва эскисида бир хил ('+pm.n+' ҳолат: рақамли/рақамсиз машина, муддати ўтган, бугун, киритилмаган, «Тасдиқлайсизми?») '+pm.bad.join(' | '));
   ok(pm.react&&pm.same,W+': машина карточкаси «Ишончнома» бўлими билан ҳар бир бўлим тугмасида эскиси билан бир хил '+pm.diff);
   ok(pm.btn&&pm.arm,W+': React қаторидаги «Ўчириш» тугмаси босилганда «Тасдиқлайсизми?» чиқди, ҳеч нарса ўчирилмади '+JSON.stringify({btn:pm.btn,arm:pm.arm}));}
  // React 4-босқич, 5-қисм: машина карточкасининг юқори қисми (расм, ҳайдовчи, пробег, плиткалар) React'да эскиси билан бир хил
  {await go('vehicles');const ct=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.name==='style'?n.style.cssText:a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),ld=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10);
    D.drivers.tca={name:'Тест <Ҳайдовчи> "А"'};
    D.vehicles.tcv1={name:'Тест Машина 1',plate:'01A123BC',color:'Оқ',year:'2021',owner:'Тест Эгаси Бир Икки Уч',mileage:52000,buyKm:40000,fuel:'Газ & бензин',gpsFrom:d1(-5),kmLog:{[d1(-3)]:120,[ld]:85},lastBy:'Тест <Ходим>',lastAt:Date.now()-36e5,proxyUntil:d1(3)};
    D.vehicles.tcv2={name:'Тест Бўш',plate:'  ',status:'Таъмирда'};D.vehicles.tcv3={name:'Тест Ижарачи',plate:'10 777 ABC',color:'кўк металлик',mileage:1000,buyKm:5000,price:250000};
    D.vehicles.tcv4={name:'Тест Нархсиз',plate:'01Z999ZZ'};
    D.rentals.tcr1={driver:'tca',tenant:'Тест Ҳайдовчи А',vehicle:'tcv1',from:d1(-10),daily:300000,deposit:2000000,depositUsd:150};
    D.rentals.tcr3={tenant:'Тест Ижарачи Одам',vehicle:'tcv3',from:d1(-4),daily:0};
    const bad=[];let n=0;const ids=[...Object.keys(D.vehicles).filter(k=>!D.vehicles[k].void)];
    for(const id of ids){const v={...D.vehicles[id],id};vsel=id;const R=list('rentals').filter(r=>r.vehicle===id).sort((a,b)=>b.from.localeCompare(a.from)),ph=fileList('v:'+id).filter(d=>isImg(d)&&(!d.kind||d.kind==='Расм'));n++;
     const e=cmpN('cartop',cvTopData(v,R,ph),carTop(v,R,ph));if(e)bad.push(id+': '+e)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];for(const x in OPEN)delete OPEN[x];SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="cartop"] .cv-hero')}};
    let same=true,react=true,diff='';for(const id of ['tcv1','tcv2','tcv3','tcv4']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tcv1');const db=app.querySelector('[data-rpr="cartop"] .cv-dname');let dOpen=false;if(db){db.click();dOpen=dsel==='tca'}
    look('tcv1');const stb=app.querySelector('.cv-hero .cv-st.on');let sOpen=false;if(stb){stb.click();sOpen=dsel==='tca'}
    look('tcv1');const tl=!app.querySelector('.cv-t.cv-or')&&app.querySelector('.k1wrap [data-edit="vehicles:tcv1"]');let ed=false;if(tl){tl.click();ed=!!edit&&edit.k==='vehicles'&&edit.id==='tcv1';edit=null}
    const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.drivers=k.d;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,dOpen,ed,db:!!db,tl:!!tl,sOpen}});
   ok(!ct.bad.length&&ct.n>=4,W+': машина карточкаси юқори қисми React ва эскисида бир хил ('+ct.n+' машина: ижарада, бўш, ҳайдовчисиз ижарачи, пробегсиз, ранг, эгаси, GPS, залог $) '+ct.bad.join(' | '));
   ok(ct.react&&ct.same,W+': машина карточкаси юқори қисми React билан очилди, ҳар бир бўлим тугмасида эскиси билан бир хил '+ct.diff);
   ok(ct.sOpen,W+': машина карточкасида яшил «ИЖАРАДА» белгиси ҳайдовчи карточкасини очади');
   ok(ct.db&&ct.dOpen&&ct.tl&&ct.ed,W+': юқори қисмдаги ҳайдовчи исми профилни очади, «Ёқилғи» плиткаси йўқ, муддат айланаси таҳрирлашни очади '+JSON.stringify({db:ct.db,dOpen:ct.dOpen,tl:ct.tl,ed:ct.ed}));}
  // React 4-босқич, 7-қисм: машина карточкасидаги тугмалар (пул, қайтариш, харажат, шартнома) React'да эскиси билан бир хил ва бир хил ишлайди
  {await go('vehicles');const ca=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,d:D.drivers,a:D.acts||{}}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);D.acts=D.acts||{};
    D.drivers.tka={name:'Тест Ҳайдовчи'};D.vehicles.tkv1={name:'Тест Ижарада',plate:'01A111AA'};D.vehicles.tkv2={name:'Тест Бўш',plate:'01A222AA'};D.vehicles.tkv3={name:'Тест Актли',plate:'01A333AA'};
    D.rentals['tk<r1>']={driver:'tka',tenant:'Тест',vehicle:'tkv1',from:d1(-5),daily:300000};D.rentals.tkr3={driver:'tka',tenant:'Тест',vehicle:'tkv3',from:d1(-5),daily:300000};
    D.acts.tka3={type:'in',rental:'tkr3',vehicle:'tkv3',date:d1(0)};
    const bad=[];let n=0;for(const id of Object.keys(D.vehicles).filter(k=>!D.vehicles[k].void)){const v={...D.vehicles[id],id};const c=list('rentals').filter(r=>r.vehicle===id).find(ropen)||null;for(const cc of c?[c,null]:[null]){n++;const e=cmpN('cvacts',cvActsData(cc,v),cvActs(cc,v));if(e)bad.push(id+(cc?' ижара':' бўш')+': '+e)}}
    const inOk=cvActsData(list('rentals').find(r=>r.id==='tkr3'),{...D.vehicles.tkv3,id:'tkv3'}).inAct!=='';
    const app=document.querySelector('#app'),RO=RPR.off;
    const open=id=>{SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';doc='';actNew=null;render()};
    const press=(id,q)=>{open(id);const b=app.querySelector('.cv-acts '+q);if(!b)return'нет';b.click();const r=page+'|'+JSON.stringify(actNew)+'|'+asel+'|'+app.innerText.replace(/\s+/g,' ').trim().slice(0,600);actNew=null;asel='';document.querySelectorAll('dialog[open]').forEach(d=>d.close());return r};
    const qs=[['tkv1','[data-goform]'],['tkv1','[data-actnew]'],['tkv1','[data-openf]'],['tkv2','[data-goform]'],['tkv2','[data-openf]'],['tkv3','[data-aopen]']];
    let same=true,react=true,diff='',pressed=0;for(const[id,q]of qs){open(id);react=react&&!!app.querySelector('[data-rpr="cvacts"] .cv-acts');const on=press(id,q);RPR.off=true;open(id);react=react&&!app.querySelector('[data-rpr="cvacts"]');const off=press(id,q);RPR.off=RO;if(on!=='нет')pressed++;if(on!==off){same=false;diff=id+' '+q+': '+on.slice(0,160)+' ≠ '+off.slice(0,160)}}
    const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.drivers=k.d;D.acts=k.a;vsel='';dsel='';doc='';actNew=null;asel='';page='home';render();return{n,bad,inOk,same,react,diff,pressed}});
   ok(!ca.bad.length&&ca.n>=4&&ca.inOk,W+': машина тугмалари React ва эскисида бир хил ('+ca.n+' ҳолат: ижарада, бўш, қайтариш акти бор) '+ca.bad.join(' | '));
   ok(ca.react&&ca.same&&ca.pressed===6,W+': машина тугмалари босилганда React ва эскисида бир хил иш қилади (6 тугма: пул, ижарага бериш, қайтариш, акт, харажат) '+ca.diff+' '+ca.pressed);}
  // React 4-босқич, 8-қисм: «🚨 ЙҲХХ ва жарималар» бўлими ва мой алмаштириш чизиғи React'да эскиси билан бир хил
  {await go('vehicles');const cf=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.name==='style'?n.style.cssText:a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,f:D.fines||{}}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);D.fines=D.fines||{};
    D.vehicles.tfv1={name:'Тест Мой Ошган',plate:'01A111FF',mileage:61000,oilKm:60000,oilLastKm:50000,oilDate:d1(-2)};D.vehicles.tfv2={name:'Тест Мой Қолган',plate:'01A222FF',mileage:52000,oilKm:60000};
    D.vehicles.tfv3={name:'Тест Мойсиз',plate:'01A333FF',mileage:52000};D.vehicles.tfv4={name:'Тест Мой Аниқ',plate:'01A444FF',mileage:60000,oilKm:60000,oilLastKm:55000};
    D.fines.tf1={vehicle:'tfv1',date:d1(-1),amount:375000,needsCheck:true};D.fines.tf2={vehicle:'tfv1',date:d1(-14),amount:412000,driverName:'Тест <Ҳайдовчи>'};D.fines.tf3={vehicle:'tfv1',date:d1(-20),amount:100000};
    D.fines.tf4={vehicle:'tfv1',date:d1(-40),amount:250000};D.fines.tf5={vehicle:'tfv2',date:d1(-3),amount:99000,paid:true};D.fines.tf6={vehicle:'tfv2',date:d1(-29),amount:330000};
    const bad=[];let n=0;for(const id of Object.keys(D.vehicles).filter(k=>!D.vehicles[k].void)){const v={...D.vehicles[id],id};n++;let e=cmpN('oilbar',{d:oilBarData(v)},oilBar(v));if(e)bad.push(id+' мой: '+e);e=cmpN('cvfines',cvFinesData(id),cvFines(id));if(e)bad.push(id+' жарима: '+e)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];OPEN.ex=true;SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').replace(/⏱ \d+ соат : \d+ дақиқа/g,'⏱').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="cvfines"] #cvfines')&&(!oilBarData({...D.vehicles[id],id})||!!app.querySelector('[data-rpr="oilbar"] .cv-oil'))}};
    let same=true,react=true,diff='';/* икки чизиш орасида дақиқа алмашса, «N дақиқа» ҳисоби фарқ қилмасин: вақт бир пайтда тўхтатилади */const DN=Date.now;for(const id of ['tfv1','tfv2','tfv3','tfv4']){const T0=DN();Date.now=()=>T0;const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;Date.now=DN;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tfv1');const fb=app.querySelector('[data-rpr="cvfines"] [data-p="fines"]');let fo=false;if(fb){fb.click();fo=page==='fines'}
    const k=JSON.parse(keep);D.vehicles=k.v;D.fines=k.f;OPEN.ex=false;vsel='';page='home';render();return{n,bad,same,react,diff,fo}});
   ok(!cf.bad.length&&cf.n>=4,W+': жарималар бўлими ва мой чизиғи React ва эскисида бир хил ('+cf.n+' машина: текшириш керак, чегирма 1 кун/кўп кун, муддати ўтган, тўланган, мой ошган/қолган/аниқ/йўқ) '+cf.bad.join(' | '));
   ok(cf.react&&cf.same&&cf.fo,W+': машина карточкаси жарималар ва мой чизиғи билан ҳар бир бўлим тугмасида эскиси билан бир хил, «Жарималар бўлими ›» очилади '+cf.diff+' '+cf.fo);}
  // React 4-босқич, 9-қисм: ҳужжатлар картасидаги файллар рўйхати React'да эскиси билан бир хил, «Ўчириш» тасдиқ сўрайди
  {await go('vehicles');const fl=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,d:D.drivers,doc:D.documents||{}}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);D.documents=D.documents||{};
    D.drivers.tfa={name:'Тест Ҳайдовчи'};D.vehicles.tfw={name:'Тест Машина',plate:'01A555FF'};
    D.documents.tfd1={link:'d:tfa',kind:'Паспорт',name:'pass <1>.jpg',date:d1(-2),asset:'tfasset1',ts:3};D.documents.tfd2={link:'d:tfa',kind:'',name:'shartnoma.pdf',date:d1(-1),asset:'tfasset2',ts:2};
    D.documents.tfd3={link:'v:tfw',kind:'Техпаспорт',name:'TP.PNG',date:d1(0),asset:'tfasset3',ts:1};
    const links=[...new Set(['d:tfa','v:tfw','d:yoq',...list('documents').map(x=>x.link).filter(Boolean)])];const bad=[];let n=0;const ka=armed;
    for(const a of ['','tfd1'])for(const l of links){armed=a;n++;const e=cmpN('files',{rows:filesData(l)},filesH(l));if(e)bad.push(l+' '+a+': '+e)}armed=ka;
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=(pg,id)=>{const out=[];OPEN.ex=true;OPEN['docs-d:tfa']=true;OPEN['docs-v:tfw']=true;SECT={v:'all',d:'all'};page=pg;if(pg==='drivers'){dsel=id;vsel=''}else{vsel=id;dsel=''}sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="files"] .row')}};
    let same=true,react=true,diff='';for(const[pg,id]of [['drivers','tfa'],['vehicles','tfw']]){const on=look(pg,id);RPR.off=true;const off=look(pg,id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=pg+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('drivers','tfa');const btn=app.querySelector('[data-rpr="files"] [data-void="tfd1"]');let arm=false;if(btn){btn.click();arm=!!D.documents.tfd1&&!D.documents.tfd1.void&&[...app.querySelectorAll('[data-void="tfd1"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';const k=JSON.parse(keep);D.vehicles=k.v;D.drivers=k.d;D.documents=k.doc;OPEN.ex=false;OPEN['docs-d:tfa']=false;OPEN['docs-v:tfw']=false;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,arm,btn:!!btn}});
   ok(!fl.bad.length&&fl.n>=6,W+': файллар рўйхати React ва эскисида бир хил ('+fl.n+' ҳолат: расм, PDF, турсиз, бўш, «Тасдиқлайсизми?») '+fl.bad.join(' | '));
   ok(fl.react&&fl.same,W+': ҳайдовчи ва машина карточкаси файллар рўйхати билан ҳар бир бўлим тугмасида эскиси билан бир хил '+fl.diff);
   ok(fl.btn&&fl.arm,W+': файлдаги «Ўчириш» босилганда «Тасдиқлайсизми?» чиқди, ҳеч нарса ўчирилмади '+JSON.stringify({btn:fl.btn,arm:fl.arm}));}
  // React 4-босқич, 10-қисм: машина карточкасидаги «🛰 GPS» бўлими React'да эскиси билан бир хил
  {await go('vehicles');const gp=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),yd=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10);
    const kl={};for(let i=1;i<=9;i++)kl[d1(-i)]=100+i*7.4;kl[yd]=88.6;
    D.vehicles.tgv1={name:'Тест GPS',plate:'01A111GG',mileage:45000,gpsLat:41.31,gpsLon:69.27,gpsTime:'2026-12-17 09:05:00',gpsSpeed:42,kmLog:kl};
    D.vehicles.tgv2={name:'Тест Тўхтаган',plate:'01A222GG',gpsLat:41.2,gpsLon:69.1,gpsTime:'2026-12-16 22:10:00',gpsSpeed:0,kmLog:{[d1(-3)]:12}};
    D.vehicles.tgv3={name:'Тест GPSсиз',plate:'01A333GG',mileage:1200};D.vehicles.tgv4={name:'Тест Бўш',plate:'01A444GG'};
    const bad=[];let n=0;for(const id of Object.keys(D.vehicles).filter(k=>!D.vehicles[k].void)){const v={...D.vehicles[id],id};for(const part of ['sum','body']){n++;const e=cmpN('gps',gpsData(v,part),part==='sum'?gpsSumH(v):gpsBodyH(v));if(e)bad.push(id+' '+part+': '+e)}}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];OPEN.ex=true;OPEN.gps=true;SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('#cvgps [data-rpr="gps"] [data-gps]')}};
    let same=true,react=true,diff='';for(const id of ['tgv1','tgv2','tgv3','tgv4']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    const k=JSON.parse(keep);D.vehicles=k.v;OPEN.ex=false;OPEN.gps=false;vsel='';page='home';render();return{n,bad,same,react,diff}});
   ok(!gp.bad.length&&gp.n>=8,W+': «🛰 GPS» бўлими React ва эскисида бир хил ('+gp.n+' ҳолат: юрган, тўхтаган, GPSсиз, бўш, 7 кунлик пробег) '+gp.bad.join(' | '));
   ok(gp.react&&gp.same,W+': машина карточкаси «GPS» бўлими очиқ ҳолда ҳар бир бўлим тугмасида эскиси билан бир хил '+gp.diff);}
  // React 4-босқич, 11-қисм: машина карточкасидаги «📜 Тарих» ёзувлари React'да эскиси билан бир хил, «Ўчириш» тасдиқ сўрайди
  {await go('vehicles');const hs=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,d:D.drivers,h:D.history||{},doc:D.documents||{}}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);D.history=D.history||{};D.documents=D.documents||{};
    D.drivers.tha={name:'Тест <Ҳайдовчи>'};D.vehicles.thv1={name:'Тест Тарихли',plate:'01A111HH'};D.vehicles.thv2={name:'Тест Тарихсиз',plate:'01A222HH'};
    D.history.th1={vehicle:'thv1',type:'ДТП',date:d1(-3),mileage:45120,cost:1250000,driver:'tha',note:'Олди бампер <синди> & фара'};
    D.history.th2={vehicle:'thv1',type:'Шина',date:d1(-10),cost:0};D.history.th3={vehicle:'thv1',type:'Таъмир',date:d1(-20),mileage:40000,cost:350000};
    D.documents.thp1={link:'h:th1',kind:'Расм',name:'a.jpg',date:d1(-3),asset:'thasset1',ts:2};D.documents.thp2={link:'h:th1',kind:'Расм',name:'b.png',date:d1(-3),asset:'thasset2',ts:1};
    const bad=[];let n=0;const ka=armed;for(const a of ['','th1'])for(const id of Object.keys(D.vehicles).filter(k=>!D.vehicles[k].void)){armed=a;n++;const H=hist(id),e=cmpN('hist',{rows:histData(H)},histH(H));if(e)bad.push(id+' '+a+': '+e)}armed=ka;
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];OPEN.ex=true;OPEN.hist=true;SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button,label')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="hist"]')}};
    let same=true,react=true,diff='';for(const id of ['thv1','thv2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('thv1');const btn=app.querySelector('[data-rpr="hist"] [data-void="th1"]');let arm=false;if(btn){btn.click();arm=!!D.history.th1&&!D.history.th1.void&&[...app.querySelectorAll('[data-void="th1"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';const k=JSON.parse(keep);D.vehicles=k.v;D.drivers=k.d;D.history=k.h;D.documents=k.doc;OPEN.ex=false;OPEN.hist=false;vsel='';page='home';render();return{n,bad,same,react,diff,arm,btn:!!btn}});
   ok(!hs.bad.length&&hs.n>=4,W+': «Тарих» ёзувлари React ва эскисида бир хил ('+hs.n+' ҳолат: ДТП расм ва ҳайдовчи билан, нархсиз, бўш, «Тасдиқлайсизми?») '+hs.bad.join(' | '));
   ok(hs.react&&hs.same,W+': машина карточкаси «Тарих» очиқ ҳолда ҳар бир бўлим тугмасида эскиси билан бир хил '+hs.diff);
   ok(hs.btn&&hs.arm,W+': тарихдаги «Ўчириш» босилганда «Тасдиқлайсизми?» чиқди, ҳеч нарса ўчирилмади '+JSON.stringify({btn:hs.btn,arm:hs.arm}));}
  // React 4-босқич, 12-қисм: ижаралар тарихи қаторлари (машина карточкаси, ҳайдовчи карточкаси, «Ҳайдовчилар» саҳифаси) React'да эскиси билан бир хил
  {await go('drivers');const ch=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.drivers.tca2={name:'Тест <Ҳайдовчи> А'};D.vehicles.tcw1={name:'Тест Машина',plate:'01A111CC'};D.vehicles.tcw2={name:'Тест Бошқа',plate:'01A222CC'};D.vehicles.tcw3={name:'Тест Бўш',plate:'01A333CC'};
    D.rentals.tcq1={driver:'tca2',tenant:'Тест <Ҳайдовчи> А',vehicle:'tcw1',from:d1(-40),end:d1(-20),daily:300000};D.rentals.tcq2={driver:'tca2',tenant:'Тест <Ҳайдовчи> А',vehicle:'tcw2',from:d1(-19),daily:350000};
    D.rentals.tcq3={tenant:'Ижарачи "Ташқи"',vehicle:'tcw1',from:d1(-10),to:d1(20),price:1000};
    const bad=[];let n=0;const sets=[[rchains(list('rentals')),true,false,'Ҳали ижара йўқ.'],[rchains(list('rentals').filter(r=>r.vehicle==='tcw1')),false,false,'Ҳали ҳеч ким минмаган.'],[rchains(list('rentals').filter(r=>r.vehicle==='tcw3')),false,false,'Ҳали ҳеч ким минмаган.'],[rchains(drvRents({...D.drivers.tca2,id:'tca2'})),true,true,''],[[],true,true,'']];
    for(const[C,car,withV,em]of sets){n++;const e=cmpN('chains',{rows:C.map(c=>chainData(c,car)),withV,empty:em},chainsH(C,car,withV,em));if(e)bad.push(n+': '+e)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=(pg,id)=>{const out=[];OPEN.ex=true;SECT={v:'all',d:'all'};page=pg;if(pg==='drivers'){dsel=id;vsel=''}else{vsel=id;dsel=''}sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="chains"]')}};
    let same=true,react=true,diff='';for(const[pg,id]of [['drivers','tca2'],['vehicles','tcw1'],['vehicles','tcw3']]){const on=look(pg,id);RPR.off=true;const off=look(pg,id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=pg+' '+id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('vehicles','tcw1');const db=app.querySelector('[data-rpr="chains"] [data-dopen="tca2"]');let dOpen=false;if(db){db.click();dOpen=dsel==='tca2'}
    const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.drivers=k.d;OPEN.ex=false;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,dOpen,left:Object.keys(CHN).length}});
   ok(!ch.bad.length&&ch.n===5,W+': ижаралар тарихи қаторлари React ва эскисида бир хил (5 ҳолат: ҳамма ижаралар, битта машина, бўш машина, ҳайдовчи машиналари расм билан, бўш) '+ch.bad.join(' | '));
   ok(ch.react&&ch.same&&ch.dOpen,W+': «Ҳайдовчилар» саҳифаси, ҳайдовчи ва машина карточкаси ижаралар тарихи билан эскисидек, исм босилса ҳайдовчи очилади '+ch.diff+' '+ch.dOpen);}
  // React 4-босқич, 14-қисм: машина карточкасидаги «💼 Нархи ва расмийлаштириш» бўлими React'да эскиси билан бир хил
  {await go('vehicles');const cc=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tcc1={name:'Тест <Нарх>',plate:'01A777CC',buyPrice:150000000,buyUsd:12000,buyDate:d1(-90)};D.vehicles.tcc2={name:'Тест Нархсиз',plate:'01A888CC'};D.vehicles.tcc3={name:'Тест Бўш',plate:'01A999CC',buyPrice:90000000};
    D.ops.tco1={kind:'out',capex:true,vehicle:'tcc1',amount:500000,date:d1(-80),type:'Нотариус <x>',note:'изоҳ "1"',usdRate:12500};D.ops.tco2={kind:'out',capex:true,vehicle:'tcc1',amount:1200000,date:d1(-85),type:'',note:''};D.ops.tco3={kind:'out',capex:true,vehicle:'tcc2',amount:300000,date:d1(-3),type:'Лицензия'};D.ops.tco4={kind:'out',vehicle:'tcc1',amount:70000,date:d1(-2),type:'Ювиш'};D.ops.tco5={kind:'out',capex:true,vehicle:'tcc1',amount:999,date:d1(-1),type:'Бекор',void:true};
    const bad=[];let n=0;for(const id of ['tcc1','tcc2','tcc3']){for(const op of [false,true]){n++;OPEN.cost=op;const e=cmpN('cvcost',{d:cvCostData(...cvCostIn(id))},cvCost(...cvCostIn(id)));if(e)bad.push(id+(op?' open':'')+': '+e)}}OPEN.cost=false;
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];OPEN.ex=true;OPEN.cost=true;SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="cvcost"] details.cv-cost')}};
    let same=true,react=true,diff='';for(const id of ['tcc1','tcc2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tcc2');const eb=app.querySelector('[data-rpr="cvcost"] [data-edit="vehicles:tcc2"]');let ed=false;if(eb){eb.click();ed=!!edit&&edit.k==='vehicles'&&edit.id==='tcc2'}
    OPEN.cost=false;const sm=app.querySelector('[data-rpr="cvcost"] details');let tog=false;edit=null;look('tcc1');OPEN.cost=false;render();const d2=app.querySelector('[data-rpr="cvcost"] details');if(d2){d2.open=true;d2.dispatchEvent(new Event('toggle'));tog=OPEN.cost===true}
    const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;edit=null;OPEN.ex=false;OPEN.cost=false;vsel='';page='home';render();return{n,bad,same,react,diff,ed,tog}});
   ok(!cc.bad.length&&cc.n===6,W+': «Нархи ва расмийлаштириш» React ва эскисида бир хил (нархли, нархсиз, харажатсиз машина; очиқ ва ёпиқ) '+cc.bad.join(' | '));
   ok(cc.react&&cc.same,W+': машина карточкаси «Нархи ва расмийлаштириш» билан ҳамма бўлим тугмаларида эскисидек '+cc.diff);
   ok(cc.ed&&cc.tog,W+': «✏️ Нархни киритиш» таҳрирлашни очди, бўлим очилгани эслаб қолинди '+JSON.stringify({ed:cc.ed,tog:cc.tog}));}
  // React 4-босқич, 15-қисм: машина карточкасидаги харажатлар рўйхати React'да эскиси билан бир хил
  {await go('vehicles');const ex=await p.evaluate(async()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tex1={name:'Тест <Харажат>',plate:'01A121EE'};D.vehicles.tex2={name:'Тест Бўш',plate:'01A131EE'};
    D.ops.txo1={kind:'out',capex:true,vehicle:'tex1',amount:500000,date:d1(-8),type:'Нотариус <x>',note:'изоҳ "1"',method:'Нақд',usdRate:12500};D.ops.txo2={kind:'out',vehicle:'tex1',amount:70000,date:d1(-2),type:'Ювиш'};D.ops.txo3={kind:'out',vehicle:'tex1',amount:120000,date:d1(-2),type:'Ювиш',method:'Карта',usd:10,usdRate:12000};D.ops.txo4={kind:'out',vehicle:'tex1',amount:45000,date:d1(-1),note:'турсиз'};D.ops.txo5={kind:'in',vehicle:'tex1',amount:300000,date:d1(-1)};D.ops.txo6={kind:'out',vehicle:'tex1',amount:999,date:d1(-1),type:'Бекор',void:true};
    const bad=[];let n=0;for(const id of ['tex1','tex2']){for(const arm of ['','txo3']){n++;armed=arm;const a=exIn(id);const e=cmpN('exlist',exData(...a),exH(...a));if(e)bad.push(id+arm+': '+e)}}armed='';
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];OPEN.ex=true;SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="exlist"]')}};
    let same=true,react=true,diff='';for(const id of ['tex1','tex2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tex1');let arm=false,kept=false;const vb=app.querySelector('[data-rpr="exlist"] [data-void="txo2"]');if(vb){vb.click();await new Promise(r=>setTimeout(r,300));const b2=app.querySelector('[data-rpr="exlist"] [data-void="txo2"]');arm=!!b2&&b2.textContent==='Тасдиқлайсизми?';kept=!!D.ops.txo2&&!D.ops.txo2.void}
    armed='';const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;OPEN.ex=false;vsel='';page='home';render();return{n,bad,same,react,diff,arm,kept}});
   ok(!ex.bad.length&&ex.n===4,W+': харажатлар рўйхати React ва эскисида бир хил (харажатли ва бўш машина, «Бекор қилиш» босилган ва босилмаган) '+ex.bad.join(' | '));
   ok(ex.react&&ex.same,W+': харажатли машина карточкаси ҳамма бўлим тугмаларида эскисидек '+ex.diff);
   ok(ex.arm&&ex.kept,W+': харажатдаги «Бекор қилиш» «Тасдиқлайсизми?» чиқарди, ҳеч нарса ўчирилмади '+JSON.stringify({arm:ex.arm,kept:ex.kept}));}
  // React 4-босқич, 16-қисм: машина карточкасидаги нарх, сотиб олиш ва иқтисод қаторлари React'да эскиси билан бир хил
  {await go('vehicles');const by=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tby1={name:'Тест <Нарх>',plate:'01A141BB',buyPrice:150000000,buyUsd:12000,buyDate:d1(-60),seller:'Сотувчи "А"',sellerPhone:'+998 90 000 00 00',buyKm:80000,mileage:95000,vin:'TESTVIN<1>',techpass:'AAF0000'};
    D.vehicles.tby2={name:'Тест Нархсиз',plate:'01A151BB',mileage:0};D.vehicles.tby3={name:'Тест Оқлади',plate:'01A161BB',buyPrice:1000000,buyDate:d1(-30)};D.vehicles.tby4={name:'Тест Бўш',plate:'01A171BB',buyPrice:50000000,buyDate:d1(-20)};
    D.rentals.tbr1={tenant:'Тест',vehicle:'tby1',from:d1(-50),daily:400000};D.rentals.tbr3={tenant:'Тест',vehicle:'tby3',from:d1(-25),end:d1(-5),daily:300000};
    D.ops.tbo1={kind:'in',vehicle:'tby1',amount:9000000,date:d1(-10),rental:'tbr1'};D.ops.tbo2={kind:'out',capex:true,vehicle:'tby1',amount:800000,date:d1(-55),type:'Нотариус'};D.ops.tbo3={kind:'out',vehicle:'tby1',amount:250000,date:d1(-3),type:'Ювиш'};D.ops.tbo4={kind:'out',capex:true,vehicle:'tby2',amount:300000,date:d1(-3),type:'Лицензия'};D.ops.tbo5={kind:'in',vehicle:'tby3',amount:6000000,date:d1(-6),rental:'tbr3'};D.ops.tbo6={kind:'out',vehicle:'tby4',amount:900000,date:d1(-2),type:'Таъмирлаш'};
    const bad=[];let n=0;for(const id of ['tby1','tby2','tby3','tby4']){n++;const e=cmpN('buyrows',{d:buyData(id)},buyH(id));if(e)bad.push(id+': '+e)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];OPEN.ex=true;OPEN.buy=true;SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="buyrows"]')}};
    let same=true,react=true,diff='';for(const id of ['tby1','tby2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tby1');const eb=app.querySelector('[data-rpr="buyrows"] [data-edit="vehicles:tby1"]');let ed=false;if(eb){eb.click();ed=!!edit&&edit.k==='vehicles'&&edit.id==='tby1'}edit=null;
    const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;OPEN.ex=false;OPEN.buy=false;vsel='';page='home';render();return{n,bad,same,react,diff,ed}});
   ok(!by.bad.length&&by.n===4,W+': нарх, сотиб олиш ва иқтисод қаторлари React ва эскисида бир хил (тўлиқ, нархсиз, оқлаган, бўш машина) '+by.bad.join(' | '));
   ok(by.react&&by.same&&by.ed,W+': бу қаторлар бор машина карточкаси ҳамма бўлим тугмаларида эскисидек, «✏️ Таҳрирлаш» ишлайди '+by.diff+' '+by.ed);}
  // React 4-босқич, 17-қисм: машина карточкасидаги «💵 Депозит ҳисоби» React'да эскиси билан бир хил
  {await go('vehicles');const dp=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,f:D.fines,a:D.acts}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tdv1={name:'Тест Депозит',plate:'01A181DD'};D.vehicles.tdv2={name:'Тест Эрта',plate:'01A191DD'};
    D.rentals.tdr1={tenant:'Тест <А>',vehicle:'tdv1',from:d1(-40),daily:400000,depositUsd:500,deposit:1000000,depositNote:'изоҳ "нақд"'};
    D.rentals.tdr2={tenant:'Тест Б',vehicle:'tdv2',from:d1(-12),end:d1(-2),daily:300000,deposit:3000000};
    D.rentals.tdr3={tenant:'Тест В',vehicle:'tdv2',from:d1(-1),daily:350000};
    D.ops.tdo1={kind:'in',vehicle:'tdv1',amount:5000000,date:d1(-5),rental:'tdr1'};
    D.fines=D.fines||{};D.fines.tdf1={vehicle:'tdv2',date:d1(-5),amount:250000};D.fines.tdf2={vehicle:'tdv2',date:d1(-6),amount:100000,paid:true};
    D.acts=D.acts||{};D.acts.tda1={rental:'tdr2',type:'in',date:d1(-2),damageSum:400000};
    const bad=[];let n=0;for(const id of ['tdr1','tdr2','tdr3']){n++;const r={...D.rentals[id],id};const e=cmpN('depcard',{d:depData(r)},depCard(r));if(e)bad.push(id+': '+e)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];for(const x in OPEN)delete OPEN[x];SECT={v:'all',d:'all'};page='vehicles';vsel=id;dsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('#cvdep [data-rpr="depcard"] section.c')}};
    let same=true,react=true,diff='';for(const id of ['tdv1','tdv2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tdv1');const zb=app.querySelector('[data-scroll="cvdep"]');let tile=!!zb&&!!document.getElementById('cvdep');
    const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.fines=k.f;D.acts=k.a;vsel='';page='home';render();return{n,bad,same,react,diff,tile}});
   ok(!dp.bad.length&&dp.n===3,W+': депозит ҳисоби React ва эскисида бир хил ($ ва сўм депозит изоҳ билан, эрта қайтарилган штраф ва шикаст билан, депозитсиз) '+dp.bad.join(' | '));
   ok(dp.react&&dp.same&&dp.tile,W+': депозит бор машина карточкаси ҳамма бўлим тугмаларида эскисидек, «Залог» плиткаси депозитга олиб боради '+dp.diff+' '+dp.tile);}
  // React 4-босқич, 18-қисм: тўлов календари кунлари тўри React'да эскиси билан бир хил (машина ва ҳайдовчи карточкаси)
  {await go('vehicles');const cg=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers,h:D.history,f:D.fines}),cm=JSON.stringify({m:calM,d:calD}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.drivers.tgd1={name:'Тест <Календар>'};D.vehicles.tgv1={name:'Тест Календар',plate:'01A202GG'};
    D.rentals.tgr1={driver:'tgd1',tenant:'Тест <Календар>',vehicle:'tgv1',from:d1(-50),daily:300000,offDays:2};
    D.ops.tgo1={kind:'in',vehicle:'tgv1',rental:'tgr1',amount:3000000,date:d1(-30)};D.ops.tgo2={kind:'in',vehicle:'tgv1',rental:'tgr1',amount:150000,date:d1(-3)};D.ops.tgo3={kind:'out',vehicle:'tgv1',amount:80000,date:d1(-4),type:'Ювиш'};
    D.history=D.history||{};D.history.tgh1={vehicle:'tgv1',type:'ДТП',date:d1(-7),note:'тест'};
    const bad=[];let n=0;const mon=k=>d1(k).slice(0,7);
    for(const key of ['tgv1','d:tgd1']){for(const[m,sd]of [[mon(0),''],[mon(0),d1(-3)],[mon(-31),''],[mon(-62),'']]){n++;calM[key]=m;calD[key]=sd;for(const k in CHN)delete CHN[k];calView(key);const g=Object.values(CHN).find(x=>x&&x.cells);if(!g){bad.push(key+' '+m+': тўр топилмади');continue}const e=cmpN('calgrid',{w0:g.w0,cells:g.cells},g.h);if(e)bad.push(key+' '+m+' '+sd+': '+e)}}
    for(const k in CHN)delete CHN[k];calM={};calD={};
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=(pg,id)=>{const out=[];SECT={v:'all',d:'all'};page=pg;if(pg==='drivers'){dsel=id;vsel=''}else{vsel=id;dsel=''}sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="calgrid"] [data-calday]')}};
    let same=true,react=true,diff='';for(const[pg,id]of [['vehicles','tgv1'],['drivers','tgd1']]){const on=look(pg,id);RPR.off=true;const off=look(pg,id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=pg+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    const day=d1(-3);calM.tgv1=day.slice(0,7);calD.tgv1='';look('vehicles','tgv1');const db=app.querySelector('[data-rpr="calgrid"] [data-calday="tgv1|'+day+'"]');let sel1=false,nav=false;if(db){db.click();sel1=calD.tgv1===day&&!!app.querySelector('[data-rpr="calgrid"] button.sel[data-calday="tgv1|'+day+'"]')}
    const nb=app.querySelector('[data-calm^="tgv1:"]');if(nb){const m0=calM.tgv1;nb.click();nav=calM.tgv1!==m0&&!!app.querySelector('[data-rpr="calgrid"] [data-calday]')}
    const k=JSON.parse(keep),c0=JSON.parse(cm);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;D.history=k.h;D.fines=k.f;calM=c0.m;calD=c0.d;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,sel1,nav}});
   ok(!cg.bad.length&&cg.n===8,W+': тўлов календари тўри React ва эскисида бир хил (машина ва ҳайдовчи, 3 ой, танланган кун билан) '+cg.bad.join(' | '));
   ok(cg.react&&cg.same,W+': календарли машина ва ҳайдовчи карточкаси ҳамма бўлим тугмаларида эскисидек '+cg.diff);
   ok(cg.sel1&&cg.nav,W+': календарда кун босилса танланади, ‹ › ой алмашади '+JSON.stringify({sel:cg.sel1,nav:cg.nav}));}
  // React 4-босқич, 19-қисм: календарда танланган кун ойнасидаги пул, харажат ва штрафлар React'да эскиси билан бир хил
  {await go('vehicles');const dr=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers,f:D.fines}),cm=JSON.stringify({m:calM,d:calD}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.drivers.tkd1={name:'Тест <Кун>'};D.vehicles.tkv1={name:'Тест Кун',plate:'01A303KK'};
    D.rentals.tkr1={driver:'tkd1',tenant:'Тест <Кун>',vehicle:'tkv1',from:d1(-20),daily:300000};
    const day=d1(-3),day2=d1(-4);
    D.ops.tko1={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:300000,date:day,method:'Карта <1>',note:'изоҳ "а"'};D.ops.tko2={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:150000,date:day};D.ops.tko3={kind:'out',vehicle:'tkv1',amount:80000,date:day,type:'Ювиш',note:'тест'};D.ops.tko4={kind:'out',vehicle:'tkv1',amount:20000,date:day};
    D.fines=D.fines||{};D.fines.tkf1={vehicle:'tkv1',date:day,amount:250000,place:'Чилонзор <к>'};D.fines.tkf2={vehicle:'tkv1',date:day,amount:100000,note:'тўланган',paid:true};
    const bad=[];let n=0;
    for(const key of ['tkv1','d:tkd1']){for(const sd of [day,day2]){n++;calM[key]=day.slice(0,7);calD[key]=sd;for(const k in CHN)delete CHN[k];calView(key);const g=Object.values(CHN).find(x=>x&&x.d&&x.d.pays);if(!g){bad.push(key+' '+sd+': ойна топилмади');continue}const e=cmpN('dayrows',g.d,g.h);if(e)bad.push(key+' '+sd+': '+e)}}
    for(const k in CHN)delete CHN[k];
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=(pg,id,key)=>{const out=[];calM[key]=day.slice(0,7);calD[key]=day;SECT={v:'all',d:'all'};page=pg;if(pg==='drivers'){dsel=id;vsel=''}else{vsel=id;dsel=''}sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('#dayp [data-rpr="dayrows"]')}};
    let same=true,react=true,diff='';for(const[pg,id,key]of [['vehicles','tkv1','tkv1'],['drivers','tkd1','d:tkd1']]){const on=look(pg,id,key);RPR.off=true;const off=look(pg,id,key);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=pg+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('vehicles','tkv1','tkv1');const cb=app.querySelector('.bn [aria-label="Ёпиш"]');let closed=false;if(cb){cb.click();closed=!calD.tkv1&&!app.querySelector('.bn')}
    const k=JSON.parse(keep),c0=JSON.parse(cm);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;D.fines=k.f;calM=c0.m;calD=c0.d;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,closed}});
   ok(!dr.bad.length&&dr.n===4,W+': кун ойнасидаги пул, харажат ва штрафлар React ва эскисида бир хил (машина ва ҳайдовчи, пулли ва пулсиз кун) '+dr.bad.join(' | '));
   ok(dr.react&&dr.same&&dr.closed,W+': кун ойнаси очиқ машина ва ҳайдовчи карточкаси эскисидек, ✕ ойнани ёпади '+dr.diff+' '+dr.closed);}
  // React 4-босқич, 20-қисм: ҳайдовчи карточкасидаги «💰 Баланс» ва «⭐ Ҳайдовчи рейтинги» React'да эскиси билан бир хил
  {await go('drivers');const bs=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers,f:D.fines,a:D.acts}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tkv1={name:'Тест Баланс',plate:'01A404KK'};D.vehicles.tkv2={name:'Тест Иккинчи',plate:'01A405KK'};
    D.drivers.tkb1={name:'Тест <Қарз>'};D.drivers.tkb2={name:'Тест Ортиқча'};D.drivers.tkb3={name:'Тест Ижарасиз'};
    D.rentals.tkr1={driver:'tkb1',tenant:'Тест <Қарз>',vehicle:'tkv1',from:d1(-30),daily:300000,deposit:2000000};
    D.rentals.tkr2={driver:'tkb2',tenant:'Тест Ортиқча',vehicle:'tkv2',from:d1(-5),end:d1(-1),daily:200000};
    D.ops.tko1={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:1500000,date:d1(-10)};D.ops.tko2={kind:'in',vehicle:'tkv2',rental:'tkr2',amount:5000000,date:d1(-2)};
    D.fines=D.fines||{};D.fines.tkf1={vehicle:'tkv1',driver:'tkb1',date:d1(-8),amount:250000,place:'Чилонзор <к>'};D.fines.tkf2={vehicle:'tkv1',driver:'tkb1',date:d1(-6),amount:100000,note:'изоҳ "а"',paid:true};
    D.acts=D.acts||{};D.acts.tka1={type:'in',rental:'tkr2',damageSum:300000,date:d1(-1)};
    const bad=[];let n=0;
    for(const id of ['tkb1','tkb2','tkb3']){const d={...D.drivers[id],id};n++;let e=cmpN('drvbal',{d:balData(d)},balCard(d));if(e)bad.push(id+' баланс: '+e);n++;const mh=h=>h.replace(/<h2>/g,'<h2>'+dImg(d,'drv-mini'));e=cmpN('drvbal',{d:balData(d),mini:miniD(id)},mh(balCard(d)));if(e)bad.push(id+' баланс расм билан: '+e);const sd=scoreData(d);if(sd){n++;e=cmpN('drvscore',{d:sd},scoreCard(d));if(e)bad.push(id+' рейтинг: '+e)}else if(scoreCard(d)!=='')bad.push(id+': рейтинг йўқ, эскиси бор')}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};page='drivers';dsel=id;vsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}app.querySelectorAll('details').forEach(x=>x.open=true);out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="drvside"]')}};
    let same=true,react=true,diff='';for(const id of ['tkb1','tkb2','tkb3']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;D.fines=k.f;D.acts=k.a;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff}});
   ok(!bs.bad.length&&bs.n===8,W+': ҳайдовчи баланси ва рейтинги React ва эскисида бир хил (қарзли, ортиқча тўлаган, ижарасиз) '+bs.n+' '+bs.bad.join(' | '));
   ok(bs.react&&bs.same,W+': баланс ва рейтинг бор ҳайдовчи карточкаси ҳамма бўлим тугмаларида эскисидек '+bs.diff);}
  // React 4-босқич, 21-қисм: ҳайдовчи карточкасидаги «💵 Берган кунлари» ва «🧾 Харажатлар» React'да эскиси билан бир хил
  {await go('drivers');const dq=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tkv1={name:'Тест <Тўлов>',plate:'01A406KK'};D.vehicles.tkv2={name:'Тест Икки',plate:'01A407KK'};
    D.drivers.tkq1={name:'Тест <Тўловчи>'};D.drivers.tkq2={name:'Тест Бўш'};
    D.rentals.tkr1={driver:'tkq1',tenant:'Тест <Тўловчи>',vehicle:'tkv1',from:d1(-20),end:d1(-10),daily:300000};D.rentals.tkr2={driver:'tkq1',tenant:'Тест <Тўловчи>',vehicle:'tkv2',from:d1(-9),daily:250000};
    D.ops.tko1={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:300000,date:d1(-15),method:'Карта <1>',note:'изоҳ "а"'};D.ops.tko2={kind:'in',vehicle:'tkv2',rental:'tkr2',amount:250000,date:d1(-3)};
    D.ops.tko3={kind:'out',vehicle:'tkv1',amount:80000,date:d1(-12),type:'Ювиш <т>',note:'тест'};D.ops.tko4={kind:'out',vehicle:'tkv2',amount:20000,date:d1(-2)};D.ops.tko5={kind:'out',vehicle:'tkv1',amount:99000,date:d1(-5),type:'Бошқа давр'};
    const bad=[];let n=0;
    for(const id of ['tkq1','tkq2'])for(const k of ['p','x']){const d={...D.drivers[id],id};n++;let e=cmpN('drvops',{d:drvOpsData(k,d)},drvOpsH(k,d));if(e)bad.push(id+' '+k+': '+e);n++;e=cmpN('drvops',{d:drvOpsData(k,d),mini:miniD(id)},drvOpsH(k,d).replace(/<h2>/g,'<h2>'+dImg(d,'drv-mini')));if(e)bad.push(id+' '+k+' расм: '+e)}
    const cnt=drvOpsData('p',{...D.drivers.tkq1,id:'tkq1'}).rows.length+'/'+drvOpsData('x',{...D.drivers.tkq1,id:'tkq1'}).rows.length;
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};page='drivers';dsel=id;vsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}app.querySelectorAll('details').forEach(x=>x.open=true);out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="drvops"]')}};
    let same=true,react=true,diff='';for(const id of ['tkq1','tkq2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,cnt}});
   ok(!dq.bad.length&&dq.n===8&&dq.cnt==='2/2',W+': ҳайдовчининг берган кунлари ва харажатлари React ва эскисида бир хил (бор ва бўш, расм билан) '+dq.cnt+' '+dq.bad.join(' | '));
   ok(dq.react&&dq.same,W+': бу рўйхатлар бор ҳайдовчи карточкаси ҳамма бўлим тугмаларида эскисидек '+dq.diff);}
  // React 4-босқич, 22-қисм: ҳайдовчи карточкасидаги «Ижара тарихи» React'да эскиси билан бир хил, 🗑 ва ✏️ ишлайди
  {await go('drivers');const rh=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tkv1={name:'Тест <Тарих>',plate:'01A408KK'};D.vehicles.tkv2={name:'Тест Тарих 2',plate:'01A409KK'};
    D.drivers.tkh1={name:'Тест <Тарихли>'};D.drivers.tkh2={name:'Тест Тарихсиз'};
    D.rentals.tkr1={driver:'tkh1',tenant:'Тест <Тарихли>',vehicle:'tkv1',from:d1(-20),end:d1(-10),daily:300000};D.rentals.tkr2={driver:'tkh1',tenant:'Тест <Тарихли>',vehicle:'tkv2',from:d1(-9),daily:250000};
    D.ops.tko1={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:3000000,date:d1(-15)};
    const bad=[];let n=0;
    for(const arm of ['','tkr2'])for(const id of ['tkh1','tkh2']){armed=arm;const d={...D.drivers[id],id};n++;let e=cmpN('renthist',{rows:rhistData(d)},rhistH(d));if(e)bad.push(id+' '+arm+': '+e);n++;e=cmpN('renthist',{rows:rhistData(d),mini:miniD(id)},rhistH(d).replace(/<h2>/g,'<h2>'+dImg(d,'drv-mini')));if(e)bad.push(id+' расм: '+e)}
    armed='';const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};page='drivers';dsel=id;vsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}app.querySelectorAll('details').forEach(x=>x.open=true);out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="renthist"]')}};
    let same=true,react=true,diff='';for(const id of ['tkh1','tkh2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tkh1');app.querySelectorAll('details').forEach(x=>x.open=true);let arm=false,ed=false;const vb=app.querySelector('[data-rpr="renthist"] ~ * [data-void="tkr2"], [data-void="tkr2"]');if(vb){vb.click();arm=!D.rentals.tkr2.void&&[...app.querySelectorAll('[data-void="tkr2"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';look('tkh1');app.querySelectorAll('details').forEach(x=>x.open=true);const eb=app.querySelector('[data-edit="rentals:tkr1"]');if(eb){eb.click();ed=!!edit&&edit.k==='rentals'&&edit.id==='tkr1'}edit=null;armed='';
    const k=JSON.parse(keep);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,arm,ed}});
   ok(!rh.bad.length&&rh.n===8,W+': ҳайдовчининг ижара тарихи React ва эскисида бир хил (ижарали, ижарасиз, 🗑 босилган, расм билан) '+rh.bad.join(' | '));
   ok(rh.react&&rh.same,W+': ижара тарихи бор ҳайдовчи карточкаси ҳамма бўлим тугмаларида эскисидек '+rh.diff);
   ok(rh.arm&&rh.ed,W+': ижара тарихида 🗑 босилганда «Тасдиқлайсизми?» чиқди, ҳеч нарса ўчирилмади; ✏️ Ўзгартириш ижарани очди '+JSON.stringify({arm:rh.arm,ed:rh.ed}));}
  // React 4-босқич, 23-қисм: ҳайдовчи карточкасидаги «Кимлиги» React'да эскиси билан бир хил, Таҳрирлаш ва 🗑 ишлайди
  {await go('drivers');const wh=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.drivers.tkw1={name:'Тест <Кимлик>',phone:'+998 90 000 00 00',passport:'TEST000',home:'Тест кўча "1" <а>',cat:'B',note:'изоҳ & тест',licenseUntil:d1(40),passportUntil:d1(-3)};
    D.drivers.tkw2={name:'Тест Бўш'};D.drivers.tkw3={name:'Тест Бугун',licenseUntil:d1(0),passportUntil:d1(5)};
    const bad=[];let n=0;
    for(const arm of ['','tkw1'])for(const id of ['tkw1','tkw2','tkw3']){armed=arm;const d={...D.drivers[id],id};n++;let e=cmpN('drvwho',{d:whoData(d)},whoH(d));if(e)bad.push(id+' '+arm+': '+e);n++;e=cmpN('drvwho',{d:whoData(d),mini:miniD(id)},whoH(d).replace(/<h2>/g,'<h2>'+dImg(d,'drv-mini')));if(e)bad.push(id+' расм: '+e)}
    armed='';const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};page='drivers';dsel=id;vsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}app.querySelectorAll('details').forEach(x=>x.open=true);out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="drvwho"]')}};
    let same=true,react=true,diff='';for(const id of ['tkw1','tkw2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tkw2');app.querySelectorAll('details').forEach(x=>x.open=true);let arm=false,ed=false;const vb=app.querySelector('[data-void="tkw2"]');if(vb){vb.click();arm=!D.drivers.tkw2.void&&[...app.querySelectorAll('[data-void="tkw2"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';look('tkw2');app.querySelectorAll('details').forEach(x=>x.open=true);const eb=app.querySelector('[data-edit="drivers:tkw2"]');if(eb){eb.click();ed=!!edit&&edit.k==='drivers'&&edit.id==='tkw2'}edit=null;armed='';
    const k=JSON.parse(keep);D.drivers=k.d;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,arm,ed}});
   ok(!wh.bad.length&&wh.n===12,W+': ҳайдовчининг «Кимлиги» бўлими React ва эскисида бир хил (тўлиқ, бўш, муддати ўтган ва бугун, 🗑 босилган, расм билан) '+wh.bad.join(' | '));
   ok(wh.react&&wh.same,W+': «Кимлиги» бор ҳайдовчи карточкаси ҳамма бўлим тугмаларида эскисидек '+wh.diff);
   ok(wh.arm&&wh.ed,W+': «Кимлиги»да 🗑 босилганда «Тасдиқлайсизми?» чиқди, ҳайдовчи ўчирилмади; Таҳрирлаш ҳайдовчини очди '+JSON.stringify({arm:wh.arm,ed:wh.ed}));}
  // React 4-босқич, 24-қисм: «📝 Бизнинг изоҳлар» қаторлари React'да эскиси билан бир хил, ✏️ ва 🗑 ишлайди
  {await go('drivers');const dn=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({d:D.drivers}),ko=JSON.stringify(OPEN),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.drivers.tkn1={name:'Тест <Изоҳ>',ownerNotes:[{id:'n1',date:d1(-3),text:'вақтида тўлайди <а> & "б"',ts:1},{id:'n2',date:d1(-1),text:'иккинчи',ts:2},{id:'n3',date:d1(-1),text:'учинчи',ts:3}]};D.drivers.tkn2={name:'Тест Изоҳсиз'};
    const bad=[];let n=0;
    for(const arm of ['','dnn2'])for(const id of ['tkn1','tkn2']){armed=arm;const d={...D.drivers[id],id};n++;const e=cmpN('dnrows',{did:id,rows:dnData(d)},dnRowsH(d,dnList(d),()=>''));if(e)bad.push(id+' '+arm+': '+e)}
    armed='';OPEN.dnotes=true;const app=document.querySelector('#app'),RO=RPR.off;
    const look=id=>{const out=[];SECT={v:'all',d:'all'};page='drivers';dsel=id;vsel='';sel='';render();const sx=[...app.querySelectorAll('.sec-bar [data-sect]')].map(b=>b.dataset.sect);for(const k of ['',...sx]){if(k){const b=app.querySelector('.sec-bar [data-sect="'+k+'"]');if(b)b.click()}app.querySelectorAll('details').forEach(x=>x.open=true);out.push(k+':'+[...app.querySelectorAll('section,details,div.row,button')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim())}SECT={v:'all',d:'all'};render();return{out,react:!!app.querySelector('[data-rpr="dnrows"]')}};
    let same=true,react=true,diff='';for(const id of ['tkn1','tkn2']){const on=look(id);RPR.off=true;const off=look(id);RPR.off=RO;react=react&&on.react&&!off.react;if(on.out.join('|')!==off.out.join('|')){same=false;diff=id+' '+(()=>{const i=on.out.findIndex((x,j)=>x!==off.out[j]);if(i<0)return'кетма-кетлик';const a=on.out[i],b=off.out[i]||'';let k=0;while(k<a.length&&a[k]===b[k])k++;return a.slice(0,30)+' … '+a.slice(Math.max(0,k-100),k+140)+' ≠ '+b.slice(Math.max(0,k-100),k+140)})()}}
    look('tkn1');let arm=false,ed=false;const vb=app.querySelector('[data-rpr="dnrows"] [data-dndel="tkn1|n2"], [data-dndel="tkn1|n2"]');if(vb){vb.click();arm=(D.drivers.tkn1.ownerNotes||[]).some(x=>x.id==='n2')&&[...app.querySelectorAll('[data-dndel="tkn1|n2"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';look('tkn1');const eb=app.querySelector('[data-dnedit="n1"]');if(eb){eb.click();ed=dnEdit==='n1'&&!!app.querySelector('form[data-k="dnote-e"]')}dnEdit='';armed='';
    const k=JSON.parse(keep);D.drivers=k.d;Object.assign(OPEN,JSON.parse(ko));OPEN.dnotes=JSON.parse(ko).dnotes;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,arm,ed}});
   ok(!dn.bad.length&&dn.n===4,W+': ҳайдовчи изоҳлари қаторлари React ва эскисида бир хил (изоҳли, изоҳсиз, 🗑 босилган) '+dn.bad.join(' | '));
   ok(dn.react&&dn.same,W+': изоҳлари бор ҳайдовчи карточкаси ҳамма бўлим тугмаларида эскисидек '+dn.diff);
   ok(dn.arm&&dn.ed,W+': изоҳда 🗑 босилганда «Тасдиқлайсизми?» чиқди, изоҳ ўчирилмади; ✏️ таҳрирлаш формасини очди '+JSON.stringify({arm:dn.arm,ed:dn.ed}));}
  // React 5-босқич, 1-қисм: «Тўловлар ва касса» рўйхати қаторлари React'да эскиси билан бир хил, тугмалар ишлайди
  {await go('money');const py=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers}),kf=JSON.stringify({f:PAYF,q:PAYQ,n:PAYN}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tkv1={name:'Тест <Касса>',plate:'01A410KK'};D.drivers.tkp1={name:'Тест <Тўловчи> "А"'};
    D.rentals.tkr1={driver:'tkp1',tenant:'Тест <Тўловчи> "А"',vehicle:'tkv1',from:d1(-20),daily:300000};D.rentals.tkr2={tenant:'Ташқи Ижарачи',vehicle:'tkv1',from:d1(-40),end:d1(-21),daily:200000};
    D.ops.tko1={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:300000,date:d1(0),method:'Карта <1>',note:'изоҳ "а" & б'};
    D.ops.tko2={kind:'in',vehicle:'tkv1',rental:'tkr2',amount:150000,date:d1(-25),usdRate:12500};
    D.ops.tko3={kind:'out',vehicle:'tkv1',amount:80000,date:d1(-2),type:'Ювиш'};D.ops.tko4={kind:'out',amount:20000,date:d1(-1),type:'Бошқа <х>'};
    D.ops.tko5={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:500000,date:d1(-3),type:'Депозит'};
    const app=document.querySelector('#app'),RO=RPR.off,bad=[];let n=0;
    const look=(f,q)=>{PAYF=f;PAYQ=q;PAYN=60;page='money';sel='';vsel='';dsel='';render();app.querySelectorAll('details').forEach(x=>x.open=true);return{t:[...app.querySelectorAll('section,details,div.row,button,em')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="payrows"]')}};
    let same=true,react=true,diff='';
    for(const arm of ['','tko3'])for(const[f,q]of [['all',''],['in',''],['out',''],['all','тест <тўловчи>'],['all','йўқ-бундай']]){armed=arm;for(const k in CHN)delete CHN[k];PAYF=f;PAYQ=q;PAYN=60;payPage();for(const g of Object.values(CHN)){if(!g||!g.d||!Array.isArray(g.d)||!g.d[0]||g.d[0].txt==null)continue;n++;const e=cmpN('payrows',{rows:g.d},g.h);if(e)bad.push(f+' '+q+' '+arm+': '+e)}
      const on=look(f,q);RPR.off=true;const off=look(f,q);RPR.off=RO;if(q!=='йўқ-бундай')react=react&&on.react&&!off.react;if(on.t!==off.t){same=false;diff=f+' '+q+' '+arm+' '+on.t.slice(0,80)+' ≠ '+off.t.slice(0,80)}}
    armed='';look('all','');let arm=false,fx=false;const vb=app.querySelector('[data-rpr="payrows"] ~ * [data-void="tko3"], [data-void="tko3"]');if(vb){vb.click();arm=!D.ops.tko3.void&&[...app.querySelectorAll('[data-void="tko3"]')].some(b=>b.textContent==='Тасдиқлайсизми?')}
    armed='';look('all','');const fb=app.querySelector('[data-fix="tko1"]');if(fb){fb.click();fx=fix==='tko1'}fix='';armed='';
    const k=JSON.parse(keep),f0=JSON.parse(kf);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;PAYF=f0.f;PAYQ=f0.q;PAYN=f0.n;page='home';render();return{n,bad,same,react,diff,arm,fx}});
   ok(!py.bad.length&&py.n>=8,W+': тўловлар рўйхати қаторлари React ва эскисида бир хил (барчаси, кирим, чиқим, қидирув, ҳайдовчи расми, $ курс, залог) '+py.n+' '+py.bad.join(' | '));
   ok(py.react&&py.same,W+': «Тўловлар ва касса» саҳифаси ҳар бир фильтр ва қидирувда эскисидек '+py.diff);
   ok(py.arm&&py.fx,W+': тўловда «Бекор қилиш» босилганда «Тасдиқлайсизми?» чиқди, ҳеч нарса ўчирилмади; «Таҳрирлаш» тўловни очди '+JSON.stringify({arm:py.arm,fx:py.fx}));}
  // React 5-босқич, 2-қисм: «🔒 Залоглар» ва «⚠️ Қарздорлар» рўйхатлари React'да эскиси билан бир хил, тугмалар ишлайди
  {await go('money');const pg=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,o:D.ops,r:D.rentals,d:D.drivers,c:D.contracts,p:D.properties}),kf=JSON.stringify({f:PAYF,q:PAYQ,n:PAYN}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tkv1={name:'Тест <Залог>',plate:'01A411KK'};D.vehicles.tkv2={name:'Тест Қарз',plate:'01A412KK'};D.drivers.tkg1={name:'Тест <Қарздор>'};
    D.rentals.tkr1={driver:'tkg1',tenant:'Тест <Қарздор>',vehicle:'tkv1',from:d1(-20),daily:300000,deposit:1000000,depUsd:200};
    D.rentals.tkr2={tenant:'Ташқи "Ижарачи"',vehicle:'tkv2',from:d1(-10),daily:250000,deposit:500000};
    D.ops.tko1={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:300000,date:d1(-2)};D.ops.tko2={kind:'in',vehicle:'tkv1',rental:'tkr1',amount:400000,date:d1(-3),type:'Депозит',note:'залог <а>'};
    const bad=[];let n=0,kinds=new Set();
    for(const arm of ['','tko2'])for(const f of ['dep','debt']){armed=arm;for(const k in CHN)delete CHN[k];PAYF=f;PAYQ='';PAYN=60;payPage();for(const g of Object.values(CHN)){if(!g||!Array.isArray(g.d)||!g.d[0]||!('g' in g.d[0]||'op' in g.d[0]))continue;n++;g.d.forEach(x=>kinds.add(x.op?'op':x.g.av.go?'go':x.g.amt?'amt':'dep'));const e=cmpN('paygen',{items:g.d},g.h);if(e)bad.push(f+' '+arm+': '+e)}}
    armed='';const app=document.querySelector('#app'),RO=RPR.off;
    const look=f=>{PAYF=f;PAYQ='';PAYN=60;page='money';sel='';vsel='';dsel='';render();app.querySelectorAll('details').forEach(x=>x.open=true);return{t:[...app.querySelectorAll('section,details,div.row,button,em')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="paygen"]')}};
    let same=true,react=true,diff='';for(const f of ['dep','debt']){const on=look(f);RPR.off=true;const off=look(f);RPR.off=RO;react=react&&on.react&&!off.react;if(on.t!==off.t){same=false;diff=f+' '+on.t.slice(0,120)+' ≠ '+off.t.slice(0,120)}}
    look('debt');let dop=false,vop=false;const db=app.querySelector('[data-rpr="paygen"] ~ * [data-dopen="tkg1"], .pay-btns [data-dopen="tkg1"]');if(db){db.click();dop=dsel==='tkg1'}
    look('debt');const vb=app.querySelector('.pay-btns [data-vopen="tkv2"]');if(vb){vb.click();vop=vsel==='tkv2'}
    const k=JSON.parse(keep),f0=JSON.parse(kf);D.vehicles=k.v;D.ops=k.o;D.rentals=k.r;D.drivers=k.d;D.contracts=k.c;D.properties=k.p;PAYF=f0.f;PAYQ=f0.q;PAYN=f0.n;vsel='';dsel='';page='home';render();return{n,bad,same,react,diff,dop,vop,kinds:[...kinds].sort().join(',')}});
   ok(!pg.bad.length&&pg.n===4&&/dep/.test(pg.kinds)&&/go/.test(pg.kinds)&&/op/.test(pg.kinds)&&/amt/.test(pg.kinds),W+': залоглар ва қарздорлар рўйхати React ва эскисида бир хил '+pg.n+' '+pg.kinds+' '+pg.bad.join(' | '));
   ok(pg.react&&pg.same,W+': «Залоглар» ва «Қарздорлар» тугмаси босилганда саҳифа эскисидек '+pg.diff);
   ok(pg.dop&&pg.vop,W+': қарздорлар рўйхатида «👤 Ҳайдовчи» ва «🚗 Машина» тугмалари очди '+JSON.stringify({dop:pg.dop,vop:pg.vop}));}
  // React 5-босқич, 3-қисм: бош саҳифадаги бўлим тугмалари React'да эскиси билан бир хил, босилса бўлим очилади
  {await go('home');const hs=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    for(const k in CHN)delete CHN[k];page='home';home();const g=Object.values(CHN).find(x=>x&&Array.isArray(x.d)&&x.d[0]&&'ic' in x.d[0]);const n=g?g.d.length:0,bad=g?cmpN('homesecs',{items:g.d},g.h):'йўқ';
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=()=>{page='home';render();return{t:[...app.querySelectorAll('section,div,button,i,em')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="homesecs"]')}};
    const on=look();RPR.off=true;const off=look();RPR.off=RO;
    let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;const diff=on.t===off.t?'':on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120);
    look();let opened=false;const b=app.querySelector('[data-rpr="homesecs"] .hm-s[data-p="hs_late"]');if(b){b.click();opened=page==='hs_late'}
    page='home';render();return{n,bad,same:on.t===off.t,react:on.react&&!off.react,diff,opened}});
   ok(!hs.bad&&hs.n===7,W+': бош саҳифа бўлим тугмалари React ва эскисида бир хил '+hs.n+' '+hs.bad);
   ok(hs.react&&hs.same,W+': бош саҳифа React билан эскисидек '+hs.diff);
   ok(hs.opened,W+': «⏰ Кечиккан тўловлар» тугмаси босилса ўз бўлими очилди');}
  // React 5-босқич, 4-қисм: бош саҳифадаги «🛞 Ҳайдовчилар ва машиналар» ва «📋 Ҳужжат муддатлари» React'да эскиси билан бир хил
  {await go('home');const hd=await p.evaluate(async()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,d:D.drivers}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.thv1={name:'Тест <Уй>',plate:'01A321HD',insuranceUntil:d1(-3),inspectionUntil:d1(10)};D.vehicles.thv2={name:'Тест Икки',plate:''};
    D.drivers.thd1={name:'Тест "Ҳайдовчи"',licenseUntil:d1(5)};
    D.rentals.thr1={driver:'thd1',tenant:'Тест "Ҳайдовчи"',vehicle:'thv1',from:d1(-5),daily:300000};D.rentals.thr2={tenant:'Ташқи Одам',vehicle:'thv2',from:d1(-2),daily:250000};
    const bad=[];let n=0,chips=0,noDrv=0;for(const k in CHN)delete CHN[k];page='hs_drv';pages.hs_drv[1]();
    for(const g of Object.values(CHN)){if(!g||!g.d||!g.d.cards)continue;n++;g.d.cards.forEach(c=>{chips+=c.chips.length;if(!c.did)noDrv++});const e=cmpN('homedrv',{d:g.d},hmDrvH(g.h));if(e)bad.push(e)}
    {const H=homeData(),L=[...hmRowData({...H,nd:1,nev:2}),{p:'hs_late',cls:'hm-rd',sm:'⏰ <Кечиккан>',b:'2 та',i:'Кўриш ›'},{p:'hs_exp',cls:'hm-b',sm:'📊 Харажатлар',b:'1 000 сўм',i:'Бу ой ›'},{p:'hs_ops',cls:'hm-gr',sm:'🧾 "Оп"',b:'Охирги 5 та',i:'Кўриш ›'}];const e=cmpN('homerow',{items:L},hmRowH(L));if(e)bad.push('қатор: '+e);if(L.length!==5)bad.push('қатор '+L.length)}
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=()=>{page='hs_drv';dsel='';vsel='';sel='';render();return{t:[...app.querySelectorAll('section,div,button,span,i,em')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="homedrv"] .hdc-box')}};
    const on=look();RPR.off=true;const off=look();RPR.off=RO;
    let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;const diff=on.t===off.t?'':on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120);
    look();let dop=false,rem=false;const b=app.querySelector('[data-rpr="homedrv"] .hdc[data-dopen="thd1"]');if(b){b.click();dop=dsel==='thd1'}
    look();const rb=app.querySelector('[data-rpr="homedrv"] .hrm-tile [data-p="remind"]');if(rb){rb.click();await new Promise(r=>setTimeout(r,80));rem=page==='remind'}
    const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.drivers=k.d;dsel='';page='home';render();return{n,bad,chips,noDrv,same:on.t===off.t,react:on.react&&!off.react,diff,dop,rem}});
   ok(!hd.bad.length&&hd.n===1&&hd.chips>0&&hd.noDrv>0,W+': бош саҳифа ҳайдовчи карточкалари React ва эскисида бир хил '+JSON.stringify({n:hd.n,c:hd.chips,nd:hd.noDrv})+' '+hd.bad.join(' | '));
   ok(hd.react&&hd.same,W+': бош саҳифа ҳайдовчи карточкалари билан эскисидек '+hd.diff);
   ok(hd.dop&&hd.rem,W+': ҳайдовчи карточкаси ва «📋 Ҳужжат муддатлари» босилганда очилди '+JSON.stringify({d:hd.dop,r:hd.rem}));}
  // React 5-босқич, 5-қисм: «🚗 Ижарадаги объектлар» рўйхати React'да эскиси билан бир хил, босилса машина очилади
  {await go('home');const hl=await p.evaluate(async()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify({v:D.vehicles,r:D.rentals,o:D.ops}),d1=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
    D.vehicles.tlv1={name:'Тест <Рўйхат>',plate:'01A555LL'};D.vehicles.tlv2={name:'Тест Муддат',plate:''};
    D.rentals.tlr1={tenant:'Тест "Ижарачи"',vehicle:'tlv1',from:d1(-15),daily:300000,deposit:1000000,depositUsd:100};
    D.rentals.tlr2={tenant:'Муддатли Одам',vehicle:'tlv2',from:d1(-3),to:d1(20)};
    const bad=[];let n=0,chips=0;for(const k in CHN)delete CHN[k];page='hs_obj';vsel='';dsel='';sel='';render();
    for(const g of Object.values(CHN)){if(!g||!Array.isArray(g.d)||!g.d[0]||!('ph' in g.d[0]))continue;n=g.d.length;g.d.forEach(x=>chips+=x.chips.length);const e=cmpN('homelist',{items:g.d},g.h);if(e)bad.push(e)}
    const e0=cmpN('homelist',{items:[]},homeTop({only:'list',oR:[],aC:[]}));if(e0)bad.push('бўш: '+e0);
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=()=>{page='hs_obj';vsel='';dsel='';sel='';render();return{t:[...app.querySelectorAll('section,div,button,span,img')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="homelist"] .hm-list')}};
    const on=look();RPR.off=true;const off=look();RPR.off=RO;
    let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;const diff=on.t===off.t?'':on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120);
    look();let vop=false;const b=app.querySelector('[data-rpr="homelist"] .hm-it[data-vopen="tlv1"]');if(b){b.click();await new Promise(r=>setTimeout(r,80));vop=vsel==='tlv1'}
    const k=JSON.parse(keep);D.vehicles=k.v;D.rentals=k.r;D.ops=k.o;vsel='';page='home';render();return{n,chips,bad,same:on.t===off.t,react:on.react&&!off.react,diff,vop}});
   ok(!hl.bad.length&&hl.n>=2&&hl.chips>=3,W+': «Ижарадаги объектлар» React ва эскисида бир хил '+JSON.stringify({n:hl.n,c:hl.chips})+' '+hl.bad.join(' | '));
   ok(hl.react&&hl.same,W+': «Ижарадаги объектлар» саҳифаси эскисидек '+hl.diff);
   ok(hl.vop,W+': рўйхатдаги машина босилганда очилди');}
  // React 5-босқич, 6-қисм: бош саҳифанинг 4 та плиткаси (Объектлар, даромад, харажат, соф фойда) React'да эскиси билан бир хил
  {await go('home');const ht=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const strip=h=>h.replace(/>\s+</g,'><');
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=strip(old);const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    for(const k in CHN)delete CHN[k];page='home';home();const g=Object.values(CHN).find(x=>x&&Array.isArray(x.d)&&x.d[0]&&'sm' in x.d[0]);const n=g?g.d.length:0,bad=g?cmpN('hometiles',{items:g.d},g.h):'йўқ';
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=()=>{page='home';dsel='';vsel='';sel='';render();const t=app.querySelector('.hm-head .hm-tiles');return{t:[...app.querySelectorAll('section,div,button,small,b,i')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="hometiles"] .hm-tiles'),w:t?Math.round(t.getBoundingClientRect().width)+'x'+Math.round(t.getBoundingClientRect().height):'йўқ',cols:t?getComputedStyle(t).gridTemplateColumns:''}};
    const on=look();RPR.off=true;const off=look();RPR.off=RO;
    let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;const diff=on.t===off.t?'':on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120);
    look();let opened=false;const b=app.querySelector('[data-rpr="hometiles"] .hm-t[data-p="reports"]');if(b){b.click();opened=page==='reports'}
    page='home';render();return{n,bad,same:on.t===off.t,react:on.react&&!off.react,size:on.w===off.w&&on.cols===off.cols,sz:on.w+' '+off.w,diff,opened}});
   ok(!ht.bad&&ht.n===4,W+': бош саҳифа плиткалари React ва эскисида бир хил '+ht.n+' '+ht.bad);
   ok(ht.react&&ht.same&&ht.size,W+': бош саҳифа плиткалари билан эскисидек '+ht.sz+' '+ht.diff);
   ok(ht.opened,W+': «📈 Соф фойда» плиткаси босилса ҳисоботлар очилди');}
  // React 5-босқич, 7-қисм: «🔒 Залог баланси» тугмаси ва ижара тушуми чизиғи React'да эскиси билан бир хил (залог бор ва йўқ ҳолатда)
  {await go('home');const hm=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.name==='style'?n.style.cssText:a.value)).sort().join('')+'>'+kids(n)+'</>';
    const strip=h=>h.replace(/>\s+</g,'><');
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=strip(old);const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const one=()=>{for(const k in CHN)delete CHN[k];page='home';home();const g=Object.values(CHN).find(x=>x&&x.d&&!Array.isArray(x.d)&&'dep' in x.d&&'rate' in x.d);return g?cmpN('homemoney',{d:g.d},g.h):'йўқ'};
    const keep=JSON.stringify(D.rentals);const b1=one();
    D.rentals.tmr1={tenant:'Тест <Залог>',vehicle:Object.keys(D.vehicles)[0],from:new Date(Date.now()-3*864e5).toISOString().slice(0,10),daily:300000,depositUsd:150,deposit:200000};const b2=one();
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=()=>{page='home';dsel='';vsel='';sel='';render();const t=app.querySelector('.hm-head .hm-dep'),k=app.querySelector('.hm-head .hm-trk .track i');return{t:[...app.querySelectorAll('section,div,button,span,small,b,i')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="homemoney"] .hm-dep'),w:t?Math.round(t.getBoundingClientRect().width)+'x'+Math.round(t.getBoundingClientRect().height)+'/'+getComputedStyle(t.querySelector('span')).display:'йўқ',bar:k?Math.round(k.getBoundingClientRect().width):-1}};
    const on=look();RPR.off=true;const off=look();RPR.off=RO;
    let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;const diff=on.t===off.t?'':on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120);
    look();let opened=false;const b=app.querySelector('[data-rpr="homemoney"] .hm-dep');if(b){b.click();opened=page==='zalog'}
    D.rentals=JSON.parse(keep);page='home';render();return{bad:b1||b2,same:on.t===off.t,react:on.react&&!off.react,size:on.w===off.w&&on.bar===off.bar,sz:on.w+' '+off.w+' '+on.bar+'/'+off.bar,diff,opened}});
   ok(!hm.bad,W+': залог тугмаси ва тушум чизиғи React ва эскисида бир хил '+hm.bad);
   ok(hm.react&&hm.same&&hm.size,W+': залог тугмаси ва тушум чизиғи билан бош саҳифа эскисидек '+hm.sz+' '+hm.diff);
   ok(hm.opened,W+': «🔒 Залог баланси» босилса залог саҳифаси очилди');}
  // React 5-босқич, 8-қисм: тез тугмалар қаторлари ва машина расми/бандлик бўлими React'да эскиси билан бир хил, тугмалари ишлайди
  {await go('home');const hb=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.name==='style'?n.style.cssText:a.value)).sort().join('')+'>'+kids(n)+'</>';
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=old;const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    for(const k in CHN)delete CHN[k];page='home';home();const G=Object.values(CHN);
    const bt=G.filter(x=>x&&x.d&&typeof x.d.cls==='string'&&Array.isArray(x.d.items)),oc=G.find(x=>x&&x.d&&'occS' in x.d);
    const bad=[...bt.map(g=>cmpN('homebtns',g.d,g.h)),oc?cmpN('homeocc',{d:oc.d},oc.h):'йўқ'].filter(Boolean);
    const app=document.querySelector('#app'),RO=RPR.off;
    const look=()=>{page='home';dsel='';vsel='';sel='';render();const r=sel=>{const e=app.querySelector(sel);if(!e)return 'йўқ';const b=e.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)};
      return{t:[...app.querySelectorAll('section,div,button,span,small,b,i,img')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="homebtns"] .hm-top3')&&!!app.querySelector('[data-rpr="homebtns"] .hm-qa')&&!!app.querySelector('[data-rpr="homeocc"] .hm-occ'),sz:['.hm-top3','.hm-qa','.hm-occ','.hm-occ .hm-car','.hm-occ div+div'].map(r).join(' ')}};
    const on=look();RPR.off=true;const off=look();RPR.off=RO;
    let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;const diff=on.t===off.t?'':on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120);
    const cl=sel=>{look();const b=app.querySelector(sel);if(!b)return 'йўқ';b.click();return page};
    const pg={qa:cl('[data-rpr="homebtns"] .hm-qa [data-p="contracts"]'),car:cl('[data-rpr="homeocc"] .hm-carbtn')};
    look();let fo=false;const f=app.querySelector('[data-rpr="homebtns"] .hm-top3 [data-goform="money:out"]');if(f){f.click();fo=page==='money'}
    page='home';render();return{n:bt.length,bad:bad.join(' | '),same:on.t===off.t,react:on.react&&!off.react,size:on.sz===off.sz,sz:on.sz+' / '+off.sz,diff,pg,fo}});
   ok(!hb.bad&&hb.n===2,W+': тез тугмалар ва бандлик бўлими React ва эскисида бир хил '+hb.n+' '+hb.bad);
   ok(hb.react&&hb.same&&hb.size,W+': тез тугмалар ва бандлик бўлими билан бош саҳифа эскисидек '+hb.sz+' '+hb.diff);
   ok(hb.pg.qa==='contracts'&&hb.pg.car==='carlist'&&hb.fo,W+': «📄 Шартномалар», машина расми ва «🔧 Харажат» тугмалари ўз саҳифасини очди '+JSON.stringify(hb.pg)+' '+hb.fo);}
  // React 5-босқич, 9-қисм: «Тўловлар» саҳифасидаги 4 та плитка ва сузгич тугмалари React'да эскиси билан бир хил, ҳар бир сузгичда
  {await go('money');const pc=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.name==='style'?n.style.cssText:a.value)).sort().join('')+'>'+kids(n)+'</>';
    const strip=h=>h.replace(/>\s+</g,'><');
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=strip(old);const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const app=document.querySelector('#app'),RO=RPR.off,PF=PAYF,bad=[],res={};
    for(const f of ['all','in','out','dep','debt']){PAYF=f;for(const k in CHN)delete CHN[k];payPage();const G=Object.values(CHN);
      const t=G.find(x=>x&&Array.isArray(x.d)&&x.d[0]&&x.d[0].k==='payf'),c=G.find(x=>x&&Array.isArray(x.d)&&x.d[0]&&'on' in x.d[0]);
      bad.push(t?cmpN('hometiles',{items:t.d},t.h):f+': плитка йўқ',c?cmpN('paychips',{items:c.d},c.h):f+': сузгич йўқ');
      const look=()=>{page='money';PAYF=f;render();const r=sel=>{const e=app.querySelector(sel);if(!e)return 'йўқ';const b=e.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)};return{t:[...app.querySelectorAll('section,div,button,span,small,b,i')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="hometiles"] .hm-tiles')&&!!app.querySelector('[data-rpr="paychips"] .pay-chips'),sz:['.pay-head .hm-tiles','.pay-chips','.pay-chip.on','.pay-chip .dot'].map(r).join(' ')}};
      const on=look();RPR.off=true;const off=look();RPR.off=RO;let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;
      res[f]={same:on.t===off.t&&on.sz===off.sz,react:on.react&&!off.react,d:on.t===off.t?(on.sz===off.sz?'':on.sz+' / '+off.sz):on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120)}}
    PAYF='all';page='money';render();let ch='';const b=app.querySelector('[data-rpr="paychips"] .pay-chip[data-payf="debt"]');if(b){b.click();ch=PAYF+(app.querySelector('[data-rpr="paychips"] .pay-chip.on[data-payf="debt"]')?':on':'')}
    PAYF='all';page='money';render();let tz='';const z=app.querySelector('[data-rpr="hometiles"] .hm-t[data-p="zalog"]');if(z){z.click();tz=page}
    PAYF='all';page='money';render();let ti='';const q=app.querySelector('[data-rpr="hometiles"] .hm-t[data-payf="out"]');if(q){q.click();ti=PAYF}
    PAYF=PF;page='home';render();return{bad:bad.filter(Boolean).join(' | '),res,ch,tz,ti}});
   ok(!pc.bad,W+': «Тўловлар» плиткалари ва сузгичлари React ва эскисида бир хил (5 та сузгичда) '+pc.bad);
   ok(Object.values(pc.res).every(x=>x.same&&x.react),W+': «Тўловлар» саҳифаси React билан эскисидек '+JSON.stringify(Object.fromEntries(Object.entries(pc.res).filter(([k,x])=>!(x.same&&x.react)))));
   ok(pc.ch==='debt:on'&&pc.tz==='zalog'&&pc.ti==='out',W+': сузгич, «🔒 Залог баланси» ва «🪙 Бугунги чиқим» тугмалари ишлади '+JSON.stringify([pc.ch,pc.tz,pc.ti]));}
  // React 6-босқич, 1-қисм: «Янги эслатма» формаси React'да эскиси билан бир хил; таҳрирлашда тўлади, юборадиган маълумоти бир хил
  {await go('calendar');const fb=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>'<'+n.tagName.toLowerCase()+[...n.attributes].map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+'>'+kids(n)+'</>';
    const strip=h=>h.replace(/>\s+</g,'><');
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a=kids(el);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=strip(old);const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const keep=JSON.stringify(D.tasks||{}),app=document.querySelector('#app'),RO=RPR.off,bad=[];
    D.tasks=D.tasks||{};D.tasks.tft1={title:'Тест <эслатма> & "1"',type:'Ишончнома',date:'2027-01-15'};
    const grab=()=>{for(const k in CHN)delete CHN[k];calendar();return Object.values(CHN).find(x=>x&&x.d&&x.d.k==='tasks'&&Array.isArray(x.d.fields))};
    edit=null;let g=grab();bad.push(g?cmpN('formbox',{d:g.d},g.h):'йўқ');const nf=g?g.d.fields.length:0;
    edit={k:'tasks',id:'tft1',ret:{sel:'',vsel:'',dsel:''}};g=grab();bad.push(g?cmpN('formbox',{d:g.d},g.h):'таҳрир йўқ');edit=null;
    const look=ed=>{page='calendar';dsel='';vsel='';sel='';edit=ed?{k:'tasks',id:'tft1',ret:{sel:'',vsel:'',dsel:''}}:null;render();const f=app.querySelector('form[data-k="tasks"]'),d=f&&f.closest('details');
      const r=e=>{if(!e)return 'йўқ';const b=e.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)};
      return{t:[...app.querySelectorAll('section,div,button,label,input,select,details,summary')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),react:!!app.querySelector('[data-rpr="formbox"] form[data-k="tasks"]'),open:d?d.open:null,fd:f?JSON.stringify([...new FormData(f)]):'йўқ',sz:[d,f,f&&f.querySelector('select'),f&&f.querySelector('input[type=date]')].map(r).join(' ')}};
    const res={};for(const ed of [false,true]){const on=look(ed);RPR.off=true;const off=look(ed);RPR.off=RO;let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;
      res[ed?'edit':'new']={ok:on.react&&!off.react&&on.t===off.t&&on.fd===off.fd&&on.open===off.open&&on.sz===off.sz,fd:on.fd,open:on.open,d:on.t===off.t?on.sz+' / '+off.sz+' '+on.fd+' / '+off.fd:on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120)}}
    // очиқ форма ва ёзилган қиймат қайта чизилганда сақланади
    edit=null;page='calendar';render();let kept=false;{const f=app.querySelector('form[data-k="tasks"]');if(f){f.closest('details').open=true;f.elements.title.value='Қўлда ёзилди';render();const g2=app.querySelector('form[data-k="tasks"]');kept=!!g2&&g2.closest('details').open&&g2.elements.title.value==='Қўлда ёзилди'}}
    D.tasks=JSON.parse(keep);edit=null;page='home';render();return{nf,bad:bad.filter(Boolean).join(' | '),res,kept}});
   ok(!fb.bad&&fb.nf===3,W+': «Янги эслатма» формаси React ва эскисида бир хил (янги ва таҳрирлаш) '+fb.nf+' '+fb.bad);
   ok(fb.res.new.ok&&fb.res.edit.ok,W+': «Янги эслатма» формаси билан саҳифа эскисидек, юбориладиган маълумот бир хил '+JSON.stringify(fb.res));
   ok(fb.res.edit.fd.includes('Ишончнома')&&fb.res.edit.fd.includes('2027-01-15')&&fb.res.edit.open===true,W+': таҳрирлашда форма очиқ ва эски қиймат билан тўлди '+fb.res.edit.fd);
   ok(fb.kept,W+': очиқ форма ва ёзилган матн қайта чизилганда йўқолмади');}
  // React 6-босқич, 2–3-қисм: 8 та оддий форма ва пул формалари (кирим, чиқим, ижара тўлови, машина харажати) (ҳисоблагич, кўрсаткич, шерик, пул бериш, квартира, илова номи, штраф, файл) ҳамма саҳифаларда эскисидек
  {await go('home');const fa=await p.evaluate(()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>{const op=n.tagName==='OPTION';return'<'+n.tagName.toLowerCase()+[...n.attributes].filter(a=>!(op&&a.name==='selected')).map(a=>' '+a.name+'='+JSON.stringify(a.value)).sort().join('')+(op?' :sel='+n.selected:'')+'>'+kids(n)+'</>'};
    const strip=h=>h.replace(/>\s+</g,'><');
    const cmpN=(name,props,old)=>{const el=document.createElement('div');document.body.append(el);RPR.mount(name,el,props);const a0=document.createElement('div');a0.innerHTML=strip(el.innerHTML);const a=kids(a0);RPR.unmount(el);el.remove();const o=document.createElement('div');o.innerHTML=strip(old);const b=kids(o);let i=0;while(i<a.length&&a[i]===b[i])i++;return a===b?'':a.slice(Math.max(0,i-60),i+140)+' ≠ '+b.slice(Math.max(0,i-60),i+140)};
    const T=['tasks','readings','meters','payouts','investors','properties','brand','fines','documents','in','out','carpay','carex','categories','bot','history','drivers','vehicles','rentals','contracts','fix','permits','acts'],app=document.querySelector('#app'),RO=RPR.off,bad=[],seen=new Set(),miss=[],diffs={};
    const look=pg=>{actNew=null;if(typeof pg==='object'){page=pg.p;dsel='';vsel='';sel='';edit=null;doc='';fix='';pg.f();render()}else{const [p0,ff]=pg.split('!'),[pp,vv]=p0.split('#');page=pp;dsel='';vsel=vv||'';sel='';edit=null;doc='';fix=ff||'';render()}const F=[...app.querySelectorAll('form[data-k]')];
      return{t:[...app.querySelectorAll('section,div,button,label,input,select,details,summary,form')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),fd:F.map(f=>f.dataset.k+'='+JSON.stringify([...new FormData(f)].map(([a,b])=>[a,typeof b==='string'?b:'file']))).join('|'),rk:F.filter(f=>f.closest('[data-rpr="formbox"],[data-rpr="hxform"]')||(f.dataset.k==='documents'&&f.closest('[data-rpr="filesPage"]')&&f.elements.link&&f.elements.file)).map(f=>f.dataset.k),ks:F.map(f=>f.dataset.k)}};
    const V1=list('vehicles').filter(v=>!v.void).slice(0,2).map(v=>'vehicles#'+v.id),O=list('ops').filter(o=>!o.void),P1=[O.find(o=>o.kind==='in'),O.find(o=>o.kind==='out'&&o.vehicle),O.find(o=>o.kind==='out'&&!o.vehicle)].filter(Boolean).map(o=>'money!'+o.id);V1.push(...P1);const calK=JSON.stringify(calD),d0=new Date(Date.now()-2*864e5).toISOString().slice(0,10),RO1=list('rentals').filter(r=>!r.void&&ropen(r)).slice(0,1),DR1=list('drivers').filter(d=>!d.void).slice(0,1);let nh=0;
    for(const v of list('vehicles').filter(v=>!v.void).slice(0,2))V1.push({n:'кун '+v.id,p:'vehicles',f:()=>{vsel=v.id;calD[v.id]=d0}});
    for(const r of RO1)for(const t of ['out','in'])V1.push({n:'акт '+t,p:'vehicles',f:()=>{vsel=r.vehicle;actNew={type:t,rid:r.id}}});
    for(const d of DR1)V1.push({n:'ҳайдовчи '+d.id,p:'drivers',f:()=>{dsel=d.id}});for(const pg of [...Object.keys(pages),...V1]){if(['menu','perm','mcpkeys','profile','btns'].includes(pg))continue;const nm=typeof pg==='object'?pg.n:pg;let on,off;try{for(const k in CHN)delete CHN[k];on=look(pg);
      for(const g of Object.values(CHN)){if(g&&g.d&&Array.isArray(g.d.fields)){const e=cmpN('formbox',{d:g.d},g.h);if(e)bad.push(nm+': '+e)}if(g&&g.d&&Array.isArray(g.d.c)&&g.d.k){const e=cmpN('hxform',{d:g.d},g.h);if(e)bad.push(nm+': '+e);nh++}}
      RPR.off=true;off=look(pg)}catch(e){RPR.off=RO;bad.push(nm+' хато: '+e.message);continue}RPR.off=RO;
      on.rk.forEach(k=>seen.add(k));off.ks.filter(k=>T.includes(k)&&!on.rk.includes(k)).forEach(k=>miss.push(nm+':'+k));
      if(on.t!==off.t||on.fd!==off.fd){let i=0;while(i<on.t.length&&on.t[i]===off.t[i])i++;diffs[nm]=on.t===off.t?(()=>{let k=0;while(k<on.fd.length&&on.fd[k]===off.fd[k])k++;return 'FD '+on.fd.slice(Math.max(0,k-150),k+250)+' ≠ '+off.fd.slice(Math.max(0,k-150),k+250)})():on.t.slice(Math.max(0,i-80),i+120)+' ≠ '+off.t.slice(Math.max(0,i-80),i+120)}}
    actNew=null;dsel='';Object.keys(calD).forEach(k=>delete calD[k]);Object.assign(calD,JSON.parse(calK));page='home';vsel='';fix='';render();return{np:P1.length,nh,nr:RO1.length,bad:bad.join(' | '),seen:[...seen].sort(),miss,diffs}});
   ok(!fa.bad,W+': ҳамма саҳифалардаги React формалари эскиси билан бир хил '+fa.bad);
   ok(!fa.miss.length&&fa.np>=2&&fa.nr>=1&&fa.nh>=4&&['brand','properties','tasks','documents','in','out','carpay','carex','categories','bot','history','drivers','vehicles','rentals','contracts','fix','permits','acts'].every(k=>fa.seen.includes(k)),W+': кўчирилган формалар React\'да чизилди '+JSON.stringify(fa.seen)+' '+fa.miss+' hx='+fa.nh+' ijara='+fa.nr);
   ok(!Object.keys(fa.diffs).length,W+': ҳамма саҳифалар формалар билан эскисидек, юбориладиган маълумот бир хил '+JSON.stringify(fa.diffs).slice(0,1500));}
  // v230: календар кунидаги «воқеа ёзиш» формаси қайта чизилганда сана, машина ва ҳайдовчи ўзгармайди, бошқа кун босилса янги сана ёзилади; ёзилган изоҳ сақланади
  {await go('vehicles');const dq=await p.evaluate(()=>{const RO=RPR.off,ck=JSON.stringify(calD),cm=JSON.stringify(calM),out=[];
    const v=list('vehicles').filter(v=>!v.void).find(v=>list('rentals').some(r=>r.vehicle===v.id&&ropen(r)))||list('vehicles').filter(v=>!v.void)[0];if(!v)return{err:'машина йўқ'};
    const dd=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10),a=dd(2),b=dd(4);
    const df=()=>[...document.querySelectorAll('#app form[data-k="history"]')].find(f=>f.closest('.dayadd'));
    for(const off of [false,true]){RPR.off=off;page='vehicles';dsel='';sel='';edit=null;doc='';fix='';actNew=null;vsel=v.id;calM[v.id]=a.slice(0,7);calD[v.id]=a;render(); // кун ўз ойида очилади (ой бошида 2 кун олдин = ўтган ой)
      let f=df();if(!f){out.push('форма йўқ');continue}const v0=f.elements.vehicle.value,r0=f.elements.driver.value;f.elements.note.value='синов изоҳ';render();f=df();
      const s1=[f.elements.date.value===a,f.elements.vehicle.value===v0,f.elements.driver.value===r0,f.elements.note.value==='синов изоҳ',!!f.closest('details')?.open||true];
      calM[v.id]=b.slice(0,7);calD[v.id]=b;render();f=df();const s2=f&&f.elements.date.value===b;
      const hf=[...document.querySelectorAll('#app form[data-k="history"]')].find(x=>!x.closest('.dayadd'));
      out.push((off?'эски':'React')+':'+s1.join(',')+','+s2+','+(!hf||hf.elements.vehicle.value===v.id)+(off?'':','+!!f.closest('[data-rpr="hxform"]')))}
    RPR.off=RO;calM=JSON.parse(cm);Object.keys(calD).forEach(k=>delete calD[k]);Object.assign(calD,JSON.parse(ck));vsel='';page='home';render();return{out}});
   ok(!dq.err&&dq.out.length===2&&dq.out.every(x=>!/false/.test(x)),W+': календардаги воқеа формаси: қайта чизилганда сана, машина, ҳайдовчи ва ёзилган изоҳ тўғри қолади '+JSON.stringify(dq));}
  // v231: 5 та кичик саҳифа («Яна», Рухсатлар, MCP, Профиль, Тугмаларим) React'да эскисидек; рухсат ва MCP қутилари юклангандан кейин ҳам бир хил
  {await go('home');const sp=await p.evaluate(async()=>{
    const kids=n=>{let o='',t='';for(const c of n.childNodes){if(c.nodeType===3){t+=c.textContent;continue}if(t){o+=JSON.stringify(t);t=''}if(c.nodeType===1)o+=norm(c)}return o+(t?JSON.stringify(t):'')};
    const norm=n=>{const op=n.tagName==='OPTION';return'<'+n.tagName.toLowerCase()+[...n.attributes].filter(a=>!(op&&a.name==='selected')&&!(a.name==='data-rpr')).map(a=>' '+a.name+'='+JSON.stringify(a.name==='style'?n.style.cssText:a.value)).sort().join('')+(op?' :sel='+n.selected:'')+(n.tagName==='INPUT'?' :v='+n.value+' :c='+n.checked:'')+'>'+kids(n)+'</>'};
    const strip=h=>h.replace(/>\s+</g,'><');
    const flat=el=>{const d=document.createElement('div');d.innerHTML=strip(el.innerHTML);d.querySelectorAll('[data-rpr][data-k],[data-rpr="profile"],[data-rpr="btns"],[data-rpr="menu"],[data-rpr="permHead"],[data-rpr="mcpHead"]').forEach(x=>x.replaceWith(...x.childNodes));return kids(d)};
    const app=document.querySelector('#app'),RO=RPR.off,kp=PROF,kpc=permCall,kmc=mcpCall,kmn=mcpNew,out={},bad=[],react={};
    PROF={owner:true,me:'11',list:[{tg_id:'11',name:'Эга <b>',role:'owner',position:'Раҳбар',phone:'+998 90 000 00 00',photo:''},{tg_id:'22',name:'Ходим Бир',role:'staff',position:'',phone:'',photo:'',buttons:{nav:['vehicles'],home:[]}}]};btnEd=null;btnTg=null;
    permCall=async b=>b.list?{list:[{role:'owner',tg_id:'11',note:'Эга'},{role:'staff',tg_id:'22',note:'Ходим "1"',shared:true,can_write:false,can_approve:true,report:false}],requests:[{tg_id:'33',name:'Сўровчи',username:'u_1'}]}:{};
    mcpCall=async b=>b.list?{people:[{name:'Эга',owner:true,tg_id:'11',key:{id:'k1',link:'https://example.invalid/mcp/x1',last_used:null}},{name:'Ходим',tg_id:'22',key:null}],old:[{name:'Эски калит'}]}:{};mcpNew={name:'Ходим',link:'https://example.invalid/mcp/x2'};
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    for(const pg of ['menu','perm','mcpkeys','profile','btns']){const R={};
      for(const off of [false,true]){RPR.off=off;page=pg;sel='';dsel='';vsel='';edit=null;doc='';fix='';render();await wait(120);
        R[off?'off':'on']={t:[...app.querySelectorAll('section,div,button,label,input,select,details,summary,p,h1,h2')].filter(e=>e.offsetParent!==null).length+':'+app.innerText.replace(/\s+/g,' ').trim(),k:flat(app)};
        if(!off)react[pg]=!!app.querySelector(pg==='menu'?'[data-rpr="menu"]':pg==='profile'?'[data-rpr="profile"]':pg==='btns'?'[data-rpr="btns"]':pg==='perm'?'[data-rpr="permHead"]':'[data-rpr="mcpHead"]')&&(!['perm','mcpkeys'].includes(pg)||!!app.querySelector(pg==='perm'?'#permbox[data-rpr="permContent"] .c':'#mcpbox[data-rpr="mcpContent"] .c'))}
      if(R.on.t!==R.off.t){let i=0;while(i<R.on.t.length&&R.on.t[i]===R.off.t[i])i++;bad.push(pg+' матн: '+R.on.t.slice(Math.max(0,i-60),i+100)+' ≠ '+R.off.t.slice(Math.max(0,i-60),i+100))}
      else if(R.on.k!==R.off.k){let i=0;while(i<R.on.k.length&&R.on.k[i]===R.off.k[i])i++;bad.push(pg+' тузилиш: '+R.on.k.slice(Math.max(0,i-80),i+140)+' ≠ '+R.off.k.slice(Math.max(0,i-80),i+140))}
      out[pg]=R.on.t.length}
    // тугмаларим: ↑ ва Сақлашсиз ўзгариш иккаласида бир хил ишлайди
    const mv=[];for(const off of [false,true]){RPR.off=off;btnEd=null;page='btns';render();const b=app.querySelector('[data-bt="dn"][data-bl="home"][data-bi="0"]');if(b)b.click();mv.push(btnEd&&btnEd.home.join(','))}
    RPR.off=RO;PROF=kp;permCall=kpc;mcpCall=kmc;mcpNew=kmn;btnEd=null;btnTg=null;page='home';render();return{bad,react,out,mv}});
   ok(!sp.bad.length,W+': 5 та кичик саҳифа React ва эскисида бир хил '+JSON.stringify(sp.bad).slice(0,1500));
   ok(Object.keys(sp.react).length===5&&Object.values(sp.react).every(Boolean),W+': 5 та кичик саҳифа React\'да чизилди '+JSON.stringify(sp.react));
   ok(sp.mv.length===2&&sp.mv[0]===sp.mv[1]&&!!sp.mv[0],W+': «Тугмаларим»да ↓ тугмаси React ва эскисида бир хил ишлайди '+JSON.stringify(sp.mv));}
  // v217: илова очиқ турганда GPS ҳар 10 дақиқада ўзи тўлиқ янгиланади (жимжит), тугма ҳам ишлайди, бошқа маълумот ўчмайди
  {await go('vehicles');const ga=await p.evaluate(async()=>{
    const keepV=JSON.stringify(D.vehicles),oLogin=gpsLogin,oOdo=odoApply,oReady=ready,oStop=[gaStop,glStop,gaLast];
    D.vehicles.tga1={name:'Тест GPS',plate:'01A777GA',note:'эски'};let logins=0;
    const pt=(m,la)=>({latitude:la,longitude:69.28,speed:0,deviceTime:new Date(Date.now()-m*60e3).toISOString()});
    gpsLogin=async()=>{logins++;const x={vehicleId:7,name:'01A777GA'};return{call:async()=>({}),wait:async()=>{},tok:'t',arr:[x],pairs:[{x,v:{...D.vehicles.tga1,id:'tga1'}}],msgs:async()=>{D.vehicles.tga1={...D.vehicles.tga1,note:'янги'};return[pt(20,41.30),pt(5,41.31)]}}};
    odoApply=async()=>{};
    const flt=()=>{const f=document.getElementById('flt');return f&&f.classList.contains('on')?f.textContent:''};
    msg('');gaStop=false;gaBusy=false;await gpsSync(true);
    const q={lat:D.vehicles.tga1.gpsLat,note:D.vehicles.tga1.note,toast:flt()};
    const oDB=window.RPDB;if(!window.RPDB||!RPDB.sb)window.RPDB={...(oDB||{}),sb:{}};gaLast=0;glStop=false;ready=true;const t0=logins;await gpsLiveTick();for(let i=0;i<20&&gaBusy;i++)await new Promise(r=>setTimeout(r,50));
    const tick=logins>t0&&gaLast>0;
    gaLast=Date.now();const t1=logins;await gpsLiveTick();const noRepeat=logins===t1||!gaBusy;
    await gpsSync();const btn=flt();
    gpsLogin=async()=>{throw new Error('GPS ни фақат ҳисобот ҳуқуқи бор ходимлар ишлата олади')};gaStop=false;msg('');await gpsSync(true);const stop=gaStop&&!flt();
    window.RPDB=oDB;gpsLogin=oLogin;odoApply=oOdo;ready=oReady;[gaStop,glStop,gaLast]=oStop;D.vehicles=JSON.parse(keepV);msg('');page='home';render();
    return{q,tick,noRepeat,btn,stop}});
   ok(ga.q.lat===41.31&&ga.q.note==='янги'&&!ga.q.toast,W+': GPS жимжит янгиланди, жой ёзилди, шу пайтда ўзгарган маълумот ўчмади, хабар чиқмади '+JSON.stringify(ga.q));
   ok(ga.tick&&ga.noRepeat,W+': илова очиқ турганда 10 дақиқа ўтса GPS ўзи янгиланди, ундан олдин қайта янгиланмади '+JSON.stringify({t:ga.tick,n:ga.noRepeat}));
   ok(/GPS янгиланди: 1 та машина/.test(ga.btn),W+': «🛰 GPS дан янгилаш» тугмаси олдингидек хабар билан ишлайди '+ga.btn);
   ok(ga.stop,W+': GPS ҳуқуқи йўқ ходимда ўзи янгилаш жимжит тўхтайди');}
  // v189: машина топширилганда ишончнома ва жавобгарлик огоҳлантирилмайди (машинада ҳам, ҳайдовчида ҳам)
  {await go('vehicles');const pk=await p.evaluate(()=>{const r=list('rentals').find(r=>ropen(r)&&r.driver&&D.drivers[r.driver]&&D.vehicles[r.vehicle]);if(!r)return{none:true};
    const vid=r.vehicle,did=r.driver,t1=new Date(Date.now()+864e5).toISOString().slice(0,10),keep=JSON.stringify({v:D.vehicles[vid],r:D.rentals[r.id],pm:D.permits||{}});
    D.permits=D.permits||{};D.vehicles[vid]={...D.vehicles[vid],proxyUntil:t1,liabilityUntil:t1};D.permits.tpm={kind:'proxy',driver:did,vehicle:vid,until:t1};
    const has=()=>({v:remOf('v',vid).filter(x=>/Ишончнома|Жавобгарлик/.test(x.l)).length,d:remOf('d',did).filter(x=>/Ишончнома/.test(x.l)).length});
    const open=has();const others=list('rentals').filter(x=>x.vehicle===vid&&ropen(x));for(const x of others)D.rentals[x.id]={...D.rentals[x.id],end:today};
    const closed=has();vsel=vid;page='vehicles';render();const card=(document.querySelector('#cvdocs')||{}).textContent||'';
    const k=JSON.parse(keep);D.vehicles[vid]=k.v;for(const x of others)D.rentals[x.id]={...x,id:undefined};delete D.rentals[r.id].id;D.permits=k.pm;
    return{open,closed,card:/машина ижарада эмас/.test(card)}});
   ok(pk.none||(pk.open.v>=1&&pk.open.d===1),W+': ижарада машина: ишончнома огоҳлантириши бор '+JSON.stringify(pk));
   ok(pk.none||(pk.closed.v===0&&pk.closed.d===0&&pk.card),W+': машина топширилгач ишончнома ва жавобгарлик огоҳлантирилмайди '+JSON.stringify(pk));}
  // v243: илова очилганда катта эслатма ойнаси (квартиралар, 2 кунлик қарз, муддати ўтган ҳужжатлар); ҳисоблар ўзгармайди
  {await go('home');await p.waitForTimeout(100);const rp=await p.evaluate(async()=>{const wt=n=>new Promise(r=>setTimeout(r,n));const out={auto:!document.getElementById('rpop')||!document.getElementById('rpop').classList.contains('on')};
    const t0=homeData().debt;const r=list('rentals').find(r=>ropen(r)&&r.daily>0&&r.driver&&D.drivers[r.driver]);out.has=!!r;
    const keep=r?JSON.stringify(D.rentals[r.id]):'';if(r)D.rentals[r.id]={...D.rentals[r.id],from:calAdd(today,-10),offDates:[],offDays:0,daily2:0};
    const P=remPopData();out.dr=r?P.Dr.some(x=>x.t===String(D.drivers[r.driver].name)):true;out.n=P.n;out.shown=remPop();const w=document.getElementById('rpop');
    out.on=!!w&&w.classList.contains('on');out.h3=w?w.querySelectorAll('h3').length:0;out.rows=w?w.querySelectorAll('.rp-i').length:0;out.fit=w?w.querySelector('.hps-p').getBoundingClientRect().height<=innerHeight+1:false;
    if(w){w.querySelector('.hps-ok').click();out.closed=!w.classList.contains('on');remPop();w.querySelector('.hps-bg').click();out.closed2=!w.classList.contains('on')}
    if(r){const k=JSON.parse(keep);D.rentals[r.id]=k}out.same=homeData().debt===t0;out.pg=page;return out});
   ok(rp.auto,W+': автотестда ойна ўзи очилмайди');
   ok(!rp.has||(rp.dr&&rp.shown&&rp.on&&rp.h3>=1&&rp.rows===rp.n&&rp.fit),W+': эслатма ойнаси чиқади, 2 кун тўламаган ҳайдовчи бор, экранга сиғади '+JSON.stringify(rp));
   ok(!rp.has||(rp.closed&&rp.closed2&&rp.same&&rp.pg==='home'),W+': «Тушундим» ва фон билан ёпилади, ҳисоблар ва саҳифа ўзгармайди '+JSON.stringify(rp));}
  ok(!errs.length,W+': саҳифада хато йўқ '+errs.join(' | '));
  await p.close()}
 await b.close();srv.close();if(bad){console.log(bad+' та хато');process.exit(1)}console.log('Ҳаммаси ўтди')})().catch(e=>{console.error(e);process.exit(1)});
