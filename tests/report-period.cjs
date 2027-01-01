// «Ҳисобот» даври: босилган тугма ёнади (1 январь, чорак боши, ойнинг 7-куни), сарлавҳа мос, суммалар ўша кунлардаги ёзувлар йиғиндисига тенг.
// Икки нусха солиштириш: node tests/report-period.cjs /tmp/base — ўша папкадаги эски код билан ҳар даврнинг саналари ва бутун саҳифа матни бир хил (ёнган тугма ва сарлавҳадан ташқари).
const fs=require('node:fs'),path=require('node:path');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base=process.argv[2]?path.resolve(process.argv[2]):'',SHOTS=process.env.SHOTS||'',RAW=require('./fixture.js');
let fail=0,n=0;const ok=(c,t)=>{n++;if(!c)fail++;if(!c||!/^·/.test(t))console.log((c?'OK   ':'FAIL ')+t)};
const KEYS=['0','6','m','q','y','a'],HEAD={0:'Бугунги',6:'Шу ҳафтадаги',m:'Шу ойдаги',q:'Шу чоракдаги',y:'Шу йилдаги',a:'Бутун даврдаги'};
const DAYS=['2027-01-01','2027-01-07','2027-01-15','2027-02-01','2027-02-10','2027-04-01','2027-04-07','2027-05-20','2027-10-01','2027-12-31'];
const startOf=(k,t)=>k==='a'?'':k==='0'?t:k==='6'?new Date(Date.parse(t)-6*864e5).toISOString().slice(0,10):k==='m'?t.slice(0,7)+'-01':k==='q'?t.slice(0,5)+{1:'01',2:'04',3:'07',4:'10'}[Math.ceil(+t.slice(5,7)/3)]+'-01':t.slice(0,4)+'-01-01';
// Сохта тўлов ва харажатлар: ҳар куни 1 кирим, ҳар 3 кунда 1 чиқим, ҳар бирининг суммаси бошқача (йиғинди адашса сезилади)
function data(t){const D=JSON.parse(JSON.stringify(RAW));D.ops={};const v=Object.keys(D.vehicles),p=Object.keys(D.properties||{});
 for(let i=0;i<420;i++){const d=new Date(Date.parse(t)-i*864e5).toISOString().slice(0,10);D.ops['i'+i]={kind:'in',type:'Автомобиль ижараси',vehicle:v[i%v.length],amount:100000+i*37,date:d,method:'Карта'};
  if(i%3===0)D.ops['o'+i]={kind:'out',type:i%2?'Таъмир':'Ёқилғи',vehicle:v[i%v.length],amount:20000+i*11,date:d,method:'Нақд'};
  if(p.length&&i%30===0)D.ops['p'+i]={kind:'in',type:'Квартира ижараси',property:p[0],amount:500000+i,date:d,method:'Карта'}}
 return D}
(async()=>{const b=await chromium.launch(),errs=[];
 const open=async(dir,file,w,t)=>{const c=await b.newContext({viewport:{width:w,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',deviceScaleFactor:SHOTS?2:1}),p=await c.newPage();p.on('pageerror',e=>errs.push(file+': '+e.message));
  await p.clock.setFixedTime(new Date(t+'T07:00:00Z'));
  await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(dir,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://rental.test'||!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f})});
  await p.goto('http://rental.test/'+file);await p.waitForTimeout(700);
  await p.evaluate(X=>{for(const k in D)D[k]={};for(const k in X)D[k]=JSON.parse(JSON.stringify(X[k]));document.documentElement.classList.add('authed');document.documentElement.classList.remove('enter');PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]};document.querySelector('#msg').textContent='';ready=true;vsel=dsel=sel=doc='';page='reports';render()},data(t));
  return p};
 const look=p=>p.evaluate(()=>{const A=document.querySelector('#app'),c=A.cloneNode(true),on=[...A.querySelectorAll('.rep-chips .on')].map(x=>x.dataset.r||'c').join(),h=A.querySelector('.rep-profit small').textContent;c.querySelectorAll('.rep-chips .on').forEach(x=>x.classList.remove('on'));c.querySelector('.rep-profit small').textContent='';
  const k=[...A.querySelectorAll('.rep-two .rep-k b')].slice(0,2).map(x=>+x.textContent.replace(/\D/g,''));return{on,h,rf,rt,today,inc:k[0],out:k[1],html:c.innerHTML}});
 const tap=async(p,k)=>{await p.click(`.rep-chips [data-r="${k}"]`);await p.waitForTimeout(60)};
 const sums=(t,a,z)=>{const s={in:0,out:0};for(const o of Object.values(data(t).ops))if((!a||o.date>=a)&&o.date<=z)s[o.kind]+=o.amount;return s};
 for(const file of ['index.html','legacy.html']){
  for(const t of DAYS){const p=await open(root,file,412,t),o=base?await open(base,file,412,t):null;let bad=[],diff=[],lit=[];
   const first=await look(p);if(first.on!=='a'||first.today!==t)bad.push('бошида '+first.on+' '+first.today);
   for(const k of KEYS){await tap(p,k);const r=await look(p),s=sums(t,startOf(k,t),t);
    if(r.on!==k)bad.push(k+': '+r.on+' ёнди');if(!r.h.startsWith(HEAD[k]))bad.push(k+': сарлавҳа «'+r.h+'»');
    if(r.rf!==startOf(k,t)||r.rt!==(k==='a'?'':t))bad.push(k+': '+r.rf+'…'+r.rt);if(r.inc!==s.in||r.out!==s.out)bad.push(k+': сумма '+r.inc+'/'+r.out+' ≠ '+s.in+'/'+s.out);
    if(o){await tap(o,k);const q=await look(o);if(q.html!==r.html||q.rf!==r.rf||q.rt!==r.rt||q.inc!==r.inc||q.out!==r.out)diff.push(k);if(q.on!==k)lit.push(k+'→'+q.on)}}
   ok(!bad.length,file+' '+t+': 6 та даврнинг ҳар бирида босилган тугма, сарлавҳа, сана ва сумма тўғри '+bad.join(' | '));
   if(o)ok(!diff.length,file+' '+t+': саналар, суммалар ва саҳифа эски код билан бир хил '+diff.join()+(lit.length?' (эскисида нотўғри ёнган: '+lit.join(', ')+')':''));
   await p.context().close();if(o)await o.context().close()}
  // Қўлда сана танланса «Календар» ёнади; қайта тугма босилса яна шу тугма
  {const p=await open(root,file,360,'2027-01-01');await tap(p,'q');await p.evaluate(()=>{const i=document.querySelector('[data-f="rf"]');i.value='2026-12-10';i.dispatchEvent(new Event('change',{bubbles:true}))});let r=await look(p);ok(r.on==='c'&&r.rf==='2026-12-10'&&/Танланган/.test(r.h),file+': қўлда сана танланса «Календар» ёнади');
   await tap(p,'y');r=await look(p);ok(r.on==='y','  '+file+': кейин «Йиллик» босилса «Йиллик» ёнади');
   // Фильтр ўзгарса давр тугмаси сақланади
   await p.evaluate(()=>{const s=document.querySelector('[data-f="scope"]');s.value=[...s.options].find(o=>o.value.startsWith('v:')).value;s.dispatchEvent(new Event('change',{bubbles:true}))});r=await look(p);ok(r.on==='y',file+': машина бўйича фильтрда ҳам «Йиллик» ёниб туради');
   // Орқага қайтиш: сақланган кўриниш ўз тугмаси билан тикланади, эски ёзувда (тугма сақланмаган) хато бўлмайди
   const v=await p.evaluate(()=>{const a=()=>document.querySelector('.rep-chips .on')?.dataset.r||'c',q=()=>document.querySelector('.rep-chips [data-r="q"]').click();scope='';q();const s=JSON.parse(JSON.stringify(viewState()));document.querySelector('.rep-chips [data-r="y"]').click();const mid=a();viewRestore(s);render();const back=a();s.rep=s.rep.slice(0,3);document.querySelector('.rep-chips [data-r="y"]').click();viewRestore(s);render();return{mid,back,old:a(),rf}});
   ok(v.mid==='y'&&v.back==='q',file+': орқага қайтганда «Чорак» ёнган ҳолда тикланади '+JSON.stringify(v));ok(v.old==='0'&&v.rf==='2027-01-01',file+': эски сақланган кўриниш ҳам хатосиз очилади');
   await p.context().close()}
  // Саҳифа очиқ турганда янги кун бошланса, эски давр «Календар» бўлиб қолади (аввалгидек)
  {const p=await open(root,file,360,'2026-12-31');await tap(p,'m');await p.evaluate(()=>{today='2027-01-01';ym='2027-01';render()});const r=await look(p);ok(r.on==='c'&&r.rf==='2026-12-01'&&r.rt==='2026-12-31',file+': ярим тундан кейин декабрь даври «Шу ой» деб кўрсатилмайди');await p.context().close()}
 }
 if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});for(const [nm,dir] of [['oldin',base],['keyin',root]])if(dir)for(const w of [360,412])for(const th of ['light','dark']){const p=await open(dir,'index.html',w,'2027-01-01');await p.evaluate(t=>{document.documentElement.dataset.theme=t;render()},th);for(const k of ['q','y']){await tap(p,k);await p.waitForTimeout(500);await p.screenshot({path:path.join(SHOTS,`${nm}-${k}-${th}-${w}.png`)});const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(wide<=1,`расм ${nm}-${k}-${th}-${w}: экрандан чиқмайди`)}await p.context().close()}}
 ok(!errs.length,'саҳифада JS хато йўқ '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fail?'FAIL: '+fail+'/'+n:'ALL OK '+n);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
