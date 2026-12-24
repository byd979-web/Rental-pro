// v319: кераксиз ва такрор жойлар олиб ташланди (эга, 24.12): Коммунал, такрор рўйхатлар, техник хизмат режаси, инвестор карточкасидаги такрор рақамлар.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),SHOTS=process.env.SHOTS||'',DATA=require('./fixture.js');const ok=(c,t)=>{assert(c,t);console.log('ok '+t)};
(async()=>{const b=await chromium.launch(),errors=[];try{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',deviceScaleFactor:SHOTS?2:1}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
 for(const file of ['index.html','legacy.html']){
  await p.goto('http://rental.test/'+file);
  await p.evaluate(DATA=>{for(const k in D)D[k]={};for(const k in DATA)D[k]=JSON.parse(JSON.stringify(DATA[k]));document.documentElement.classList.add('authed');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;page='home';render()},DATA);
  const shot=async n=>{if(SHOTS&&file==='index.html'){await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'/'+n+'.png',fullPage:true})}};
  const menu=await p.evaluate(()=>{page='menu';render();return[...document.querySelectorAll('#app [data-p]')].map(b=>b.dataset.p)});await shot('menu');
  ok(new Set(menu).size===menu.length&&!menu.some(k=>k.startsWith('hs_')&&k!=='hs_month'||['utility','carlist'].includes(k)),file+': «Яна»да такрор ва «Коммунал» йўқ, '+menu.length+' та тугма');
  ok(['control','drivers','properties','contracts','calendar','gantt','debts','remind','fines','files','find','gpswatch','reports','zalog','investors','backup','settings','perm'].every(k=>menu.includes(k)),file+': қолган бўлимлар жойида');
  const dead=await p.evaluate(()=>{const out=[];for(const pg of Object.keys(pages))for(const cl of [false,true]){classic=cl;page=pg;sel=dsel=vsel='';render();for(const b of document.querySelectorAll('#app [data-p],#nav [data-p]'))if(!pages[b.dataset.p])out.push(pg+'→'+b.dataset.p)}classic=false;return out});
  ok(!dead.length,file+': икки кўринишда ҳам ҳеч бир тугма йўқ саҳифага олиб бормайди '+dead.join());
  const car=await p.evaluate(()=>{const id=Object.keys(D.vehicles).find(k=>D.vehicles[k].parts);D.vehicles[id].oilKm=(+D.vehicles[id].mileage||1000)+300;D.vehicles[id].mileage=+D.vehicles[id].mileage||1000;const keep=JSON.stringify(D.vehicles[id].parts);const oil=remOf('v',id).some(x=>x.l==='Мой');page='vehicles';vsel=id;SECT={v:'all',d:'all'};render();const t=document.querySelector('#app').textContent;return{plan:/Техник хизмат режаси/.test(t),oil,ev:events().some(e=>/^🔧/.test(e[2])),same:keep===JSON.stringify(D.vehicles[id].parts)}});
  ok(!car.plan&&!car.ev&&car.oil&&car.same,file+': техник хизмат режаси йўқ, мой эслатмаси бор, ёзувларга тегилмади');
  const inv=await p.evaluate(()=>{vsel='';page='investors';render();const id=Object.keys(D.investors)[0],i={...D.investors[id],id},c=invCalc(i),h=document.createElement('div');h.innerHTML=invCard(i);const t=h.textContent,n=s=>t.split(s).length-1;return{sum:[c.earned,c.paid,c.kept],a:n('Ҳисобланган маблағ'),b:n('Жами берилган'),k:n('Қолдиқ (берилиши керак)'),old:/тегадиган улуш|Инвесторга берилган|берилиши керак:/.test(t),v:t.includes(num(c.earned))&&t.includes(num(c.paid)),top:/Инвесторга берилган<\/small>/.test(investPage())}});await shot('investor');
  ok(inv.a===1&&inv.b===1&&inv.k===1&&!inv.old&&inv.v&&!inv.top,file+': инвестор карточкасида ҳар рақам биттадан '+JSON.stringify(inv.sum));
  const set=await p.evaluate(async()=>{page='settings';render();const f=document.querySelector('#app form[data-k="bot"]'),o={form:!!f,old:/Шахсий хабарлар/.test(document.querySelector('#app').textContent)||!!document.querySelector('[name=ownerClock]')};const RS=save,got=[];save=async(t,id,v)=>{got.push([t,id,v])};f.querySelector('[name=digest]').value='0';f.requestSubmit();await new Promise(r=>setTimeout(r,300));save=RS;o.got=got;return o});
  ok(set.form&&!set.old&&set.got.length===1&&set.got[0][1]==='bot'&&set.got[0][2].digest===false&&set.got[0][2].autoRemind===true,file+': «Шахсий хабарлар» йўқ, бот созламаси сақланади');
  await p.evaluate(()=>{localStorage.setItem('rp-hmv','apt');page='home';render()});await shot('kvartira');
 }
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),shell=eval(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1]),miss=shell.filter(f=>f!=='./'&&!fs.existsSync(path.join(root,f.split('?')[0])));
 ok(!miss.length&&!shell.some(f=>/three|hm-city/.test(f)),'телефонда сақланадиган ҳамма файл бор, кераксизи йўқ '+miss.join());
 ok(!/setTimeout\(\(\)=>\{import\('\.\/mrz/.test(fs.readFileSync(path.join(root,'index.html'),'utf8')),'паспорт ўқиш дастури олдиндан юкланмайди');
 assert.deepEqual(errors,[]);console.log('Ҳаммаси ўтди')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
