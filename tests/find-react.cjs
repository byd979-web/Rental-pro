// A8: search uses the same data and existing actions in React and classic fallback.
// Synthetic data; external network blocked. No writes to live data.
const {chromium}=require('playwright'), http=require('http'), fs=require('fs'), path=require('path');
const ROOT=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'text/javascript','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
let failed=0;const ok=(v,t)=>{console.log((v?'OK   ':'FAIL ')+t);if(!v)failed++};
(async()=>{
 await new Promise(r=>srv.listen(0,r));const base='http://127.0.0.1:'+srv.address().port;
 const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
 try{
  for(const [entry,width,theme] of [['index.html',320,'light'],['index.html',412,'dark'],['legacy.html',390,'light'],['index.html',1280,'dark']]){
   const tag=entry+' '+width+' '+theme,p=await b.newPage({viewport:{width,height:844}}),errs=[];
   p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.goto(base+'/'+entry);await p.waitForFunction(()=>!!window.RPR);await p.evaluate(theme=>{
    for(const k in D)D[k]={};D.settings['rate-'+today]={rate:12000,date:today,auto:true};document.documentElement.dataset.theme=theme;
    D.properties.p1={name:'Намуна <уй>',address:'Тест кўчаси'};
    D.vehicles.v1={name:'Намуна BYD',plate:'01A111AA'};D.vehicles.v2={name:'Намуна ўчирилган',plate:'01A222AA',void:true};
    D.drivers.d1={name:'Намуна ҳайдовчи & "синов"',phone:'+998900000001',passport:'TEST123',license:'TEST-L'};
    D.contracts.c1={property:'p1',tenant:'Намуна ижарачи',phone:'+998900000002',rent:150,start:calAdd(today,-30),day:1};
    D.ops.o1={kind:'in',type:'Ижара',date:today,contract:'c1',amount:1500000,usdRate:12000,note:'Намуна чек'};
    D.ops.o2={kind:'out',type:'Харажат',date:today,amount:250000,usdRate:12000,note:'Намуна мой'};
    D.ops.o3={kind:'in',type:'Ижара',date:today,amount:12345,note:'Намуна ўчирилган',void:true};
    document.documentElement.classList.add('authed');ready=true;page='find';q='';vsel='';dsel='';sel='';doc='';edit=null;render();
   },theme);
   await p.evaluate(()=>{
    const search=RPR.searchData;
    window.searchCalls=0;
    RPR.searchData=(...args)=>{window.searchCalls++;return search(...args)};
   });
   const snap=()=>p.evaluate(()=>{const app=document.querySelector('#app'),a=app.cloneNode(true),w=a.querySelector('[data-rpr="find"]');if(w)w.replaceWith(...w.childNodes);
    for(const h of a.querySelectorAll('.hp'))h.remove();for(const h of a.querySelectorAll('.hp-on'))h.classList.remove('hp-on');
    for(const e of a.querySelectorAll('*')){const at=[...e.attributes].map(x=>[x.name,x.name==='style'?e.style.cssText:x.value]).sort((x,y)=>x[0].localeCompare(y[0]));for(const [n] of at)e.removeAttribute(n);for(const [n,v] of at)e.setAttribute(n,v)}
    return{r:!!app.querySelector('[data-rpr="find"]'),h:a.innerHTML.replace(/<!--.*?-->/g,''),n:a.querySelectorAll('.row').length,t:a.textContent,input:app.querySelector('#q')?.value};
   });
   const cmp=async(query,count)=>{
    await p.locator('#q').fill(query);const A=await snap();
    ok(await p.evaluate(()=>{
     const before=window.searchCalls,typed=findData();
     RPR.off=true;
     try{return window.searchCalls===before+1&&JSON.stringify(typed)===JSON.stringify(findData())&&window.searchCalls===before+1}
     finally{RPR.off=false}
    }),tag+' '+query+' TypeScript and fallback search data');await p.evaluate(()=>{RPR.off=true;render()});const B=await snap();await p.evaluate(()=>{RPR.off=false;render()});
    let i=0;while(i<A.h.length&&A.h[i]===B.h[i])i++;
    ok(A.r&&!B.r,tag+' '+query+' React/fallback');
    ok(A.h===B.h&&A.input===B.input,tag+' '+query+' DOM parity'+(A.h===B.h?'':' '+JSON.stringify([A.h.slice(Math.max(0,i-50),i+100),B.h.slice(Math.max(0,i-50),i+100)])));
    ok(A.n===count&&!A.t.includes('ўчирилган'),tag+' '+query+' '+A.n+' valid results');return A;
   };
   await p.evaluate(()=>{window.searchCalls=0});
   await cmp('',0);await cmp('намуна',6);await cmp('TEST123',1);await cmp('01A111AA',1);await cmp('250000',1);await cmp('<уй>',2);await cmp('ҳеч нарса',0);
   ok(await p.evaluate(()=>window.searchCalls>7),tag+' React screen invokes typed search');
   await p.locator('#q').fill('намуна');
   ok(await p.evaluate(()=>document.activeElement.id==='q'&&document.activeElement.selectionStart===q.length),tag+' input focus and caret survive re-render');
   const action=async(selector,read)=>{await p.locator(selector).first().evaluate(e=>e.click());const out=await p.evaluate(read);await p.evaluate(()=>{page='find';q='намуна';vsel='';dsel='';sel='';doc='';edit=null;render()});return out};
   ok(await action('[data-open="c1"]',()=>sel==='c1'),tag+' opens exact contract');
   ok(await action('[data-edit="properties:p1"]',()=>edit?.k==='properties'&&edit.id==='p1'),tag+' opens exact property');
   ok(await action('[data-vopen="v1"]',()=>vsel==='v1'),tag+' opens exact vehicle');
   await p.locator('[data-drow="d1"]').focus();await p.keyboard.press('Enter');ok(await p.evaluate(()=>dsel==='d1'),tag+' keyboard opens exact driver');
   await p.evaluate(()=>{page='find';q='намуна';vsel='';dsel='';sel='';doc='';edit=null;render()});
   ok(await action('[data-doc="r:o1"]',()=>doc==='r:o1'),tag+' opens exact receipt');
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tag+' no horizontal overflow');
   ok(!errs.length,tag+' no JS errors '+errs.join(' | '));await p.close();
  }
 }finally{await b.close();srv.close()}
 console.log(failed?'FAIL: '+failed:'ALL OK');process.exit(failed?1:0);
})().catch(e=>{console.error(e);srv.close();process.exit(1)});
